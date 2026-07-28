# TP — DevOps Backend

## TP 1 : Pipeline CI/CD complet avec déploiement Kubernetes

**Objectif** : Mettre en place un pipeline CI/CD complet de l'application jusqu'au déploiement sur Kubernetes.

### Contexte
Vous devez automatiser le cycle de vie d'une API Node.js : build → test → déploiement sur un cluster K8s (Minikube ou Kind local).

### Consignes

1. **Dockerfile multi-stage optimisé**
   - Stage 1 : Build avec devDependencies
   - Stage 2 : Runtime alpine (sans devDependencies)
   - Image < 150MB
   - Utilisateur non-root
   - Healthcheck intégré

2. **GitHub Actions**
   - Déclenchement sur push (main, develop) et PR
   - Jobs : lint → test (unit + intégration) → build → deploy
   - Tests d'intégration avec PostgreSQL (service container)
   - Build et push de l'image Docker vers ghcr.io
   - Déploiement automatique sur K8s (main seulement)

3. **Manifestes Kubernetes**
   - `Deployment` : 3 replicas, rolling update, probes
   - `Service` : ClusterIP
   - `Ingress` : avec TLS (self-signed pour local)
   - `ConfigMap` : configuration non-sensitive
   - `Secret` : credentials BDD

4. **Kustomize / Helm**
   - Template les manifestes avec Kustomize (overlays pour dev/prod)
   - Ou créer un chart Helm

### Livrables
- Dockerfile multi-stage
- Workflow GitHub Actions complet
- Manifestes K8s (dossier `k8s/`)
- Script de déploiement local (Minikube/Kind)
- Documentation README

---

## TP 2 : Stack de Monitoring (Prometheus + Grafana + Alertmanager)

**Objectif** : Mettre en place une stack de monitoring complète pour une application backend.

### Contexte
L'API doit être monitorée en temps réel. Vous devez déployer la stack Prometheus et créer des dashboards et alertes.

### Consignes

1. **Déploiement de la stack**
   - Prometheus avec persistance (30 jours)
   - Grafana avec dashboards provisionnés
   - Alertmanager avec configuration Slack
   - Node Exporter pour les métriques système
   - cAdvisor pour les métriques Docker

2. **Métriques applicatives**
   - Instrumenter l'API avec le client Prometheus (Node.js)
   - Métriques personnalisées :
     - `http_requests_total` (counter, labels: method, route, status)
     - `http_request_duration_seconds` (histogram)
     - `db_query_duration_seconds` (histogram)
     - `users_online` (gauge)
   - Endpoint `/metrics` exposé

3. **Dashboards Grafana**
   - Dashboard "API Overview" :
     - RPS (requests per second)
     - Erreurs par code HTTP
     - Latence (p50, p95, p99)
     - Top routes les plus lentes
   - Dashboard "Infrastructure" :
     - CPU / RAM par pod
     - Disk I/O
     - Network traffic
   - Dashboard "Business" :
     - Utilisateurs actifs
     - Transactions par minute

4. **Alertes (Alertmanager)**
   - `HighErrorRate` : erreur 5xx > 5% pendant 5 min → Slack
   - `HighLatency` : p95 > 1s pendant 5 min → Slack
   - `HighCPU` : CPU > 80% pendant 10 min → PagerDuty
   - `InstanceDown` : scrape manquant → Slack
   - `DiskFull` : disque > 85% → Slack

### Livrables
- docker-compose de la stack monitoring
- Configuration Prometheus + alertes
- Dashboards Grafana (JSON export)
- Code d'instrumentation de l'API
- Documentation d'installation
