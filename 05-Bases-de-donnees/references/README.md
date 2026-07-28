# Références — Bases de Données

## PostgreSQL
- [Official Documentation](https://postgresql.org/docs/) — Documentation complète
- [Use the Index, Luke](https://use-the-index-luke.com/) — Guide des index SQL
- [PostgreSQL Performance](https://postgresql.org/docs/current/performance-tips.html)
- [High Performance PostgreSQL](https://www.cybertec-postgresql.com/en/books/)
- [PGHero](https://github.com/ankane/pghero) — Monitoring

## Redis
- [Redis Documentation](https://redis.io/docs/) — Commands, patterns
- [Redis University](https://university.redis.com/) — Cours gratuits
- [Redis in Action](https://redis.com/ebook/redis-in-action/) — Livre gratuit
- [Redis Explained](https://architecturenotes.co/redis/) — Architecture

## Livres
- **SQL Antipatterns** — Bill Karwin (2010, Pragmatic)
- **High Performance MySQL** — Baron Schwartz et al. (2012, O'Reilly)
- **PostgreSQL: Up and Running** — Regina Obe, Leo Hsu (2018, O'Reilly)
- **The Art of PostgreSQL** — Dimitri Fontaine (2020)
- **Redis in Action** — Josiah Carlson (2013, Manning)
- **Designing Data-Intensive Applications** — Martin Kleppmann (2017, O'Reilly)

## Outils
- **PgBouncer** : Connection pooler
- **pgcat** : Pooler + sharding (Rust)
- **pgwatch2** : Monitoring
- **pganalyze** : Query performance (SaaS)
- **pg_stat_statements** : Query stats
- **Redis Insight** : GUI Redis
- **Redis CLI** : redis-cli
- **ValKey** : Fork Redis (Linux Foundation)

## Migrations
- [Alembic](https://alembic.sqlalchemy.org/) — Python
- [Prisma Migrate](https://www.prisma.io/docs/concepts/components/prisma-migrate) — TS/JS
- [golang-migrate](https://github.com/golang-migrate/migrate) — Go
- [Flyway](https://flywaydb.org/) — Java
- [sqitch](https://sqitch.org/) — SQL-only

## Cheatsheets
```sql
-- Index diagnostics
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read,
       idx_tup_fetch, pg_size_pretty(pg_relation_size(indexrelid))
FROM pg_stat_user_indexes
WHERE idx_scan = 0;  -- Index jamais utilisés

-- Table bloat estimation
SELECT schemaname, tablename, n_dead_tup, n_live_tup,
       round(n_dead_tup * 100.0 / GREATEST(n_live_tup + n_dead_tup, 1), 2) as dead_ratio
FROM pg_stat_user_tables
WHERE n_dead_tup > 0
ORDER BY dead_ratio DESC;

-- Requêtes en cours
SELECT pid, state, query_start, wait_event_type, wait_event,
       LEFT(query, 100) as query
FROM pg_stat_activity
WHERE state != 'idle'
ORDER BY query_start DESC;

-- Taille des bases
SELECT datname, pg_size_pretty(pg_database_size(datname))
FROM pg_database
ORDER BY pg_database_size(datname) DESC;
```
