# Quiz — API REST

**Q1. Quelle méthode HTTP est idempotente ?**
- [ ] POST
- [x] PUT
- [ ] PATCH
- [ ] Toutes

**Q2. Quelle méthode HTTP est safe ?**
- [x] GET
- [ ] POST
- [ ] PUT
- [ ] DELETE

**Q3. Quel status code pour une création réussie ?**
- [ ] 200
- [x] 201
- [ ] 202
- [ ] 204

**Q4. Quel status code pour une validation échouée ?**
- [ ] 400
- [ ] 404
- [x] 422
- [ ] 500

**Q5. Que signifie HATEOAS ?**
- [x] Hypermedia As The Engine Of Application State
- [ ] Hypertext And Transfer Engine Of Application State
- [ ] High Availability Through Efficient Object Access
- [ ] HTTP Application Transfer Extension

**Q6. Quel header permet le cache conditionnel ?**
- [ ] Cache-Control
- [x] ETag
- [ ] Last-Modified
- [ ] Expires

**Q7. Quel status code retourne 304 Not Modified ?**
- [ ] Quand la ressource n'existe pas
- [x] Quand l'ETag correspond
- [ ] Quand le body est vide
- [ ] Quand le cache est plein

**Q8. Quelle directive Cache-Control empêche tout cache ?**
- [ ] public
- [ ] private
- [x] no-store
- [ ] must-revalidate

**Q9. Dans quel niveau du Richardson Maturity Model se trouve HATEOAS ?**
- [ ] Level 0
- [ ] Level 1
- [ ] Level 2
- [x] Level 3

**Q10. Quel pattern de pagination est le plus performant pour de grands volumes ?**
- [ ] Offset-based
- [x] Cursor-based
- [ ] Page-based
- [ ] Random

**Q11. Comment exprimer un tri décroissant ?**
- [ ] sort=created_at:desc
- [x] sort=-created_at
- [ ] sort=!created_at
- [ ] sort=desc(created_at)

**Q12. Quel header permet l'idempotence des POST ?**
- [ ] X-Request-Id
- [x] Idempotency-Key
- [ ] X-Idempotent
- [ ] Idempotent-Token

**Q13. Quel status code indique "Too Many Requests" ?**
- [ ] 400
- [ ] 503
- [x] 429
- [ ] 409

**Q14. Quelle RFC définit le format Problem Details for HTTP APIs ?**
- [ ] RFC 7231
- [x] RFC 7807
- [ ] RFC 7540
- [ ] RFC 9114

**Q15. Comment versionner une API publiquement ?**
- [ ] Uniquement via headers
- [x] Dans le path (/v1/users)
- [ ] Dans le domain (v1.api.com)
- [ ] Pas de versioning

**Q16. Quel status code pour une ressource supprimée définitivement ?**
- [ ] 404
- [x] 410
- [ ] 204
- [ ] 301

**Q17. Quel header indique les méthodes autorisées ?**
- [ ] Allow
- [x] Allow
- [ ] Methods
- [ ] Access-Control-Allow-Methods

**Q18. Que signifie "stateless" dans REST ?**
- [x] Chaque requête contient tout le contexte nécessaire
- [ ] Le serveur n'a pas d'état
- [ ] Les données sont éphémères
- [ ] Le client ne stocke rien

**Q19. Quel status code pour un service temporairement indisponible ?**
- [ ] 500
- [ ] 502
- [x] 503
- [ ] 504

**Q20. Quelle spécification décrit le format des APIs REST ?**
- [ ] WSDL
- [ ] RAML
- [x] OpenAPI
- [ ] GraphQL
