# Corrigés — Sécurité Backend

## TP 1 : API Sécurisée avec JWT et RBAC

### Solution complète

```javascript
// src/index.js
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/auth.js';
import { documentRouter } from './routes/documents.js';
import { adminRouter } from './routes/admin.js';

const app = express();

// Security headers
app.use(helmet());

// Global rate limit
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  message: { error: 'Too many requests' }
}));

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/documents', documentRouter);
app.use('/api/admin', adminRouter);

app.listen(3000);
```

```javascript
// src/middleware/auth.js
import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }
  try {
    req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: 'Invalid token' });
  }
}

const ROLES = {
  admin: ['read', 'write', 'delete', 'manage_users'],
  editor: ['read', 'write'],
  viewer: ['read']
};

export function authorize(...actions) {
  return (req, res, next) => {
    const permissions = ROLES[req.user.role] || [];
    const allowed = actions.some(a => permissions.includes(a));
    if (!allowed) return res.status(403).json({ error: 'Insufficient permissions' });
    next();
  };
}
```

```javascript
// src/routes/auth.js
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const router = Router();
const SECRET = process.env.JWT_SECRET;
const EXPIRES_IN = '1h';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

// Simulated user store
const users = [
  { id: 1, email: 'admin@test.com', password: 'admin123', role: 'admin' },
  { id: 2, email: 'editor@test.com', password: 'editor123', role: 'editor' },
  { id: 3, email: 'viewer@test.com', password: 'viewer123', role: 'viewer' }
];

router.post('/login', (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    SECRET,
    { expiresIn: EXPIRES_IN }
  );
  res.json({ token, expiresIn: 3600 });
});

export { router as authRouter };
```

```javascript
// Tests d'intégration
import { describe, it, expect } from 'vitest';
import supertest from 'supertest';

describe('Auth API', () => {
  it('should login and return JWT', async () => {
    const res = await supertest(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('should reject invalid credentials', async () => {
    const res = await supertest(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('should enforce RBAC', async () => {
    const viewerToken = getTokenForRole('viewer');
    const res = await supertest(app)
      .delete('/api/documents/1')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(res.status).toBe(403);
  });
});
```

---

## TP 2 : Correction des vulnérabilités

### 1. SQL Injection — Correction

**Avant (vulnérable)** :
```javascript
const query = `SELECT * FROM users WHERE email = '${email}'`;
```

**Après (sécurisé)** :
```javascript
const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
```

### 2. XSS — Correction

**Avant (vulnérable)** :
```javascript
res.send(`<div>${comment.text}</div>`);
```

**Après (sécurisé)** :
```javascript
import { escape } from 'html-escaper';
res.send(`<div>${escape(comment.text)}</div>`);
```

### 3. CSRF — Correction

Ajout du middleware CSRF :
```javascript
app.use(csurf({ cookie: { httpOnly: true, sameSite: 'strict' } }));
```

### 4. Headers de sécurité

```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'"],
      objectSrc: ["'none'"]
    }
  },
  hsts: { maxAge: 31536000, includeSubDomains: true },
  frameguard: { action: 'deny' },
  noSniff: true
}));
```

### Rapport de sécurité

```
# Rapport d'Audit de Sécurité

## Résumé
- 8 vulnérabilités corrigées
- 3 catégories : Injection, XSS, CSRF
- Risque : Critique → Aucun

## Détails
| # | Vulnérabilité | Sévérité | Correctif |
|---|--------------|----------|-----------|
| 1 | SQLi getUserByEmail | Critique | Prepared statement |
| 2 | SQLi searchPosts | Critique | Prepared statement |
| 3 | SQLi deletePost | Critique | Prepared statement |
| 4 | Stored XSS comments | Élevée | Output encoding |
| 5 | Reflected XSS search | Élevée | Output encoding |
| 6 | CSRF create post | Moyenne | CSRF token |
| 7 | CSRF delete post | Moyenne | CSRF token |
| 8 | Missing security headers | Moyenne | Helmet.js |

## Tests de non-régression
✓ Tous les tests de sécurité passent
✓ Aucune régression fonctionnelle
```
