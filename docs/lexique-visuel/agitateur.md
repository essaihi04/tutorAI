# Agitateur magnétique et barreau aimanté

**Boîtier gris dégradé (dessus clair), bouton chromé, voyant vert ; barreau blanc qui tourne au fond du bécher.**

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| agitateur | boîtier arrondi, ombre, bouton, voyant | gris #d9dde1→#5d656d, voyant #6ee7b7 | « agitateur » à la craie, à côté | dosages, mesures de pH ou de σ | `Lexique.chimie.agitateur(ctx, {x, y, w, h}, alpha, { voyant })` (voyant 0 → 1 : son éclat, pour le faire clignoter) |
| barreau | bâtonnet blanc arrondi, vu de profil : il s'allonge et se raccourcit en tournant | blanc #f4f6f8 | — | au fond du bécher posé sur l'agitateur | `Lexique.chimie.barreau(ctx, cx, y, angle, alpha)` — `angle = horloge × 9` le fait tourner |

Le bécher se pose sur le dessus de l'agitateur ; le barreau est peint APRÈS le bécher (il se voit à travers la solution).

## Où il apparaît

Banque du mode libre (05/12/2026) : `banque/chimie/dosage.html`, `base-ph.html`, `lire-courbe-x.html`, `suivi-temporel.html`,
`redox.html`. Dessin venu de l'objet `Mat` du cours `chimie/acides-bases-tableau/dosage.html` (copie encore locale là-bas).

Module : `frontend/public/media/simulations/shared/lexique/lexique-chimie.js`. Index et code des couleurs : [README](README.md).
