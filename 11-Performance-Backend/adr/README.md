# ADR — Performance Backend

## ADR-001 : Stratégie de caching pour la plateforme SaaS

### Statut
Accepté

### Contexte
La plateforme doit servir des millions de requêtes par jour avec une latence cible < 200ms p95. Les données incluent :
- Catalogue produits (lecture intensive, modification rare)
- Profils utilisateurs (lecture/écriture fréquente)
- Sessions (lecture/écriture, expirations rapides)
- Recherche (lecture intensive, données volumineuses)

### Decision

#### Architecture de cache multi-niveaux

```
┌─────────┐    ┌──────────┐    ┌──────────┐    ┌────────────┐
│ Browser ├───▶│   CDN    ├───▶│  API     ├───▶│ PostgreSQL │
│ Cache   │    │(Cloudflare)│   │ L1+L2   │    │            │
└─────────┘    └──────────┘    └──────────┘    └────────────┘
                                    │
                               ┌────┴────┐
                               │  Redis  │
                               │  (L2)   │
                               └─────────┘
```

#### Détails par type de données

| Type | Stratégie | TTL | Cache L1 | Cache L2 |
|------|-----------|-----|----------|----------|
| Catalogue | Cache-Aside | 300s | 10s LRU (100MB) | Redis |
| Profils | Write-Through | 600s | 10s LRU | Redis |
| Sessions | Write-Through | 1800s | Non | Redis |
| Recherche | Pas de cache | — | — | — |

#### Invalidation
1. **Événementielle** : messages Kafka pour invalidation ciblée
2. **TTL** : expiration automatique avec jitter (±10%)
3. **Manuelle** : endpoint admin avec pattern matching

### Alternatives considérées

| Stratégie | Raison du rejet |
|-----------|-----------------|
| Cache uniquement Redis | Latence L1 < 1ms vs Redis ~1ms |
| Varnish | Un de plus à maintenir |
| CDN dynamic content | Pas adapté aux API non-GET |

### Conséquences

**Positives :**
- Latence p95 < 50ms pour les lectures (cache hit)
- Déchargement BDD : 90%+ des lectures servies par cache
- Scalabilité horizontale simplifiée

**Négatives :**
- Complexité de l'invalidation
- Cache stampede à gérer (mutex locking)
- Coût Redis supplémentaire
- Staleness potentiel (quelques secondes)
