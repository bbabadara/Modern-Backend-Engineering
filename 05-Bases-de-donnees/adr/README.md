# ADR — Bases de Données

## ADR-0006 : Choix de PostgreSQL + Redis comme stack de données

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
L'application nécessite :
- Données transactionnelles (commandes, paiements) → ACID
- Cache haute performance → <5ms P99
- Full-text search sur produits
- Géospatial (adresses de livraison)
- Time-series (logs, analytics)

### Options

#### A : PostgreSQL + Redis (choisi)
- + PostgreSQL : ACID, JSONB, GIN, PostGIS, mature
- + Redis : cache, sessions, rate limiting, pub/sub
- + pgvector pour embeddings AI (même DB)
- + Moins de complexité opérationnelle (2 services)

#### B : MongoDB + Redis
- + Schéma flexible
- + Agrégation intégrée
- - Pas de JOIN, transactions limitées (multi-doc)
- - Pas de full-text search natif performant

#### C : CockroachDB + Redis
- + Scaling horizontal (NewSQL)
- + Compatible PostgreSQL
- - Latence plus élevée (distribué)
- - Plus complexe à opérer

### Décision
**Utiliser PostgreSQL comme base principale et Redis pour le cache.**

### Justification
1. **ACID** : essentiel pour les transactions financières
2. **JSONB** : flexibilité NoSQL sans perdre le relationnel
3. **GIN/GiST** : full-text et géospatial natifs
4. **pgvector** : unifié pour les embeddings (pas besoin de DB vectorielle séparée)
5. **Redis** : éprouvé pour le caching (95%+ hit ratio)
6. **Équipe** : familière avec PostgreSQL

### Conséquences
- + Moins de complexité qu'une stack multi-DB
- + Performances excellentes pour le cas d'usage
- - PostgreSQL ne scale pas horizontalement (mais read replicas suffisent)
- - Nécessite PgBouncer pour connection pooling

### Références
- [PostgreSQL Documentation](https://postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [pgvector](https://github.com/pgvector/pgvector)
