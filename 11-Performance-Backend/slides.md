# Performance Backend — Slides

---

## Slide 1 : Profiling

**Mesurer avant d'optimiser**

- Clinic.js (Node) — flamegraph, doctor
- py-spy (Python) — sampling profiler
- pprof (Go) — CPU, heap, goroutine
- `--inspect` — Chrome DevTools

---

## Slide 2 : Caching — Stratégies

```
Cache-Aside :
  1. Vérifier cache
  2. Si miss → BDD → stocker
  3. Retourner

Write-Through :
  1. Écrire BDD
  2. Mettre à jour cache
```

**TTL** : stratégie la plus simple

---

## Slide 3 : Redis Patterns

| Pattern | Usage |
|---------|-------|
| Cache-Aside | Lecture fréquente |
| Rate Limiting | Sliding window |
| Distributed Lock | Redlock |
| Session Store | Express session |
| Pub/Sub | Real-time events |

---

## Slide 4 : Indexation BDD

```sql
-- Index B-tree (défaut)
CREATE INDEX ON users(email);

-- Index composé
CREATE INDEX ON orders(user_id, created_at);

-- Index partiel
CREATE INDEX ON users(email) WHERE active = true;
```

**Attention au N+1 Query Problem**

---

## Slide 5 : Connection Pooling

```
App ── Pool (20 connexions) ── PostgreSQL
      ├── conn #1 (active)
      ├── conn #2 (idle)
      ├── conn #3 (active)
      └── ...
```

**Ne pas créer de connexion par requête !**

---

## Slide 6 : Pagination

| Offset-based | Cursor-based |
|--------------|-------------|
| `LIMIT 20 OFFSET 10000` | `WHERE id > 10000` |
| Lent pour grandes pages | Performant |
| Données peuvent changer | Stable |

---

## Slide 7 : Memory Leaks

**Causes fréquentes** :
1. Variables globales
2. Closures
3. Timers non nettoyés
4. Event listeners orphelins
5. Caches sans limite
6. Streams non drainés

---

## Slide 8 : Benchmarking

```
wrk -t12 -c400 -d30s http://localhost:3000/api
  Requests/sec: 15243
  Latency: avg=26ms p99=120ms
```

Outils : wrk, autocannon, hey, k6, go bench

---

## Slide 9 : Async & Concurrence

- **Node.js** : event loop, worker threads
- **Python** : asyncio, multiprocessing
- **Go** : goroutines, channels

**Ne pas bloquer l'event loop (Node)** :
```javascript
setImmediate(() => heavyTask());
```

---

## Slide 10 : Monitoring

| Métrique | Outil |
|----------|-------|
| CPU / Memory | Prometheus + Grafana |
| Query duration | APM (Datadog) |
| Error rate | Sentry |
| Latency | Prometheus histograms |
