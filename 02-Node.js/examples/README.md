# Exemples — Node.js

## 1. Fastify CRUD API complète

```javascript
import Fastify from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const app = Fastify({ logger: true })

// Schémas JSON
const schemas = {
  createUser: {
    body: {
      type: 'object',
      required: ['name', 'email'],
      properties: {
        name: { type: 'string', minLength: 2 },
        email: { type: 'string', format: 'email' },
      },
    },
  },
  userResponse: {
    200: {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        email: { type: 'string' },
        createdAt: { type: 'string' },
      },
    },
  },
}

// POST /users
app.post('/users', { schema: schemas.createUser }, async (req, reply) => {
  const { name, email } = req.body
  const user = await prisma.user.create({ data: { name, email } })
  reply.code(201)
  return user
})

// GET /users
app.get('/users', async () => {
  return prisma.user.findMany()
})

// GET /users/:id
app.get('/users/:id', {
  schema: {
    params: { type: 'object', properties: { id: { type: 'integer' } } },
    response: schemas.userResponse,
  },
}, async (req) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } })
  if (!user) throw new AppError(404, 'User not found')
  return user
})

// PUT /users/:id
app.put('/users/:id', async (req) => {
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: req.body,
  })
  return user
})

// DELETE /users/:id
app.delete('/users/:id', async (req) => {
  await prisma.user.delete({ where: { id: req.params.id } })
  return { status: 'deleted' }
})

// Error handler
app.setErrorHandler((error, request, reply) => {
  if (error.validation) {
    return reply.status(400).send({ error: error.message })
  }
  return reply.status(error.statusCode || 500).send({
    error: error.message || 'Internal Server Error',
  })
})

// Démarrage
try {
  await app.listen({ port: 3000 })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
```

## 2. Stream processing (large file)

```javascript
import { createReadStream, createWriteStream } from 'fs'
import { createGzip } from 'zlib'
import { Transform, pipeline } from 'stream'

// Transform stream personnalisé
class CounterStream extends Transform {
  constructor() {
    super({ objectMode: true })
    this.lines = 0
  }

  _transform(chunk, encoding, callback) {
    this.lines += chunk.toString().split('\n').length - 1
    this.push(chunk)
    callback()
  }

  _flush(callback) {
    console.log(`Total lines: ${this.lines}`)
    callback()
  }
}

// Compression + comptage
await pipeline(
  createReadStream('large-file.log'),
  createGzip(),
  new CounterStream(),
  createWriteStream('large-file.log.gz'),
)
console.log('Done')
```

## 3. Event emitter pattern

```javascript
import { EventEmitter } from 'events'

class OrderService extends EventEmitter {
  async createOrder(items) {
    console.log('Creating order...')
    await this.validateStock(items)
    this.emit('order:created', { items, timestamp: Date.now() })

    await this.processPayment(items)
    this.emit('order:paid', { items })

    await this.shipItems(items)
    this.emit('order:shipped', { items })
  }

  async validateStock(items) { /* ... */ }
  async processPayment(items) { /* ... */ }
  async shipItems(items) { /* ... */ }
}

const orders = new OrderService()

orders.on('order:created', (data) => {
  console.log('Order created:', data)
  // Notification email, audit log, etc.
})

orders.on('order:paid', (data) => {
  console.log('Payment processed')
  // Update inventory
})

orders.on('order:shipped', (data) => {
  console.log('Order shipped')
  // Send tracking email
})

orders.createOrder([{ id: 1, qty: 2 }])
```

## 4. Worker threads for CPU-bound tasks

```javascript
// main.js
import { Worker } from 'worker_threads'
import { cpus } from 'os'

function runWorker(data) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./worker.js')
    worker.postMessage(data)
    worker.on('message', resolve)
    worker.on('error', reject)
    worker.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`))
    })
  })
}

// Traitement parallèle
const urls = Array.from({ length: 100 }, (_, i) => `https://api.example.com/data/${i}`)
const CONCURRENCY = cpus().length

const results = []
const running = new Set()

