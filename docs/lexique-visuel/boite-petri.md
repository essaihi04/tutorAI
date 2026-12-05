# Boîte de Petri

**Boîte en verre vue de trois quarts, gélose ambrée, colonies de bactéries qui poussent** : lisses et brillantes (S) ou rugueuses et mates (R).

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| boîte et gélose | ellipse de verre, bord épais, ombre portée | gélose ambrée rgba(254,240,170) → rgba(180,100,20), verre blanc translucide | « boîte de Petri » si besoin | toute mise en culture de bactéries | `Molecules.boitePetri(ctx, cx, cy, r, o)` |
| colonie S | disque bombé, reflet qui scintille (`o.h`) | blanc crème #ffffff → #e7e0d0 | « S » | bactéries à capsule (virulentes) | lettre `S` dans `o.colonies` |
| colonie R | petit disque mat, bord irrégulier | gris-beige #d6c49a → #9c9384 | « R » | bactéries sans capsule | lettre `R` dans `o.colonies` |

Options : `colonies` (ex. `'RRSRS'`, une lettre = une colonie), `croissance` 0 → 1 (les colonies grandissent), `h` (horloge en s), `graine` (disposition), `alpha`.

## Où il apparaît

SVT ch4 : banque `griffith-avery.html` (résultats d'Avery : R + S, R + S, R seulement).

## Pourquoi ce choix

Les résultats d'Avery sont des boîtes de culture : on y voit l'aspect des colonies, pas un mot « R » ou « S ».

Module : `frontend/public/media/simulations/shared/lexique/lexique-genetique.js` (`window.Molecules`). Index et code des couleurs : [README](README.md).
