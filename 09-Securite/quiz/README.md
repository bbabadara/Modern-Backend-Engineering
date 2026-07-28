# Quiz — Sécurité Backend (20 QCM)

## 1. Quelle est la vulnérabilité la plus critique selon l'OWASP Top 10 2021 ?
- [ ] Injection
- [x] Broken Access Control
- [ ] XSS
- [ ] CSRF

## 2. Quel algorithme est recommandé pour le hachage de mots de passe en 2026 ?
- [ ] MD5
- [ ] SHA256
- [x] Argon2id
- [ ] AES-256

## 3. Que signifie le "sub" dans un JWT ?
- [ ] Subject
- [x] Subject (identifiant du sujet)
- [ ] Substitution
- [ ] Subroutine

## 4. Quel grant type OAuth2 est recommandé pour une SPA ?
- [ ] Implicit
- [x] Authorization Code + PKCE
- [ ] Client Credentials
- [ ] Resource Owner Password

## 5. Qu'est-ce qu'un token CSRF ?
- [ ] Un token d'authentification
- [x] Un token unique lié à la session pour prévenir les requêtes intersites
- [ ] Un token de rafraîchissement
- [ ] Un token d'API

## 6. Quelle directive CSP empêche le chargement de scripts depuis des domaines non autorisés ?
- [ ] default-src
- [x] script-src
- [ ] style-src
- [ ] img-src

## 7. Comment prévenir une SQL injection ?
- [ ] Échapper les guillemets manuellement
- [x] Utiliser des requêtes paramétrées / prepared statements
- [ ] Utiliser des procédures stockées
- [ ] Bloquer le mot-clé SELECT

## 8. Quel port est utilisé par défaut pour HTTPS ?
- [ ] 80
- [x] 443
- [ ] 8080
- [ ] 8443

## 9. Que fait le header `Strict-Transport-Security` ?
- [ ] Empêche le clickjacking
- [x] Force les connexions HTTPS
- [ ] Active le CORS
- [ ] Désactive le cache

## 10. Quelle est la différence entre OAuth2 et OpenID Connect ?
- [x] OIDC ajoute l'authentification (id_token) à OAuth2
- [ ] OAuth2 est plus sécurisé
- [ ] OIDC remplace OAuth2
- [ ] Aucune différence

## 11. En RBAC, un utilisateur peut avoir :
- [ ] Un seul rôle
- [x] Plusieurs rôles
- [ ] Aucun rôle
- [ ] Seulement des permissions directes

## 12. Qu'est-ce que le SameSite cookie ?
- [ ] Un cookie partagé entre sous-domaines
- [x] Un attribut qui contrôle l'envoi des cookies en contexte cross-site
- [ ] Un cookie chiffré
- [ ] Un cookie de session

## 13. Combien de rounds de salt sont recommandés pour bcrypt ?
- [ ] 4-6
- [x] 10-14
- [ ] 20-24
- [ ] 30-34

## 14. Qu'est-ce qu'une attaque SSRF ?
- [ ] Injection SQL côté serveur
- [x] Le serveur est forcé à faire des requêtes vers des ressources internes
- [ ] Vol de session
- [ ] Attaque par dictionnaire

## 15. Quel header prévient le MIME-type sniffing ?
- [x] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: DENY
- [ ] Content-Type
- [ ] Cache-Control

## 16. Quelle est la meilleure défense contre le XSS stocké ?
- [ ] CSP uniquement
- [x] Output encoding + CSP + validation
- [ ] Désactiver JavaScript
- [ ] Utiliser HTTPS

## 17. Quel mode de chiffrement AES est recommandé ?
- [ ] ECB
- [ ] CBC
- [x] GCM
- [ ] CTR

## 18. À quoi sert le rate limiting ?
- [ ] Accélérer les requêtes
- [x] Limiter le nombre de requêtes par intervalle de temps
- [ ] Chiffrer les requêtes
- [ ] Logger les requêtes

## 19. Quelle est la première étape d'un flux OAuth2 Authorization Code ?
- [ ] Échange du code contre un token
- [x] Redirection vers le serveur d'autorisation
- [ ] Vérification du refresh token
- [ ] Appel à l'API protégée

## 20. Qu'est-ce qu'une CVE ?
- [ ] Un type de malware
- [x] Common Vulnerabilities and Exposures (identifiant de vulnérabilité)
- [ ] Un certificat TLS
- [ ] Un algorithme de chiffrement
