# Références — Python

## Documentation officielle
- [Python 3.12+ Docs](https://docs.python.org/3/) — Langage et bibliothèque standard
- [asyncio Documentation](https://docs.python.org/3/library/asyncio.html)
- [FastAPI](https://fastapi.tiangolo.com/) — Framework API
- [Pydantic](https://docs.pydantic.dev/) — Validation de données
- [SQLAlchemy 2.0](https://docs.sqlalchemy.org/) — ORM
- [Alembic](https://alembic.sqlalchemy.org/) — Migrations

## Livres
- **Fluent Python** — Luciano Ramalho (2e ed, 2022, O'Reilly)
- **Python Cookbook** — David Beazley, Brian K. Jones (3e ed, 2013)
- **Effective Python** — Brett Slatkin (2e ed, 2020)
- **Architecture Patterns with Python** — Harry Percival (2020, O'Reilly)
- **Using Asyncio in Python** — Caleb Hattingh (2020, O'Reilly)
- **High Performance Python** — Gorelick, Ozsvald (2e ed, 2020)

## Articles & Talks
- [Python Subinterpreters (PEP 554)](https://peps.python.org/pep-0554/)
- [No-GIL Python (PEP 703)](https://peps.python.org/pep-0703/)
- [Uv: Python Packaging in Rust](https://astral.sh/blog/uv)
- [The GIL and its effects](https://realpython.com/python-gil/)
- [David Beazley: Python Concurrency](https://www.youtube.com/watch?v=MCs5OvhV9S4)

## Outils
- **uv** : pip/poetry replacement (Rust, ultra-rapide)
- **Ruff** : linter + formateur (Rust, remplace Flake8 + isort + Black)
- **mypy** : type checker statique
- **py-spy** : sampling profiler (production-safe)
- **Scalene** : CPU + GPU + memory profiler
- **pytest** : test runner
- **httpx** : HTTP client (async support)
- **testcontainers** : integration test containers

## Configuration pyproject.toml
```toml
[project]
name = "my-project"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi>=0.115.0",
    "uvicorn[standard]>=0.30.0",
    "sqlalchemy[asyncio]>=2.0.30",
    "asyncpg>=0.29.0",
    "pydantic>=2.8.0",
    "redis[hiredis]>=5.0.0",
    "alembic>=1.13.0",
]

[tool.ruff]
target-version = "py312"
line-length = 100
select = ["E", "F", "I", "N", "W", "UP", "ANN", "RUF"]

[tool.mypy]
strict = true
disallow_untyped_defs = true
python_version = "3.12"

[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]
```
