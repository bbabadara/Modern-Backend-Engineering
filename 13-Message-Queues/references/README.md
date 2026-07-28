# Références — Message Queues

## Documentation Officielle
- [RabbitMQ Documentation](https://www.rabbitmq.com/documentation.html)
- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [KafkaJS Documentation](https://kafka.js.org/)
- [Redis Pub/Sub](https://redis.io/docs/latest/develop/interact/pubsub/)
- [Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/)

## Outils
- [Kafkacat](https://github.com/edenhill/kcat) — CLI Kafka
- [Offset Explorer (ex Kafka Tool)](https://offsetexplorer.com/)
- [RabbitMQ Management UI](http://localhost:15672)
- [Redis Insight](https://redis.io/insight/) — GUI Redis
- [Schema Registry](https://docs.confluent.io/platform/current/schema-registry/index.html)
- [Kafka UI](https://github.com/provectus/kafka-ui) — Interface web Kafka

## Bibliothèques
- `amqplib` — RabbitMQ Node.js
- `kafkajs` — Kafka Node.js
- `ioredis` — Redis Node.js
- `pika` — RabbitMQ Python
- `confluent-kafka` — Kafka Python
- `sarama` — Kafka Go
- `streadway/amqp` — RabbitMQ Go

## Livres
- "Designing Data-Intensive Applications" — Martin Kleppmann
- "Kafka: The Definitive Guide" — Neha Narkhede
- "RabbitMQ in Depth" — Gavin Roy
- "Enterprise Integration Patterns" — Gregor Hohpe
- "Stream Processing with Apache Kafka" — Matthias J. Sax

## Patterns
- Enterprise Integration Patterns (EIP)
- Event-Driven Architecture
- Outbox Pattern
- Saga Pattern
- CQRS / Event Sourcing

## Bonnes Pratiques
- Toujours configurer des DLQ
- Messages idempotents (dédoublonnage)
- Utiliser des schémas (Avro, Protobuf)
- Configurer la rétention selon le cas d'usage
- Monitorer les consumer lag
- Tester la résilience (arrêt broker, partition leader failure)
