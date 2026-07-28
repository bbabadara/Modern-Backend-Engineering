# Exemples — Sécurité Backend

## Exemple 1 : JWT + RBAC (Node.js/Express)

```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();

const SECRET = process.env.JWT_SECRET;
const ROLES = {
  admin: ['read', 'write', 'delete'],
  editor: ['read', 'write'],
  viewer: ['read']
};

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.sendStatus(403);
    req.user = decoded;
    next();
  });
}

function authorize(...allowed) {
  return (req, res, next) => {
    const permissions = ROLES[req.user.role] || [];
    const hasPermission = allowed.some(p => permissions.includes(p));
    if (!hasPermission) return res.sendStatus(403);
    next();
  };
}

app.post('/api/posts', authenticate, authorize('write'), (req, res) => {
  // create post
});

app.listen(3000);
```

## Exemple 2 : Hachage de mot de passe avec Argon2

```javascript
import * as argon2 from 'argon2';

export class PasswordService {
  async hash(password) {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,    // 19 MB
      timeCost: 2,
      parallelism: 1
    });
  }

  async verify(hash, password) {
    return argon2.verify(hash, password);
  }
}
```

## Exemple 3 : Rate Limiting avec Redis (Sliding Window)

```javascript
import Redis from 'ioredis';
const redis = new Redis();

export async function slidingWindowRateLimit(userId, maxRequests, windowMs) {
  const key = `ratelimit:${userId}`;
  const now = Date.now();
  const windowStart = now - windowMs;

  await redis.zadd(key, now, `${now}`);
  await redis.zremrangebyscore(key, 0, windowStart);
  const count = await redis.zcard(key);

  if (count > maxRequests) {
    throw new Error('Rate limit exceeded');
  }
  await redis.expire(key, Math.ceil(windowMs / 1000));
}
```

## Exemple 4 : Sécurisation des headers (Helmet.js)

```javascript
import helmet from 'helmet';
import express from 'express';

const app = express();
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "cdn.trusted.com"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"]
    }
  },
  hsts: { maxAge: 31536000, includeSubDomains: true }
}));
```

## Exemple 5 : OAuth2 Client (Authorization Code + PKCE)

```javascript
import { generators, Client } from 'openid-client';

const client = new Client({
  client_id: 'my-app',
  token_endpoint_auth_method: 'none'
});

async function login() {
  const codeVerifier = generators.codeVerifier();
  const codeChallenge = generators.codeChallenge(codeVerifier);

  const authUrl = client.authorizationUrl({
    scope: 'openid profile email',
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });
  // redirect user to authUrl
  // on callback:
  const tokenSet = await client.callback(callbackUrl, params, {
    code_verifier: codeVerifier
  });
  return tokenSet;
}
```

## Exemple 6 : Validation d'entrées (Zod)

```javascript
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(12).max(128),
  name: z.string().min(1).max(100).trim()
});

function validateInput(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: result.error.flatten()
      });
    }
    req.validatedBody = result.data;
    next();
  };
}

app.post('/api/users', validateInput(createUserSchema), handler);
```

## Exemple 7 : Chiffrement AES-256-GCM

```javascript
import crypto from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';

export function encrypt(plaintext, key) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return { encrypted, iv, authTag };
}

export function decrypt(encrypted, key, iv, authTag) {
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  return decipher.update(encrypted) + decipher.final('utf8');
}
```

## Exemple 8 : Middleware CSRF (Express)

```javascript
import crypto from 'node:crypto';

export function csrfProtection(req, res, next) {
  const token = req.cookies['csrf-token'] || crypto.randomBytes(32).toString('hex');
  res.cookie('csrf-token', token, { httpOnly: true, sameSite: 'strict' });

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const headerToken = req.headers['x-csrf-token'];
    if (!headerToken || headerToken !== token) {
      return res.status(403).json({ error: 'Invalid CSRF token' });
    }
  }
  next();
}
```

## Exemple 9 : Middleware de logging de sécurité

```javascript
export function auditLog(req, res, next) {
  const start = Date.now();
  const originalEnd = res.end;

  res.end = function (...args) {
    const duration = Date.now() - start;
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      status: res.statusCode,
      userId: req.user?.id,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      duration
    }));
    originalEnd.apply(this, args);
  };
  next();
}
```

## Exemple 10 : Protection contre les attaques par force brute

```javascript
import Redis from 'ioredis';
const redis = new Redis();

export async function checkBruteForce(email) {
  const key = `bruteforce:${email}`;
  const attempts = await redis.incr(key);

  if (attempts === 1) {
    await redis.expire(key, 900); // 15 min
  }

  if (attempts > 5) {
    throw new Error('Account locked. Too many attempts.');
  }
}

export async function resetBruteForce(email) {
  await redis.del(`bruteforce:${email}`);
}
```
