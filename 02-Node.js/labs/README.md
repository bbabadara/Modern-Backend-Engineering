# Labs — Node.js

## TP 1 : API REST avec Fastify + Prisma + PostgreSQL

**Objectif** : Construire une API REST complète pour un système de blog

### Architecture
```
Fastify → Prisma → PostgreSQL
   ↓
  Swagger (Auto-generated)
   ↓
  Tests avec tap
```

### Modèle de données
```prisma
// prisma/schema.prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  posts     Post[]
  createdAt DateTime @default(now())
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String
  published Boolean  @default(false)
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
  tags      Tag[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Tag {
  id    Int    @id @default(autoincrement())
  name  String @unique
  posts Post[]
}
```

### Endpoints à implémenter
```
GET    /api/users          — Liste des utilisateurs (pagination)
GET    /api/users/:id      — Utilisateur avec ses posts
POST   /api/users          — Créer un utilisateur
PUT    /api/users/:id      — Mettre à jour un utilisateur
DELETE /api/users/:id      — Supprimer un utilisateur

GET    /api/posts          — Liste des posts (filtres: published, tag, authorId)
GET    /api/posts/:id      — Post avec auteur et tags
POST   /api/posts          — Créer un post
PUT    /api/posts/:id      — Mettre à jour un post
DELETE /api/posts/:id      — Supprimer un post

GET    /api/tags           — Liste des tags
POST   /api/tags           — Créer un tag
```

### Consignes
1. Configurer Fastify avec les plugins officiels (@fastify/swagger, @fastify/cors)
2. Implémenter tous les CRUD avec validation JSON Schema
3. Pagination avec cursor-based (paramètres cursor et limit)
4. Filtres sur GET /posts : published, tag (nom), authorId
5. Tests avec node:test (natif)
6. Docker Compose pour PostgreSQL

### Contrainte technique
- Ne PAS utiliser Express
- Toutes les routes doivent avoir une validation de schéma
- Format des erreurs uniforme : `{ error: { code, message, details? } }`

### Démarrage
```bash
npm init -y
npm install fastify @prisma/client @fastify/swagger @fastify/cors
npm install -D prisma tsx @types/node
npx prisma init
# Configurer DATABASE_URL dans .env
npx prisma migrate dev --name init
```

---

## TP 2 : Real-time dashboard avec WebSocket + Streams

**Objectif** : Créer un dashboard temps réel qui traite un flux de données

### Architecture
```
Data Generator (stream) → Fastify Server → WebSocket → Client Browser
                               ↓
                          Aggregator (Transform Stream)
                               ↓
                          PostgreSQL (timescale)
```

### Étape 1 : Data Generator
```javascript
// generator.js — génère des events de trading simulés
class TradeGenerator extends Readable {
  constructor() {
    super({ objectMode: true })
    this.symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA']
  }

  _read() {
    setInterval(() => {
      const trade = {
        symbol: this.symbols[Math.floor(Math.random() * this.symbols.length)],
        price: 100 + Math.random() * 200,
        volume: Math.floor(Math.random() * 10000),
        timestamp: Date.now(),
        type: Math.random() > 0.5 ? 'buy' : 'sell',
      }
      this.push(trade)
    }, 100)
  }
}
```

### Étape 2 : Aggregator Transform
```javascript
// aggregator.js — fenêtre glissante de 1 minute
class PriceAggregator extends Transform {
  constructor(windowMs = 60000) {
    super({ objectMode: true })
    this.window = windowMs
    this.buckets = new Map()
  }

  _transform(trade, encoding, callback) {
    const key = trade.symbol
    if (!this.buckets.has(key)) {
      this.buckets.set(key, [])
    }

    const bucket = this.buckets.get(key)
    bucket.push(trade)

    // Nettoyer les vieux trades
    const cutoff = Date.now() - this.window
    while (bucket.length > 0 && bucket[0].timestamp < cutoff) {
      bucket.shift()
    }

    // Calculer les stats
    const prices = bucket.map(t => t.price)
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length
    const min = Math.min(...prices)
    const max = Math.max(...prices)

    this.push({
      symbol: key,
      avg: avg.toFixed(2),
      min: min.toFixed(2),
      max: max.toFixed(2),
      trades: bucket.length,
      lastPrice: trade.price,
      timestamp: Date.now(),
    })

    callback()
  }
}
```

### Étape 3 : WebSocket Server
```javascript
// server.js — Fastify + WebSocket
import Fastify from 'fastify'
import fastifyWebsocket from '@fastify/websocket'

const app = Fastify({ logger: true })
await app.register(fastifyWebsocket)

const generator = new TradeGenerator()
const aggregator = new PriceAggregator()
generator.pipe(aggregator)

app.register(async function (fastify) {
  fastify.get('/ws/trades', { websocket: true }, (socket, req) => {
    const onData = (data) => {
      if (socket.readyState === 1) { // OPEN
        socket.send(JSON.stringify(data))
      }
    }

    aggregator.on('data', onData)

    socket.on('close', () => {
      aggregator.off('data', onData)
    })
  })
})

await app.listen({ port: 3000 })
```

### Étape 4 : Client Dashboard (HTML)
```html
<!DOCTYPE html>
<html>
<body>
  <table id="trades">
    <thead>
      <tr><th>Symbol</th><th>Price</th><th>Avg</th><th>Min</th><th>Max</th><th>Trades</th></tr>
    </thead>
    <tbody id="tbody"></tbody>
  </table>

  <script>
    const ws = new WebSocket('ws://localhost:3000/ws/trades')
    const data = {}

    ws.onmessage = (event) => {
      const trade = JSON.parse(event.data)
      data[trade.symbol] = trade
      render()
    }

    function render() {
      const tbody = document.getElementById('tbody')
      tbody.innerHTML = Object.values(data).map(t => `
        <tr>
          <td>${t.symbol}</td>
          <td>$${t.lastPrice}</td>
          <td>$${t.avg}</td>
          <td>$${t.min}</td>
          <td>$${t.max}</td>
          <td>${t.trades}</td>
        </tr>
      `).join('')
    }
  </script>
</body>
</html>
```

### Livrables
- API CRUD complète avec Fastify
- Tests POST / GET / PUT / DELETE
- Génération automatique Swagger
- Dashboard temps réel fonctionnel
