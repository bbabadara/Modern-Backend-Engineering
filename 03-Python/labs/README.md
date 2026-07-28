# Labs — Python

## TP 1 : FastAPI + SQLAlchemy async + Redis cache

**Objectif** : Construire une API de e-commerce avec layer cache

### Architecture
```
FastAPI → Service Layer → Repository → SQLAlchemy async → PostgreSQL
                            ↓
                        Redis (cache-aside)
```

### Modèle
```python
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import DeclarativeBase, relationship
from sqlalchemy.sql import func

class Base(DeclarativeBase):
    pass

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    description = Column(String(2000))
    price = Column(Float, nullable=False)
    stock = Column(Integer, default=0)
    category_id = Column(Integer, ForeignKey("categories.id"))
    created_at = Column(DateTime, server_default=func.now())
    
    category = relationship("Category", back_populates="products")

class Category(Base):
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), unique=True, nullable=False)
    products = relationship("Product", back_populates="category")
```

### Endpoints
```
GET    /products          — Liste avec pagination, filtre category, search
GET    /products/:id      — Détail produit
POST   /products          — Créer (admin)
PUT    /products/:id      — Mettre à jour (admin)
DELETE /products/:id      — Supprimer (admin)

GET    /categories        — Liste catégories
POST   /categories        — Créer catégorie

GET    /products/:id/inventory — Stock temps réel (pessimistic lock)
```

### Consignes
1. SQLAlchemy 2.0 async (async session)
2. Cache-aside avec Redis (TTL 5 min pour produits)
3. Invalidation du cache sur PUT/DELETE
4. Pagination cursor-based
5. Tests avec pytest + httpx + testcontainers (PostgreSQL + Redis)
6. Migrations Alembic
7. Graceful shutdown pour les connexions

### Docker compose
```yaml
services:
  api:
    build: .
    ports: ["8000:8000"]
    depends_on: [postgres, redis]
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ecom
      POSTGRES_USER: ecom
      POSTGRES_PASSWORD: ecom
  redis:
    image: redis:7-alpine
```

### Tests
```python
@pytest.mark.asyncio
async def test_cache_hit(client):
    # Première requête : miss cache → DB → set cache
    resp1 = await client.get("/products/1")
    assert resp1.status_code == 200
    
    # Deuxième : hit cache (pas de requête DB)
    resp2 = await client.get("/products/1")
    assert resp2.status_code == 200
    assert resp2.headers.get("X-Cache") == "HIT"

@pytest.mark.asyncio
async def test_cache_invalidation(client):
    resp = await client.put("/products/1", json={"price": 29.99})
    assert resp.status_code == 200
    
    # Cache invalidé, prochain GET = DB
    resp2 = await client.get("/products/1")
    assert resp2.headers.get("X-Cache") == "MISS"
```

---

## TP 2 : Async event processor avec asyncio

**Objectif** : Traiter un flux d'événements avec backpressure et retry

### Architecture
```
Event Producer (generator async) → Queue asyncio → Workers (N consumers)
                                                      ↓
                                              PostgreSQL (storage)
                                              Redis (pub/sub notification)
```

### Code de base
```python
import asyncio
import json
import random
from dataclasses import dataclass
from enum import Enum
from typing import AsyncIterator

class EventType(Enum):
    ORDER_CREATED = "order.created"
    PAYMENT_RECEIVED = "payment.received"
    SHIPMENT_UPDATED = "shipment.updated"
    USER_SIGNED_UP = "user.signed_up"

@dataclass
class Event:
    id: str
    type: EventType
    data: dict
    timestamp: float
    retry_count: int = 0

class EventProducer:
    async def stream(self) -> AsyncIterator[Event]:
        while True:
            await asyncio.sleep(random.uniform(0.01, 0.1))
            yield Event(
                id=str(random.randint(1, 1000000)),
                type=random.choice(list(EventType)),
                data={"user_id": random.randint(1, 1000)},
                timestamp=asyncio.get_event_loop().time(),
            )

class EventProcessor:
    def __init__(self, queue: asyncio.Queue, max_retries: int = 3):
        self.queue = queue
        self.max_retries = max_retries
        self.stats = {"processed": 0, "failed": 0, "retried": 0}
    
    async def process_event(self, event: Event):
        """Traite un événement — peut échouer aléatoirement"""
        if random.random() < 0.2:  # 20% d'échec
            raise Exception("Processing failed")
        
        # Simuler I/O
        await asyncio.sleep(random.uniform(0.05, 0.2))
        
        # Stocker dans PostgreSQL
        async with db_pool.acquire() as conn:
            await conn.execute(
                "INSERT INTO events (id, type, data, timestamp) VALUES ($1, $2, $3, $4)",
                event.id, event.type.value, json.dumps(event.data), event.timestamp,
            )
        
        self.stats["processed"] += 1
    
    async def run(self, worker_id: int):
        while True:
            event = await self.queue.get()
            try:
                await self.process_event(event)
            except Exception as e:
                if event.retry_count < self.max_retries:
                    event.retry_count += 1
                    self.stats["retried"] += 1
                    await self.queue.put(event)  # Retry
                    print(f"Worker {worker_id}: retrying event {event.id} ({event.retry_count}/{self.max_retries})")
                else:
                    self.stats["failed"] += 1
                    await self.store_failed(event, str(e))
            finally:
                self.queue.task_done()

async def main():
    queue = asyncio.Queue(maxsize=1000)
    producer = EventProducer()
    workers = [EventProcessor(queue) for _ in range(5)]
    
    # Lancer les workers
    worker_tasks = [
        asyncio.create_task(worker.run(i))
        for i, worker in enumerate(workers)
    ]
    
    # Alimenter la queue
    async for event in producer.stream():
        await queue.put(event)
        
        # Afficher stats toutes les secondes
        if int(event.timestamp) % 1 == 0:
            total = sum(w.stats["processed"] + w.stats["failed"] for w in workers)
            print(f"Processed: {total} | Queue: {queue.qsize()}")

asyncio.run(main())
```

### À implémenter
1. Queue avec backpressure (maxsize, timeout)
2. Retry avec exponential backoff
3. Dead letter queue (événements échoués max retries)
4. Monitoring (Prometheus metrics)
5. Graceful shutdown (SIGTERM → drain queue)
6. Tests avec pytest-asyncio

### Livrables
- API complète avec FastAPI + SQLAlchemy async + Redis
- Tests avec pytest + httpx
- Event processor avec asyncio
- Rapport de performance (throughput, latences)
