# Go — Slides

## Slide 1 — Go Runtime
```
Goroutine = green thread (2KB stack)
  ↓
M:N Scheduler : M goroutines → N OS threads
  ↓
Work stealing, coopération (points de préemption)
```

## Slide 2 — GMP Model
```
G (Goroutine) → M (Machine/Thread) → P (Processor)
                              ↓
                     GOMAXPROCS (nb cœurs)
```

## Slide 3 — Channels
```
Unbuffered : ch := make(chan int)
  send → bloque si pas de receive
  receive → bloque si pas de send

Buffered : ch := make(chan int, 10)
  send → bloque seulement si plein
  receive → bloque seulement si vide
```

## Slide 4 — Select
```go
select {
case <-ch1:
case <-ch2:
case <-time.After(1s):
    // Timeout
default:
    // Non-bloquant
}
```
**Règle** : si plusieurs cas prêts, un est choisi aléatoirement.

## Slide 5 — net/http (Go 1.22+)
```go
mux := http.NewServeMux()
mux.HandleFunc("GET /users/{id}", handler)
mux.HandleFunc("POST /users", createHandler)
```
Path values : `r.PathValue("id")`

## Slide 6 — Middleware Pattern
```
Request → Logger → Auth → RateLimit → Handler
              ←         ←         ←
```
```go
func Chain(h http.Handler, m ...Middleware) http.Handler
```

## Slide 7 — Performance
```
go tool pprof -http=:8080 cpu.prof
go test -bench=. -benchmem

Optimisations:
  1. sync.Pool (réutiliser allocations)
  2. strings.Builder
  3. Pre-alloc slices
  4. Éviter interfaces hot path
  5. GOGC / GOMEMLIMIT tuning
```

## Slide 8 — Compilation
```bash
# Cross-compilation facile
GOOS=linux GOARCH=amd64 go build

# Binary statique
CGO_ENABLED=0 go build

# Réduire taille
go build -ldflags="-s -w"
upx app  # -70% size
```

## Slide 9 — Interfaces
```
"Small interfaces" (1-3 méthodes)
io.Reader  → Read(p []byte) (int, error)
io.Writer  → Write(p []byte) (int, error)

"Accept interfaces, return structs"
Composition > héritage
```

## Slide 10 — Error handling
```go
errors.Is(err, ErrNotFound)  // Sentinel
errors.As(err, &nfErr)       // Type
fmt.Errorf("context: %w", err)  // Wrap
errors.Join()                // Multi-error (1.20+)
```

## Slide 11 — Functional Options
```go
type Option func(*Server)

func WithPort(p int) Option { ... }
func NewServer(opts ...Option) *Server

// Usage
s := NewServer(WithPort(3000), WithTimeout(5s))
```

## Slide 12 — Concurrency Patterns
```
Fan-out : 1 channel → N goroutines (workers)
Fan-in  : N channels → 1 goroutine (merge)
Pipeline: chan → filter → transform → output
```

## Slide 13 — Context
```go
ctx := context.Background()
ctx = context.WithValue(ctx, "key", "val")
ctx, cancel := context.WithTimeout(ctx, 5s)
defer cancel()
// ctx.Done() → channel fermé si timeout/annulation
```

## Slide 14 — Profiling Tools
```
pprof     : CPU, heap, goroutine, mutex, block
trace     : Exécution complète (scheduler, GC, syscalls)
fgtrace   : Frame graph tracing
```

## Slide 15 — Testing
```go
go test -v ./...
go test -cover -coverprofile=cover.out
go test -bench=. -benchmem

// Fuzzing
go test -fuzz=. -fuzztime=30s

// Race detector
go test -race ./...
```

## Slide 16 — Production Checklist
- [ ] GOMAXPROCS (respecter limits k8s)
- [ ] Graceful shutdown (signal.NotifyContext)
- [ ] Health check endpoint
- [ ] Metrics (Prometheus)
- [ ] Structured logging (slog)
- [ ] Profiling endpoints (net/http/pprof)
- [ ] Error wrapping
- [ ] Context propagation
- [ ] Race detector en CI
- [ ] Binary size optimisé
