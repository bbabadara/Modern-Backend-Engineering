# Testing Backend — Slides

---

## Slide 1 : Pyramide des tests

```
        ╱╲
       ╱ E2E ╲
      ╱────────╲
     ╱Integration╲
    ╱──────────────╲
   ╱   Unit Tests   ╲
  ╱────────────────────╲
```

70% unit → 20% integration → 10% E2E

---

## Slide 2 : Tests Unitaires

- Testent une **unité** isolée
- Rapides (ms), déterministes
- Sans I/O réseau ou disque

**Outils** : Vitest, Pytest, go test, JUnit

---

## Slide 3 : Tests d'Intégration

- Testent les interactions réelles
- Base de données, cache, APIs
- Utiliser Testcontainers

**Exemple** : PostgreSQL en conteneur Docker

---

## Slide 4 : Tests de Contrat (Pact)

```
Consumer  ── Pact (contrat) ──▶  Provider
   │                                  │
   └── définit les attentes ──▶ vérifie
```

**Avantage** : détection précoce des breaking changes

---

## Slide 5 : Tests E2E

- Parcours utilisateur complet
- Outils : Playwright, Cypress, Supertest
- Fragiles mais indispensables

---

## Slide 6 : Tests de Charge

| Outil | Usage |
|-------|-------|
| k6 | Script JS, cloud-native |
| Artillery | YAML config, facile |
| Locust | Python, distribué |
| wrk | HTTP benchmarking |

**Métriques** : req/s, p50, p95, p99, error rate

---

## Slide 7 : TDD — Red/Green/Refactor

```
Red    → Écrire un test qui échoue
Green  → Implémentation minimale
Refactor → Améliorer le code
```

---

## Slide 8 : Mocking

**Quand mocker** : APIs externes, DB, filesystem, horloge

**Outils** :
- MSW (Mock Service Worker)
- sinon.js
- unittest.mock (Python)
- testify/mock (Go)

---

## Slide 9 : Test Coverage

| Métrique | Définition |
|----------|-----------|
| Lines | % de lignes exécutées |
| Branches | % de chemins testés |
| Functions | % de fonctions appelées |

**Objectif** : > 80% lines, > 75% branches

---

## Slide 10 : CI/CD Tests

```
Push → GitHub Actions → Tests → Coverage → Deploy
           │
           ├── Unit tests (parallel)
           ├── Integration tests
           ├── E2E tests
           └── Load tests (nightly)
```
