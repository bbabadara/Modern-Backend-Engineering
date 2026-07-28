# Introduction au Backend Engineering — Slides

## Slide 1 — Titre
**Modern Backend Engineering**
De la roadmap à l'architecture distribuée
— 2025-2026

## Slide 2 — Backend ≠ API
```
Client → [CDN] → [Load Balancer] → [API Gateway]
          ↓
[Auth Service]   [Product Service]   [Order Service]
       ↓                ↓                  ↓
   [Redis]         [PostgreSQL]        [Kafka]
```

## Slide 3 — Roadmap (4 phases)
```
Phase 1 : Fondations       → HTTP, OS, SQL, Git
Phase 2 : Production-ready → Framework, ORM, Tests, Auth
Phase 3 : Scale            → Docker, Cloud, CI/CD, Kafka
Phase 4 : Senior           → Dist sys, Security, Mentoring
```

## Slide 4 — Écosystème 2025
| Couche       | Choix       | Alternative   |
|-------------|-------------|---------------|
| HTTP server | Fastify     | Express, Hono |
| ORM         | Prisma      | Drizzle, TypeORM|
| DB          | PostgreSQL  | CockroachDB   |
| Cache       | Redis       | Valkey        |
| Queue       | RabbitMQ    | Kafka, NATS   |
| Container   | Docker      | Podman        |
| Cloud       | AWS         | GCP, Azure    |

## Slide 5 — Comparaison langages
```go
// Go — fast, simple, concurrent
func main() {
    http.HandleFunc("/", handler)
    log.Fatal(http.ListenAndServe(":8080", nil))
}
```
```rust
// Rust — safe, blazing fast
#[tokio::main]
async fn main() {
    axum::Server::bind(&"0.0.0.0:3000".parse().unwrap())
        .serve(app.into_make_service())
        .await.unwrap();
}
```
```python
# Python — productive, data-savvy
@app.get("/")
async def root():
    return {"hello": "world"}
```

## Slide 6 — Évolution du métier
```
2005 ─ LAMP stack, monolith, FTP deploy
2010 ─ Rails/Django, git, CI begins
2015 ─ Docker, microservices, cloud
2020 ─ k8s, serverless, observability
2025 ─ AI-native, WASM, eBPF, formal verif
```

## Slide 7 — Langages : performance
```
Rust    ████████████████████ 1 200 000 req/s
Go      █████████████████   800 000
Node.js █████████████       500 000
Python  ██████              180 000
```

## Slide 8 — Backend patterns (vue d'ensemble)
- **Clean Architecture** : Domain → Use Case → Infrastructure
- **CQRS** : Command ≠ Query, separate models
- **Event Sourcing** : State = log of events
- **Saga** : Distributed transaction = sequence of local tx
- **Strangler Fig** : Incrementally replace monolith
- **Backend for Frontend** : Per-client API gateway
- **Sidecar** : Co-located helper process

## Slide 9 — Outils essentiels
| Catégorie | Outils |
|-----------|--------|
| IDE | VS Code, GoLand |
| Terminal | Warp, tmux, zsh |
| Containers | Docker, OrbStack, k9s |
| DB | TablePlus, DBeaver |
| HTTP | Bruno, curl, Hoppscotch |
| CI/CD | GitHub Actions, ArgoCD |

## Slide 10 — Progression projet
```
Débutant    → URL shortener, Blog API
Intermédiaire → E-commerce, Real-time chat, File storage
Avancé      → Rate limiter, Event platform, DB proxy
Senior      → Ray tracer, TSDB, Tiny k8s
```

## Slide 11 — Ce que vous allez apprendre
1. **HTTP/1.1/2/3** — protocole, performance, gRPC
2. **OS** — process, threads, async, mémoire
3. **Node.js** — event loop, streams, cluster
4. **Python** — GIL, asyncio, FastAPI
5. **Go** — goroutines, channels, net/http
6. **SQL & NoSQL** — PostgreSQL, Redis, indexes
7. **REST** — design, caching, OpenAPI
8. **GraphQL** — schema, resolvers, DataLoader
9. **Architecture** — Clean, DDD, CQRS, Events

## Slide 12 — Ressources clés
- roadmap.sh/backend
- ByteByteGo (YouTube)
- System Design Interview (Alex Xu)
- Designing Data-Intensive Applications (Kleppmann)
- Clean Architecture (Uncle Bob)
