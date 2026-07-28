# ADR — API REST

## ADR-0007 : Standardisation des conventions API REST

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
L'organisation a plusieurs APIs avec des conventions différentes :
- `/v1/user/getUser` vs `/users/42`
- Pagination: offset vs cursor
- Erreurs: formats variés
- Versioning: header vs path

### Décisions

#### 1. Version dans le path
```
/v1/users
/v2/users (breaking changes only)
```

#### 2. Pagination cursor-based
```
GET /resources?cursor={base64}&limit=20
Response: { data, pagination: { cursor, has_more } }
```

#### 3. Format d'erreur RFC 7807
```json
{
  "type": "/errors/validation",
  "title": "Validation Error",
  "status": 422,
  "detail": "...",
  "errors": [{ "field": "email", "code": "INVALID_FORMAT" }]
}
```

#### 4. Idempotency-Key pour POST
Header obligatoire pour les mutations (POST) :
```
Idempotency-Key: {uuid}
Stockage: 24h → cleanup automatique
```

#### 5. ETag + Cache-Control
```
GET /resources/{id} → ETag: "hash"
Cache-Control: no-cache (revalidation obligatoire)
```

#### 6. Rate limiting
```
Headers: X-RateLimit-*, Retry-After
Status: 429 Too Many Requests
Algorithme: Sliding Window (Redis)
```

#### 7. OpenAPI 3.1 obligatoire
Toute nouvelle API doit avoir une spec OpenAPI 3.1 valide.

### Conséquences
- + Cohérence entre les APIs
- + Meilleure expérience développeur
- + Documentation toujours à jour
- - Migration des APIs existantes (coût)
- - Courbe d'apprentissage pour les équipes

### Références
- [Zalando REST API Guidelines](https://opensource.zalando.com/restful-api-guidelines/)
- [Microsoft REST API Guidelines](https://github.com/microsoft/api-guidelines)
- [Google API Design Guide](https://cloud.google.com/apis/design)
- [RFC 7807 Problem Details](https://tools.ietf.org/html/rfc7807)
