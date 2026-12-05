# pH-mètre et sa sonde

**Boîtier gris, afficheur vert vif (pH à 0,1 près), « pH-mètre » écrit dessous ; sonde de verre à tête sombre et boule.**

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| peint | #a9b1b8→#6b737b, écran #b9f0a0→#79c36a | gris, vert | la valeur sur l'écran | acides-bases, équilibre | `Lexique.chimie.phmetre(c, {x,y,w,h}, '3,4')`, `sonde(ctx, x, yH, yB)` |
| peint, en mesure (05/12/2026) | le même + un petit voyant vert qui clignote | voyant #6ee7b7 | la valeur sur l'écran (toujours la valeur calculée, jamais un chiffre inventé) | scènes qui bougent | `phmetre(c, A, '3,41', { voyant: .5 + .5 * Math.sin(t * 4) })` (sans `voyant` : rendu d'origine) |

## Où il apparaît

Chimie ch12, ch13 (10 pages).

## Pourquoi ce choix

Copie la plus répandue (10). Restent : l'anthracite de deroule.js, tds/acides et tds/ph (écran pâle), tds/avancement, Peint.phmetre (5 pages).

Module : `frontend/public/media/simulations/shared/lexique/lexique-chimie.js`. Index et code des couleurs : [README](README.md).
