# TP — Cloud Déploiement

## TP 1 : Déploiement complet d'une stack sur AWS ECS

**Objectif** : Déployer une application backend complète sur AWS ECS Fargate avec Terraform.

### Contexte
Vous devez déployer une API Node.js avec PostgreSQL et Redis sur AWS.

### Architecture

```
[Route53] → [CloudFront] → [ALB] → [ECS Fargate] → [RDS PostgreSQL]
                                                      [ElastiCache Redis]
```

### Consignes

1. **Base (Terraform)**
   - VPC avec 2 AZ, sous-réseaux publics/privés
   - NAT Gateway pour les sous-réseaux privés
   - Security groups (ALB, ECS, RDS, Redis)

2. **ECS Fargate**
   - Cluster ECS avec Container Insights
   - Task Definition (CPU 512, RAM 1024)
   - Service avec 3 tâches, rolling update
   - Auto-scaling (CPU > 70% → scale out)

3. **RDS PostgreSQL**
   - Instance db.t3.medium
   - Backup 30 jours, Multi-AZ
   - Stockage chiffré gp3 100GB

4. **ElastiCache Redis**
   - Cluster mode disabled
   - Instance cache.t3.medium
   - Encryption at rest + in transit

5. **Application Load Balancer**
   - Internet-facing
   - SSL (ACM certificate)
   - Health check sur /health

6. **GitHub Actions**
   - Build image Docker
   - Push vers ECR
   - Deploy vers ECS (force new deployment)

### Livrables
- Terraform (dossier `terraform/`)
- Dockerfile multi-stage
- Workflow GitHub Actions
- Script de test de charge (k6)

---

## TP 2 : Serverless avec Lambda + API Gateway + DynamoDB

**Objectif** : Construire une API serverless complète avec AWS Lambda et DynamoDB.

### Contexte
API de gestion de tâches (Todo List) avec Lambda, DynamoDB, API Gateway HTTP.

### Consignes

1. **Serverless Framework**
   - Configurer serverless.yml
   - Définir 5 fonctions Lambda (CRUD + list + toggle)
   - API Gateway HTTP endpoints

2. **DynamoDB**
   - Table Todos avec clé primaire `id` (String)
   - GSI sur `userId` pour la liste par utilisateur
   - TTL sur `expiresAt`

3. **Fonctions Lambda**
   - `createTodo` : POST /todos
   - `getTodo` : GET /todos/{id}
   - `updateTodo` : PUT /todos/{id}
   - `deleteTodo` : DELETE /todos/{id}
   - `listTodos` : GET /todos (query params: userId, status)

4. **Sécurité**
   - Cognito User Pool pour l'authentification
   - Lambda authorizer pour valider les tokens
   - Input validation (Zod)

5. **Tests**
   - Tests unitaires pour chaque handler
   - Tests d'intégration avec DynamoDB Local
   - k6 pour les tests de charge

6. **CI/CD**
   - GitHub Actions pour deploy
   - Stages : dev → staging → prod
   - Protection des branches main

### Livrables
- Projet Serverless Framework complet
- Tests unitaires et d'intégration
- Workflow CI/CD
- Documentation API (OpenAPI)
