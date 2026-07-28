# Exemples — Introduction au Backend Engineering

## 1. Hello World HTTP Server (multi-langage)

### Node.js (Fastify)
```javascript
// server.js — Fastify HTTP server
import Fastify from 'fastify'

const app = Fastify({ logger: true })

app.get('/health', async () => ({ status: 'ok' }))

app.get('/hello/:name', async (req) => ({
  message: `Hello, ${req.params.name}!`,
  timestamp: new Date().toISOString()
}))

const start = async () => {
  try {
    await app.listen({ port: 3000 })
    console.log('Server running on http://localhost:3000')
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}
start()
```

### Python (FastAPI)
```python
# main.py — FastAPI HTTP server
from fastapi import FastAPI
from datetime import datetime

app = FastAPI()

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/hello/{name}")
async def hello(name: str):
    return {
        "message": f"Hello, {name}!",
        "timestamp": datetime.utcnow().isoformat()
    }

# uvicorn main:app --reload
```

### Go (Gin)
```go
// main.go — Gin HTTP server
package main

import (
    "net/http"
    "time"
    "github.com/gin-gonic/gin"
)

func main() {
    r := gin.Default()

    r.GET("/health", func(c *gin.Context) {
        c.JSON(http.StatusOK, gin.H{"status": "ok"})
    })

    r.GET("/hello/:name", func(c *gin.Context) {
        name := c.Param("name")
        c.JSON(http.StatusOK, gin.H{
            "message":   "Hello, " + name + "!",
            "timestamp": time.Now().UTC().Format(time.RFC3339),
        })
    })

    r.Run(":3000")
}
```

### Rust (Axum)
```rust
// main.rs — Axum HTTP server
use axum::{Router, routing::get, Json};
use serde::Serialize;
use std::collections::HashMap;

#[derive(Serialize)]
struct HelloResponse {
    message: String,
    timestamp: String,
}

async fn hello(axum::extract::Path(name): axum::extract::Path<String>) -> Json<HelloResponse> {
    Json(HelloResponse {
        message: format!("Hello, {}!", name),
        timestamp: chrono::Utc::now().to_rfc3339(),
    })
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/health", get(|| async { Json(serde_json::json!({"status": "ok"})) }))
        .route("/hello/:name", get(hello));

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

## 2. Dockerfile multi-stage (Node.js)

```dockerfile
# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

# Stage 2: Production
FROM node:22-alpine
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER nodejs
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

## 3. CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
        env:
          DATABASE_URL: postgres://postgres:test@localhost:5432/test
```

## 4. Docker Compose (stack complète)

```yaml
# docker-compose.yml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis
    environment:
      DATABASE_URL: postgres://user:pass@postgres:5432/db
      REDIS_URL: redis://redis:6379

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: db
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  pgdata:
```

## 5. Benchmark comparatif (simple)

```bash
# Installer bombardier
# go install github.com/codesenberg/bombardier@latest

# Benchmark Node.js (Fastify)
bombardier -c 100 -n 100000 http://localhost:3000/hello/world

# Benchmark Go (Gin)
bombardier -c 100 -n 100000 http://localhost:3000/hello/world

# Benchmark Python (FastAPI + Uvicorn)
bombardier -c 100 -n 100000 http://localhost:8000/hello/world

# Résultats typiques (req/s, M1 Pro) :
# Fastify : ~80 000
# Gin     : ~120 000
# FastAPI : ~25 000
# Axum    : ~180 000
```

## 6. Health Check avancé

```typescript
// health.ts
import { createServer } from 'http'

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy'
  version: string
  uptime: number
  checks: {
    database: boolean
    cache: boolean
    disk: { total: number; free: number }
  }
}

const checks = {
  database: async (): Promise<boolean> => {
    // Vérifie la connexion PostgreSQL
    return true
  },
  cache: async (): Promise<boolean> => {
    // PING Redis
    return true
  }
}

createServer(async (req, res) => {
  if (req.url === '/health') {
    const dbOk = await checks.database()
    const cacheOk = await checks.cache()
    const status: HealthStatus = {
      status: dbOk && cacheOk ? 'healthy' : 'degraded',
      version: process.env.APP_VERSION || '1.0.0',
      uptime: process.uptime(),
      checks: {
        database: dbOk,
        cache: cacheOk,
        disk: { total: 1e9, free: 5e8 }
      }
    }
    res.writeHead(status.status === 'healthy' ? 200 : 503, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(status))
  }
}).listen(3000)
```

## 7. Configuration d'environnement (12-factor app)

```typescript
// config.ts
const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    url: process.env.DATABASE_URL || 'postgres://localhost:5432/dev',
    pool: {
      min: parseInt(process.env.DB_POOL_MIN || '2', 10),
      max: parseInt(process.env.DB_POOL_MAX || '10', 10),
    }
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  jwt: {
    secret: process.env.JWT_SECRET!,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  },
  logLevel: process.env.LOG_LEVEL || 'info',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
} as const

export default config
```

## 8. Graceful Shutdown

```typescript
// graceful.ts
import { createServer } from 'http'

const server = createServer((req, res) => {
  res.end('ok')
})

const shutdown = async (signal: string) => {
  console.log(`Received ${signal}, shutting down gracefully...`)
  server.close(() => {
    console.log('HTTP server closed')
    process.exit(0)
  })
  // Force shutdown after 30s
  setTimeout(() => {
    console.error('Forced shutdown after timeout')
    process.exit(1)
  }, 30000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

server.listen(3000)
```
