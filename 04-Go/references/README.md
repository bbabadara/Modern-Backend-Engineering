# Références — Go

## Documentation officielle
- [Go Documentation](https://go.dev/doc/) — Langage, stdlib, guides
- [Effective Go](https://go.dev/doc/effective_go) — Idiomes Go
- [Go Blog](https://go.dev/blog/) — Articles officiels
- [Go by Example](https://gobyexample.com/) — Exemples interactifs
- [Go 1.22 Release Notes](https://go.dev/doc/go1.22) — Routing enhancements

## Livres
- **The Go Programming Language** — Donovan & Kernighan (2015, Addison-Wesley)
- **Concurrency in Go** — Katherine Cox-Buday (2017, O'Reilly)
- **Go in Action** — William Kennedy (2015, Manning)
- **100 Go Mistakes** — Teiva Harsanyi (2022, Manning)
- **Distributed Services with Go** — Travis Jeffery (2021, Pragmatic)
- **Learning Go** — Jon Bodner (2024, 2e ed, O'Reilly)

## Outils
- **gopls** : Language server (VS Code, Neovim)
- **delve** : Debugger (`dlv debug`)
- **staticcheck** : Linter avancé
- **golangci-lint** : Meta-linter (multiple linters)
- **sqlx** : Extensions SQL (scan, named params)
- **pgx** : Driver PostgreSQL performant (préféré à lib/pq)
- **chi** : Router léger (si besoin de plus que stdlib)
- **testcontainers-go** : Integration tests
- **wire** : Dependency injection (codegen)

## Performance
- [pprof user guide](https://go.dev/blog/pprof)
- [Profiling Go Programs](https://go.dev/blog/profiling-go-programs)
- [GODEBUG and GC](https://go.dev/doc/godebug)
- [Go Memory Ballast](https://blog.twitch.tv/go-memory-ballast)
- [Go Scheduler](https://morsmachine.dk/go-scheduler)

## Tools recommandés
```bash
# Installation
go install golang.org/x/tools/cmd/goimports@latest
go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest
go install github.com/go-delve/delve/cmd/dlv@latest

# VS Code extensions : Go (gopls), Go Test Explorer

# Commandes utiles
go doc fmt.Println
go vet ./...
go fix ./...
```

## Configuration Makefile
```makefile
.PHONY: build test lint bench

build:
	CGO_ENABLED=0 go build -ldflags="-s -w" -o bin/app ./cmd/server

test:
	go test -race -cover -v ./...

lint:
	golangci-lint run ./...

bench:
	go test -bench=. -benchmem -cpuprofile=cpu.prof -memprofile=mem.prof ./...

cover:
	go test -coverprofile=cover.out ./...
	go tool cover -html=cover.out

fmt:
	go fmt ./...
	goimports -w .
```
