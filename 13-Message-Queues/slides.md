# Message Queues — Slides

---

## Slide 1 : Pourquoi des Message Queues ?

- **Découplage** : producteur ≠ consommateur
- **Buffer** : lissage des pics
- **Async** : traitement différé
- **Scalabilité** : N consommateurs
- **Résilience** : persistance

---

## Slide 2 : RabbitMQ — AMQP

```
Publisher → Exchange → Binding → Queue → Consumer
```

**Exchanges** :
- Direct (routing_key exacte)
- Topic (pattern)
- Fanout (broadcast)
- Headers (en-têtes)

---

## Slide 3 : Kafka — Architecture

```
Topic
├── Partition 0 ──▶ Consumer Group A
├── Partition 1 ──▶ Consumer Group A
└── Partition 2 ──▶ Consumer Group B
```

**Ordre garanti dans une partition**

---

## Slide 4 : Kafka — Producer/Consumer

```
Producer ──send()──▶ Topic ──poll()──▶ Consumer
                        │
                    Partition
                    Offset
                    Replication
```

**Consumer Group** : load balancing entre consommateurs

---

## Slide 5 : Redis Pub/Sub

```javascript
publisher.publish('channel', message);
subscriber.on('message', (channel, msg) => {});
```

**Pas de persistance** (sauf Redis Streams)

---

## Slide 6 : Architecture Event-Driven

```
[Order] ──▶ order.created ──▶ [Payment]
              │
              ├──▶ [Inventory]
              │
              └──▶ [Notification]
```

**Découplage total entre services**

---

## Slide 7 : Dead Letter Queue

```
Queue ──(échec)──▶ DLQ
  │                  │
  └── retry (3x) ────┘
```

**Usages** : message invalide, timeout, max retry

---

## Slide 8 : Idempotent Consumers

Un message traité 2x = même résultat

```javascript
const done = await redis.exists(`processed:${id}`);
if (!done) {
  await process(event);
  await redis.set(`processed:${id}`, '1');
}
```

---

## Slide 9 : Comparaison

| Critère | RabbitMQ | Kafka | Redis |
|---------|----------|-------|-------|
| Throughput | 10k/s | 1M/s | 100k/s |
| Persistance | Oui | Oui | Non* |
| Ordre | 1 queue | 1 partition | Non |
| Cas d'usage | Tasks | Events | Real-time |

---

## Slide 10 : Patterns Avancés

- **Event Sourcing** : stocker les événements
- **CQRS** : séparer lectures/écritures
- **Saga** : transactions distribuées
- **Outbox** : fiabilité des publications
