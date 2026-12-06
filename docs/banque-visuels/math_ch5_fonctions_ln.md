# Banque des visuels — math_ch5_fonctions_ln (Fonctions logarithmiques)

Index : `backend/data/banque/math_ch5_fonctions_ln.json` (`python tools/banque/verifier_index.py math_ch5_fonctions_ln` → OK).
47 visuels : 2 existants reliés, 34 scènes versées depuis le cours, 11 créations (4 pages au tableau + 7 croquis SVG).

## Compétences

| id | clé | difficile | pourquoi |
|---|---|---|---|
| K1 définition, dérivée, signe, e, courbe | oui | non | ln 1 = 0, ln′ = 1/x, signe et croissance servent dans chaque problème |
| K2 ensemble de définition | oui | oui | 1ʳᵉ question de chaque étude ; oubli d'une condition, u ≥ 0, ln\|u\| |
| K3 propriétés algébriques | oui | oui | pièges ln(a + b), ln(x²) = 2 ln x |
| K4 équations, inéquations, systèmes | oui | oui | domaine oublié, solution interdite gardée, borne 0 oubliée |
| K5 limites de base | oui | oui | asymptotes, croissances comparées, formes indéterminées |
| K6 dériver ln u, signe de f′ | oui | non | demandé chaque année (1 − ln x, fonction auxiliaire) |
| K7 primitives u′/u | non | oui | coefficient à faire apparaître, valeur absolue |
| K8 étude complète, inégalité auxiliaire | oui | oui | le problème d'analyse du national ; c'est là que se perdent le plus de points |
| K9 logarithme décimal | non | non | peu de points en maths, utile pour le pH |

## Avant (déjà dans la banque, qui collent)
- `schema:math_croquis_asymptotes` (K5, K8), `schema:math_croquis_formes_indeterminees` (K5).
- `schema:math_exp_ln` n'est **pas** relié : sa courbe de ln est tracée à la main (courbes de Bézier), pas calculée.
- Aucun preset ni modèle 3D sur ln.

## Après

### Versées depuis le cours (`scene:math_ch5_fonctions_ln/<slug>`, URL `maths/ln-tableau/…?vue=…`, 34)
- K1 : famille, choix, monte, signe, nombre-e, tangente (avec K8), bilan
- K2 : domaine-une, domaine-quotient, domaine-valeur-absolue
- K3 : barres-produit, produit-translation (simulation), barres-puissance, somme-piege
- K4 : compare, trier, inequation, changement-x
- K5 : lente, plonge, course (simulation), zero-plus, nombre-derive (simulation), plus-fort
- K6 : derivee-u, signe-derivee, auxiliaire (avec K8)
- K7 : uprime-tableau, uprime-miroir
- K8 : inegalite (simulation), position, construire-2019
- K9 : log-regle, log-ph
Toutes vérifiées : s'ouvrent seules avec `?lecture=auto`, aucune erreur JS.

### Créées
Pages au tableau (`frontend/public/media/simulations/banque/math_ch5_fonctions_ln/`) :
- `sim:math_ch5_fonctions_ln/domaine-glisser` (K2) : on promène x ; ln(u(x)) existe là où la courbe de u est au-dessus de l'axe ; tableau de signe, D_f, puis les branches de f qui plongent en −1 et 2.
- `sim:math_ch5_fonctions_ln/equation-ln-r` (K4) : on bouge la droite y = r ; un seul point en eʳ ; ln x < r ⇔ 0 < x < eʳ ; piège du domaine.
- `anim:math_ch5_fonctions_ln/etude-lnx-sur-x` (K8, K5, K6) : étude complète de (ln x)/x dans l'ordre du bac.
- `sim:math_ch5_fonctions_ln/pente-un-sur-x` (K1, K6) : la pente de la tangente à ln reportée en hauteur dessine 1/x.
- `ajouts.js` : aides locales (courbe calculée affinée près d'une asymptote verticale, segment sur l'axe, promenade, droite horizontale) + correctif local fraction/exposant (voir plus bas).

Croquis (`frontend/src/components/session/schemas/cours/math_ch5_fonctions_ln.ts`, courbes calculées) :
- `schema:math_ch5_ln_croquis_courbe_reference` (K1, K5, K8)
- `schema:math_ch5_ln_croquis_six_limites` (K5)
- `schema:math_ch5_ln_croquis_regles_pieges` (K3)
- `schema:math_ch5_ln_croquis_derivee_primitive` (K6, K7)
- `schema:math_ch5_ln_croquis_domaine` (K2)
- `schema:math_ch5_ln_croquis_equation_methode` (K4)
- `schema:math_ch5_ln_croquis_log_decimal` (K9)

Chaque compétence clé/difficile a maintenant au moins deux méthodes (croquis + animation/simulation/scène).

## Ce qui manque encore
- K4 : une animation des systèmes (changement d'inconnues) et du « plus petit entier n » (qⁿ < a).
- K8 : une simulation de position courbe/droite (signe de f(x) − x) à manipuler ; l'étude de ln(u(x)) (diapositives ln_e6*) n'a pas de visuel.
- K7 : pas de page animée créée (seulement les scènes du cours et le croquis).

## Problèmes signalés (fichiers partagés, non modifiés)
- `maths/commun/exposants.js` : un texte qui contient à la fois une fraction `⟦…|…⟧` et un exposant (« ⟦1 − ln x|x²⟧ ») n'est pas écrit en fraction (les ⟦ | ⟧ restent affichés). Corrigé localement dans `ajouts.js` (le texte passe d'abord par `_texteFractions`) ; à reporter dans exposants.js.
- `tools/banque/apercu.mjs page` : le fond `#0f2a22` est posé sans `!important`, donc écrasé par `background: transparent !important` de maths.css ; les captures sont sur fond blanc (craie blanche invisible). Il faut `style.setProperty('background', '#0f2a22', 'important')`.
- Le kit : après `set_parameters`, l'arrêt sur le dernier moment reprend les instants calculés avant le changement ; si un texte change de longueur avec le paramètre, la fin est coupée. Dans mes pages, les textes qui dépendent du paramètre ont une `duree` fixe.
- Les pages du cours tracent ln en rouge, alors que le lexique dit courbe cyan ; mes créations suivent le lexique.
