# Le labo réel : chronomètre, étiquette, éprouvette à gaz, mesure qui vole, objets de la cuisine

**Objets peints du cours de cinétique (11 décembre 2026, « plus de réalisme »).** Ils complètent la verrerie de
`lexique-chimie.js` (bécher, burette, agitateur, conductimètre, bulles), sans la remplacer. Un cours qui chronomètre une
transformation, recueille un gaz ou porte une mesure sur une courbe les dessine PAR ICI.

## Les formes

| Élément | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| chronomètre | boîtier chromé, cadran blanc gradué, aiguille rouge qui tourne, secteur parcouru rosé, valeur sur un afficheur sombre dessous | chrome #f3f5f7→#3d444b, aiguille #dc2626, valeur #fde047 | « t = 8 min » sur l'afficheur | toute durée mesurée (à la place d'un cercle à la craie) | `LaboReel.chronometre(ctx, x, y, r, t, { texte, tour })` |
| étiquette | papier crème collé sur le verre, texte sombre gras, indices et charges dessinés | [252,250,240], texte #0b1f2a | le contenu : « H₂O₂ », « mélange », « eau glacée » | sur chaque bécher, flacon, verre | `LaboReel.etiquette(ctx, x, y, texte, { taille, sous })` |
| appareil à afficheur | le boîtier sombre à écran vert du conductimètre (même dessin que `Lexique.chimie.appareil`), nom sur la façade | #4d565f→#22272d, écran #c2e0ae | « 103,8 kPa », « 2,49 mS » | manomètre, conductimètre : toujours un afficheur, jamais un cadran dans une vue et un afficheur dans l'autre | `LaboReel.afficheur(ctx, {x, y, w, h}, texte, { nom })` |
| éprouvette à gaz | éprouvette graduée retournée sur la cuve : le gaz s'accumule en haut, le niveau de l'eau descend, 0 en haut | verre clair, eau [96,170,235] | graduations en mL | gaz recueilli par déplacement d'eau | `LaboReel.eprouvette(ctx, {x, yH, yB, w, vmax, pas}, V)` ; `LaboReel.cuve(ctx, {x, y, w, h}, { eau })` |
| effervescence | bulles nombreuses qui montent en s'étalant, mousse blanche en surface | blanc translucide | — | comprimé effervescent, dégagement gazeux vif | `LaboReel.effervescence(ctx, {x0, x1, yb, ys}, t, k, n)` |
| mesure qui vole | point lumineux, traînée, arc, sa valeur au-dessus, halo à l'arrivée | jaune [250,204,21] (la couleur du point de mesure) | la valeur lue | une valeur lue sur l'instrument va à sa case du tableau ou à son point de la courbe | `LaboReel.envol(ctx, [xA, yA], [xB, yB], p, { texte, col })` |
| verre d'eau, glaçons, vapeur, thermomètre | gobelet évasé, glaçons qui flottent, volutes, colonne rouge (chaud) ou bleue (froid) | eau froide [96,176,246], eau chaude [150,205,240] | « eau froide », « eau chaude » | scènes de la vie courante | `verre`, `glacons`, `vapeur`, `thermometre` |
| comprimé effervescent | pastille blanche vue de trois quarts, qui rapetisse | blanc #fff→#e3e8ec | — | accroche de la cinétique | `LaboReel.comprime(ctx, x, y, r, reste)` |
| réfrigérateur, table, tomate, verre de lait | frigo ouvert éclairé, plan de travail en bois, tomate fraîche → abîmée (brune, taches), lait frais → tourné | frigo #f1f5f9, bois #c08a4f, tomate [228,46,40] | « au réfrigérateur : 4 °C » | conservation des aliments (facteur température) | `frigo`, `table`, `fruit(ctx, x, y, r, gate)`, `lait(ctx, x, y, h, gate)` |

## Où il apparaît

Chimie ch10 (cinétique) : `chimie/cinetique-tableau/accroche.html` et les pages du cours (suivi, conductimétrie, pression,
vitesse, demi-réaction, national).

## Pourquoi ce choix

Le propriétaire a demandé des instruments réalistes et en mouvement, et le même dessin pour un même objet d'un bout à
l'autre du cours : le chronomètre était un cercle à la craie recopié dans quatre pages, le manomètre un cadran dans une
vue et un afficheur dans une autre.

Module : `frontend/public/media/simulations/shared/lexique/lexique-labo-reel.js` (`window.LaboReel`). Index et code des couleurs : [README](README.md).
