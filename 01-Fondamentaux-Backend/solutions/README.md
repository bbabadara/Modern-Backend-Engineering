# Solutions — Fondamentaux Backend

## Solution TP 1 — Serveur HTTP/1.1 from scratch

### Code complet final
```javascript
// http-server-final.js
import net from 'net'

const STATUS_TEXTS = {
  200: 'OK', 201: 'Created', 204: 'No Content',
  301: 'Moved Permanently', 302: 'Found',
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden',
  404: 'Not Found', 405: 'Method Not Allowed',
  500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable'
}

class HTTPServer {
  constructor() {
    this.routes = new Map()
    this.middlewares = []
  }

  use(fn) { this.middlewares.push(fn) }

  get(path, handler) { this.routes.set(`GET:${path}`, handler) }
  post(path, handler) { this.routes.set(`POST:${path}`, handler) }
  put(path, handler) { this.routes.set(`PUT:${path}`, handler) }
  delete(path, handler) { this.routes.set(`DELETE:${path}`, handler) }

  createResponse(socket, reqHeaders) {
    const keepAlive = reqHeaders?.connection === 'keep-alive'
    let sent = false

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      send: (statusCode, data) => {
        if (sent) return
        sent = true
        const body = Buffer.from(JSON.stringify(data))
        const statusText = STATUS_TEXTS[statusCode] || 'Unknown'
        const response = [
          `HTTP/1.1 ${statusCode} ${statusText}`,
          `Content-Type: ${this.headers?.['Content-Type'] || 'application/json'}`,
          `Content-Length: ${body.length}`,
          `Connection: ${keepAlive ? 'keep-alive' : 'close'}`,
          `Date: ${new Date().toUTCString()}`,
          '',
          body.toString(),
        ].join('\r\n')
        socket.write(response)
        if (!keepAlive) socket.end()
      },
      json: (data) => this.send(200, data),
      status: (code) => { this.statusCode = code; return this },
    }
  }

  parseRequest(buffer) {
    const headerEnd = buffer.indexOf('\r\n\r\n')
    if (headerEnd === -1) return null

    const headerStr = buffer.substring(0, headerEnd)
    const lines = headerStr.split('\r\n')
    const [method, rawPath, version] = lines[0].split(' ')

    // Parse query string
    const qIndex = rawPath.indexOf('?')
    const path = qIndex >= 0 ? rawPath.substring(0, qIndex) : rawPath
    const query = qIndex >= 0 ? Object.fromEntries(new URLSearchParams(rawPath.substring(qIndex + 1))) : {}

    const headers = {}
    for (let i = 1; i < lines.length; i++) {
      const colon = lines[i].indexOf(':')
      if (colon > 0) {
        const key = lines[i].substring(0, colon).trim().toLowerCase()
        const value = lines[i].substring(colon + 1).trim()
        headers[key] = value
      }
    }

    return { method, path, query, version, headers }
  }

  listen(port, cb) {
    const server = net.createServer((socket) => {
      let buffer = ''

      socket.on('data', (chunk) => {
        buffer += chunk.toString()

        while (true) {
          const headerEnd = buffer.indexOf('\r\n\r\n')
          if (headerEnd === -1) break

          const request = this.parseRequest(buffer.substring(0, headerEnd))
          if (!request) break

          let body = buffer.substring(headerEnd + 4)
          const contentLength = parseInt(request.headers['content-length'] || '0')

          if (body.length < contentLength) break

          // Extraire le corps complet
          body = body.substring(0, contentLength)
          buffer = buffer.substring(headerEnd + 4 + contentLength)

          const res = this.createResponse(socket, request.headers)

          // Run middlewares
          let idx = 0
          const run = () => {
            if (idx < this.middlewares.length) {
              const fn = this.middlewares[idx++]
              fn(request, res, run)
            } else {
              const routeKey = `${request.method}:${request.path}`
              const handler = this.routes.get(routeKey)

              if (!handler) {
                return res.send(404, { error: `Route ${request.method} ${request.path} not found` })
              }

              try {
                handler(request, res, body, request.query)
              } catch (err) {
                console.error('Handler error:', err)
                res.send(500, { error: 'Internal Server Error' })
              }
            }
          }
          run()
        }
      })

      socket.on('error', () => {})
    })

    server.listen(port, cb)
    return server
  }
}

// Application
const app = new HTTPServer()

// Middleware: logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`)
  next()
})

// Middleware: CORS
app.use((req, res, next) => {
  res.headers['Access-Control-Allow-Origin'] = '*'
  res.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
  if (req.method === 'OPTIONS') {
    return res.send(204, null)
  }
  next()
})

// Routes
app.get('/', (req, res) => {
  res.send(200, {
    service: 'HTTP Server from scratch',
    version: '1.0.0',
    uptime: process.uptime()
  })
})

app.get('/hello', (req, res) => {
  res.send(200, { message: 'Hello World', path: req.path, query: req.query })
})

app.post('/echo', (req, res, body) => {
  const parsed = JSON.parse(body || '{}')
  res.send(200, { echo: parsed, headers: req.headers })
})

app.listen(3000, () => console.log('Server on :3000'))
```

### Réponses aux questions
1. **Content-Length** : Indique la taille exacte du body. Nécessaire pour savoir quand une requête est complète (surtout en keep-alive).
2. **Sans Connection: close** : Le serveur laisse la connexion ouverte. Sans keep-alive explicite, HTTP/1.1 ferme. Notre serveur doit parser le header pour décider.
3. **Transfer-Encoding: chunked** : Chaque chunk commence par sa taille en hexa. Le dernier chunk a taille 0. Il faut parser chunk par chunk.

---

## Solution TP 2 — Reverse proxy

### Améliorations clés du reverse proxy

```javascript
// least-connections support
leastConnections() {
  let min = Infinity
  let chosen = null
  for (const b of this.backends) {
    if (b.healthy && b.activeConnections < min) {
      min = b.activeConnections
      chosen = b
    }
  }
  return chosen
}

// WebSocket support
handleUpgrade(req, socket, head) {
  const backend = this.getNextBackend()
  const proxySocket = net.connect(backend.port, backend.host, () => {
    proxySocket.write(head)
    socket.pipe(proxySocket).pipe(socket)
  })
}

// Timeout handling
proxyReq.setTimeout(30000, () => {
  proxyReq.destroy()
  clientRes.writeHead(504)
  clientRes.end('Gateway Timeout')
})
```

### Test harness
```bash
# Lancer 3 backends
for port in 3001 3002 3003; do
  node -e "
    require('http').createServer((req, res) => {
      res.end(JSON.stringify({backend: $port, pid: process.pid}))
    }).listen($port)
  " &
done

# Lancer le proxy
node reverse-proxy.js

# Tester le round-robin
for i in {1..6}; do
  curl -s http://localhost:8080/
  echo
done
```
