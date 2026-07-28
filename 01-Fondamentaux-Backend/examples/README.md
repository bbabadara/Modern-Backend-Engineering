# Exemples — Fondamentaux Backend

## 1. TCP echo server en Node.js (net)

```javascript
// tcp-echo-server.js
import net from 'net'

const server = net.createServer((socket) => {
  console.log(`Client connected: ${socket.remoteAddress}:${socket.remotePort}`)

  socket.on('data', (data) => {
    console.log(`Received: ${data}`)
    socket.write(`ECHO: ${data}`)
  })

  socket.on('end', () => {
    console.log('Client disconnected')
  })

  socket.on('error', (err) => {
    console.error('Socket error:', err.message)
  })
})

server.listen(9000, () => {
  console.log('TCP echo server on port 9000')
})
```

Test :
```bash
node tcp-echo-server.js
# Dans un autre terminal :
echo "Hello TCP" | nc localhost 9000
```

## 2. HTTP server basique — raw TCP (comprendre HTTP)

```javascript
// raw-http-server.js
import net from 'net'

const server = net.createServer((socket) => {
  socket.on('data', (data) => {
    const request = data.toString()
    const [requestLine] = request.split('\r\n')
    const [method, path] = requestLine.split(' ')

    console.log(`${method} ${path}`)

    const body = JSON.stringify({ method, path, timestamp: Date.now() })
    const response = [
      'HTTP/1.1 200 OK',
      'Content-Type: application/json',
      `Content-Length: ${Buffer.byteLength(body)}`,
      'Connection: close',
      '',
      body,
    ].join('\r\n')

    socket.write(response)
    socket.end()
  })
})

server.listen(3000, () => {
  console.log('Raw HTTP server on http://localhost:3000')
})

// Test: curl http://localhost:3000/hello
```

## 3. epoll-like avec Node.js (libuv event loop)

```javascript
// event-loop-demo.js
import fs from 'fs/promises'

// Phase 1: Timers
setTimeout(() => console.log('1: Timer (setTimeout)'), 0)
setImmediate(() => console.log('2: setImmediate'))

// Phase 2: I/O callbacks
fs.readFile('examples/README.md', 'utf8').then(() => {
  console.log('3: I/O callback (fs.readFile)')
})

// Phase 3: Poll (wait for I/O)

// Phase 4: Check (setImmediate callbacks)
setImmediate(() => console.log('4: setImmediate again'))

// Phase 5: Close callbacks
process.on('exit', () => console.log('5: process exit'))

// Phase 0: nextTick (avant chaque phase)
process.nextTick(() => console.log('0: nextTick'))

console.log('Order: nextTick > timers > I/O > setImmediate > close')
```

Sortie :
```
Order: nextTick > timers > I/O > setImmediate > close
0: nextTick
1: Timer (setTimeout)
3: I/O callback (fs.readFile)
4: setImmediate again
2: setImmediate
5: process exit
```

## 4. Thread pool avec Worker Threads (Node.js)

```javascript
// thread-pool.js
import { Worker } from 'worker_threads'
import { cpus } from 'os'

const NUM_WORKERS = cpus().length
const workers = []

// Créer les workers
for (let i = 0; i < NUM_WORKERS; i++) {
  const worker = new Worker(new URL('./worker.js', import.meta.url))
  workers.push(worker)

  worker.on('message', (msg) => {
    console.log(`Worker ${i}: ${msg}`)
  })

  worker.on('error', (err) => {
    console.error(`Worker ${i} error:`, err)
  })
}

// Distribuer des tâches
workers.forEach((worker, i) => {
  worker.postMessage({ task: `data-${i}`, duration: 1000 })
})

// worker.js
import { parentPort } from 'worker_threads'
parentPort.on('message', (msg) => {
  // Simuler CPU-bound work
  const start = Date.now()
  while (Date.now() - start < msg.duration) {
    // burn CPU
  }
  parentPort.postMessage(`done: ${msg.task}`)
})
```

## 5. DNS lookup manuel

```javascript
// dns-lookup.js
import dns from 'dns/promises'

async function resolveFull(hostname) {
  console.log(`=== Resolving ${hostname} ===`)

  // A (IPv4)
  const a = await dns.resolve4(hostname)
  console.log(`A (IPv4): ${a.join(', ')}`)

  // AAAA (IPv6)
  try {
    const aaaa = await dns.resolve6(hostname)
    console.log(`AAAA (IPv6): ${aaaa.join(', ')}`)
  } catch { /* no AAAA */ }

  // CNAME
  try {
    const cname = await dns.resolveCname(hostname)
    console.log(`CNAME: ${cname.join(', ')}`)
  } catch { /* no CNAME */ }

  // MX
  const mx = await dns.resolveMx(hostname)
  console.log(`MX: ${mx.map(m => `${m.priority} ${m.exchange}`).join(', ')}`)

  // TXT
  const txt = await dns.resolveTxt(hostname)
  console.log(`TXT: ${txt.flat().join(', ')}`)

  // NS
  const ns = await dns.resolveNs(hostname)
  console.log(`NS: ${ns.join(', ')}`)
}

resolveFull('google.com').catch(console.error)
```

## 6. Load balancer simple (Round Robin)

```javascript
// simple-lb.js
import http from 'http'

const BACKENDS = [
  { host: 'localhost', port: 3001 },
  { host: 'localhost', port: 3002 },
  { host: 'localhost', port: 3003 },
]

let current = 0

const server = http.createServer((req, res) => {
  const backend = BACKENDS[current % BACKENDS.length]
  current++

  const proxyReq = http.request(
    { hostname: backend.host, port: backend.port, path: req.url, method: req.method },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers)
      proxyRes.pipe(res)
    }
  )

  proxyReq.on('error', () => {
    res.writeHead(502)
    res.end('Bad Gateway')
  })

  req.pipe(proxyReq)
})

server.listen(8080, () => {
  console.log('LB listening on :8080 → backends :3001-3003')
})
```

## 7. Graceful shutdown

```javascript
// graceful-shutdown.js
import http from 'http'

const server = http.createServer((req, res) => {
  res.end('Hello\n')
})

const shutdown = (signal) => {
  console.log(`\n${signal} received`)
  console.log('Closing HTTP server...')

  server.close(() => {
    console.log('Server closed')
    // Fermer connexions DB, Redis, etc.
    process.exit(0)
  })

  // Forcer après 10s
  setTimeout(() => {
    console.error('Force shutdown')
    process.exit(1)
  }, 10000).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

server.listen(3000, () => {
  console.log('Server running on :3000')
  console.log('Press Ctrl+C to test graceful shutdown')
})
```

## 8. Mesurer les latences réseau

```javascript
// latency-measure.js
import net from 'net'

async function measureLatency(host, port = 80) {
  const start = process.hrtime.bigint()

  return new Promise((resolve) => {
    const sock = new net.Socket()
    sock.setTimeout(5000)

    sock.connect(port, host, () => {
      const end = process.hrtime.bigint()
      const latency = Number(end - start) / 1e6 // ms
      sock.destroy()
      resolve(latency)
    })

    sock.on('error', (err) => {
      resolve(null)
    })

    sock.on('timeout', () => {
      sock.destroy()
      resolve(null)
    })
  })
}

const hosts = [
  'google.com',
  'github.com',
  'aws.amazon.com',
  'localhost',
]

for (const host of hosts) {
  const ms = await measureLatency(host, 80)
  console.log(`${host}: ${ms !== null ? `${ms.toFixed(2)} ms` : 'failed'}`)
}
```
