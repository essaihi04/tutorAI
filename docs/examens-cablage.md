# Câblage des examens nationaux sur le programme

Généré par `backend/scripts/cablage_examens/construire.py` le 2026-12-05. Données : `backend/data/examens_cablage.json`. Ne pas modifier ce fichier à la main : corriger le vocabulaire ou les corrections relues, puis relancer le script.

## Chiffres

- Examens : 60 (SVT 20, physique-chimie 20, maths 20).
- Questions indexées : 1929.
- Unités vérifiées et classées : 422 — 249 exercices à documents ou problèmes, 173 questions de restitution prises une par une.
- Relues et corrigées à la main : 274 — physique-chimie 86/86, SVT 188/243 (les autres SVT, des restitutions courtes, sont classées par le vocabulaire du programme puis relues en liste) ; les maths sont classées par règles de famille d'exercice (géométrie, probabilités, complexes, suites, équations différentielles, intégrales, étude de fonction), relues en liste.
- Câblées sur un cours et au moins une compétence : 227.
- Sans cours : 195 (raison détaillée plus bas : le chapitre du programme n'a pas encore de cours dans `backend/data/courses/en_attente/`). Elles restent câblées sur leur chapitre et leurs notions : la recherche les trouve quand même.
- Anomalies relevées : 83.

| Anomalie | Nombre |
|---|---|
| points illisibles | 41 |
| question sans correction | 24 |
| document cité absent | 11 |
| somme des points incohérente | 3 |
| énoncé vide ou trop court | 3 |
| documents en double | 1 |

## Répartition par chapitre du programme

« Principal » : le chapitre de l'unité ; « Présent » : les unités qui touchent aussi ce chapitre (un exercice du national mêle souvent deux chapitres).

| Chapitre | Cours | Principal | Présent |
|---|---|---|---|
| Limites et continuité (`math_ch1_limites_continuite`) | oui | 0 | 26 |
| Dérivation et étude des fonctions (`math_ch2_derivation_etude_fonctions`) | oui | 26 | 26 |
| Suites numériques (`math_ch3_suites_numeriques`) | oui | 11 | 21 |
| Fonctions primitives (`math_ch4_primitives`) | oui | 0 | 4 |
| Fonctions logarithmiques (`math_ch5_fonctions_ln`) | oui | 0 | 20 |
| Nombres complexes (première partie) (`math_ch6_nombres_complexes`) | oui | 20 | 20 |
| Nombres complexes (deuxième partie : forme exponentielle, équations, transformations) (`math_prog_complexes_2`) | non | 0 | 20 |
| Équations différentielles (`math_prog_equations_differentielles`) | non | 1 | 1 |
| Fonctions exponentielles (`math_prog_exponentielle`) | non | 0 | 21 |
| Géométrie dans l'espace (produit scalaire, produit vectoriel, sphère) (`math_prog_geometrie_espace`) | non | 16 | 16 |
| Calcul intégral (`math_prog_integrales`) | non | 3 | 20 |
| Dénombrement et probabilités (`math_prog_probabilites`) | non | 16 | 16 |
| Contrôle de l'évolution d'un système chimique (anhydride, saponification) (`pc_prog_controle_evolution`) | non | 0 | 1 |
| Transformations forcées : l'électrolyse (`pc_prog_electrolyse`) | non | 8 | 8 |
| Réactions d'estérification et d'hydrolyse (`pc_prog_esterification`) | non | 0 | 6 |
| Lois de Newton, chute verticale d'un solide (`pc_prog_lois_newton`) | non | 11 | 12 |
| Ondes électromagnétiques, modulation et démodulation d'amplitude (`pc_prog_modulation`) | non | 0 | 11 |
| Mouvements plans (projectile, particule dans un champ uniforme) (`pc_prog_mouvements_plans`) | non | 6 | 7 |
| Systèmes mécaniques oscillants et aspects énergétiques (`pc_prog_oscillateurs_mecaniques`) | non | 1 | 13 |
| Évolution spontanée d'un système chimique : les piles (`pc_prog_piles`) | non | 4 | 7 |
| Mouvement des satellites et des planètes (`pc_prog_satellites`) | non | 2 | 3 |
| Suivi temporel d'une transformation chimique, vitesse de réaction (`phys_ch10_cinetique`) | oui | 2 | 7 |
| Transformations chimiques s'effectuant dans les deux sens (`phys_ch11_transformations_deux_sens`) | oui | 3 | 8 |
| État d'équilibre d'un système chimique (`phys_ch12_etat_equilibre`) | oui | 0 | 3 |
| Transformations associées aux réactions acido-basiques (`phys_ch13_acides_bases`) | oui | 3 | 13 |
| Ondes mécaniques progressives (`phys_ch1_waves_exemple`) | oui | 4 | 9 |
| Ondes mécaniques progressives périodiques (`phys_ch2_ondes_periodiques`) | oui | 3 | 5 |
| Propagation d'une onde lumineuse (`phys_ch3_ondes_lumineuses`) | oui | 5 | 5 |
| Décroissance radioactive (`phys_ch4_radioactivite`) | oui | 11 | 15 |
| Noyaux, masse et énergie (`phys_ch5_energie_nucleaire`) | oui | 3 | 6 |
| Dipôle RC (`phys_ch6_dipole_RC`) | oui | 11 | 13 |
| Dipôle RL (`phys_ch7_dipole_RL`) | oui | 7 | 11 |
| Oscillations libres d'un circuit RLC série (`phys_ch8_circuit_RLC`) | oui | 2 | 16 |
| Transformations lentes et transformations rapides (`phys_ch9_transformations_lentes_rapides`) | oui | 0 | 1 |
| Libération de l'énergie emmagasinée dans la matière organique (`svt_ch1_reactions_responsables_liberation_energie`) | oui | 41 | 52 |
| Rôle du muscle strié squelettique dans la conversion de l'énergie (`svt_ch2_role_muscle_strie_squelettique`) | oui | 31 | 37 |
| Notion de l'information génétique (`svt_ch3_notion_information_genetique`) | oui | 7 | 11 |
| Expression de l'information génétique (`svt_ch4_relation_gene_proteine`) | oui | 20 | 23 |
| Chaînes de montagnes récentes et tectonique des plaques (subduction, obduction, collision) (`svt_prog_chaines_montagnes`) | non | 29 | 38 |
| Ordures ménagères : traitement et valorisation (`svt_prog_dechets`) | non | 18 | 22 |
| Lois statistiques de la transmission des caractères héréditaires chez les diploïdes (`svt_prog_lois_statistiques`) | non | 12 | 20 |
| Matières radioactives et énergie nucléaire (`svt_prog_matieres_radioactives`) | non | 14 | 15 |
| Transfert de l'information génétique par la reproduction sexuée (méiose, fécondation) (`svt_prog_meiose_fecondation`) | non | 6 | 6 |
| Métamorphisme et granitisation (`svt_prog_metamorphisme_granitisation`) | non | 24 | 32 |
| Pollution des milieux naturels (`svt_prog_pollution`) | non | 36 | 42 |
| Contrôle de la qualité et de la salubrité des milieux (`svt_prog_qualite_milieux`) | non | 5 | 8 |

## Unités sans cours

Toutes sont dans le programme du 2e Bac PC BIOF ; aucune n'est hors programme ni d'un ancien programme. Leur seule lacune : le cours de leur chapitre n'est pas encore écrit.

- cours pas encore écrit : « Pollution des milieux naturels » : 36
- cours pas encore écrit : « Chaînes de montagnes récentes et tectonique des plaques (subduction, obduction, collision) » : 29
- cours pas encore écrit : « Métamorphisme et granitisation » : 24
- cours pas encore écrit : « Ordures ménagères : traitement et valorisation » : 18
- cours pas encore écrit : « Géométrie dans l'espace (produit scalaire, produit vectoriel, sphère) » : 16
- cours pas encore écrit : « Dénombrement et probabilités » : 16
- cours pas encore écrit : « Matières radioactives et énergie nucléaire » : 14
- cours pas encore écrit : « Lois de Newton, chute verticale d'un solide » : 11
- cours pas encore écrit : « Lois statistiques de la transmission des caractères héréditaires chez les diploïdes » : 10
- cours pas encore écrit : « Mouvements plans (projectile, particule dans un champ uniforme) » : 6
- cours pas encore écrit : « Contrôle de la qualité et de la salubrité des milieux » : 5
- cours pas encore écrit : « Transfert de l'information génétique par la reproduction sexuée (méiose, fécondation) » : 5
- cours pas encore écrit : « Mouvement des satellites et des planètes » : 2
- cours pas encore écrit : « Évolution spontanée d'un système chimique : les piles » : 1
- cours pas encore écrit : « Transformations forcées : l'électrolyse » : 1
- cours pas encore écrit : « Systèmes mécaniques oscillants et aspects énergétiques » : 1

## Utilisation par la recherche du mode libre

`backend/app/services/examens_cablage.py` lit ce câblage ; `exam_bank_service.search_full_exercises` l'interroge d'abord. Le tuteur écrit `<exam_exercise>deck_id:C2 mots-clés</exam_exercise>` (compétence facultative) : seules les unités câblées sur la compétence ou sur les notions demandées sont proposées, classées par recouvrement des notions, puis vrai exercice avant question de restitution, puis notion centrale, puis la plus récente. La recherche par mots-clés de l'énoncé ne sert plus qu'en secours. Une unité dont aucune question n'a de correction n'est jamais proposée.

## Anomalies par examen

Rien n'a été corrigé dans les données des examens : ce sont des points à reprendre dans `backend/data/exams/`. « Points illisibles » : le barème de la question manque (None). « Pas de correction » : la question est ignorée par la recherche tant que la correction manque.

### mathematiques_2025_normale — 0 anomalie(s)

- aucune

### mathematiques_2025_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2024_normale — 0 anomalie(s)

- aucune

### mathematiques_2024_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2023_normale — 0 anomalie(s)

- aucune

### mathematiques_2023_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2022_normale — 0 anomalie(s)

- aucune

### mathematiques_2022_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2021_normale — 0 anomalie(s)

- aucune

### mathematiques_2021_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2020_normale — 0 anomalie(s)

- aucune

### mathematiques_2020_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2019_normale — 0 anomalie(s)

- aucune

### mathematiques_2019_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2018_normale — 0 anomalie(s)

- aucune

### mathematiques_2018_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2017_normale — 0 anomalie(s)

- aucune

### mathematiques_2017_rattrapage — 0 anomalie(s)

- aucune

### mathematiques_2016_normale — 0 anomalie(s)

- aucune

### mathematiques_2016_rattrapage — 0 anomalie(s)

- aucune

### physique_2025_normale — 0 anomalie(s)

- aucune

### physique_2025_rattrapage — 0 anomalie(s)

- aucune

### physique_2024_normale — 1 anomalie(s)

- Exercice 5 — Physique : Chute verticale d'une bille dans un liquide et mouvement d'un système mécanique : cite figure 1 mais ses documents sont [Figure 2; Figure 3]

### physique_2024_rattrapage — 0 anomalie(s)

- aucune

### physique_2023_normale — 1 anomalie(s)

- Exercice 4 — Physique : Étude de la chute d'une balle et du mouvement d'une balançoire : cite figure 1 mais ses documents sont [Figure 3]

### physique_2023_rattrapage — 0 anomalie(s)

- aucune

### physique_2022_normale — 0 anomalie(s)

- aucune

### physique_2022_rattrapage — 1 anomalie(s)

- Exercice 4 — Physique : Mouvement sur plan incliné et oscillateur mécanique : cite figure 1, figure 2 mais ses documents sont [Figure 3; Figure 4]

### physique_2021_normale — 0 anomalie(s)

- aucune

### physique_2021_rattrapage — 0 anomalie(s)

- aucune

### physique_2020_normale — 1 anomalie(s)

- Exercice II — Ondes : Propagation des ondes : q13 : points illisibles (-0.5)

### physique_2020_rattrapage — 0 anomalie(s)

- aucune

### physique_2019_normale — 0 anomalie(s)

- aucune

### physique_2019_rattrapage — 2 anomalie(s)

- Exercice 2 — Ondes : Diffraction de la lumière : q14 : pas de correction (la question est écartée par la recherche)
- Exercice 4 — Mécanique : Mouvement dans le champ de pesanteur et pendule de torsion : cite figure 3 mais ses documents sont [Figure 1; Figure 2; Figure 4]

### physique_2018_normale — 2 anomalie(s)

- Exercice 3 — Électricité : Condensateurs et circuit RLC : documents en double (Figure 1, Figure 2, Figure 3, Figure 4, Figure 5, Figure 6)
- Exercice 4 — Mécanique : Chute visqueuse et oscillateur : cite figure 3 mais ses documents sont [Figure 1; Figure 2; Figure 4]

### physique_2018_rattrapage — 0 anomalie(s)

- aucune

### physique_2017_normale — 1 anomalie(s)

- Exercice III — Électricité : Réponse d'un dipôle RL à un échelon de tension et modulation d'amplitude : cite figure 4 mais ses documents sont [Figure 1; Figure 2; Figure 3; Figure]

### physique_2017_rattrapage — 0 anomalie(s)

- aucune

### physique_2016_normale — 1 anomalie(s)

- Exercice IV — Physique : Mouvement dans un champ magnétique et pendule simple : cite figure 1 mais ses documents sont [Figure 2; Figure 3]

### physique_2016_rattrapage — 0 anomalie(s)

- aucune

### svt_2025_normale — 14 anomalie(s)

- Exercice 1 : q11 : pas de correction (la question est écartée par la recherche)
- Exercice 1 : q11 : points illisibles (None)
- Exercice 1 : q12 : points illisibles (None)
- Exercice 1 : q13 : points illisibles (None)
- Exercice 2 : q14 : points illisibles (None)
- Exercice 2 : q15 : points illisibles (None)
- Exercice 2 : q16 : points illisibles (None)
- Exercice 2 : q17 : points illisibles (None)
- Exercice 2 : q18 : points illisibles (None)
- Exercice 3 : q19 : points illisibles (None)
- Exercice 3 : q20 : points illisibles (None)
- Exercice 3 : q21 : pas de correction (la question est écartée par la recherche)
- Exercice 3 : q21 : points illisibles (None)
- Exercice 3 : q22 : points illisibles (None)

### svt_2025_rattrapage — 1 anomalie(s)

- Exercice 1 : q11 : pas de correction (la question est écartée par la recherche)

### svt_2024_normale — 12 anomalie(s)

- Exercice 1 : q10 : points illisibles (None)
- Exercice 1 : q11 : points illisibles (None)
- Exercice 1 : q12 : points illisibles (None)
- Exercice 1 : q13 : points illisibles (None)
- Exercice 2 : q14 : points illisibles (None)
- Exercice 2 : q15 : points illisibles (None)
- Exercice 2 : q16 : points illisibles (None)
- Exercice 2 : q17 : points illisibles (None)
- Exercice 3 : q18 : points illisibles (None)
- Exercice 3 : q19 : points illisibles (None)
- Exercice 3 : q20 : points illisibles (None)
- Exercice 3 : q21 : points illisibles (None)

### svt_2024_rattrapage — 1 anomalie(s)

- Exercice 2 : q17 : pas de correction (la question est écartée par la recherche)

### svt_2023_normale — 3 anomalie(s)

- Exercice 1 : q10 : pas de correction (la question est écartée par la recherche)
- Exercice 1 : q10 : points illisibles (None)
- Exercice 1 : somme des points des questions 2.75 ≠ 5 points annoncés pour l'exercice

### svt_2023_rattrapage — 5 anomalie(s)

- question 6 (Première partie : Restitution des connai) : q6 : points illisibles (None)
- Exercice 2 : q15 : pas de correction (la question est écartée par la recherche)
- Exercice 2 : cite document 1 mais ses documents sont [aucun]
- Exercice 4 : q23 : pas de correction (la question est écartée par la recherche)
- Exercice 4 : cite document 2, document 3 mais ses documents sont [Document 1; Document 4]

### svt_2022_normale — 0 anomalie(s)

- aucune

### svt_2022_rattrapage — 4 anomalie(s)

- Exercice 1 : q7 : pas de correction (la question est écartée par la recherche)
- Exercice 1 : q8 : pas de correction (la question est écartée par la recherche)
- Exercice 3 : q17 : pas de correction (la question est écartée par la recherche)
- Exercice 3 : cite document a mais ses documents sont [Document 1; Document 2; Document 3]

### svt_2021_normale — 4 anomalie(s)

- Exercice 3 : q13 : énoncé vide ou trop court ('')
- Exercice 3 : q13 : pas de correction (la question est écartée par la recherche)
- Exercice 3 : q14 : énoncé vide ou trop court ('')
- Exercice 3 : q14 : pas de correction (la question est écartée par la recherche)

### svt_2021_rattrapage — 2 anomalie(s)

- Exercice 1 : q11 : pas de correction (la question est écartée par la recherche)
- Exercice 1 : q12 : pas de correction (la question est écartée par la recherche)

### svt_2020_normale — 2 anomalie(s)

- Choix 1 — Utilisation des matières organiques et inorganiques : q1 : pas de correction (la question est écartée par la recherche)
- Choix 2 — Phénomènes géologiques et tectonique des plaques : q5 : pas de correction (la question est écartée par la recherche)

### svt_2020_rattrapage — 19 anomalie(s)

- Exercice 1 : q7 : points illisibles (None)
- Exercice 1 : q8 : pas de correction (la question est écartée par la recherche)
- Exercice 1 : q8 : points illisibles (None)
- Exercice 2 : q9 : points illisibles (None)
- Exercice 2 : q10 : pas de correction (la question est écartée par la recherche)
- Exercice 2 : q10 : points illisibles (None)
- Exercice 3 : q11 : points illisibles (None)
- Exercice 3 : q12 : points illisibles (None)
- Exercice 3 : q13 : points illisibles (None)
- Exercice 4 : q14 : pas de correction (la question est écartée par la recherche)
- Exercice 4 : q14 : points illisibles (None)
- Exercice 4 : q15 : pas de correction (la question est écartée par la recherche)
- Exercice 4 : q15 : points illisibles (None)
- Exercice 4 : q16 : points illisibles (None)
- Exercice 5 : q17 : points illisibles (None)
- Exercice 5 : q18 : pas de correction (la question est écartée par la recherche)
- Exercice 5 : q18 : points illisibles (None)
- Exercice 5 : q19 : points illisibles (None)
- Exercice 5 : q20 : points illisibles (None)

### svt_2019_normale — 0 anomalie(s)

- aucune

### svt_2019_rattrapage — 1 anomalie(s)

- Exercice 3 : q21 : pas de correction (la question est écartée par la recherche)

### svt_2018_normale — 0 anomalie(s)

- aucune

### svt_2018_rattrapage — 0 anomalie(s)

- aucune

### svt_2017_normale — 1 anomalie(s)

- Exercice 1 : cite document 1 mais ses documents sont [Document 2; Document 3]

### svt_2017_rattrapage — 0 anomalie(s)

- aucune

### svt_2016_normale — 2 anomalie(s)

- question 4 (Première partie) : q4 : énoncé vide ou trop court ('gneiss')
- Sujet 3 : q17 : pas de correction (la question est écartée par la recherche)

### svt_2016_rattrapage — 2 anomalie(s)

- Exercice 1 - Sujet 1 : somme des points des questions 2 ≠ 5 points annoncés pour l'exercice
- Exercice 2 : somme des points des questions 2.5 ≠ 5 points annoncés pour l'exercice

