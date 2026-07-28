# Labs — Bases de Données

## TP 1 : Optimisation de requêtes PostgreSQL

**Objectif** : Analyser et optimiser un schéma et des requêtes réelles

### Contexte
Une application de e-commerce a des performances dégradées. On fournit le schéma et les requêtes lentes.

### Schéma initial
```sql
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    total DECIMAL(10,2),
    status VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER,
    unit_price DECIMAL(10,2)
);

-- Pas d'index supplémentaires
```

### Requêtes lentes (à optimiser)
```sql
-- Q1 : 45 secondes
SELECT o.*, u.name, u.email
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'pending'
  AND o.created_at > '2025-01-01'
ORDER BY o.created_at DESC
LIMIT 50;

-- Q2 : 30 secondes
SELECT p.id, p.name,
       COUNT(oi.id) as total_sold,
       SUM(oi.quantity * oi.unit_price) as revenue
FROM products p
JOIN order_items oi ON oi.product_id = p.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
  AND o.created_at > NOW() - INTERVAL '30 days'
GROUP BY p.id, p.name
ORDER BY revenue DESC
LIMIT 100;

-- Q3 : 2 minutes (mise à jour)
UPDATE orders
SET status = 'expired'
WHERE status = 'pending'
  AND created_at < NOW() - INTERVAL '24 hours';
```

### Tâches
1. **Analyser** : EXPLAIN ANALYZE pour chaque requête
2. **Créer les index manquants** (avec CONCURRENTLY)
3. **Optimiser Q3** : comment éviter le verrouillage ?
4. **Ajouter le partitionnement** sur orders.created_at
5. **Vérifier** : pg_stat_user_tables, pg_stat_statements
6. **Matérialiser** le calcul de Q2 (MATERIALIZED VIEW)

### Résultats attendus
```
Avant : 45s, 30s, 2min
Après : <50ms, <200ms, <100ms
Ratio : ~1000x d'amélioration
```

---

## TP 2 : Cache-aside avec Redis + PostgreSQL

**Objectif** : Implémenter un système de cache distribué pour réduire la charge PostgreSQL

### Architecture
```
Client → API → Cache (Redis) → DB (PostgreSQL)
                  ↓
              Cache miss → DB → set cache (TTL)
              Cache hit  → return cached
              Write      → DB + invalidate cache
```

### Implémentation

```python
# cache.py
import json
import hashlib
from typing import Any, Optional
import redis.asyncio as aioredis

class CacheAside:
    def __init__(self, redis: aioredis.Redis, default_ttl: int = 300):
        self.redis = redis
        self.default_ttl = default_ttl
    
    def _key(self, prefix: str, **params) -> str:
        """Génère une clé de cache unique"""
        serialized = json.dumps(params, sort_keys=True)
        hash_val = hashlib.md5(serialized.encode()).hexdigest()
        return f"{prefix}:{hash_val}"
    
    async def get_or_compute(
        self,
        prefix: str,
        compute_func,
        ttl: Optional[int] = None,
        **params
    ) -> Any:
        """Cache-aside pattern"""
        key = self._key(prefix, **params)
        
        # Try cache
        cached = await self.redis.get(key)
        if cached is not None:
            return json.loads(cached)
        
        # Cache miss → compute
        result = await compute_func(**params)
        
        # Set cache
        await self.redis.setex(
            key,
            ttl or self.default_ttl,
            json.dumps(result, default=str)
        )
        
        return result
    
    async def invalidate(self, prefix: str, **params):
        """Invalidate specific cache entry"""
        key = self._key(prefix, **params)
        await self.redis.delete(key)
    
    async def invalidate_pattern(self, pattern: str):
        """Invalidate all keys matching pattern"""
        cursor = 0
        while True:
            cursor, keys = await self.redis.scan(cursor, match=pattern, count=100)
            if keys:
                await self.redis.delete(*keys)
            if cursor == 0:
                break

# Dans l'API
cache = CacheAside(redis)

@app.get("/products/{id}")
async def get_product(id: int):
    return await cache.get_or_compute(
        "product",
        get_product_from_db,
        ttl=60,
        product_id=id
    )

@app.put("/products/{id}")
async def update_product(id: int, data: ProductUpdate):
    result = await update_product_in_db(id, data)
    await cache.invalidate("product", product_id=id)
    await cache.invalidate_pattern("products:list:*")
    return result
```

### Metrics à mesurer
```
Cache hit ratio : hits / (hits + misses)
Average latency : cache hit vs miss
Invalidation rate : writes / reads
Memory usage : Redis used_memory
Evictions : evicted_keys (si > 0 → augmenter maxmemory)
```

### Consignes
1. Implémenter le pattern cache-aside complet
2. Stratégie d'invalidation sur écriture
3. TTL adapté par type de donnée (produit: 60s, catégorie: 300s)
4. Cache warming au démarrage (produits populaires)
5. Monitoring Redis (INFO memory, INFO stats)
6. Test de résilience (Redis down → DB only)

### Livrables
- Script d'optimisation des requêtes (index, partition, MV)
- Schéma optimisé
- Rapport avant/après (EXPLAIN ANALYZE)
- Implémentation cache-aside
- Monitoring Redis
- Test de charge (Redis vs no-cache)
