# Quiz — Message Queues (20 QCM)

## 1. Quel pattern de messagerie correspond à 1 producteur et N consommateurs ?
- [ ] Point-to-Point
- [x] Pub/Sub
- [ ] Request/Reply
- [ ] Competing Consumers

## 2. Quel type d'exchange RabbitMQ route vers toutes les queues ?
- [ ] Direct
- [ ] Topic
- [x] Fanout
- [ ] Headers

## 3. Dans Kafka, qu'est-ce qu'une partition ?
- [x] Une division d'un topic qui garantit l'ordre des messages
- [ ] Un serveur Kafka
- [ ] Un client Kafka
- [ ] Un type de message

## 4. Quel mécanisme Kafka permet de distribuer la charge entre consommateurs ?
- [x] Consumer Group
- [ ] Partition
- [ ] Broker
- [ ] Producer

## 5. Quelle est la principale limite de Redis Pub/Sub ?
- [ ] La vitesse
- [x] L'absence de persistance des messages
- [ ] La complexité
- [ ] Le coût

## 6. À quoi sert une Dead Letter Queue (DLQ) ?
- [x] Stocker les messages qui n'ont pas pu être traités
- [ ] Accélérer le traitement des messages
- [ ] Supprimer les messages en double
- [ ] Chiffrer les messages

## 7. Que signifie un "idempotent consumer" ?
- [x] Traiter un message plusieurs fois donne le même résultat
- [ ] Un consommateur qui ne répond pas
- [ ] Un consommateur très rapide
- [ ] Un consommateur sécurisé

## 8. Quel est le throughput approximatif de Kafka ?
- [ ] 10 000 msg/s
- [x] 1 000 000+ msg/s
- [ ] 100 msg/s
- [ ] 50 000 msg/s

## 9. Dans RabbitMQ, que signifie `channel.ack(msg)` ?
- [x] Accuser réception et supprimer le message de la queue
- [ ] Rejeter le message
- [ ] Remettre le message dans la queue
- [ ] Dupliquer le message

## 10. Quel pattern stocke l'état comme une séquence d'événements ?
- [x] Event Sourcing
- [ ] CQRS
- [ ] Saga
- [ ] Outbox

## 11. Que signifie CQRS ?
- [x] Command Query Responsibility Segregation
- [ ] Complete Query Response System
- [ ] Central Queue Routing Service
- [ ] Command Queue Response Service

## 12. Quel mécanisme garantit l'ordre des messages dans Kafka ?
- [ ] Topic
- [x] Partition (même clé = même partition)
- [ ] Consumer Group
- [ ] Broker

## 13. Quel pattern est utilisé pour les transactions distribuées ?
- [x] Saga
- [ ] Outbox
- [ ] CQRS
- [ ] Event Sourcing

## 14. Qu'est-ce que l'Outbox Pattern ?
- [x] Écrire dans la BDD et dans une table outbox dans la même transaction
- [ ] Envoyer des messages à l'extérieur
- [ ] Boîte de réception de messages
- [ ] Pattern de sécurité

## 15. Quel port par défaut utilise RabbitMQ ?
- [ ] 9092
- [x] 5672
- [ ] 6379
- [ ] 5432

## 16. Quel port par défaut utilise Kafka ?
- [x] 9092
- [ ] 5672
- [ ] 6379
- [ ] 5432

## 17. Que signifie "at-least-once delivery" ?
- [x] Le message est délivré au moins une fois (peut être dupliqué)
- [ ] Le message est délivré exactement une fois
- [ ] Le message peut être perdu
- [ ] Le message n'est jamais délivré

## 18. Quel est le rôle d'un exchange dans RabbitMQ ?
- [x] Router les messages vers les queues selon des règles
- [ ] Stocker les messages
- [ ] Authentifier les producteurs
- [ ] Chiffrer les messages

## 19. Quelle structure Redis permet la persistance des messages ?
- [ ] Pub/Sub
- [x] Streams
- [ ] Lists
- [ ] Sets

## 20. Dans Kafka, que représente l'offset ?
- [x] La position d'un message dans une partition
- [ ] Le décalage horaire
- [ ] La taille du message
- [ ] Le nombre de consommateurs
