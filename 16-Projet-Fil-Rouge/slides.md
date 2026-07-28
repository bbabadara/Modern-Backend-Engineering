# Projet Fil Rouge — Slides

---

## Slide 1 : Architecture Globale

```
[CDN] → [API Gateway] → Auth Service
                       → User Service
                       → Order Service
                       → Payment Service
                       → Notification Service
```

---

## Slide 2 : Stack Technique

| Service | Langage |
|---------|---------|
| Gateway | Node.js |
| Auth | Node.js |
| User | Node.js |
| Order | Node.js |
| Payment | Python (FastAPI) |
| Notification | Go |

---

## Slide 3 : Monorepo Nx

```
ebp/
├── apps/         # 6 microservices
├── libs/         # Shared libs
├── infra/        # Terraform + K8s
└── tools/        # Scripts
```

---

## Slide 4 : Auth Flow

```
Login → JWT Access (15min) + Refresh (7d)
             ↓
   API Gateway vérifie le token
             ↓
   Microservices reçoivent x-user-id
```

---

## Slide 5 : Saga Pattern

```
Order → Payment → Inventory → Notification
                ↕
              Compensations (rollback)
```

---

## Slide 6 : Infrastructure K8s

```
[Ingress] → [Services] → [Pods]
              |
         [ConfigMaps]
         [Secrets]
```

---

## Slide 7 : CI/CD

```
push → lint → test → build → docker → deploy
          ↗ ↖
       quality  artifacts
```

---

## Slide 8 : Monitoring

- Prometheus + Grafana (métriques)
- Jaeger (distributed tracing)
- ELK (logs)
- Sentry (errors)

---

## Slide 9 : Sécurité

- JWT + OAuth2
- RBAC
- Rate limiting
- TLS everywhere
- Secrets dans K8s

---

## Slide 10 : Documentation

- OpenAPI (API docs)
- ADR (decisions)
- README par service
- Architecture diagrams
- Runbooks
