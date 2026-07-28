# ADR — Testing Backend

## ADR-001 : Choix de la stratégie et des outils de test

### Statut
Accepté

### Contexte
Notre équipe backend doit définir une stratégie de test unifiée pour l'ensemble des microservices. Les exigences :
- Tests exécutés en CI pour chaque PR
- Tests rapides (< 10 min pour la suite complète)
- Couverture minimale de 85%
- Support multilingue (Node.js, Python, Go)

### Decision

#### Outils par langage
| Langage | Tests unitaires | Tests d'intégration | Tests de charge |
|---------|----------------|---------------------|-----------------|
| Node.js/TS | Vitest | Supertest + Testcontainers | k6 |
| Python | Pytest | Pytest + Testcontainers | k6 |
| Go | go test | go test + Testcontainers | k6 |

#### Standardisation
1. **Testcontainers** pour toutes les dépendances (DB, Redis, Kafka)
2. **k6** comme outil unique de test de charge
3. **Pact** pour les tests de contrat (CDC)
4. **Vitest** comme runner principal pour Node.js
5. **Structure** : chaque service a `tests/unit/`, `tests/integration/`, `tests/contract/`

#### Workflow CI
```
Push → lint → unit tests (parallel) → integration tests (parallel)
  → contract tests → coverage check → build → deploy preview
```

### Alternatives considérées

| Outil | Raison du rejet |
|-------|-----------------|
| Jest | Plus lent que Vitest, moins moderne |
| Mocha | Configuration verbose, moins de features |
| Locust | Python uniquement, moins performant que k6 |
| Gatling | Scala, courbe d'apprentissage élevée |
| Cypress | Orienté frontend, pas idéal pour API |

### Conséquences

**Positives :**
- Stack unifiée = maintenance facilitée
- k6 permet des scripts dans tous les langages (via JS)
- Testcontainers = environnement reproductible
- Parallélisation native de Vitest

**Négatives :**
- Courbe d'apprentissage pour Pact
- Testcontainers nécessite Docker sur les runners CI
- k6 nécessite une expertise spécifique pour les scénarios complexes

### Métriques cibles
- **Coverage** : lines ≥ 85%, branches ≥ 80%
- **Temps d'exécution CI** : < 10 minutes
- **Tests flaky** : < 1%
- **Mutation score** : > 80%
