# Moteur de recherche d'origami

## But
Un site communautaire et open source pour trouver un modèle et toutes ses informations.
Il réunit ce qui existe (Discord, créateurs YouTube, livres) sans le remplacer.
L'auteur du projet est plieur. Il ne code pas lui-même : expliquer les choix simplement.

## Design validé
- Accueil sur un seul écran, sans défilement, inspiré de Google.
- Fond indigo, 折り紙 doré, plis colorés dans les coins, recherche au centre.
- Interface en anglais. Maquette de référence : index.html (à placer dans le dépôt).
- Ancien projet : https://github.com/Scillex/Origami

- Trois styles au choix (themes.css, theme.js) : Miko (par défaut : blanc, noir, rouge, logo champignon de la chaîne YouTube MIKO, police Courier), Kawaii (jaune), Dark (brun chaud). Vérifier les trois à chaque changement visuel.
- Résultats en grille d'images, grande page par modèle avec suggestions.

## Règles sur les droits
- Aucun diagramme ni crease pattern publié sans autorisation ou licence qui le permet ; sinon un lien officiel.
- Créateurs crédités, signalement et retrait possibles.
- Recherche et lecture gratuites, sans compte.

## État actuel
Maquette statique : recherche tolérante aux fautes, fiches d'exemple, ajout non enregistré, soutien factice.
Fait : bouton retour, une adresse par fiche (#model-nom), fiche détaillée avec photo, temps, feuilles et tailles.
Les modèles sont dans models.js (photos dans photos/, sans métadonnées ; crease patterns dans diagrams/).
Pages de lecture : beginners.html et history.html (style : pages.css). Vérifier les faits et citer les sources.

## Idées à construire
1. Fiche modèle : photo, créateur, niveau, temps, feuilles, papier, tailles, sources, conseils.
2. Base de données, avec alias de noms, détection et fusion des doublons.
3. Comptes seulement pour contribuer : GitHub, Google, Discord (envisagé : Supabase). Aucun mot de passe maison.
4. « Je l'ai plié » (photo secondaire, localisation retirée), likes sans « je n'aime pas », conseils liés au modèle, commentaires seulement avec modération.
5. Parcours débutant, pages créateurs, dons facultatifs.

## À régler avant le lancement
- Public mondial : confidentialité, conditions, âge minimum (à faire vérifier), signalement et retrait.
- Choisir la licence du code et celle des contributions ; choisir un nom en alphabet latin.
- Les modèles ajoutés (et leur photo) disparaissent au rechargement : il faut une base de données.

## Méthode
Proposer un plan court avant de coder, avancer par petites étapes testables.
