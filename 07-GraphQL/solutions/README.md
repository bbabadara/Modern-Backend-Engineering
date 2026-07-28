# Solutions — GraphQL

## Solution TP 1 — Blog GraphQL API

### Structure finale
```
src/
  server.ts          — Apollo Server
  schema.ts          — TypeDefs
  resolvers/
    query.ts         — Query resolvers
    mutation.ts      — Mutation resolvers
    subscription.ts  — Subscription resolvers
    user.ts          — User resolvers (posts, reviews)
    post.ts          — Post resolvers (author, tags)
    comment.ts       — Comment resolvers
  loaders/
    index.ts         — DataLoader factory
    userLoader.ts
    postLoader.ts
    commentLoader.ts
  pubsub.ts          — PubSub instance
  context.ts         — Context factory
```

### DataLoaders
```typescript
export function createLoaders(db: PrismaClient) {
  return {
    user: new DataLoader(async (ids: readonly string[]) => {
      const users = await db.user.findMany({
        where: { id: { in: ids as string[] } },
      })
      const map = new Map(users.map(u => [u.id, u]))
      return ids.map(id => map.get(id) || null)
    }),

    postsByUser: new DataLoader(async (ids: readonly string[]) => {
      const posts = await db.post.findMany({
        where: { authorId: { in: ids as string[] } },
      })
      const map = new Map<string, typeof posts>()
      for (const post of posts) {
        const list = map.get(post.authorId) || []
        list.push(post)
        map.set(post.authorId, list)
      }
      return ids.map(id => map.get(id) || [])
    }),

    commentsByPost: new DataLoader(async (ids: readonly string[]) => {
      const comments = await db.comment.findMany({
        where: { postId: { in: ids as string[] } },
      })
      const map = new Map<string, typeof comments>()
      for (const comment of comments) {
        const list = map.get(comment.postId) || []
        list.push(comment)
        map.set(comment.postId, list)
      }
      return ids.map(id => map.get(id) || [])
    }),

    tagsByPost: new DataLoader(async (ids: readonly string[]) => {
      const postsTags = await db.post.findMany({
        where: { id: { in: ids as string[] } },
        include: { tags: true },
        select: { id: true, tags: true },
      })
      const map = new Map(postsTags.map(pt => [pt.id, pt.tags]))
      return ids.map(id => map.get(id) || [])
    }),
  }
}
```

### Résultats attendus
```
Sans DataLoader : 1 query posts + N queries author + M queries tags = N+M+1 queries
Avec DataLoader : 1 query posts + 1 query users + 1 query tags = 3 queries (quel que soit N)

Benchmark (100 posts) :
  Sans DataLoader : 201 queries, 450ms
  Avec DataLoader : 3 queries, 25ms
  Ratio : 18x plus rapide
```

---

## Solution TP 2 — Federation

### Démarrage
```bash
# Terminal 1
cd users-service && npm start  # :4001

# Terminal 2
cd posts-service && npm start  # :4002

# Terminal 3
cd reviews-service && npm start # :4003

# Terminal 4
cd gateway && npm start  # :4000
```

### Query fédérée
```graphql
query GetAllData {
  users {
    id
    name
    posts {
      title
      reviews {
        rating
        content
      }
    }
  }
  posts {
    id
    title
    author { name }
    reviews { rating }
  }
}
```

### Points clés
1. **@key** : clé d'entité partagée (doit être unique)
2. **@external** : champ défini dans un autre subgraph
3. **@requires** : champ qui dépend d'autres champs externes
4. **__resolveReference** : méthode pour récupérer une entité depuis sa clé
5. **Gateway** : compose le schéma via IntrospectAndCompose ou Apollo GraphOS
