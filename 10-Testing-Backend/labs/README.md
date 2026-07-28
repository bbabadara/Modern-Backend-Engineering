# TP — Testing Backend

## TP 1 : Suite de tests complète pour une API REST

**Objectif** : Mettre en place une suite de tests complète (unit, intégration, E2E, contrat) pour une API de gestion de tâches.

### Contexte
API de Todo List avec les endpoints suivants :
- `GET /api/todos` — liste des tâches
- `POST /api/todos` — créer une tâche
- `PUT /api/todos/:id` — mettre à jour
- `DELETE /api/todos/:id` — supprimer
- `PATCH /api/todos/:id/complete` — marquer comme complétée

### Consignes

1. **Tests unitaires** (Vitest)
   - Tester les services (création, validation, logique métier)
   - Tester les validateurs (Zod)
   - Tester les utilitaires (formatage, filtres)
   - Coverage minimum 90% sur les services

2. **Tests d'intégration** (Supertest + Testcontainers)
   - Tester chaque endpoint avec PostgreSQL réelle
   - Tester l'authentification (JWT valide/invalide)
   - Tester les cas d'erreur (404, 400, 401, 403)
   - Tester la pagination et le tri

3. **Tests de contrat** (Pact)
   - Définir un contrat consumer pour l'API Todos
   - Vérifier le contrat côté provider
   - Simuler les états "tâche existe", "tâche n'existe pas"

4. **Tests E2E** (Playwright)
   - Parcours complet : inscription → connexion → CRUD tâche → déconnexion
   - Tester les limites (tâche sans titre, pagination)

5. **Tests de charge** (k6)
   - 100 utilisateurs simultanés pendant 5 minutes
   - Seuil : p95 < 500ms, error rate < 1%

### Livrables
- Tous les tests dans `tests/`
- Script de test de charge `k6/load-test.js`
- Configuration CI/CD (GitHub Actions)
- Rapport de couverture

---

## TP 2 : TDD sur un module de paiement

**Objectif** : Développer un module de paiement en suivant la méthodologie TDD.

### Contexte
Vous devez implémenter un système de facturation avec les fonctionnalités suivantes :
- Calcul du prix TTC à partir du prix HT et du taux de TVA
- Application de réductions (pourcentage, montant fixe)
- Gestion des coupons promotionnels
- Validation des cartes de crédit (Luhn algorithm)
- Calcul des frais de livraison selon le poids et la destination

### Consignes

1. **Cycle TDD strict**
   - Pour chaque fonctionnalité, écrire d'abord le test qui échoue (RED)
   - Ensuite, implémenter le minimum pour passer le test (GREEN)
   - Enfin, refactoriser (REFACTOR)
   - Commiter après chaque cycle

2. **Fonctionnalités à implémenter dans l'ordre**
   ```
   Cycle 1 : calculateTotalHT(items) → somme des prix
   Cycle 2 : calculateTTC(ht, tvaRate) → ht * (1 + tvaRate)
   Cycle 3 : applyDiscount(amount, type, value) → remise %
   Cycle 4 : validateCoupon(code, userHistory) → coupon valide ou non
   Cycle 5 : calculateShipping(weight, zone) → frais de port
   Cycle 6 : validateCreditCard(number) → validité (Luhn)
   Cycle 7 : processPayment(order) → orchestration complète
   ```

3. **Exigences**
   - 100% de coverage sur le module métier
   - Tests nommés selon le pattern `should_[attendu]_when_[condition]`
   - Un seul test par `it()`
   - Utiliser des factories pour les données de test

### Livrables
- Module de paiement complet (TDD)
- Git log montrant les cycles RED/GREEN/REFACTOR
- Rapport de coverage > 95%
- Tests de mutation (Stryker) avec score > 80%
