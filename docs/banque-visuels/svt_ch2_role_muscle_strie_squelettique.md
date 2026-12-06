# Banque des visuels : svt_ch2_role_muscle_strie_squelettique (Rôle du muscle strié squelettique)

Index : `backend/data/banque/svt_ch2_role_muscle_strie_squelettique.json` (50 items ; `python tools/banque/verifier_index.py svt_ch2_role_muscle_strie_squelettique` → OK).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Lire un myogramme (secousse : 3 phases, amplitude, durées) | oui | non | lu dans presque tous les sujets |
| C2 | Intensité (seuil, recrutement), fréquence (fusion, tétanos), fatigue | oui | oui | confusion fusion incomplète / complète, tétanos imparfait / parfait ; c'est la phase où tombe l'excitation suivante qui compte |
| C3 | Phénomènes thermiques et chimiques | oui | non | chaleur initiale / retardée, dosages : à relier à la régénération de l'ATP |
| C4 | Organisation du muscle jusqu'au sarcomère, légende | oui | non | restitution fréquente (légender) |
| C5 | Sarcomère relâché / contracté, glissement | oui | oui | piège : les filaments ne raccourcissent pas, la bande A ne change pas |
| C6 | ATP et Ca²⁺ nécessaires, mécanisme de la contraction | oui | oui | ordre des étapes, double rôle de l'ATP (hydrolyse / détachement) |
| C7 | Voies de régénération de l'ATP (équations, comparaison) | oui | non | restitution chaque année |
| C8 | Effort, fibres, voie bloquée → voie dominante | oui | oui | exploitation de documents, raisonner en voie dominante |
| C9 | Raisonner sur un document comme à l'épreuve | oui | oui | toute l'épreuve |

## Avant : visuels déjà dans la banque, reliés (13)

- C4 : `schema:svt_croquis_hierarchie_muscle`, `schema:svt_muscle_sarcomere` (aussi C5), `schema:svt_fibre_musculaire`, `modele3d:muscle_excitation_contraction` (aussi C6).
- C5 : `preset:svt_ch1_glissement_sarcomere`.
- C6 : `preset:svt_ch1_couplage_excitation_contraction`, `preset:svt_ch1_cycle_actomyosine`, `schema:svt_croquis_cycle_actomyosine`, `preset:svt_ch1_cycle_atp` (aussi C7).
- C3 : `preset:svt_ch1_chaleurs_muscle`, `schema:svt_croquis_chaleurs_muscle`.
- C7/C8 : `preset:svt_ch1_filieres_effort`, `schema:svt_croquis_filieres_muscle`.
- Écartés : `schema:svt_croquis_myogrammes` et `preset:svt_ch1_myogrammes` (termes hors cours, « sommation », « tétanos incomplet/complet » ; courbes dessinées à la main, tétanos imparfait irrégulier) — remplacés par le croquis calculé `svt_ch2_croquis_reponses_intervalle`.

## Après : scènes versées du cours (29, `scene:svt_ch2_role_muscle_strie_squelettique/…`)

- C1 : `myographe-montage` (scène), `myographe-secousse` (animation).
- C2 : `intensite`, `sommation-deux`, `sommation-serie`, `sommation-nomme` (simulations), `sommation-fatigue` (animation).
- C3 : `chaleur` (simulation, aussi C7), `consommation` (scène).
- C4 : `structure`, `sarcomere-construire`, `calcium-molecules` (animations), `sarcomere-etiquettes` (simulation).
- C5 : `sarcomere-contraction` (simulation).
- C6 : `exigences`, `atpase` (scènes), `calcium-acces`, `cycle`, `cycle-etapes` (animations).
- C7/C8 : `voies` (simulation), `national-trois-voies`, `national-intensite`, `inhibiteurs` (scènes).
- C8/C9 : `national-fibres`, `national-chaine`, `national-nageurs`, `national-entraine` (animations : correction jouée sur la figure), `enonce-2016` (feuille d'examen), `carte`.

## Après : créations (8)

Pages au tableau (`frontend/public/media/simulations/banque/svt_ch2_role_muscle_strie_squelettique/`, réutilisent `commun.js`, `recit.js`, `myogramme.js` du cours et `lexique-muscle.js`) :
- `sim:svt_ch2_role_muscle_strie_squelettique/lire-myogramme` (C1, simulation) : curseur à glisser sur la secousse ; t, amplitude, phase ; dents de 0,01 s comptées en s'allumant ; bilan et piège.
- `anim:svt_ch2_role_muscle_strie_squelettique/pourquoi-fusion` (C2, animation) : trois cas superposés (Δ = 0,15 / 0,07 / 0,03 s), phase de S1 où tombe S2 allumée, secousses seules en pointillés.
- `anim:svt_ch2_role_muscle_strie_squelettique/chaine-contraction` (C6, C9, animation) : chaîne causale en 8 cases peintes, cycle, pannes sans Ca²⁺ / sans ATP.

Croquis SVG (`frontend/src/components/session/schemas/cours/svt_ch2_role_muscle_strie_squelettique.ts`, courbes calculées avec le modèle du cours) :
- `schema:svt_ch2_croquis_secousse_legendee` (C1)
- `schema:svt_ch2_croquis_reponses_intervalle` (C2)
- `schema:svt_ch2_croquis_sarcomere_relache_contracte` (C5, C4)
- `schema:svt_ch2_croquis_etapes_contraction` (C6)
- `schema:svt_ch2_croquis_trois_voies_atp` (C7, C8)

## Ce qui manque encore

- C3 : pas de création propre (couvert par `chaleur`, `consommation` et l'existant) ; un croquis des dosages avant/après manque.
- C8 : une simulation « effort → voie dominante » avec intensité ET durée réglables (la page `voies` ne règle que la durée).
- C9 : un croquis « méthode : décrire / comparer / déduire » générique.
- Les équations biologiques sont écrites sans états physiques, comme dans le cours.
- Lancer `python tools/generate_schema_catalog.py` pour que les 5 croquis entrent au catalogue.
