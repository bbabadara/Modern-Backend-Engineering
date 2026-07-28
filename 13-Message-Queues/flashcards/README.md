# Flashcards — Message Queues

## 1. AMQP — Question
Que signifie AMQP ?
<details><summary>Réponse</summary>Advanced Message Queuing Protocol</details>

## 2. RabbitMQ Exchange — Question
Quels sont les 4 types d'exchange RabbitMQ ?
<details><summary>Réponse</summary>Direct, Topic, Fanout, Headers</details>

## 3. Kafka Partition — Question
Comment garantir l'ordre des messages dans Kafka ?
<details><summary>Réponse</summary>Utiliser la même clé (key) pour les messages qui doivent être ordonnés (même partition)</details>

## 4. Consumer Group — Question
À quoi sert un consumer group dans Kafka ?
<details><summary>Réponse</summary>Distribuer la charge entre plusieurs consommateurs (chaque partition est lue par un seul consumer du groupe)</details>

## 5. Dead Letter Queue — Question
Dans quel cas un message est envoyé en DLQ ?
<details><summary>Réponse</summary>Après échec de traitement (max retry atteint, message invalide, timeout)</details>

## 6. Idempotent Consumer — Question
Comment implémenter un consumer idempotent ?
<details><summary>Réponse</summary>Vérifier si l'event a déjà été traité (Redis/BDD) avant de le traiter</details>

## 7. RabbitMQ Port — Question
Quel port RabbitMQ utilise-t-il par défaut ?
<details><summary>Réponse</summary>5672 (AMQP)</details>

## 8. Kafka Port — Question
Quel port Kafka utilise-t-il par défaut ?
<details><summary>Réponse</summary>9092</details>

## 9. Redis Pub/Sub — Question
Quelle est la différence entre Redis Pub/Sub et Redis Streams ?
<details><summary>Réponse</summary>Pub/Sub : pas de persistance. Streams : persistant avec consommation par groupe</details>

## 10. Outbox Pattern — Question
Quel problème résout l'Outbox Pattern ?
<details><summary>Réponse</summary>Garantir la fiabilité de la publication des événements (même transaction BDD + outbox)</details>

## 11. Saga Pattern — Question
Quelles sont les 2 approches du Saga Pattern ?
<details><summary>Réponse</summary>Choreography (chaque service publie/réagit) et Orchestration (orchestrateur central)</details>

## 12. Event Sourcing — Question
Quel est l'avantage principal de l'Event Sourcing ?
<details><summary>Réponse</summary>Audit trail complet et possibilité de rejouer les événements pour reconstruire l'état</details>

## 13. CQRS — Question
Que sépare le pattern CQRS ?
<details><summary>Réponse</summary>Les commandes (écritures) des requêtes (lectures)</details>

## 14. At-Least-Once — Question
Qu'est-ce que la garantie at-least-once ?
<details><summary>Réponse</summary>Le message est délivré au moins une fois (peut être dupliqué mais jamais perdu)</details>

## 15. Exactly-Once — Question
Qu'est-ce que la garantie exactly-once ?
<details><summary>Réponse</summary>Le message est délivré exactement une fois (ni perte, ni duplication)</details>

## 16. Kafka Broker — Question
Qu'est-ce qu'un broker Kafka ?
<details><summary>Réponse</summary>Un serveur Kafka qui stocke les partitions et sert les producers/consumers</details>

## 17. Partition Key — Question
À quoi sert la partition key (clé) dans Kafka ?
<details><summary>Réponse</summary>Déterminer dans quelle partition le message sera écrit (hash de la clé)</details>

## 18. Competing Consumers — Question
Qu'est-ce que le pattern Competing Consumers ?
<details><summary>Réponse</summary>Plusieurs consommateurs lisent la même queue pour distribuer la charge</details>

## 19. Channel RabbitMQ — Question
Quelle est la différence entre une connexion et un channel RabbitMQ ?
<details><summary>Réponse</summary>Connexion : TCP. Channel : multiplexage léger sur la connexion (plusieurs channels par connexion)</details>

## 20. Kafka Retention — Question
Combien de temps Kafka conserve-t-il les messages par défaut ?
<details><summary>Réponse</summary>7 jours (configurable par topic via log.retention.hours)</details>
