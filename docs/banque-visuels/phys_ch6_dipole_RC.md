# Banque des visuels — phys_ch6_dipole_RC (Dipôle RC)

Index : `backend/data/banque/phys_ch6_dipole_RC.json` (42 items ; `python tools/banque/verifier_index.py phys_ch6_dipole_RC` → OK).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | condensateur, q = C·u_C, i = C·du_C/dt | oui | oui | dans chaque exercice RC ; signe de i (convention récepteur, i < 0 en décharge) |
| C2 | capacité équivalente, charge à courant constant | non | non | peu demandé ; la pente de u_C(t) ou de q(u) revient parfois |
| C3 | réponse à un échelon, brancher l'acquisition | non | oui | entrée Y / masse, continuité de u_C et saut de i |
| C4 | équation différentielle (charge, décharge) | oui | oui | question 1 de presque tous les sujets ; R·C oublié, second membre de la décharge |
| C5 | constantes de la solution, q(t), i(t), u_R(t) | oui | oui | identification A, τ, B chaque année ; courbes de i et u_R confondues |
| C6 | τ = R·C, unité, influence de R et C | oui | non | analyse dimensionnelle classique |
| C7 | τ graphiquement, exploiter les courbes | oui | oui | dans tous les sujets ; 63 % et 37 % confondus |
| C8 | énergie E_e = ½·C·u_C² | oui | non | question courte quasi systématique ; µF et carré oubliés |

## Avant

- La banque n'avait que `schema:phys_dipole_rc` (schéma général) : **non relié**, car ses courbes sont des Bézier approximatives et il contient un panneau RL hors chapitre (à refaire ou à retirer). Aucun preset ni modèle 3D sur le RC.
- Les scènes du cours (dossier `physics/dipole-rc-tableau/`) n'étaient pas dans la banque.

## Après

### Scènes versées (32, `origine: verse`, URL du cours telle quelle, ouvertes avec `?lecture=auto`)

`scene:phys_ch6_dipole_RC/` + condensateur-plaques, condensateur-charge, unites-capacite, intensite-pente (simulation), boite-relations (C1) ; association-parallele, association-serie (simulations), generateur-courant, droite-q-u (C2) ; montage-acquisition, enregistrement-charge, continuite-uc-i (C3) ; ed-charge, ed-decharge, tableau-huit-equations (C4) ; resolution-constantes, condition-initiale, q-et-i-charge, uc-ur-somme, decharge-solution, decharge-uc-i (C5) ; dimension-tau, tau-curseurs (simulation), courbe-R-C-double (C6) ; tau-tangente, tau-63, tau-37-descente, droite-du-dt, national-2022-tangente (C7) ; energie-lampe, energie-calcul (C8) ; bilan (plusieurs).

### Créés (10, `origine: cree`)

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch6_dipole_RC.ts`, courbes calculées à partir des exponentielles exactes) :
- `schema:phys_ch6_croquis_condensateur_relations` (C1) : armatures ±q, flèches i / u_C, q = C·u_C, i = C·du_C/dt, piège du signe de i.
- `schema:phys_ch6_croquis_associations` (C2) : parallèle et série.
- `schema:phys_ch6_croquis_montage_acquisition` (C3) : K à deux positions, entrée Y / masse, échelons montant et descendant.
- `schema:phys_ch6_croquis_equation_differentielle` (C4) : la méthode en quatre lignes, puis la décharge.
- `schema:phys_ch6_croquis_quatre_courbes` (C5, C3) : u_C, q, i, u_R en charge et en décharge.
- `schema:phys_ch6_croquis_dimension_tau` (C6) : [R·C] = [T], simplifications barrées.
- `schema:phys_ch6_croquis_lectures_tau` (C7) : tangente, 63 %, 37 %.

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch6_dipole_RC/`, moteur local `moteur.js` qui réutilise `tableau.js`, `commun.js` et `exposants.js` du cours) :
- `sim:phys_ch6_dipole_RC/lecture-tau` (`lecture-tau.html?vue=charge`) et `sim:phys_ch6_dipole_RC/lecture-tau-decharge` (`?vue=decharge`) (C7) : poignée P sur la courbe ; u_C/E en %, tangente en P qui coupe l'asymptote (ou l'axe des temps) τ plus loin.
- `sim:phys_ch6_dipole_RC/energie-uc` (C8) : poignée sur la parabole E_e(u_C), condensateur peint du lexique et jauge ; u_C double → E_e × 4.

Captures vérifiées : `/tmp/apercu-phys_ch6_dipole_RC/` (1280 × 640 et 1024 × 560, aucune erreur JS).

## Ce qui manque encore

- Une animation pas à pas créée pour C5 (identification de A, τ, B) autre que les scènes du cours : aujourd'hui scènes + croquis seulement.
- Une animation « oscilloscope en créneaux (GBF) » pour C3 / C7 (u_G et u_C sur deux voies) : pas faite.
- Refaire ou retirer `schema:phys_dipole_rc` (courbes approximatives, panneau RL hors chapitre).
- Rien de nouveau pour la charge à courant constant (C2) en dehors des scènes du cours.
