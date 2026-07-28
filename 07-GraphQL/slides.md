# GraphQL — Slides

## Slide 1 — GraphQL vs REST
```
GraphQL                    REST
─────────────────────────────────────
1 endpoint                 N endpoints
Client choisit les champs  Over/under-fetching
Typé fort                 Pas de typage
Introspection             Documentation externe
Subscription natif         WebSocket manuel
```

## Slide 2 — Schema
```graphql
type Query { ... }      ← Lecture
type Mutation { ... }   ← Écriture
type Subscription { ... } ← Temps réel
```
Types : Scalar, Object, Input, Enum, Union, Interface.

## Slide 3 — Resolver Chain
```
Query.users
  ↓ (retourne [User])
User.name       → resolver simple (champ du parent)
User.email      → resolver simple
User.posts      → resolver avec DataLoader
  ↓
Post.title
Post.author    → DataLoader (N+1 évité)
```

## Slide 4 — N+1 Problem
```
Sans DataLoader :
  SELECT * FROM users          → 1 query
  SELECT * FROM posts WHERE user_id = 1  → 1 query
  SELECT * FROM posts WHERE user_id = 2  → 1 query
  ... pour N utilisateurs → N queries

Avec DataLoader :
  SELECT * FROM users          → 1 query
  SELECT * FROM posts WHERE user_id IN (1,2,3) → 1 query
```

## Slide 5 — DataLoader
```
load(1) ─┐
load(2) ─┤── DataLoader ── batchLoadFn → une seule query DB
load(3) ─┘
              ↓
          [user1, user2, user3]  (même ordre)
```
Cache par requête (per request).

## Slide 6 — Mutations
```graphql
mutation {
  createUser(input: { name: "Alice", email: "alice@test.com" }) {
    user { id, name }
    errors { field, message }
  }
}
```
Retourner `payload` avec `errors` plutôt que throw.

## Slide 7 — Subscriptions
```
Client A ─── WebSocket ───┐
Client B ─── WebSocket ───┤── Apollo Server
Client C ─── WebSocket ───┘
                              ↓
                          PubSub (Redis)
                              ↓
                          Mutation → publish → broadcast
```

## Slide 8 — Apollo Server 4
```
ApolloServer
  ├── typeDefs + resolvers
  ├── plugins
  ├── context (per request)
  └── formatError
```

## Slide 9 — Federation
```
Gateway ──→ Users Service (:4001)
         ──→ Posts Service (:4002)
         ──→ Reviews Service (:4003)
```
Chaque service expose un subgraph.
Le gateway compose le supergraph.

## Slide 10 — Federation: @key
```graphql
# Users service
type User @key(fields: "id") {
  id: ID!
  name: String!
}

# Posts service
type Post @key(fields: "id") {
  id: ID!
  authorId: ID!
  author: User! @requires(fields: "authorId")
}

extend type User @key(fields: "id") {
  id: ID! @external
  posts: [Post!]!
}
```

## Slide 11 — Security
```
Depth limiting     : max 10 niveaux
Complexity limit   : max 1000 points
Rate limiting      : 100 req/min
Auth directives    : @auth(requires: ADMIN)
Persisted queries  : hash pré-approuvé
Timeout            : < 10s
```

## Slide 12 — Query Cost
```
Simple field   : 1 point
Nested field   : 1 + N points (N = nombre d'éléments)
List           : 1 * expectedSize
```
Limiter le coût total par requête.

## Slide 13 — Persisted Queries
```
1. Client envoie hash au lieu de la query
2. Serveur vérifie si hash connu
3. Si oui → exécute la query pré-approuvée
4. Si non → rejette
```
Avantage : sécurité, performance, pas d'injection.

## Slide 14 — Error Handling
```graphql
# Partial success (recommandé)
{
  "data": { "user": null },
  "errors": [
    { "message": "User not found",
      "extensions": { "code": "NOT_FOUND" } }
  ]
}
```

## Slide 15 — Best Practices
```
- Pagination : Connection pattern (edges/node/pageInfo)
- Mutations : Input + Payload (avec errors)
- DataLoader : toujours pour les relations
- Federation : pour microservices
- Security : depth + complexity + rate limit
- Persisted queries : en production
- Monitoring : Apollo Studio
```

## Slide 16 — Production Checklist
- [ ] DataLoader pour toutes les relations
- [ ] Depth limiting
- [ ] Query complexity analysis
- [ ] Rate limiting
- [ ] Authentication + Authorization
- [ ] Persisted queries
- [ ] Error formatting (pas de stack trace)
- [ ] Subscriptions avec WebSocket
- [ ] Apollo Studio / tracing
- [ ] Cache (response cache plugin)
