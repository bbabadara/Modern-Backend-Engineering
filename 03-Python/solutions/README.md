# Solutions — Python

## Solution TP 1 — E-commerce avec cache

### Structure finale
```
app/
  __init__.py
  main.py           — FastAPI app
  models.py         — SQLAlchemy models
  schemas.py        — Pydantic schemas
  dependencies.py   — FastAPI dependencies
  repositories/
    product.py      — ProductRepository
    category.py     — CategoryRepository
  services/
    product.py      — ProductService (cache + repo)
    category.py     — CategoryService
  cache.py          — Redis cache service
  database.py       — Async session factory
migrations/         — Alembic
tests/
  conftest.py
  test_products.py
```

### ProductService avec cache
```python
class ProductService:
    def __init__(self, repo: ProductRepository, cache: CacheService):
        self.repo = repo
        self.cache = cache
    
    async def get_product(self, product_id: int) -> ProductResponse:
        # Cache-aside
        product = await self.cache.get(f"product:{product_id}")
        if product:
            return ProductResponse(**product, _cache="HIT")
        
        product = await self.repo.get_by_id(product_id)
        if not product:
            raise HTTPException(404, "Product not found")
        
        await self.cache.set(f"product:{product_id}", product.to_dict(), ttl=300)
        return ProductResponse(**product.to_dict(), _cache="MISS")
    
    async def update_product(self, product_id: int, data: ProductUpdate) -> ProductResponse:
        product = await self.repo.update(product_id, data)
        if not product:
            raise HTTPException(404, "Product not found")
        
        # Invalidation du cache
        await self.cache.delete(f"product:{product_id}")
        await self.cache.invalidate_pattern("products:list:*")
        
        return ProductResponse(**product.to_dict())
```

### Tests avec testcontainers
```python
# conftest.py
import pytest
import asyncio
from testcontainers.postgres import PostgresContainer
from testcontainers.redis import RedisContainer

@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture(scope="session")
async def postgres():
    with PostgresContainer("postgres:16-alpine") as pg:
        yield pg.get_connection_url()

@pytest.fixture(scope="session")
async def redis():
    with RedisContainer("redis:7-alpine") as r:
        yield r.get_connection_url()

@pytest.fixture
async def client(postgres, redis):
    # Surcharger DATABASE_URL et REDIS_URL
    os.environ["DATABASE_URL"] = postgres
    os.environ["REDIS_URL"] = redis
    
    # Créer les tables
    from app.database import engine, Base
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    from app.main import app
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
```

---

## Solution TP 2 — Event processor

### Architecture finale
```python
class EventProcessor:
    def __init__(self, queue_size: int = 1000, num_workers: int = 5):
        self.queue = asyncio.Queue(maxsize=queue_size)
        self.num_workers = num_workers
        self.workers: list[asyncio.Task] = []
        self.dlq: list[Event] = []  # Dead letter queue
        self.metrics = MetricsRegistry()
    
    async def graceful_shutdown(self, sig: signal):
        print(f"Received {sig}, draining queue...")
        
        # Arrêter les workers après avoir vidé la queue
        await self.queue.join()
        
        # Annuler les workers
        for task in self.workers:
            task.cancel()
        await asyncio.gather(*self.workers, return_exceptions=True)
        
        print(f"Shutdown complete. Processed: {self.metrics.processed}, DLQ: {len(self.dlq)}")
    
    async def exponential_backoff(self, attempt: int) -> None:
        delay = min(0.1 * (2 ** attempt), 5.0)  # Max 5s
        await asyncio.sleep(delay)
```

### Résultats attendus
```
Throughput: ~1000 events/s (5 workers)
P99 latency: ~200ms
Retry rate: ~4% (20% failure × 3 retries)
DLQ rate: ~1% (failed after 3 retries)
```
