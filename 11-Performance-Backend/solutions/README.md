# Corrigés — Performance Backend

## TP 1 : Optimisation d'une API lente

### Correction 1 — N+1 Queries

```javascript
// AVANT : N+1
app.get('/api/products', async (req, res) => {
  const products = await Product.findAll();
  for (const product of products) {
    product.categories = await Category.findAll({ where: { productId: product.id } });
    product.tags = await Tag.findAll({ where: { productId: product.id } });
  }
  res.json(products);
});

// APRÈS : Eager loading
app.get('/api/products', async (req, res) => {
  const products = await Product.findAll({
    include: [
      { model: Category, as: 'categories' },
      { model: Tag, as: 'tags' },
      { model: Variant, as: 'variants' },
    ],
    limit: 50,
  });
  res.json(products);
});
```

**Gain mesuré :** 3.2s → 120ms (26x plus rapide)

### Correction 2 — Index manquants

```sql
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
```

**Gain mesuré :** 120ms → 45ms

### Correction 3 — Cache Redis

```javascript
app.get('/api/products', async (req, res) => {
  const cacheKey = 'products:all';

  const cached = await redis.get(cacheKey);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json(JSON.parse(cached));
  }

  const products = await Product.findAll({ include: [...] });
  await redis.set(cacheKey, JSON.stringify(products), 'EX', 300);
  res.set('X-Cache', 'MISS');
  res.json(products);
});
```

**Gain mesuré :** 45ms → 8ms (cache hit)

### Correction 4 — Compression

```javascript
import compression from 'express-compression';

app.use(compression({
  brotli: { enabled: true, quality: 6 },
  gzip: { level: 6 },
  threshold: 1024, // compresser si > 1KB
}));
```

**Gain mesuré :** Taille réponse 1.8MB → 180KB (90% réduction)

### Correction 5 — Connection pool

```javascript
const pool = new Pool({
  max: 20,
  min: 4,
  idleTimeoutMillis: 5000,
  connectionTimeoutMillis: 2000,
  statement_timeout: 5000,
});
```

**Gain mesuré :** Élimination des timeouts de connexion

### Rapport final

| Métrique | Avant | Après | Gain |
|----------|-------|-------|------|
| Latence moyenne | 3.2s | 8ms (cache) | 400x |
| p95 latency | 5.1s | 150ms | 34x |
| Throughput | 50 req/s | 2500 req/s | 50x |
| Erreurs | 5% | 0.01% | 500x |
| Taille réponse | 1.8MB | 180KB | 10x |
| Cache hit ratio | 0% | 92% | — |

---

## TP 2 : Cache Redis multi-niveaux

### Implémentation L1 + L2

```javascript
import { LRUCache } from 'lru-cache';
import Redis from 'ioredis';

class MultiLevelCache {
  constructor() {
    this.l1 = new LRUCache({
      max: 500,           // max 500 entries
      maxSize: 100 * 1024 * 1024, // 100 MB
      sizeCalculation: (value) => JSON.stringify(value).length,
      ttl: 10 * 1000,    // 10s TTL
    });

    this.l2 = new Redis({
      host: process.env.REDIS_HOST,
      port: 6379,
      enableOfflineQueue: false,
    });
  }

  async get(key, fetchFn, l2ttl = 300) {
    // L1 cache
    const fromL1 = this.l1.get(key);
    if (fromL1 !== undefined) {
      return { data: fromL1, level: 'L1' };
    }

    // L2 cache
    const fromL2 = await this.l2.get(key);
    if (fromL2) {
      const data = JSON.parse(fromL2);
      this.l1.set(key, data); // populate L1
      return { data, level: 'L2' };
    }

    // Origin
    const data = await fetchFn();
    await this.l2.set(key, JSON.stringify(data), 'EX', l2ttl);
    this.l1.set(key, data);
    return { data, level: 'origin' };
  }

  async invalidate(key) {
    this.l1.delete(key);
    await this.l2.del(key);
  }

  async invalidatePattern(pattern) {
    const keys = await this.l2.keys(pattern);
    if (keys.length > 0) {
      keys.forEach(k => this.l1.delete(k));
      await this.l2.del(keys);
    }
  }
}

export const cache = new MultiLevelCache();
```

### Cache warming

```javascript
async function warmCache() {
  const popularArticles = await Article.findAll({
    order: [['views', 'DESC']],
    limit: 1000,
    include: [Author, Category],
  });

  let warmed = 0;
  for (const article of popularArticles) {
    const key = `article:${article.id}`;
    await cache.l2.set(key, JSON.stringify(article), 'EX', 3600);
    warmed++;
  }

  console.log(`Cache warmed: ${warmed} articles`);
}
```

### Monitoring

```javascript
const cacheHitsL1 = new prometheus.Counter({
  name: 'cache_hits_l1_total',
  help: 'L1 cache hits',
});

const cacheHitsL2 = new prometheus.Counter({
  name: 'cache_hits_l2_total',
  help: 'L2 cache hits',
});

const cacheMiss = new prometheus.Counter({
  name: 'cache_misses_total',
  help: 'Cache misses',
});
```

```bash
# Alerte si hit ratio < 80%
# Prometheus rule:
groups:
  - name: cache
    rules:
      - alert: LowCacheHitRatio
        expr: |
          rate(cache_hits_l1_total[5m]) /
          (rate(cache_hits_l1_total[5m]) + rate(cache_misses_total[5m]))
          < 0.8
        for: 5m
        labels:
          severity: warning
```
