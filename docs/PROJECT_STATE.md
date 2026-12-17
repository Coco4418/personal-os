# État du projet PERSONAL OS

## Version de référence

**Phase 1 + Phase 2 (Cycling Tracker) : code livré et tests automatisés locaux réussis ; validation navigateur et iPhone à effectuer après déploiement.**

Ne pas confondre les tests automatisés Node avec une validation fonctionnelle dans un vrai navigateur.

## Vérifications réalisées sur cette livraison

| Vérification | Résultat |
|---|---|
| Vérification syntaxique de tous les fichiers JavaScript du projet | Réussie (18 fichiers) |
| Tests de validation des sauvegardes (`tests/selftest.js`) | 25 cas |
| Tests d'export simulé (`tests/selftest-export.js`) | 8 cas |
| Tests Cycling Tracker (`tests/selftest-cycling.js`) | 63 cas |
| **Total des tests automatisés** | **96/96 réussis** |
| Environnement d'exécution | Node.js 22.16.0 |
| IndexedDB réel après migration | Pas encore testé dans un navigateur |
| Interface, navigation et formulaire Cycling sur ordinateur | Pas encore testés |
| Interface et formulaire Cycling sur iPhone | Pas encore testés |

Les tests d'export utilisent un environnement simulé : ils ne prouvent pas le comportement du téléchargement ou du partage natif dans tous les navigateurs.

## Phase 1 — Socle

Code présent : navigation responsive, thème sombre, IndexedDB, tâches du Dashboard, citations, export/import JSON, validation des sauvegardes et paramètres.

Les tests manuels précédemment rapportés par l'utilisateur sur la version Phase 1 incluent l'affichage sur ordinateur et iPhone, la persistance d'une tâche après rechargement et un téléchargement JSON réel. La présente archive doit encore être déployée et vérifiée pour confirmer que ces comportements restent intacts après la migration.

## Phase 2 — Cycling Tracker

Code présent :
- Store IndexedDB `cyclingSessions`, schéma de base version 2.
- Migration additive : les stores existants ne sont créés à nouveau que s'ils sont absents ; aucune suppression de store existant dans `onupgradeneeded`.
- Fermeture de la connexion lors d'un événement `versionchange` pour faciliter la mise à niveau depuis un ancien onglet.
- Logique métier et validation dans `js/domain/cycling.js`.
- Calculs purs dans `js/stats/cycling-stats.js`.
- Écrans liste, nouvelle séance, détail et modification dans `js/modules/cycling.js`.
- Suppression logique des séances.
- Validation des séances importées dans `js/core/validate.js`.
- Navigation par routes `#/cycling`, `#/cycling/nouvelle`, `#/cycling/voir/<id>` et `#/cycling/modifier/<id>`.

Règles principales :
- Date réelle, non future dans le formulaire.
- Échauffement et récupération : durée de 0 à 300 minutes ; à 0 minute, watts et BPM facultatifs.
- Intervalles : de 1 à 50 ; durée de 0,1 à 300 minutes, une décimale maximum.
- Puissance entière de 0 à 2 000 W ; fréquence cardiaque entière de 30 à 250 BPM.
- Ressenti entier de 1 à 10 ; commentaire facultatif jusqu'à 1 000 caractères.
- Virgule décimale acceptée à la saisie.
- Statistiques : durée totale, puissance moyenne pondérée par durée et puissance maximale par segment. Cette dernière n'est pas un pic instantané.

## Sauvegardes et compatibilité

- `backup.js` et `settings.js` sont conservés sans modification dans cette livraison.
- Une sauvegarde de schéma 1, sans store `cyclingSessions`, reste acceptée à l'import car le store a été introduit au schéma 2.
- En mode fusion, les anciennes sauvegardes ne contiennent pas de séances à fusionner.
- **En mode remplacer, une ancienne sauvegarde sans `cyclingSessions` efface le store actuel correspondant**, puisque le remplacement vide les stores avant de réimporter les données présentes dans le fichier. Effectuer un export récent avant toute opération de remplacement.

## Tests manuels restant à effectuer

1. Déployer l'ensemble des fichiers en une seule livraison.
2. Fermer les autres onglets PERSONAL OS, puis recharger le site avec un rechargement forcé.
3. Vérifier que les tâches et citations existantes sont toujours présentes.
4. Créer une séance complète et vérifier ses statistiques.
5. Tester consultation, modification, suppression et navigation Retour.
6. Tester les validations et la réorganisation/duplication des intervalles.
7. Exporter une sauvegarde JSON réelle.
8. Vérifier sur iPhone Safari.
9. Vérifier que l'application et les données restent propres à chaque appareil : aucune synchronisation multi-appareils n'est implémentée.

## Reporté

- Objectifs, habitudes et journal.
- Projets/carrière, finances et apprentissage.
- Graphiques du Cycling Tracker.
- PWA (manifest et service worker).
- Synchronisation cloud entre appareils.

## Reprise

Avant une nouvelle phase, fournir ce fichier d'état et l'archive du code effectivement déployé. Mettre à jour les résultats de tests après chaque vérification réelle.
