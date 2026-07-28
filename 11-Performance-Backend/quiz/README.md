# Quiz — Performance Backend (20 QCM)

## 1. Quel outil est recommandé pour le profiling Node.js ?
- [ ] pprof
- [x] Clinic.js
- [ ] py-spy
- [ ] Valgrind

## 2. Quelle est la latence approximative d'une requête Redis ?
- [ ] ~100ns
- [x] ~1ms
- [ ] ~100ms
- [ ] ~1s

## 3. Quel pattern de cache est le plus simple à implémenter ?
- [x] Cache-Aside avec TTL
- [ ] Write-Through
- [ ] Write-Behind
- [ ] Refresh-Ahead

## 4. Que signifie le N+1 Query Problem ?
- [x] Une requête principale suivie de N requêtes individuelles
- [ ] Un problème de connexion réseau
- [ ] Une boucle infinie
- [ ] Un cache non configuré

## 5. Quelle méthode de pagination est la plus performante pour les grandes pages ?
- [ ] Offset-based
- [x] Cursor-based
- [ ] Page-based
- [ ] Random-based

## 6. Quel est l'avantage principal du connection pooling ?
- [x] Réutiliser les connexions existantes au lieu d'en créer de nouvelles
- [ ] Augmenter le nombre de connexions max
- [ ] Chiffrer les connexions
- [ ] Logger les requêtes

## 7. Quelle commande Lance un benchmark HTTP avec wrk ?
- [ ] wrk http://localhost:3000
- [x] wrk -t12 -c400 -d30s http://localhost:3000
- [ ] wrk --benchmark http://localhost:3000
- [ ] wrk test http://localhost:3000

## 8. Quel type d'index est recommandé pour les requêtes d'égalité ?
- [ ] B-tree
- [x] Hash
- [ ] GiST
- [ ] GIN

## 9. Quelle est la cause la plus fréquente de memory leaks en Node.js ?
- [ ] Les callbacks asynchrones
- [x] Les variables globales et caches sans limite
- [ ] Les requêtes HTTP
- [ ] L'utilisation de buffers

## 10. Que permet de visualiser un flamegraph ?
- [x] La répartition du temps CPU entre les fonctions
- [ ] Les requêtes réseau
- [ ] La mémoire utilisée
- [ ] Les accès disque

## 11. Quel algorithme de compression est recommandé pour les APIs REST ?
- [ ] Gzip uniquement
- [x] Brotli (qualité 11)
- [ ] Deflate
- [ ] Aucune compression

## 12. Que fait `node --max-old-space-size=4096` ?
- [x] Augmente la mémoire max du heap à 4GB
- [ ] Limite le nombre de workers
- [ ] Active le profiling
- [ ] Désactive le GC

## 13. Quelle est la différence principale entre cache-aside et write-through ?
- [x] Write-through met à jour le cache immédiatement lors de l'écriture
- [ ] Cache-aside est plus rapide
- [ ] Write-through ne fonctionne qu'avec Redis
- [ ] Aucune différence

## 14. Quelle est la métrique la plus importante pour le monitoring des APIs ?
- [x] p95/p99 latency
- [ ] CPU usage
- [ ] Memory usage
- [ ] Disk I/O

## 15. Quel header HTTP est utilisé pour le cache navigateur/CDN ?
- [x] Cache-Control
- [ ] Content-Type
- [ ] Authorization
- [ ] Accept

## 16. Que signifie "backpressure" dans le contexte des streams ?
- [x] Mécanisme pour ralentir la production quand le consommateur est saturé
- [ ] Une pression réseau élevée
- [ ] Un backup de données
- [ ] Une compression de données

## 17. Quel outil OpenTelemetry permet le tracing distribué ?
- [x] OpenTelemetry Collector
- [ ] Prometheus
- [ ] Grafana
- [ ] Sentry

## 18. Comment éviter le N+1 problem avec un ORM ?
- [x] Utiliser eager loading (JOIN)
- [ ] Utiliser lazy loading
- [ ] Désactiver le cache
- [ ] Augmenter le pool de connexions

## 19. Quelle est la latence d'un accès mémoire RAM ?
- [ ] ~1ns
- [x] ~100ns
- [ ] ~1µs
- [ ] ~1ms

## 20. Quel outil permet de détecter les fuites mémoire en production ?
- [x] Chrome DevTools (heap snapshot)
- [ ] ESLint
- [ ] Prettier
- [ ] npm audit
