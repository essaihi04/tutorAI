# Audit de la banque d'exercices (06/12/2026)

Câblage : `backend/data/banque_exercices/cablage.json`. Chaque question, et chaque question du semblable, est reliée à 1 à 3 compétences de son cours, la principale en premier.

## Totaux

- 161 exercices (23 cours × 7) ; 781 questions et 781 questions de semblables câblées.
- 730 réponses numériques (principal et semblable) recalculées en Python : toutes justes. Les nombres des réponses rédigées (équations, dérivées, séquences d'ARN…) ont aussi été vérifiés.
- Gravité : **1 bloquant**, 32 mineurs, 128 sans problème.
- Contrôles automatiques sans défaut : aides, correction, diapositives `explication` et `facile` présentes, semblable présent avec les mêmes numéros de questions.
- Aucune question n'a de `points` : le barème est partout estimé par `pointsDe`.
- Rien hors programme du 2ᵉ bac PC BIOF ; tous les exercices ont une structure de bac.

## Par cours

| Cours | Ex. | Niveaux f/m/d | Bloquant | Mineur | Compétences couvertes | National sans exercice |
|---|---|---|---|---|---|---|
| math_ch1_limites_continuite | 7 | 2/3/2 | 0 | 1 | 9/9 | — |
| math_ch2_derivation_etude_fonctions | 7 | 2/3/2 | 0 | 2 | 9/10 (sans K9) | K9 |
| math_ch3_suites_numeriques | 7 | 2/3/2 | 0 | 0 | 8/8 | — |
| math_ch4_primitives | 7 | 2/3/2 | 0 | 1 | 8/8 | — |
| math_ch5_fonctions_ln | 7 | 2/3/2 | 0 | 0 | 8/9 (sans K9) | — |
| math_ch6_nombres_complexes | 7 | 2/3/2 | 0 | 1 | 8/8 | — |
| phys_ch10_cinetique | 7 | 2/3/2 | 0 | 0 | 8/8 | — |
| phys_ch11_transformations_deux_sens | 7 | 2/3/2 | 0 | 1 | 6/7 (sans C7) | — |
| phys_ch12_etat_equilibre | 7 | 2/3/2 | 0 | 0 | 6/7 (sans C7) | — |
| phys_ch13_acides_bases | 7 | 2/3/2 | 0 | 1 | 7/9 (sans C4, C9) | — |
| phys_ch1_waves_exemple | 7 | 2/3/2 | 0 | 1 | 9/9 | — |
| phys_ch2_ondes_periodiques | 7 | 2/3/2 | 0 | 1 | 8/9 (sans C1) | C1 |
| phys_ch3_ondes_lumineuses | 7 | 2/3/2 | 0 | 1 | 8/8 | — |
| phys_ch4_radioactivite | 7 | 2/3/2 | 1 | 1 | 8/9 (sans C2) | C2 |
| phys_ch5_energie_nucleaire | 7 | 2/3/2 | 0 | 0 | 8/9 (sans C9) | — |
| phys_ch6_dipole_RC | 7 | 2/3/2 | 0 | 7 | 8/8 | — |
| phys_ch7_dipole_RL | 7 | 2/3/2 | 0 | 5 | 8/8 | — |
| phys_ch8_circuit_RLC | 7 | 2/3/2 | 0 | 6 | 8/8 | — |
| phys_ch9_transformations_lentes_rapides | 7 | 2/3/2 | 0 | 0 | 7/7 | — |
| svt_ch1_reactions_responsables_liberation_energie | 7 | 2/3/2 | 0 | 1 | 10/10 | — |
| svt_ch2_role_muscle_strie_squelettique | 7 | 2/3/2 | 0 | 0 | 9/9 | — |
| svt_ch3_notion_information_genetique | 7 | 2/3/2 | 0 | 0 | 7/8 (sans C1) | — |
| svt_ch4_relation_gene_proteine | 7 | 2/3/2 | 0 | 2 | 8/8 | — |

## Exercice bloquant

- **phys_ex_ch4_demivie_2** — Semblable (radon 222) : la figure gradue l'axe N en « × 10¹⁸ noyaux » et part de 3,2, soit N₀ = 3,2 × 10¹⁸, alors que les données donnent N₀ = 3,2 × 10¹⁹ noyaux (et SQ2 attend 2,0 × 10¹⁸ = 3,2 × 10¹⁹/16) ; mettre l'unité de l'axe à « × 10¹⁹ noyaux ».

Les valeurs attendues sont justes ; seule la graduation de la figure du semblable est fausse. À corriger avant de servir ce semblable.

## Problèmes mineurs, regroupés

**Semblable sans le schéma du montage** (17 exercices). Le semblable dit « même montage (figure 1) » mais ne reprend que la courbe (rl_2 et rlc_1 : aucune figure). Copier la figure 1 du principal dans le semblable règle tout. Pour rc_5, la Q5 (signe de i) dépend du sens fléché sur ce schéma. Exercices : ch6_rc_1, ch6_rc_2, ch6_rc_3, ch6_rc_4, ch6_rc_5, ch6_rc_6, ch6_rc_7, ch7_rl_1, ch7_rl_2, ch7_rl_4, ch7_rl_5, ch7_rl_6, ch8_rlc_1, ch8_rlc_3, ch8_rlc_4, ch8_rlc_5, ch8_rlc_7.

**Autres** (presque tous des textes recopiés du principal dans le semblable) :

- math_ex_ch1_continuite_7 — Figure du semblable : f(x) = x³ + 5x − 3 sort du cadre (f(1,4) ≈ 6,7 > 5 ; f(−1,25) ≈ −11,2 < −8), axes repris du principal sans adaptation ; la courbe est coupée en haut et en bas (le passage par zéro reste visible).
- math_ex_ch2_derivation_1 — Semblable : le point est nommé B(3 ; 0) dans l'énoncé mais la légende de la figure dit « point A(3 ; 0) » et l'étiquette du point est « A ».
- math_ex_ch2_derivation_5 — Semblable : le point d'inflexion est nommé J(−1 ; 11) dans les questions mais la légende de la figure parle du « point I d'abscisse -1 » et l'étiquette est « I ».
- math_ex_ch4_primitives_1 — Figure du semblable : le point (1 ; 4) est étiqueté « A » (étiquette et légende) alors que l'énoncé le nomme B(1 ; 4).
- math_ex_ch6_complexes_3 — Q4 (et semblable) : le quotient (c − ω)/(a − ω) est calculé mais n'est exploité par aucune question suivante (question isolée, rien n'en est déduit).
- phys_ex_ch11_deux_sens_7 — Énoncé principal : le tableau « Mesures à 25 °C » affiche déjà C = 2,1 × 10⁻² mol/L (et C′ = 2,1 × 10⁻³ mol/L), c'est-à-dire la réponse attendue aux Q1 et Q2 ; remplacer ces cases par « ? » ou retirer la colonne C.
- phys_ex_ch13_acides_bases_6 — Principal et semblable : pKa(AH/A⁻) = 4,8 figure dans les données (utile pour K en Q1) alors que Q4 demande d'« en déduire le pKa » : le résultat est donné d'avance ; donner plutôt K (ou Ka) pour Q1, ou reformuler Q4 en « vérifier la valeur du pKa ».
- phys_ex_ch1_aspect_4 — Semblable : l'énoncé dit « Même corde » mais la célérité passe de 2 m/s à 1,5 m/s ; la célérité dépend de la corde (tension, masse linéique) : écrire « une autre corde » ou « la corde moins tendue ».
- phys_ex_ch2_ultrasons_7 — Q4 (semblable) : l'ATTENDU dit que l'erreur de 1 mm sur x₁ = 7 mm vaut « environ un dixième de λ » (copié du principal) alors qu'elle vaut 1/7 ≈ 14 % de λ, comme le dit la correction.
- phys_ex_ch3_laser_7 — Semblable : les données ne rappellent pas les domaines de couleur du spectre visible (présents dans le principal) alors que Q4 demande la couleur du laser.
- phys_ex_ch4_carbone_5 — Q3 (semblable) : l'ATTENDU, copié du bois, écrit « l'activité qu'avait le bois ancien au moment où l'animal a été coupé » ; il faut « l'os ancien au moment de la mort de l'animal ».
- phys_ex_ch8_rlc_6 — Main et semblable : la seule figure s'appelle « Figure 2 » alors qu'il n'y a pas de figure 1 (ni schéma du circuit) : numérotation à corriger
- svt_ex_ch1_fermentations_1 — Similaire : l'intro annonce une culture « pendant 36 h » alors que le titre du document 1 dit « après 24 h » (titre recopié du principal).
- svt_ex_ch4_deletion_1 — Q2 (et SQ2) : « toute la séquence change après le triplet 23 (33) » alors que le codon 23 (33) lui-même change déjà (GAU → GUC ; CAG → CGU) ; dire « à partir du triplet 23 (33) ».
- svt_ex_ch4_traduction_1 — SQ3 : faute d'accord « L'acide aspartique est apportée » → « apporté ».

