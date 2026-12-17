# Architecture

## Technologies et organisation

- HTML/CSS/JavaScript natifs, modules ES, sans framework ni étape de compilation.
- `core/` : infrastructure partagée (IndexedDB, validation des sauvegardes, export/import, routeur, utilitaires et dates).
- `modules/` : écrans de l'application ; chaque module expose son identifiant, son libellé, son icône et sa fonction `render`.
- `domain/` : règles métier et accès aux données propres à un domaine.
- `stats/` : calculs purs, indépendants du stockage et de l'interface.
- `data/quotes.js` : citations locales avec source et statut.
- `tests/` : tests automatisés des fonctions pures et scénarios simulés.

## IndexedDB

`core/db.js` est le seul point d'accès à IndexedDB.

- Nom de base : `personal-os`.
- Version du schéma : `2`.
- Stores : `meta`, `tasks`, `quoteState`, `cyclingSessions`.
- Le store `cyclingSessions` est ajouté au schéma 2 avec un index sur `date`.
- La migration crée uniquement les stores absents ; elle ne supprime pas les stores existants.
- La connexion est fermée sur `versionchange` afin de permettre une mise à niveau depuis un onglet utilisant une version précédente.
- Les suppressions sont logiques via `deletedAt` ; `updatedAt` est mis à jour lors d'une écriture.

## Modèle Cycling Tracker

Une séance contient :
- `id`, `date` (`YYYY-MM-DD`).
- `warmup` et `cooldown` : `{ min, watts, hr }`.
- `intervals` : tableau de blocs `{ id, min, watts, hr }` selon les données saisies.
- `rpe`, `comment`, `createdAt`, `updatedAt`, éventuellement `deletedAt`.

Le domaine `domain/cycling.js` valide les données, gère les blocs et appelle `core/db.js`. Les statistiques de `stats/cycling-stats.js` sont calculées à la lecture et ne sont pas stockées.

## Calculs

- Durée totale : somme des durées de tous les segments de durée positive.
- Puissance moyenne : somme de `watts × durée` divisée par la somme des durées des segments dont la puissance est renseignée. Pour une séance valide, les segments de durée positive disposent de watts.
- Puissance maximale par segment : plus haute valeur de watts parmi les segments de durée positive. Ce n'est pas un pic instantané.
- Nombre d'intervalles : longueur du tableau `intervals`.

## Validation des sauvegardes

`core/validate.js` valide l'ensemble du JSON avant toute écriture. Les règles propres aux stores sont définies dans `RULES` et les règles de séance dans `EXTRA`.

Chaque store possède un champ `since` dans `STORES`, indiquant le premier schéma dans lequel il est requis. Ainsi, une sauvegarde de schéma 1 peut ne pas contenir `cyclingSessions`, introduit au schéma 2.

Attention : le mode d'import « remplacer » vide les stores actuels avant de réimporter les enregistrements du fichier. Une ancienne sauvegarde sans `cyclingSessions` supprime donc les séances actuelles lors d'un remplacement. Faire un export récent avant cette opération.

## Routes

Le routeur interprète `#/module/paramètre1/paramètre2`. Le module reçoit les paramètres sous forme de tableau. Le Cycling Tracker utilise :
- `#/cycling` : historique.
- `#/cycling/nouvelle` : formulaire de création.
- `#/cycling/voir/<id>` : détail.
- `#/cycling/modifier/<id>` : formulaire de modification.

Un garde de navigation avertit avant de quitter un formulaire modifié sans l'enregistrer.

## Dates

Les dates de séance sont stockées en chaînes `YYYY-MM-DD` et affichées en format français. Les horodatages techniques (`createdAt`, `updatedAt`) sont des dates ISO.
