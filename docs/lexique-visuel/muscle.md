# Muscle : actine, myosine, tropomyosine, troponine, Ca²⁺, ATP

**Actine en perles rouge-orangé torsadées, myosine bleue (filament épais et têtes), tropomyosine dorée, troponine violette, Ca²⁺ blanc nacré, ATP doré, réticulum turquoise translucide, fibre rose striée.**

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| peint | voir module | voir ci-dessus | à la craie, à côté | SVT ch2 | `window.MoleculesPeintes` : `actine`, `filamentFin`, `filamentEpais`, `tete`, `ca`, `pastille`, `reticulum`, `fibre`… |

## Où il apparaît

SVT ch2 (calcium, cycle, exigences, atpase, calcium_libere, synthese).

Fibre coupée en long (11 décembre 2026) : `PeintsCalcium.fibreRS(ctx, x0, yc, h, n, Ls, k, o)` (SVT ch2, `peints_calcium.js`) pose sur un corps de fibre rose foncé la myofibrille striée au centre (`PeintsCalcium.myofibrille`) et, au-dessus et au-dessous, un sac de réticulum du lexique par sarcomère ; le reste est le sarcoplasme. `o.rs` et `o.sarco` éclairent les sacs ou le sarcoplasme ; `sarco(i, j)` donne des places libres du sarcoplasme pour y poser des Ca²⁺.

## Pourquoi ce choix

Le module du cours ch2 devenu celui du site (`shared/lexique/lexique-muscle.js`). Reste : une seule palette pour muscle, tendon, os.

Module : `frontend/public/media/simulations/shared/lexique/lexique-muscle.js`. Index et code des couleurs : [README](README.md).
