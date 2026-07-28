# Quiz — Bases de Données

**Q1. Quel index PostgreSQL est le plus adapté pour une colonne jsonb ?**
- [ ] B-tree
- [x] GIN
- [ ] Hash
- [ ] BRIN

**Q2. Quel est l'index par défaut dans PostgreSQL ?**
- [x] B-tree
- [ ] Hash
- [ ] GiST
- [ ] GIN

**Q3. Que signifie MVCC ?**
- [ ] Multi-Version Concurrency Control
- [x] Multi-Version Concurrency Control
- [ ] Multi-Value Consistency Control
- [ ] Multi-Version Cache Control

**Q4. Quel niveau d'isolation empêche les dirty reads ?**
- [ ] READ UNCOMMITTED
- [x] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

**Q5. Que fait VACUUM dans PostgreSQL ?**
- [ ] Supprime des données
- [x] Nettoie les versions mortes MVCC
- [ ] Crée des index
- [ ] Rebuild les tables

**Q6. Selon CAP, quel type de base est Cassandra ?**
- [ ] CP
- [x] AP
- [ ] CA
- [ ] AC

**Q7. Quel est le type de données pour stocker du JSON en PostgreSQL ?**
- [ ] TEXT
- [ ] VARCHAR
- [x] JSONB
- [ ] ARRAY

**Q8. Quel index est le plus adapté pour des données time-series ?**
- [ ] B-tree
- [ ] GIN
- [x] BRIN
- [ ] Hash

**Q9. Que signifie ACID ?**
- [x] Atomicity, Consistency, Isolation, Durability
- [ ] Availability, Consistency, Isolation, Durability
- [ ] Atomicity, Concurrency, Isolation, Durability
- [ ] Availability, Consistency, Integrity, Durability

**Q10. Quel outil PostgreSQL logue les requêtes lentes ?**
- [ ] pg_stat_activity
- [x] pg_stat_statements
- [ ] pg_stat_database
- [ ] pg_stat_replication

**Q11. Quel type de JOIN PostgreSQL utilise-t-il pour de grands volumes ?**
- [ ] Nested Loop
- [x] Hash Join
- [ ] Merge Join
- [ ] Cross Join

**Q12. Comment créer un index sans bloquer les écritures ?**
- [ ] CREATE INDEX CONCURRENTLY
- [x] CREATE INDEX CONCURRENTLY
- [ ] CREATE INDEX ONLINE
- [ ] CREATE INDEX BACKGROUND

**Q13. Que stocke le WAL (Write-Ahead Log) ?**
- [ ] Les backups
- [x] Les modifications avant écriture
- [ ] Les index
- [ ] Les requêtes

**Q14. Quel index permet l'index-only scan ?**
- [ ] Partial index
- [x] Covering index (INCLUDE)
- [ ] Composite index
- [ ] Normal index

**Q15. Quel mode de persistence Redis écrit de manière synchrone ?**
- [ ] RDB
- [x] AOF avec fsync always
- [ ] AOF avec fsync everysec
- [ ] Les deux

**Q16. Que fait la clause RETURNING en SQL ?**
- [ ] Supprime la ligne
- [x] Retourne les lignes modifiées
- [ ] Annule la transaction
- [ ] Logge la requête

**Q17. Qu'est-ce que le PACELC ?**
- [ ] Une extension du théorème CAP
- [x] Une extension du théorème CAP
- [ ] Un type d'index
- [ ] Un niveau d'isolation

**Q18. Quel est l'avantage d'un index partiel ?**
- [ ] Prend moins de place, plus rapide
- [x] Plus compact, requêtes filtrées optimisées
- [ ] Supporte les NULL
- [ ] S'auto-maintenance

**Q19. Que fait ALTER TABLE ... ADD COLUMN avec DEFAULT NULL ?**
- [ ] Re-écrit toute la table (lent)
- [x] Ajoute uniquement les métadonnées (rapide)
- [ ] Crée un index
- [ ] Bloque toutes les requêtes

**Q20. Quel est le nombre maximum de connexions PostgreSQL recommandé ?**
- [ ] 1000
- [ ] 500
- [x] (CPU * 2) + I/O (avec PgBouncer)
- [ ] Illimité
