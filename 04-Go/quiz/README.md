# Quiz — Go

**Q1. Quelle est la taille initiale de la stack d'une goroutine ?**
- [ ] 1 KB
- [x] 2 KB
- [ ] 4 KB
- [ ] 8 KB

**Q2. Combien de threads OS le scheduler Go utilise-t-il par défaut ?**
- [ ] 1
- [x] GOMAXPROCS (nombre de cœurs)
- [ ] 4
- [ ] 8

**Q3. Que signifie M dans le modèle GMP ?**
- [ ] Memory
- [x] Machine (thread OS)
- [ ] Module
- [ ] Message

**Q4. Que se passe-t-il si on envoie sur un channel fermé ?**
- [ ] Rien
- [ ] La goroutine se bloque
- [x] Panique
- [ ] Retourne une valeur zero

**Q5. Que retourne val, ok := <-ch si le channel est fermé ?**
- [ ] Panique
- [x] Valeur zéro, false
- [ ] nil, true
- [ ] La dernière valeur, false

**Q6. Comment sélectionner un channel prêt parmi plusieurs ?**
- [ ] switch
- [x] select
- [ ] choose
- [ ] pick

**Q7. Quelle fonction Go permet d'ajouter un timeout à un select ?**
- [ ] time.Sleep
- [x] time.After
- [ ] time.Timer
- [ ] time.Deadline

**Q8. Comment obtenir un path parameter en Go 1.22+ ?**
- [ ] r.URL.Query().Get("id")
- [ ] r.PathValue("id")
- [x] r.PathValue("id")
- [ ] r.Param("id")

**Q9. Que fait errors.Is(err, target) ?**
- [ ] Compare les messages
- [x] Compare avec la chaîne d'erreurs (unwrap)
- [ ] Convertit l'erreur
- [ ] Ignore l'erreur

**Q10. Comment compiler une binary statique en Go ?**
- [ ] go build -static
- [x] CGO_ENABLED=0 go build
- [ ] go build -ldflags="-static"
- [ ] go build -pure

**Q11. Quel flag réduit la taille du binaire Go ?**
- [ ] -compact
- [x] -ldflags="-s -w"
- [ ] -optimize
- [ ] -small

**Q12. Que fait sync.Pool ?**
- [ ] Pool de connexions
- [x] Pool d'objets réutilisables (réduit les allocations)
- [ ] Pool de goroutines
- [ ] Pool de mémoire

**Q13. À quoi sert le contexte en Go ?**
- [ ] Configuration globale
- [x] Propagation de timeout, annulation, et valeurs
- [ ] Journalisation
- [ ] Gestion de mémoire

**Q14. Quelle interface contient une seule méthode Read ?**
- [ ] io.ReadCloser
- [x] io.Reader
- [ ] io.ReadSeeker
- [ ] io.ReadWriter

**Q15. Que retourne go test -race ?**
- [ ] Le coverage
- [ ] Les benchmarks
- [x] Data race detection
- [ ] Les fuites mémoire

**Q16. Comment implémenter un pattern d'options fonctionnelles ?**
- [ ] Avec des interfaces
- [x] Avec des fonctions variadiques
- [ ] Avec des channels
- [ ] Avec un singleton

**Q17. Que fait close() sur un channel ?**
- [ ] Supprime le channel
- [ ] Vide le channel
- [x] Indique que plus aucune valeur ne sera envoyée
- [ ] Panique

**Q18. Quelle est la différence entre goroutine et thread OS ?**
- [x] Goroutine est plus légère (2KB vs 1MB stack)
- [ ] Goroutine est plus lourde
- [ ] Goroutine s'exécute sur le même thread
- [ ] Il n'y a pas de différence

**Q19. Comment arrêter un worker goroutine proprement ?**
- [ ] kill()
- [x] Fermer un quit channel ou annuler le contexte
- [ ] stop()
- [ ] exit()

**Q20. Quelle est la taille d'un channel non bufferisé ?**
- [ ] 0 (pas de stockage)
- [x] 0 (synchrone)
- [ ] 1
- [ ] Infini
