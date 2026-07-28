# TP — Projet Fil Rouge

## TP 1 : Mise en place de l'infrastructure complète

**Objectif** : Initialiser et configurer l'ensemble du projet (monorepo, services, infrastructure locale).

### Contexte
Vous devez mettre en place l'environnement de développement local pour l'EBP.

### Consignes

1. **Monorepo Nx**
   - Initialiser le workspace Nx
   - Créer les 5 applications (gateway, auth-service, user-service, order-service)
   - Créer les librairies partagées (types, utils, middleware)
   - Configurer les dépendances entre projets

2. **Docker Compose**
   - PostgreSQL 16 + Redis 7 + Kafka + Zookeeper
   - Healthchecks pour chaque service
   - Volumes persistants
   - Réseau partagé

3. **Base de données**
   - Schémas Prisma pour chaque service
   - Migrations initiales
   - Seed data (utilisateurs de test, produits)

4. **Gateway**
   - Routing vers les services
   - Middleware : auth, correlation-id, rate limiting
   - Health check aggregator
   - Configuration centralisée

5. **Auth Service**
   - Register / Login / Refresh
   - JWT avec rotation des refresh tokens
   - Middleware de vérification (exporté dans libs/shared)

6. **Tests d'intégration**
   - Docker compose de test (PostgreSQL + Redis)
   - Tests pour chaque endpoint
   - Tests de la saga de création de commande

### Livrables
- Workspace Nx complet avec tous les services
- Docker Compose fonctionnel
- Tous les services démarrent et sont health
- Tests d'intégration verts
- Script de seed

---

## TP 2 : Déploiement Kubernetes avec monitoring

**Objectif** : Déployer l'EBP sur Kubernetes (Kind local) avec monitoring complet.

### Contexte
Vous devez déployer l'infrastructure complète sur un cluster K8s local (Kind) et configurer le monitoring.

### Consignes

1. **Cluster Kind**
   - Créer un cluster avec 3 workers
   - Configurer Ingress NGINX
   - Installer cert-manager (self-signed)

2. **Manifestes K8s**
   - Namespace `ebp-production`
   - Deployments + Services pour chaque microservice
   - ConfigMaps pour la configuration
   - Secrets pour les credentials
   - Ingress pour l'API Gateway
   - Horizontal Pod Autoscaler (CPU > 70%)

3. **Monitoring Stack**
   - Prometheus + Grafana (kube-prometheus-stack)
   - Jaeger (all-in-one)
   - Elasticsearch + Kibana (logging)
   - Configuration Prometheus pour scraper les services

4. **CI/CD**
   - GitHub Actions avec :
     - Build des images Docker
     - Push vers un registry (Kind registry)
     - Déploiement avec kubectl
   - Stages : PR → Staging → Production (manuel)

5. **Chaos Engineering**
   - Tester la résilience :
     - Arrêter un pod (kubectl delete pod)
     - Simuler une latence réseau (tc)
     - Tester le circuit breaker

6. **Documentation**
   - Architecture diagram (Mermaid)
   - Runbook de déploiement
   - ADR pour les décisions d'architecture
   - README pour chaque service

### Livrables
- Cluster Kind fonctionnel
- Tous les services déployés
- Prometheus + Grafana avec dashboards
- Pipeline CI/CD fonctionnel
- Test de résilience réussi
- Documentation complète
