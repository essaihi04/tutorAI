# Banque des visuels — math_ch2_derivation_etude_fonctions (Dérivation et étude des fonctions)

Index : `backend/data/banque/math_ch2_derivation_etude_fonctions.json` (`python tools/banque/verifier_index.py math_ch2_derivation_etude_fonctions` → OK).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Dérivabilité en un point, à droite et à gauche | oui | oui | presque chaque année au national ; il faut lever la forme 0/0 du taux et séparer droite et gauche |
| K2 | Tangente, demi-tangente : équation et interprétation | oui | oui | l'équation est facile, mais l'interprétation (point anguleux, sens de la demi-tangente verticale) est un piège classique |
| K3 | Calculer une dérivée | oui | non | toute étude commence par f'(x) ; c'est mécanique (erreurs : quotient, u' oublié) |
| K4 | Tableau de variations, extremum, signe | oui | oui | à chaque problème ; difficile avec une fonction auxiliaire |
| K5 | Concavité, point d'inflexion | oui | oui | piège : f'' = 0 sans changement de signe |
| K6 | Branches infinies | oui | oui | confusion entre asymptote oblique et branche parabolique ; asymptote verticale mal dessinée |
| K7 | Position relative courbe / droite | oui | non | souvent avec l'asymptote oblique ; un signe à étudier |
| K8 | Axe ou centre de symétrie | non | non | moins fréquent au national |
| K9 | Construire et lire une courbe | oui | oui | beaucoup de points ; il faut tout rassembler, puis lire le nombre de solutions |
| K10 | Dérivée de la réciproque, sa courbe | oui | oui | presque chaque année ; trouver x₀ et la condition f'(x₀) ≠ 0 |

## Avant : ce que la banque avait déjà

- `schema:math_derivation` (K3, K4) : la fiche générale des dérivées (elle contient aussi eˣ et ln, vus plus tard).
- `schema:math_croquis_asymptotes` (K6) : les asymptotes verticale et horizontale (croquis du cours Limites).
- Aucun preset ni modèle 3D de maths.

## Après

### Versées depuis les diapositives (30 scènes, `scene:math_ch2_derivation_etude_fonctions/<slug>`, pages `maths/derivation-tableau/`)
- K1 : `secante-tangente`, `calcul-nombre-derive`, `point-anguleux`, `demi-tangente-verticale`, `morceaux-national`.
- K2 : `equation-tangente`, `sens-demi-tangente` (et les scènes de K1).
- K3 : `produit-rectangle`, `tableau-derivees`, `produit-quotient`.
- K4 : `signe-variations`, `minimum-inegalite`, `fonction-auxiliaire`, `etude-complete`.
- K5 : `tangente-roule`, `x4-sans-inflexion`.
- K6 : `branche-verticale`, `branche-oblique`, `branche-parabolique-oy`, `branche-direction`, `arbre-branches`.
- K7 : `position-relative`, `branche-oblique`.
- K8 : `axe-symetrie`, `centre-symetrie`.
- K9 : `trace-etapes`, `lire-solutions`, `etude-complete`.
- K10 : `miroir-reflet`, `miroir-pentes`, `miroir-verticale`, `reciproque-national`.

### Créées (11)
Pages au tableau (`frontend/public/media/simulations/banque/math_ch2_derivation_etude_fonctions/`, elles se dessinent seules avec `?lecture=auto`) :
- `anim:…/taux-derivable`, `anim:…/taux-anguleux`, `anim:…/taux-verticale` (`taux-accroissement.html?vue=derivable|anguleux|verticale`, K1, K2) : une approche numérique. Le tableau des valeurs du taux pour h = 1 ; 0,5 ; 0,1 ; 0,01 s'allume valeur par valeur, à droite et à gauche, pendant que la sécante pivote. On lit ensuite la limite et ce qu'elle veut dire sur la courbe.
- `anim:…/asymptote-verticale` (`asymptote-verticale.html`, K6, K9) : f(x) = (x + 1)/(x − 1). On part du signe du dénominateur, puis les valeurs de f s'allument une à une. La branche calculée part vers −∞ et vers +∞ le long de x = 1 et elle est coupée au bord du repère. Un piège en rose rappelle qu'il n'y a jamais de pic.
- `anim:…/pentes-inflexion` (`pentes-inflexion.html`, K5) : neuf tangentes sont posées sur x³ − 3x. Leurs pentes, comptées en les allumant, baissent puis remontent. On en déduit que f'' change de signe et qu'il y a un point d'inflexion en O.

Croquis SVG (`frontend/src/components/session/schemas/cours/math_ch2_derivation_etude_fonctions.ts`, toutes les courbes sont calculées) :
- `schema:math_ch2_croquis_interpretations` (K1, K2) : les quatre réponses possibles du taux.
- `schema:math_ch2_croquis_sens_demi_tangente` (K2) : les quatre cas de demi-tangente verticale, avec le piège.
- `schema:math_ch2_croquis_branches_infinies` (K6) : les six branches infinies, chacune avec sa limite et sa phrase.
- `schema:math_ch2_croquis_signe_derivee_variations` (K4) : f et f' superposées, puis le tableau.
- `schema:math_ch2_croquis_position_relative` (K7) : l'écart colorié et le tableau de signe.
- `schema:math_ch2_croquis_formulaire_derivees` (K3) : le formulaire du chapitre, avec ses pièges.

Chaque compétence clé ou difficile a au moins deux méthodes (croquis, animation, simulation).

## Ce qui manque encore
- K10 : il n'y a pas de croquis fixe (reflet et pente 1/f'(x₀) sur une seule figure).
- K9 : il n'y a pas de croquis fixe « l'ordre du tracé » ; seules les scènes du cours existent.
- K8 : il n'y a aucune création (la compétence n'est pas clé).
- K3 : il n'y a aucune simulation manipulable (dériver une composée pas à pas).
- Le catalogue des schémas est à régénérer (`tools/generate_schema_catalog.py`, fait par le coordinateur).

## À signaler (fichiers partagés)
`ajouts.js` (local) complète le kit sur deux points :
1. L'indice après le prime (« f'_d(1) ») : c'est une copie de ce que fait déjà `derivation-tableau/demi-tangentes.html`. Ce serait à mettre en commun dans `tableau.js`.
2. Une fraction dont un étage porte un exposant « ⁻ » ou « ² » (« ⟦2|0⁻⟧ ») : `exposants.js` passe avant la fraction et la casse. C'est à corriger dans `maths/commun/exposants.js`.
