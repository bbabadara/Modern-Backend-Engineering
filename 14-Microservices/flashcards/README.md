# Flashcards — Microservices

## 1. API Gateway — Question
Quelles sont les 5 fonctions principales d'un API Gateway ?
<details><summary>Réponse</summary>Routing, Authentication, Rate limiting, Aggregation, Caching</details>

## 2. Circuit Breaker — Question
Quels sont les 3 états d'un Circuit Breaker ?
<details><summary>Réponse</summary>Closed (normal) → Open (défaillant) → Half-Open (test)</details>

## 3. Bulkhead — Question
À quoi sert le pattern Bulkhead ?
<details><summary>Réponse</summary>Isoler les ressources (connexions/threads) pour éviter qu'un service lent n'épuise tout le pool</details>

## 4. gRPC — Question
Quels sont les 4 types de communication gRPC ?
<details><summary>Réponse</summary>Unary, Server streaming, Client streaming, Bidirectional streaming</details>

## 5. Protobuf — Question
Quel format de sérialisation utilise gRPC ?
<details><summary>Réponse</summary>Protocol Buffers (protobuf) — binaire, typé, performant</details>

## 6. Distributed Tracing — Question
Quel standard W3C est utilisé pour propager le contexte de tracing ?
<details><summary>Réponse</summary>traceparent header (format: version-traceId-spanId-traceFlags)</details>

## 7. Saga — Question
Quelles sont les 2 approches du Saga Pattern ?
<details><summary>Réponse</summary>Choreography (events) et Orchestration (orchestrateur central)</details>

## 8. Service Discovery — Question
Citez 4 mécanismes de service discovery.
<details><summary>Réponse</summary>DNS, Client-side (Consul/Eureka), Server-side (K8s), Service Mesh (Istio)</details>

## 9. Blue/Green — Question
Quel est l'avantage du déploiement Blue/Green ?
<details><summary>Réponse</summary>Bascule instantanée et rollback immédiat (2 environnements identiques)</details>

## 10. Canary — Question
Comment fonctionne un déploiement Canary ?
<details><summary>Réponse</summary>% progressif du trafic vers la nouvelle version, monitoring avant 100%</details>

## 11. Bounded Context — Question
Qu'est-ce qu'un Bounded Context en DDD ?
<details><summary>Réponse</summary>Un périmètre métier délimité avec son propre langage (ubiquitous language) et modèle</details>

## 12. Database per Service — Question
Pourquoi chaque microservice doit avoir sa propre BDD ?
<details><summary>Réponse</summary>Éviter le couplage fort, permettre l'indépendance technologique et de déploiement</details>

## 13. Distributed Monolith — Question
Qu'est-ce qu'un "Distributed Monolith" ?
<details><summary>Réponse</summary>Des microservices fortement couplés qui communiquent de façon synchrone, perdant les avantages de l'architecture</details>

## 14. Exponential Backoff — Question
Qu'est-ce que l'exponential backoff ?
<details><summary>Réponse</summary>Stratégie de retry où l'attente double à chaque tentative (ex: 100ms, 200ms, 400ms, 800ms)</details>

## 15. OpenTelemetry — Question
Quels sont les 3 signaux d'OpenTelemetry ?
<details><summary>Réponse</summary>Traces, Metrics, Logs</details>

## 16. Fallback — Question
À quoi sert un fallback dans un Circuit Breaker ?
<details><summary>Réponse</summary>Retourner une réponse de dégradation quand le circuit est ouvert (ex: cache, file d'attente)</details>

## 17. Sidecar — Question
Qu'est-ce qu'un sidecar dans un Service Mesh ?
<details><summary>Réponse</summary>Proxy déployé à côté de chaque service (ex: Envoy dans Istio) pour gérer le trafic réseau</details>

## 18. Retry — Question
Combien de tentatives de retry sont recommandées ?
<details><summary>Réponse</summary>2-3 tentatives maximum avec backoff exponentiel (au-delà, mieux vaut échouer rapidement)</details>

## 19. Event Storming — Question
À quoi sert l'Event Storming ?
<details><summary>Réponse</summary>Atelier collaboratif pour modéliser les processus métier et identifier les bounded contexts</details>

## 20. Shadow Deployment — Question
Qu'est-ce qu'un déploiement Shadow ?
<details><summary>Réponse</summary>La nouvelle version reçoit une copie du trafic en parallèle sans impacter les utilisateurs</details>
