# Labs — Introduction au Backend Engineering

## TP 1 : Découverte de l'écosystème backend

**Objectif** : Déployer une stack backend complète avec Docker Compose

### Prérequis
- Docker Desktop
- VS Code
- curl ou Bruno

### Étapes

**1. Initialisation du projet**
```bash
mkdir fullstack-lab && cd fullstack-lab
```

**2. API Node.js (Fastify)**
```javascript
// api/server.js
import Fastify from 'fastify'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const app = Fastify({ logger: true })

app.get('/users', async () => {
  return prisma.user.findMany()
})

app.post('/users', async (req) => {
  const { name, email } = req.body
  return prisma.user.create({ data: { name, email } })
})

await app.listen({ port: 3000, host: '0.0.0.0' })
```

**3. Schéma Prisma**
```prisma
// api/prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
}
```

**4. Docker Compose complet**
```yaml
# docker-compose.yml
services:
  api:
    build: ./api
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/lab
    depends_on: [db]

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: lab
    volumes: [pgdata:/var/lib/postgresql/data]

volumes: { pgdata: }
```

**5. Tester**
```bash
docker compose up -d
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com"}'
curl http://localhost:3000/users
```

### Livrables
- docker-compose.yml fonctionnel
- API CRUD avec Prisma
- Script de seed

---

## TP 2 : Benchmark de 3 frameworks

**Objectif** : Comparer les performances de Fastify, FastAPI et Gin

### Architecture
```
Client (bombardier) → docker-compose → 3 services
                                       → Fastify (port 3001)
                                       → FastAPI  (port 3002)
                                       → Gin      (port 3003)
```

### 1. Service Fastify
```javascript
// benchmark/fastify/server.js
import Fastify from 'fastify'
const app = Fastify()
app.get('/ping', async () => ({ pong: true }))
app.listen({ port: 3001, host: '0.0.0.0' })
```

### 2. Service FastAPI
```python
# benchmark/fastapi/main.py
from fastapi import FastAPI
app = FastAPI()
@app.get("/ping")
async def ping():
    return {"pong": True}
# uvicorn main:app --host 0.0.0.0 --port 3002
```

### 3. Service Gin
```go
// benchmark/gin/main.go
package main
import "github.com/gin-gonic/gin"
func main() {
    r := gin.Default()
    r.GET("/ping", func(c *gin.Context) {
        c.JSON(200, gin.H{"pong": true})
    })
    r.Run(":3003")
}
```

### 4. Benchmark
```bash
# Installer bombardier
go install github.com/codesenberg/bombardier@latest

# Lancer les benchmarks (connexions simultanées)
for port in 3001 3002 3003; do
  echo "=== Testing port $port ==="
  bombardier -c 100 -n 10000 http://localhost:$port/ping
done
```

### 5. Analyse
| Métrique       | Fastify | FastAPI | Gin |
|---------------|---------|---------|-----|
| req/s         |         |         |     |
| Latence moyenne |       |         |     |
| Percentile 99  |         |         |     |
| Erreurs       |         |         |     |

### Livrables
- 3 services conteneurisés
- Script de benchmark
- Tableau comparatif
- Analyse des résultats
