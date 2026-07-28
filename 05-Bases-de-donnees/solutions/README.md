# Solutions — Bases de Données

## Solution TP 1 — Optimisation PostgreSQL

### Index créés
```sql
-- Q1 : orders.status + created_at (composite)
CREATE INDEX CONCURRENTLY idx_orders_status_created
ON orders(status, created_at DESC);

-- Q2 : orders.status + created_at + order_items (Nested Loop)
CREATE INDEX CONCURRENTLY idx_orders_completed_created
ON orders(status, created_at) WHERE status = 'completed';

CREATE INDEX CONCURRENTLY idx_order_items_product
ON order_items(product_id) INCLUDE (quantity, unit_price);

-- Q3 : UPDATE massif avec partitionnement
-- Solution : LIMIT + sleeping pour éviter lock contention
WITH expired AS (
    SELECT id FROM orders
    WHERE status = 'pending'
      AND created_at < NOW() - INTERVAL '24 hours'
    LIMIT 1000
    FOR UPDATE SKIP LOCKED
)
UPDATE orders SET status = 'expired'
WHERE id IN (SELECT id FROM expired);
```

### Plan d'exécution avant/après
```sql
-- Q1 AVANT : Seq Scan on orders (45s)
-- Q1 APRÈS : Index Scan using idx_orders_status_created (<5ms)

EXPLAIN (ANALYZE, BUFFERS)
SELECT o.*, u.name, u.email
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'pending'
  AND o.created_at > '2025-01-01'
ORDER BY o.created_at DESC
LIMIT 50;
```

### Materialized View pour Q2
```sql
CREATE MATERIALIZED VIEW product_sales_daily AS
SELECT p.id, p.name,
       date_trunc('day', o.created_at) as day,
       COUNT(oi.id) as items_sold,
       SUM(oi.quantity * oi.unit_price) as revenue
FROM products p
JOIN order_items oi ON oi.product_id = p.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY p.id, p.name, date_trunc('day', o.created_at);

CREATE UNIQUE INDEX ON product_sales_daily(id, day);

-- Refresh périodique
REFRESH MATERIALIZED VIEW CONCURRENTLY product_sales_daily;
```

### Partitionnement
```sql
-- Migrer orders vers table partitionnée
CREATE TABLE orders_partitioned (
    LIKE orders INCLUDING ALL
) PARTITION BY RANGE (created_at);

-- Créer les partitions mensuelles
CREATE TABLE orders_2025_01 PARTITION OF orders_partitioned
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE orders_2025_02 PARTITION OF orders_partitioned
FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
-- ... etc

-- Copier les données
INSERT INTO orders_partitioned SELECT * FROM orders;

-- Renommer
DROP TABLE orders;
ALTER TABLE orders_partitioned RENAME TO orders;
```

### Résultats
| Requête | Avant | Après | Ratio |
|---------|-------|-------|-------|
| Q1 | 45s | 3ms | 15000x |
| Q2 | 30s | 50ms | 600x |
| Q3 | 120s | 80ms | 1500x |

---

## Solution TP 2 — Cache-aside avec Redis

### Résultats du benchmark
```
Scénario without cache:
  Throughput: 500 req/s
  P99 latency: 450ms
  DB CPU: 85%

Scénario with cache (90% hit ratio):
  Throughput: 4500 req/s
  P99 latency: 35ms
  DB CPU: 15%
  Redis memory: 250MB
```

### Points clés
1. **Cache hit ratio > 90%** pour les produits populaires (80/20 rule)
2. **Invalidation** : write-through invalidation (pas write-back, trop risqué)
3. **TTL** : 60s pour produits, 300s pour catégories, 10s pour stock
4. **Cache warming** : produits les plus consultés dans les dernières 24h
5. **Résilience** : circuit breaker (si Redis down → DB only)
6. **Memory** : maxmemory 1GB, allkeys-lru eviction
