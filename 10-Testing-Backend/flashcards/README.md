# Flashcards — Testing Backend

## 1. Pyramide des tests — Question
Quels sont les 3 niveaux de la pyramide des tests et leur proportion ?
<details><summary>Réponse</summary>70% Unit, 20% Integration, 10% E2E</details>

## 2. TDD — Question
Quelles sont les 3 étapes du cycle TDD ?
<details><summary>Réponse</summary>Red (test qui échoue) → Green (code minimal) → Refactor (amélioration)</details>

## 3. Pact — Question
À quoi servent les tests de contrat avec Pact ?
<details><summary>Réponse</summary>Vérifier que le contrat entre un consumer et un provider est respecté (CDC)</details>

## 4. k6 — Question
Quelle métrique k6 signifie "95% des requêtes doivent être plus rapides que 500ms" ?
<details><summary>Réponse</summary>`p(95) < 500`</details>

## 5. MSW — Question
Que signifie MSW et quel est son avantage ?
<details><summary>Réponse</summary>Mock Service Worker — intercepte les requêtes réseau au niveau service worker</details>

## 6. Test coverage — Question
Quel pourcentage de line coverage est recommandé ?
<details><summary>Réponse</summary>80% minimum</details>

## 7. Mutation testing — Question
Qu'est-ce que le mutation testing ?
<details><summary>Réponse</summary>Modifier le code (mutants) pour vérifier que les tests détectent les changements</details>

## 8. Mock vs Stub — Question
Quelle est la différence entre un mock et un stub ?
<details><summary>Réponse</summary>Stub : réponse prédéfinie. Mock : stub + vérification des interactions</details>

## 9. Test d'intégration — Question
Quel outil permet de lancer des BDD temporaires en Docker pour les tests ?
<details><summary>Réponse</summary>Testcontainers</details>

## 10. Flaky test — Question
Qu'est-ce qu'un test flaky ?
<details><summary>Réponse</summary>Un test non déterministe qui passe parfois et échoue parfois sans raison</details>

## 11. Supertest — Question
À quel type de test est destiné Supertest ?
<details><summary>Réponse</summary>Tests d'intégration et E2E d'API HTTP (Node.js)</details>

## 12. Coverage thresholds — Question
Quelles sont les 4 métriques de couverture ?
<details><summary>Réponse</summary>Lines, Branches, Functions, Statements</details>

## 13. Sharding — Question
Que signifie "sharding" dans le contexte des tests ?
<details><summary>Réponse</summary>Diviser les tests en plusieurs groupes pour les exécuter en parallèle</details>

## 14. Artillery — Question
Quel format de configuration utilise Artillery ?
<details><summary>Réponse</summary>YAML</details>

## 15. Testcontainers — Question
Quel protocole/driver Testcontainers utilise-t-il pour interagir avec Docker ?
<details><summary>Réponse</summary>Le socket Docker / Docker API</details>

## 16. BDD — Question
Que signifie BDD et quel outil est utilisé ?
<details><summary>Réponse</summary>Behavior-Driven Development — Cucumber, Gherkin syntax (Given/When/Then)</details>

## 17. CI/CD Test — Question
Quelles sont les 4 étapes typiques d'un pipeline CI/CD de test ?
<details><summary>Réponse</summary>Lint → Unit tests → Integration tests → Coverage → Deploy</details>

## 18. Parametrized test — Question
Quel décorateur Pytest permet de tester plusieurs cas en un seul test ?
<details><summary>Réponse</summary>@pytest.mark.parametrize</details>

## 19. HTTP Test — Question
Quelle méthode Supertest permet de tester une requête POST ?
<details><summary>Réponse</summary>request(app).post('/path').send(data).expect(201)</details>

## 20. Test isolation — Question
Quelle est la meilleure pratique pour isoler les tests qui touchent une base de données ?
<details><summary>Réponse</summary>Transaction rollback après chaque test (nettoyage automatique)</details>
