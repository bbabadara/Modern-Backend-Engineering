# TP — Sécurité Backend

## TP 1 : API Sécurisée avec JWT et RBAC

**Objectif** : Construire une API REST sécurisée avec authentification JWT et contrôle d'accès basé sur les rôles.

### Contexte
Vous devez sécuriser une API de gestion de documents. Trois rôles existent : `admin`, `editor`, `viewer`.

### Consignes

1. **Authentification**
   - Implémenter un endpoint `POST /api/auth/login` qui retourne un JWT
   - Le JWT doit contenir : `userId`, `role`, `iat`, `exp`
   - Implémenter `POST /api/auth/refresh` avec rotation du refresh token

2. **Middleware d'authentification**
   - Vérifier le JWT dans le header `Authorization: Bearer <token>`
   - Décoder et attacher `req.user`
   - Retourner 401 si token manquant, 403 si invalide

3. **RBAC**
   - `admin` : toutes les opérations (CRUD + gestion des utilisateurs)
   - `editor` : créer, lire, modifier des documents
   - `viewer` : lire uniquement
   - Implémenter `authorize(...permissions)` middleware

4. **Endpoints à sécuriser**
   - `GET /api/documents` — lecture (viewer+)
   - `POST /api/documents` — création (editor+)
   - `PUT /api/documents/:id` — modification (editor+)
   - `DELETE /api/documents/:id` — suppression (admin)
   - `GET /api/admin/users` — liste des utilisateurs (admin)

5. **Sécurité supplémentaire**
   - Rate limiting : 100 req/min par IP, 1000 req/min par utilisateur authentifié
   - Validation Zod des entrées
   - Headers de sécurité (helmet)

### Livrables
- Un serveur Express/Fastify fonctionnel
- Tests d'intégration pour chaque endpoint
- Collection Postman/Insomnia

---

## TP 2 : Protection contre les Attaques Web (SQLi, XSS, CSRF)

**Objectif** : Sécuriser une application web existante vulnérable.

### Contexte
On vous fournit une application de blog contenant des vulnérabilités intentionnelles. Votre mission est de les corriger.

### Vulnérabilités à corriger

1. **SQL Injection** (3 instances)
   - Une raw query dans `getUserByEmail`
   - Une raw query dans `searchPosts`
   - Une requête dynamique dans `deletePost`

2. **XSS** (2 instances)
   - Stored XSS dans les commentaires
   - Reflected XSS dans le paramètre `?q=` de recherche

3. **CSRF** (2 instances)
   - Endpoint `POST /posts/create` sans protection
   - Endpoint `POST /posts/:id/delete` sans protection

4. **Headers manquants**
   - CSP
   - HSTS
   - X-Frame-Options
   - X-Content-Type-Options

### Consignes

1. Corriger chaque vulnérabilité documentée
2. Pour chaque correction, écrire un commentaire expliquant :
   - La vulnérabilité
   - L'impact potentiel
   - La correction appliquée
3. Ajouter des tests qui vérifient que la vulnérabilité n'est plus exploitable
4. Générer un rapport de sécurité avec les corrections

### Livrables
- Code corrigé avec commentaires
- Tests de sécurité
- Rapport de sécurité (markdown)
