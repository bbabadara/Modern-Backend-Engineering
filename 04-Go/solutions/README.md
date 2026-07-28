# Solutions — Go

## Solution TP 1 — API REST stdlib

### Structure finale
```
product-api/
  cmd/
    server/
      main.go           — Entrypoint, graceful shutdown
  internal/
    api/
      server.go         — Serveur HTTP, routes
      middleware.go     — Logging, recovery, CORS, request ID
      handlers.go       — Handlers
      errors.go         — Error types
    store/
      postgres.go       — sqlx implementation
      models.go         — Product model
    config/
      config.go         — Configuration
  migrations/
    001_create_products.sql
  tests/
    api_test.go         — Integration tests
```

### Points clés
```go
// Pagination cursor-based
func (s *Server) handleListProducts(w http.ResponseWriter, r *http.Request) {
    cursor := r.URL.Query().Get("cursor") // "product_id:created_at"
    limit := 20
    if l := r.URL.Query().Get("limit"); l != "" {
        if parsed, err := strconv.Atoi(l); err == nil && parsed > 0 && parsed <= 100 {
            limit = parsed
        }
    }

    products, nextCursor, err := s.store.ListProducts(r.Context(), cursor, limit)
    if err != nil {
        writeError(w, http.StatusInternalServerError, "Database error")
        return
    }

    writeJSON(w, http.StatusOK, map[string]interface{}{
        "data": products,
        "pagination": map[string]interface{}{
            "cursor": nextCursor,
            "has_more": nextCursor != "",
        },
    })
}

// SQL cursor-based pagination
func (s *PostgresStore) ListProducts(ctx context.Context, cursor string, limit int) ([]Product, string, error) {
    query := `
        SELECT id, name, description, price, category, created_at, updated_at
        FROM products
        WHERE ($1 = '' OR (created_at, id) > (
            SELECT created_at, id FROM products WHERE id = $1::bigint
        ))
        ORDER BY created_at ASC, id ASC
        LIMIT $2
    `
    // ...
}
```

### Tests
```go
func TestAPI(t *testing.T) {
    store := NewTestStore(t)
    server := NewServer(store)
    ts := httptest.NewServer(server)
    defer ts.Close()

    t.Run("create product", func(t *testing.T) {
        body := `{"name":"Laptop","price":999.99,"category":"electronics"}`
        resp, err := http.Post(ts.URL+"/api/products", "application/json", strings.NewReader(body))
        assert.NoError(t, err)
        assert.Equal(t, 201, resp.StatusCode)
    })

    t.Run("list products paginated", func(t *testing.T) {
        resp, err := http.Get(ts.URL + "/api/products?limit=10")
        assert.NoError(t, err)
        assert.Equal(t, 200, resp.StatusCode)
    })

    t.Run("race condition test", func(t *testing.T) {
        var wg sync.WaitGroup
        for i := 0; i < 10; i++ {
            wg.Add(1)
            go func(i int) {
                defer wg.Done()
                body := fmt.Sprintf(`{"name":"Product %d","price":10.99}`, i)
                http.Post(ts.URL+"/api/products", "application/json", strings.NewReader(body))
            }(i)
        }
        wg.Wait()
    })
}
```

---

## Solution TP 2 — Worker Pool

### Points clés
1. **Channel buffer** = taille max de la queue
2. **select** pour non-blocking submit
3. **context** pour cancellation globale
4. **Weighted Round Robin** pour distribuer les jobs
5. **sync.WaitGroup** pour attendre la fin des workers
6. **Retry avec backoff** : 0.1s, 0.2s, 0.4s (max 3)

### Résultats attendus
```
Workers: 5
Queue: 1000
Submit rate: 1000 jobs/s
Process rate: ~800 jobs/s (avec I/O simulé)
Retry rate: ~10%
DLQ rate: ~1%
```

### Commandes
```bash
# Tests avec race detector
go test -race -v ./...

# Benchmarks
go test -bench=. -benchmem ./...

# Profiling
go tool pprof -http=:8080 http://localhost:8080/debug/pprof/profile?seconds=30

# Build
CGO_ENABLED=0 go build -ldflags="-s -w" -o workerpool ./cmd/server
```
