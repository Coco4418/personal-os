# PERSONAL OS
Application personnelle locale (HTML/CSS/JS natif, IndexedDB), sans serveur ni abonnement.

## Installation (GitHub Pages, gratuit)
1. Créer un dépôt public GitHub, y déposer le contenu du dossier `personal-os/` (index.html à la racine).
2. Settings > Pages > Deploy from a branch > `main` / `/ (root)`.
3. Ouvrir `https://<utilisateur>.github.io/<dépôt>/`.
Test local : `python3 -m http.server` dans le dossier, puis http://localhost:8000.
(Ne pas ouvrir index.html en double-clic : les modules ES exigent un serveur.)

## Niveaux de vérification (ne pas les confondre)
1. **Code écrit** : le code existe. Cela ne prouve pas qu'il fonctionne.
2. **Vérification syntaxique** : `node --check` ne détecte que les erreurs d'écriture, pas les erreurs de comportement.
3. **Test fonctionnel exécuté** : le code a réellement tourné, avec un résultat observé.
Seul le niveau 3 valide une fonctionnalité. Voir `docs/PROJECT_STATE.md` pour l'état exact.

## Auto-tests (validation des imports)
Ouvrir `https://…/tests/selftest.html` (ou en local `http://localhost:8000/tests/selftest.html`) : 19 cas, tous attendus ✅.
Ces tests ne touchent pas à IndexedDB : ils ne couvrent que la fonction de validation.

## Checklist manuelle (à exécuter sur ordinateur ET iPhone)
1. L'app s'ouvre, fond sombre, navigation latérale (PC) / barre du bas (iPhone).
2. Ajouter une tâche, recharger la page : elle est toujours là.
3. Ajouter la même tâche deux fois : message « existe déjà ».
4. Terminer puis supprimer (avec confirmation) une tâche.
5. Paramètres > Exporter : un JSON est créé ; le badge passe à « Sauvegardé aujourd'hui ».
6. Ajouter une tâche, importer (fusionner) le JSON : aucune duplication.
7. Importer (remplacer) : sauvegarde de sécurité proposée, puis les données reviennent.
8. Citation du jour affichée avec auteur, source, statut ; favori conservé après rechargement.
9. Réinitialiser : deux confirmations, puis données vidées.
### Imports invalides (les données existantes doivent rester strictement identiques)
10. Importer un fichier texte ou une image : message d'erreur.
11. Importer un export dont on a supprimé `"tasks"` dans `data` : refusé (store manquant).
12. Importer un export dont un `title` de tâche a été supprimé : refusé, message avec l'index de l'élément.
13. Importer un JSON vide `{}` en mode « remplacer » : refusé, AUCUNE sauvegarde de sécurité demandée, données intactes.
Après chacun des tests 10 à 13 : recharger et vérifier que les tâches sont inchangées.
