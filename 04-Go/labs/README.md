# Labs — Go

## TP 1 : API REST avec stdlib + PostgreSQL + tests

**Objectif** : Construire une API REST complète sans framework, uniquement stdlib

### Architecture
```
net/http (Go 1.22+) → sqlx → PostgreSQL
        ↓
   slog (logging)
        ↓
   Graceful shutdown
```

### Modèle
```sql
CREATE TABLE products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    price       NUMERIC(10,2) NOT NULL,
    category    VARCHAR(100),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_name ON products(name);
```

### Endpoints
```
GET    /api/products              — List (pagination cursor-based)
GET    /api/products/{id}         — Get by ID
POST   /api/products              — Create
PUT    /api/products/{id}         — Update
DELETE /api/products/{id}         — Delete (soft)
GET    /api/products/search       — Search (query param q)

GET    /health                    — Health check
GET    /metrics                   — Prometheus metrics
```

### Consignes
1. Utiliser uniquement la stdlib + sqlx (pas de framework)
2. Go 1.22+ pour les route patterns (`"GET /api/products/{id}"`)
3. Go 1.21+ slog pour le logging structuré
4. sqlx pour les requêtes PostgreSQL
5. Tests avec httptest (pas de dépendance externe)
6. Graceful shutdown (signal.NotifyContext)
7. Pagination cursor-based (cursor + limit)
8. Middleware : logging, recovery, request ID, CORS

### Tests à écrire
```go
func TestListProducts(t *testing.T) {
    // Setup test DB
    // Insert test data
    // GET /api/products
    // Assert pagination
}

func TestCreateProduct_Validation(t *testing.T) {
    // POST /api/products with invalid data
    // Assert 400
}

func TestConcurrentUpdates_Race(t *testing.T) {
    // Run 10 goroutines updating same product
    // Assert no data race (go test -race)
}
```

### Démarrage
```bash
go mod init product-api
go get github.com/jmoiron/sqlx
go get github.com/lib/pq
go run ./cmd/server
```

---

## TP 2 : Distributed worker pool with channels

**Objectif** : Créer un système de traitement distribué avec worker pool

### Architecture
```
HTTP Server → Job Queue (chan) → Worker Pool (N goroutines)
                                    ↓
                              PostgreSQL (results)
                                    ↓
                              WebSocket (real-time)
```

### Structure
```
cmd/
  server/
    main.go
internal/
  worker/
    pool.go        — Worker pool implementation
    job.go         — Job definition
  api/
    handler.go     — HTTP handlers
    websocket.go   — Real-time updates
  store/
    postgres.go    — PostgreSQL storage
  config/
    config.go      — Configuration
```

### Worker Pool à implémenter
```go
package worker

type Pool struct {
    jobs    chan Job
    results chan Result
    quit    chan struct{}
    wg      sync.WaitGroup
}

type Job struct {
    ID      string
    Type    string
    Payload json.RawMessage
}

type Result struct {
    JobID    string
    Status   string // "completed", "failed"
    Output   interface{}
    Error    string
}

func NewPool(numWorkers int, buffer int) *Pool {
    return &Pool{
        jobs:    make(chan Job, buffer),
        results: make(chan Result, buffer),
        quit:    make(chan struct{}),
    }
}

func (p *Pool) Start(ctx context.Context) {
    for i := 0; i < cap(p.jobs); i++ {
        p.wg.Add(1)
        go p.worker(ctx, i)
    }
}

func (p *Pool) worker(ctx context.Context, id int) {
    defer p.wg.Done()
    for {
        select {
        case <-ctx.Done():
            return
        case <-p.quit:
            return
        case job := <-p.jobs:
            p.process(ctx, id, job)
        }
    }
}

func (p *Pool) Submit(job Job) {
    select {
    case p.jobs <- job:
        // Submitted
    default:
        // Queue full → reject
    }
}

func (p *Pool) Results() <-chan Result {
    return p.results
}

func (p *Pool) Stop() {
    close(p.quit)
    p.wg.Wait()
    close(p.results)
}
```

### Consignes supplémentaires
1. Implémenter le graceful shutdown (drain queue)
2. Ajouter un mecanisme de retry (max 3 tentatives)
3. Dead letter queue pour les jobs échoués
4. WebSocket pour notifier les clients des résultats
5. Prometheus metrics (jobs processed, errors, queue size)
6. Tests concurrents (go test -race)
7. Profiling pprof

### Livrables
- API REST stdlib (sans framework)
- Worker pool avec channels
- Tests (race detector, benchmarks)
- Prometheus metrics
- WebSocket real-time updates
