# Changelog

## 0.2.0 — Phase 2 : Cycling Tracker

- Ajout du store IndexedDB `cyclingSessions` et passage du schéma de base à la version 2.
- Migration additive et fermeture de la connexion sur `versionchange`.
- Ajout des couches `domain/cycling.js` et `stats/cycling-stats.js`.
- Ajout du module Cycling : historique, création, détail, modification et suppression logique.
- Saisie de l'échauffement, d'un à 50 intervalles et de la récupération.
- Ajout de l'ajout, la suppression, la duplication et la réorganisation des intervalles.
- Calcul de la durée totale, de la puissance moyenne pondérée et de la puissance maximale par segment.
- Validation des séances à la saisie et lors de l'import JSON.
- Extension des tests automatisés ; 96/96 tests réussis lors de l'exécution locale sous Node.js 22.16.0.
- Les tests réels dans un navigateur et sur iPhone restent à effectuer.

## 0.1.1 — Correctifs Phase 1

- Nouveau `core/validate.js` : validation complète d'un import avant toute écriture (structure, stores attendus/inconnus, types, champs obligatoires, doublons d'id, dates).
- `core/backup.js` : ordre imposé validation, sauvegarde de sécurité (mode « remplacer »), écriture. `lastBackupAt` et `deviceId` conservés après import.
- `core/db.js` : `STORES` exporté (avec `since`) ; `restore()` abandonne toute la transaction en cas d'erreur (`abort()` + `onabort`).
- Tâches : champ `priority` (1/2/3, défaut 2) ; le Dashboard trie ses priorités avec.
- Tests de validation des imports et documentation des niveaux de vérification.

## 0.1.0 — Phase 1 (socle)

Navigation, design, IndexedDB, export/import JSON, indicateur de sauvegarde, tâches, citation du jour et Dashboard.
