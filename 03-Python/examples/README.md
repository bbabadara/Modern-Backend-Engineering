# Exemples — Python

## 1. FastAPI CRUD complet

```python
# app.py
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field, ConfigDict
from typing import Annotated, Optional
from datetime import datetime
from contextlib import asynccontextmanager
import asyncpg

# Lifespan
@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.db = await asyncpg.create_pool("postgres://user:pass@localhost/db")
    yield
    await app.state.db.close()

app = FastAPI(title="Users API", lifespan=lifespan)

# Schemas
class UserBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    name: str = Field(min_length=2)
    email: str = Field(pattern=r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$")

class UserCreate(UserBase):
    pass

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None

class UserResponse(UserBase):
    id: int
    created_at: datetime

# Dependency
async def get_db():
    return app.state.db

# Routes
@app.get("/users", response_model=list[UserResponse])
async def list_users(
    db: Annotated[asyncpg.Pool, Depends(get_db)],
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
):
    rows = await db.fetch("SELECT * FROM users ORDER BY id OFFSET $1 LIMIT $2", skip, limit)
    return [UserResponse(**dict(row)) for row in rows]

@app.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: int, db: Annotated[asyncpg.Pool, Depends(get_db)]):
    row = await db.fetchrow("SELECT * FROM users WHERE id = $1", user_id)
    if not row:
        raise HTTPException(404, "User not found")
    return UserResponse(**dict(row))

@app.post("/users", response_model=UserResponse, status_code=201)
async def create_user(data: UserCreate, db: Annotated[asyncpg.Pool, Depends(get_db)]):
    row = await db.fetchrow(
        "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
        data.name, data.email,
    )
    return UserResponse(**dict(row))

@app.put("/users/{user_id}", response_model=UserResponse)
async def update_user(user_id: int, data: UserUpdate, db: Annotated[asyncpg.Pool, Depends(get_db)]):
    fields = data.model_dump(exclude_none=True)
    if not fields:
        raise HTTPException(400, "No fields to update")
    sets = ", ".join(f"{k} = ${i+1}" for i, k in enumerate(fields))
    values = list(fields.values()) + [user_id]
    row = await db.fetchrow(f"UPDATE users SET {sets} WHERE id = ${len(values)} RETURNING *", *values)
    if not row:
        raise HTTPException(404, "User not found")
    return UserResponse(**dict(row))

@app.delete("/users/{user_id}", status_code=204)
async def delete_user(user_id: int, db: Annotated[asyncpg.Pool, Depends(get_db)]):
    result = await db.execute("DELETE FROM users WHERE id = $1", user_id)
    if result == "DELETE 0":
        raise HTTPException(404, "User not found")
```

## 2. Async context manager et iterators

```python
import asyncio
from typing import AsyncIterator

class AsyncFileProcessor:
    """Async context manager + iterator"""
    def __init__(self, path: str):
        self.path = path
    
    async def __aenter__(self):
        self.file = await asyncio.to_thread(open, self.path)
        return self
    
    async def __aexit__(self, *args):
        await asyncio.to_thread(self.file.close)
    
    def __aiter__(self) -> AsyncIterator[str]:
        return self
    
    async def __anext__(self) -> str:
        line = await asyncio.to_thread(self.file.readline)
        if not line:
            raise StopAsyncIteration
        return line.strip()

async def main():
    async with AsyncFileProcessor("data.txt") as processor:
        async for line in processor:
            if line:
                print(f"Line: {line}")

asyncio.run(main())
```

## 3. asyncio.gather avec gestion d'erreurs

```python
import asyncio
import aiohttp

async def fetch_url(session: aiohttp.ClientSession, url: str) -> dict | None:
    try:
        async with session.get(url, timeout=aiohttp.ClientTimeout(5)) as resp:
            return await resp.json()
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return None

async def fetch_all(urls: list[str]) -> list[dict | None]:
    async with aiohttp.ClientSession() as session:
        tasks = [fetch_url(session, url) for url in urls]
        
        # return_exceptions=True pour éviter qu'une erreur stoppe tout
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filtrer les erreurs
        return [r for r in results if not isinstance(r, Exception)]

urls = [
    "https://api.example.com/users",
    "https://api.example.com/posts",
    "https://api.example.com/invalid",
]

results = asyncio.run(fetch_all(urls))
```

