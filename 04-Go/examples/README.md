# Exemples — Go

## 1. HTTP server complet (stdlib)

```go
package main

import (
    "context"
    "encoding/json"
    "errors"
    "log"
    "log/slog"
    "net/http"
    "os"
    "os/signal"
    "syscall"
    "time"
)

type User struct {
    ID        int       `json:"id"`
    Name      string    `json:"name" validate:"required,min=2"`
    Email     string    `json:"email" validate:"required,email"`
    CreatedAt time.Time `json:"created_at"`
}

type UserStore struct {
    users  map[int]User
    nextID int
    mu     sync.RWMutex
}

func NewUserStore() *UserStore {
    return &UserStore{users: make(map[int]User), nextID: 1}
}

func (s *UserStore) Create(u User) User {
    s.mu.Lock()
    defer s.mu.Unlock()
    u.ID = s.nextID
    s.nextID++
    u.CreatedAt = time.Now()
    s.users[u.ID] = u
    return u
}

func (s *UserStore) Get(id int) (User, error) {
    s.mu.RLock()
    defer s.mu.RUnlock()
    u, ok := s.users[id]
    if !ok {
        return User{}, &NotFoundError{Resource: "user", ID: id}
    }
    return u, nil
}

func (s *UserStore) List() []User {
    s.mu.RLock()
    defer s.mu.RUnlock()
    result := make([]User, 0, len(s.users))
    for _, u := range s.users {
        result = append(result, u)
    }
    return result
}

func (s *UserStore) Delete(id int) error {
    s.mu.Lock()
    defer s.mu.Unlock()
    if _, ok := s.users[id]; !ok {
        return &NotFoundError{Resource: "user", ID: id}
    }
    delete(s.users, id)
    return nil
}

type NotFoundError struct {
    Resource string
    ID       int
}

func (e *NotFoundError) Error() string {
    return fmt.Sprintf("%s with id %d not found", e.Resource, e.ID)
}

type Server struct {
    store *UserStore
    mux   *http.ServeMux
}

func NewServer(store *UserStore) *Server {
    s := &Server{store: store, mux: http.NewServeMux()}
    s.routes()
    return s
}

func (s *Server) routes() {
    s.mux.HandleFunc("GET /health", s.handleHealth)
    s.mux.HandleFunc("GET /users", s.handleListUsers)
    s.mux.HandleFunc("POST /users", s.handleCreateUser)
    s.mux.HandleFunc("GET /users/{id}", s.handleGetUser)
    s.mux.HandleFunc("DELETE /users/{id}", s.handleDeleteUser)
}

func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
    s.mux.ServeHTTP(w, r)
}

func (s *Server) handleHealth(w http.ResponseWriter, r *http.Request) {
    writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (s *Server) handleListUsers(w http.ResponseWriter, r *http.Request) {
    users := s.store.List()
    writeJSON(w, http.StatusOK, users)
}

func (s *Server) handleCreateUser(w http.ResponseWriter, r *http.Request) {
    var user User
    if err := json.NewDecoder(r.Body).Decode(&user); err != nil {
        writeError(w, http.StatusBadRequest, "Invalid JSON")
        return
    }
    if user.Name == "" || user.Email == "" {
        writeError(w, http.StatusBadRequest, "Name and email are required")
        return
    }
    created := s.store.Create(user)
    writeJSON(w, http.StatusCreated, created)
}

func (s *Server) handleGetUser(w http.ResponseWriter, r *http.Request) {
    id, err := strconv.Atoi(r.PathValue("id"))
    if err != nil {
        writeError(w, http.StatusBadRequest, "Invalid ID")
        return
    }
    user, err := s.store.Get(id)
    if err != nil {
        var nf *NotFoundError
        if errors.As(err, &nf) {
            writeError(w, http.StatusNotFound, err.Error())
            return
        }
        writeError(w, http.StatusInternalServerError, "Internal error")
        return
    }
    writeJSON(w, http.StatusOK, user)
}

func (s *Server) handleDeleteUser(w http.ResponseWriter, r *http.Request) {
    id, err := strconv.Atoi(r.PathValue("id"))
    if err != nil {
        writeError(w, http.StatusBadRequest, "Invalid ID")
        return
    }
    if err := s.store.Delete(id); err != nil {
        writeError(w, http.StatusNotFound, err.Error())
        return
    }
    w.WriteHeader(http.StatusNoContent)
}

// Middleware
func loggingMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        start := time.Now()
        next.ServeHTTP(w, r)
        slog.Info("request",
            "method", r.Method,
            "path", r.URL.Path,
            "duration", time.Since(start),
        )
    })
}

func recoveryMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        defer func() {
            if err := recover(); err != nil {
                slog.Error("panic recovered", "error", err)
                http.Error(w, "Internal Server Error", http.StatusInternalServerError)
            }
        }()
        next.ServeHTTP(w, r)
    })
}

func main() {
    store := NewUserStore()
    server := NewServer(store)

    // Middleware chain
    handler := recoveryMiddleware(loggingMiddleware(server))

    httpServer := &http.Server{
        Addr:         ":8080",
        Handler:      handler,
        ReadTimeout:  5 * time.Second,
        WriteTimeout: 10 * time.Second,
        IdleTimeout:  30 * time.Second,
    }

    // Graceful shutdown
    ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
    defer stop()

    go func() {
        slog.Info("server starting", "addr", httpServer.Addr)
        if err := httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
            slog.Error("server error", "error", err)
            os.Exit(1)
        }
    }()

    <-ctx.Done()
    slog.Info("shutting down...")

    shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()

    if err := httpServer.Shutdown(shutdownCtx); err != nil {
        slog.Error("shutdown error", "error", err)
        os.Exit(1)
    }
    slog.Info("server stopped")
}

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(status)
    json.NewEncoder(w).Encode(data)
}

func writeError(w http.ResponseWriter, status int, message string) {
    writeJSON(w, status, map[string]string{"error": message})
}
```

