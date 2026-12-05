# Banque des visuels — phys_ch12_etat_equilibre (État d'équilibre d'un système chimique)

Index : `backend/data/banque/phys_ch12_etat_equilibre.json` (`python tools/banque/verifier_index.py phys_ch12_etat_equilibre` → OK).
44 items : 0 déjà dans la banque, 32 scènes versées depuis le cours, 12 créées (9 croquis, 2 simulations, 1 animation).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Écrire Qr (eau et solides absents, exposants, sans unité) | oui | oui | tous les ans ; eau/solide dans Qr, coefficient devant, unité |
| C2 | Qr,i (mélange), Qr évolue jusqu'à l'équilibre | oui | oui | 2017 N, 2020 R ; oubli du volume total |
| C3 | Qr,éq à partir du pH et du tableau | oui | oui | 2017 N ; [AH]éq remplacé par C |
| C4 | K = Qr,éq ne dépend que de T ; inverse 1/K | oui | non | QCM / vrai-faux réguliers |
| C5 | K = C·τ²/(1 − τ), pH-métrie et conductimétrie | oui | oui | 2019 N, 2021 N, 2022 R ; démonstration, mol/m³ → mol/L |
| C6 | τ dépend de K et de C ; la dilution augmente τ, pas K | oui | oui | confusion τ / K |
| C7 | Rédiger un exercice du national | oui | non | méthode attendue partout |

## Avant

Rien dans la banque ne collait vraiment : `chem_acides_bases` (schema_catalog) parle de pH et de titrage, pas de Qr ni de K ;
aucun preset ni modèle 3D sur ce chapitre. Les pages du cours (`chimie/etat-equilibre-tableau/`) n'étaient pas dans la banque.

## Après

**Versées** (`scene:phys_ch12_etat_equilibre/<slug>`, URL du cours avec `?vue=`, toutes vérifiées avec `?lecture=auto`, aucune erreur JS) :
- C1 : definition, forme-generale, eau-solvant, solides, sans-unite, national-2017-pile
- C2 : qr-initial, melange, qr-au-cours (simulation), national-2017-pile, national-2020-melange
- C3 : concentrations-eq, qr-eq, expression-c-ph, national-2017-qreq
- C4 : trois-concentrations, partir-des-produits, constante-k, reaction-inverse, diluer-bilan, national-2017r-courbe
- C5 : k-c-tau, national-2021, national-2022-base, conductimetre, sigma-vers-k, national-2019-q4, national-2019-q5
- C6 : dilution-tau, nature-acide, courbe-tau-c (simulation), diluer-bilan, trois-concentrations
- C7 : bilan, carte + les nationaux ci-dessus

**Créées** :
- Croquis (`frontend/src/components/session/schemas/cours/phys_ch12_etat_equilibre.ts`) :
  `schema:phys_ch12_croquis_qr_recette` (C1), `schema:phys_ch12_croquis_qr_pieges` (C1, C7),
  `schema:phys_ch12_croquis_qri_melange` (C2), `schema:phys_ch12_croquis_qreq_ph` (C3),
  `schema:phys_ch12_croquis_k_temperature` (C4), `schema:phys_ch12_croquis_k_c_tau` (C5),
  `schema:phys_ch12_croquis_conductimetrie` (C5), `schema:phys_ch12_croquis_tau_facteurs` (C6, courbes τ(C) calculées),
  `schema:phys_ch12_croquis_rediger_national` (C7).
- Pages (`frontend/public/media/simulations/banque/phys_ch12_etat_equilibre/`) :
  `sim:phys_ch12_etat_equilibre/qr-vers-k` (C2, C4 : poignée Qr,i, Qr(t) calculé finit sur K),
  `sim:phys_ch12_etat_equilibre/concentrations-equilibre` (C3, C6, C4 : barres à l'échelle de C, poignée C),
  `anim:phys_ch12_etat_equilibre/dilution-de-pres` (C6, C5 : deux loupes de 25 molécules, comptage allumé).
  Elles réutilisent les scripts du cours (`commun.js`, `deroule.js`, `exposants.js`) sans les modifier.

## Ce qui manque encore

- Pas d'animation « trier les espèces » (aq / l / s) au-delà des scènes du cours pour C1.
- Pas de visuel dédié à la pH-métrie d'une base (seule la scène 2022 R).
- Pas de modèle 3D.
- `ajouts.js` (local) : fonction `Fraction` — dans ce dossier, `exposants.js` intercepte `Craie.texte` dès qu'un exposant est
  présent et la notation `⟦num|dén⟧` n'est plus lue (elle s'écrit telle quelle). À corriger dans le kit partagé.
