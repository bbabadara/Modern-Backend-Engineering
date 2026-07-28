# Exemples — API REST

## 1. API REST complète avec Fastify

```javascript
import Fastify from 'fastify'
import { randomUUID } from 'crypto'

const app = Fastify({ logger: true })

// Schémas OpenAPI auto-générés
const schemas = {
  User: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid' },
      name: { type: 'string', minLength: 2 },
      email: { type: 'string', format: 'email' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  },
  CreateUser: {
    type: 'object',
    required: ['name', 'email'],
    properties: {
      name: { type: 'string', minLength: 2, maxLength: 100 },
      email: { type: 'string', format: 'email' },
      age: { type: 'integer', minimum: 0, maximum: 150 },
    },
  },
  Error: {
    type: 'object',
    properties: {
      error: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          message: { type: 'string' },
          details: { type: 'array', items: { type: 'object' } },
        },
      },
    },
  },
  Pagination: {
    type: 'object',
    properties: {
      cursor: { type: 'string', nullable: true },
      has_more: { type: 'boolean' },
    },
  },
}

// Pagination cursor-based
app.get('/v1/users', {
  schema: {
    querystring: {
      type: 'object',
      properties: {
        cursor: { type: 'string' },
        limit: { type: 'integer', default: 20, minimum: 1, maximum: 100 },
        sort: { type: 'string', default: '-created_at' },
        filter: { type: 'string' }, // JSON
      },
    },
    response: {
      200: {
        type: 'object',
        properties: {
          data: { type: 'array', items: { $ref: 'User' } },
          pagination: { $ref: 'Pagination' },
          _links: {
            type: 'object',
            properties: {
              self: { type: 'string' },
              next: { type: 'string' },
            },
          },
        },
      },
    },
  },
}, async (req) => {
  const { cursor, limit = 20, sort = '-created_at', filter } = req.query

  const sortField = sort.replace(/^-/, '')
  const sortDir = sort.startsWith('-') ? 'desc' : 'asc'
  const orderBy = { [sortField]: sortDir }

  const where = {}
  if (filter) {
    const parsed = JSON.parse(filter)
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'object') {
        if (value.$gte) where[key] = { gte: new Date(value.$gte) }
        if (value.$lte) where[key] = { lte: new Date(value.$lte) }
      } else {
        where[key] = value
      }
    }
  }

  const users = await prisma.user.findMany({
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    where,
    orderBy,
  })

  const hasMore = users.length > limit
  if (hasMore) users.pop()
  const lastUser = users[users.length - 1]

  return {
    data: users,
    pagination: {
      cursor: hasMore ? lastUser.id : null,
      has_more: hasMore,
    },
    _links: {
      self: `/v1/users?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`,
      next: hasMore ? `/v1/users?cursor=${lastUser.id}&limit=${limit}` : null,
    },
  }
})

// Création avec gestion d'erreur
app.post('/v1/users', {
  schema: {
    body: { $ref: 'CreateUser' },
    response: {
      201: { $ref: 'User' },
      409: { $ref: 'Error' },
      422: { $ref: 'Error' },
    },
  },
}, async (req, reply) => {
  try {
    const user = await prisma.user.create({
      data: {
        id: randomUUID(),
        name: req.body.name,
        email: req.body.email,
      },
    })
    reply.code(201)
    return user
  } catch (err) {
    if (err.code === 'P2002') {
      reply.code(409)
      return {
        error: {
          code: 'CONFLICT',
          message: 'A user with this email already exists',
        },
      }
    }
    throw err
  }
})

// ETag caching
app.get('/v1/users/:id', {
  schema: {
    params: { type: 'object', properties: { id: { type: 'string' } } },
    response: { 200: { $ref: 'User' } },
  },
}, async (req, reply) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } })
  if (!user) {
    reply.code(404)
    return { error: { code: 'NOT_FOUND', message: 'User not found' } }
  }

  const etag = `"${Buffer.from(JSON.stringify(user)).toString('base64')}"`
  reply.header('ETag', etag)

  if (req.headers['if-none-match'] === etag) {
    reply.code(304)
    return
  }

  return user
})

// OpenAPI
await app.register(import('@fastify/swagger'), {
  openapi: {
    info: { title: 'Users API', version: '1.0.0' },
  },
})

await app.register(import('@fastify/swagger-ui'), {
  routePrefix: '/docs',
})

await app.listen({ port: 3000 })
```

## 2. Error handler global

```javascript
// error-handler.js
class APIError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.details = details
    this.isOperational = true
  }
}

class ValidationError extends APIError {
  constructor(details) {
    super(422, 'VALIDATION_ERROR', 'Validation failed', details)
  }
}

class NotFoundError extends APIError {
  constructor(resource, id) {
    super(404, 'NOT_FOUND', `${resource} '${id}' not found`)
  }
}

class ConflictError extends APIError {
  constructor(message) {
    super(409, 'CONFLICT', message)
  }
}

// Fastify error handler
app.setErrorHandler((error, req, reply) => {
  // Erreur opérationnelle
  if (error.isOperational) {
    return reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    })
  }

  // Erreur inattendue
  req.log.error({ err: error }, 'Unexpected error')
  return reply.status(500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  })
})

// Usage
app.post('/v1/users', async (req, reply) => {
  if (!req.body.email.includes('@')) {
    throw new ValidationError([
      { field: 'email', code: 'INVALID_FORMAT', message: 'Invalid email format' },
    ])
  }
  // ...
})
```

## 3. Rate limiting avec headers

```javascript
import { RateLimiter } from './rate-limiter.js'

const rateLimiter = new RateLimiter({
  windowMs: 60000,   // 1 minute
  max: 100,          // 100 requêtes
})

app.addHook('onRequest', async (req, reply) => {
  const key = req.ip
  const result = await rateLimiter.check(key)

  reply.header('X-RateLimit-Limit', 100)
  reply.header('X-RateLimit-Remaining', result.remaining)

  if (!result.allowed) {
    reply.header('Retry-After', Math.ceil(result.resetAfter / 1000))
    reply.code(429)
    return {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later',
      },
    }
  }
})
```

## 4. HATEOAS response builder

```javascript
function buildResourceResponse(data, links) {
  return {
    data,
    _links: {
      self: links.self,
      ...(links.next && { next: links.next }),
      ...(links.collection && { collection: links.collection }),
      ...(links.update && { update: links.update }),
      ...(links.delete && { delete: links.delete }),
    },
  }
}

// Usage
app.get('/v1/users/:id', async (req) => {
  const user = await getUser(req.params.id)
  return buildResourceResponse(user, {
    self: `/v1/users/${user.id}`,
    collection: '/v1/users',
    update: { href: `/v1/users/${user.id}`, method: 'PUT' },
    delete: { href: `/v1/users/${user.id}`, method: 'DELETE' },
    orders: `/v1/users/${user.id}/orders`,
  })
})
```
