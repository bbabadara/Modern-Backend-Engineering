# ADR — Node.js

## ADR-0003 : Choix de Fastify comme framework HTTP

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
Le framework HTTP doit supporter :
- 50k req/s minimum
- Validation stricte des entrées
- Génération automatique de documentation OpenAPI
- Plugin system pour modularité
- TypeScript natif

### Options

#### A : Express
- + Mature, large écosystème
- - Pas de validation intégrée
- - Performances limitées (~25k req/s)
- - Mauvaise DX TypeScript
- - Middleware callback (pas async-friendly)

#### B : Fastify (choisi)
- + JSON Schema validation natif
- + fast-json-stringify (sérialisation 3x plus rapide)
- + Hooks lifecycle complets
- + Plugin encapsulation
- + Swagger auto-généré
- + TypeScript excellent
- + Pino logger intégré

#### C : NestJS
- + Structure opinionnée (module/controller/service)
- + Décorateurs TypeScript
- - Overhead de complexité
- - Basé sur Express par défaut
- - Performance moindre que Fastify

### Décision
**Adopter Fastify** comme framework HTTP standard.

### Conséquences
- + 80k req/s (benchmark standard)
- + Validation et documentation automatiques
- + Architecture plugin modulaire
- - Communauté plus petite qu'Express (mais croissance rapide)
- - Moins de middlewares compatibles (nécessite @fastify/*)

### Références
- [Fastify Benchmarks](https://www.fastify.io/benchmarks/)
- [Fastify Plugin Guide](https://www.fastify.io/docs/latest/Guides/Plugins-Guide/)
