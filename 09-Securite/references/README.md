# Références — Sécurité Backend

## Documentation Officielle
- [OWASP Top 10 (2021)](https://owasp.org/Top10/)
- [JWT.io](https://jwt.io)
- [OAuth2 Specification (RFC 6749)](https://datatracker.ietf.org/doc/html/rfc6749)
- [OpenID Connect Specification](https://openid.net/connect/)
- [Mozilla Web Security Guidelines](https://infosec.mozilla.org/guidelines/web_security)
- [Content Security Policy (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)

## Outils
- [Helmet.js](https://helmetjs.github.io/) — Sécurisation des headers Express
- [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit)
- [OWASP ZAP](https://www.zaproxy.org/) — Scanner de sécurité
- [Burp Suite](https://portswigger.net/burp) — Test d'intrusion
- [Snyk](https://snyk.io/) — Scan de vulnérabilités
- [NPM Audit](https://docs.npmjs.com/cli/v10/commands/npm-audit)
- [Dependabot](https://github.com/dependabot) — Mise à jour automatique des dépendances

## Livres
- "The Web Application Hacker's Handbook" — Dafydd Stuttard
- "OWASP Testing Guide" — OWASP Foundation
- "Security Engineering" — Ross Anderson
- "API Security in Action" — Neil Madden

## Cours
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [Coursera : Cryptography](https://www.coursera.org/learn/cryptography)

## Bonnes Pratiques
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [12-Factor App — Security](https://12factor.net/)
- [NIST SP 800-63B — Digital Identity Guidelines](https://pages.nist.gov/800-63-3/sp800-63b.html)

## Bibliothèques par Langage

### Node.js
- `jsonwebtoken` — JWT
- `bcrypt` / `argon2` — Password hashing
- `helmet` — Security headers
- `express-rate-limit` — Rate limiting
- `zod` / `joi` — Input validation
- `crypto` (built-in) — Encryption

### Python
- `python-jose` — JWT
- `passlib` + `bcrypt` — Password hashing
- `django-csp` / `flask-talisman` — Security headers
- `slowapi` — Rate limiting
- `pydantic` — Input validation

### Go
- `golang-jwt/jwt` — JWT
- `golang.org/x/crypto` — bcrypt, Argon2
- `gorilla/csrf` — CSRF
- `ulule/limiter` — Rate limiting
