# Bases de Données — Slides

## Slide 1 — PostgreSQL Architecture
```
Parser → Rewrite → Planner → Executor → Storage
         Optimizer          Buffer Cache → WAL
         Statistics         Shared Buffers
```
MVCC = pas de read locks, VACUUM = nettoyage.

## Slide 2 — Index Types
```
B-tree   : =, <, >, BETWEEN, ORDER BY  (par défaut)
Hash     : = seulement (compact)
GIN      : jsonb, array, full-text (inversé)
GiST     : géospatial, full-text, range
BRIN     : time-series, corrélé physiquement (compact)
```

## Slide 3 — Index Optimization
```sql
-- Composite index : ordre des colonnes crucial
INDEX (a, b) → WHERE a=1 AND b=2  ✓
                WHERE a=1          ✓
                WHERE b=2          ✗

-- Covering index (index-only scan)
INDEX (a) INCLUDE (b, c)

-- Partial index (50% plus petit)
INDEX ON users(email) WHERE active = true
```

## Slide 4 — Transaction Isolation
```
READ UNCOMMITTED  → Dirty Reads possible
READ COMMITTED    → Non-repeatable Reads
REPEATABLE READ   → Phantom Reads possible
SERIALIZABLE      → Tout protégé (mais cher)
```
PostgreSQL : REPEATABLE READ = Snapshot Isolation.

## Slide 5 — ACID
```
A = Atomicity  (tout ou rien, WAL)
C = Consistency (contraintes FK, CHECK, UNIQUE)
I = Isolation   (MVCC, niveaux)
D = Durability  (WAL fsync, synchronous_commit)
```

## Slide 6 — CAP Theorem
```
          Consistency (CP)
             /     \
            /       \
           /         \
  Availability (AP)   Partition Tolerance
```
**PACELC** : If Partition → A ou C. Else → L ou C.

## Slide 7 — NoSQL Use Cases
```
MongoDB   : Document, flexible schema, aggregation
Redis     : Cache, session, rate limiter, queue
Cassandra : Wide column, high write throughput
Neo4j     : Graph, relations complexes (recommendations)
```

## Slide 8 — ORM vs Raw SQL
```
CRUD simple       → ORM (Prisma, SQLAlchemy)
CTE/Window/Récursif → Raw SQL
Performance max   → Raw SQL + prepared statements
Prototype         → ORM (migrations automatiques)
Migration         → ORM (versioning, auto-generate)
```

## Slide 9 — Query Optimization
```
1. EXPLAIN ANALYZE, BUFFERS
2. Index manquant ? Créer (CONCURRENTLY)
3. Seq Scan + Filter = mauvais index
4. Nested Loop = petit dataset
5. Hash Join = large dataset
6. Cursor-based pagination > OFFSET
```

## Slide 10 — WAL (Write-Ahead Log)
```
Avant toute modification, écrire dans le WAL :
BEGIN → WAL: BEGIN tx 42
UPDATE → WAL: tx 42 UPDATE users SET name='Alice'
COMMIT → WAL: tx 42 COMMIT (fsync)

Crash recovery : REDO depuis dernier checkpoint
```

## Slide 11 — Migration Best Practices
```
1. Up + Down (tester Down !)
2. Transaction autour des migrations (si possible)
3. ADD COLUMN avec DEFAULT NULL (no rewrite)
4. CREATE INDEX CONCURRENTLY (no lock)
5. Ne jamais modifier une migration déployée
6. Version control (git) sur les migrations
```

## Slide 12 — PostgreSQL Lock Types
```
Row-level (FOR UPDATE/SHARE)  ← Concurrent
Table-level (ACCESS EXCLUSIVE) ← DDL (ALTER TABLE)
Advisory locks (application)  ← Custom

Deadlock detection automatique
Lock monitoring : pg_locks
```

## Slide 13 — JSONB in PostgreSQL
```sql
CREATE TABLE events (
    id BIGSERIAL,
    payload JSONB,
    created_at TIMESTAMPTZ
);

CREATE INDEX ON events USING gin(payload jsonb_path_ops);

SELECT * FROM events
WHERE payload @> '{"type": "purchase", "amount": {"$gt": 100}}';
```
Meilleure perf que MongoDB pour les workloads JSON + relationnels.

## Slide 14 — Connection Pooling
```
Application → PgBouncer → PostgreSQL
              (pool 100)   (max 200)
```
Règle : connections = (CPU * 2) + I/O concurrency.

## Slide 15 — Partitioning
```
TABLE orders PARTITION BY RANGE (created_at)
├── orders_2025_q1 (Jan-Mar)
├── orders_2025_q2 (Apr-Jun)
└── orders_2025_q3 (Jul-Sep)

Partition pruning → ne scanne que la partition concernée
```

## Slide 16 — Production Checklist
- [ ] Connection pooling (PgBouncer, pgcat)
- [ ] Index monitoring (pg_stat_user_indexes)
- [ ] Autovacuum tuning
- [ ] WAL archiving + PITR
- [ ] Requêtes lentes (pg_stat_statements)
- [ ] Réplication (streaming, logical)
- [ ] Backup testing (pg_dump + WAL)
- [ ] Migration CI (tester up/down)
- [ ] EXPLAIN ANALYZE sur requêtes clés
- [ ] Monitoring (PGHero, pgwatch2)
