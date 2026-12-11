# Les objets réels des suites (tirelire, pièces, balle, plancher, domino, tasse, réservoir)

**Objets de la vie peints** (dégradés, ombre portée, reflet) qui portent les suites du cours « Suites numériques » :
la scène réelle se joue d'abord, les termes s'écrivent à la craie là où ils naissent, la formule ensuite à côté.
Un objet = un dessin : chaque page qui les montre appelle le module, jamais une copie locale.

## Les formes

| Objet | Dessin | Couleurs | Quand l'utiliser | Appel |
|---|---|---|---|---|
| tirelire | cochon de profil (museau à droite), fente sur le dos, oreille, queue en tire-bouchon, 4 pattes ; bascule un peu quand une pièce entre (`secoue` 0 → 1) | rose #ffe1ec → #f7a3c2 → #c9547f | épargne : même somme ajoutée (arithmétique), problème de rang | `Lexique.scenesSuites.tirelire(ctx, x, y, s, { secoue })` → `{ fx, fy }` (la fente) |
| pièce | disque doré vu de face, anneau gravé ; s'aplatit en tournant (`angle`) | or #fff6c2 → #f6c844 → #b07d16 | la pièce qui tombe dans la tirelire | `piece(ctx, x, y, r, { angle })` |
| pile de pièces | pièces vues de côté, tranche dorée, dessus éclairé ; les `neuves` (en haut) brillent | or | ce que contient la tirelire chaque mois (une pile par terme) | `pile(ctx, x, yBas, r, n, { e, neuves })` → `{ haut }` |
| balle | balle de tennis, couture blanche, reflet ; s'écrase au contact du sol (`ecrase`), ombre portée qui rétrécit quand elle monte (`sol`) | jaune-vert #f4ffb0 → #c8ea3a → #6f8f12 | rebonds : géométrique de raison 1/2, majorée par la hauteur du lâcher, minorée par le sol, limite 0 | `balle(ctx, x, y, r, { ecrase, sol })` |
| plancher | lattes de bois vues de face | bois #c98d55 → #5e3519 | le sol, la table sous un objet | `sol(ctx, x0, x1, y, { h })` |
| domino | ivoire, points noirs, trait au milieu, pivote autour de son coin bas-droit ; halo (`teinte`) | ivoire #fffdf3 → #c9bf9f, points #1d1a17 ; halo vert (le premier qui tombe), orange (ceux qui restent debout) | le principe de récurrence | `domino(ctx, px, py, L, H, ang, { points: [a, b], teinte })` |
| tasse de café | porcelaine blanche sur soucoupe, anse, café et crème ; vapeur en trois volutes d'autant plus visibles que le café est chaud (`vapeur` 0..1) | blanc #ffffff → #9aa5b5, café #a8703f → #2b160a | refroidissement : écart à la pièce géométrique (suite auxiliaire), Tₙ₊₁ = f(Tₙ) et point fixe | `tasse(ctx, x, yTable, s, { vapeur, h })` → `{ top }` |
| réservoir | cuve cylindrique transparente, cerclages métalliques, eau en dégradé avec rides à la surface | eau rgba(96,180,250) → rgba(20,70,160) | croissante et majorée (le bord) : convergente | `reservoir(ctx, x, y, w, h, niveau, { h })` → `{ yN }` |

Repris d'autres fiches, sans les redessiner : le **thermomètre** (`Lexique.chimie.thermometre`, [verrerie](verrerie.md)),
la **boîte de Petri** et ses colonies (`Molecules.boitePetri`, [boite-petri](boite-petri.md)) pour une population de
bactéries qui double (× 2, limite +∞).

`(x, y)` et les tailles sont en coordonnées du cadre virtuel (760 × 420) ; le contexte est le contexte brut (`craie.ctx`,
dans `craie.direct`) ; `h` = horloge en secondes (vapeur, rides). La craie garde les nombres, les flèches et les formules,
posés À CÔTÉ de l'objet, jamais dessus. Aucun nombre n'est peint sur les objets (les nombres dits s'allument sur la craie).

## Où il apparaît

Maths ch3 « Suites numériques » : `maths/suites-tableau/vie.html` (vues `accroche`, `tirelire`, `balle`, `cafe`,
`cafe_f`, `limites`, `reservoir`, `rang`) et `dominos.html` (le domino peint).

## Pourquoi ce choix

Le propriétaire veut « plus de réalisme » : une suite se voit d'abord dans la vie (l'épargne qui grossit, la balle qui
rebondit de moins en moins haut, le café qui rejoint la température de la pièce), puis s'écrit. Les mêmes objets
reviennent d'une partie à l'autre (la tirelire en I et VIII, la balle en III et V, le café en IV et VII) pour que l'élève
reconnaisse la situation.

Module : `frontend/public/media/simulations/shared/lexique/lexique-scenes-suites.js` (`Lexique.scenesSuites`). Index et
code des couleurs : [README](README.md) (à compléter par l'orchestrateur : ce fichier n'est pas modifié ici).
