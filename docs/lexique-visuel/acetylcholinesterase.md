# Acétylcholinestérase (AChE), acétylcholine, carbamate

**L'enzyme : protéine globuleuse VIOLETTE, son site actif en creux en haut** (le disque entaillé du document 1 du national SVT 2020 N, exercice 2). Ses molécules sont des billes.

## Les formes

| Élément | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| enzyme AChE | globule à creux, ombre posée, reflet | violet #ddd6fe → #7c3aed → #3b0f7a (couleur des protéines) | « enzyme AChE » (violet), « site actif » | réaction enzymatique, inhibition | `Lexique.enzymeAChE(ctx, cx, cy, { echelle, alpha })` → `{ site: [x, y] }` |
| AChE au site modifié | la même, une bosse rose dans le creux | bosse #fbcfe8 → #be185d | « site actif modifié » (vert : conclusion) | enzyme de la souche résistante, après l'hypothèse | `{ modifie: 0..1 }` |
| acétylcholine | bille cyan (choline) liée à une bille jaune (acétate) | cyan [34,211,238], jaune [253,224,71] | « acétylcholine » (cyan) | le substrat | `Lexique.acetylcholine(ctx, x, y, { angle })` |
| choline, acétate | les deux billes séparées | les mêmes | « choline » (cyan), « acétate » (jaune) | les produits de l'hydrolyse | `Lexique.choline(…)`, `Lexique.acetate(…)` |
| carbamate | bille rouge, plus grosse que l'acétate | rouge [239,68,68] | « carbamate » (rouge) | l'insecticide qui occupe le site actif | `Lexique.carbamate(ctx, x, y)` |

`site` = le point où une bille se loge dans le creux. Couleurs des billes : `Lexique.ACHE`.

## Où il apparaît

SVT ch4 : `relation_gene_proteine-tableau/national.html`, vues `ache`, `moustiques` (petite enzyme de la jauge d'activité) et `hypothese`.

## Pourquoi ce choix

Le sujet dessine l'enzyme comme un disque entaillé et entoure les deux moitiés de l'acétylcholine : deux billes liées que l'enzyme sépare montrent l'hydrolyse sans formule ; la bille rouge qui reste dans le creux montre le site occupé.

Module : `frontend/public/media/simulations/shared/lexique/lexique.js` (`window.Lexique`). Index et code des couleurs : [README](README.md).