## Manques : compétences du national sans aucun exercice

- **math_ch2_derivation_etude_fonctions/K9** — Construire une courbe à partir de son étude et la lire : 24 questions, 22 exercices, 17 années.
- **phys_ch2_ondes_periodiques/C1** — Reconnaître une onde progressive périodique et la définir : 0 questions, 2 exercices, 0 années.
- **phys_ch4_radioactivite/C2** — Lire le diagramme (N, Z) et prévoir la stabilité d'un noyau : 1 questions, 0 exercices, 1 années.

K9 de la dérivation (construire la courbe) est de loin la plus demandée (17 années). Elle manque parce qu'une réponse « valeur » ou « phrase » ne permet pas de tracer : il faut un exercice avec tracé sur la feuille (photo) ou une lecture de courbe.

### Fréquentes au national mais compétence principale d'un seul exercice (ou d'aucun)

- math_ch2_derivation_etude_fonctions/K7 — Étudier la position relative d'une courbe et d'une droite (23 q., 14 ex. au national) : math_ex_ch2_derivation_4
- math_ch2_derivation_etude_fonctions/K10 — Calculer la dérivée d'une fonction réciproque en un point et construire sa courbe (6 q., 2 ex. au national) : math_ex_ch2_derivation_6
- math_ch3_suites_numeriques/K7 — Étudier une suite uₙ₊₁ = f(uₙ) jusqu'à sa limite (13 q., 14 ex. au national) : math_ex_ch3_suites_5
- math_ch5_fonctions_ln/K1 — Connaître la fonction ln : définition, dérivée, croissance, signe, nombre e, courbe (4 q., 5 ex. au national) : math_ex_ch5_ln_5
- math_ch6_nombres_complexes/K1 — Connaître ℂ et la forme algébrique : i² = −1, partie réelle, partie imaginaire, réel, imaginaire pur, égalité, puissances de i (2 q., 21 ex. au national) : math_ex_ch6_complexes_7
- phys_ch1_waves_exemple/C2 — Distinguer onde transversale et longitudinale, et la dimension de propagation (7 q., 2 ex. au national) : phys_ex_ch1_eau_3
- phys_ch4_radioactivite/C1 — Donner la composition d'un noyau et reconnaître des isotopes (4 q., 15 ex. au national) : phys_ex_ch4_noyau_1
- phys_ch4_radioactivite/C3 — Définir la radioactivité et appliquer les lois de Soddy (3 q., 14 ex. au national) : aucun (seulement en secondaire)
- phys_ch6_dipole_RC/C1 — Décrire le condensateur et utiliser q = C·u_C et i = C·du_C/dt (3 q., 14 ex. au national) : aucun (seulement en secondaire)
- phys_ch7_dipole_RL/C3 — Décrire la réponse d'un dipôle RL à un échelon de tension et visualiser i par u_R (5 q., 8 ex. au national) : phys_ex_ch7_rl_7
- phys_ch8_circuit_RLC/C1 — Décrire la décharge d'un condensateur dans une bobine, utiliser i = dq/dt = C·du_C/dt et trouver u_b(0⁺) (2 q., 9 ex. au national) : phys_ex_ch8_rlc_7
- svt_ch1_reactions_responsables_liberation_energie/C7 — Comparer la fermentation lactique et la fermentation alcoolique (12 q., 10 ex. au national) : svt_ex_ch1_fermentations_1
- svt_ch1_reactions_responsables_liberation_energie/C5 — Établir le bilan des oxydations dans la matrice (acétyl-CoA, cycle de Krebs) (7 q., 11 ex. au national) : svt_ex_ch1_glucose_marque_1
- svt_ch1_reactions_responsables_liberation_energie/C3 — Décrire la glycolyse : lieu, bilan, réaction globale (5 q., 8 ex. au national) : svt_ex_ch1_glucose_marque_1
- svt_ch1_reactions_responsables_liberation_energie/C1 — Expliquer comment la cellule utilise et régénère l'ATP (2 q., 10 ex. au national) : aucun (seulement en secondaire)
- svt_ch2_role_muscle_strie_squelettique/C2 — Relier la réponse du muscle à l'intensité et à la fréquence des excitations ; reconnaître la fatigue (5 q., 5 ex. au national) : svt_ex_ch2_sommation_1
- svt_ch4_relation_gene_proteine/C5 — Utiliser le code génétique pour passer de l'ARNm aux acides aminés (18 q., 20 ex. au national) : svt_ex_ch4_traduction_1
- svt_ch4_relation_gene_proteine/C1 — Définir caractère, gène, allèle et mutation (8 q., 21 ex. au national) : svt_ex_ch4_alleles_1
- svt_ch4_relation_gene_proteine/C6 — Décrire les étapes de la traduction et construire le schéma de la synthèse des protéines (2 q., 13 ex. au national) : svt_ex_ch4_traduction_1

