# Flashcards — Architecture Backend

**Carte 1**
**Face** : Quels sont les 4 cercles de Clean Architecture ?
**Dos** : Domain → Application → Interface Adapters → Frameworks & Drivers (de l'intérieur vers l'extérieur)

**Carte 2**
**Face** : Quelle est la règle de dépendance en Clean Architecture ?
**Dos** : Les dépendances vont de l'extérieur vers l'intérieur. Le domaine ne dépend de rien.

**Carte 3**
**Face** : Quelle est la différence entre Entity et Value Object ?
**Dos** : Entity = identité (ID). Value Object = défini par ses attributs (Email, Money)

**Carte 4**
**Face** : Qu'est-ce qu'un Aggregate ?
**Dos** : Groupe d'entités avec une racine (Aggregate Root). Transaction = 1 aggregate

**Carte 5**
**Face** : Que signifie CQRS ?
**Dos** : Command Query Responsibility Segregation. Command (écriture) ≠ Query (lecture)

**Carte 6**
**Face** : Comment Event Sourcing stocke les données ?
**Dos** : Append-only log d'événements. L'état = somme des événements rejoués

**Carte 7**
**Face** : Qu'est-ce qu'un Snapshot en Event Sourcing ?
**Dos** : Sauvegarde périodique de l'état pour éviter de rejouer tous les événements

**Carte 8**
**Face** : Comment Saga gère les transactions distribuées ?
**Dos** : Séquence de transactions locales + compensations en cas d'échec. Pas de 2PC

**Carte 9**
**Face** : Quelle est la différence entre Choreography et Orchestration Saga ?
**Dos** : Choreography = événements (décentralisé). Orchestration = orchestrateur central

**Carte 10**
**Face** : Que sont les Ports dans Hexagonal Architecture ?
**Dos** : Interfaces définies dans le domaine (IOrderRepository, IEventBus)

**Carte 11**
**Face** : Que sont les Adapters dans Hexagonal Architecture ?
**Dos** : Implémentations concrètes des ports (PostgresOrderRepository, RabbitMQEventBus)

**Carte 12**
**Face** : Où se fait le wiring de dépendance ?
**Dos** : Dans le Composition Root (au démarrage de l'application)

**Carte 13**
**Face** : Que permet le Middleware Pipeline ?
**Dos** : Chaîne de middlewares (logging, auth, validation) qui s'exécutent séquentiellement

**Carte 14**
**Face** : Qu'est-ce qu'un Domain Event ?
**Dos** : Événement métier significatif (OrderPlaced, PaymentReceived). Déclenche des réactions

**Carte 15**
**Face** : Qu'est-ce qu'un Bounded Context ?
**Dos** : Contexte délimité avec son propre langage ubiquitaire et modèle (ex: Sales, Inventory)

**Carte 16**
**Face** : Que signifie DIP (Dependency Inversion Principle) ?
**Dos** : Dépendre des abstractions, pas des concrétions. Les interfaces sont dans le domaine

**Carte 17**
**Face** : Quelle est la différence entre Domain Service et Application Service ?
**Dos** : Domain Service = logique métier pure. Application Service = orchestration des use cases

**Carte 18**
**Face** : Qu'est-ce qu'un ADR ?
**Dos** : Architecture Decision Record. Documente les décisions architecturales (contexte, décision, conséquences)

**Carte 19**
**Face** : Comment éviter de charger tous les événements Event Store ?
**Dos** : Snapshots périodiques + rejeu à partir du dernier snapshot

**Carte 20**
**Face** : Pourquoi utiliser des Value Objects plutôt que des primitives ?
**Dos** : Encapsulation de la validation, auto-documentation, type safety (ex: Email vs string)
