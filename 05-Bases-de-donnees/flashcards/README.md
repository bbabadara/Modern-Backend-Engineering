# Flashcards — Bases de Données

**Carte 1**
**Face** : Quels sont les types d'index PostgreSQL ?
**Dos** : B-tree, Hash, GIN, GiST, BRIN, SP-GiST, Bloom

**Carte 2**
**Face** : Comment fonctionne un B-tree ?
**Dos** : Arbre équilibré, O(log n) pour =, <, >, BETWEEN, ORDER BY

**Carte 3**
**Face** : Qu'est-ce que MVCC ?
**Dos** : Multi-Version Concurrency Control : chaque transaction voit un snapshot. Pas de read locks

**Carte 4**
**Face** : Quels sont les 4 niveaux d'isolation SQL ?
**Dos** : READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE

**Carte 5**
**Face** : Que fait VACUUM ?
**Dos** : Nettoie les versions mortes MVCC, libère de l'espace, met à jour les statistics

**Carte 6**
**Face** : Qu'est-ce que le CAP theorem ?
**Dos** : Consistency, Availability, Partition Tolerance. Un système distribué ne peut garantir que 2/3

**Carte 7**
**Face** : Différence entre MongoDB et PostgreSQL ?
**Dos** : MongoDB : documents BSON, flexible, aggregation pipeline. PostgreSQL : relationnel, ACID, JSONB

**Carte 8**
**Face** : À quoi sert Redis ?
**Dos** : Cache in-memory, sessions, rate limiting, queues, pub/sub, leaderboard

**Carte 9**
**Face** : Quels modes de persistence Redis ?
**Dos** : RDB (snapshot) + AOF (append-only log). Les deux peuvent être combinés

**Carte 10**
**Face** : Quelle est la différence entre ORM et raw SQL ?
**Dos** : ORM : productif, type safe, CRUD simple. Raw SQL : performant, requêtes complexes, CTE

**Carte 11**
**Face** : Comment analyser une requête lente ?
**Dos** : EXPLAIN ANALYZE BUFFERS → voir Seq Scan, Nested Loop, Hash Join, index manquant

**Carte 12**
**Face** : Que fait un covering index ?
**Dos** : Index + INCLUDE(clauses). Index-only scan : pas d'accès à la table

**Carte 13**
**Face** : Quelle est la meilleure méthode de pagination SQL ?
**Dos** : Cursor-based (WHERE id > last_id LIMIT 20) plutôt que OFFSET/LIMIT

**Carte 14**
**Face** : Qu'est-ce qu'une CTE (Common Table Expression) ?
**Dos** : WITH ... AS (SELECT ...). Requête temporaire nommée, réutilisable, lisible

**Carte 15**
**Face** : Que permet SERIALIZABLE en PostgreSQL ?
**Dos** : Protection totale contre dirty/non-repeatable/phantom reads. Retry en cas de conflit

**Carte 16**
**Face** : Qu'est-ce que le partitionnement PostgreSQL ?
**Dos** : Diviser une table en partitions physiques. Partition pruning = ignore les partitions non concernées

**Carte 17**
**Face** : Comment fonctionne la réplication PostgreSQL ?
**Dos** : Streaming replication : primary envoie WAL aux standbys. Synchronous ou asynchronous

**Carte 18**
**Face** : Qu'est-ce que PgBouncer ?
**Dos** : Connection pooler pour PostgreSQL. Réduit le nombre de connexions directes

**Carte 19**
**Face** : Que stocke pg_stat_statements ?
**Dos** : Statistiques des requêtes : calls, total_time, rows, mean_time. Top des requêtes lentes

**Carte 20**
**Face** : Comment faire une mise à jour en masse efficace ?
**Dos** : UPDATE ... FROM (VALUES ...) AS data WHERE table.id = data.id (une seule requête)
