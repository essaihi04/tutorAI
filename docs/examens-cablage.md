# Câblage des examens nationaux sur le programme

Généré par `backend/scripts/cablage_examens/construire.py` le 2026-12-05. Données : `backend/data/examens_cablage.json`. Ne pas modifier ce fichier à la main : corriger le vocabulaire ou les corrections relues, puis relancer le script.

## Chiffres

- Examens : 60 (SVT 20, physique-chimie 20, maths 20).
- Questions indexées : 1932.
- Unités vérifiées et classées : 425 — 249 exercices à documents ou problèmes, 176 questions de restitution prises une par une.
- Relues et corrigées à la main : 277 — physique-chimie 86/86, SVT 191/246 (les autres SVT, des restitutions courtes, sont classées par le vocabulaire du programme puis relues en liste) ; les maths sont classées par règles de famille d'exercice (géométrie, probabilités, complexes, suites, équations différentielles, intégrales, étude de fonction), relues en liste.
- Câblées sur un cours et au moins une compétence : 230.
- Sans cours : 195 (raison détaillée plus bas : le chapitre du programme n'a pas encore de cours dans `backend/data/courses/en_attente/`). Elles restent câblées sur leur chapitre et leurs notions : la recherche les trouve quand même.
- Anomalies relevées : 3.

| Anomalie | Nombre |
|---|---|
| somme des points incohérente | 2 |
| énoncé vide ou trop court | 1 |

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
| Libération de l'énergie emmagasinée dans la matière organique (`svt_ch1_reactions_responsables_liberation_energie`) | oui | 43 | 54 |
| Rôle du muscle strié squelettique dans la conversion de l'énergie (`svt_ch2_role_muscle_strie_squelettique`) | oui | 32 | 38 |
| Notion de l'information génétique (`svt_ch3_notion_information_genetique`) | oui | 7 | 11 |
| Expression de l'information génétique (`svt_ch4_relation_gene_proteine`) | oui | 20 | 24 |
| Chaînes de montagnes récentes et tectonique des plaques (subduction, obduction, collision) (`svt_prog_chaines_montagnes`) | non | 29 | 38 |
| Ordures ménagères : traitement et valorisation (`svt_prog_dechets`) | non | 18 | 22 |
| Lois statistiques de la transmission des caractères héréditaires chez les diploïdes (`svt_prog_lois_statistiques`) | non | 12 | 20 |
| Matières radioactives et énergie nucléaire (`svt_prog_matieres_radioactives`) | non | 14 | 15 |
| Transfert de l'information génétique par la reproduction sexuée (méiose, fécondation) (`svt_prog_meiose_fecondation`) | non | 6 | 6 |
| Métamorphisme et granitisation (`svt_prog_metamorphisme_granitisation`) | non | 24 | 33 |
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

Les 83 anomalies du premier relevé ont été reprises le 05/12/2026 d'après les sujets et corrigés (barèmes, corrections des sous-questions, figures retrouvées dans assets/ ou découpées du PDF) ; celles qui restent ci-dessous n'ont pas de source dans le dépôt pour être corrigées. « Points illisibles » : le barème de la question manque (None). « Pas de correction » : la question est ignorée par la recherche tant que la correction manque.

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

### physique_2024_normale — 0 anomalie(s)

- aucune

### physique_2024_rattrapage — 0 anomalie(s)

- aucune

### physique_2023_normale — 0 anomalie(s)

- aucune

### physique_2023_rattrapage — 0 anomalie(s)

- aucune

### physique_2022_normale — 0 anomalie(s)

- aucune

### physique_2022_rattrapage — 0 anomalie(s)

- aucune

### physique_2021_normale — 0 anomalie(s)

- aucune

### physique_2021_rattrapage — 0 anomalie(s)

- aucune

### physique_2020_normale — 0 anomalie(s)

- aucune

### physique_2020_rattrapage — 0 anomalie(s)

- aucune

### physique_2019_normale — 0 anomalie(s)

- aucune

### physique_2019_rattrapage — 0 anomalie(s)

- aucune

### physique_2018_normale — 0 anomalie(s)

- aucune

### physique_2018_rattrapage — 0 anomalie(s)

- aucune

### physique_2017_normale — 0 anomalie(s)

- aucune

### physique_2017_rattrapage — 0 anomalie(s)

- aucune

### physique_2016_normale — 0 anomalie(s)

- aucune

### physique_2016_rattrapage — 0 anomalie(s)

- aucune

### svt_2025_normale — 0 anomalie(s)

- aucune

### svt_2025_rattrapage — 0 anomalie(s)

- aucune

### svt_2024_normale — 0 anomalie(s)

- aucune

### svt_2024_rattrapage — 0 anomalie(s)

- aucune

### svt_2023_normale — 0 anomalie(s)

- aucune

### svt_2023_rattrapage — 0 anomalie(s)

- aucune

### svt_2022_normale — 0 anomalie(s)

- aucune

### svt_2022_rattrapage — 0 anomalie(s)

- aucune

### svt_2021_normale — 0 anomalie(s)

- aucune

### svt_2021_rattrapage — 0 anomalie(s)

- aucune

### svt_2020_normale — 0 anomalie(s)

- aucune

### svt_2020_rattrapage — 0 anomalie(s)

- aucune

### svt_2019_normale — 0 anomalie(s)

- aucune

### svt_2019_rattrapage — 0 anomalie(s)

- aucune

### svt_2018_normale — 0 anomalie(s)

- aucune

### svt_2018_rattrapage — 0 anomalie(s)

- aucune

### svt_2017_normale — 0 anomalie(s)

- aucune

### svt_2017_rattrapage — 0 anomalie(s)

- aucune

### svt_2016_normale — 1 anomalie(s)

- question 4 (Première partie) : q4 : énoncé vide ou trop court ('gneiss')

### svt_2016_rattrapage — 2 anomalie(s)

- Exercice 1 - Sujet 1 : somme des points des questions 2 ≠ 5 points annoncés pour l'exercice
- Exercice 2 : somme des points des questions 2.5 ≠ 5 points annoncés pour l'exercice

