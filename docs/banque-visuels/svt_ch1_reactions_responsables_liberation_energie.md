# Banque des visuels : svt_ch1_reactions_responsables_liberation_energie (05/12/2026)

Index : `backend/data/banque/svt_ch1_reactions_responsables_liberation_energie.json` (54 items, `verifier_index.py` : OK).

## Compétences
| id | clé | difficile | pourquoi |
|---|---|---|---|
| C1 ATP (hydrolyse, phosphorylation) | oui | non | restitution presque chaque année |
| C2 ExAO levures : respiration / fermentation | oui | oui | document fréquent ; les élèves déduisent sans décrire |
| C3 Glycolyse | oui | non | réaction globale ; piège du gain net 4 − 2 |
| C4 Mitochondrie, lieux des étapes | oui | non | schéma à légender ; confusion des lieux |
| C5 Matrice : acétyl-CoA, Krebs | oui | oui | comptages, oubli du × 2 |
| C6 Chaîne respiratoire, inhibiteur | oui | oui | cœur du national, la notion la plus difficile |
| C7 Fermentations comparées | oui | non | piège du CO2 en fermentation lactique |
| C8 Bilans et rendements | oui | oui | 38 ATP, 40,5 % / 2,13 % |
| C9 Exploiter un document | oui | oui | décrire avec valeurs, puis déduire |
| C10 Schéma de synthèse, tableau | non | non | révision |

## Avant : existants reliés (18)
Croquis `svt_croquis_atp_adp`, `_experience_levures`, `_glycolyse`, `_mitochondrie`, `_cellule_mitochondrie`, `_krebs`,
`_respiration_fermentation`, `_bilan_respiration` ; presets `svt_ch1_cycle_atp`, `_levures_exao`, `_glycolyse_etapes`,
`_ultrastructure_mitochondrie`, `_pyruvate_acetyl_coa`, `_vesicules_atp_synthase`, `_flux_protons`, `_fermentations_photos`,
`_rendement_energetique` ; modèle 3D `mitochondrion`.
Écartés (hors programme) : `svt_croquis_chaine_respiratoire` (complexes I, III, IV), `svt_chaine_respiratoire` et
`svt_cycle_krebs` de schemas_svt.ts (complexes, ubiquinone, citrate, GTP…), preset `svt_ch1_krebs_detaille` (GTP).

## Après
### Versées depuis les diapositives (29, `scene:svt_ch1_reactions_responsables_liberation_energie/<slug>`)
atp, glucose-energie, exao-levures, national-levures, taxi-nad, glycolyse, mitochondrie, mitochondrie-construire,
exao-mitochondries, glucose-marque, pyruvate, krebs, exao-pulse-o2, chaine, chaine-cyanure, vesicules, chaine-examen,
chaine-construire, fermentation-lactique, fermentation-alcoolique, compteur-atp, rendement, comparer, national-sportifs,
national-restitution, national-reactions, chaine-en-panne, synthese, carte.
URL du cours avec `?vue=` et les autres paramètres, **sans `depart=`** : le kit ne lance pas `?lecture=auto` quand
`depart` est présent (`depart=0` donnerait un tableau vide). Toutes vérifiées avec `?lecture=auto` (elles se dessinent).
`bilan.html` non versée (en lecture auto elle finit sur « Ta page », vide hors séance).

### Créées (7)
- `schema:svt_ch1_lib_localisation_etapes` (C4, C3, C5, C6, C10) : cellule et mitochondrie peintes, pastilles 1–4, étape → lieu.
- `schema:svt_ch1_lib_chaine_quatre_temps` (C6) : les quatre temps de la chaîne numérotés, membrane peinte.
- `schema:svt_ch1_lib_pieges` (C3–C7) : six erreurs fréquentes, faux en rose / juste en vert.
- `schema:svt_ch1_lib_fermentations_comparees` (C7, C10) : deux colonnes, réactions globales, ce qui est commun.
- `anim:…/compteur-matrice` (C5, C8) : un acide pyruvique suivi, chaque sortie comptée en s'allumant, puis × 2.
- `anim:…/barrage-protons` (C6, C9) : analogie du barrage ; sans O2 (ou cyanure) les niveaux s'égalisent, plus d'ATP.
- `sim:…/lire-courbe-exao` (C2, C9) : curseur glissé sur l'enregistrement : lectures, phase, description puis déduction.

## Ce qui manque encore
- Une simulation manipulable pour C8 (calcul guidé du rendement avec les données d'un énoncé).
- Un croquis du tableau comparatif respiration / fermentation au format du bac (C10).
- Équations écrites sans états physiques, comme au bac SVT et dans le cours (la règle « (aq), (l)… » vise la chimie).
