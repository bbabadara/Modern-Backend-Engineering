# ADR — Projet Fil Rouge

## ADR-001 : Architecture de la plateforme Enterprise Backend Platform (EBP)

### Statut
Accepté

### Contexte
La plateforme EBP doit supporter : gestion d'utilisateurs, commandes, paiements, notifications pour des entreprises clientes. Contraintes : scalabilité, résilience, maintenabilité, coût.

### Decision

#### Architecture : Microservices avec API Gateway
- **6 microservices** organisés par Bounded Context
- **API Gateway** comme point d'entrée unique
- **Monorepo Nx** pour la gestion du code
- **Database per Service** (PostgreSQL + Redis)
- **Kafka** pour les événements asynchrones

#### Choix techniques détaillés

| Décision | Choix | Alternative | Raison |
|----------|-------|-------------|--------|
| Monorepo | Nx | Turborepo, Lerna | Build caching, génération, mature |
| Gateway | Express | Fastify, Kong | Communauté, middleware |
| Auth | JWT + OAuth2 | Session-based | Stateless, scalable |
| BDD principale | PostgreSQL | MySQL, MongoDB | Maturité, features, JSONB |
| Cache | Redis | Memcached | Multi-usage (session, cache, rate limit) |
| Message broker | Kafka | RabbitMQ | Throughput, rétention, streaming |
| Orchestration | K8s | Nomad, Swarm | Écosystème, scalabilité |
| IaC | Terraform | Pulumi, CloudFormation | Maturité, multi-cloud |

### Patterns implémentés
- **Saga** (Choreography) pour les transactions distribuées
- **Circuit Breaker** + **Bulkhead** + **Retry** pour la résilience
- **CQRS** pour les lectures/écritures si nécessaire
- **Outbox** pour la fiabilité des événements

### Conséquences

**Positives :**
- Scalabilité horizontale par service
- Déploiement indépendant
- Stack homogène (TypeScript partout sauf Python/Go)
- Observabilité complète (tracing, métriques, logs)

**Négatives :**
- Complexité opérationnelle élevée
- Nécessite une équipe DevOps
- Coût d'infrastructure (K8s, Kafka)
- Courbe d'apprentissage pour les nouveaux membres
