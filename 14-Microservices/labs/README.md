# TP — Microservices

## TP 1 : API Gateway avec résilience

**Objectif** : Construire une API Gateway avec Circuit Breaker, Bulkhead et Retry.

### Contexte
Vous devez créer un point d'entrée unique pour 3 microservices : Users, Orders, Payments. La Gateway doit être résiliente face aux défaillances.

### Consignes

1. **API Gateway**
   - Routing vers les 3 services backend
   - Authentication JWT (middleware global)
   - Rate limiting (100 req/min par IP, 1000 req/min par utilisateur)
   - Logging des requêtes (correlation-id)
   - Timeout : 5s par service

2. **Circuit Breaker** (pour chaque service)
   - Seuil : 50% d'erreurs sur 30s
   - Timeout individuel : 3s
   - Reset : 30s en half-open
   - Fallback : réponse de dégradation
   - Monitoring : endpoint `/circuit-stats`

3. **Bulkhead**
   - Max 10 connexions simultanées par service
   - File d'attente de 50 requêtes max
   - Rejeter au-delà avec 503

4. **Retry**
   - 2 tentatives (original + 1 retry)
   - Exponential backoff (200ms, 800ms)
   - Ne pas retry sur 400 (Bad Request)

5. **Health aggregator**
   - Endpoint `/health` qui check tous les services
   - Timeout global : 3s
   - Statut global : healthy/degraded/unhealthy

### Livrables
- Gateway complète avec résilience
- Tests d'intégration (simuler des défaillances)
- Script de démonstration (arrêt/démarrage de services)
- Dashboard de monitoring en temps réel

---

## TP 2 : Migration Monolithe → Microservices avec Saga

**Objectif** : Migrer un monolithe e-commerce vers une architecture microservices avec Saga pattern.

### Contexte
Un monolithe e-commerce existant gère : Catalogue, Panier, Commandes, Paiement, Expédition. Vous devez le découper en microservices.

### Architecture cible

```
[API Gateway]
  ├── Catalogue Service (lecture seule, cache Redis)
  ├── Cart Service (Redis pour la persistence)
  ├── Order Service (PostgreSQL)
  ├── Payment Service (PostgreSQL + Stripe API)
  └── Shipping Service (PostgreSQL + external API)
```

### Consignes

1. **Découpage**
   - Identifier les bounded contexts
   - Définir les APIs de chaque service
   - Database per service

2. **Communication interservice**
   - Synchronous (REST/gRPC) pour les lectures
   - Asynchronous (Kafka/RabbitMQ) pour les écritures
   - Saga Choreography pour le process de commande

3. **Saga Choreography : Création de commande**
   ```
   Order → 'OrderCreated' → Payment → 'PaymentCompleted'
                                     → Inventory → 'InventoryReserved'
                                     → Shipping → 'Shipped'
   Ordre inverse en cas d'échec avec compensation
   ```

4. **Migration progressive (Strangler Fig)**
   - Router certaines routes vers les nouveaux services
   - Fonctionnalité parallèle (vérification)
   - Bascule définitive après validation

5. **Monitoring**
   - Distributed tracing (OpenTelemetry + Jaeger)
   - Métriques Prometheus par service
   - Centralized logging (ELK)

### Livrables
- Code des microservices (au moins 3)
- Saga Choreography complète
- Script de migration (Strangler Fig)
- Docker Compose multi-services
- Tests d'intégration interservice
