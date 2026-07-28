# Cloud Déploiement — Slides

---

## Slide 1 : AWS Fondamentaux

- **VPC** : réseau virtuel isolé
- **IAM** : identités et permissions
- **EC2** : serveurs virtuels
- **ELB** : load balancer
- **Route53** : DNS

---

## Slide 2 : ECS Fargate

```
[ALB] → [ECS Fargate Tasks]
           ├── Task 1 (api:3000)
           ├── Task 2 (api:3000)
           └── Task 3 (api:3000)
```

**Serverless containers** : pas de serveurs à gérer

---

## Slide 3 : AWS RDS

| Engine | Usage |
|--------|-------|
| PostgreSQL | Relationnel |
| MySQL | Legacy |
| Aurora | HA, performant |
| Aurora Serverless | Variable |

**Backup** : automatisé (30 jours retention)

---

## Slide 4 : Lambda Serverless

```javascript
exports.handler = async (event) => {
  return { statusCode: 200, body: 'Hello' };
};
```

- Pay-per-use (ms)
- Auto-scaling
- Limité à 15 min / 10GB mémoire

---

## Slide 5 : SQS / SNS / S3

| Service | Usage |
|---------|-------|
| SQS | File d'attente |
| SNS | Notifications push |
| S3 | Stockage objet |
| CloudFront | CDN |

---

## Slide 6 : Comparaison Cloud

| AWS | GCP | Azure |
|-----|-----|-------|
| ECS/EKS | GKE | AKS |
| Lambda | Cloud Functions | Azure Functions |
| RDS | Cloud SQL | Azure SQL |
| S3 | Cloud Storage | Blob Storage |

---

## Slide 7 : Terraform

```
main.tf
variables.tf
outputs.tf
modules/
  network/
  database/
  compute/
```

**État** : stocké dans S3 (avec locking DynamoDB)

---

## Slide 8 : Auto-Scaling

CPU < 30% → scale in (2 → 1)
CPU > 70% → scale out (2 → 4)

**Métriques** : CPU, Memory, RequestCount, Custom metrics

---

## Slide 9 : Cost Optimization

- Reserved Instances (-40%)
- Spot Instances (-90%)
- Auto-scaling
- Serverless
- S3 Lifecycle
- Budget alerts

---

## Slide 10 : Serverless Framework

```
sls deploy      # Déploiement
sls invoke      # Test
sls logs        # Logs
sls remove      # Nettoyage
```
