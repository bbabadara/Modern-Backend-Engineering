# TP — Message Queues

## TP 1 : Système de notification event-driven avec RabbitMQ

**Objectif** : Construire un système de notifications distribué utilisant RabbitMQ.

### Contexte
Plateforme SaaS qui doit envoyer des notifications par email, SMS et push. Les notifications sont déclenchées par des événements métier (commande, paiement, livraison).

### Architecture

```
[Event Source] → [Exchange: notifications] → Queue: email → [Email Service]
                                             → Queue: sms   → [SMS Service]
                                             → Queue: push  → [Push Service]
```

### Consignes

1. **Producer (Event Source)**
   - Endpoint `POST /api/events` qui publie un événement
   - Types d'événements : `order.created`, `payment.received`, `delivery.shipped`
   - Chaque événement a une priorité (high, normal, low)

2. **RabbitMQ Configuration**
   - Exchange topic `notifications`
   - Queues : `email.queue`, `sms.queue`, `push.queue`
   - Bindings avec patterns (ex: `notification.email.*`)
   - Dead Letter Queue pour les échecs
   - Message TTL : 24h

3. **Consumers (Email, SMS, Push)**
   - Chaque consumer traite son type de notification
   - Simuler l'envoi (console.log + délai aléatoire)
   - Gestion des erreurs avec retry (3 tentatives, backoff exponentiel)
   - Acknowledge uniquement après traitement réussi

4. **Monitoring**
   - Afficher en temps réel les messages traités
   - Queue depth monitor
   - DLQ monitor et reprocess manuel

### Livrables
- Service de publication d'événements (API)
- 3 consommateurs (email, SMS, push)
- Configuration RabbitMQ (exchanges, queues, bindings)
- Interface de monitoring simple
- Tests d'intégration

---

## TP 2 : Pipeline de traitement temps réel avec Kafka

**Objectif** : Construire un pipeline de données temps réel avec Kafka Streams.

### Contexte
Plateforme de monitoring qui collecte des métriques serveur et les agrège en temps réel.

### Architecture

```
[Metrics Collector] → Kafka Topic: raw-metrics
  → Kafka Streams: aggregate (fenêtre 1 min, 5 min, 1h)
  → Kafka Topic: aggregated-metrics
  → Consumer: alert engine
  → Kafka Topic: alerts
  → Consumer: notification service
```

### Consignes

1. **Metrics Collector (Producer)**
   - Générer des métriques simulées (CPU, RAM, disk, network)
   - 1 message par seconde par serveur
   - Timestamp, server_id, metric_type, value

2. **Kafka Streams (Aggregation)**
   - Fenêtres glissantes : 1 min, 5 min, 1h
   - Agrégations : avg, min, max, p95, count
   - Stores : state store pour les fenêtres
   - Sortie vers `aggregated-metrics`

3. **Alert Engine (Consumer)**
   - Règles d'alerte configurables (via fichier JSON)
   - Exemple : `CPU > 80% pendant 5 min` → alert
   - Déduplication : pas d'alerte si déjà envoyée il y a < 5 min
   - Publication des alertes dans le topic `alerts`

4. **Notification Service (Consumer)**
   - Reçoit les alertes et les formate
   - Simule l'envoi (console.log)

### Livrables
- Producer de métriques
- Application Kafka Streams d'agrégation
- Alert engine avec règles configurables
- Notification service
- Docker Compose avec Kafka + l'application
- Tests
