# Quiz — Fondamentaux Backend

## 20 QCM

**Q1. Quel protocole de transport utilise HTTP/3 ?**
- [ ] TCP
- [x] UDP
- [ ] SCTP
- [ ] DCCP

**Q2. Quel problème HTTP/2 ne résout PAS ?**
- [ ] Head-of-line blocking au niveau TCP
- [ ] Headers non compressés
- [x] Head-of-line blocking au niveau TCP
- [ ] Server push

**Q3. Combien de RTT pour un handshake TCP complet ?**
- [ ] 1
- [x] 1.5
- [ ] 2
- [ ] 3

**Q4. Quelle est la taille minimale d'un header UDP ?**
- [ ] 4 bytes
- [x] 8 bytes
- [ ] 12 bytes
- [ ] 20 bytes

**Q5. Quel appel système Linux est le plus efficace pour gérer des millions de connexions ?**
- [ ] select()
- [ ] poll()
- [x] epoll()
- [ ] sigaction()

**Q6. Que signifie EPOLLET ?**
- [ ] Level-triggered
- [x] Edge-triggered
- [ ] Event-time
- [ ] Extended-timeout

**Q7. Quel algorithme de congestion control utilise Google pour QUIC ?**
- [ ] Reno
- [ ] Cubic
- [x] BBR
- [ ] Tahoe

**Q8. Qu'est-ce que l'HOL blocking ?**
- [ ] Blocage dû à une perte paquet TCP qui bloque tous les streams
- [ ] Un type de deadlock
- [ ] Une attaque DDoS
- [ ] Une optimisation mémoire

**Q9. Que permet 0-RTT dans QUIC ?**
- [ ] Envoyer des données sans attendre la fin du handshake
- [ ] Réduire la latence à zéro
- [ ] Chiffrer sans clé
- [ ] Ignorer TLS

**Q10. Quel est le rôle de la TLB ?**
- [ ] Traduire les adresses réseau
- [ ] Cache de la page table (virtual → physical)
- [ ] Gérer les threads
- [ ] Ordonnancer les processus

**Q11. Quelle loi limite le speedup parallèle théorique ?**
- [ ] Moore's Law
- [x] Amdahl's Law
- [ ] Gustafson's Law
- [ ] Parkinson's Law

**Q12. Quel type de record DNS contient l'adresse IPv6 ?**
- [ ] A
- [x] AAAA
- [ ] PTR
- [ ] CNAME

**Q13. Quel algorithme de load balancing conserve la session client ?**
- [ ] Round Robin
- [ ] Least Connections
- [x] IP Hash
- [ ] Random

**Q14. Que fait le flag TCP RST ?**
- [ ] Début de connexion
- [ ] Fin de connexion normale
- [x] Réinitialisation brutale de la connexion
- [ ] Accusé de réception

**Q15. Quelle est la latence typique d'un accès RAM ?**
- [ ] 1 ns
- [x] 80 ns
- [ ] 1 μs
- [ ] 100 μs

**Q16. Que signifie "connection migration" dans QUIC ?**
- [ ] Migration vers un autre port
- [x] Changement d'IP sans reconnexion
- [ ] Migration de base de données
- [ ] Migration de serveur DNS

**Q17. Quel système de fichiers virtuel gère la mémoire sur Linux ?**
- [ ] /proc
- [x] /sys
- [ ] /dev
- [ ] /run

**Q18. Quelle commande Linux affiche les connexions réseau actives ?**
- [ ] ps
- [ ] ls
- [x] ss
- [ ] df

**Q19. Que fait TCP_NODELAY ?**
- [ ] Supprime le Nagle algorithm
- [ ] Active keep-alive
- [ ] Désactive checksum
- [ ] Force TLS

**Q20. Quelle RFC définit HTTP/3 ?**
- [ ] RFC 7540
- [ ] RFC 7230
- [x] RFC 9114
- [ ] RFC 8446
