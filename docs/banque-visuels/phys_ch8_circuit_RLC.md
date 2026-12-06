# Banque des visuels — phys_ch8_circuit_RLC (Oscillations libres d'un circuit RLC série)

Index : `backend/data/banque/phys_ch8_circuit_RLC.json` (`python tools/banque/verifier_index.py phys_ch8_circuit_RLC` → OK).
Valeurs du cours partout : E = 6 V, C = 4 µF, L = 0,1 H, R + r = 20 Ω, T₀ = 2π√(LC) ≈ 4 ms (2020 N pour le calcul de C).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | décharge dans une bobine, i = dq/dt = C·du_C/dt, u_b(0⁺) | oui | oui | signe de i et u_b(0⁺) = −E presque chaque année ; signe de i (pente de u_C) et signe moins de u_b(0⁺) mal faits |
| C2 | régimes périodique / pseudo-périodique / apériodique, rôle de R + r | oui | non | reconnaissance quasi systématique ; idée fausse « la résistance fait osciller » |
| C3 | équation différentielle en q ou u_C (RLC, LC) | oui | oui | dans presque tous les sujets ; second membre E au lieu de 0, oubli de r·i, dérivation |
| C4 | solution U_m·cos(2πt/T₀ + φ), T₀ = 2π√(LC), U_m et φ | oui | oui | chaque année ; φ : cos φ donne deux angles, le sens de départ choisit |
| C5 | lire T, T ≈ T₀, calculer L ou C, influence de L et C | oui | non | presque tous les sujets ; unités et oubli du carré |
| C6 | E = ½·C·u_C² + ½·L·i², échange condensateur ↔ bobine | oui | non | très fréquent, peu de calcul |
| C7 | amortissement par effet Joule, dE/dt = −(R + r)·i², énergie perdue | oui | oui | régulier ; dérivation de E, choix des instants (i = 0), (U₁² − U₂²) ≠ (U₁ − U₂)² |
| C8 | entretien u_G = k·i, k = R + r | non | non | moins fréquent, raisonnement court |

## Avant

La banque n'avait pour ce chapitre que `schema:phys_rlc` (schemas_physics.ts). **Non relié** : il contient du hors programme
(régime sinusoïdal forcé, impédance, résonance, facteur de qualité, bande passante — interdits par `perimetre.json`) et des
courbes dessinées à la main. Aucun preset ni modèle 3D pour le RLC.

## Après

### Scènes versées depuis le cours (23, `origine: verse`, toutes vérifiées avec `?lecture=auto`)

- C1 : `scene:phys_ch8_circuit_RLC/decharge-bascule` (animation), `…/signe-de-i` (animation, aussi C4), `…/maille-ub-depart` (animation, aussi C3), `…/national-2025N` (scène, aussi C3, C5, C7)
- C2 : `…/oscillogramme-pseudo` (scène, aussi C5), `…/oscillogramme-aperiodique` (scène), `…/regimes-curseur` (simulation), `…/national-2021R-deux-resistances` (scène), `…/national-2020N` (scène, aussi C5, C8)
- C3 : `…/national-2022N-equation` (scène)
- C4 : `…/phase-conditions-initiales` (animation), `…/periode-propre-T0` (scène, aussi C5), `…/national-2022N-choisir-courbe` (scène, aussi C5)
- C5 : `…/observer-L-C` (simulation), `…/influence-C` (scène), `…/isoler-C-carre` (animation), `…/national-2023N-calcul-C` (scène)
- C6 : `…/echange-circuit` (animation), `…/energie-echange` (animation)
- C7 : `…/energie-amortie` (animation), `…/national-2022N-energie-dissipee` (scène, aussi C6)
- C8 : `…/entretien` (animation), `…/national-2022N-entretien` (scène)

Écartés : diapositives d'ouverture/carte (`carte.html`), feuilles d'énoncé (`shared/examen/feuille.html`), `bilan.html` (page
personnelle « ce qu'il te reste à retravailler » avec `?lecture=auto`), rappels venant d'autres chapitres (RC, RL).

### Créations (10, `origine: cree`)

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch8_circuit_RLC.ts`, courbes calculées par la solution exacte) :
- `schema:phys_ch8_rlc_croquis_signe_i` (C1) — maille fléchée, pente de u_C → signe de i, u_b(0⁺) = −E et piège du signe
- `schema:phys_ch8_rlc_croquis_trois_regimes` (C2) — trois régimes côte à côte, mêmes L et C, seule R + r change
- `schema:phys_ch8_rlc_croquis_equation` (C3) — l'équation en quatre lignes, version u_C, cas LC
- `schema:phys_ch8_rlc_croquis_phase` (C4) — deux courbes depuis 3 V + cercle trigonométrique, φ = −π/3
- `schema:phys_ch8_rlc_croquis_calcul_lc` (C5) — 3T sur l'oscillogramme de 2020 N, C = T₀²/(4π²L) = 2,5 µF, pièges
- `schema:phys_ch8_rlc_croquis_energie_echange` (C6) — E_e, E_m, E sur 1,5 T₀ et réservoirs à 0, T₀/4, T₀/2
- `schema:phys_ch8_rlc_croquis_energie_dissipee` (C7) — E par paliers, pente max quand |i| max, |ΔE| = 4·10⁻⁵ J

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch8_circuit_RLC/`) :
- `anim:phys_ch8_circuit_RLC/quatre-quarts` (C1, C6) — circuit LC vivant (charges qui s'inversent, flèche de i, deux réservoirs) synchronisé avec u_C(t) et i(t), arrêt à chaque quart de T₀
- `sim:phys_ch8_circuit_RLC/phase` (C4) — on fait glisser M sur le cercle : départ U_m·cos φ, monte/descend selon sin φ ; « Faire tourner »
- `sim:phys_ch8_circuit_RLC/pente-energie` (C7) — curseur t : tangente à E(t) = −(R + r)·i², paliers quand i = 0, |ΔE| entre deux sommets

Chaque compétence clé/difficile a maintenant au moins trois méthodes (croquis + animation/scène + simulation pour C2, C4, C5, C7).

## Ce qui manque encore

- C3 : pas de simulation (une page où l'élève remplace lui-même chaque tension serait utile) ; C8 : pas de croquis dédié.
- `schema:phys_rlc` (schemas_physics.ts) devrait être corrigé ou retiré : hors programme pour le bac BIOF (résonance, impédance, facteur de qualité).
- Le catalogue `schema_catalog.py` est à régénérer (`tools/generate_schema_catalog.py`) pour que les 7 croquis soient visibles côté serveur.
