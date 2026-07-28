# Microservices — Slides

---

## Slide 1 : Principes

- Déploiement indépendant
- Scalabilité individuelle
- Stack hétérogène
- Équipes autonomes
- Isolation des pannes

---

## Slide 2 : API Gateway

```
Client → API Gateway → Service A
                     → Service B
                     → Service C
```

**Rôles** : Routing, Auth, Rate limiting, Aggregation, Caching

---

## Slide 3 : Circuit Breaker

```
Closed → Open → Half-Open → Closed
```

Paramètres : timeout, errorThreshold, resetTimeout, volumeThreshold

**Fallback** : réponse par défaut en cas d'ouverture

---

## Slide 4 : Bulkhead & Retry

**Bulkhead** : limiter les ressources par service

**Retry** : exponential backoff + jitter

Combinaison : `CircuitBreaker + Bulkhead + Retry`

---

## Slide 5 : Service Discovery

| Type | Description |
|------|-------------|
| DNS | Round-robin |
| Client-side | Eureka, Consul |
| Server-side | K8s Service |
| Service Mesh | Istio, Linkerd |

---

## Slide 6 : Communication

| REST | gRPC | Events |
|------|------|--------|
| Sync | Sync/Stream | Async |
| JSON | Protobuf | JSON/Avro |
| HTTP/1.1 | HTTP/2 | Kafka/RabbitMQ |

---

## Slide 7 : Distributed Tracing

```
Requête → [Gateway] → [User] → [Order] → [Payment]
            traceId: abc123
```

**OpenTelemetry** → Jaeger / Zipkin

**W3C Trace Context** : `traceparent` header

---

## Slide 8 : Saga Pattern

**Choreography** : events entre services

**Orchestration** : orchestrateur central

Avec compensation en cas d'échec

---

## Slide 9 : Déploiement

| Stratégie | Description |
|-----------|-------------|
| Blue/Green | 2 env, bascule DNS |
| Canary | % trafic progressif |
| Rolling | 1 par 1 |

---

## Slide 10 : Anti-patterns

❌ Distributed monolith
❌ Chatty services
❌ Shared database
❌ No monitoring
❌ God service
