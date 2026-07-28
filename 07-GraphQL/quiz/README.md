# Quiz — GraphQL

**Q1. Quel problème résout DataLoader ?**
- [ ] La latence réseau
- [x] Le problème N+1
- [ ] L'authentification
- [ ] La mise en cache

**Q2. Comment s'appelle un seul endpoint GraphQL ?**
- [ ] GET /api
- [x] POST /graphql
- [ ] GET /graphql
- [ ] POST /api

**Q3. Quel est le type de base pour un identifiant unique ?**
- [ ] String
- [ ] Int
- [x] ID
- [ ] UUID

**Q4. Que signifie SDL ?**
- [x] Schema Definition Language
- [ ] Standard Data Language
- [ ] Schema Description Language
- [ ] Structured Data Language

**Q5. Quel pattern de pagination GraphQL utilise-t-il ?**
- [ ] Offset-based
- [x] Connection/Edges/Node
- [ ] Cursor-based simple
- [ ] Page-based

**Q6. Comment DataLoader évite-t-il le N+1 ?**
- [ ] En mettant en cache
- [x] En accumulant les IDs et en faisant un batch
- [ ] En parallélisant les requêtes
- [ ] En ignorant les relations

**Q7. Quel type GraphQL permet de définir des arguments complexes ?**
- [ ] Object
- [x] Input
- [ ] Scalar
- [ ] Union

**Q8. Qu'est-ce que la Federation GraphQL ?**
- [ ] Un pattern de caching
- [x] Une architecture microservices pour GraphQL
- [ ] Un type de mutation
- [ ] Un resolver spécial

**Q9. Quelle directive indique qu'un type est partagé entre sous-graphes ?**
- [ ] @share
- [x] @key
- [ ] @extends
- [ ] @external

**Q10. Comment limiter la profondeur d'une requête GraphQL ?**
- [ ] Timeout
- [x] depthLimit
- [ ] Rate limiting
- [ ] Query whitelist

**Q11. Quel est le format de retour d'une mutation recommandé ?**
- [ ] throw error
- [x] Payload avec errors
- [ ] null
- [ ] Boolean

**Q12. Comment implémenter des Subscriptions ?**
- [ ] HTTP polling
- [x] WebSocket
- [ ] Server-Sent Events
- [ ] Long polling

**Q13. Que fait @external dans Apollo Federation ?**
- [x] Marque un champ comme venant d'un autre subgraph
- [ ] Rend le champ privé
- [ ] Supprime le champ
- [ ] Exporte le champ

**Q14. Comment authentifier une requête GraphQL ?**
- [x] Dans le contexte (Authorization header)
- [ ] Dans le schéma
- [ ] Dans le resolver
- [ ] Dans la query

**Q15. Que sont les Persisted Queries ?**
- [ ] Des requêtes en cache
- [x] Des requêtes pré-approuvées identifiées par hash
- [ ] Des requêtes sauvegardées
- [ ] Des requêtes lentes

**Q16. Quel plugiciel Apollo permet le cache HTTP ?**
- [ ] ApolloServerPluginCacheControl
- [x] ApolloServerPluginCacheControl
- [ ] responseCachePlugin
- [ ] httpCachePlugin

**Q17. Que fait l'opération "mutation" ?**
- [ ] Lit les données
- [x] Modifie les données (CRUD)
- [ ] S'abonne à des événements
- [ ] Introspecte le schéma

**Q18. Quelle est la différence entre Union et Interface ?**
- [x] Interface a des champs communs, Union non
- [ ] Union a des champs communs
- [ ] Aucune différence
- [ ] Interface est pour les inputs

**Q19. Comment mesurer le coût d'une requête ?**
- [ ] En comptant les caractères
- [x] Query complexity analysis
- [ ] En mesurant le temps
- [ ] En comptant les champs

**Q20. Quel outil permet de visualiser les traces Apollo ?**
- [ ] GraphQL Playground
- [x] Apollo Studio
- [ ] GraphiQL
- [ ] Altair
