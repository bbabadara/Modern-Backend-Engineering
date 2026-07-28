# Flashcards — DevOps Backend

## 1. Multi-stage Docker — Question
Quel est l'avantage principal du multi-stage build ?
<details><summary>Réponse</summary>Réduire la taille de l'image finale en séparant build et runtime</details>

## 2. Kubernetes Service — Question
Quelle ressource K8s expose des pods de manière stable ?
<details><summary>Réponse</summary>Service (ClusterIP, NodePort, LoadBalancer)</details>

## 3. Terraform — Question
Quel langage Terraform utilise-t-il ?
<details><summary>Réponse</summary>HCL (HashiCorp Configuration Language)</details>

## 4. Prometheus — Question
Quel port Prometheus utilise-t-il par défaut ?
<details><summary>Réponse</summary>9090</details>

## 5. ELK — Question
Que signifie ELK ?
<details><summary>Réponse</summary>Elasticsearch, Logstash, Kibana</details>

## 6. Ansible — Question
Quel mode de connexion Ansible utilise-t-il ?
<details><summary>Réponse</summary>SSH (agentless)</details>

## 7. GitHub Actions — Question
Quel mot-clé définit la dépendance entre jobs ?
<details><summary>Réponse</summary>`needs`</details>

## 8. Readiness Probe — Question
À quoi sert readinessProbe dans K8s ?
<details><summary>Réponse</summary>Vérifier si le pod est prêt à recevoir du trafic</details>

## 9. GitOps — Question
Quels outils sont utilisés pour le GitOps ?
<details><summary>Réponse</summary>ArgoCD, Flux (synchronisation Git → K8s)</details>

## 10. .dockerignore — Question
À quoi sert le fichier .dockerignore ?
<details><summary>Réponse</summary>Exclure des fichiers du contexte de build Docker</details>

## 11. Alertmanager — Question
Quel port Alertmanager utilise-t-il par défaut ?
<details><summary>Réponse</summary>9093</details>

## 12. Alertmanager — Question
À quoi sert Alertmanager dans la stack Prometheus ?
<details><summary>Réponse</summary>Gérer les alertes (déduplication, grouping, routing vers Slack/PagerDuty)</details>

## 13. IaC — Question
Que signifie Infrastructure as Code ?
<details><summary>Réponse</summary>Gérer l'infrastructure via du code versionné (Terraform, Pulumi, CloudFormation)</details>

## 14. Filebeat — Question
Quel est le rôle de Filebeat dans ELK ?
<details><summary>Réponse</summary>Collecter et forwarder les logs vers Logstash/Elasticsearch</details>

## 15. Rolling Update — Question
Quelle stratégie de déploiement K8s remplace les pods progressivement ?
<details><summary>Réponse</summary>RollingUpdate (avec maxSurge et maxUnavailable)</details>

## 16. 12-Factor App — Question
Combien de facteurs composent la méthodologie 12-Factor App ?
<details><summary>Réponse</summary>12</details>

## 17. docker-compose — Question
À quoi sert docker-compose ?
<details><summary>Réponse</summary>Orchestrer plusieurs conteneurs Docker pour le développement local</details>

## 18. exportateur Prometheus — Question
Quel exportateur est utilisé pour les métriques PostgreSQL ?
<details><summary>Réponse</summary>postgres_exporter (port 9187)</details>

## 19. kubectl — Question
Comment vérifier le statut d'un déploiement K8s ?
<details><summary>Réponse</summary>`kubectl rollout status deployment/<name>`</details>

## 20. Grafana — Question
Quelle est la source de données principale de Grafana ?
<details><summary>Réponse</summary>Prometheus (mais supporte aussi InfluxDB, Elasticsearch, CloudWatch, etc.)</details>
