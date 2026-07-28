# ADR — Message Queues

## ADR-001 : Choix du message broker

### Statut
Accepté

### Contexte
La plateforme SaaS a besoin de messagerie asynchrone pour plusieurs cas d'usage :
1. **Commandes/tâches** : traitement asynchrone, ordre non garanti, persistance
2. **Événements métier** : notification entre microservices, throughput élevé
3. **Streaming temps réel** : métriques, logs, analytics
4. **Real-time notifications** : WebSocket, updates UI

### Decision

Nous adoptons **Kafka** comme broker principal et **Redis** pour les cas temps réel.

#### Architecture

```
Cas d'usage          →  Broker
─────────────────────────────────────
Events métier        →  Kafka
Streaming metrics    →  Kafka
Task queues          →  Kafka (ou RabbitMQ pour les teams legacy)
Real-time UI         →  Redis Pub/Sub
Session cache        →  Redis
```

#### Détails

| Critère | Choix | Raison |
|---------|-------|--------|
| Broker principal | Kafka | Throughput élevé, rétention, replay |
| Real-time | Redis Pub/Sub | Faible latence, pas de persistance nécessaire |
| Task queue | Kafka (ou RabbitMQ) | Kafka suffit, mais RabbitMQ si priorité/complexe |
| Sérialisation | Avro (Schema Registry) | Compatibilité, évolution des schémas |

### Alternatives considérées

| Broker | Raison du rejet |
|--------|-----------------|
| RabbitMQ | Throughput limité pour le streaming |
| Pulsar | Moins mature, moins de support |
| NATS | Pas de persistance forte |
| ActiveMQ | Dépassé techniquement |

### Conséquences

**Positives :**
- Un seul broker principal = maintenance simplifiée
- Kafka supporte les consumers idempotents et exactly-once
- Schema Registry garantit la compatibilité
- Redis pour le temps réel sans overhead

**Négatives :**
- Kafka est lourd en ressources (JVM, ZooKeeper/KRaft)
- Complexité opérationnelle (partition rebalancing, monitoring)
- Pas de support natif pour les dead letter queues (à implémenter)
- Courbe d'apprentissage élevée
