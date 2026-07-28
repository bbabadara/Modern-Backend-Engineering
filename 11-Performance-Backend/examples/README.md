# Exemples — Performance Backend

## Exemple 1 : Profiling Node.js avec Clinic.js

```javascript
// server.js — à lancer avec clinic
const express = require('express');
const app = express();

app.get('/api/heavy', (req, res) => {
  // Simulation d'une tâche CPU-intensive
  let result = 0;
  for (let i = 0; i < 1000000; i++) {
    result += Math.sqrt(i) * Math.sin(i);
  }
  res.json({ result });
});

app.listen(3000);
```

```bash
# Lancer le profiling
clinic doctor -- node server.js
# Load test
wrk -t4 -c100 -d30s http://localhost:3000/api/heavy
# Arrêter le serveur, Clinic génère un rapport
```

## Exemple 2 : Cache Redis avec invalidation

```javascript
import Redis from 'ioredis';

class CacheManager {
  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST,
      port: 6379,
      retryStrategy: (times) => Math.min(times * 50, 2000),
    });
  }

  async getOrSet(key, fetchFn, ttl = 3600) {
    const cached = await this.redis.get(key);
    if (cached) {
      return JSON.parse(cached);
    }

    const data = await fetchFn();
    await this.redis.set(key, JSON.stringify(data), 'EX', ttl);
    return data;
  }

  async invalidate(pattern) {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(keys);
    }
  }

  async setJSON(key, data, ttl = 3600) {
    await this.redis.set(key, JSON.stringify(data), 'EX', ttl);
  }

  async getJSON(key) {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }
}

export const cache = new CacheManager();
```

## Exemple 3 : Connection pooling optimal

```javascript
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,

  // Pool configuration
  max: 20,
  min: 4,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,

  // Statement timeout (évite les queries bloquantes)
  statement_timeout: 10000,

  // Application name pour le monitoring
  application_name: 'my-api',
});

// Wrapper avec monitoring
const query = async (text, params) => {
  const start = Date.now();
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    const duration = Date.now() - start;
    logQuery(text, duration, result.rowCount);
    return result;
  } finally {
    client.release();
  }
};

function logQuery(text, duration, rows) {
  if (duration > 100) {
    console.warn(`Slow query (${duration}ms): ${text.slice(0, 100)}`);
  }
}
```

## Exemple 4 : DataLoader pour le N+1 problem

```javascript
import DataLoader from 'dataloader';

// Batch function
async function batchUsers(ids) {
  const users = await db.query(
    'SELECT * FROM users WHERE id = ANY($1)',
    [ids]
  );
  // DataLoader requires ordered results
  const userMap = new Map(users.map(u => [u.id, u]));
  return ids.map(id => userMap.get(id) || null);
}

const userLoader = new DataLoader(batchUsers, {
  maxBatchSize: 100,
  cache: true,
});

// Usage
async function getPostWithAuthor(postId) {
  const post = await db.posts.findById(postId);
  const author = await userLoader.load(post.authorId);
  return { ...post, author };
}
```

## Exemple 5 : Pagination par curseur

```javascript
// API endpoint
app.get('/api/users', async (req, res) => {
  const { cursor, limit = 20 } = req.query;

  let query = 'SELECT * FROM users';
  const params = [];

  if (cursor) {
    query += ' WHERE id > $1';
    params.push(parseInt(cursor));
  }

  query += ' ORDER BY id ASC LIMIT $' + (params.length + 1);
  params.push(parseInt(limit) + 1); // Fetch one extra to check for next page

  const result = await db.query(query, params);
  const hasMore = result.rows.length > limit;
  const items = hasMore ? result.rows.slice(0, limit) : result.rows;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  res.json({
    data: items,
    pagination: {
      nextCursor,
      hasMore,
    },
  });
});
```

## Exemple 6 : Benchmark d'une fonction

```javascript
// bench.js
import { performance } from 'node:perf_hooks';

function benchmark(fn, iterations = 10000, label = 'benchmark') {
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    fn();
  }
  const duration = performance.now() - start;
  const opsPerSec = (iterations / duration) * 1000;

  console.log(`${label}:`);
  console.log(`  ${iterations} iterations in ${duration.toFixed(2)}ms`);
  console.log(`  ${opsPerSec.toFixed(0)} ops/sec`);
  console.log(`  ${(duration / iterations).toFixed(4)}ms per iteration`);
}

// Usage
function expensiveSort(arr) {
  return arr.sort((a, b) => b - a);
}

const data = Array.from({ length: 1000 }, () => Math.random());
benchmark(() => expensiveSort([...data]), 1000, 'expensiveSort');
```

## Exemple 7 : Monitoring Prometheus

```javascript
import prometheus from 'prom-client';
import express from 'express';

// Collect defaults (CPU, memory, etc.)
prometheus.collectDefaultMetrics();

// Custom metrics
const httpRequestsTotal = new prometheus.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status'],
});

const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

const activeRequests = new prometheus.Gauge({
  name: 'http_requests_active',
  help: 'Number of active requests',
});

// Middleware
app.use((req, res, next) => {
  activeRequests.inc();

  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    httpRequestsTotal.inc({
      method: req.method,
      route: req.route?.path || req.path,
      status: res.statusCode,
    });
    end({ method: req.method, route: req.route?.path || req.path });
    activeRequests.dec();
  });

  next();
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', prometheus.register.contentType);
  res.send(await prometheus.register.metrics());
});
```

## Exemple 8 : Optimisation de requêtes SQL

```sql
-- AVANT : Full table scan
SELECT u.*, COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.created_at > '2026-01-01'
GROUP BY u.id;

-- APRÈS : Avec index et sous-requête optimisée
CREATE INDEX idx_users_created ON users(created_at);
CREATE INDEX idx_orders_user ON orders(user_id);

SELECT u.*, COALESCE(o.order_count, 0) as order_count
FROM users u
LEFT JOIN (
  SELECT user_id, COUNT(*) as order_count
  FROM orders
  GROUP BY user_id
) o ON u.id = o.user_id
WHERE u.created_at > '2026-01-01';
```

## Exemple 9 : Stream processing avec backpressure

```javascript
import { createReadStream } from 'node:fs';
import { Transform, pipeline } from 'node:stream';
import { promisify } from 'node:util';

const pipelineAsync = promisify(pipeline);

async function processLargeFile(inputPath, outputPath) {
  const readStream = createReadStream(inputPath, {
    highWaterMark: 64 * 1024, // 64KB chunks
  });

  const transformStream = new Transform({
    readableObjectMode: false,
    writableObjectMode: false,
    transform(chunk, encoding, callback) {
      // Traitement avec backpressure automatique
      const processed = chunk
        .toString()
        .split('\n')
        .map(line => line.toUpperCase())
        .join('\n');
      callback(null, processed);
    },
  });

  const writeStream = createWriteStream(outputPath);

  await pipelineAsync(readStream, transformStream, writeStream);
  console.log('File processed successfully');
}
```

## Exemple 10 : Index composé optimal

```sql
-- Analyse du plan de requête
EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE user_id = 123
  AND status = 'pending'
  AND created_at > '2026-01-01'
ORDER BY created_at DESC
LIMIT 20;

-- Index optimal pour cette requête
CREATE INDEX idx_orders_user_status_date
ON orders(user_id, status, created_at DESC);

-- L'ordre des colonnes dans l'index doit correspondre
-- 1. Égalité (WHERE =)
-- 2. Plage (WHERE >, <)
-- 3. Tri (ORDER BY)
```
