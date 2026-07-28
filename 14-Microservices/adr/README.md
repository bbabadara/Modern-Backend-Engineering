# ADR — Microservices

## ADR-001 : Architecture microservices et patterns de résilience

### Statut
Accepté

### Contexte
Migration de l'architecture monolithique vers les microservices. Les objectifs : scalabilité individuelle, déploiement indépendant, résilience.

### Decision

#### Architecture
- **Communication** : REST pour les lectures, Events (Kafka) pour les écritures
- **Découpage** : par Bounded Context (DDD)
- **Database** : Database per Service (PostgreSQL pour la persistence, Redis pour le cache)

#### Patterns de résilience
| Pattern | Implémentation | Seuils |
|---------|---------------|--------|
| Circuit Breaker | opossum (Node.js) | 50% erreurs sur 30s, reset 30s |
| Bulkhead | cockatiel | 10 connexions, queue 50 |
| Retry | cockatiel | 2 tentatives, backoff 200ms-1s |
| Timeout | Par service | 3s-5s selon le service |
| Fallback | Cache ou queue | Réponse de dégradation |

#### Service Discovery
- **Développement** : docker-compose (DNS-based)
- **Production** : Kubernetes Services (server-side discovery)

#### Observabilité
- **Tracing** : OpenTelemetry → Jaeger
- **Métriques** : Prometheus → Grafana
- **Logs** : JSON structuré → ELK

### Patterns écartés
| Pattern | Raison |
|---------|--------|
| Service Mesh (Istio) | Complexité excessive pour l'équipe actuelle |
| GraphQL Federation | Pas encore nécessaire (API Gateway REST suffit) |
| Event Sourcing | Complexité, pas de besoin métier immédiat |

### Conséquences

**Positives :**
- Résilience : panne d'un service n'impacte pas les autres
- Scalabilité : scale individuel par service
- Déploiement : indépendant par service
- Dette technique limitée à un service

**Négatives :**
- Complexité réseau (N*M appels)
- Debug distribué (nécessite Jaeger)
- Transactions distribuées (Saga)
- Infrastructure plus lourde (K8s, Kafka)
