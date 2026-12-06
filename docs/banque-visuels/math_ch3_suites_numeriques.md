# Banque des visuels — Suites numériques (math_ch3_suites_numeriques)

Index : `backend/data/banque/math_ch3_suites_numeriques.json` (45 items, `verifier_index.py` : OK).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Termes, suites arithmétiques / géométriques, somme | oui | non | tombe chaque année (terme général, Sₙ) ; piège du nombre de termes n − p + 1 |
| K2 | Récurrence : minoration, majoration, encadrement | oui | oui | ouvre presque chaque exercice ; hérédité mal rédigée, blocage quand uₙ apparaît deux fois |
| K3 | Sens de variation | oui | non | demandé chaque année ; confusion « f croissante » / « (uₙ) croissante » |
| K4 | Suite auxiliaire, uₙ en fonction de n | oui | oui | presque chaque année ; faire apparaître q·vₙ, v₀, retour à uₙ |
| K5 | Limites (qⁿ, nᵅ, opérations, f(uₙ)) | oui | oui | conclut chaque exercice ; cas de qⁿ (q négatif, q ≤ −1), formes indéterminées |
| K6 | Convergence, comparaison | oui | oui | majorant pris pour la limite, inégalité qui devient large, chaîne kⁿ |
| K7 | uₙ₊₁ = f(uₙ) jusqu’à la limite | oui | oui | chaque année dans le problème ; conditions avant ℓ = f(ℓ), choix de la solution dans I |
| K8 | Plus petit rang, somme et sa limite | non | oui | nombre de termes, somme mixte, seuil traduit en inégalité sur n |

## Avant (existant dans la banque)

- `schema:math_croquis_formes_indeterminees` (K5) : relié.
- `schema:math_suites` (schemas_math.ts) : NON relié — il contient du hors programme (« théorème du point fixe », suites adjacentes), du texte 11 px et des fractions à plat.
- Aucun preset ni modèle 3D sur les suites.

## Après

### Versés depuis les diapositives du cours (32, `scene:math_ch3_suites_numeriques/<slug>`, URL du cours telle quelle)
- K1 : indices, arithmetique, terme-arith, terme-geo, nombre-termes (K1, K8)
- K2 : dominos, trois-titres, heredite-fraction, choisir-heredite, plancher (+ boite, K7/K2)
- K3 : monotonie, difference, sens-f (K3, K7)
- K4 : pourquoi-auxiliaire, auxiliaire-geometrique, auxiliaire-fraction
- K5 : serrement (simulation), reference, qn-positif, qn-negatif, glisse-q (simulation), image-f
- K6 : plafond, sous-plafond (simulation), gendarmes (simulation), ecart-bande
- K7 : escalier (simulation), boite, conditions
- K8 : rang, somme-mixte, limite-somme

Toutes se dessinent seules avec `?lecture=auto` (vérifié sur dominos, qn libre, arbres colonne, plafond sous_plafond, calculs a9).

### Créés (12)
Pages au tableau (`frontend/public/media/simulations/banque/math_ch3_suites_numeriques/`) :
- `anim:math_ch3_suites_numeriques/somme-gauss` (K1, K8) — barres collées + copie retournée = rectangle, termes comptés en les allumant.
- `anim:math_ch3_suites_numeriques/heredite-droite` (K2) — l’intervalle de l’hypothèse transporté sur trois droites graduées (× ½, + 1).
- `sim:math_ch3_suites_numeriques/distance-limite` (K4, K5) — l’écart à y = 4 divisé par 2 à chaque rang (vₙ = uₙ − 4), poignée u₀.
- `anim:math_ch3_suites_numeriques/escargot` (K7) — f décroissante : la construction tourne autour de (1 ; 1).
- `sim:math_ch3_suites_numeriques/seuil` (K8) — on glisse le seuil, les termes s’allument jusqu’au plus petit rang ; calcul n ≥ (3s − 1)/(1 − s).

Croquis SVG (`frontend/src/components/session/schemas/cours/math_ch3_suites_numeriques.ts`, points / courbes / escalier calculés) :
- `schema:math_ch3_croquis_arith_geo` (K1), `schema:math_ch3_croquis_recurrence` (K2), `schema:math_ch3_croquis_trois_outils_variation` (K3),
  `schema:math_ch3_croquis_suite_auxiliaire` (K4), `schema:math_ch3_croquis_qn_quatre_cas` (K5),
  `schema:math_ch3_croquis_criteres_convergence` (K6), `schema:math_ch3_croquis_etude_f_un` (K7).

Chaque compétence a maintenant au moins trois méthodes (croquis, animation et/ou simulation, scène).

## Ce qui manque encore
- Les croquis ne sont vus par `banque.py` qu’après `python tools/generate_schema_catalog.py` (pas encore lancé).
- K3 : pas de simulation manipulable propre (le quotient uₙ₊₁/uₙ n’a qu’un croquis).
- K6 : une animation pas à pas de la chaîne « 0 < uₙ₊₁ ≤ k·uₙ ⇒ uₙ ≤ kⁿu₀ » sur le graphe (seule la scène gendarmes?vue=membre existe ; non versée).
- K5 : limite d’une fraction en n / formes indéterminées propres aux suites (la scène nuage?vue=fraction existe, non versée).
- Quand le cours quittera `en_attente/`, `_scenes_des_cours` indexera aussi ces pages sous un id `scene:<sha1>` : doublon possible avec les scènes versées.
