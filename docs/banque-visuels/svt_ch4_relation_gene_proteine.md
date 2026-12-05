# Banque des visuels — svt_ch4_relation_gene_proteine (Relation gène – protéine)

Index : `backend/data/banque/svt_ch4_relation_gene_proteine.json` (43 items : 1 existant, 31 versés, 11 créés).
`python tools/banque/verifier_index.py svt_ch4_relation_gene_proteine` → OK.

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Définir caractère, gène, allèle, mutation | oui | non | restitution presque chaque année |
| C2 | Relation caractère – protéine (documents) | oui | non | 1re question de l’exercice national (drépanocytose, albinisme, LDL, AChE) |
| C3 | ARN et expériences de marquage | non | oui | autoradiographies mal lues (lieu de synthèse ARN / protéines) |
| C4 | Transcription, écrire l’ARNm | oui | oui | demandé chaque année ; T laissés, complément du mauvais brin, sens 5’→3’ |
| C5 | Utiliser le code génétique | oui | oui | lecture avant AUG, mauvaise case, stop traduit |
| C6 | Étapes de la traduction, schéma bilan | oui | non | nommer les étapes, légender, construire le schéma |
| C7 | Signification génétique d’une mutation | oui | oui | cœur du national ; décalage du cadre mal compris |
| C8 | Rédiger comme le barème | oui | oui | chaîne mutation → codon → acide aminé → protéine → caractère |

## Avant (existant dans la banque)

- `schema:svt_adn_structure` (C1) — relié.
- `schema:svt_transcription_traduction` **non relié** : il mentionne « ARN pré-messager → ARNm mature » (maturation, hors programme d’après `perimetre.json`) et ses textes font 10–11 px.
- Aucun preset ni modèle 3D de génétique.

## Après

### Versés depuis les diapositives (31, `scene:svt_ch4_relation_gene_proteine/<slug>`)
Tous ouverts seuls avec `?lecture=auto`, sans erreur JS.
- C1 : rappel-adn, locus-alleles, mutation-nouvel-allele
- C2 : proteine-chaine, drepanocytose-sang, drepanocytose-molecule, trois-echelles, albinisme, beadle-tatum, document-ldl
- C3 : adn-arn, marquage-uracile (sim.), marquage-acides-amines (sim.), synthese-in-vitro
- C4 : transcription, brins-transcrit-non-transcrit (sim.), arbre-de-noel, arnm-sort-du-noyau
- C5 : codons-trois-lettres, tableau-code-genetique (sim.), proprietes-code, nirenberg
- C6 : traduction-etapes, polysome, trois-schemas, schema-bilan, construire-schema (sim.)
- C7 : mutations-types (sim.), moustiques-sequences
- C8 : lignes-bareme, phrase-origine (+ drepanocytose-molecule, trois-echelles, schema-bilan, moustiques-sequences)

### Créés (11)
Pages (`frontend/public/media/simulations/banque/svt_ch4_relation_gene_proteine/`, moteur `etapes.js` du cours + lexique génétique) :
- `sim:…/ecrire-arnm-transcrit` et `sim:…/ecrire-arnm-non-transcrit` (C4) — `ecrire-arnm.html?vue=transcrit|non_transcrit` : poignée à glisser le long du gène, l’ARNm s’écrit jusqu’à elle ; toucher une base la change.
- `anim:…/traduire-arnm` (C5) — chercher AUG, codons comptés, perles calculées, arrêt au stop, pièges.
- `anim:…/comparer-alleles` (C7, C8) — drépanocytose : comparaison triplet par triplet, puis chaîne gène → caractère et phrase du barème.

Croquis (`frontend/src/components/session/schemas/cours/svt_ch4_relation_gene_proteine.ts`, séquences calculées) :
- `schema:svt_ch4_deux_chemins_arnm` (C4), `schema:svt_ch4_methode_traduire_arnm` (C5),
  `schema:svt_ch4_consequences_mutations` (C7), `schema:svt_ch4_traduction_legendee` (C6),
  `schema:svt_ch4_transcription_traduction_comparees` (C4, C6), `schema:svt_ch4_chaine_origine_genetique` (C8, C2),
  `schema:svt_ch4_lire_marquage` (C3).
- Ils n’apparaîtront dans la banque qu’après `python tools/generate_schema_catalog.py`.

## Ce qui manque encore
- Un croquis des définitions (gène / allèle / locus) pour C1, et un croquis initiation / terminaison (seule l’élongation est légendée).
- Une simulation « insertion » dédiée (le décalage est couvert par mutation.html et le croquis des conséquences).
- Pas de modèle 3D du ribosome.
