# Flashcards — API REST

**Carte 1**
**Face** : Quels sont les 6 principes REST ?
**Dos** : Client-Server, Stateless, Cacheable, Uniform Interface, Layered System, Code on Demand

**Carte 2**
**Face** : Quelle est la différence entre PUT et PATCH ?
**Dos** : PUT = remplacement complet (idempotent). PATCH = mise à jour partielle (non idempotent sans précautions)

**Carte 3**
**Face** : Comment paginer avec cursor-based ?
**Dos** : GET /users?cursor=base64_id&limit=20. Réponse : { data, pagination: { cursor, has_more } }

**Carte 4**
**Face** : Comment fonctionne ETag ?
**Dos** : Hash de la réponse. GET → ETag: "abc". Requête suivante → If-None-Match: "abc" → 304 ou 200

**Carte 5**
**Face** : Que fait Cache-Control: no-cache ?
**Dos** : Ne pas utiliser le cache sans revalidation. Le client doit vérifier avec If-None-Match

**Carte 6**
**Face** : Quelle est la structure d'erreur RFC 7807 ?
**Dos** : { type, title, status, detail, instance, errors? }

**Carte 7**
**Face** : Quels sont les niveaux de Richardson ?
**Dos** : Level 0: RPC. Level 1: Resources. Level 2: HTTP Verbs. Level 3: HATEOAS

**Carte 8**
**Face** : Que permet Idempotency-Key ?
**Dos** : Garantir qu'un POST n'est traité qu'une fois (même en cas de retry)

**Carte 9**
**Face** : Quelle est la différence entre 401 et 403 ?
**Dos** : 401 = non authentifié (login requis). 403 = authentifié mais pas autorisé

**Carte 10**
**Face** : Comment filtrer par range de prix ?
**Dos** : ?price=gte:100,lte:500 ou filter={"price":{"$gte":100,"$lte":500}}

**Carte 11**
**Face** : Comment faire une recherche textuelle ?
**Dos** : ?q=search+terms (full-text search sur le serveur)

**Carte 12**
**Face** : Que retourne OPTIONS /api/users ?
**Dos** : Header Allow: GET, POST, PUT, DELETE, OPTIONS + CORS headers

**Carte 13**
**Face** : Comment gérer les redirections d'API ?
**Dos** : 301 (permanent) ou 302 (temporaire) avec header Location

**Carte 14**
**Face** : Que signifie HATEOAS ?
**Dos** : Les réponses contiennent des liens (self, next, related) pour guider le client

**Carte 15**
**Face** : Quelle version d'OpenAPI est recommandée ?
**Dos** : OpenAPI 3.1.0 (compatible JSON Schema Draft 2020-12)

**Carte 16**
**Face** : Comment exprimer un schema OpenAPI pour la pagination ?
**Dos** : Pagination schema : cursor (string|null), has_more (boolean)

**Carte 17**
**Face** : Quel status code pour une requête acceptée (async) ?
**Dos** : 202 Accepted. La réponse indique où suivre le statut

**Carte 18**
**Face** : Que signifie "Content Negotiation" ?
**Dos** : Client choisit le format via Accept header. Serveur répond avec Content-Type correspondant

**Carte 19**
**Face** : Comment gérer les rate limits ?
**Dos** : Headers : X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset. Status 429

**Carte 20**
**Face** : Quelle est la différence entre 502 et 504 ?
**Dos** : 502 = Bad Gateway (réponse invalide du backend). 504 = Gateway Timeout (pas de réponse)
