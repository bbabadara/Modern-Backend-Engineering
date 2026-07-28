# Labs — GraphQL

## TP 1 : API GraphQL avec Apollo Server + DataLoader

**Objectif** : Construire une API GraphQL pour un système de blog

### Modèle
```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  posts     Post[]
  comments  Comment[]
  createdAt DateTime @default(now())
}

model Post {
  id        String     @id @default(uuid())
  title     String
  content   String?
  published Boolean    @default(false)
  authorId  String
  author    User       @relation(fields: [authorId], references: [id])
  comments  Comment[]
  tags      Tag[]
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
}

model Comment {
  id        String   @id @default(uuid())
  content   String
  postId    String
  post      Post     @relation(fields: [postId], references: [id])
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  createdAt DateTime @default(now())
}

model Tag {
  id    String @id @default(uuid())
  name  String @unique
  posts Post[]
}
```

### Schéma GraphQL à implémenter
```graphql
type Query {
  posts(limit: Int, cursor: String, filter: PostFilter): PostConnection!
  post(id: ID!): Post
  users(limit: Int, cursor: String): UserConnection!
  user(id: ID!): User
  searchPosts(query: String!, limit: Int): [Post!]!
}

input PostFilter {
  published: Boolean
  tag: String
  authorId: String
  dateFrom: DateTime
  dateTo: DateTime
}

type Mutation {
  createPost(input: CreatePostInput!): PostPayload!
  updatePost(id: ID!, input: UpdatePostInput!): PostPayload!
  deletePost(id: ID!): DeletePayload!
  addComment(input: AddCommentInput!): CommentPayload!
}

type Subscription {
  postCreated: Post!
  commentAdded(postId: ID!): Comment!
}
```

### Tâches
1. Configurer Apollo Server 4 avec Prisma
2. Implémenter DataLoader pour résoudre N+1 (`author`, `comments`, `tags`)
3. Pagination cursor-based sur `posts` et `users`
4. Filtres avancés sur `posts` (published, tag, authorId, date range)
5. Mutations avec retour en payload (errors)
6. Subscription `postCreated` via PubSub
7. Validation des inputs (name ≥ 2 chars, email valide, title ≥ 1)
8. Tests avec Apollo Server integration testing

### Tests
```typescript
test('should fetch posts with author', async () => {
  const result = await server.executeOperation({
    query: `#graphql
      query GetPosts($limit: Int) {
        posts(limit: $limit) {
          edges {
            node {
              id
              title
              author { name }
            }
          }
        }
      }
    `,
    variables: { limit: 10 },
  })
  expect(result.body.kind === 'single' && result.body.singleResult.data?.posts).toBeDefined()
})
```

---

## TP 2 : Fédération de microservices GraphQL

**Objectif** : Créer une API fédérée avec 3 services

### Services
```
1. Users Service (:4001) — Utilisateurs
2. Posts Service (:4002) — Articles
3. Reviews Service (:4003) — Avis
```

### Gateway
```typescript
import { ApolloGateway, IntrospectAndCompose } from '@apollo/gateway'
import { ApolloServer } from '@apollo/server'

const gateway = new ApolloGateway({
  supergraphSdl: new IntrospectAndCompose({
    subgraphs: [
      { name: 'users', url: 'http://localhost:4001' },
      { name: 'posts', url: 'http://localhost:4002' },
      { name: 'reviews', url: 'http://localhost:4003' },
    ],
  }),
})

const server = new ApolloServer({ gateway })
const { url } = await startStandaloneServer(server, { listen: { port: 4000 } })
```

### Sous-graphes

**Users** :
```graphql
type User @key(fields: "id") {
  id: ID!
  name: String!
  email: String!
}
```

**Posts** :
```graphql
type Post @key(fields: "id") {
  id: ID!
  title: String!
  authorId: ID!
  author: User! @requires(fields: "authorId")
}

extend type User @key(fields: "id") {
  id: ID! @external
  posts: [Post!]!
}
```

**Reviews** :
```graphql
type Review @key(fields: "id") {
  id: ID!
  rating: Int!
  content: String!
  postId: ID!
  post: Post! @requires(fields: "postId")
  authorId: ID!
  author: User! @requires(fields: "authorId")
}

extend type Post @key(fields: "id") {
  id: ID! @external
  reviews: [Review!]!
}

extend type User @key(fields: "id") {
  id: ID! @external
  reviews: [Review!]!
}
```

### Requête fédérée
```graphql
{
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
}
```

### Livrables
- Apollo Server 4 avec DataLoaders
- Pagination, filtres, mutations
- Subscriptions WebSocket
- Architecture fédérée (3 subgraphs + 1 gateway)
- Tests d'intégration
- Documentation GraphQL (introspection)
