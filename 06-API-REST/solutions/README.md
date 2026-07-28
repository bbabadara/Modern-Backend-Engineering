# Solutions — API REST

## Solution TP 1 — Booking API

### Structure OpenAPI
```yaml
openapi: 3.1.0
info:
  title: Booking API
  version: 1.0.0
servers:
  - url: https://api.booking.com/v1
paths:
  /resources:
    get:
      summary: Liste des ressources disponibles
      parameters:
        - name: type
          in: query
          schema: { type: string, enum: [room, table] }
        - name: start_date
          in: query
          schema: { type: string, format: date }
        - name: end_date
          in: query
          schema: { type: string, format: date }
        - name: guests
          in: query
          schema: { type: integer, minimum: 1 }
      responses:
        '200':
          description: Ressources disponibles
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Resource'
                  pagination:
                    $ref: '#/components/schemas/Pagination'

  /resources/{id}:
    get:
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        '200':
          description: Détail de la ressource
          headers:
            ETag: { schema: { type: string } }
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Resource'
        '304':
          description: Non modifié (ETag match)
        '404':
          $ref: '#/components/responses/NotFound'

  /bookings:
    post:
      summary: Créer une réservation
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateBooking'
      responses:
        '201':
          description: Réservation créée
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Booking'
        '409':
          description: Conflit
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
      parameters:
        - name: Idempotency-Key
          in: header
          schema: { type: string, format: uuid }
          required: true

components:
  schemas:
    Resource:
      type: object
      properties:
        id: { type: string }
        name: { type: string }
        type: { type: string, enum: [room, table] }
        capacity: { type: integer }
        price_per_night: { type: number }
        amenities: { type: array, items: { type: string } }
        available: { type: boolean }
    
    Booking:
      type: object
      properties:
        id: { type: string, format: uuid }
        resource_id: { type: string }
        user_id: { type: string }
        start_date: { type: string, format: date }
        end_date: { type: string, format: date }
        status: { type: string, enum: [confirmed, cancelled, completed] }
        total_amount: { type: number }
        created_at: { type: string, format: date-time }
      _links:
        type: object
        properties:
          self: { type: string }
          cancel: { type: string }
          modify: { type: string }
    
    CreateBooking:
      type: object
      required: [resource_id, start_date, end_date]
      properties:
        resource_id: { type: string }
        start_date: { type: string, format: date }
        end_date: { type: string, format: date }
        special_requests: { type: string }
    
    Error:
      type: object
      properties:
        error:
          type: object
          properties:
            code: { type: string }
            message: { type: string }
            details: { type: array, items: { type: object } }
    
    Pagination:
      type: object
      properties:
        cursor: { type: string, nullable: true }
        has_more: { type: boolean }

  responses:
    NotFound:
      description: Resource not found
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
```

### Tests d'idempotence
```javascript
test('Idempotency-Key prevents duplicate bookings', async () => {
  const key = randomUUID()
  const bookingData = {
    resourceId: 'room-42',
    startDate: '2025-08-01',
    endDate: '2025-08-05',
  }

  // First request
  const res1 = await app.inject({
    method: 'POST',
    url: '/v1/bookings',
    payload: bookingData,
    headers: { 'Idempotency-Key': key },
  })
  expect(res1.statusCode).toBe(201)

  // Second request (même clé)
  const res2 = await app.inject({
    method: 'POST',
    url: '/v1/bookings',
    payload: bookingData,
    headers: { 'Idempotency-Key': key },
  })
  expect(res2.statusCode).toBe(200) // Not 201 !

  // Mêmes données
  expect(JSON.parse(res2.payload).id).toBe(JSON.parse(res1.payload).id)
})
```

---

## Solution TP 2 — Migration RPC → REST

### Plan de migration
```javascript
// Proxy de compatibilité (RPC → REST)
app.post('/api', async (req, reply) => {
  const { method, params } = req.body

  const routes = {
    getUser: { method: 'GET', path: `/v1/users/${params.id}` },
    createUser: { method: 'POST', path: '/v1/users', body: params },
    updateUser: { method: 'PUT', path: `/v1/users/${params.id}`, body: params },
    deleteUser: { method: 'DELETE', path: `/v1/users/${params.id}` },
    listUsers: { method: 'GET', path: `/v1/users?${new URLSearchParams(params)}` },
  }

  const route = routes[method]
  if (!route) {
    return reply.status(400).send({ error: { code: 'UNKNOWN_METHOD' } })
  }

  // Rediriger vers le handler REST
  const restReq = buildRestRequest(route, req)
  return app.inject(restReq).then(res => ({
    jsonrpc: '2.0',
    result: JSON.parse(res.payload),
    id: req.body.id,
  }))
})

// Header de dépréciation
reply.header('Deprecation', 'true')
reply.header('Sunset', 'Sat, 31 Dec 2025 23:59:59 GMT')
reply.header('Link', '</v1/users>; rel="successor-version"')
```
