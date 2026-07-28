# Sécurité Backend — Slides

---

## Slide 1 : OWASP Top 10

1. Broken Access Control
2. Cryptographic Failures
3. Injection (SQL, NoSQL)
4. Insecure Design
5. Security Misconfiguration
6. Vulnerable Components
7. Auth Failures
8. Integrity Failures
9. Logging & Monitoring
10. SSRF

---

## Slide 2 : JWT

```
header.payload.signature
```

- **Header** : `{"alg": "HS256", "typ": "JWT"}`
- **Payload** : `{"sub": "user123", "role": "admin"}`
- **Signature** : HMAC ou RSA

---

## Slide 3 : OAuth2 Flow

```
┌─────┐     Authorization      ┌──────┐
│Client│──────────────────────▶│  Auth │
│      │◀──────────────────────│Server │
│      │  Authorization Code    │      │
│      │──────────────────────▶│      │
│      │◀──────────────────────│      │
│      │  Access + Refresh Token│      │
└─────┘                        └──────┘
```

---

## Slide 4 : RBAC

```
User ──▶ Role ──▶ Permission ──▶ Resource
```

- **admin** : read, write, delete, manage
- **editor** : read, write
- **viewer** : read

---

## Slide 5 : Chiffrement

| Usage | Algorithme |
|-------|-----------|
| Password | Argon2id / bcrypt |
| Data at rest | AES-256-GCM |
| Data in transit | TLS 1.3 |
| Signing | RSA-4096 / ECDSA |

---

## Slide 6 : CSP

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self' cdn.trusted.com;
  object-src 'none';
```

---

## Slide 7 : SQL Injection

```sql
-- Injection
SELECT * FROM users WHERE email = 'x' OR '1'='1'

-- Safe (parametrized)
SELECT * FROM users WHERE email = $1
```

---

## Slide 8 : XSS

| Type | Vecteur |
|------|---------|
| Reflected | URL, query params |
| Stored | BDD, comments |
| DOM-based | JavaScript côté client |

**Défense** : CSP + Output encoding + HttpOnly

---

## Slide 9 : CSRF

L'attaquant utilise la session de l'utilisateur.

**Protection** :
- CSRF tokens
- SameSite cookies
- Custom headers

---

## Slide 10 : Rate Limiting

```
Client → [Rate Limiter] → API → Database
            ↓
     429 Too Many Requests
```

**Stratégies** : Token bucket, Leaky bucket, Sliding window
