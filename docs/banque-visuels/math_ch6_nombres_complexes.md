# Banque des visuels — Nombres complexes (première partie) · `math_ch6_nombres_complexes`

Index : `backend/data/banque/math_ch6_nombres_complexes.json` (`python tools/banque/verifier_index.py math_ch6_nombres_complexes` → OK).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|----|-----------|-----|-----------|----------|
| K1 | ℂ, forme algébrique, puissances de i | – | – | notion de départ, peu notée seule |
| K2 | calcul algébrique, quotient par le conjugué | oui | – | chaque année (vérifier b = (1 + i)a, quotient) ; piège (1 − i)(1 + i) = 0 |
| K3 | plan complexe, affixe d'un point, d'un vecteur, du milieu | oui | – | outil de toutes les questions de géométrie |
| K4 | conjugué, équation avec z̄ | – | oui | confusion z̄ / −z ; on ne pose pas z = x + iy |
| K5 | module, distance AB = \|z_B − z_A\| | oui | – | demandé chaque année ; pièges i² sous la racine, \|z + z′\| |
| K6 | argument, forme trigonométrique | oui | oui | question systématique ; angle de base gardé sans regarder les signes |
| K7 | produit, quotient, Moivre | oui | oui | 2017 N, 2020 R, 2023 R, 2024 N ; arguments multipliés au lieu d'additionnés |
| K8 | interprétation géométrique, ensembles de points | oui | oui | dernière question du national ; traduction module → distance, quotient → angle |

## Avant

La banque n'avait aucun visuel sur les nombres complexes (aucun schéma, preset ou modèle 3D ne correspond) : 0 existant relié.

## Après

### Versés depuis les diapositives du cours (33, `scene:math_ch6_nombres_complexes/<slug>`, pages de `maths/operations-formes-tableau/`, toutes vérifiées avec `?lecture=auto`, sans erreur JS)
- K1 : `i-quart-de-tour`, `puissances-de-i` (simulation), `reels-imaginaires-purs`, `egalite-deux-equations`, `fois-i`
- K2 : `produit-algebrique`, `quotient-conjugue`, `z-fois-conjugue`, `national-2023`
- K3 : `placer-un-point` (simulation), `affixe-vecteur`, `affixe-milieu`
- K4 : `conjugue-miroir` (simulation), `conjugue-reel`, `egalite-deux-equations`, `z-fois-conjugue`, `conjugue-inverse`
- K5 : `module-triangle`, `module-cercle`, `module-produit`, `distance-ab`, `egalite-distances-2025`
- K6 : `argument-angle` (simulation), `argument-axes`, `argument-quadrants`, `forme-trigo-passage`, `forme-trigo-signes`, `fausses-formes`, `angles-remarquables`, `forme-trigo-retour`
- K7 : `produit-arguments`, `fois-i`, `conjugue-inverse`, `moivre-spirale` (simulation), `moivre-reel`, `module-produit`
- K8 : `points-alignes` (simulation), `nature-triangle`, `egalite-distances-2025`, `national-2023`, `reels-imaginaires-purs`, `module-cercle`, `distance-ab`, `affixe-milieu`

### Créés (11)
Pages (`frontend/public/media/simulations/banque/math_ch6_nombres_complexes/`, aides locales dans `ajouts.js`) :
- `anim:math_ch6_nombres_complexes/ensembles-cercle` (K8, K5) — `ensembles.html?vue=cercle` : |z − (1 + i)| = 2, M tourne autour de A et trace le cercle ; piège du signe pour lire le centre.
- `anim:math_ch6_nombres_complexes/ensembles-mediatrice` (K8) — `ensembles.html?vue=mediatrice` : AM = BM, M glisse sur la médiatrice, équation y = x.
- `sim:math_ch6_nombres_complexes/ensembles-libre` (K8, K5) — `ensembles.html?vue=libre` : M à glisser, AM et BM comparés.
- `sim:math_ch6_nombres_complexes/forme-trigo-quadrants` (K6) — `forme-trigo.html?vue=quadrants` : M à glisser sur les 16 angles remarquables, valeurs exactes, angle de base, θ choisi par les signes, forme trigonométrique.
- `anim:math_ch6_nombres_complexes/forme-trigo-methode` (K6, K5) — `forme-trigo.html?vue=methode` : −1 − i√3 en 4 étapes (troisième quart, θ = −2π/3).

Croquis (`frontend/src/components/session/schemas/cours/math_ch6_nombres_complexes.ts`, positions calculées depuis les affixes, fractions en vraies fractions) :
- `schema:math_ch6_croquis_module_argument` (K5, K6)
- `schema:math_ch6_croquis_quatre_quarts` (K6)
- `schema:math_ch6_croquis_quotient_conjugue` (K2, K4)
- `schema:math_ch6_croquis_regles_trigo` (K7)
- `schema:math_ch6_croquis_dictionnaire_geometrie` (K8, K5)
- `schema:math_ch6_croquis_equation_conjugue` (K4)

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation/simulation/scène).

## Ce qui manque encore
- K8 : ensemble « droite » par Re(Z) = 0 / Im(Z) = 0 sous forme d'animation dédiée (seulement dans la scène du national 2023) ; angle de deux vecteurs (AB⃗, CD⃗) quelconques.
- K7 : animation dédiée « Moivre : montrer qu'une puissance est imaginaire pure ».
- K3 : croquis du parallélogramme z_A + z_C = z_B + z_D.
- Le catalogue des schémas (`tools/generate_schema_catalog.py`) reste à régénérer pour que les 6 croquis entrent dans la banque.
