# Architecture Backend — Slides

## Slide 1 — Clean Architecture
```
Frameworks ← Interface ← Application ← Domain
    ↓          ↓             ↓            ↓
  Express   Controller   Use Cases    Entities
  Prisma    Repository    Services    Value Objects
  Redis     Presenter                Domain Events
```
**Règle** : le domaine ne dépend de rien. Les dépendances vont vers l'intérieur.

## Slide 2 — Domain-Driven Design
```
Entity         = identité (User, Order)
Value Object   = attributs (Email, Money)
Aggregate      = groupe d'entités avec racine
Domain Event   = événement métier (OrderPlaced)
Repository     = collection-like (interfaces)
Domain Service = logique métier pure
```

## Slide 3 — Aggregate Rules
```
1. L'aggregate root est le point d'entrée
2. On modifie l'aggregate via la racine seulement
3. Transaction = 1 aggregate
4. Référence par ID, pas par object reference
```

## Slide 4 — Hexagonal Architecture
```
[Adapters] ──→ [Ports] ──→ [Domain] ──→ [Ports] ──→ [Adapters]
   HTTP          API          Core        Repository    PostgreSQL
   CLI          UseCase                   EventPort     Kafka
```

## Slide 5 — CQRS
```
Command → Command Handler → Write DB (normalized)
Query   → Query Handler   → Read DB  (denormalized for display)
```
Avantages : scalabilité (différents stores), optimisation lecture/écriture.

## Slide 6 — Event Sourcing
```
State = f(Events)
  ↓
OrderCreated → ItemAdded → PaymentReceived → Shipped
  ↓
Current state: PAID, items: [..], total: 99€
```
**Append-only** : on ne supprime jamais d'événement.

## Slide 7 — Event Sourcing Benefits
```
+ Audit trail complet
+ Temporal queries (état à n'importe quel moment)
+ Event-driven architecture
+ Pas de conflit d'écriture
- Taille de stockage
- Complexité (event versioning)
- Rebuilding state (snapshots)
```

## Slide 8 — Saga Pattern
```
Problème : transaction distribuée = cohérence sans 2PC

Choreography : événements (décentralisé, simple)
Orchestration : orchestrator central (contrôle, complexe)
```

## Slide 9 — Saga Orchestration
```
Orchestrator
  1. Create Order    ────→ Order Service
  2. Process Payment ────→ Payment Service
  3. Reserve Stock   ────→ Inventory Service
  4. Ship Order      ────→ Shipping Service
  │                                         │
  └── Échec ? → Compenser (inverse order) ──┘
```

## Slide 10 — Dependency Injection
```
Composition Root : où tout est "wired" (au démarrage)
  ──→ Controllers dépendent de Services
  ──→ Services dépendent de Repositories
  ──→ Repositories dépendent de DB
```
Types : Constructor injection, Setter, Interface.

## Slide 11 — Middleware Chain
```
Request ──→ Logger ──→ Auth ──→ Validator ──→ Handler
                   ←        ←          ←
Response
```
Pattern Pipeline : chaque middleware appelle next().

## Slide 12 — CQRS + Event Sourcing
```
Command → Handler → Domain Logic → Event Store
                                       ↓
                                  Event Bus
                                       ↓
                              Projection → Read DB
                                             ↓
                                    Query Handler → Response
```

## Slide 13 — Bounded Context
```
E-commerce Domain
├── Sales Context       (Orders, Products, Pricing)
├── Inventory Context   (Stock, Warehouses)
├── Shipping Context    (Shipments, Tracking)
└── Payment Context     (Invoices, Refunds)
```
Chaque contexte a son propre langage ubiquitaire.

## Slide 14 — Architecture Decision Record
```
ADR = Document qui capture une décision architecturale
  - Contexte : pourquoi ?
  - Décision : quoi ?
  - Conséquences : impacts positifs/négatifs
  - Options : alternatives considérées
```

## Slide 15 — Architecture patterns résumé
```
Clean Architecture : séparation des préoccupations
DDD               : langage métier au centre
CQRS              : lire ≠ écrire
Event Sourcing    : état = log d'événements
Saga              : transactions distribuées
Hexagonal         : ports et adapters
```

## Slide 16 — Production Checklist
- [ ] Clean Architecture (domaine sans dépendances)
- [ ] DDD (Aggregates, Value Objects)
- [ ] Dependency Injection (Composition Root)
- [ ] Middleware Pipeline
- [ ] CQRS si lecture/écriture différents
- [ ] Event Sourcing pour audit trail
- [ ] Saga pour transactions distribuées
- [ ] ADR documenté pour chaque décision
- [ ] Tests unitaires (domaine) + intégration
- [ ] Event storming en amont
