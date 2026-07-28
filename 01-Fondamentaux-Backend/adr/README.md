# ADR — Fondamentaux Backend

## ADR-0002 : Choix du transport pour l'API Gateway

**Statut** : Accepté
**Date** : 2025-07-28

### Contexte
L'API Gateway doit supporter :
- 100 000 req/s en pic
- Latence < 10ms P99
- Mobiles (réseaux dégradés, changement IP)
- WebSocket pour temps réel
- TLS mutuel (mTLS) pour inter-services

### Options considérées

#### Option A : HTTP/1.1 + TCP keep-alive
- + Mature, compatible partout
- - HOL blocking, overhead headers
- - Pas de multiplexage → N connexions TCP
- - Latence élevée sur réseaux mobiles

#### Option B : HTTP/2
- + Multiplexage, HPACK, server push
- + Compatible gRPC
- - HOL blocking TCP persiste
- - Connection migration non supportée

#### Option C : HTTP/3 (QUIC)
- + Pas de HOL blocking
- + 0-RTT handshake
- + Connection migration
- + Performances supérieures sur réseaux dégradés
- - Moins mature (middleboxes, CDN)
- - Bibliothèques moins stables

### Décision
**Adopter HTTP/2 comme protocole principal avec support HTTP/3 dès que possible.**

### Justification
1. HTTP/2 est mature, supporté partout (CDN, load balancers, browsers)
2. Multiplexage réduit le nombre de connexions TCP (ressource serveur)
3. Migration HTTP/3 facile (même API, couche transport interchangeable)
4. Connection migration QUIC critique pour les clients mobiles
5. QUIC en userspace → déploiement sans mise à jour du noyau

### Plan de migration
```
Q3 2025 : HTTP/2 + TLS 1.3
Q4 2025 : Alpha QUIC (10% traffic)
Q1 2026 : Beta QUIC (50% traffic)
Q2 2026 : QUIC par défaut, fallback HTTP/2
```

### Conséquences
- + Latence réduite de 30% (estimé)
- + Meilleure expérience mobile
- - Complexité opérationnelle (2 stacks transport)
- - Coût développement QUIC

### Références
- RFC 9114 (HTTP/3), RFC 9001 (QUIC TLS)
- Cloudflare QUIC Implementation
- Google QUIC deployment experience (2013-2025)
