# 17 - Exercices

## Objectif

Mettre en pratique l'ensemble des concepts abordés dans ce cours à travers 40 exercices progressifs couvrant le développement backend moderne.

## Structure

Les exercices sont répartis en 4 niveaux :

| Niveau | Difficulté | Exercices | Prérequis |
|--------|-----------|-----------|-----------|
| Débutant | ★☆☆☆ | 01-10 | Bases Node.js/TypeScript |
| Intermédiaire | ★★☆☆ | 11-20 | Express, PostgreSQL, Redis |
| Avancé | ★★★☆ | 21-30 | Kafka, Docker, Testing |
| Expert | ★★★★ | 31-40 | K8s, Terraform, Microservices |

## Thèmes couverts

- **CRUD API** : REST, validation, pagination, filtres
- **Authentication** : JWT, OAuth2, sessions, refresh tokens
- **Caching** : Redis, cache invalidation, CDN
- **Async Workers** : BullMQ, Kafka consumers, event-driven
- **Microservices** : Service discovery, API Gateway, communication
- **Docker** : Multi-stage builds, compose, optimisation
- **Kubernetes** : Deployments, services, probes, autoscaling
- **Terraform** : Infrastructure as Code, providers, modules

## Comment utiliser

```bash
# Cloner et installer
npm install

# Démarrer les services requis
docker compose up -d

# Lancer un exercice
tsx src/exercises/01-basic-crud.ts
```

## Livrables

Pour chaque exercice :
- Code fonctionnel avec TypeScript
- Tests unitaires et d'intégration
- Documentation du design pattern utilisé
- Fichier de configuration (Docker, K8s, Terraform le cas échéant)

## Évaluation

- Passage des tests automatisés
- Qualité du code (lint, types, coverage)
- Respect des bonnes pratiques (SOLID, clean architecture)
- Documentation et commentaires pertinents
