# Exemples — Bases de Données

## 1. PostgreSQL : requêtes avancées

```sql
-- 1. Pagination cursor-based
-- Avant (lent)
SELECT * FROM orders ORDER BY id LIMIT 20 OFFSET 100000;

-- Après (rapide)
SELECT * FROM orders WHERE id > 100000 ORDER BY id LIMIT 20;

-- Avec curseur composite (2 colonnes)
SELECT * FROM orders
WHERE (created_at, id) > ('2025-06-01', 50000)
ORDER BY created_at, id
LIMIT 20;

-- 2. CTE récursive (hiérarchie)
WITH RECURSIVE category_tree AS (
    -- Base : catégories racines
    SELECT id, name, parent_id, 0 as depth
    FROM categories WHERE parent_id IS NULL
    
    UNION ALL
    
    -- Récursion : enfants
    SELECT c.id, c.name, c.parent_id, ct.depth + 1
    FROM categories c
    JOIN category_tree ct ON ct.id = c.parent_id
)
SELECT * FROM category_tree ORDER BY depth, name;

-- 3. Window functions
SELECT
    id,
    title,
    author_id,
    created_at,
    ROW_NUMBER() OVER (PARTITION BY author_id ORDER BY created_at DESC) as post_rank,
    LAG(title) OVER (PARTITION BY author_id ORDER BY created_at) as previous_post,
    COUNT(*) OVER (PARTITION BY author_id) as author_total_posts
FROM posts;

-- 4. Upsert (INSERT ON CONFLICT)
INSERT INTO users (email, name, last_login)
VALUES ('alice@example.com', 'Alice', NOW())
ON CONFLICT (email) DO UPDATE
SET name = EXCLUDED.name,
    last_login = EXCLUDED.last_login,
    updated_at = NOW()
RETURNING *;

-- 5. Bulk insert avec UNNEST
INSERT INTO products (name, price, category)
SELECT * FROM UNNEST(
    $1::text[],
    $2::numeric[],
    $3::text[]
);

-- 6. Full-text search
-- Créer l'index
CREATE INDEX idx_posts_search ON posts
USING gin(to_tsvector('english', title || ' ' || content));

-- Recherche
SELECT id, title,
       ts_rank(to_tsvector('english', title || ' ' || content),
               plainto_tsquery('english', 'database optimization tips')) as rank
FROM posts
WHERE to_tsvector('english', title || ' ' || content) @@
      plainto_tsquery('english', 'database optimization tips')
ORDER BY rank DESC
LIMIT 10;

-- 7. Génération de séries temporelles
SELECT generate_series(
    '2025-01-01'::timestamp,
    '2025-12-31'::timestamp,
    '1 day'::interval
) as day;

-- 8. LATERAL JOIN
SELECT u.id, u.name, recent_orders.*
FROM users u
CROSS JOIN LATERAL (
    SELECT o.id, o.total, o.created_at
    FROM orders o
    WHERE o.user_id = u.id
    ORDER BY o.created_at DESC
    LIMIT 3
) recent_orders;
```

## 2. Redis patterns

