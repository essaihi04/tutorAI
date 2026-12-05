# Banque des visuels — phys_ch5_energie_nucleaire (Noyaux, masse et énergie)

Index : `backend/data/banque/phys_ch5_energie_nucleaire.json` (`python tools/banque/verifier_index.py phys_ch5_energie_nucleaire` → OK).

## Compétences

| id | clé | difficile | pourquoi |
|---|---|---|---|
| C1 E = m·c², unités u / MeV / J | oui | oui | conversions dans tous les exercices ; « 1 u = 931,5 MeV » sans /c² |
| C2 défaut de masse | oui | non | première question fréquente (2022 R) |
| C3 E_ℓ et E_ℓ/A | oui | oui | chaque année ; oubli du × 931,5 ou de la division par A |
| C4 stabilité, courbe d'Aston | oui | oui | piège « plus grande E_ℓ = plus stable » (2019, 2023) |
| C5 fission / fusion, Soddy | oui | non | équation à compléter, question d'ouverture |
| C6 E_lib par les masses | oui | oui | chaque année ; signe de Δm et ΔE, E_lib = abs(ΔE) |
| C7 E_lib par les E_ℓ, diagramme | oui | oui | ordre réactifs − produits inversé (2020, 2023) |
| C8 échantillon, fission vs fusion | non | oui | N = m·N_A/M, unités g et g/mol, MeV → J (2025) |
| C9 rédiger comme le barème | non | non | synthèse de méthode |

## Avant

Aucun visuel de la banque existante ne couvrait le chapitre (seul `schema:chem_radioactivite`, décroissance radioactive, hors compétences ici). Aucun preset ni modèle 3D.

## Après

**32 scènes versées** (`scene:phys_ch5_energie_nucleaire/<slug>`, URL du cours avec `?vue=`/`?fig=`, toutes vérifiées avec `?lecture=auto`, sans erreur JS) :
einstein, unites, 931 (C1) ; balance-helium, defaut-formule, national-2022-carbone14 (C2) ; liaison-separer, liaison-former, liaison-calcul, par-nucleon (C3) ; stabilite, aston-comparer (simulation), aston-courbe, national-2019-radon (C4) ; spontanee, fission, chaine, fusion, soddy (C5) ; balance-fusion, methode-masses, balance-fission, national-2016-fusion, national-2017-cobalt (C6) ; diagramme-fusion, methode-liaison, national-2023-liaison, national-2020-polonium (C7) ; echantillon, comparaison, national-2025-cadmium (C8) ; cas-types (C9).

**9 créations** :
- croquis (`frontend/src/components/session/schemas/cours/phys_ch5_energie_nucleaire.ts`) :
  `schema:phys_ch5_croquis_unites` (C1), `schema:phys_ch5_croquis_defaut_masse` (C2, C3),
  `schema:phys_ch5_croquis_aston` (C4, C5 ; courbe calculée par interpolation monotone des valeurs du cours),
  `schema:phys_ch5_croquis_fission_fusion` (C5), `schema:phys_ch5_croquis_deux_methodes` (C6, C7, C9) ;
- pages (`frontend/public/media/simulations/banque/phys_ch5_energie_nucleaire/`, moteur commun `moteur.js`) :
  `sim:phys_ch5_energie_nucleaire/conversion-masse-energie` (C1, C3 ; poignée m sur une règle en u, deux chemins MeV / J),
  `anim:phys_ch5_energie_nucleaire/piege-el-par-nucleon` (C3, C4 ; histogrammes à barres collées E_ℓ puis E_ℓ/A, noyaux peints par `Lexique.noyau`),
  `anim:phys_ch5_energie_nucleaire/signe-delta-m` (C6 ; barres de masse sur axe coupé, la tranche disparue devient ΔE),
  `sim:phys_ch5_energie_nucleaire/echantillon-energie` (C8 ; poignée m en g, N, E, équivalent pétrole).

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation, et souvent simulation ou scène du national).

## Ce qui manque encore

- C7 : pas de diagramme énergétique manipulable (déplacer un palier) ; seulement les scènes du cours et le croquis des deux méthodes.
- C5 : pas de simulation « compléter l'équation » (A et Z à trouver par l'élève).
- C9 : pas de visuel propre au-delà des scènes du national et du croquis des deux méthodes.
- `python tools/generate_schema_catalog.py` reste à lancer (coordinateur) pour que les 5 croquis entrent au catalogue.
