# Burette graduée

**Tube de verre gradué de 0 (en haut) à 50 mL, solution titrante dégradée, robinet noir à clé claire, pointe effilée.**
Le niveau DESCEND quand on verse (V = volume déjà versé). La goutte qui tombe est la `goutte` de la verrerie.

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| peinte | verre net, graduations tous les 5 mL (longues tous les 10), reflet, robinet, pointe | la solution (`o.col`, soude `[112,194,248,.38]` par défaut ; permanganate violet…) | à côté, à la craie (« burette : soude », « V_B = 12,4 mL ») | dosages, titrages | `Lexique.chimie.burette(ctx, {x, yH, yR, yp}, V, alpha, { col })` → ordonnée de la surface |

`x` : axe ; `yH` : graduation 0 ; `yR` : graduation 50 (le robinet) ; `yp` : bout de la pointe. Tenue par la `potence`
(pince : `pinces: [{ y, x2: x, ouverture: 9 }]`).

## Où il apparaît

Banque du mode libre (05/12/2026) : `banque/chimie/dosage.html` (soude, dosage rejoué goutte à goutte), `redox.html`
(permanganate). Dessin venu de l'objet `Mat` du cours `chimie/acides-bases-tableau/dosage.html` (copie encore locale là-bas,
à brancher).

Aussi : banque `phys_ch13_acides_bases/dosage-manipulable.html` (via `Ajouts.burette`).

Appel accepté sous deux formes (06/12/2026, deux burettes versées le même jour, réunies) : 5e argument `{ col }` ou la teinte directement (`Lexique.chimie.SOUDE`).

## Pourquoi ce choix

C'était la burette du dosage du cours (le plus soigné des 5 dessins relevés le 18 novembre 2026) ; il ne doit plus être recopié.

Module : `frontend/public/media/simulations/shared/lexique/lexique-chimie.js`. Index et code des couleurs : [README](README.md).
