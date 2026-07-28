# Flashcards — Go

**Carte 1**
**Face** : Quelle est la différence entre goroutine et thread ?
**Dos** : Goroutine : 2KB stack, M:N scheduler, coopératif. Thread : 1MB+ stack, OS scheduler, préemptif

**Carte 2**
**Face** : Comment fonctionne le Go scheduler ?
**Dos** : GMP model : Goroutines multiplexées sur threads via Processors. Work stealing entre P

**Carte 3**
**Face** : Différence entre channel buffered et unbuffered ?
**Dos** : Unbuffered : synchrone (bloque jusqu'à réception). Buffered : asynchrone (taille fixe)

**Carte 4**
**Face** : Que fait select avec plusieurs channels ?
**Dos** : Bloque jusqu'à ce qu'un channel soit prêt. Si plusieurs, choix aléatoire

**Carte 5**
**Face** : Comment faire un timeout avec select ?
**Dos** : case <-time.After(5 * time.Second): return timeout error

**Carte 6**
**Face** : Que sont les Path Values dans Go 1.22+ ?
**Dos** : Paramètres d'URL dans les routes : mux.HandleFunc("GET /users/{id}", handler)

**Carte 7**
**Face** : Comment composer des middlewares en Go ?
**Dos** : Middleware = func(http.Handler) http.Handler. Chaînage en boucle inversée

**Carte 8**
**Face** : Quelle est la philosophie des interfaces Go ?
**Dos** : "Accept interfaces, return structs". Petites interfaces (1-3 méthodes). Satisfaction implicite

**Carte 9**
**Face** : Comment gérer les erreurs avec wrapping ?
**Dos** : fmt.Errorf("context: %w", err). Vérifier avec errors.Is (sentinelle) ou errors.As (type)

**Carte 10**
**Face** : Comment optimiser les allocations en Go ?
**Dos** : sync.Pool, strings.Builder, pre-alloc slices, éviter interfaces hot path

**Carte 11**
**Face** : Que fait errors.Join() ?
**Dos** : Combine plusieurs erreurs en une seule (Go 1.20+)

**Carte 12**
**Face** : Comment cross-compiler Go ?
**Dos** : GOOS=linux GOARCH=amd64 go build. CGO_ENABLED=0 pour statique

**Carte 13**
**Face** : Que fait le race detector ?
**Dos** : Détecte les data races (accès concurrent non synchronisés). go test -race

**Carte 14**
**Face** : Comment implémenter le pattern Repository en Go ?
**Dos** : Interface UserRepository avec méthodes CRUD. Implémentation PostgresUserRepository

**Carte 15**
**Face** : Que sont les functional options ?
**Dos** : Pattern de configuration : type Option func(*Server). Variadique dans NewServer

**Carte 16**
**Face** : Comment propager un timeout dans une chaîne d'appels ?
**Dos** : context.WithTimeout(parent, 5s). Vérifier ctx.Done() dans select

**Carte 17**
**Face** : Quelle est la différence entre panic et error ?
**Dos** : Error = attendue (retournée). Panic = exceptionnelle (stack trace, crash)

**Carte 18**
**Face** : Comment faire un pipeline de données en Go ?
**Dos** : generator → filter → transform → output. Chaque étape est un channel

**Carte 19**
**Face** : Comment mesurer la performance Go ?
**Dos** : pprof (CPU/memory), trace (scheduler), bench (benchmarks), -race (data race)

**Carte 20**
**Face** : Que fait le flag -ldflags="-s -w" ?
**Dos** : Strip debug symbols (-s) et DWARF table (-w) → binaire -30% plus petit
