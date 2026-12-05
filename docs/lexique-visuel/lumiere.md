# Lumière : couleur d'une radiation, laser, fente, écran, diffraction

**Une seule fonction donne la couleur d'une longueur d'onde** (et son nom : violet < 445 nm, bleu < 490, vert < 570, jaune < 590, orange < 620, rouge).
**Les objets de la diffraction sont peints une seule fois** (5 décembre 2026, versés depuis la banque phys_ch3 ; copie des scènes de physics/ondes-lumineuses-tableau/diffraction.html).

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| couleur de λ | spectre visible 400–800 nm | — | nom de la couleur | diffraction, dispersion, spectre | `Lexique.physique.lumiere.couleurDe(λ, alpha, blanc)`, `rgbDe(λ)`, `nomCouleur(λ)`, `rgb(λ)` ([r,g,b] 0–1, jamais sous 35 %) |
| salle sombre | fond arrondi presque noir (eau : teinte bleue) | — | — | sous un montage d'optique | `lumiere.salle(ctx, R, eau)` |
| laser | boîtier gris ombré, ouverture qui luit de la couleur de λ | λ | « laser » à la craie | diffraction | `lumiere.laser(ctx, x, y, λ, allume, w, h)` |
| faisceau | cœur clair et halo | λ | — | du laser à la fente | `lumiere.faisceau(ctx, x0, x1, y, λ, alpha)` |
| fente | deux lèvres métalliques, arêtes éclairées | gris métal | « a » à la craie | diffraction | `lumiere.fente(ctx, x, y, gap, demi, λ, eclaire)` |
| éventail diffracté | coins fins dont l'éclat suit la figure (sinc²) | λ | θ | fente → écran | `lumiere.eventail(ctx, xf, y, xe, demi, λ, Lpx, gap, alpha)` |
| écran (tranche) | bande grise éclairée par la figure | λ | « écran » | vue de dessus | `lumiere.ecranTranche(ctx, x, y, demi, λ, Lpx, alpha)` |
| écran (face) | feuille sombre dans la salle | — | — | figure vue de face | `lumiere.feuille(ctx, R, eau)` → zone de l'écran |
| figure de diffraction | tache centrale de largeur L et taches latérales, calculées (sinc²) | λ | L (craie orange) | diffraction | `lumiere.figure(ctx, R, cx, cy, Lpx, λ, alpha, epais)` |
| lueur | halo jaune doux | jaune | — | allumer un repère | `lumiere.lueur(ctx, x, y, r)` |

Calculs exposés : `lumiere.sinc2(u)` (intensité d'une fente, extinctions en u = ±1, ±2…), `lumiere.eclat(c, I)`, `lumiere.css(c, a)`.

## Où il apparaît

Ondes lumineuses (diffraction, spectre), banque phys_ch3 (comparer-deux, etablir-L, largeur-tache, courbe-pente).

## Pourquoi ce choix

Couleur : la version de spectre.html ; les 6 autres copies sont à remplacer (reste à faire). Objets : ceux de diffraction.html ; le relevé du 18 novembre comptait 4 lasers et des écrans clairs ou sombres, les autres pages sont à brancher (reste à faire).

Module : `frontend/public/media/simulations/shared/lexique/lexique-physique.js`. Index et code des couleurs : [README](README.md).