### Hors banque

La carte du national a aussi des chapitres de maths du second semestre sans cours ni exercice : math_prog_geometrie_espace (13 compétences), math_prog_probabilites (6 compétences), math_prog_complexes_2 (5 compétences), math_prog_integrales (3 compétences), math_prog_exponentielle (2 compétences), math_prog_equations_differentielles (1 compétences).

### Compétences des cours sans exercice (et absentes du national)

- math_ch5_fonctions_ln/K9 — Utiliser le logarithme décimal et résoudre 10ˣ = a
- phys_ch11_transformations_deux_sens/C7 — Rédiger un exercice du national : équation avec ⇌, tableau, relation littérale, application numérique, conclusion sur τ
- phys_ch12_etat_equilibre/C7 — Rédiger un exercice du national : expression littérale de Qr,i ou Qr,éq, tableau, application numérique, résultat sans unité
- phys_ch13_acides_bases/C4 — Comparer deux acides (ou deux bases) de même concentration à l'aide de Ka ou pKa (τ, pH) et classer des couples sur un axe des pKa
- phys_ch13_acides_bases/C9 — Rédiger un exercice du national : équation, relation littérale, application numérique avec unité, lecture graphique justifiée, conclusion
- phys_ch5_energie_nucleaire/C9 — Rédiger comme le barème : reconnaître le cas type du national
- svt_ch3_notion_information_genetique/C1 — Exploiter des expériences pour localiser l'information génétique dans le noyau
