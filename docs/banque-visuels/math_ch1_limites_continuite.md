# Banque des visuels — math_ch1_limites_continuite (Limites et continuité)

Index : `backend/data/banque/math_ch1_limites_continuite.json` (matière `maths`), vérifié par
`python tools/banque/verifier_index.py math_ch1_limites_continuite` → OK.
Croquis : `frontend/src/components/session/schemas/cours/math_ch1_limites_continuite.ts`.
Pages créées : `frontend/public/media/simulations/banque/math_ch1_limites_continuite/`.

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Calculer une limite, lever une F.I., interpréter géométriquement | oui | oui | exigé dans 20 sujets sur 20 (LC1) ; « 0/0 = 0 », confusion x = a / y = L |
| K2 | Continuité en un point, à droite et à gauche | oui | oui | fonction à deux expressions et paramètre m au national ; oubli du calcul séparé à gauche / à droite, de la comparaison à f(a) |
| K3 | Continuité sur un intervalle | non | non | justification courte (polynôme, quotient, √u avec u ≥ 0) |
| K4 | Image d'un intervalle | oui | oui | J = f(I) à chaque réciproque ; ordre inversé, borne ouverte (limite), [f(a) ; f(b)] sur une fonction non monotone |
| K5 | TVI, solution unique, localisation | oui | oui | tombe chaque année ; rédaction incomplète, localisation de α |
| K7 | Fonction réciproque : existence, J, sens, expression | oui | oui | dans presque tous les problèmes ; expression (y ∈ I, racine positive), f⁻¹ confondue avec 1/f |
| K8 | Courbe de la fonction réciproque | oui | non | question de fin de problème ; symétrie par rapport à y = x |
| K9 | Racines n-ièmes, puissances rationnelles | non | oui | ⁿ√(a + b) = ⁿ√a + ⁿ√b, xⁿ = a avec n pair, √(x²) = x |
| K10 | Limites et continuité avec ⁿ√u | non | non | application directe de K1 et K3 |

(Le cadre LC7, dichotomie, a été retiré du cours : aucun visuel n'en parle ; la localisation de α se fait par un seul
calcul f(0,5) < 0, comme au national.)

## Avant : ce que la banque avait déjà (relié, `origine: existant`)

Aucun preset ni modèle 3D de maths. Croquis au crayon de `schemas_math_sketches.ts` qui collent :
`schema:math_croquis_formes_indeterminees`, `schema:math_croquis_strategie_fi`, `schema:math_croquis_boite_factorisation`,
`schema:math_croquis_trou_limite` (K1, K2), `schema:math_croquis_asymptotes` (K1), `schema:math_croquis_tvi` (K5),
`schema:math_croquis_carte_methodes` (K1, K5). Rien pour K3, K4, K7, K8, K9, K10.
Remarque : les courbes de `math_croquis_asymptotes` et `math_croquis_tvi` sont des courbes de Bézier dessinées à la
main (pas calculées) ; elles restent correctes qualitativement, mais les nouveaux croquis les remplacent pour un dessin
exact.

## Après

### Versés depuis les diapositives du cours (31, `scene:math_ch1_limites_continuite/<slug>`, URL du cours avec `?vue=`)

- K1 : `trou` (animation), `deux-cotes` (animation), `infini-horizontale` (animation), `racine-infini` (animation),
  `facteur-x-moins-a` (scène), `conjuguee` (scène), `terme-lourd` (simulation).
- K2 : `soudee-coupee` (scène), `limite-egale-image` (simulation), `parametre-m` (simulation), `redaction-continuite` (scène).
- K3 : `usuelles` (animation), `racine-u` (animation), `racine-n-u` (aussi K10).
- K4 : `hauteurs-croissante` (simulation), `decroissante` (animation), `borne-ouverte` (animation), `I-et-J` (aussi K7).
- K5 : `sans-continuite`, `unique` (animations), `droite-k` (simulation), `rediger-tvi` (scène).
- K7 : `un-seul-antecedent`, `I-et-J` (animations), `expression` (scène).
- K8 : `miroir` (simulation), `asymptotes-reciproque` (animation), `national-courbe` (scène).
- K9 : `racine-reciproque` (simulation), `equation-xn` (animation), `simplifier` (scène).
- K10 : `racine-n-u` (animation), `lourd-racine` (scène).

### Créés (11)

