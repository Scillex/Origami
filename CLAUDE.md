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

- Catégories (champ cat dans models.js) : boutons au-dessus des résultats.
- « + Add a model » affiche « Coming soon » tant qu'il n'y a pas de base de données (ancien formulaire dans l'historique Git).
- Les vignettes d'accueil sont présentes dans les quatre styles ; ordre : Studio, Kawaii, Dawn, Night.
- Noms des modèles affichés selon la langue du navigateur (champ names dans models.js).
- Pages de lecture : le sommaire met en évidence la section lue (toc.js).
- Quatre styles au choix (themes.css, theme.js) : Studio est la vitrine du site (par défaut : clair, professionnel, bleu indigo, photos des modèles sur l'accueil ; images/studio.svg). Alternatives : Dawn et Night (paysage en origami), Kawaii (jaune, ne pas le changer). Le style « papier kraft » a été rejeté. Vérifier les quatre à chaque changement visuel.
- Vidéos YouTube intégrées dans la fiche (le lecteur ne marche qu'en ligne, pas en file://).
- Résultats en grille d'images, grande page par modèle avec suggestions.

## Règles sur les droits
- Aucun diagramme ni crease pattern publié sans autorisation ou licence qui le permet ; sinon un lien officiel.
- Créateurs crédités, signalement et retrait possibles.
- Modèle d'un autre créateur : photo de son propre pliage avec crédit ; ni diagramme ni crease pattern ; vidéo montrant les étapes seulement avec son accord (le crédit ne remplace pas l'accord).
- Recherche et lecture gratuites, sans compte.

## État actuel
Site statique : 59 modèles avec photos et crédits, recherche tolérante aux fautes, catégories. Ajout par les visiteurs et soutien : pas encore ouverts (« Coming soon »).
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
- Pas d'ajout par les visiteurs sans base de données (Supabase envisagé).

## Méthode
Proposer un plan court avant de coder, avancer par petites étapes testables.

## Pages de modèles et polices (déc. 2026)
- `m/<id>.html`, `sitemap.xml`, `robots.txt` sont GÉNÉRÉS : après tout changement de `models.js`, relancer `node tools/build-pages.js` (adresse publique = `BASE` dans ce script).
- Polices hébergées dans `fonts/` (licence OFL, voir `fonts/licenses.txt`) : plus aucun appel à Google Fonts.
- Bouton « Copy link » = adresse de la page `m/<id>.html` ; lien « Report it » = nouvelle issue GitHub préremplie.
- Styles : Studio (défaut), Kawaii, Day & Night (id `daynight`, suit le réglage clair/sombre de l'appareil ; les anciens choix Dawn/Night migrent dessus).
- « Made by MIKO » (lien vers la chaîne YouTube) dans les pieds de page et dans « About » : discret, jamais de bannière ni de fenêtre.
- Accueil : 折り紙 en grand, sous-titre « OSE · Origami Search Engine » (OSE = sigle d'usage, pas un nom officiel).
- Contact (About) : alias e-mail SimpleLogin, construit en JS (pas en clair dans le HTML) ; demandes de retrait = ce contact + lien Report (issues GitHub).
- `preview.html` : maquette cliquable (comptes, ajout de modèle, « I folded it », modération) pour montrer l'idée ; rien n'est enregistré, `noindex`, liée depuis la boîte « Add a model ». À retirer ou remplacer quand les vrais comptes existeront.
