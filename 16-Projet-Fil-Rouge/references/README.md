# Références — Projet Fil Rouge

## Architecture & Design
- [Microservices.io](https://microservices.io/) — Patterns par Chris Richardson
- [12 Factor App](https://12factor.net/) — Bonnes pratiques SaaS
- [Nx Documentation](https://nx.dev/) — Monorepo
- [Prisma](https://www.prisma.io/) — ORM TypeScript
- [Express.js](https://expressjs.com/) — API Gateway
- [Fastify](https://fastify.dev/) — Services internes

## Infrastructure & DevOps
- [Docker](https://docs.docker.com/)
- [Kubernetes](https://kubernetes.io/docs/)
- [Kind](https://kind.sigs.k8s.io/) — K8s local
- [Terraform](https://developer.hashicorp.com/terraform/docs)
- [GitHub Actions](https://docs.github.com/en/actions)

## Monitoring & Observabilité
- [OpenTelemetry](https://opentelemetry.io/)
- [Prometheus](https://prometheus.io/)
- [Grafana](https://grafana.com/)
- [Jaeger](https://www.jaegertracing.io/)
- [ELK Stack](https://www.elastic.co/what-is/elk-stack)
- [Sentry](https://sentry.io/)

## Outils de test
- [k6](https://k6.io/) — Load testing
- [Playwright](https://playwright.dev/) — E2E testing
- [Pact](https://docs.pact.io/) — Contract testing

## Bibliothèques par service

### Gateway & Services Node.js
- `express`, `http-proxy-middleware` — Gateway
- `fastify` — Services
- `jsonwebtoken` — JWT
- `opossum`, `cockatiel` — Resilience
- `pino` — Logging
- `kafkajs` — Kafka client
- `ioredis` — Redis client
- `@prisma/client` — ORM
- `zod` — Validation
- `helmet` — Security headers

### Payment Service (Python)
- `fastapi` — Framework
- `stripe` — Stripe API
- `sqlalchemy` — ORM
- `pydantic` — Validation
- `structlog` — Logging

### Notification Service (Go)
- `gin` — HTTP framework
- `segmentio/kafka-go` — Kafka
- `sendgrid` — Email sending

## Livres recommandés
- "Building Microservices" — Sam Newman
- "Designing Data-Intensive Applications" — Martin Kleppmann
- "Kubernetes in Action" — Marko Luksa
- "Site Reliability Engineering" — Google SRE team
- "Clean Architecture" — Robert C. Martin

## Structure du projet (rappels)

```
ebp/
├── apps/
│   ├── gateway/              # API Gateway (Express, 8080)
│   ├── auth-service/         # Auth (Fastify, 3001)
│   ├── user-service/         # Users CRUD (Fastify, 3002)
│   ├── order-service/        # Orders (Fastify, 3003)
│   ├── payment-service/      # Payments (FastAPI, 3004)
│   └── notification-service/ # Notifications (Gin, 3005)
├── libs/
│   ├── shared/               # Types, errors, middleware
│   ├── database/             # Prisma schemas partagés
│   └── messaging/            # Kafka/RabbitMQ clients
├── infra/
│   ├── terraform/            # AWS infrastructure
│   ├── k8s/                  # Kubernetes manifests
│   └── monitoring/           # Prometheus/Grafana config
├── tools/
│   ├── scripts/              # Dev/CI scripts
│   └── load-tests/           # k6 scripts
├── docs/
│   ├── api/                  # OpenAPI specs
│   ├── architecture/         # Diagrams (Mermaid)
│   └── adr/                  # Architecture Decision Records
├── docker-compose.yml
├── Makefile
├── nx.json
└── package.json
```
