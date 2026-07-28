# Flashcards — Performance Backend

## 1. Profiling — Question
Quel est le premier principe avant d'optimiser une application ?
<details><summary>Réponse</summary>Mesurer / Profiler — ne jamais optimiser sans données</details>

## 2. Cache-Aside — Question
Quelles sont les 3 étapes du pattern Cache-Aside ?
<details><summary>Réponse</summary>1. Vérifier le cache, 2. Si miss → charger de la BDD, 3. Stocker dans le cache</details>

## 3. N+1 Problem — Question
Comment résoudre le problème N+1 en SQL/ORM ?
<details><summary>Réponse</summary>Eager loading (JOIN / include) ou DataLoader pour le batch</details>

## 4. Pagination cursor — Question
Quelle est la syntaxe SQL pour la pagination par curseur ?
<details><summary>Réponse</summary>`WHERE id > last_seen_id ORDER BY id LIMIT 20`</details>

## 5. Connection pool — Question
Quels paramètres ajuster pour un pool de connexions PostgreSQL ?
<details><summary>Réponse</summary>`max` (taille max), `idleTimeoutMillis`, `connectionTimeoutMillis`, `maxUses`</details>

## 6. wrk — Question
Quelle commande wrk simule 400 connexions simultanées pendant 30 secondes ?
<details><summary>Réponse</summary>`wrk -t12 -c400 -d30s http://localhost:3000`</details>

## 7. Memory leak — Question
Citez 3 causes communes de fuites mémoire en Node.js.
<details><summary>Réponse</summary>Variables globales, closures, timers non nettoyés, event listeners, caches sans limite</details>

## 8. Flamegraph — Question
À quoi sert un flamegraph ?
<details><summary>Réponse</summary>Visualiser la répartition du temps CPU entre les fonctions</details>

## 9. Heap snapshot — Question
Comment analyser un heap dump Node.js ?
<details><summary>Réponse</summary>Charger le .heapsnapshot dans Chrome DevTools → Memory → Load</details>

## 10. Indexation — Question
Quel type d'index pour `WHERE email = 'x@y.com'` ?
<details><summary>Réponse</summary>Hash index (ou B-tree, qui est le défaut et fonctionne aussi)</details>

## 11. Cache-Control — Question
Quelle valeur Cache-Control pour un asset immutable ?
<details><summary>Réponse</summary>`public, max-age=31536000, immutable`</details>

## 12. Brotli — Question
Quel niveau de qualité Brotli est recommandé ?
<details><summary>Réponse</summary>11 (maximum) pour les assets statiques, 4-6 pour le dynamique</details>

## 13. p99 latency — Question
Que signifie "p99 latency = 500ms" ?
<details><summary>Réponse</summary>99% des requêtes sont servies en moins de 500ms</details>

## 14. GC — Question
Comment tracer l'activité du garbage collector Node.js ?
<details><summary>Réponse</summary>`node --trace-gc server.js`</details>

## 15. Worker threads — Question
Quand utiliser des Worker Threads en Node.js ?
<details><summary>Réponse</summary>Pour les tâches CPU-bound sans bloquer l'event loop</details>

## 16. Backpressure — Question
Que signifie backpressure dans les streams ?
<details><summary>Réponse</summary>Mécanisme ralentissant la production quand le consommateur est saturé</details>

## 17. OpenTelemetry — Question
Quels sont les 3 piliers de l'observabilité ?
<details><summary>Réponse</summary>Métriques, Logs, Traces (distributed tracing)</details>

## 18. Lazy loading — Question
Qu'est-ce que le lazy loading ?
<details><summary>Réponse</summary>Charger les données uniquement quand elles sont nécessaires (à la demande)</details>

## 19. Eager loading — Question
Comment implémenter l'eager loading en SQL ?
<details><summary>Réponse</summary>Avec des JOINs : `SELECT * FROM users JOIN posts ON users.id = posts.user_id`</details>

## 20. Prometheus histogram — Question
Quels buckets sont recommandés pour mesurer la latence HTTP ?
<details><summary>Réponse</summary>`[0.01, 0.05, 0.1, 0.5, 1, 2, 5]` en secondes</details>
