# Quiz — Architecture Backend

**Q1. Dans Clean Architecture, quelle couche ne doit dépendre de rien ?**
- [ ] Infrastructure
- [x] Domain
- [ ] Application
- [ ] Presentation

**Q2. Quel concept DDD a une identité persistante ?**
- [x] Entity
- [ ] Value Object
- [ ] Domain Service
- [ ] DTO

**Q3. Quel concept DDD n'a pas d'identité ?**
- [ ] Entity
- [x] Value Object
- [ ] Aggregate
- [ ] Repository

**Q4. Qu'est-ce qu'un Aggregate Root ?**
- [ ] Une entité sans relations
- [x] L'entité racine qui contrôle l'accès à l'aggregate
- [ ] Un repository
- [ ] Un service métier

**Q5. Que sépare le patron CQRS ?**
- [ ] Frontend et Backend
- [x] Commandes (écriture) et Queries (lecture)
- [ ] Services et Repositories
- [ ] Entités et Value Objects

**Q6. Que stocke Event Sourcing ?**
- [ ] L'état actuel
- [x] La séquence d'événements
- [ ] Les commandes
- [ ] Les queries

**Q7. Comment reconstruit-on l'état en Event Sourcing ?**
- [ ] En lisant la base de données
- [x] En rejouant les événements
- [ ] En appelant une API
- [ ] En executant un snapshot

**Q8. Quel pattern résout les transactions distribuées ?**
- [ ] CQRS
- [x] Saga
- [ ] Event Sourcing
- [ ] Singleton

**Q9. Quelle est la différence entre Choreography et Orchestration Saga ?**
- [ ] Aucune
- [x] Choreography : événements décentralisés. Orchestration : orchestrateur central
- [ ] Orchestration est plus simple
- [ ] Choreography est centralisée

**Q10. Qu'est-ce qu'un Port dans Hexagonal Architecture ?**
- [ ] Un adaptateur technique
- [x] Une interface définie dans le domaine
- [ ] Une bibliothèque externe
- [ ] Un controller HTTP

**Q11. Que fait le Composition Root ?**
- [ ] Configure la base de données
- [x] Wired toute la dépendance injection
- [ ] Gère les routes HTTP
- [ ] Stocke les événements

**Q12. Quel motif permet d'éviter le callback hell ?**
- [ ] Singleton
- [ ] Factory
- [x] Middleware Chain (Pipeline)
- [ ] Observer

**Q13. Que signifie "ubiquitous language" dans DDD ?**
- [ ] Plusieurs langages de programmation
- [x] Langage commun entre métier et technique
- [ ] Langage universel
- [ ] Documentation technique

**Q14. Dans Saga Orchestration, que faire si une étape échoue ?**
- [ ] Retry indéfiniment
- [x] Compenser les étapes déjà réussies
- [ ] Annuler sans compensation
- [ ] Ignorer l'erreur

**Q15. Quelle est la différence entre Domain Service et Application Service ?**
- [x] Domain Service : logique métier pure. Application Service : orchestration
- [ ] Aucune
- [ ] Application Service est plus important
- [ ] Domain Service est technique

**Q16. Quel pattern évite les dépendances circulaires ?**
- [ ] Clean Architecture
- [x] Dependency Inversion Principle
- [ ] Singleton
- [ ] Factory

**Q17. Que permet Event Sourcing pour l'audit ?**
- [ ] Aucun audit
- [x] Tracabilité complète (tous les événements sont conservés)
- [ ] Audit partiel
- [ ] Audit des lectures seulement

**Q18. Comment limiter la taille de l'Event Store ?**
- [ ] Supprimer les vieux événements
- [x] Snapshots périodiques
- [ ] Archiver les événements
- [ ] Utiliser une base de données

**Q19. Que signifie Bounded Context dans DDD ?**
- [x] Un contexte délimité avec son propre langage et modèle
- [ ] La limite technique du système
- [ ] Une transaction
- [ ] Un aggregate

**Q20. Pourquoi séparer Command et Query handlers ?**
- [x] Scalabilité (différents stores, optimisation)
- [ ] Simplicité
- [ ] Moins de code
- [ ] Performance réseau
