# Quiz — DevOps Backend (20 QCM)

## 1. Quel est l'avantage principal du multi-stage Docker ?
- [ ] Réduire le nombre de fichiers
- [x] Réduire la taille de l'image finale
- [ ] Accélérer les builds
- [ ] Simplifier le Dockerfile

## 2. Quelle ressource Kubernetes expose un ensemble de Pods ?
- [ ] Ingress
- [x] Service
- [ ] ConfigMap
- [ ] Deployment

## 3. Quel outil permet le déploiement en continu (GitOps) vers Kubernetes ?
- [x] ArgoCD
- [ ] Jenkins
- [ ] CircleCI
- [ ] TravisCI

## 4. Dans GitHub Actions, quel mot-clé définit une étape dépendante ?
- [ ] steps
- [x] needs
- [ ] depends
- [ ] after

## 5. Quel langage utilise Terraform pour la configuration ?
- [ ] YAML
- [x] HCL (HashiCorp Configuration Language)
- [ ] JSON
- [ ] Python

## 6. Quel est le port par défaut de Prometheus ?
- [ ] 3000
- [x] 9090
- [ ] 8080
- [ ] 9093

## 7. Que signifie IaC ?
- [x] Infrastructure as Code
- [ ] Integration as Code
- [ ] Interface as Code
- [ ] Internet as Code

## 8. Quel composant de l'ELK Stack est responsable de la visualisation ?
- [ ] Elasticsearch
- [ ] Logstash
- [x] Kibana
- [ ] Filebeat

## 9. Quelle sonde Kubernetes vérifie si l'application est prête à recevoir du trafic ?
- [ ] livenessProbe
- [x] readinessProbe
- [ ] startupProbe
- [ ] healthProbe

## 10. Quel outil de monitoring est utilisé pour les alertes ?
- [ ] Grafana
- [x] Alertmanager
- [ ] Node Exporter
- [ ] cAdvisor

## 11. Que permet d'éviter un rolling update avec `maxUnavailable: 0` ?
- [x] Aucune indisponibilité pendant le déploiement
- [ ] Des pods supplémentaires
- [ ] Des erreurs de configuration
- [ ] Des rollbacks

## 12. Quel port est utilisé par default pour Alertmanager ?
- [ ] 9090
- [x] 9093
- [ ] 3000
- [ ] 9100

## 13. Dans Ansible, quel mode de connexion est utilisé par défaut ?
- [x] SSH
- [ ] WinRM
- [ ] HTTPS
- [ ] Telnet

## 14. Quel fichier Docker permet d'exclure des fichiers du contexte de build ?
- [x] .dockerignore
- [ ] .gitignore
- [ ] .npmignore
- [ ] Dockerfile

## 15. Que fait `kubectl rollout status deployment/api-deployment` ?
- [x] Affiche le statut du déploiement en cours
- [ ] Lance un nouveau déploiement
- [ ] Supprime le déploiement
- [ ] Met à jour l'image

## 16. Quel outil est utilisé pour la collecte de logs dans ELK ?
- [x] Filebeat
- [ ] Logstash
- [ ] Elasticsearch
- [ ] Kibana

## 17. Quelle stratégie de déploiement K8s remplace les pods un par un ?
- [ ] Blue/Green
- [x] RollingUpdate
- [ ] Canary
- [ ] Recreate

## 18. Que signifie "agentless" dans le contexte d'Ansible ?
- [x] Aucun agent à installer sur les machines cibles
- [ ] Pas besoin d'agent SSH
- [ ] Fonctionne sans serveur
- [ ] Gratuit

## 19. Quel est le format de configuration de Prometheus ?
- [ ] JSON
- [x] YAML
- [ ] TOML
- [ ] XML

## 20. Quelle commande est utilisée pour construire une image Docker ?
- [ ] docker image
- [x] docker build
- [ ] docker create
- [ ] docker run
