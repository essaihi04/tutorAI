# Banque des visuels — phys_ch2_ondes_periodiques (Ondes mécaniques progressives périodiques)

Index : `backend/data/banque/phys_ch2_ondes_periodiques.json` (45 items ; `python tools/banque/verifier_index.py phys_ch2_ondes_periodiques` → OK).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|----|-----------|-----|-----------|----------|
| C1 | Définir / reconnaître une onde progressive périodique | non | non | QCM ou première question, peu d'erreurs |
| C2 | T et N sur un enregistrement / oscillogramme | oui | non | lecture divisions × sensibilité presque chaque année ; erreurs d'unité dans N = 1/T |
| C3 | λ sur l'aspect du milieu, distinguer T et λ | oui | oui | compter les crêtes au lieu des intervalles ; confondre y(x) et y(t) |
| C4 | λ = v·T, v = λ·N | oui | non | utilisée dans tous les exercices (2017 N, 2020 N, 2022 R) |
| C5 | En phase / opposition de phase | oui | oui | unité de d et λ, confusion kλ / (2k+1)λ/2 |
| C6 | Stroboscope et deux récepteurs : mesurer λ et v | oui | oui | N = k·N_e, retour en phase d = n·λ |
| C7 | Diffraction : condition et invariants | oui | non | a ≤ λ, N, λ, v inchangés (2020 N) |
| C8 | Milieu dispersif | oui | non | comparer v (pas λ) pour deux fréquences |
| C9 | Retard, y_M(t) = y_S(t − τ) | oui | oui | signe de τ, conversion, τ = kT ↔ en phase |

## Avant (déjà dans la banque, et qui colle)

Presque rien pour ce chapitre : les croquis existants sont ceux du chapitre 1. Reliés à C9 seulement :
`schema:phys_croquis_retard`, `schema:phys_croquis_signaux_retard`, `preset:phys_ch1_propagation_onde` (variante retard).
Aucun modèle 3D pertinent.

## Après

### Versées depuis les diapositives (31 scènes, `scene:phys_ch2_ondes_periodiques/<slug>`, URL du cours telles quelles)
- C1 : corde-vibreur, frise-periodique, rappel-sinusoide, sons-non-sinusoidal
- C2 : corde-periode, frequence-inverse (simulation), oscillo-national, recepteurs-ecran, corde-double
- C3 : corde-lambda, corde-double, cuve-rides, cuve-rectiligne, cuve-compter, strobo-immobile, national-2017, national-2020
- C4 : corde-avance, national-2017, national-2020, national-2022
- C5 : corde-phase (simulation), methode-phase (simulation), recepteurs-reculer
- C6 : strobo-eclair, strobo-immobile (simulation), strobo-ralenti, recepteurs-reculer, recepteurs-ecran, recepteurs-deja-ecartes, cuve-compter
- C7 : fente-large, fente-etroite (simulations), ultrasons-diffraction, national-2020
- C8 : cuve-frequence, air-comparaison, milieu-dispersif (simulation)
- C9 : corde-retard, national-2022, source-yM-2022

Écartées : ouverture/fermeture, transitions, feuilles d'énoncé (`shared/examen/feuille.html`), URLs `&depart=` (elles s'ouvrent figées et ne se dessinent pas seules avec `?lecture=auto`).

### Créées (10)
Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch2_ondes_periodiques.ts`, sinusoïdes calculées) :
- `schema:phys_ch2_double_periodicite` (C3, C2, C4)
- `schema:phys_ch2_phase_opposition` (C5)
- `schema:phys_ch2_recepteurs_lambda` (C6, C5)
- `schema:phys_ch2_diffraction` (C7)
- `schema:phys_ch2_milieu_dispersif` (C8)
- `schema:phys_ch2_retard_periodique` (C9)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch2_ondes_periodiques/`, pilote commun `anim.js`) :
- `anim:phys_ch2_ondes_periodiques/oscillogramme-periode` (C2) : les 5 divisions s'allument une à une, T puis N
- `anim:phys_ch2_ondes_periodiques/compter-intervalles` (C3, C6) : piège des crêtes, intervalles allumés, λ = d/n
- `anim:phys_ch2_ondes_periodiques/periode-avance-lambda` (C4, C3) : corde et film de la source tracés ensemble
- `sim:phys_ch2_ondes_periodiques/phase-deux-courbes` (C5) : on glisse P, les films y_M(t) et y_P(t) se superposent ou s'opposent

Chaque compétence clé/difficile a au moins deux méthodes (croquis + animation/simulation/scène).

## Ce qui manque encore
- Lexique : le **vibreur** de la corde n'est pas dans `shared/lexique/` (il est local à `corde.html`) ; copié fidèlement dans `ajouts.js` — à verser dans `Lexique.physique.ondes.vibreur` et sa fiche.
- Pas d'animation créée pour C7, C8 (les scènes du cours, dont des simulations à poignée, suffisent pour l'instant) ni pour le stroboscope (C6 : 3 scènes versées).
- C1 n'a pas de création (compétence peu difficile).
- Un croquis de la condition stroboscopique N = k·N_e pourrait compléter C6.
- `python tools/generate_schema_catalog.py` reste à lancer (coordinateur) pour les 6 croquis.