```python
import redis.asyncio as aioredis

class SessionStore:
    def __init__(self, redis_url: str):
        self.redis = aioredis.from_url(redis_url)
    
    async def create_session(self, user_id: int) -> str:
        session_id = str(uuid4())
        await self.redis.setex(
            f"session:{session_id}",
            3600,  # 1h TTL
            json.dumps({"user_id": user_id, "created_at": time.time()})
        )
        return session_id
    
    async def get_session(self, session_id: str) -> dict | None:
        data = await self.redis.get(f"session:{session_id}")
        if data:
            # Refresh TTL
            await self.redis.expire(f"session:{session_id}", 3600)
            return json.loads(data)
        return None

class RateLimiter:
    def __init__(self, redis: aioredis.Redis):
        self.redis = redis
    
    async def check(self, key: str, max_requests: int, window: int) -> bool:
        pipeline = self.redis.pipeline()
        now = int(time.time() * 1000)
        
        # Sliding window log
        pipeline.zremrangebyscore(f"ratelimit:{key}", 0, now - window * 1000)
        pipeline.zcard(f"ratelimit:{key}")
        pipeline.zadd(f"ratelimit:{key}", {str(now): now})
        pipeline.expire(f"ratelimit:{key}", window)
        
        _, count, _, _ = await pipeline.execute()
        return count < max_requests

class MessageQueue:
    def __init__(self, redis: aioredis.Redis):
        self.redis = redis
    
    async def publish(self, queue: str, message: dict):
        await self.redis.lpush(f"queue:{queue}", json.dumps(message))
    
    async def consume(self, queue: str, timeout: int = 0) -> dict | None:
        result = await self.redis.brpop(f"queue:{queue}", timeout=timeout)
        if result:
            return json.loads(result[1])
        return None
    
    async def ack(self, queue: str, message_id: str):
        await self.redis.lrem(f"queue:{queue}", 0, message_id)
```

## 3. Prisma (Node.js/TS)

```typescript
// Schema
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  posts     Post[]
  profile   Profile?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        Int       @id @default(autoincrement())
  title     String
  content   String?
  published Boolean   @default(false)
  author    User      @relation(fields: [authorId], references: [id])
  authorId  Int
  tags      Tag[]
  createdAt DateTime  @default(now())
}

model Tag {
  id    Int    @id @default(autoincrement())
  name  String @unique
  posts Post[]
}

// Queries avancées
const usersWithPosts = await prisma.user.findMany({
  where: {
    posts: {
      some: { published: true, tags: { some: { name: 'database' } } }
    }
  },
  include: {
    posts: {
      where: { published: true },
      include: { tags: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    },
    _count: { select: { posts: true } }
  },
  orderBy: { createdAt: 'desc' },
  take: 20,
  skip: 0,
})

// Pagination cursor-based
const page = await prisma.user.findMany({
  take: 20,
  skip: 1,
  cursor: { id: lastUserId },
  orderBy: { id: 'asc' },
})

// Raw query (quand nécessaire)
const result = await prisma.$queryRaw`
  SELECT u.*, COUNT(p.id) as post_count
  FROM users u
  LEFT JOIN posts p ON p.author_id = u.id
  GROUP BY u.id
  HAVING COUNT(p.id) > 10
  ORDER BY post_count DESC
  LIMIT 10
`
```

## 4. SQLAlchemy async (Python)

```python
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy import select, func, text
from sqlalchemy.orm import joinedload, selectinload

engine = create_async_engine("postgresql+asyncpg://user:pass@localhost/db")
async_session = async_sessionmaker(engine, expire_on_commit=False)

# Requête avec eager loading
async def get_user_with_posts(user_id: int):
    async with async_session() as session:
        stmt = (
            select(User)
            .options(
                selectinload(User.posts).joinedload(Post.tags),
                selectinload(User.profile),
            )
            .where(User.id == user_id)
        )
        result = await session.execute(stmt)
        return result.scalar_one_or_none()

# CTE
async def get_category_tree():
    async with async_session() as session:
        cte = (
            select(Category)
            .where(Category.parent_id.is_(None))
            .cte(name="category_tree", recursive=True)
            .union_all(
                select(Category)
                .join(cte, Category.parent_id == cte.c.id)
            )
        )
        stmt = select(cte)
        result = await session.execute(stmt)
        return result.scalars().all()

# Raw SQL
async def get_stats():
    async with async_session() as session:
        result = await session.execute(
            text("""
                SELECT date_trunc('day', created_at) as day,
                       COUNT(*) as count,
                       SUM(total) as revenue
                FROM orders
                WHERE created_at > :since
                GROUP BY day
                ORDER BY day
            """),
            {"since": datetime.now() - timedelta(days=30)}
        )
        return result.mappings().all()
```
