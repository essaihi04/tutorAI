# Moustique (Culex pipiens)

**Insecte peint, de profil, qui bouge** : thorax brun bombé, abdomen à sept segments, deux ailes longues et translucides, six pattes fines (les arrière relevées), tête à gros œil sombre, antennes plumeuses, trompe longue. Règle de l'utilisateur, 11 décembre 2026 : « voir l'insecte et améliorer le rendu, je veux qu'il bouge ».

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| en vol | ailes en éventail flou qui battent (9 battements visibles par seconde), pattes pendantes qui se balancent | bruns [206,168,112] → [58,38,22], ailes bleutées translucides, reflet vert de l'œil | « Culex pipiens » (ou la souche, sur la cage) | le moustique vivant | `Lexique.moustique(ctx, x, y, { etat: 'vol', h, echelle })` |
| posé | ailes repliées sur l'abdomen, pattes au sol, ombre | les mêmes | — | au repos sur une paroi | `Lexique.moustique(ctx, x, y, { etat: 'pose', h })` |
| mort | sur le dos, pattes repliées vers le haut, teint terni (gris), œil éteint | les mêmes, désaturées | « paralysie, puis mort » | effet d'un insecticide | `Lexique.moustique(ctx, x, y, { etat: 'mort' })` |
| qui tombe | passage du vol au dos : `chute` de 0 à 1, précédé de tremblements (`tremble` de 0 à 1) | — | — | l'instant de la mort, lié au temps de la scène | `{ etat: 'vol', chute: u, tremble: v }` |

`(x, y)` = centre du thorax ; `echelle` 1 → environ 112 px de la trompe au bout de l'abdomen ; `h` = horloge en secondes (les ailes et les pattes bougent même scène figée) ; `miroir` : tête à droite ; `detail: false` pour le petit format (essaim : ni soies ni nervures, traits jamais sous 1 px) ; `alpha`.

Les souches sensible (S) et résistante (R) ont **le même aspect** : on ne les distingue que par l'étiquette de leur cage (S en blanc, R en rose, comme les allèles Ace-S et Ace-R).

## Où il apparaît

SVT ch4 : `relation_gene_proteine-tableau/national.html`, vues `ache` (un grand moustique qui vole, tremble, tombe), `moustiques` (deux cages de dix moustiques) et `hypothese` (S mort, R vivant) — national 2020 N, exercice 2.

## Pourquoi ce choix

Un être vivant se reconnaît au premier regard et bouge : le pourcentage de mortalité du sujet devient ce que l'élève voit (dix moustiques, combien sont tombés).

Module : `frontend/public/media/simulations/shared/lexique/lexique.js` (`window.Lexique`). Index et code des couleurs : [README](README.md).
