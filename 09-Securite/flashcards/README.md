# Flashcards — Sécurité Backend

## 1. OWASP Top 10 — Question
Quelle est la vulnérabilité #1 de l'OWASP Top 10 2021 ?
<details><summary>Réponse</summary>Broken Access Control</details>

## 2. JWT Structure
Quels sont les 3 composants d'un JWT ?
<details><summary>Réponse</summary>Header.Payload.Signature</details>

## 3. bcrypt
Quel nombre de salt rounds est recommandé pour bcrypt ?
<details><summary>Réponse</summary>10-14 (default 12)</details>

## 4. OAuth2 Grant Types
Quel grant type OAuth2 est déprécié et ne doit plus être utilisé ?
<details><summary>Réponse</summary>Implicit Grant</details>

## 5. CSP
Que signifie CSP ?
<details><summary>Réponse</summary>Content Security Policy</details>

## 6. SQL Injection
Quelle est la meilleure défense contre les injections SQL ?
<details><summary>Réponse</summary>Utiliser des prepared statements / requêtes paramétrées</details>

## 7. CSRF
Quels sont les 3 moyens de prévenir CSRF ?
<details><summary>Réponse</summary>CSRF tokens, SameSite cookies, Custom headers</details>

## 8. TLS
Quelle version de TLS est recommandée ?
<details><summary>Réponse</summary>TLS 1.3</details>

## 9. RBAC
Que signifie RBAC ?
<details><summary>Réponse</summary>Role-Based Access Control</details>

## 10. XSS
Quels sont les 3 types de XSS ?
<details><summary>Réponse</summary>Reflected, Stored, DOM-based</details>

## 11. AES
Quel mode AES est recommandé pour le chiffrement ?
<details><summary>Réponse</summary>AES-256-GCM (Galois/Counter Mode)</details>

## 12. OpenID Connect
Qu'est-ce qu'OpenID Connect ajoute à OAuth2 ?
<details><summary>Réponse</summary>L'authentification via id_token (JWT contenant les claims utilisateur)</details>

## 13. Rate Limiting
Citez 3 algorithmes de rate limiting.
<details><summary>Réponse</summary>Token bucket, Leaky bucket, Sliding window</details>

## 14. HSTS
Que signifie HSTS ?
<details><summary>Réponse</summary>HTTP Strict Transport Security</details>

## 15. SSRF
Que signifie SSRF ?
<details><summary>Réponse</summary>Server-Side Request Forgery</details>

## 16. SameSite
Quelles sont les 3 valeurs possibles de SameSite ?
<details><summary>Réponse</summary>Strict, Lax, None</details>

## 17. X-Content-Type-Options
Quelle valeur doit avoir X-Content-Type-Options pour être sécurisé ?
<details><summary>Réponse</summary>nosniff</details>

## 18. PKCE
Que signifie PKCE dans OAuth2 ?
<details><summary>Réponse</summary>Proof Key for Code Exchange (sécurise l'Authorization Code pour les clients publics)</details>

## 19. Argon2
Quels sont les 3 variantes d'Argon2 ?
<details><summary>Réponse</summary>Argon2d (résistant aux attaques par canaux auxiliaires), Argon2i (résistant aux attaques par side-channel), Argon2id (hybride — recommandé)</details>

## 20. CORS
Que signifie CORS et pourquoi est-ce important ?
<details><summary>Réponse</summary>Cross-Origin Resource Sharing — contrôle quels domaines peuvent accéder aux ressources du serveur</details>
