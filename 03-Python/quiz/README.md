# Quiz — Python

**Q1. Que fait le GIL (Global Interpreter Lock) ?**
- [ ] Optimise la mémoire
- [x] Permet à un seul thread d'exécuter du bytecode à la fois
- [ ] Accélère les calculs
- [ ] Gère les imports

**Q2. Quel module Python permet le vrai parallélisme CPU ?**
- [ ] threading
- [x] multiprocessing
- [ ] asyncio
- [ ] concurrent.futures

**Q3. Quelle PEP introduit le GIL optionnel ?**
- [ ] PEP 554
- [ ] PEP 695
- [x] PEP 703
- [ ] PEP 484

**Q4. Quel framework ASGI FastAPI utilise-t-il en dessous ?**
- [ ] Django
- [x] Starlette
- [ ] Flask
- [ ] Sanic

**Q5. Quelle est la fonction correcte pour paralléliser des coroutines ?**
- [ ] asyncio.wait
- [ ] asyncio.gather
- [x] asyncio.gather
- [ ] asyncio.map

**Q6. Sur quoi est basée la validation Pydantic v2 ?**
- [ ] Python natif
- [x] Rust (pydantic-core)
- [ ] C++
- [ ] Cython

**Q7. Quel outil de packaging est le plus rapide actuellement ?**
- [ ] Poetry
- [ ] pip
- [x] uv
- [ ] Pipenv

**Q8. Comment exécuter une coroutine asyncio au niveau module ?**
- [ ] asyncio.start()
- [x] asyncio.run()
- [ ] asyncio.execute()
- [ ] asyncio.launch()

**Q9. Quel décorateur pytest permet de tester des coroutines ?**
- [ ] @pytest.mark.async
- [x] @pytest.mark.asyncio
- [ ] @pytest.mark.coroutine
- [ ] @pytest.mark.wait

**Q10. Quelle classe Pydantic valide une adresse email ?**
- [ ] EmailField
- [x] EmailStr
- [ ] Email
- [ ] ValidEmail

**Q11. Comment créer un context manager asynchrone ?**
- [ ] __enter__ / __exit__
- [x] __aenter__ / __aexit__
- [ ] async_enter / async_exit
- [ ] a_enter / a_exit

**Q12. Quel est le linter Python le plus rapide (écrit en Rust) ?**
- [ ] Flake8
- [x] Ruff
- [ ] Pylint
- [ ] Black

**Q13. Comment définir un type générique en Python 3.12+ ?**
- [ ] def foo(x: Type[T]) -> T
- [x] def foo[T](x: T) -> T
- [ ] def foo[T](x: Type[T]) -> T
- [ ] def foo(x: Generic[T]) -> T

**Q14. Quelle bibliothèque permet d'utiliser Django avec Pydantic ?**
- [ ] DRF
- [x] Ninja
- [ ] Django REST Framework
- [ ] Pydantic-Django

**Q15. Quel protocole ASGI Uvicorn implémente-t-il ?**
- [ ] WSGI
- [x] ASGI
- [ ] CGI
- [ ] SCGI

**Q16. Que permet le décorateur @cache (Python 3.9+) ?**
- [ ] Mettre en cache le résultat d'une fonction dans Redis
- [x] Mettre en cache le résultat d'une fonction en mémoire (LRU)
- [ ] Accélérer l'exécution
- [ ] Paralléliser automatiquement

**Q17. Quelle est la différence entre create_task et ensure_future ?**
- [ ] Aucune
- [x] create_task est plus spécifique (ne prend que des coroutines)
- [ ] ensure_future est plus rapide
- [ ] create_task est dépréciée

**Q18. Comment définir un champ optionnel Pydantic ?**
- [ ] name: str | None = None
- [x] name: Optional[str] = None
- [ ] name: str? = None
- [ ] name: str = None

**Q19. Que fait @model_validator(mode="after") ?**
- [ ] Valide avant le modèle
- [x] Valide après l'initialisation du modèle
- [ ] Valide le JSON
- [ ] Valide les champs un par un

**Q20. Quel serveur utiliser pour du async en production ?**
- [ ] Gunicorn + sync workers
- [x] Uvicorn avec workers
- [ ] Waitress
- [ ] Apache mod_wsgi
