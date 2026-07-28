# Python — Slides

## Slide 1 — GIL (Global Interpreter Lock)
```
CPU-bound: Thread 1  ████████████████████ (GIL)
           Thread 2                        ██████████ (wait)
                    → Sérialisé → pas de gain

I/O-bound: Thread 1 ████░░░░░░░░████░░░░░░ (GIL libéré)
           Thread 2 ░░████░░░░░░░░████░░░░
                    → Parallélisme efficace
```
**Solutions** : multiprocessing, asyncio, C extensions, JIT (numba)

## Slide 2 — PEP 703 (no-GIL, Python 3.13+)
```
Avant (GIL)      : 1 thread CPU à la fois → sécurisé
Après (no-GIL)   : N threads CPU en parallèle
                    ↘ biased reference counting
                    ↘ compatible C API
                    ↘ -10-20% perf single-thread
```

## Slide 3 — asyncio event loop
```
asyncio.run(main())
    ↓
get_event_loop() → run_until_complete(main())
    ↓
main() ── await task1 ── await task2 ── await task3
           ↓ I/O         ↓ I/O         ↓ I/O
         [event loop] ← attentes ← autres tâches
```

## Slide 4 — Coroutines vs Tasks
```python
coroutine = async def foo()   # awaitable
task = asyncio.create_task(coroutine)  # planifié
future = loop.create_future()  # bas niveau (résultat futur)
```
**Rule** : `asyncio.gather()` pour paralléliser, `create_task()` pour fire-and-forget.

## Slide 5 — FastAPI Request Flow
```
Request → Uvicorn (ASGI) → Starlette → FastAPI
                                          ↓
                                    Validation (Pydantic)
                                          ↓
                                    Dependencies → Handler
                                          ↓
                                    Serialization (Pydantic)
                                          ↓
                                    Response → Uvicorn
```

## Slide 6 — FastAPI vs Django
```
FastAPI : API microservice, async, Pydantic, perf
Django  : Full-stack, admin, ORM mature, batteries included
Ninja   : Django + Pydantic + perf (meilleur des deux mondes)
```

## Slide 7 — Pydantic v2 (Rust core)
```
Pydantic v1 → Python (validation lente)
Pydantic v2 → Rust (pydantic-core) → 5-50x plus rapide
```
Features : JSON Schema, discriminated unions, custom validators, model_config

## Slide 8 — Performance Python
```
Profile first !  (cProfile, py-spy, Scalene)

Optimisations :
  1. Structures adaptées (set, dict, deque)
  2. Compréhensions > boucles
  3. Local variable binding
  4. __slots__ pour classes massives
  5. @cache pour fonctions pures
  6. numpy/numba pour calculs
```

## Slide 9 — Packaging evolution
```
pip + venv  → 2010
Pipenv      → 2017 (decline)
Poetry      → 2018 (standard actuel)
PDM         → 2021 (PEP 582)
uv          → 2024 (Rust, 100x plus rapide)
```
**Recommandation** : Poetry pour projets, uv pour CI/Docker.

## Slide 10 — Dependency Injection
```python
@router.get("/users/{id}")
async def get_user(
    id: int,
    db: Annotated[AsyncSession, Depends(get_db)],
    repo: Annotated[UserRepo, Depends(get_user_repo)],
    cache: Annotated[Cache, Depends(get_cache)],
):
    ...
```
Clean architecture ready : Repository → Service → Controller

## Slide 11 — Async Database (asyncpg)
```
Sync (psycopg2)  : ████░░░░░░░░░░  (80% idle)
Async (asyncpg)  : ████░░░░████░░░░████░░ (concurrent)
                   → 3-5x plus de throughput
```

## Slide 12 — Python 3.12+ features
- **PEP 695** : Type parameter syntax (`def foo[T](x: T) -> T`)
- **PEP 698** : `@override` decorator
- **PEP 701** : f-strings récursifs
- **PEP 709** : Comprehension inlining
- **PEP 554** : Subinterpreters (no-GIL)
- **@dataclass(slots=True)** par défaut

## Slide 13 — Ruff (linter Rust)
```
Flake8 + isort + black + pyupgrade → ruff (unifié, 100x plus rapide)
```
```toml
[tool.ruff]
target-version = "py312"
line-length = 100
select = ["E", "F", "I", "N", "W", "UP", "ANN"]
```

## Slide 14 — mypy strict
```toml
[tool.mypy]
strict = true
disallow_untyped_defs = true
disallow_any_unimported = true
no_implicit_optional = true
warn_return_any = true
warn_unreachable = true
```

## Slide 15 — Async patterns
```python
# gather (parallèle)
results = await asyncio.gather(task1, task2, task3)

# as_completed (ordre de fin)
for coro in asyncio.as_completed(tasks):
    result = await coro

# wait (contrôle fin)
done, pending = await asyncio.wait(tasks, timeout=5.0)

# TaskGroup (Python 3.11+)
async with asyncio.TaskGroup() as tg:
    tg.create_task(task1)
    tg.create_task(task2)
```

## Slide 16 — Production Checklist
- [ ] ASGI server : Uvicorn (Gunicorn workers)
- [ ] Pydantic schemas pour validation
- [ ] Async database (asyncpg, databases)
- [ ] Cache (Redis)
- [ ] Background tasks (Celery, ARQ)
- [ ] Logging structuré (structlog)
- [ ] Graceful shutdown (asyncio)
- [ ] Health check ASGI
- [ ] Profiling (py-spy en production)
- [ ] Poetry/uv pour dépendances reproductibles
