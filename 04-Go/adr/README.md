# ADR — Go

## ADR-0005 : Adoption de Go pour le service de traitement

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
Un nouveau service de traitement d'images nécessite :
- Haute concurrence (1000+ requêtes simultanées)
- CPU-bound (traitement d'images)
- Binaires statiques pour déploiement Docker
- Faible latence (< 50ms P99)
- Équipe avec expérience Go

### Options

#### A : Go (choisi)
- + Concurrence native (goroutines)
- + Binaires statiques (sans dépendances)
- + Performances élevées
- + Compilation rapide
- + Excellent outillage (pprof, trace, race)

#### B : Rust
- + Performances maximales
- + Sécurité mémoire
- - Courbe d'apprentissage
- - Recrutement difficile
- - Compilation lente

#### C : Node.js
- + Productivité
- - Runtime single-thread
- - Consommation mémoire
- - Pas adapté CPU-bound

### Décision
**Adopter Go** comme langage pour le service de traitement.

### Conséquences
- + Goroutines pour concurrence massive
- + Binaires statiques (images Docker minimales ~10MB)
- + Outillage de profiling intégré
- + Race detector pour fiabilité
- - Pas de génériques avancés (mais Go 1.18+)
- - Gestion d'erreurs verbouse

### Références
- [Go at Google: Language Design](https://go.dev/talks/2012/splash.article)
- [Go 1.22 Routing Enhancements](https://go.dev/blog/routing-enhancements)
- [Go Concurrency Patterns](https://go.dev/blog/pipelines)
