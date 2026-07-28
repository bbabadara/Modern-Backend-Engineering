# Références — Node.js

## Documentation officielle
- [Node.js API Docs](https://nodejs.org/api/) — Documentation complète
- [libuv Docs](https://docs.libuv.org/) — Bibliothèque C sous-jacente
- [V8 Developer Blog](https://v8.dev/) — JIT, GC, optimizations
- [Fastify Documentation](https://fastify.dev/) — Framework HTTP
- [Prisma Documentation](https://www.prisma.io/docs/) — ORM

## Livres
- **Node.js Design Patterns** — Mario Casciaro, Luciano Mammino (3e ed, 2025)
- **JavaScript: The Good Parts** — Douglas Crockford (2008, classique)
- **You Don't Know JS** — Kyle Simpson (série, 2014-2020)
- **Effective TypeScript** — Dan Vanderkam (2024, 2e ed)

## Outils recommandés
- **pnpm** : Gestionnaire de paquets (npm i -g pnpm)
- **tsx** : Exécution TypeScript (npm i -g tsx)
- **PM2** : Process manager pour production
- **Pino** : Logger structuré (intégré Fastify)
- **Vitest** : Test runner (compatible Vite)
- **Biome** : Linter + formateur (alternatif ESLint + Prettier)

## Articles clés
- [Node.js Event Loop Guide](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [libuv Design Overview](https://docs.libuv.org/en/v1.x/design.html)
- [V8: Behind the Scenes](https://blog.sessionstack.com/how-javascript-works-inside-the-v8-engine-1)
- [Fastify: The Complete Guide](https://www.fastify.io/docs/latest/Guides/Getting-Started/)

## Configuration TypeScript (Node 22)
```json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "noUncheckedIndexedAccess": true,
    "outDir": "dist",
    "sourceMap": true
  }
}
```

## npm scripts recommandés
```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "typecheck": "tsc --noEmit",
    "lint": "biome check src/",
    "format": "biome format --write src/",
    "test": "node --test src/**/*.test.ts",
    "test:watch": "node --test --watch src/**/*.test.ts",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts"
  }
}
```
