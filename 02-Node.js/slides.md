# Node.js — Slides

## Slide 1 — Node.js Architecture
```
V8 Engine  ←  JS Code
    ↓
libuv (C library)
    ↓
 epoll/kqueue/IOCP  +  Thread Pool (4)
```

## Slide 2 — Event Loop Phases
```
nextTick → Promise → timers → pending → poll → check → close
```
**Règle** : nextTick > Promise > setTimeout(fn,0) > setImmediate

## Slide 3 — V8 Pipeline
```
Source → Parser → AST → Ignition (bytecode)
                            ↓ hot?
                        TurboFan (JIT)
```
Deoptimization = retour à bytecode (coûteux)

## Slide 4 — Fastify vs Express
```
Express : req → res (1 file)
Fastify : req → validation → handler → serialization → res
```
Fastify 3x + rapide grâce au JSON Schema serialization.

## Slide 5 — Fastify Hooks Chain
```
onRequest → preValidation → preHandler → handler → onSend → onResponse
     ↓ error                    ↓ error                  ↓ error
  errorHandler (preSerialization si erreur validation)
```

## Slide 6 — Stream Pipeline
```javascript
pipeline(
  readable,      // source: fs.createReadStream
  transform,     // ex: zlib.createGzip
  writable,      // destination: fs.createWriteStream
)
```
Avantages pipe : backpressure, cleanup automatique.

## Slide 7 — Cluster Mode
```
Primary (PID 1)
  ├── Worker 1 (CPU 0) ──┐
  ├── Worker 2 (CPU 1) ──┤ Shared :3000
  ├── Worker 3 (CPU 2) ──┤
  └── Worker 4 (CPU 3) ──┘
```
**Graceful shutdown** : SIGTERM → server.close() → exit(0)

## Slide 8 — Error Handling
```
Operational errors  → AppError (statusCode, code, message)
Programmer errors   → crash (uncaughtException)
Unhandled Rejection → log + exit(1)
```
**Rule** : catch async errors, or they disappear.

## Slide 9 — Node 22 Features
- `Promise.withResolvers()` — créer Promise sans exécuteur
- `Error.cause` — chaînage d'erreurs
- `Set.union/intersection/difference` — opérations ensemblistes
- WebSocket client natif — plus besoin de `ws`
- SQLite intégré (experimental) — `node:sqlite`

## Slide 10 — Memory Management
```
Memory → Young Gen (Scavenge) → Old Gen (Mark-Sweep-Compact)
                                  ↓ (promotion)
                             Old Space
```
- **Pointer compression** : -40% heap memory
- **Detached DOM** : attention aux closures
- **WeakRef** pour caches

## Slide 11 — npm vs pnpm
```
npm:  node_modules/express → flat (hoisted)
pnpm: node_modules/.pnpm/express@4.18 → hard links
      .pnpm/express@4.18/node_modules/express
      .pnpm/express@4.18/node_modules/body-parser
```
pnpm : économise disque, strict, rapide.

## Slide 12 — libuv Thread Pool
```javascript
UV_THREADPOOL_SIZE=8  // défaut 4
// Utilisé par: crypto.pbkdf2, fs, DNS, zlib
// PAS utilisé par: HTTP, TCP (event loop)
```

## Slide 13 — Buffer Pooling
```
Buffer.alloc > 8KB  → nouveau ArrayBuffer
Buffer.alloc ≤ 8KB  → pool (slab allocator)
```
Réutilise la mémoire pour les petits buffers.

## Slide 14 — Async patterns evolution
```
2009: Callbacks (callback hell)
2012: Promises (bluebird)
2015: async/await (ES7)
2020: AbortController (cancellation)
2023: Async context (AsyncLocalStorage)
```

## Slide 15 — Express vs Fastify performance
| Test | Express | Fastify |
|------|---------|---------|
| JSON serialization | 25k req/s | 80k req/s |
| Validation | Joi (6k) | Schema (40k) |
| Static files | 15k | 50k |

## Slide 16 — Production Checklist
- [ ] Graceful shutdown (SIGTERM handler)
- [ ] Worker count = CPU cores
- [ ] Clustering ou PM2
- [ ] Logger structuré (Pino)
- [ ] Error boundary global
- [ ] Request timeouts
- [ ] Rate limiting
- [ ] Health check endpoint
- [ ] Metrics (Prometheus)
- [ ] Source maps (production debugging)
