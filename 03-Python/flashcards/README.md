# Flashcards — Python

**Carte 1**
**Face** : Qu'est-ce que le GIL ?
**Dos** : Mutex CPython qui empêche l'exécution parallèle de bytecode par plusieurs threads

**Carte 2**
**Face** : Comment contourner le GIL pour du CPU-bound ?
**Dos** : multiprocessing (Pool), C extensions (numpy), JIT (numba), subinterpreters

**Carte 3**
**Face** : Quelle est la différence entre asyncio.gather et asyncio.wait ?
**Dos** : gather retourne les résultats dans l'ordre, wait retourne done/pending sets

**Carte 4**
**Face** : Comment créer une Task asyncio ?
**Dos** : task = asyncio.create_task(my_coroutine())

**Carte 5**
**Face** : Que fait await dans asyncio ?
**Dos** : Donne la main à l'event loop jusqu'à ce que l'awaitable soit résolu

**Carte 6**
**Face** : Quelle est la différence entre FastAPI et Django ?
**Dos** : FastAPI : async, Pydantic, microservice. Django : batteries included, admin, ORM mature

**Carte 7**
**Face** : Comment valider une adresse email avec Pydantic ?
**Dos** : email: EmailStr (nécessite pydantic[email])

**Carte 8**
**Face** : Qu'est-ce que le pattern Repository ?
**Dos** : Abstraction entre la couche métier et la persistance (générique, remplaçable)

**Carte 9**
**Face** : Comment faire de l'injection de dépendances dans FastAPI ?
**Dos** : Dépendre d'une fonction qui yield la ressource, utiliser Annotated[T, Depends(...)]

**Carte 10**
**Face** : Quel est l'équivalent de __enter__/__exit__ en async ?
**Dos** : __aenter__ / __aexit__ (context manager asynchrone)

**Carte 11**
**Face** : Comment définir un type générique en Python 3.12+ ?
**Dos** : def func[T](x: T) -> T: (PEP 695)

**Carte 12**
**Face** : Quelle est la différence entre TypedDict et BaseModel ?
**Dos** : TypedDict : dict typé (runtime minimal). BaseModel : validation, sérialization, JSON Schema

**Carte 13**
**Face** : Comment optimiser une classe avec beaucoup d'instances ?
**Dos** : __slots__ = ('field1', 'field2') — évite le dict d'instance

**Carte 14**
**Face** : Que fait @lru_cache sur une fonction ?
**Dos** : Cache les résultats en mémoire (LRU eviction). Utile pour fonctions pures

**Carte 15**
**Face** : Quelle est la différence entre Poetry et uv ?
**Dos** : Poetry : Python, mature. uv : Rust, 10-100x plus rapide

**Carte 16**
**Face** : Comment exécuter une fonction asynchrone au lancement ?
**Dos** : asyncio.run(main()) — crée l'event loop, exécute, ferme

**Carte 17**
**Face** : Que permet asyncio.TaskGroup ? (Python 3.11+)
**Dos** : Groupe de tasks avec gestion structurée de concurrence et annulation

**Carte 18**
**Face** : Comment faire du profiling sans modifier le code ?
**Dos** : py-spy (sampling), Scalene (CPU+GPU+memory)

**Carte 19**
**Face** : Quelle est la différence entre WSGI et ASGI ?
**Dos** : WSGI : synchrone (un appel à la fois). ASGI : asynchrone (plusieurs appels simultanés)

**Carte 20**
**Face** : Que signifie le décorateur @override (PEP 698) ?
**Dos** : Indique qu'une méthode redéfinit une méthode parente. Vérification statique par mypy
