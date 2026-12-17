# PERSONAL OS

Application personnelle en HTML, CSS et JavaScript natifs. Les données sont stockées localement dans IndexedDB ; aucun abonnement ni service externe n'est nécessaire au fonctionnement courant.

## Installation (GitHub Pages, gratuit)

1. Déposer le contenu de ce dossier dans la racine du dépôt GitHub (avec `index.html` à la racine).
2. Dans Settings > Pages, choisir `Deploy from a branch`, branche `main`, dossier `/ (root)`.
3. Ouvrir l'adresse GitHub Pages du dépôt.

Pour tester localement, lancer `python3 -m http.server` depuis ce dossier puis ouvrir `http://localhost:8000/`. Ne pas ouvrir `index.html` par double-clic : les modules JavaScript ES nécessitent un serveur.

## Modules disponibles

- Dashboard : aperçu et tâches de la Phase 1.
- Cycling Tracker : séances de vélo d'intérieur, historique, détail, modification et suppression.
- Les autres modules restent des espaces provisoires ou des étapes ultérieures.

## Cycling Tracker

Une séance contient une date, un échauffement, au moins un intervalle, une récupération, un ressenti global et un commentaire facultatif.

- Échauffement et récupération : durée de 0 à 300 minutes ; à 0 minute, watts et fréquence cardiaque peuvent être laissés vides.
- Intervalles : de 1 à 50 blocs, chacun avec durée strictement positive (0,1 à 300 minutes), puissance et fréquence cardiaque.
- Puissance : entier de 0 à 2 000 W ; fréquence cardiaque : entier de 30 à 250 BPM.
- Ressenti : entier de 1 à 10 ; commentaire limité à 1 000 caractères.
- La virgule décimale est acceptée pour les durées.

Les statistiques sont calculées à la lecture : durée totale, puissance moyenne pondérée par la durée (tous les segments de durée positive) et puissance maximale par segment (plus haute puissance moyenne de segment, pas un pic instantané). Les graphiques sont reportés à une phase ultérieure.

## Sauvegarde et données

Les données restent dans l'IndexedDB propre à chaque navigateur et appareil. Elles ne sont pas synchronisées automatiquement entre ordinateur et iPhone. Utiliser Paramètres > Exporter JSON pour créer régulièrement une sauvegarde et conserver le fichier dans un emplacement sûr.

L'import fusionne ou remplace les données selon le mode choisi. **Attention : remplacer avec une ancienne sauvegarde qui ne contient pas `cyclingSessions` peut supprimer les séances créées depuis.** Faire un export récent avant toute opération de remplacement. Une sauvegarde de schéma 1 reste importable en fusion ; elle ne contient simplement pas les séances du nouveau module.

## Tests automatisés

Ouvrir `tests/selftest.html` depuis le site publié ou le serveur local. La page regroupe les tests de validation des sauvegardes, d'export simulé et du Cycling Tracker.

Dernière exécution locale de référence : **96/96 tests réussis** sous Node.js 22.16.0. Ces tests couvrent les fonctions pures et des scénarios simulés. Ils ne valident pas le fonctionnement réel d'IndexedDB, le téléchargement dans chaque navigateur, ni l'interface sur iPhone.

## Checklist manuelle après déploiement

À effectuer d'abord sur ordinateur, puis sur iPhone :

1. Ouvrir l'application et vérifier la navigation.
2. Vérifier que les tâches existantes sont toujours présentes.
3. Ouvrir Cycling et créer une séance avec échauffement, plusieurs intervalles et récupération.
4. Vérifier les statistiques affichées, puis enregistrer la séance.
5. Ouvrir le détail, vérifier les segments, puis modifier la séance et enregistrer.
6. Tester l'ajout, la duplication, le déplacement et la suppression d'intervalles dans le formulaire.
7. Vérifier les validations : date future, durée d'intervalle nulle, puissance ou BPM hors limites, ressenti invalide.
8. Supprimer une séance après confirmation.
9. Exporter une sauvegarde JSON et vérifier que le fichier est réellement téléchargé.
10. Vérifier qu'une ancienne sauvegarde de schéma 1 est acceptée en fusion, sans effacer les séances actuelles.
11. Ne pas tester le mode « remplacer » avec une ancienne sauvegarde sans avoir d'abord effectué et conservé un export récent.

## Niveaux de vérification

- **Code écrit** : le fichier existe.
- **Vérification syntaxique** : Node peut analyser le fichier.
- **Test automatisé** : un scénario de test s'exécute et donne le résultat attendu.
- **Test manuel navigateur/appareil** : le comportement réel est vérifié dans l'environnement concerné.

Ne pas présenter un test automatisé comme une validation de l'interface ou d'IndexedDB réel.
