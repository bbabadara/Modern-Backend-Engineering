# ADR — Python

## ADR-0004 : Adoption de FastAPI avec SQLAlchemy async

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
Nouveau projet backend SaaS nécessitant :
- API performante (20k+ req/s)
- Base de données PostgreSQL
- Cache Redis
- Tests robustes
- Documentation automatique

### Options

#### A : Django + DRF
- + Maturité, admin, ORM puissant
- - Performances limitées (~5k req/s)
- - Async partiel (async views Django 4.2+)
- - Overhead pour une API pure

#### B : FastAPI + SQLAlchemy async (choisi)
- + Performances (~25k req/s)
- + Async natif (asyncio)
- + Validation Pydantic automatique
- + Documentation OpenAPI auto-générée
- + SQLAlchemy 2.0 (async natif)

#### C : Litestar
- + Basé sur Pydantic/spec-io
- + Plus de fonctionnalités que FastAPI
- - Communauté plus petite
- - Moins d'exemples / recrutement

### Décision
**Adopter FastAPI + SQLAlchemy async + Pydantic v2**.

### Conséquences
- + Performance et productivité élevées
- + Validation forte avec Pydantic
- + Documentation générée
- - SQLAlchemy async a quelques limitations vs sync
- - Nécessite asyncpg (spécifique PostgreSQL)

### Références
- [FastAPI + SQLAlchemy async guide](https://fastapi.tiangolo.com/async/sql-databases/)
- [SQLAlchemy 2.0 async](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)
