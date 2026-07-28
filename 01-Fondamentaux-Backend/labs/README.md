# Labs — Fondamentaux Backend

## TP 1 : Construire un serveur HTTP/1.1 from scratch

**Objectif** : Implémenter un serveur HTTP minimal en TCP raw

### Consignes
Écrire un serveur TCP qui implémente le protocole HTTP/1.1 :
1. Parse la requête (method, path, headers)
2. Route vers des handlers (GET /, GET /hello, POST /echo)
3. Gère les status codes (200, 404, 405, 500)
4. Supporte Content-Type et Content-Length
5. Gère les connexions keep-alive

### Architecture
```
Client HTTP → [TCP] → Parser HTTP → Router → Handler → [TCP] → Client
```

### Implémentation

```javascript
// http-server.js
import net from 'net'

class HTTPServer {
  constructor() {
    this.routes = new Map()
    this.server = net.createServer((socket) => this.handleConnection(socket))
  }

  get(path, handler) {
    this.routes.set(`GET:${path}`, handler)
  }

  post(path, handler) {
    this.routes.set(`POST:${path}`, handler)
  }

  handleConnection(socket) {
    let buffer = ''

    socket.on('data', (chunk) => {
      buffer += chunk.toString()

      // Vérifier si la requête est complète (fin headers)
      const headerEnd = buffer.indexOf('\r\n\r\n')
      if (headerEnd === -1) return // Attendre plus de données

      const request = this.parseRequest(buffer.substring(0, headerEnd))
      const body = buffer.substring(headerEnd + 4)

      if (request.method === 'POST' && request.headers['content-length']) {
        const contentLength = parseInt(request.headers['content-length'])
        if (body.length < contentLength) return // Attendre le body complet
      }

      this.handleRequest(socket, request, body)
    })
  }

  parseRequest(headerStr) {
    const lines = headerStr.split('\r\n')
    const [method, path, version] = lines[0].split(' ')
    const headers = {}

    for (let i = 1; i < lines.length; i++) {
      const colon = lines[i].indexOf(':')
      if (colon > 0) {
        const key = lines[i].substring(0, colon).trim().toLowerCase()
        const value = lines[i].substring(colon + 1).trim()
        headers[key] = value
      }
    }

    return { method, path, version, headers }
  }

  handleRequest(socket, request, body) {
    const routeKey = `${request.method}:${request.path}`
    const handler = this.routes.get(routeKey)

    const res = {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: '',
      send: (statusCode, data) => {
        this.sendResponse(socket, statusCode, data, request.headers)
      }
    }

    if (!handler) {
      return this.sendResponse(socket, 404, { error: 'Not Found' }, request.headers)
    }

    try {
      handler(request, res, body)
    } catch (err) {
      this.sendResponse(socket, 500, { error: 'Internal Server Error' }, request.headers)
    }
  }

  sendResponse(socket, statusCode, data, requestHeaders) {
    const body = Buffer.from(JSON.stringify(data))
    const statusText = {
      200: 'OK', 201: 'Created', 404: 'Not Found',
      405: 'Method Not Allowed', 500: 'Internal Server Error'
    }[statusCode] || 'Unknown'

    const keepAlive = requestHeaders?.['connection'] === 'keep-alive'

    const response = [
      `HTTP/1.1 ${statusCode} ${statusText}`,
      `Content-Type: application/json`,
      `Content-Length: ${body.length}`,
      `Connection: ${keepAlive ? 'keep-alive' : 'close'}`,
      '',
      body.toString(),
    ].join('\r\n')

    socket.write(response)
    if (!keepAlive) socket.end()
  }

  listen(port, callback) {
    this.server.listen(port, callback)
  }
}

// Routes
const app = new HTTPServer()

app.get('/', (req, res) => {
  res.send(200, { message: 'Welcome', uptime: process.uptime() })
})

app.get('/hello', (req, res) => {
  res.send(200, { message: 'Hello, World!' })
})

app.post('/echo', (req, res, body) => {
  res.send(200, { echo: body, headers: req.headers })
})

app.listen(3000, () => {
  console.log('HTTP server running on :3000')
})
```

