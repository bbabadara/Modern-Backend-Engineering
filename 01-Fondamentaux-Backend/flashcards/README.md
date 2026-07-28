# Flashcards — Fondamentaux Backend

**Carte 1**
**Face** : Différence HTTP/1.1 vs HTTP/2 ?
**Dos** : HTTP/2 : binaire, multiplexage, HPACK, server push. HTTP/1.1 : textuel, 1 req/connexion

**Carte 2**
**Face** : Quel est l'avantage d'HTTP/3 sur HTTP/2 ?
**Dos** : UDP (QUIC), 0-RTT, pas de HOL blocking TCP, connection migration

**Carte 3**
**Face** : Comment fonctionne le 3-way handshake TCP ?
**Dos** : SYN → SYN-ACK → ACK. Établit les numéros de séquence

**Carte 4**
**Face** : Quelle est la différence entre select et epoll ?
**Dos** : select : O(n), FD_SETSIZE limit. epoll : O(1), scalable millions de sockets

**Carte 5**
**Face** : Qu'est-ce que l'edge-triggered vs level-triggered ?
**Dos** : Edge : notifie une fois (état change). Level : notifie tant que condition vraie

**Carte 6**
**Face** : Différence entre processus et thread ?
**Dos** : Processus : espace mémoire isolé. Thread : mémoire partagée, stack privé

**Carte 7**
**Face** : Qu'est-ce que io_uring ?
**Dos** : Interface async Linux (5.1+) : SQ/CQ, zero-copy, pas de syscall par I/O

**Carte 8**
**Face** : Que fait un reverse proxy ?
**Dos** : Proxy devant les serveurs : SSL termination, caching, load balancing, WAF

**Carte 9**
**Face** : Qu'est-ce que le CAP theorem ?
**Dos** : Consistency, Availability, Partition Tolerance. Max 2/3 garantis

**Carte 10**
**Face** : Différence entre L4 et L7 load balancing ?
**Dos** : L4 : IP+port (haute perf). L7 : URL+headers (routing intelligent)

**Carte 11**
**Face** : Comment fonctionne HPACK ?
**Dos** : Compression headers HTTP/2 : Huffman + table statique/dynamique

**Carte 12**
**Face** : Qu'est-ce que le Nagle algorithm ?
**Dos** : Accumule petits paquets TCP avant envoi. TCP_NODELAY le désactive

**Carte 13**
**Face** : Que signifie TTL en DNS ?
**Dos** : Time To Live — durée de cache d'un enregistrement DNS

**Carte 14**
**Face** : Quels sont les 3 piliers du réseau ?
**Dos** : Latence, Bande passante, Fiabilité

**Carte 15**
**Face** : Quelle est la latence d'un SSD NVMe ?
**Dos** : ~10 μs (contre 80 ns RAM, 10 ms HDD)

**Carte 16**
**Face** : Qu'est-ce que DNSSEC ?
**Dos** : Signatures cryptographiques pour l'authenticité des réponses DNS

**Carte 17**
**Face** : Comment fonctionne le consistent hashing ?
**Dos** : Anneau de hachage. Ajout/retrait de nœuds ne déplace que ~1/N des clés

**Carte 18**
**Face** : Que fait un health check passif ?
**Dos** : Détecte les erreurs sur le trafic réel (5xx) pour retirer un serveur

**Carte 19**
**Face** : Qu'est-ce que QUIC ?
**Dos** : Protocole transport UDP fiable avec TLS 1.3 intégré, utilisé par HTTP/3

**Carte 20**
**Face** : Que permet TCP Fast Open ?
**Dos** : Envoyer des données dans le SYN (1-RTT économisé pour les reconnexions)