## 4. Rate limiter (sliding window)

```python
import time
from collections import defaultdict
from functools import wraps

class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int = 100, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window = window_seconds
        self.requests = defaultdict(list)
    
    def is_allowed(self, key: str) -> bool:
        now = time.time()
        window_start = now - self.window
        
        # Nettoyer les requêtes hors fenêtre
        self.requests[key] = [
            t for t in self.requests[key] if t > window_start
        ]
        
        if len(self.requests[key]) >= self.max_requests:
            return False
        
        self.requests[key].append(now)
        return True

# Decorator
def rate_limit(max_requests: int = 100, window: int = 60):
    limiter = SlidingWindowRateLimiter(max_requests, window)
    
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            key = func.__name__  # ou IP, user_id, etc.
            if not limiter.is_allowed(key):
                raise HTTPException(429, "Too many requests")
            return await func(*args, **kwargs)
        return wrapper
    return decorator
```

## 5. Background tasks

```python
from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel, EmailStr

app = FastAPI()

# Task asynchrone
async def send_email(to: str, template: str):
    """Envoie un email — exécuté en arrière-plan"""
    await mail_client.send(to, template)
    await audit_log(f"Email sent to {to}")

# Task synchrone (exécutée dans thread pool)
def generate_report(user_id: int):
    """Génère un rapport PDF — CPU-bound"""
    import time
    time.sleep(2)  # simulation
    return f"/reports/user_{user_id}.pdf"

class SignupData(BaseModel):
    email: EmailStr
    name: str

@app.post("/signup")
async def signup(data: SignupData, bg: BackgroundTasks):
    user = await create_user(data)
    
    # Tasks asynchrones
    bg.add_task(send_email, user.email, "welcome")
    
    # Tasks synchrones (exécutées dans thread pool)
    bg.add_task(generate_report, user.id)
    
    return {"status": "ok", "user_id": user.id}
```

## 6. Database migration avec Alembic

```python
# alembic/versions/0001_create_users.py
"""create users table

Revision ID: 0001
Revises:
Create Date: 2025-07-28
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '0001'
down_revision: Union[str, None] = None

def upgrade() -> None:
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('created_at', sa.DateTime(), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email'),
    )
    op.create_index('idx_users_email', 'users', ['email'])

def downgrade() -> None:
    op.drop_table('users')
```

## 7. Caching with Redis

```python
import json
from functools import wraps
from typing import Optional, Any
import redis.asyncio as aioredis

class CacheService:
    def __init__(self, redis_url: str = "redis://localhost:6379"):
        self.redis = aioredis.from_url(redis_url, decode_responses=True)
    
    async def get(self, key: str) -> Optional[Any]:
        data = await self.redis.get(key)
        return json.loads(data) if data else None
    
    async def set(self, key: str, value: Any, ttl: int = 300):
        await self.redis.set(key, json.dumps(value), ex=ttl)
    
    async def delete(self, key: str):
        await self.redis.delete(key)
    
    async def invalidate_pattern(self, pattern: str):
        """Invalide toutes les clés correspondant à un pattern"""
        cursor = 0
        while True:
            cursor, keys = await self.redis.scan(cursor, match=pattern)
            if keys:
                await self.redis.delete(*keys)
            if cursor == 0:
                break

# Cache decorator
def cache(ttl: int = 300):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"
            
            cache_service = CacheService()
            cached = await cache_service.get(cache_key)
            if cached:
                return cached
            
            result = await func(*args, **kwargs)
            await cache_service.set(cache_key, result, ttl)
            return result
        return wrapper
    return decorator
```

## 8. Async test with pytest

```python
# tests/test_users.py
import pytest
from httpx import ASGITransport, AsyncClient
from app import app

@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

@pytest.mark.asyncio
async def test_create_user(client: AsyncClient):
    response = await client.post("/users", json={
        "name": "Alice",
        "email": "alice@test.com",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Alice"
    assert "id" in data

@pytest.mark.asyncio
async def test_get_user_not_found(client: AsyncClient):
    response = await client.get("/users/9999")
    assert response.status_code == 404

@pytest.mark.asyncio
async def test_invalid_email(client: AsyncClient):
    response = await client.post("/users", json={
        "name": "Bob",
        "email": "invalid",
    })
    assert response.status_code == 422  # Validation error
```
