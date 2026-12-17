# État du projet
**Phase 1 (socle) + correctifs ciblés : en attente de validation. Aucun test sur navigateur ou appareil n'a été exécuté par l'assistant.**

## Niveaux de vérification
| Niveau | Ce qui a été fait |
|---|---|
| Code écrit | Tous les fichiers listés ci-dessous. |
| Vérification syntaxique (`node --check`, Node 22) | 12 fichiers .js : aucune erreur de syntaxe. |
| Test fonctionnel exécuté | Uniquement `validateBackup()` dans Node : 19/19 cas conformes (`tests/selftest.js`). |
| **Jamais exécuté** | IndexedDB réel, interface, navigation, ajout/suppression de tâche, export, import réel, atomicité de `restore()`, réinitialisation, citation du jour, affichage iPhone, `selftest.html` dans un navigateur. |

Limites : l'atomicité de `restore()` (transaction unique + `abort()` en cas d'erreur) est justifiée par lecture du code, pas par un test. L'ordre « valider puis écrire » dans `importData()` est également non testé en conditions réelles. Les retours de test de l'utilisateur sont à consigner ici.

## Terminé (code écrit)
Navigation PC/mobile, thème, IndexedDB (meta, tasks, quoteState), export/import/réinitialisation, validation stricte des imports, badge de sauvegarde, Dashboard, 8 citations, auto-tests de validation.

## Tâches : fonctionnement volontairement provisoire
Les tâches se créent uniquement depuis le Dashboard (titre, date du jour). Le champ `priority` existe (1 haute, 2 normale, 3 basse ; défaut 2 ; absent = 2). Le Dashboard affiche les 3 premières tâches du jour triées par priorité puis par ordre de création. Aucune interface ne permet encore de modifier la priorité : le module Tâches (phase 2) s'en chargera.

## Fichiers
index.html, css/app.css, js/app.js, js/core/{db,backup,validate,router,util}.js, js/modules/{dashboard,settings,stub,more}.js, js/data/quotes.js, tests/selftest.{js,html}

## Reporté / connu
- PWA (manifest, service worker) : phase 4.
- Historique des citations et liste des favoris : pas d'écran (données déjà enregistrées).
- Page de gestion complète des tâches : phase 2.
- confirm() natif pour les confirmations.
- L'import ne contrôle pas le contenu des champs `value` (meta) au-delà de leur présence.

## Prochaines étapes
Exécuter README (checklist + selftest.html), consigner les résultats ici, puis Phase 2 : Cycling Tracker en premier.

## Reprise
Fournir ce fichier + les fichiers modifiés à la nouvelle conversation.
