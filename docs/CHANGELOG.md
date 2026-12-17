# Changelog
## 0.1.1 — correctifs Phase 1
- Nouveau `core/validate.js` : validation complète d'un import avant toute écriture (structure, stores attendus/inconnus, types, champs obligatoires, doublons d'id, dates).
- `core/backup.js` : ordre imposé validation, sauvegarde de sécurité (mode « remplacer »), écriture. `lastBackupAt` et `deviceId` conservés après import.
- `core/db.js` : `STORES` exporté (avec `since`) ; `restore()` abandonne toute la transaction en cas d'erreur (`abort()` + `onabort`).
- Tâches : champ `priority` (1/2/3, défaut 2) ; le Dashboard trie ses priorités avec.
- `tests/selftest.{js,html}` : 19 cas de validation.
- Documentation : niveaux de vérification et limites des tests.
## 0.1.0 — Phase 1 (socle)
Navigation, design, IndexedDB, export/import JSON, indicateur de sauvegarde, tâches, citation du jour, Dashboard.