### Tests
```bash
# GET
curl -v http://localhost:3000/
curl -v http://localhost:3000/hello

# POST
curl -v -X POST http://localhost:3000/echo \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'

# 404
curl -v http://localhost:3000/notfound

# Keep-Alive
curl -v --http1.1 http://localhost:3000/
```

### Questions
1. Pourquoi le `Content-Length` est-il nécessaire ?
2. Que se passe-t-il si on n'envoie pas `Connection: close` ?
3. Comment gérer le Transfer-Encoding: chunked ?

---

## TP 2 : Reverse proxy + load balancing

**Objectif** : Créer un reverse proxy avec round-robin, health checks et metrics

### Architecture
```
Client → [Reverse Proxy :8080] → Backend 1 (:3001)
                                  Backend 2 (:3002)
                                  Backend 3 (:3003)
```

### Implémentation

```javascript
// reverse-proxy.js
import http from 'http'

class ReverseProxy {
  constructor() {
    this.backends = []
    this.current = 0
    this.server = http.createServer((req, res) => this.handleRequest(req, res))
  }

  addBackend(host, port, weight = 1) {
    this.backends.push({ host, port, weight, healthy: true, failures: 0 })
  }

  getNextBackend() {
    // Weighted round-robin
    const healthyBackends = this.backends.filter(b => b.healthy)
    if (healthyBackends.length === 0) return null

    const idx = this.current % healthyBackends.length
    this.current++
    return healthyBackends[idx]
  }

  handleRequest(clientReq, clientRes) {
    const backend = this.getNextBackend()
    if (!backend) {
      clientRes.writeHead(503, { 'Content-Type': 'application/json' })
      return clientRes.end(JSON.stringify({ error: 'No healthy backends' }))
    }

    const proxyReq = http.request({
      hostname: backend.host,
      port: backend.port,
      path: clientReq.url,
      method: clientReq.method,
      headers: {
        ...clientReq.headers,
        'x-forwarded-for': clientReq.socket.remoteAddress,
        'x-forwarded-host': clientReq.headers.host,
      },
    })

    proxyReq.on('response', (proxyRes) => {
      backend.failures = 0
      clientRes.writeHead(proxyRes.statusCode, proxyRes.headers)
      proxyRes.pipe(clientRes)
    })

    proxyReq.on('error', () => {
      backend.failures++
      if (backend.failures >= 3) {
        backend.healthy = false
        console.log(`Marking ${backend.host}:${backend.port} as unhealthy`)
        // Retry after 10s
        setTimeout(() => {
          backend.healthy = true
          backend.failures = 0
          console.log(`Marking ${backend.host}:${backend.port} as healthy`)
        }, 10000)
      }
      clientRes.writeHead(502)
      clientRes.end('Bad Gateway')
    })

    proxyReq.end()
  }

  startHealthChecks(interval = 5000) {
    setInterval(() => {
      for (const backend of this.backends) {
        const req = http.get(`http://${backend.host}:${backend.port}/health`, (res) => {
          if (res.statusCode === 200) {
            backend.healthy = true
            backend.failures = 0
          }
        })
        req.on('error', () => {
          backend.healthy = false
        })
        req.setTimeout(2000, () => {
          req.destroy()
          backend.healthy = false
        })
      }
    }, interval)
  }

  listen(port) {
    this.server.listen(port, () => {
      console.log(`Reverse proxy listening on :${port}`)
    })
  }
}

// Usage
const proxy = new ReverseProxy()
proxy.addBackend('localhost', 3001)
proxy.addBackend('localhost', 3002)
proxy.addBackend('localhost', 3003)
proxy.startHealthChecks()
proxy.listen(8080)
```

### Questions
1. Comment implémenter least-connections au lieu de round-robin ?
2. Comment gérer les WebSocket (upgrade) ?
3. Que faire en cas de réponse lente (timeout) ?

### Livrables
- Serveur HTTP/1.1 from scratch
- Reverse proxy avec health checks
- Tests avec curl
- Rapport d'analyse
