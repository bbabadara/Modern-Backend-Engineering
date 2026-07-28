# Flashcards — Node.js

**Carte 1**
**Face** : Quelles sont les 6 phases de l'event loop ?
**Dos** : timers, pending callbacks, idle/prepare, poll, check, close

**Carte 2**
**Face** : Quelle est la différence entre process.nextTick et setImmediate ?
**Dos** : nextTick s'exécute avant chaque phase (prioritaire), setImmediate est dans la phase check

**Carte 3**
**Face** : Qu'est-ce que libuv ?
**Dos** : Bibliothèque C qui implémente l'event loop, le thread pool, et les I/O asynchrones

**Carte 4**
**Face** : Comment fonctionne le JSON Schema serialization de Fastify ?
**Dos** : Génère une fonction de serialization dédiée pour chaque schéma → 2-3x plus rapide

**Carte 5**
**Face** : Que sont les hidden classes V8 ?
**Dos** : Cartes internes qui décrivent la structure des objets (permet l'optimisation JIT)

**Carte 6**
**Face** : Quelle est la différence entre un stream flowing et paused ?
**Dos** : Flowing : data events automatiques. Paused : read() manuel

**Carte 7**
**Face** : Pourquoi préférer pipeline() à pipe() ?
**Dos** : pipeline() gère le cleanup et forwarde les erreurs automatiquement

**Carte 8**
**Face** : Comment fonctionne le cluster mode Node.js ?
**Dos** : Primary fork N workers qui partagent le même port via round-robin ou SO_REUSEPORT

**Carte 9**
**Face** : Que fait le garbage collector Scavenge ?
**Dos** : Collecte la young generation par copying (survivors → old generation)

**Carte 10**
**Face** : Comment gérer une erreur async dans Express ?
**Dos** : asyncHandler wrapper qui attrape l'erreur et appelle next(err)

**Carte 11**
**Face** : Que permet Promise.withResolvers() ?
**Dos** : Créer une Promise avec resolve/reject accessibles de l'extérieur

**Carte 12**
**Face** : Comment pnpm économise-t-il de l'espace disque ?
**Dos** : Hard links vers un store global. Isolation via .pnpm directory

**Carte 13**
**Face** : Quelle est la différence entre Duplex et Transform ?
**Dos** : Duplex = Readable + Writable. Transform = Duplex qui transforme les données

**Carte 14**
**Face** : Que sont les opérations monomorphic vs polymorphic dans V8 ?
**Dos** : Monomorphic : un seul type → JIT optimisé. Polymorphic : plusieurs types → déoptimization

**Carte 15**
**Face** : Comment faire un graceful shutdown en cluster ?
**Dos** : SIGTERM → chaque worker ferme server et exit → primary refork

**Carte 16**
**Face** : Qu'est-ce que le middleware pattern ?
**Dos** : Chaîne de fonctions (req, res, next) où chaque fonction peut passer au suivant

**Carte 17**
**Face** : Que fait preSerialization dans Fastify ?
**Dos** : Hook exécuté après le handler mais avant la sérialisation du payload

**Carte 18**
**Face** : Comment définir un timeout de requête dans Fastify ?
**Dos** : app.addHook('onRequest', (req, reply) => reply.raw.setTimeout(30000))

**Carte 19**
**Face** : Que retourne import.meta.dirname ?
**Dos** : Le répertoire du module courant (équivalent de __dirname en ESM)

**Carte 20**
**Face** : Quelle est l'utilité de AsyncLocalStorage ?
**Dos** : Stockage contextuel asynchrone (équivalent des thread-local storage)
