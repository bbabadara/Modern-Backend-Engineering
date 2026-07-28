# ADR — Sécurité Backend

## ADR-001 : Choix de la stratégie d'authentification

### Statut
Accepté

### Contexte
Notre plateforme SaaS doit supporter :
- Authentification utilisateur (login/password)
- Authentification via des fournisseurs tiers (Google, GitHub, Microsoft)
- Communication service-to-service sécurisée
- Sessions mobiles et web

### Decision
Nous adoptons OAuth2 + OpenID Connect comme framework d'authentification principal, avec JWT comme format de token.

### Détails de l'implémentation

1. **Authorization Code + PKCE** pour les clients publics (SPA, mobile)
2. **Client Credentials** pour la communication service-to-service
3. **JWT** format des access tokens (RS256 signé)
4. **Refresh tokens** avec rotation et révocation
5. **Expiration** :
   - Access token : 15 minutes
   - Refresh token : 7 jours (avec rotation à chaque usage)
6. **Stockage des sessions** : Redis (avec TTL)

### Alternatives considérées

| Alternative | Raison du rejet |
|-------------|-----------------|
| Session-based auth (cookies) | Pas adapté aux API REST et clients mobiles |
| API Key only | Pas de gestion de session, moins sécurisé |
| SAML | Trop lourd pour notre cas, plus adapté entreprise |
| Magic links only | UX dégradée, pas adapté service-to-service |

### Conséquences

**Positives :**
- Standard industriel largement adopté
- Support natif par tous les fournisseurs d'identité
- Séparation claire entre authentification (OIDC) et autorisation (OAuth2)
- Facilité d'implémentation de MFA

**Négatives :**
- Complexité accrue vs simple JWT
- Nécessite un serveur d'autorisation (Keycloak, Auth0, ou custom)
- Gestion des refresh tokens et rotation

### Compliance
- RGPD : consentement utilisateur via OAuth2 scopes
- PSD2 / FAPI : compatible avec les profiles de sécurité avancés
- SOC2 : audit trail complet des authentifications
