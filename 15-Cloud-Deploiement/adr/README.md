# ADR — Cloud Déploiement

## ADR-001 : Choix du cloud provider et stratégie de déploiement

### Statut
Accepté

### Contexte
La plateforme SaaS doit être déployée dans le cloud. Critères : maturité des services, coût, disponibilité région Europe, compétences de l'équipe.

### Decision

#### Cloud Provider : AWS
- **Région** : eu-west-3 (Paris) — RGPD, faible latence Europe
- **Services principaux** : ECS Fargate, RDS, ElastiCache, S3, CloudFront

#### Stratégie de déploiement
| Environnement | Infra | Déploiement |
|---------------|-------|-------------|
| Development | Docker Compose local | git push develop |
| Staging | AWS (plus petit) | GitHub Actions → ECS |
| Production | AWS (HA) | GitHub Actions → ECS (manual approval) |

#### IaC : Terraform
- State dans S3 avec DynamoDB locking
- Modules réutilisables (network, database, compute)
- Workspaces par environnement

#### Services utilisés

| Service | Usage | Justification |
|---------|-------|---------------|
| ECS Fargate | Conteneurs API | Sans gestion de serveurs |
| RDS PostgreSQL | BDD principale | Relationnel, mature |
| ElastiCache Redis | Cache + Sessions | Performance |
| S3 | Assets, backups | 11 9 durabilité |
| CloudFront | CDN | Latence réduite |
| Route53 | DNS | Intégré AWS |
| ACM | TLS | Certificats gratuits |
| CloudWatch | Monitoring | Natif AWS |

### Alternatives considérées

| Provider | Raison du rejet |
|----------|-----------------|
| GCP | Moins de services managés, équipe moins expérimentée |
| Azure | .NET centric, pricing complexe |
| Self-hosted | Coût opérationnel trop élevé |

### Conséquences

**Positives :**
- Stack AWS cohérente et intégrée
- Fargate élimine la gestion des serveurs
- Terraform permet la reproductibilité
- Services managés réduisent l'ops

**Négatives :**
- Vendor lock-in AWS
- Coût potentiellement élevé sans optimisation
- Complexité IAM
- Courbe d'apprentissage pour certains services
