# Maths : une couleur par rôle

En maths, les objets sont des rôles ; chacun a sa couleur de craie dans les six cours.

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| courbe | tracé lumineux | cyan (2ᵉ courbe : violet) | C_f | partout | `Lexique.maths.ROLES.courbe` |
| point | rond plein / évidé | jaune | M, A | partout | `K.rond(G, x, y, plein, ROLES.point)` |
| tangente | segment | orange | (T), pente | dérivation, ln, primitives | `Lexique.maths.tangente(c, G, x0, y0, pente)` |
| asymptote | droite en pointillé [8, 6] | blanc | x = a, y = b | limites, dérivation, ln | `Lexique.maths.asymptote(c, G, {x}|{y}|{a,b})` |
| signes | + / −, zones | vert / rouge | — | tableaux, aires | `Lexique.maths.couleurSigne(s)` |
| repère | axes, graduations, projections | faible | O, x, y | partout | `K.axes` |
| plan complexe | repère orthonormé, vecteurs u⃗ v⃗ en cyan, « axe réel », « axe imaginaire » | cyan, faible | u⃗, v⃗ | complexes | `Lexique.maths.plan(c, K, o)` → G ; `pol(G, r, θ)` |
| nom de vecteur | la lettre et une petite flèche dessinée au-dessus | couleur du vecteur | u⃗, OM⃗ | complexes, géométrie | `Lexique.maths.vecNom(c, s, x, y, taille, couleur, align)` |
| angle orienté | arc avec pointe de flèche à l'arrivée (sens direct si a1 > a0) | jaune (angle de base : orange) | θ, α | complexes | `Lexique.maths.arc(c, G, r, a0, a1, { cx, cy, couleur, tete })` |
| codage | petits traits au milieu d'un segment (longueurs égales) | jaune | — | géométrie, complexes | `Lexique.maths.codage(c, x1, y1, x2, y2, n, couleur)` |

## Où il apparaît

Limites, dérivation, suites, primitives, ln, complexes.

## Pourquoi ce choix

Plan complexe, nom de vecteur, angle orienté, codage : versés le 5 décembre 2026 depuis la banque math_ch6 (mêmes dessins que maths/operations-formes-tableau, à y brancher : reste à faire).


La couleur la plus répandue de chaque rôle, sauf la tangente : orange plutôt que jaune, pour ne jamais se confondre avec le point (jaune dans 63 appels). Exception gardée : la courbe de ln est rouge dans tout le cours ln (objet nommé).

Module : `frontend/public/media/simulations/shared/lexique/lexique-maths.js`. Index et code des couleurs : [README](README.md).
