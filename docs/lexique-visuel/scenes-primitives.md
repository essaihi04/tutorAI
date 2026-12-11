# Les objets réels des primitives (route, voiture, compteur, odomètre, robinet, cuve, coffre, clé)

**Objets de la vie peints** (dégradés, ombre, reflet) qui portent le cours « Fonctions primitives » : la vitesse est la
dérivée de la distance (la distance est une primitive de la vitesse), le débit est la dérivée du volume (le volume est une
primitive du débit, le niveau de départ est la constante k). La scène réelle se joue d'abord ; la craie écrit ensuite
les nombres et les formules à côté. Un objet = un dessin : chaque page qui les montre appelle le module, jamais une copie
locale.

## Les formes

| Objet | Dessin | Couleurs | Quand l'utiliser | Appel |
|---|---|---|---|---|
| route | bande d'asphalte vue de profil, bas-côté herbe, tirets blancs qui défilent (`defile`) | asphalte gris foncé, tirets blancs | le trajet d'une voiture : distance parcourue | `Lexique.scenesPrimitives.route(ctx, x0, y, w, { h, defile })` |
| voiture | berline de profil (capot à droite), vitres, phares, deux roues qui tournent (`roue` = angle) | rouge #d93a3a (1re voiture), bleu #2f6fd6 (2e voiture) | la position d(t) ; deux voitures = deux primitives (F + k) | `voiture(ctx, x, ySol, { longueur, couleur, roue })` |
| roue | pneu noir, jante métal, rayons | gris | appelée par `voiture` ; seule pour un détail | `roue(ctx, x, y, r, angle)` |
| compteur | cadran rond, graduations, zone rouge, aiguille orange (la vitesse = pente = dérivée) | cadran sombre, aiguille #fb923c | la vitesse v(t) lue à chaque instant | `compteur(ctx, cx, cy, r, v, { vmax })` |
| odomètre | rouleaux de chiffres qui tournent (le dernier roule entre deux valeurs) | fond noir, chiffres blancs | la distance d(t) cumulée : une primitive de v | `odometre(ctx, x, y, d, { chiffres, h })` |
| borne | petite borne kilométrique blanche à tête rouge | blanc / rouge | repère de distance sur la route (la craie écrit « 1 m », « 4 m » dessous) | `borne(ctx, x, ySol, { h })` |
| feu | feu tricolore sur poteau, une lampe allumée (`etat` : 'rouge', 'orange', 'vert') | rouge / orange / vert | l'arrêt (v = 0 : la distance reste constante) puis le redémarrage | `feu(ctx, x, ySol, etat, { h })` |
| robinet | robinet chromé, poignée bleue qui tourne selon `ouverture` (0..1), `sens` ±1 | chrome gris, poignée bleue | le débit q(t), dérivée du volume | `robinet(ctx, x, y, { ouverture, echelle, sens })` → `{ bouche, rect }` |
| filet d'eau | jet vertical, plus épais quand le débit est grand, ondule avec `t` | eau [70,160,230] ou [40,200,190] (2e robinet) | l'eau qui coule de la bouche du robinet jusqu'à la surface | `filet(ctx, x, y0, y1, { debit, t, teinte })` |
| cuve | cuve transparente, graduations, eau en dégradé avec rides ; `couches` empile plusieurs eaux (f + g) | eau bleue, 2e couche turquoise | le volume V(t) ; le niveau de départ = k ; deux robinets = somme de primitives | `cuve(ctx, x, y, w, h, niveau, { couches, graduations, t, agite })` → `ySurface` |
| coffre | coffre en bois cerclé de métal, cadenas doré, étiquette ; s'ouvre (`ouvert` 0..1) | bois brun, métal gris, or | « u dans le coffre » : la forme u′uⁿ, on range u puis on ouvre | `coffre(ctx, x, y, w, h, { ouvert, cadenasOuvert, etiquette, tailleEtiquette })` → `{ serrure, rect }` |
| clé | clé dorée, étiquette (forme écrite en fraction ⟦a\|b⟧ possible), éclat quand elle est la bonne | or | u′ est la clé : choisir la forme (u′uⁿ, u′/u², u′/√u, u′cos u) | `cle(ctx, x, y, { angle, echelle, etiquette, taille, eclat })` |
| carte | petite carte claire, texte sombre et gras, légèrement inclinée | papier crème, texte foncé | une étiquette posée sur un objet peint (le seul texte autorisé dessus) | `carte(ctx, x, y, texte, { taille, angle })` |

`Lexique.scenesPrimitives.TEINTES` donne les couleurs (voiture, voiture2, aiguille, eau, eau2, bois, or).
`(x, y)` et les tailles sont en coordonnées du cadre virtuel (760 × 420) ; le contexte est le contexte brut (dans
`craie.direct`, ou un calque sous la craie) ; `h` / `t` = horloge en secondes. Les nombres dits s'écrivent à la craie, à
côté des objets (couleurs de rôle : courbe cyan, point jaune, pente orange) ; sur un objet peint, seulement une carte au
texte sombre et gras.

## Où il apparaît

Maths ch4 « Fonctions primitives » : `maths/primitives-tableau/scenes.html`, vues `accroche` (ouverture et fermeture :
voiture, compteur, odomètre, robinet, cuve, k), `vitesse` (I), `deux_voitures` (II, F + k), `accelere` (III, tableau des
primitives usuelles), `robinets` (IV, f + g et k·f), `boite` (V, u′uⁿ), `cles` (VI, reconnaître la forme), `compteur`
(VII, signe de v et sens de variation de d), `national` (VIII, d(0) = 0).

## Pourquoi ce choix

Le propriétaire veut un cours « plus réel et vivant » : une primitive se voit d'abord dans la vie (le compteur donne la
vitesse, l'odomètre cumule la distance ; le robinet donne le débit, la cuve cumule le volume, avec un niveau de départ
qui est la constante). Les mêmes objets reviennent d'une partie à l'autre pour que l'élève reconnaisse la situation.
L'intégrale n'est qu'annoncée « plus tard » : aucune « aire sous la courbe » n'est montrée.

Module : `frontend/public/media/simulations/shared/lexique/lexique-scenes-primitives.js` (`Lexique.scenesPrimitives`).
