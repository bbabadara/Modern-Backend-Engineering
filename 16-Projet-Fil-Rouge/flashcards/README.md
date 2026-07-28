# Flashcards — Projet Fil Rouge

## 1. Architecture — Question
Combien de microservices composent l'EBP et quels sont-ils ?
<details><summary>Réponse</summary>6 : Gateway, Auth, User, Order, Payment, Notification</details>

## 2. Monorepo — Question
Quel outil de monorepo est utilisé et pourquoi ?
<details><summary>Réponse</summary>Nx — build caching, dépendances, génération de code, lint/test/build unifiés</details>

## 3. API Gateway — Question
Quelles sont les 5 responsabilités de l'API Gateway ?
<details><summary>Réponse</summary>Routing, Auth, Rate limiting, Circuit Breaker, Health aggregator</details>

## 4. Auth Flow — Question
Quels sont les 2 types de tokens JWT utilisés ?
<details><summary>Réponse</summary>Access token (15 min) + Refresh token (7 jours avec rotation)</details>

## 5. Saga Pattern — Question
Quelles sont les 4 étapes du Saga de création de commande ?
<details><summary>Réponse</summary>Validate stock → Process payment → Reserve inventory → Confirm order</details>

## 6. Notification Service — Question
Quel langage est utilisé pour le Notification Service ?
<details><summary>Réponse</summary>Go (Gin framework) avec Kafka consumer</details>

## 7. Payment Service — Question
Quelle API externe est utilisée pour les paiements ?
<details><summary>Réponse</summary>Stripe API (via Python FastAPI)</details>

## 8. Monitoring — Question
Quels sont les 4 outils de monitoring utilisés ?
<details><summary>Réponse</summary>Prometheus + Grafana (métriques), Jaeger (tracing), ELK (logs), Sentry (errors)</details>

## 9. Message Broker — Question
Quel message broker est utilisé et pour quoi ?
<details><summary>Réponse</summary>Kafka — événements métier (notifications, saga, analytics)</details>

## 10. K8s — Question
Quel type de probe K8s est utilisé pour le health check ?
<details><summary>Réponse</summary>livenessProbe + readinessProbe (HTTP GET /health)</details>

## 11. CI/CD — Question
Quelles sont les étapes du pipeline CI/CD ?
<details><summary>Réponse</summary>Lint → Test → Build → Docker → Deploy (avec conditions par branche)</details>

## 12. Documentation — Question
Quels sont les 5 types de documentation du projet ?
<details><summary>Réponse</summary>OpenAPI, ADR, README, Diagrams, Runbooks</details>

## 13. Base de données — Question
Quelles bases de données sont utilisées dans le projet ?
<details><summary>Réponse</summary>PostgreSQL (données), Redis (cache/sessions)</details>

## 14. Sécurité — Question
Comment les secrets sont-ils gérés dans K8s ?
<details><summary>Réponse</summary>Kubernetes Secrets (base64) + External Secrets Operator pour AWS Secrets Manager</details>

## 15. RBAC — Question
Quels rôles sont définis dans l'Auth Service ?
<details><summary>Réponse</summary>admin, manager, user (avec permissions granulaires)</details>

## 16. Rate Limiting — Question
Quels sont les 2 niveaux de rate limiting ?
<details><summary>Réponse</summary>Par IP (100 req/min) et par utilisateur authentifié (1000 req/min)</details>

## 17. Docker — Question
Quel type d'image Docker est utilisée ?
<details><summary>Réponse</summary>Multi-stage (builder → runner) avec image alpine</details>

## 18. Terraform — Question
Quels resources AWS sont provisionnées par Terraform ?
<details><summary>Réponse</summary>VPC, ECS, RDS, ElastiCache, ALB, Route53, ACM, CloudWatch</details>

## 19. Correlation ID — Question
Comment est tracée une requête à travers les services ?
<details><summary>Réponse</summary>x-correlation-id header (UUID généré par la Gateway, propagé à tous les services)</details>

## 20. Health — Question
Quel endpoint agrège la santé de tous les services ?
<details><summary>Réponse</summary>GET /health sur l'API Gateway (vérifie chaque service interne)</details>
