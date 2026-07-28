# Flashcards — GraphQL

**Carte 1**
**Face** : Quelle est la différence principale entre REST et GraphQL ?
**Dos** : REST : N endpoints, over/under-fetching. GraphQL : 1 endpoint, client choisit les champs

**Carte 2**
**Face** : Quels sont les 3 types d'opérations GraphQL ?
**Dos** : Query (lecture), Mutation (écriture), Subscription (temps réel)

**Carte 3**
**Face** : Qu'est-ce que le problème N+1 ?
**Dos** : Pour N parent, N+1 requêtes DB. DataLoader le résout en batchant les IDs

**Carte 4**
**Face** : Comment fonctionne DataLoader ?
**Dos** : Accumule les load() dans une frame, exécute batchLoadFn une fois, distribue les résultats

**Carte 5**
**Face** : Quelle est la structure de pagination recommandée ?
**Dos** : Connection pattern : edges (node + cursor) + pageInfo (hasNextPage, endCursor)

**Carte 6**
**Face** : Comment gérer les erreurs dans les mutations ?
**Dos** : Payload type avec champ errors[{field, message, code}]. Ne pas throw pour les erreurs métier

**Carte 7**
**Face** : Comment implémenter les Subscriptions ?
**Dos** : WebSocket via graphql-ws. PubSub pattern (Redis pour scale) + asyncIterator

**Carte 8**
**Face** : Qu'est-ce que la Federation GraphQL ?
**Dos** : Architecture microservices : chaque service expose un subgraph, gateway compose le supergraph

**Carte 9**
**Face** : Que fait @key dans Federation ?
**Dos** : Définit la clé d'entité partagée entre subgraphs (permet la jointure)

**Carte 10**
**Face** : Comment sécuriser une API GraphQL ?
**Dos** : Depth limit, complexity limit, rate limiting, auth directives, persisted queries

**Carte 11**
**Face** : Quelle est la différence entre Union et Interface ?
**Dos** : Interface = champs communs obligatoires. Union = pas de champs communs requis

**Carte 12**
**Face** : Comment fonctionne l'introspection GraphQL ?
**Dos** : Requête __schema ou __type. Permet de découvrir le schéma dynamiquement

**Carte 13**
**Face** : Que sont les Persisted Queries ?
**Dos** : Queries hashées connues du serveur. Sécurité + performance (pas besoin d'envoyer la query)

**Carte 14**
**Face** : Comment limiter le coût d'une requête ?
**Dos** : Query complexity analysis : chaque champ a un coût, limite globale (ex: 1000)

**Carte 15**
**Face** : Comment faire du caching dans GraphQL ?
**Dos** : ApolloServerPluginCacheControl + responseCachePlugin. Cache HTTP via Cache-Control

**Carte 16**
**Face** : Que sont les champs @external dans Federation ?
**Dos** : Champs définis dans un autre subgraph, référencés mais pas résolus localement

**Carte 17**
**Face** : Comment passer des arguments à un champ ?
**Dos** : Les args sont typés dans le schema. Accès via le 2e paramètre du resolver

**Carte 18**
**Face** : Quelle est la différence entre Scalar et Object ?
**Dos** : Scalar = type primitif (Int, String). Object = structure avec champs

**Carte 19**
**Face** : Comment tester une API GraphQL ?
**Dos** : Apollo Sandbox, GraphiQL, Altair. Tests automatisés avec des requêtes

**Carte 20**
**Face** : Que fait le resolver dans GraphQL ?
**Dos** : Fonction qui retourne la valeur pour un champ. Reçoit (parent, args, context, info)
