# Quiz — Node.js

**Q1. Combien de threads a le thread pool de libuv par défaut ?**
- [ ] 1
- [x] 4
- [ ] 8
- [ ] 12

**Q2. Dans quelle phase de l'event loop setImmediate est-il exécuté ?**
- [ ] timers
- [ ] poll
- [x] check
- [ ] close

**Q3. Que se passe-t-il avant chaque phase de l'event loop ?**
- [x] process.nextTick()
- [ ] setImmediate()
- [ ] setTimeout(fn, 0)
- [ ] readFile()

**Q4. Quel serialiseur JSON utilise Fastify ?**
- [ ] JSON.stringify
- [x] fast-json-stringify
- [ ] serialize-javascript
- [ ] json5

**Q5. Qu'est-ce qui cause une déoptimisation V8 ?**
- [ ] Utiliser let
- [ ] Appels polymorphes
- [x] Appels polymorphes
- [ ] Utiliser des flottants

**Q6. Quelle commande pnpm ajoute une dépendance dev ?**
- [ ] pnpm add
- [x] pnpm add -D
- [ ] pnpm install --dev
- [ ] pnpm dev-add

**Q7. Que fait pipeline() que pipe() ne fait pas ?**
- [x] Cleanup automatique et gestion d'erreurs
- [ ] Compression
- [ ] Chiffrement
- [ ] Buffering

**Q8. Quel est le hook Fastify exécuté juste avant le handler ?**
- [ ] onRequest
- [x] preHandler
- [ ] onSend
- [ ] preValidation

**Q9. Comment forcer la taille du thread pool libuv ?**
- [ ] process.env.LIBUV_THREADS
- [x] process.env.UV_THREADPOOL_SIZE
- [ ] process.env.V8_THREADS
- [ ] process.env.NODE_THREADS

**Q10. Que retourne cluster.isPrimary dans le processus principal ?**
- [ ] false
- [ ] undefined
- [x] true
- [ ] null

**Q11. Quelle est la particularité des allocations Buffer < 8KB ?**
- [ ] Elles sont lentes
- [ ] Elles sont en mémoire partagée
- [x] Elles sont poolées
- [ ] Elles sont chiffrées

**Q12. Quel est l'avantage de pnpm sur npm ?**
- [ ] Plus de fonctionnalités
- [x] Économie d'espace disque (hard links)
- [ ] Moins de bugs
- [ ] Plus simple

**Q13. Que signifie Orinoco dans V8 ?**
- [ ] Le compilateur JIT
- [x] Le garbage collector
- [ ] Le parser
- [ ] L'interpréteur

**Q14. Quel module natif Node 22 permet de tester sans bibliothèque externe ?**
- [ ] node:test
- [x] node:test
- [ ] node:assert
- [ ] node:bench

**Q15. Comment capturer une erreur dans un middleware Express ?**
- [ ] try/catch dans le handler
- [ ] next(err)
- [x] next(err)
- [ ] errorHandler(err)

**Q16. Que fait un Transform stream ?**
- [ ] Lit des données
- [ ] Écrit des données
- [x] Lit et transforme des données
- [ ] Lit et écrit

**Q17. Quelle propriété de Error permet de chaîner les erreurs ?**
- [ ] .stack
- [x] .cause
- [ ] .chain
- [ ] .previous

**Q18. Quel est le logger intégré dans Fastify ?**
- [ ] Winston
- [x] Pino
- [ ] Bunyan
- [ ] Morgan

**Q19. Quelle fonction V8 réduit la mémoire heap de 40% ?**
- [ ] Inline caching
- [ ] Hidden classes
- [x] Pointer compression
- [ ] Scavenge

**Q20. Que fait AbortController en Node.js ?**
- [ ] Redémarre le serveur
- [x] Annule des opérations asynchrones
- [ ] Contrôle la mémoire
- [ ] Gère les threads