| id | compétence | méthode | ce qu'il fait autrement |
|---|---|---|---|
| `anim:math_ch1_limites_continuite/deux-asymptotes` (`asymptotes.html?vue=deux_asymptotes`) | K1 | animation | f(x) = (2x + 1)/(x − 1) : les deux limites d'une même courbe, valeurs 10, 100, 1000 puis 1,1, 1,01, 1,001 allumées une à une, chaque limite traduite en droite ; branche verticale calculée, coupée au bord |
| `schema:math_ch1_lim_interpretation` | K1 | croquis | x = a, y = L et le piège « limite infinie à l'infini : pas d'asymptote horizontale » côte à côte |
| `anim:math_ch1_limites_continuite/continuite-deux-cotes` (`continuite.html?vue=continue` et `?vue=saut`) | K2 | animation | un point par côté, chacun avec sa formule ; ①, ②, f(1) comparés ; vue « saut » conclue en rose |
| `schema:math_ch1_continuite_trois_cas` | K2 | croquis | soudée / saut / point à part sur une page |
| `sim:math_ch1_limites_continuite/image-segment` (`image.html?vue=segment`) | K4 | simulation | l'élève glisse a et b sur une parabole : croissante, décroissante, ou piège (minimum atteint dedans) |
| `schema:math_ch1_image_intervalle` | K4, K7 | croquis | les quatre cas de f(I) avec leur formule (ordre inversé, borne infinie → limite, non monotone) |
| `anim:math_ch1_limites_continuite/tvi-redaction` (`tvi.html?vue=redaction`) | K5 | animation | f(x) = 2x³ + x − 1 : chaque ligne de la rédaction allume ce qu'elle utilise sur la figure, puis f(0,5) < 0 → 0,5 < α < 1 |
| `schema:math_ch1_tvi_pieges` | K5 | croquis | contre-exemples : sans continuité (aucune solution), sans monotonie (trois solutions) |
| `schema:math_ch1_reciproque_methode` | K7 | croquis | la démarche en 4 étapes sur x² − 2x sur [1 ; +∞[, avec les courbes et les pièges (f⁻¹ ≠ 1/f, racine positive) |
| `anim:math_ch1_limites_continuite/construire-reciproque` (`reciproque.html?vue=construire`) | K8 | animation | A, B reflétés un par un, C sur y = x reste en place, puis C_f⁻¹ calculée passe par les reflets (même exemple que le croquis K7) |
| `schema:math_ch1_racine_n_regles` | K9 | croquis | x³ et ∛x symétriques, règles en blanc/vert, pièges en rose |

Toutes les courbes sont calculées (`K.courbePart` dans les pages, fonction `chemin` qui échantillonne f dans le
fichier TypeScript). Pages vérifiées avec `?lecture=auto` à 1280 × 640 et 1024 × 560 (aucune erreur JS).

Méthodes par compétence clé/difficile : K1 croquis + animation + scène + simulation ; K2 croquis + animation + scène +
simulation ; K4 croquis + animation + simulation ; K5 croquis + animation + scène + simulation ; K7 croquis + animation +
scène ; K8 animation + scène + simulation ; K9 croquis + animation + scène + simulation.

## Ce qui manque encore

- K8 : pas de croquis fixe de la construction de C_f⁻¹ (asymptotes qui s'échangent : horizontale ↔ verticale) ; la
  scène versée `asymptotes-reciproque` le montre, mais un croquis de révision serait utile.
- K3 et K10 : seulement des scènes du cours (une méthode), pas de croquis « tableau des fonctions continues usuelles et
  opérations ».
- K1 : la limite de référence sin(x)/x (diapositives `lc_l12_*`) n'a pas de visuel dans la banque (la scène du cours
  `rappels.html?vue=sinus` n'a pas été versée, faute d'avoir pu la vérifier sous charge) ; pas de visuel dédié aux
  limites usuelles xⁿ, 1/xⁿ, √x (diapositive `lc_l4c_usuelles` sans visuel).
- Le lecteur ne montre pas les croquis existants `math_croquis_asymptotes` / `math_croquis_tvi` avec des courbes
  calculées : à redessiner un jour, ou à retirer au profit des nouveaux.
- Après fusion : lancer `python tools/generate_schema_catalog.py` pour que les 6 nouveaux croquis entrent dans
  `schema_catalog.py`.
