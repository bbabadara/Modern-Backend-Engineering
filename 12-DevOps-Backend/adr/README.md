# ADR — DevOps Backend

## ADR-001 : Choix de la stack DevOps

### Statut
Accepté

### Contexte
L'équipe doit standardiser les outils DevOps pour l'ensemble des microservices. Critères : open-source, maturité, communauté, intégration cloud.

### Decision

| Catégorie | Outil choisi | Alternative |
|-----------|-------------|-------------|
| Container runtime | Docker | Podman, containerd |
| Orchestration | Kubernetes | Nomad, Docker Swarm |
| CI/CD | GitHub Actions | GitLab CI, Jenkins |
| Infrastructure as Code | Terraform | Pulumi, CloudFormation |
| Configuration Management | Ansible | Puppet, Chef |
| Monitoring | Prometheus + Grafana | Datadog, New Relic |
| Logging | ELK (Elasticsearch + Kibana) | Loki, Splunk |
| Error Tracking | Sentry | Rollbar, Bugsnag |

### Justifications

**Kubernetes vs Docker Swarm :**
- K8s : ecosystem plus riche, auto-scaling avancé, portabilité cloud
- Swarm : plus simple mais moins de fonctionnalités

**GitHub Actions vs Jenkins :**
- GitHub Actions : natif GitHub, hébergé gratuit, marketplace
- Jenkins : configuration complexe, maintenance élevée

**Terraform vs Pulumi :**
- Terraform : mature, large communauté, multi-cloud
- Pulumi : code en TypeScript/Python, mais moins mature

**Prometheus vs Datadog :**
- Prometheus : open-source, auto-hébergé, pas de coût par nœud
- Datadog : SaaS, coût élevé à l'échelle

### Conséquences

**Positives :**
- Stack 100% open-source (sauf Sentry pour les erreurs)
- GitHub Actions s'intègre parfaitement avec GitHub
- Terraform supporte tous les clouds (AWS, GCP, Azure)

**Négatives :**
- Kubernetes a une courbe d'apprentissage élevée
- ELK est lourd en ressources
- Auto-héberger Prometheus nécessite de l'ops
