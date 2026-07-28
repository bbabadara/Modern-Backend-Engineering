# ADR — Introduction au Backend Engineering

## ADR-0001 : Choix du stack technique pour le projet

**Statut** : Proposé
**Date** : 2025-07-28
**Auteur** : Architecture Team

### Contexte
L'équipe doit choisir la stack technique pour un nouveau projet SaaS B2B avec les contraintes :
- Équipe de 6 développeurs (mix junior/senior)
- Time-to-market : 4 mois pour MVP
- Scale prévu : 10k req/s à 12 mois
- Budget cloud limité
- Tests : couverture > 80%

### Décision

| Couche | Choix | Alternative rejetée | Raison |
|--------|-------|-------------------|--------|
| Langage | TypeScript | Python, Go | Productivité full-stack, écosystème |
| HTTP | Fastify | Express, Hono | Performance, plugins, TS natif |
| ORM | Prisma | Drizzle, TypeORM | DX, migrations, relations |
| DB | PostgreSQL | MySQL, MongoDB | Fiabilité, features, pgvector |
| Cache | Redis + Valkey | Memcached | Écosystème, persistence |
| Queue | RabbitMQ | Kafka, NATS | Maturité, routage complexe |
| Cloud | AWS (ECS Fargate) | GCP, Azure | Coût, familiarité équipe |
| CI/CD | GitHub Actions | GitLab CI | Intégration GitHub |

### Conséquences
**Positives** :
- Productivité élevée (TS full-stack)
- Performance suffisante (Fastify ~80k req/s)
- Écosystème riche (npm, outils)
- Coût d'apprentissage faible

**Négatives** :
- Runtime single-thread (Node.js)
- Consommation mémoire plus élevée que Go/Rust
- Moins performant que Go/Rust pour CPU-bound

### Options alternatives

**Option A : Python + FastAPI**
- + Data science, ML ready
- - GIL, performances limitées, typage optionnel

**Option B : Go + Gin**
- + Performances, concurrence, déploiement binaire
- - Verbosité, écosystème moins riche

**Option C : Rust + Axum**
- + Performances maximales, safety
- - Courbe d'apprentissage, recrutement difficile

### Liens
- [ADR Template](https://github.com/joelparkerhenderson/architecture-decision-record)
- [Fastify Benchmarks](https://www.fastify.io/benchmarks/)
