# Architecture
- `core/` : db (seul accès IndexedDB, suppression logique `deletedAt`, `updatedAt` pour la future synchro), validate (validation pure des imports), backup, router, util.
- `modules/` : une vue par module ; elle appelle `core/db` (les couches `domain/` et `stats/` arrivent avec les modules qui en ont besoin).
- `data/quotes.js` : citations locales avec source et statut.
- `tests/` : auto-tests des fonctions pures.
- Dates : chaînes locales `YYYY-MM-DD` en interne, affichage `JJ/MM/AAAA`. Horodatages ISO pour createdAt/updatedAt.
- Nouveau store : l'ajouter dans `STORES` (db.js) avec `since`, incrémenter `VER`, ajouter ses règles dans `RULES` (validate.js).
- Import : lecture, `validateBackup()`, (sauvegarde de sécurité si remplacement), `restore()` en une transaction. Rien n'est écrit avant la fin de la validation.
- Tâche : `{id,title,date,done,priority(1|2|3, défaut 2),createdAt,updatedAt,deletedAt?}`.
