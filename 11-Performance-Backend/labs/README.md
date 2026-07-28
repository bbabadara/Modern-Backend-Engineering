# TP — Performance Backend

## TP 1 : Optimisation d'une API lente

**Objectif** : Diagnostiquer et corriger les problèmes de performance d'une API de e-commerce.

### Contexte
Une API de catalogue produits devient lente avec la croissance. Les temps de réponse sont passés de 50ms à 3s.

### Problèmes identifiés (à résoudre)

1. **N+1 Queries** sur l'endpoint `GET /api/products`
   - Chaque produit charge ses catégories, tags, et variants individuellement
   - Solution : eager loading / DataLoader

2. **Absence d'index** sur les colonnes les plus interrogées
   - `products.category_id`, `orders.user_id`, `orders.created_at`
   - Solution : créer les index manquants

3. **Cache manquant**
   - Le catalogue change peu, mais chaque requête frappe la BDD
   - Solution : cache Redis avec TTL de 5 minutes

4. **Large payload non compressé**
   - Les réponses JSON peuvent atteindre 2MB
   - Solution : compression Brotli/Gzip

5. **Connection pool non optimisé**
   - 100 connexions simultanées, timeout à 30s
   - Solution : pool à 20 connexions max, timeout à 5s

### Consignes
1. Profiler l'API avec Clinic.js pour identifier les goulots
2. Analyser les logs de requêtes lentes PostgreSQL
3. Implémenter les corrections une par une
4. Benchmarker avant/après chaque correction
5. Fournir un rapport avec les gains mesurés

### Livrables
- Code optimisé
- Scripts de profiling
- Rapport avant/après avec métriques
- Dashboard Grafana des métriques clés

---

## TP 2 : Mise en place d'un système de cache Redis multi-niveaux

**Objectif** : Concevoir et implémenter un système de caching avec stratégies d'invalidation.

### Contexte
Plateforme de news avec des millions d'articles. Les temps de chargement doivent être < 200ms.

### Architecture du cache

```
Client → CDN (Cloudflare) → API → Cache Redis L1 → Cache Redis L2 → PostgreSQL
```

### Consignes

1. **Cache L1 (in-memory)**
   - Cache local dans l'application (TTL: 10s)
   - Utiliser `lru-cache` ou similaire
   - Limité à 100MB

2. **Cache L2 (Redis)**
   - Cache distribué (TTL: 300s)
   - Stratégies :
     - Articles populaires : cache permanent (rafraîchi par événement)
     - Articles récents : TTL court
     - Tags/catégories : cache long (3600s)
     - Recherche : pas de cache (ou TTL très court)

3. **Stratégies d'invalidation**
   - **Write-through** : à la création d'article
   - **Event-driven** : sur modification via Kafka/RabbitMQ
   - **Time-based** : TTL
   - **Manual** : endpoint admin `/api/admin/cache/invalidate`

4. **Cache warming**
   - Au démarrage, charger les 1000 articles les plus populaires
   - Script de warm-up quotidien

5. **Monitoring**
   - Cache hit ratio
   - Cache size / memory usage
   - Latency par niveau de cache
   - Alerting si hit ratio < 80%

### Livrables
- Implémentation complète du cache multi-niveaux
- Scripts de test de performance
- Dashboard de monitoring Grafana
- Documentation des stratégies d'invalidation
