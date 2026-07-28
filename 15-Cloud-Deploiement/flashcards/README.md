# Flashcards — Cloud Déploiement

## 1. ECS Fargate — Question
Quelle est la différence entre ECS Fargate et ECS EC2 ?
<details><summary>Réponse</summary>Fargate : AWS gère les serveurs. EC2 : vous gérez les instances.</details>

## 2. Lambda — Question
Quelle est la limite de temps d'une Lambda ?
<details><summary>Réponse</summary>15 minutes (900 secondes)</details>

## 3. S3 — Question
Combien de 9 de durabilité offre S3 ?
<details><summary>Réponse</summary>99.999999999% (11 9's)</details>

## 4. Terraform — Question
Où stocker l'état Terraform en production ?
<details><summary>Réponse</summary>S3 avec DynamoDB pour le locking</details>

## 5. Auto-scaling — Question
Quels sont les 3 composants de l'auto-scaling AWS ?
<details><summary>Réponse</summary>Launch Template, Auto Scaling Group, Scaling Policy</details>

## 6. Reserved Instance — Question
Quelle réduction offre une Reserved Instance ?
<details><summary>Réponse</summary>Jusqu'à 40% (engagement 1-3 ans)</details>

## 7. Spot Instance — Question
Quelle réduction offre une Spot Instance ?
<details><summary>Réponse</summary>Jusqu'à 90% (mais peut être interrompue)</details>

## 8. IAM — Question
Quel format utilisent les politiques IAM ?
<details><summary>Réponse</summary>JSON</details>

## 9. CloudFront — Question
Qu'est-ce que CloudFront ?
<details><summary>Réponse</summary>CDN (Content Delivery Network) d'AWS</details>

## 10. Route53 — Question
Quel type d'enregistrement DNS Route53 permet le load balancing ?
<details><summary>Réponse</summary>Latency-based, Weighted, Geo-proximity routing policies</details>

## 11. VPC — Question
Quels sont les 3 types de sous-réseaux dans un VPC ?
<details><summary>Réponse</summary>Public (Internet accessible), Private (isolé), VPN-only</details>

## 12. RDS — Question
Quelles sont les options de scaling pour RDS ?
<details><summary>Réponse</summary>Vertical (changer instance class), Read replicas, Aurora Serverless</details>

## 13. SQS — Question
Qu'est-ce que le long polling SQS ?
<details><summary>Réponse</summary>Attendre jusqu'à 20s qu'un message arrive (évite les polls vides)</details>

## 14. ELB — Question
Quel type de load balancer AWS est utilisé pour HTTP/HTTPS ?
<details><summary>Réponse</summary>ALB (Application Load Balancer) — couche 7</details>

## 15. EBS — Question
Quelle est la différence entre EBS et EFS ?
<details><summary>Réponse</summary>EBS : block storage attaché à 1 EC2. EFS : NFS partagé entre plusieurs EC2.</details>

## 16. CloudWatch — Question
Que permet CloudWatch ?
<details><summary>Réponse</summary>Monitoring, logs, alertes, dashboards</details>

## 17. Serverless Framework — Question
Quelle commande déploie une application Serverless Framework ?
<details><summary>Réponse</summary>`sls deploy`</details>

## 18. AWS Budgets — Question
Comment configurer une alerte de coût AWS ?
<details><summary>Réponse</summary>AWS Budgets avec seuil et notification email</details>

## 19. ECR — Question
Qu'est-ce qu'Amazon ECR ?
<details><summary>Réponse</summary>Elastic Container Registry — registry Docker managé par AWS</details>

## 20. Multi-AZ — Question
Qu'est-ce que le Multi-AZ RDS ?
<details><summary>Réponse</summary>Réplication synchrone dans 2 AZ pour la haute disponibilité</details>
