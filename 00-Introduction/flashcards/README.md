# Flashcards — Introduction au Backend Engineering

## 20 flashcards

**Carte 1**
**Face** : Quels sont les 4 piliers du backend ?
**Dos** : HTTP, OS, Base de données, Architecture logicielle

**Carte 2**
**Face** : Quelle est la différence entre REST et GraphQL ?
**Dos** : REST : endpoints fixes, over/under-fetching. GraphQL : query unique, client définit les données

**Carte 3**
**Face** : Cite 3 langages backend avec leurs frameworks principaux
**Dos** : TypeScript (Express/Fastify), Python (FastAPI/Django), Go (Gin/Echo)

**Carte 4**
**Face** : Qu'est-ce que Docker ?
**Dos** : Plateforme de conteneurisation : packaging, isolation, portabilité

**Carte 5**
**Face** : Que signifie ACID ?
**Dos** : Atomicité, Cohérence, Isolation, Durabilité

**Carte 6**
**Face** : Quels sont les 3 V du NoSQL ?
**Dos** : Volume, Velocity, Variety (ou Variété, Vélocité, Volume)

**Carte 7**
**Face** : Que signifie CQRS ?
**Dos** : Command Query Responsibility Segregation — séparation des modèles de lecture et écriture

**Carte 8**
**Face** : Qu'est-ce que l'Event Sourcing ?
**Dos** : Stocker l'état comme une séquence d'événements immutables

**Carte 9**
**Face** : Que fait un API Gateway ?
**Dos** : Point d'entrée unique : routage, auth, rate limiting, transformation

**Carte 10**
**Face** : Cite 3 types de bases de données NoSQL
**Dos** : Document (MongoDB), Key-Value (Redis), Columnar (Cassandra)

**Carte 11**
**Face** : Qu'est-ce que la sérialization ?
**Dos** : Conversion d'un objet en format transmissible (JSON, Protobuf, Avro)

**Carte 12**
**Face** : Différence entre processus et thread ?
**Dos** : Processus : espace mémoire isolé. Thread : mémoire partagée dans un processus

**Carte 13**
**Face** : Qu'est-ce que le CAP theorem ?
**Dos** : Consistency, Availability, Partition Tolerance — un système distribué ne peut garantir que 2 des 3

**Carte 14**
**Face** : Que fait un Message Broker ?
**Dos** : Middleware de communication asynchrone entre services (Kafka, RabbitMQ)

**Carte 15**
**Face** : Quels sont les niveaux d'isolation SQL ?
**Dos** : READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE

**Carte 16**
**Face** : Que signifie RPS/QPS ?
**Dos** : Requests Per Second / Queries Per Second — métrique de throughput

**Carte 17**
**Face** : Qu'est-ce que l'idempotence ?
**Dos** : Propriété : une opération appliquée N fois a le même résultat qu'une seule fois

**Carte 18**
**Face** : Que fait un Health Check ?
**Dos** : Endpoint (ex: /health) qui indique si le service est opérationnel

**Carte 19**
**Face** : Différence entre scaling vertical et horizontal ?
**Dos** : Vertical : + de ressources (CPU/RAM). Horizontal : + d'instances

**Carte 20**
**Face** : Qu'est-ce que l'observabilité ?
**Dos** : Capacité à comprendre l'état d'un système via logs, metrics, traces (3 piliers)
