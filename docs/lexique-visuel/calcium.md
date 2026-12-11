# Ion calcium Ca²⁺

**Petite bille blanc nacré qui brille** (ombre lumineuse bleu très pâle). Le jaune est le carbone dans tout le site : le Ca²⁺ ne le prend plus.

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| bille (défaut) | bille r 4,4 | `[207,219,232]`, reflet blanc, halo `rgba(224,242,254,.9)` | « Ca²⁺ » à la craie blanche, à côté | contraction musculaire, réticulum sarcoplasmique | `Lexique.calcium(ctx, x, y, { r, echelle, alpha })` ; dans SVT ch2 : `MoleculesPeintes.ca` (mêmes teintes) |
| radioactif (marqué) | la même bille, entourée d'un halo vert-jaune | halo `rgba(217,249,157,.85)` → `rgba(163,230,53,0)` | « Ca²⁺ radioactif » à la craie verte, une fois | expérience au calcium radioactif (une molécule marquée brille : convention du site) | `PeintsCalcium.caRadio(ctx, x, y, r, brille, alpha)` (SVT ch2, `peints_calcium.js`) |

## Où il apparaît

SVT ch2 (muscle) : calcium.html, cycle.html, exigences.html, atpase.html (texte), calcium_libere.html (bille et forme radioactive), synthese.html.

## Pourquoi ce choix

Il était jaune #facc15 (la couleur du carbone du glucose) et partageait ce jaune avec le Pi d'atpase.html.

Module : `frontend/public/media/simulations/shared/lexique/lexique.js`. Index : [README](README.md).
