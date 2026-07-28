# Références — Performance Backend

## Documentation Officielle
- [Node.js Performance](https://nodejs.org/en/learn/diagnostics)
- [V8 Profiler](https://v8.dev/docs/profile)
- [Clinic.js](https://clinicjs.org/)
- [Redis Documentation](https://redis.io/docs/)
- [PostgreSQL Performance](https://www.postgresql.org/docs/current/performance-tips.html)
- [Prometheus Best Practices](https://prometheus.io/docs/practices/)

## Outils
- [Clinic.js](https://clinicjs.org/) — Profiling Node.js
- [py-spy](https://github.com/benfred/py-spy) — Profiling Python
- [pprof](https://github.com/google/pprof) — Profiling Go
- [wrk](https://github.com/wg/wrk) — HTTP benchmarking
- [autocannon](https://github.com/mcollina/autocannon) — HTTP benchmarking (Node)
- [k6](https://k6.io/) — Load testing
- [Heapdump](https://github.com/bnoordhuis/node-heapdump) — Heap snapshots
- [0x](https://github.com/davidmarkclements/0x) — Flamegraphs
- [Prometheus](https://prometheus.io/) — Monitoring
- [Grafana](https://grafana.com/) — Dashboards

## Livres
- "High Performance Browser Networking" — Ilya Grigorik
- "Database Internals" — Alex Petrov
- "The Art of SQL" — Stephane Faroult
- "System Performance: Enterprise and the Cloud" — Brendan Gregg
- "Designing Data-Intensive Applications" — Martin Kleppmann

## Articles et Guides
- [Node.js Performance Best Practices](https://nodejs.org/en/learn/getting-started/performance)
- [PostgreSQL Indexing Guide](https://use-the-index-luke.com/)
- [Redis Patterns](https://redis.io/docs/manual/patterns/)
- [Brendan Gregg — Linux Performance](https://www.brendangregg.com/linuxperf.html)

## Bonnes Pratiques
- Toujours profiler avant d'optimiser
- Une seule métrique à la fois (ne pas optimiser plusieurs choses)
- Test de charge dans un environnement de pré-production
- Cache invalidation est plus difficile que la mise en cache
- Connection pooling pour toutes les BDD
- Pagination par curseur pour les listes longues
- Éviter N+1 queries (DataLoader, eager loading)
