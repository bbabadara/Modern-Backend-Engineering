# ADR — GraphQL

## ADR-0008 : Adoption de GraphQL pour le catalogue produits

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
Le catalogue produits a des besoins d'affichage très variables selon les clients :
- Mobile : nom, prix, image
- Desktop : nom, prix, description, specs, avis, recommandations
- Admin : tous les champs + stats

Avec REST, chaque client fait plusieurs requêtes ou reçoit trop de données.

### Options

#### A : REST avec plusieurs endpoints
- + Simple, bien connu
- - Over-fetching / under-fetching
- - N requêtes par vue
- - Versioning complexe

#### B : GraphQL (choisi)
- + Client définit exactement les champs
- + Un seul endpoint
- + Introspection
- + Subscriptions pour le temps réel
- - Complexité des resolvers
- - Caching moins trivial
- - Coût des requêtes imprévisible

#### C : REST + GraphQL (hybride)
- + Flexible
- - Duplication de la logique
- - Complexité opérationnelle

### Décision
**Adopter GraphQL pour le catalogue produits uniquement**. Les services internes restent en REST.

### Conséquences
- + Réduction du trafic réseau (pas d'over-fetching)
- + Équipe produit autonome (choisit ses champs)
- + Développement front accéléré
- - Complexité accrue des resolvers
- - Monitoring nécessaire (query depth, complexity)
- - Cache plus complexe qu'en REST

### Références
- [GraphQL Specification](https://spec.graphql.org/)
- [Apollo Federation Docs](https://www.apollographql.com/docs/federation/)
- [GraphQL at Shopify](https://shopify.engineering/graphql)
- [GraphQL at GitHub](https://docs.github.com/en/graphql)
