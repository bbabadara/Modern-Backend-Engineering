# Exemples — GraphQL

## 1. Apollo Server complet

```typescript
import { ApolloServer } from '@apollo/server'
import { startStandaloneServer } from '@apollo/server/standalone'
import { PrismaClient } from '@prisma/client'
import DataLoader from 'dataloader'

const prisma = new PrismaClient()

// TypeDefs
const typeDefs = `#graphql
  type Query {
    users(limit: Int, cursor: String): UserConnection!
    user(id: ID!): User
    posts(limit: Int, cursor: String): PostConnection!
    post(id: ID!): Post
  }

  type Mutation {
    createUser(input: CreateUserInput!): UserPayload!
    updateUser(id: ID!, input: UpdateUserInput!): UserPayload!
    deleteUser(id: ID!): DeleteUserPayload!
    createPost(input: CreatePostInput!): PostPayload!
  }

  type User {
    id: ID!
    name: String!
    email: String!
    posts(limit: Int, cursor: String): PostConnection!
    createdAt: DateTime!
  }

  type Post {
    id: ID!
    title: String!
    content: String
    published: Boolean!
    author: User!
    tags: [Tag!]!
    createdAt: DateTime!
  }

  type Tag {
    id: ID!
    name: String!
    posts: [Post!]!
  }

  type UserConnection {
    edges: [UserEdge!]!
    pageInfo: PageInfo!
  }

  type UserEdge {
    node: User!
    cursor: String!
  }

  type PostConnection {
    edges: [PostEdge!]!
    pageInfo: PageInfo!
  }

  type PostEdge {
    node: Post!
    cursor: String!
  }

  type PageInfo {
    hasNextPage: Boolean!
    endCursor: String
  }

  type UserPayload {
    user: User
    errors: [UserError!]
  }

  type UserError {
    field: String!
    message: String!
    code: String!
  }

  type DeleteUserPayload {
    deletedId: ID
    errors: [UserError!]
  }

  type PostPayload {
    post: Post
    errors: [PostError!]
  }

  type PostError {
    field: String!
    message: String!
    code: String!
  }

  input CreateUserInput {
    name: String!
    email: String!
  }

  input UpdateUserInput {
    name: String
    email: String
  }

  input CreatePostInput {
    title: String!
    content: String
    authorId: ID!
    tags: [String!]
  }

  scalar DateTime