for (const url of urls) {
  const promise = runWorker(url).then(result => {
    running.delete(promise)
    results.push(result)
  })
  running.add(promise)

  if (running.size >= CONCURRENCY) {
    await Promise.race(running)
  }
}
await Promise.all(running)
console.log(`Processed ${results.length} URLs`)

// worker.js
import { parentPort } from 'worker_threads'
import https from 'https'

parentPort.on('message', async (url) => {
  const data = await fetch(url)
  parentPort.postMessage(data)
})

function fetch(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let body = ''
      res.on('data', chunk => body += chunk)
      res.on('end', () => resolve(body))
    })
  })
}
```

## 5. AsyncLocalStorage (context)

```javascript
import { AsyncLocalStorage } from 'async_hooks'
import { randomUUID } from 'crypto'

const requestContext = new AsyncLocalStorage()

// Middleware pour injecter le contexte
app.addHook('onRequest', (req, reply, done) => {
  const context = {
    requestId: randomUUID(),
    userId: req.headers['x-user-id'],
    startTime: Date.now(),
  }
  requestContext.run(context, done)
})

// Utilisation dans n'importe quelle fonction async
async function logAction(action) {
  const ctx = requestContext.getStore()
  console.log({
    requestId: ctx?.requestId,
    userId: ctx?.userId,
    action,
    duration: Date.now() - (ctx?.startTime || 0),
  })
}

app.get('/users', async (req) => {
  await logAction('list_users')
  return getUsers()
})
```

## 6. Graceful shutdown with health check

```javascript
import Fastify from 'fastify'

const app = Fastify({ logger: true })

let isShuttingDown = false

app.get('/health', async () => ({
  status: isShuttingDown ? 'shutting_down' : 'healthy',
  uptime: process.uptime(),
}))

app.get('/api/users', async () => {
  if (isShuttingDown) {
    throw { statusCode: 503, message: 'Service unavailable' }
  }
  return getUsers()
})

const shutdown = async (signal) => {
  app.log.info(`${signal} received, shutting down`)
  isShuttingDown = true

  await app.close()
  app.log.info('Server closed')

  // Close DB connections
  await prisma.$disconnect()
  await redis.quit()

  process.exit(0)
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

await app.listen({ port: 3000 })
```

## 7. Middleware chain pattern (Express)

```javascript
import express from 'express'

const app = express()

// Middleware 1: Logging
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`)
  })
  next()
})

// Middleware 2: Rate limiting (simple)
const rateLimits = new Map()
app.use((req, res, next) => {
  const ip = req.ip
  const now = Date.now()
  const window = 60000 // 1 minute
  const max = 100

  if (!rateLimits.has(ip)) {
    rateLimits.set(ip, [])
  }

  const timestamps = rateLimits.get(ip).filter(t => now - t < window)
  timestamps.push(now)

  if (timestamps.length > max) {
    return res.status(429).json({ error: 'Too many requests' })
  }
  next()
})

// Middleware 3: Authentication
app.use('/api', (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    return res.status(403).json({ error: 'Invalid token' })
  }
})

// Router
app.get('/api/users', (req, res) => {
  res.json({ users: [], user: req.user })
})

// Error handler (4 paramètres)
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : err.message,
  })
})
```

## 8. Benchmark Fastify vs Express

```javascript
// benchmark.js
import autocannon from 'autocannon'

async function benchmark(port, name) {
  const result = await autocannon({
    url: `http://localhost:${port}`,
    connections: 100,
    duration: 30,
    requests: [{ method: 'GET', path: '/users' }],
  })

  console.log(`\n=== ${name} ===`)
  console.log(`Requests/sec: ${result.requests.average.toFixed(0)}`)
  console.log(`Latency avg: ${result.latency.average.toFixed(2)} ms`)
  console.log(`Latency P99: ${result.latency.p99.toFixed(2)} ms`)
  console.log(`Throughput: ${(result.throughput.average / 1024 / 1024).toFixed(2)} MB/s`)
}

// Lancer: node benchmark.js
await benchmark(3001, 'Express')
await benchmark(3002, 'Fastify')
```
