# Solutions — Introduction au Backend Engineering

## Solution TP 1 — Stack complète

### docker-compose.yml final
```yaml
version: '3.8'
services:
  api:
    build:
      context: ./api
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/lab
      NODE_ENV: production
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: lab
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d lab"]
      interval: 5s
      timeout: 5s
      retries: 5
    ports:
      - "5432:5432"

volumes:
  pgdata:
```

### API Dockerfile
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY prisma ./prisma
RUN npx prisma generate
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

### Script de seed
```javascript
// prisma/seed.js
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

const users = [
  { name: 'Alice', email: 'alice@example.com' },
  { name: 'Bob', email: 'bob@example.com' },
  { name: 'Charlie', email: 'charlie@example.com' },
]

for (const user of users) {
  await prisma.user.upsert({
    where: { email: user.email },
    update: {},
    create: user,
  })
}

console.log('Seeded', users.length, 'users')
await prisma.$disconnect()
```

### Procédure
```bash
git init
npm init -y
npm install fastify @prisma/client
npm install -D prisma tsx
npx prisma init
# Copier schema.prisma, server.js, seed.js
docker compose up -d
npx prisma migrate dev --name init
npx tsx prisma/seed.js
curl http://localhost:3000/users
```

---

## Solution TP 2 — Benchmark

### docker-compose.bench.yml
```yaml
services:
  fastify:
    build: ./benchmark/fastify
    ports: ["3001:3001"]
  fastapi:
    build: ./benchmark/fastapi
    ports: ["3002:3002"]
  gin:
    build: ./benchmark/gin
    ports: ["3003:3003"]
```

### Résultats typiques
```
=== Testing port 3001 (Fastify) ===
Reqs/sec:   85,234
Avg Lat:    1.17ms
P99 Lat:    4.32ms

=== Testing port 3002 (FastAPI) ===
Reqs/sec:   22,456
Avg Lat:    4.45ms
P99 Lat:    12.87ms

=== Testing port 3003 (Gin) ===
Reqs/sec:   125,678
Avg Lat:    0.79ms
P99 Lat:    2.15ms
```

### Interprétation
- Gin (Go) est ~5x plus rapide que FastAPI (Python)
- Fastify (Node.js) est ~3.8x plus rapide que FastAPI
- Pour des workloads CPU-intensifs, l'écart se creuse à cause du GIL (Python)
- Pour des workloads I/O-bound, Fastify se rapproche de Gin grâce à l'event loop
