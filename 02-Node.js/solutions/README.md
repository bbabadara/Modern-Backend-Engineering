# Solutions — Node.js

## Solution TP 1 — Blog API

### Structure finale
```
src/
  server.js         — App Fastify
  routes/
    users.js        — Routes users
    posts.js        — Routes posts
    tags.js         — Routes tags
  schemas/
    users.js        — JSON Schemas
    posts.js
    tags.js
  plugins/
    auth.js         — Auth middleware
    error-handler.js — Error handler
prisma/
  schema.prisma
  seed.js
tests/
  users.test.js
  posts.test.js
```

### server.js final
```javascript
import Fastify from 'fastify'
import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { usersRoutes } from './routes/users.js'
import { postsRoutes } from './routes/posts.js'
import { tagsRoutes } from './routes/tags.js'
import { errorHandler } from './plugins/error-handler.js'

export async function buildApp() {
  const app = Fastify({ logger: true })

  await app.register(cors, { origin: true })

  await app.register(swagger, {
    openapi: {
      info: { title: 'Blog API', version: '1.0.0', description: 'Blog API with Fastify + Prisma' },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
  })

  await app.register(swaggerUi, { routePrefix: '/docs' })

  app.setErrorHandler(errorHandler)

  await app.register(usersRoutes, { prefix: '/api/users' })
  await app.register(postsRoutes, { prefix: '/api/posts' })
  await app.register(tagsRoutes, { prefix: '/api/tags' })

  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }))

  return app
}

// Démarrage
const app = await buildApp()
try {
  await app.listen({ port: 3000, host: '0.0.0.0' })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
```

### users.js route
```javascript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function usersRoutes(app) {
  // GET /api/users — pagination cursor-based
  app.get('/', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          cursor: { type: 'integer' },
          limit: { type: 'integer', default: 20, maximum: 100 },
        },
      },
    },
  }, async (req) => {
    const { cursor, limit = 20 } = req.query
    const users = await prisma.user.findMany({
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { id: 'asc' },
      select: { id: true, name: true, email: true, createdAt: true },
    })

    const hasMore = users.length > limit
    if (hasMore) users.pop()

    return {
      data: users,
      pagination: {
        cursor: hasMore ? users[users.length - 1].id : null,
        hasMore,
      },
    }
  })

  // GET /api/users/:id
  app.get('/:id', {
    schema: {
      params: { type: 'object', properties: { id: { type: 'integer' } }, required: ['id'] },
    },
  }, async (req, reply) => {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { posts: { include: { tags: true } } },
    })
    if (!user) {
      reply.code(404)
      return { error: { code: 'NOT_FOUND', message: 'User not found' } }
    }
    return { data: user }
  })

  // POST /api/users
  app.post('/', {
    schema: {
      body: {
        type: 'object',
        required: ['name', 'email'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 100 },
          email: { type: 'string', format: 'email' },
        },
      },
    },
  }, async (req, reply) => {
    const user = await prisma.user.create({ data: req.body })
    reply.code(201)
    return { data: user }
  })
}
```

### error-handler.js
```javascript
export function errorHandler(error, req, reply) {
  // Prisma errors
  if (error.code === 'P2002') {
    return reply.status(409).send({
      error: { code: 'UNIQUE_CONSTRAINT', message: 'Resource already exists' },
    })
  }

  if (error.code === 'P2025') {
    return reply.status(404).send({
      error: { code: 'NOT_FOUND', message: 'Resource not found' },
    })
  }

  // Validation error
  if (error.validation) {
    return reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.validation,
      },
    })
  }

  // Default
  req.log.error(error)
  reply.status(error.statusCode || 500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal Server Error',
    },
  })
}
```

### Tests (node:test)
```javascript
// tests/users.test.js
import { test, before, after } from 'node:test'
import assert from 'node:assert'
import { buildApp } from '../src/server.js'

let app

before(async () => {
  app = await buildApp()
  await app.ready()
})

after(async () => {
  await app.close()
})

test('POST /api/users — creates a user', async () => {
  const res = await app.inject({
    method: 'POST',
    url: '/api/users',
    payload: { name: 'Alice', email: 'alice@test.com' },
  })
  assert.strictEqual(res.statusCode, 201)
  const body = JSON.parse(res.body)
  assert.ok(body.data.id)
  assert.strictEqual(body.data.name, 'Alice')
})

test('POST /api/users — rejects invalid email', async () => {
  const res = await app.inject({
    method: 'POST',
    url: '/api/users',
    payload: { name: 'Bob', email: 'invalid' },
  })
  assert.strictEqual(res.statusCode, 400)
})

test('GET /api/users — returns paginated list', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/users' })
  assert.strictEqual(res.statusCode, 200)
  const body = JSON.parse(res.body)
  assert.ok(Array.isArray(body.data))
  assert.ok(body.pagination)
})

test('GET /api/users/:id — returns user with posts', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/users/1' })
  assert.strictEqual(res.statusCode, 200)
  const body = JSON.parse(res.body)
  assert.ok(body.data.posts)
})
```

---

## Solution TP 2 — Dashboard temps réel

### Points clés
1. **Stream pipeline** : TradeGenerator → PriceAggregator → WebSocket
2. **Backpressure** gérée par pipeline (vs pipe manuel)
3. **ObjectMode** : streams d'objets JS (pas de buffers)
4. **WebSocket** : @fastify/websocket (basé sur ws)
5. **Fenêtre glissante** : O(n) où n = trades dans la fenêtre

### Améliorations possibles
- Utiliser Redis pour agréger sur plusieurs serveurs
- TimescaleDB pour stocker l'historique
- Compression WebSocket (permessage-deflate)
- Authentication via JWT avant connexion WebSocket

### docker-compose.yml
```yaml
services:
  api:
    build: .
    ports: ["3000:3000"]
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: blog
      POSTGRES_USER: blog
      POSTGRES_PASSWORD: blog
  redis:
    image: redis:7-alpine
```
