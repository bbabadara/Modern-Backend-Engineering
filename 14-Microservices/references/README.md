# Références — Microservices

## Documentation Officielle
- [Microsoft Microservices Architecture](https://learn.microsoft.com/en-us/azure/architecture/microservices/)
- [gRPC Documentation](https://grpc.io/docs/)
- [OpenTelemetry](https://opentelemetry.io/docs/)
- [Jaeger Tracing](https://www.jaegertracing.io/docs/)
- [Consul Service Discovery](https://www.consul.io/docs)

## Bibliothèques par langage

### Node.js
- `opossum` — Circuit Breaker
- `cockatiel` — Resilience (Circuit Breaker, Retry, Bulkhead, Timeout)
- `http-proxy-middleware` — API Gateway
- `@grpc/grpc-js` — gRPC
- `@opentelemetry/*` — Distributed tracing
- `consul` — Service Discovery

### Python
- `pybreaker` — Circuit Breaker
- `tenacity` — Retry
- `grpcio` — gRPC
- `opentelemetry-sdk` — Tracing
- `python-consul2` — Service Discovery

### Go
- `gobreaker` — Circuit Breaker
- `cenkalti/backoff` — Retry
- `google.golang.org/grpc` — gRPC
- `hashicorp/consul/api` — Service Discovery

## Livres
- "Building Microservices" — Sam Newman
- "Microservices Patterns" — Chris Richardson
- "Domain-Driven Design" — Eric Evans
- "Implementing Domain-Driven Design" — Vaughn Vernon
- "Designing Data-Intensive Applications" — Martin Kleppmann

## Patterns (référence)
- [Microservices.io](https://microservices.io/patterns/) — Chris Richardson
- [Microsoft Cloud Design Patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)
- [Kubernetes Patterns](https://k8spatterns.io/)

## Bonnes Pratiques
- Database per Service
- API Gateway pour tous les clients
- Communication asynchrone par défaut
- Health checks obligatoires
- Distributed tracing partout
- Déploiement Blue/Green ou Canary
- Monitoring (RED metrics : Rate, Errors, Duration)