`

// DataLoaders
function createLoaders() {
  return {
    userLoader: new DataLoader(async (ids: readonly string[]) => {
      const users = await prisma.user.findMany({
        where: { id: { in: ids as string[] } },
      })
      const userMap = new Map(users.map(u => [u.id, u]))
      return ids.map(id => userMap.get(id) || null)
    }),

    postsByUserLoader: new DataLoader(async (userIds: readonly string[]) => {
      const posts = await prisma.post.findMany({
        where: { authorId: { in: userIds as string[] } },
        include: { tags: true },
      })
      const grouped = new Map<string, typeof posts>()
      for (const post of posts) {
        const list = grouped.get(post.authorId) || []
        list.push(post)
        grouped.set(post.authorId, list)
      }
      return userIds.map(id => grouped.get(id) || [])
    }),

    tagsLoader: new DataLoader(async (ids: readonly string[]) => {
      const tags = await prisma.tag.findMany({
        where: { id: { in: ids as string[] } },
      })
      const tagMap = new Map(tags.map(t => [t.id, t]))
      return ids.map(id => tagMap.get(id) || null)
    }),
  }
}

// Resolvers
const resolvers = {
  DateTime: {
    serialize: (date: Date) => date.toISOString(),
    parseValue: (value: string) => new Date(value),
  },

  Query: {
    users: async (_, { limit = 20, cursor }, { db }) => {
      const users = await db.user.findMany({
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        orderBy: { createdAt: 'desc' },
      })

      const hasNextPage = users.length > limit
      if (hasNextPage) users.pop()
      const edges = users.map(u => ({ node: u, cursor: u.id }))

      return {
        edges,
        pageInfo: {
          hasNextPage,
          endCursor: edges.length > 0 ? edges[edges.length - 1].cursor : null,
        },
      }
    },

    user: async (_, { id }, { db }) => {
      return db.user.findUnique({ where: { id } })
    },

    posts: async (_, { limit = 20, cursor }, { db }) => {
      const posts = await db.post.findMany({
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        orderBy: { createdAt: 'desc' },
      })

      const hasNextPage = posts.length > limit
      if (hasNextPage) posts.pop()
      const edges = posts.map(p => ({ node: p, cursor: p.id }))

      return {
        edges,
        pageInfo: { hasNextPage, endCursor: edges[edges.length - 1]?.cursor },
      }
    },
  },

  User: {
    posts: async (parent, { limit = 10, cursor }, { loaders }) => {
      const posts = await loaders.postsByUserLoader.load(parent.id)
      // Pas de DataLoader si pagination variable
      // Fallback : requête directe
      const filtered = cursor
        ? posts.filter(p => p.id > cursor)
        : posts
      const sliced = filtered.slice(0, limit)

      return {
        edges: sliced.map(p => ({ node: p, cursor: p.id })),
        pageInfo: { hasNextPage: filtered.length > limit, endCursor: sliced[sliced.length - 1]?.id },
      }
    },
  },

  Post: {
    author: async (parent, _, { loaders }) => {
      return loaders.userLoader.load(parent.authorId)
    },
  },

  Mutation: {
    createUser: async (_, { input }, { db }) => {
      const errors: Array<{ field: string; message: string; code: string }> = []

      if (!input.name || input.name.length < 2) {
        errors.push({ field: 'name', message: 'Name must be at least 2 characters', code: 'INVALID' })
      }

      const existing = await db.user.findUnique({ where: { email: input.email } })
      if (existing) {
        errors.push({ field: 'email', message: 'Email already exists', code: 'CONFLICT' })
      }

      if (errors.length > 0) return { user: null, errors }

      const user = await db.user.create({ data: input })
      return { user, errors: [] }
    },

    deleteUser: async (_, { id }, { db }) => {
      try {
        await db.user.delete({ where: { id } })
        return { deletedId: id, errors: [] }
      } catch {
        return { deletedId: null, errors: [{ field: 'id', message: 'User not found', code: 'NOT_FOUND' }] }
      }
    },
  },
}

// Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
  formatError: (formattedError) => {
    if (formattedError.extensions?.code === 'INTERNAL_SERVER_ERROR') {
      return { message: 'Internal server error' }
    }
    return formattedError
  },
})

const { url } = await startStandaloneServer(server, {
  context: async ({ req }) => {
    const token = req.headers.authorization?.replace('Bearer ', '')
    const user = token ? await verifyToken(token) : null
    return {
      db: prisma,
      user,
      loaders: createLoaders(),
    }
  },
  listen: { port: 4000 },
})

console.log(`Server ready at ${url}`)
```

## 2. Federation subgraph

```typescript
// users-subgraph.ts
import { buildSubgraphSchema } from '@apollo/subgraph'
import { ApolloServer } from '@apollo/server'
import { startStandaloneServer } from '@apollo/server/standalone'

const typeDefs = `#graphql
  extend type Query {
    users: [User!]!
    user(id: ID!): User
  }

  type User @key(fields: "id") {
    id: ID!
    name: String!
    email: String!
  }
`

const resolvers = {
  Query: {
    users: () => prisma.user.findMany(),
    user: (_, { id }) => prisma.user.findUnique({ where: { id } }),
  },
  User: {
    __resolveReference: (ref) => prisma.user.findUnique({ where: { id: ref.id } }),
  },
}

const server = new ApolloServer({
  schema: buildSubgraphSchema({ typeDefs, resolvers }),
})

await startStandaloneServer(server, { listen: { port: 4001 } })
```

## 3. Requêtes GraphQL

```graphql
# Query avec pagination
{
  users(limit: 10, cursor: null) {
    edges {
      node {
        id
        name
        email
        posts(limit: 5) {
          edges {
            node {
              title
              tags { name }
            }
          }
        }
      }
      cursor
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}

# Mutation avec payload
mutation CreateUser($input: CreateUserInput!) {
  createUser(input: $input) {
    user {
      id
      name
      email
    }
    errors {
      field
      message
      code
    }
  }
}

# Variables
{
  "input": {
    "name": "Alice",
    "email": "alice@test.com"
  }
}

# Mutation avec erreur
mutation {
  createUser(input: { name: "A", email: "invalid" }) {
    user { id }
    errors { field message }
  }
}
# Réponse :
# {
#   "data": {
#     "createUser": {
#       "user": null,
#       "errors": [
#         { "field": "name", "message": "Name must be at least 2 characters" },
#         { "field": "email", "message": "Invalid email format" }
#       ]
#     }
#   }
# }

# Fragment
fragment UserFields on User {
  id
  name
  email
  createdAt
}

query GetUsers {
  users {
    edges {
      node {
        ...UserFields
      }
    }
  }
}
```
