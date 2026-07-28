# DevOps Backend — Slides

---

## Slide 1 : Docker Multi-stage

```dockerfile
# Stage 1: Build
FROM node:22-alpine AS builder
RUN npm ci && npm run build

# Stage 2: Runtime
FROM node:22-alpine AS runner
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/index.js"]
```

**Image finale** : ~120MB (vs 1.2GB sans multi-stage)

---

## Slide 2 : Kubernetest

| Ressource | Rôle |
|-----------|------|
| Pod | Plus petite unité déployable |
| Service | Point d'entrée réseau stable |
| Ingress | Load balancer HTTP(S) |
| Deployment | Gestion des rollouts |
| ConfigMap | Configuration non-sensitive |
| Secret | Configuration sensible |

---

## Slide 3 : GitHub Actions CI/CD

```
Push → Lint → Test → Build → Deploy
  │       │       │       │       │
  │   ESLint  Unit +   Docker   K8s
  │           Integr.  Image
```

---

## Slide 4 : Terraform

```hcl
resource "aws_instance" "app" {
  ami           = "ami-0c55b159cbfafe1f0"
  instance_type = "t3.medium"

  tags = {
    Name = "AppServer"
  }
}
```

**IaC** : Infrastructure versionnée, reproductible, reviewable

---

## Slide 5 : Ansible

- **Push** (vs Pull de Puppet/Chef)
- Agentless (SSH)
- YAML playbooks
- Idempotent

---

## Slide 6 : Prometheus Stack

```
[App] ──scrape──▶ [Prometheus] ──▶ [Grafana]
                    │
                    └──▶ [Alertmanager] ──▶ [Slack/PagerDuty]
```

**Métriques** : CPU, memory, req/s, latency, error rate

---

## Slide 7 : ELK Stack

```
[App Logs] ──▶ [Filebeat] ──▶ [Logstash] ──▶ [Elasticsearch]
                                                  │
                                             [Kibana]
```

**Centralisation** : tous les logs au même endroit

---

## Slide 8 : Sentry

- Error tracking temps réel
- Source maps pour le stack trace
- Performance monitoring
- Releases tracking

---

## Slide 9 : 12-Factor App

1. Codebase
2. Dependencies
3. Config
4. Backing services
5. Build, release, run
6. Processes
7. Port binding
8. Concurrency
9. Disposability
10. Dev/prod parity
11. Logs
12. Admin processes

---

## Slide 10 : GitOps

```
Git repo (desired state)
    │
    ▼
ArgoCD / Flux
    │
    ▼
Kubernetes cluster (actual state)
    │
    ▼
Reconciliation
```