## 2. Worker pool pattern

```go
package main

type WorkerPool struct {
    tasks    chan Task
    results  chan Result
    numWorkers int
    wg       sync.WaitGroup
}

type Task struct {
    ID   int
    Data interface{}
}

type Result struct {
    TaskID int
    Output interface{}
    Err    error
}

func NewWorkerPool(numWorkers int, buffer int) *WorkerPool {
    return &WorkerPool{
        tasks:       make(chan Task, buffer),
        results:     make(chan Result, buffer),
        numWorkers:  numWorkers,
    }
}

func (wp *WorkerPool) Start(ctx context.Context) {
    for i := 0; i < wp.numWorkers; i++ {
        wp.wg.Add(1)
        go wp.worker(ctx, i)
    }
}

func (wp *WorkerPool) worker(ctx context.Context, id int) {
    defer wp.wg.Done()
    for {
        select {
        case <-ctx.Done():
            return
        case task, ok := <-wp.tasks:
            if !ok {
                return
            }
            result := wp.process(task)
            wp.results <- result
        }
    }
}

func (wp *WorkerPool) process(task Task) Result {
    // Simuler le traitement
    time.Sleep(100 * time.Millisecond)
    return Result{
        TaskID: task.ID,
        Output: fmt.Sprintf("processed task %d by worker", task.ID),
    }
}

func (wp *WorkerPool) Submit(task Task) {
    wp.tasks <- task
}

func (wp *WorkerPool) Results() <-chan Result {
    return wp.results
}

func (wp *WorkerPool) Wait() {
    close(wp.tasks)
    wp.wg.Wait()
    close(wp.results)
}
```

## 3. Pipeline pattern

```go
package main

type Pipeline struct {
    stages []Stage
}

type Stage func(<-chan interface{}) <-chan interface{}

func (p *Pipeline) Add(stage Stage) {
    p.stages = append(p.stages, stage)
}

func (p *Pipeline) Run(source <-chan interface{}) <-chan interface{} {
    var out <-chan interface{} = source
    for _, stage := range p.stages {
        out = stage(out)
    }
    return out
}

// Exemple : générateur → filtre → transform → collect
func generate(nums ...int) <-chan interface{} {
    out := make(chan interface{})
    go func() {
        defer close(out)
        for _, n := range nums {
            out <- n
        }
    }()
    return out
}

func filterEven(in <-chan interface{}) <-chan interface{} {
    out := make(chan interface{})
    go func() {
        defer close(out)
        for v := range in {
            if n, ok := v.(int); ok && n%2 == 0 {
                out <- n
            }
        }
    }()
    return out
}

func multiply(factor int) Stage {
    return func(in <-chan interface{}) <-chan interface{} {
        out := make(chan interface{})
        go func() {
            defer close(out)
            for v := range in {
                if n, ok := v.(int); ok {
                    out <- n * factor
                }
            }
        }()
        return out
    }
}

func main() {
    p := &Pipeline{}
    p.Add(filterEven)
    p.Add(multiply(10))

    results := p.Run(generate(1, 2, 3, 4, 5, 6))
    for r := range results {
        fmt.Println(r) // 20, 40, 60
    }
}
```

## 4. Benchmark et test

```go
// main_test.go
package main

import (
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "testing"
)

func TestCreateUser(t *testing.T) {
    store := NewUserStore()
    server := NewServer(store)

    body := `{"name":"Alice","email":"alice@test.com"}`
    req := httptest.NewRequest("POST", "/users", strings.NewReader(body))
    req.Header.Set("Content-Type", "application/json")
    rec := httptest.NewRecorder()

    server.ServeHTTP(rec, req)

    if rec.Code != http.StatusCreated {
        t.Fatalf("expected 201, got %d", rec.Code)
    }

    var user User
    if err := json.NewDecoder(rec.Body).Decode(&user); err != nil {
        t.Fatal(err)
    }
    if user.Name != "Alice" {
        t.Errorf("expected Alice, got %s", user.Name)
    }
    if user.ID == 0 {
        t.Error("expected non-zero ID")
    }
}

func BenchmarkCreateUser(b *testing.B) {
    store := NewUserStore()
    server := NewServer(store)

    body := `{"name":"Alice","email":"alice@test.com"}`
    for i := 0; i < b.N; i++ {
        req := httptest.NewRequest("POST", "/users", strings.NewReader(body))
        req.Header.Set("Content-Type", "application/json")
        rec := httptest.NewRecorder()
        server.ServeHTTP(rec, req)
    }
}
```

## 5. Graceful shutdown with signal

```go
func main() {
    ctx, stop := signal.NotifyContext(context.Background(),
        syscall.SIGINT, syscall.SIGTERM, syscall.SIGHUP,
    )
    defer stop()

    // Start server
    server := &http.Server{Addr: ":8080", Handler: router()}

    go func() {
        if err := server.ListenAndServe(); err != http.ErrServerClosed {
            log.Fatal(err)
        }
    }()

    <-ctx.Done()
    log.Println("shutting down...")

    shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
    defer cancel()

    if err := server.Shutdown(shutdownCtx); err != nil {
        log.Fatal("shutdown error:", err)
    }
    log.Println("server stopped")
}
```
