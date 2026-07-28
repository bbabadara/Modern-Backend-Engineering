# ADR — Architecture Backend

## ADR-0009 : Adoption de Clean Architecture + CQRS

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
L'application de e-commerce devient complexe :
- 50+ développeurs sur le même codebase
- Plusieurs bounded contexts (catalogue, commandes, paiements, expédition)
- Forte scalabilité requise (Black Friday : 10x traffic)
- Équipes réparties par domaine

### Problèmes avec l'architecture actuelle (monolithe)
- Couplage fort entre les modules
- Impossible de scaler un module indépendamment
- Tests lents (dépendance infrastructure)
- Déploiement tout-ou-rien

### Décisions

#### 1. Clean Architecture
**Tous les nouveaux modules suivent la Clean Architecture** :
- Domaine pur (pas de dépendances framework)
- Application orchestrée
- Infrastructure interchangeable
- Tests unitaires sans base de données

#### 2. CQRS pour les zones à haute scalabilité
**Commandes et lectures sont séparées** :
- Commandes : écriture dans PostgreSQL (normalisé)
- Lectures : read model dédié (dénormalisé, Redis/Elasticsearch)
- Eventual consistency acceptée pour les read models

#### 3. Event Sourcing pour l'audit
**L'historique des commandes est en Event Sourcing** :
- Traçabilité complète
- Pas de perte de données
- Projections pour les différents read models

#### 4. Saga pour les transactions distribuées
**Les processus multi-services utilisent Saga** :
- Orchestration pour les processus critiques (paiement)
- Choreography pour les processus simples (notification)

### Conséquences
- + Séparation claire des responsabilités
- + Tests plus rapides (pas d'infrastructure)
- + Scalabilité par bounded context
- - Plus de code (plus de fichiers, plus de structure)
- - Courbe d'apprentissage pour l'équipe
- - Eventual complexity (cohérence à terme)

### Calendrier
```
Mois 1-2 : Formation Clean Architecture + DDD
Mois 3-4 : Migration module commandes
Mois 5-6 : CQRS + projections
Mois 7-8 : Event Sourcing pour historique
Mois 9+ : Saga pour processus cross-services
```

### Références
- Clean Architecture (Robert C. Martin)
- Implementing Domain-Driven Design (Vaughn Vernon)
- Microservices Patterns (Chris Richardson)
- Building Event-Driven Microservices (Adam Bellemare)
