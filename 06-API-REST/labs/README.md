# Labs — API REST

## TP 1 : Concevoir et documenter une API REST

**Objectif** : Créer l'API d'un système de réservation (hotel/restaurant)

### Description
Système de réservation avec :
- **Utilisateurs** : inscription, profil, historique
- **Ressources** : chambres/tables avec disponibilité
- **Réservations** : création, modification, annulation
- **Paiements** : avec idempotence
- **Notifications** : email/SMS après réservation

### Étapes

**1. Design de l'API (papier/blanco)**

Définir pour chaque endpoint :
- URI
- Méthode HTTP
- Paramètres (query, path, body)
- Status codes
- Structure de réponse

**2. Documentation OpenAPI 3.1**

```yaml
openapi: 3.1.0
info:
  title: Booking API
  version: 1.0.0
paths:
  /v1/bookings:
    post:
      summary: Créer une réservation
      operationId: createBooking
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateBooking'
      responses:
        '201':
          description: Réservation créée
          headers:
            Idempotency-Key:
              schema: { type: string }
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Booking'
        '409':
          description: Conflit (réservation déjà existante)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
```

**3. Implémentation**

Implémenter l'API avec :
- Pagination cursor-based
- ETag caching
- Idempotency-Key
- Rate limiting
- Error handling uniforme
- HATEOAS (optionnel)

**4. Tests**

```javascript
// tests/booking.test.js
test('create booking with idempotency', async () => {
  const body = {
    resourceId: 'room-42',
    startDate: '2025-08-01',
    endDate: '2025-08-05',
  }

  const key = randomUUID()
  const res1 = await fetch('POST', '/v1/bookings', {
    body,
    headers: { 'Idempotency-Key': key },
  })
  expect(res1.status).toBe(201)

  // Même requête avec même clé → idempotent
  const res2 = await fetch('POST', '/v1/bookings', {
    body,
    headers: { 'Idempotency-Key': key },
  })
  expect(res2.status).toBe(200) // Pas 201 !
  expect(res2.json().id).toBe(res1.json().id)
})
```

**5. Live reload** avec Bruno/Insomnia

### Livrables
- Document OpenAPI 3.1
- Implémentation des endpoints
- Tests (idempotence, cache, pagination)

---

## TP 2 : Migration d'une API RPC vers REST

**Objectif** : Refactorer une API RPC (niveau 0) vers REST (niveau 2-3)

### API RPC initiale
```http
POST /api
Body: { "method": "getUser", "params": { "id": 42 } }
POST /api
Body: { "method": "createUser", "params": { "name": "Alice", "email": "alice@test.com" } }
POST /api
Body: { "method": "updateUser", "params": { "id": 42, "name": "Alice Updated" } }
POST /api
Body: { "method": "deleteUser", "params": { "id": 42 } }
```

### À transformer en
```http
GET    /v1/users/42
POST   /v1/users
PUT    /v1/users/42
DELETE /v1/users/42
```

### Consignes
1. Analyser l'API RPC et identifier les ressources
2. Proposer une structure REST complète
3. Implémenter la migration avec versioning (/v1)
4. Ajouter pagination, filtres, tri
5. Documenter avec OpenAPI
6. Tester la compatibilité ascendante (proxy RPC→REST)

### Outils
- API existante : Fastify/Express
- Tests : node:test + fetch
- Documentation : Swagger/OpenAPI
- Client : Bruno

### Livrables
- API REST migrée (tous les endpoints)
- OpenAPI document complète
- Script de migration des clients RPC
- Tests de compatibilité
