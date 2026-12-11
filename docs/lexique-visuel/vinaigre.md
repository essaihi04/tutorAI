# Vinaigre (la cuisine)

Le vinaigre blanc est la solution d'acide éthanoïque que l'élève a chez lui : il sert d'accroche tirée de la vie réelle
aux cours de chimie des acides (2ᵉ bac PC : ch12 état d'équilibre, ch13 acides et bases, dosages).

| Forme | Dessin | Quand l'utiliser | Fonction |
|---|---|---|---|
| Bouteille | verre clair, vinaigre jaune paille très pâle, bouchon rouge à vis, étiquette crème « VINAIGRE blanc » à bandeau rouge | la scène de cuisine (ouverture, fermeture, rappel) | `Lexique.chimie.bouteilleVinaigre(ctx, cx, yBas, h, { niveau, incline, ouverte, a })` |
| Verre de cuisine | verre droit un peu évasé, fond épais, reflet à gauche ; liquide de la teinte donnée | vinaigre pur, vinaigre dilué dans l'eau | `Lexique.chimie.verreEau(ctx, cx, yBas, w, h, niveau, col, a)` (renvoie y de la surface) |
| Teinte | `Lexique.chimie.SOLUTIONS.vinaigre` = jaune paille `[244, 206, 104, .82]` ; dilué : la même teinte, alpha plus faible | toute solution de vinaigre | — |

Règles :
- Au laboratoire, la même espèce est « acide éthanoïque » dans un flacon étiqueté `CH₃COOH` (`Lexique.chimie.flacon`), solution
  incolore (`SOLUTIONS.incolore`) : la bouteille de vinaigre ne s'emploie que pour la cuisine.
- Valeurs dites avec la scène : vinaigre pur pH ≈ 2,4 ; une cuillère dans un grand verre d'eau (≈ 1,0·10⁻² mol/L) pH ≈ 3,4
  (l'exemple A du cours : 3,41).
- Module : `frontend/public/media/simulations/shared/lexique/lexique-chimie.js`. Première page : `chimie/etat-equilibre-tableau/ouverture.html`.
