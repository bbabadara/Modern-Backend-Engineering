# API REST — Slides

## Slide 1 — Principes REST (Fielding)
```
1. Client-Server      : Séparation UI / data
2. Stateless          : Chaque requête = tout le contexte
3. Cacheable          : Réponses potentiellement cacheables
4. Uniform Interface  : URI, HTTP methods, self-descriptive
5. Layered System     : Proxy, cache, LB
6. Code on Demand     : Optionnel
```

## Slide 2 — HTTP Methods
```
GET     → Read (safe, idempotent)
POST    → Create (non-idempotent)
PUT     → Replace (idempotent)
PATCH   → Partial update (non-idempotent)
DELETE  → Delete (idempotent)
HEAD    → Headers only (safe)
OPTIONS → Allowed methods
```

## Slide 3 — Resource Naming
```
✅  GET  /users
✅  GET  /users/{id}
✅  POST /users
✅  GET  /users/{id}/orders

❌  GET  /getUsers
❌  POST /createUser
❌  GET  /users/{id}/getOrders
❌  POST /users/createOrder
```

## Slide 4 — Pagination
```
Offset-based (décalage possible) :
  GET /users?page=3&per_page=20

Cursor-based (stable) :
  GET /users?cursor=base64...&limit=20
  Response: { cursor, has_more, data }

Keyset (SQL) :
  WHERE id > 1000 ORDER BY id LIMIT 20
```

## Slide 5 — Caching
```
ETag (validation) :
  GET /user/42 → ETag: "abc123"
  GET /user/42 → If-None-Match: "abc123"
  → 304 Not Modified

Cache-Control (expiration) :
  public, max-age=3600        → CDN cache 1h
  private, no-cache           → API dynamique
  no-store                    → Données sensibles
  immutable, max-age=31536000 → Assets statiques
```

## Slide 6 — OpenAPI 3.1
```
openapi: 3.1.0
info: { title, version }
servers: [ url ]
paths:
  /users:
    get: { summary, parameters, responses }
    post: { requestBody, responses }
components:
  schemas: { User, CreateUser, Pagination }
```

## Slide 7 — Error Response (RFC 7807)
```json
{
  "type": "https://api.example.com/errors/validation",
  "title": "Validation Error",
  "status": 422,
  "detail": "Invalid fields",
  "errors": [
    { "field": "email", "code": "INVALID_EMAIL" }
  ]
}
```

## Slide 8 — Status Codes par catégorie
```
2xx Success      : 200 OK, 201 Created, 204 No Content
3xx Redirection  : 301 Moved, 304 Not Modified
4xx Client Error : 400, 401, 403, 404, 409, 422, 429
5xx Server Error : 500, 502, 503, 504
```

## Slide 9 — Versioning Stratégies
```
Path     : /v1/users, /v2/users   → Simple, explicite
Header   : Accept: version=1      → Propre
Query    : /users?version=1       → Simple (cache problématique)
Subdomain: v1.api.example.com     → Isolation

Recommandation : version dans le path
Breaking changes uniquement
```

## Slide 10 — Richardson Maturity Model
```
Level 0 : RPC (POST /getUser)
Level 1 : Resources (/users, /users/42)
Level 2 : HTTP Verbs (GET, POST, PUT, DELETE)
Level 3 : HATEOAS (liens dans réponses)
```

## Slide 11 — HATEOAS
```json
{
  "id": 42, "name": "Alice",
  "_links": {
    "self": "/users/42",
    "orders": "/users/42/orders",
    "friends": "/users/42/friends"
  }
}
```
Avantage : client auto-découvrable.
Inconvénient : payload lourd.

## Slide 12 — Idempotency Key
```http
POST /payments
Idempotency-Key: uuid
```
Garantit qu'une opération n'est exécutée qu'une fois.
Stockage 24h + cleanup.

## Slide 13 — Filtering & Sorting
```http
# Filtres
?category=electronics
?price=gte:100,lte:500
?q=search+term
?filter[status]=pending

# Tri
?sort=-created_at
?sort=-created_at,name
```

## Slide 14 — Best Practices
- [ ] Versioning API (/v1/...)
- [ ] Pagination cursor-based
- [ ] OpenAPI 3.1 documentée
- [ ] Idempotency key pour POST
- [ ] ETag + Cache-Control
- [ ] Structure d'erreur uniforme (RFC 7807)
- [ ] Rate limiting avec Retry-After
- [ ] Content-Type negotiation
- [ ] CORS configuré
- [ ] Healthcheck endpoint

## Slide 15 — Content Negotiation
```http
# Client demande
Accept: application/json
Accept: application/vnd.api+json;version=2

# Client envoie
Content-Type: application/json
Content-Type: application/x-www-form-urlencoded
```

## Slide 16 — Rate Limiting
```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1620000000
```
Strategies : Token bucket, Sliding window, Leaky bucket.
