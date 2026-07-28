# Quiz — Microservices (20 QCM)

## 1. Quel pattern sert de point d'entrée unique pour les clients ?
- [ ] Service Discovery
- [x] API Gateway
- [ ] Circuit Breaker
- [ ] Saga

## 2. Dans un Circuit Breaker, quel état suit "Open" ?
- [x] Half-Open
- [ ] Closed
- [ ] Broken
- [ ] Reset

## 3. Quel pattern limite le nombre de connexions simultanées vers un service ?
- [ ] Retry
- [x] Bulkhead
- [ ] Circuit Breaker
- [ ] Timeout

## 4. Quel protocole est utilisé par gRPC ?
- [ ] HTTP/1.1
- [x] HTTP/2
- [ ] TCP
- [ ] WebSocket

## 5. Quel format de sérialisation utilise gRPC ?
- [ ] JSON
- [x] Protobuf
- [ ] XML
- [ ] YAML

## 6. Quel outil est utilisé pour le distributed tracing ?
- [x] OpenTelemetry
- [ ] Prometheus
- [ ] Grafana
- [ ] Kibana

## 7. Dans le Saga Pattern, que signifie "Choreography" ?
- [x] Chaque service publie/réagit aux événements
- [ ] Un orchestrateur central coordonne
- [ ] Les services partagent une BDD
- [ ] Les services sont synchrones

## 8. Quel anti-pattern décrit des services fortement couplés ?
- [ ] God service
- [x] Distributed monolith
- [ ] Chatty services
- [ ] Shared database

## 9. Comment s'appelle le header W3C pour le tracing distribué ?
- [x] traceparent
- [ ] x-request-id
- [ ] correlation-id
- [ ] span-id

## 10. Quel pattern de déploiement utilise deux environnements identiques ?
- [x] Blue/Green
- [ ] Canary
- [ ] Rolling
- [ ] Recreate

## 11. Qu'est-ce qu'un Bounded Context ?
- [x] Un domaine métier délimité dans DDD
- [ ] Un contexte de sécurité
- [ ] Une limite de ressources
- [ ] Un timeout de requête

## 12. Quel outil est utilisé pour le service discovery côté client ?
- [x] Consul
- [ ] Nginx
- [ ] K8s Service
- [ ] Istio

## 13. Quelle est la principale différence entre REST et gRPC ?
- [x] gRPC est typé et plus performant (HTTP/2 + Protobuf)
- [ ] REST est plus rapide
- [ ] gRPC ne supporte que le streaming
- [ ] Aucune différence

## 14. Que signifie le pattern "Database per Service" ?
- [x] Chaque microservice a sa propre base de données
- [ ] Une seule BDD partagée
- [ ] Pas de base de données
- [ ] BDD répliquée

## 15. Quel est le but d'un fallback dans un Circuit Breaker ?
- [x] Retourner une réponse par défaut quand le circuit est ouvert
- [ ] Augmenter le timeout
- [ ] Redémarrer le service
- [ ] Logger l'erreur

## 16. Quelle stratégie de retry est recommandée ?
- [ ] Retry immédiat
- [x] Exponential backoff
- [ ] Retry linéaire
- [ ] Pas de retry

## 17. Dans le versioning d'API, que signifie le header Sunset ?
- [ ] L'API sera dépréciée à une date donnée
- [ ] L'API est en maintenance
- [ ] L'API est nouvelle
- [ ] L'API est sécurisée

## 18. Quel pattern de déploiement envoie un % du trafic vers la nouvelle version ?
- [ ] Blue/Green
- [x] Canary
- [ ] Rolling
- [ ] Shadow

## 19. Quel est le principal inconvénient des microservices ?
- [x] Complexité distribuée
- [ ] Coût des serveurs
- [ ] Performance
- [ ] Sécurité

## 20. Qu'est-ce que l'Event Storming ?
- [x] Atelier de modélisation pour identifier les bounded contexts
- [ ] Une attaque DDoS
- [ ] Un type d'event
- [ ] Un outil de logging
