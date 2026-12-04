# Corrections — math_ch5_fonctions_ln (04/12/2026)

Suite de l'audit `docs/audit-pedagogie/` (règles 52 à 56), à partir de `ordre-des-notions/math_ch5_fonctions_ln.md`. Longueur gardée (86 → 89 diapos). Aucune voix générée.

## Phase 1 — cours servi `backend/data/courses/math_ch5_fonctions_ln.json`

Faite avant cette session (déjà dans origin/main). Elle a corrigé les défauts 2 (vrai/faux sans affirmation ni options) et 3 (question sur x⁵ avant la règle des puissances). Le cours servi n'est pas touché en phase 2.

## Phase 2 — copie d'attente `backend/data/courses/en_attente/math_ch5_fonctions_ln.json`

Refaite à partir du cours servi. Cahier non enrichi (décision du 04/12) : les nouvelles diapos n'ont pas de cahier propre, aucune diapo n'est coupée. « ln » reste écrit comme dans les voix servies.

**Début du cours (règle 53)**
- Bloc `ln_s0_b1` : son « retrouver » et son exercice sont retirés (question après la diapo 4). L'exercice x⁻² reste dans la réserve de fin de cours. La première question de bloc tombe maintenant après la diapo 6 (`ln_s1_b1`).
- `ln_n2` (diapo 6) ne finit plus sur une question. Elle dit et écrit le théorème « toute fonction continue sur un intervalle admet des primitives », puis la famille F + k (cartes + `play_until` sur les moments `existe` et `famille`). Défauts 1 et 4.

**Diapos ajoutées (3)** — cartes simples ou vue déjà existante :
- `ln_z6_branches` (avant `ln_l1`, bloc `s3_b2`, compétence K5), rappel : asymptote verticale, horizontale, critère f(x)/x → 0, ∞ ou a, branche parabolique (trois directions), asymptote oblique. `visual.kind: none` + 7 cartes. Défauts 11 et 12.
- `ln_z7_derivees` (avant `ln_v2`, K6), rappel : (uv)′, (u²)′ = 2u′u, (u/v)′, (1/v)′, avec l'exemple (x · x²)′ et « u² = u × u ». Cartes. Défaut 16.
- `ln_z8_concavite` (avant `ln_enonce_2019n_p3`, bloc `s5_b1e`, K8), rappel : f″, concave / convexe, point d'inflexion, montré sur la courbe de ln et sa tangente en 1. Vue `courbe.html?vue=tangente` (moments `point`, `equation`, `dessous`). Défaut 19.

**Rappels ajoutés dans les diapos (une carte écrite au mot dit)**
- `ln_c1` : f′ > 0 ⇒ f strictement croissante (défaut 7) ;
- `ln_c3` : continue + strictement croissante ⇒ chaque valeur une seule fois, et « ln continue car dérivable » (défaut 8) ;
- `ln_d2` : règle des signes pour un quotient (défaut 9) ;
- `ln_d4` : définition de la valeur absolue, |−3| = 3 (défaut 10) ;
- `ln_l2` : limite infinie en a ⇒ asymptote verticale (défaut 12) ;
- `ln_l4` : les formes indéterminées (défaut 13) ;
- `ln_l5` : nombre dérivé = limite du taux d'accroissement (défaut 14) ;
- `ln_l8` : continuité à droite, demi-tangente verticale (défaut 15) ;
- `ln_v3` : f(x) = (ln x)/x écrite, puis f′ par la règle du quotient (défaut 17) ;
- `ln_e3` : question 3-a résolue (somme de deux fonctions croissantes, nulle en 1), 3-b rappelée. Titre changé en « National 2019 N, problème : questions 3-a, 3-b et 3-c… » (défaut 18) ;
- `ln_e4` : identité remarquable (a − b)² (défaut 20) ;
- `ln_e6_c` : la question « ln concave ou convexe ? » vient avec l'indice (ln x)′ = 1/x et (1/v)′ (défaut 21) ;
- `ln_g2` : log(10ˣ) = x, comme ln(eʳ) = r (défaut 22) ;
- `ln_q6`, `ln_q7`, `ln_v1`, `ln_e5_c` : rappels courts (X = ln x, ln(1/a) = −ln a, règle du produit, critère des branches).

**Ordre des notions (défauts 5 et 6)**
- `ln_a2` : la preuve par la dérivée de ln(ax) est retirée (elle utilisait (ln u)′ = u′/u, vu seulement à la diapo 51). Il reste la preuve par le dessin, puis « en x = 1 : ln(a × 1) − ln 1 = ln a ». Cartes changées.
- `ln_a3_b` : ln 8 = 3 ln 2 se fait avec la règle du produit (ln 2 + ln 2 + ln 2), pas avec la puissance vue à la diapo suivante. Repère `exemple` ajouté.

**Laissés**
- Défaut 15 : la diapo de la continuité à droite n'est pas déplacée ; les trois rappels sont mis dans `ln_l8`, là où ils servent.
- `ln_v2_b` pose la question 3-b de 2019 avant la lecture de l'énoncé (ordre de la règle 46) : déplacer la diapo change deux blocs et une compétence ; à décider.
- Formules signalées (19) : toutes étaient déjà là ou sont de faux signalements (la simulation écrit déjà : `z1`, `z2`, `z5` ; énoncés lus 2019 p2/p4, 2021 p2 ; questions `d1`, `e5`, `b1` ; `q4`, `q6`, `l9`).
- Les numéros en darija « واحد… خمسة » des tracés pas à pas (`ln_e4_d`, `ln_e5_c`) viennent du cours servi et portent des `play_until` : gardés.

## Erreurs de contenu corrigées
- `ln_d4` : la voix disait que |x − 2| est strictement positive seulement si x − 2 = 0 (l'inverse). Elle dit maintenant : nulle seulement quand x − 2 = 0, donc x ≠ 2.
- `ln_a1`, réaction juste : « la somme » → « le produit » (voix et `ecrit`).
- `ln_a2` : preuve circulaire retirée (voir plus haut).
- `ln_e4_d` : renvoyait à une « question 2 d » qui n'existe pas dans le sujet ; la branche parabolique de direction Δ est maintenant justifiée (f(x)/x → 1, f(x) − x → +∞).
- `ln_n1` : la phrase ajoutée dit « la règle marche pour tout n, sauf n = −1 ».
- Réactions : chiffres dans la voix (« 3,30 », « 1 », « 2x ») écrits en mots, « un virgule zéro » pour le point (1 ; 0) → « un، zéro », guillemets retirés, ℝ → « grand R ».

## Règle 55
45 notions clés (42 + les 3 rappels ajoutés). Chacune a une annonce, toutes différentes (45 phrases, 13 tournures reconnues par l'audit, 100 % mesurées), une redite (« بطريقة أخرى », « بمعنى آخر », « بكلمة أخرى », « يعني بالدارجة », « نعاود نقرا ») et, pour celles qui reviennent, un rappel « تفكر… » plus loin (règle des puissances, F + k, ln(1/a), branches, f″, X = ln x).

## Règle 56
- « دابا » ne commence plus aucune voix (20 % avant). Mot de tête le plus fréquent : « السؤال » 7 % (les questions des sujets).
- Diapos qui se suivent avec le même premier mot : 11 → 0. Débuts répétés (« نفس le » ×5, « la courbe » ×4) : supprimés.
- 95 réactions retouchées : débuts variés (avant, 47 commençaient par « شوف، » et 45 par « لا، » sur 145 ; un groupe de 4 « لا، هادي ماشي هي. شوف، la »), elles disent ce qui était juste ou partagent la difficulté.
- Mots rares remplacés par des mots fréquents du corpus (« تبعني » → « تبع معايا », « تلفنا », « كتطيح »…).

## Mesures (`scripts/audit/audit_pedagogie.py`)

| | Avant (servi) | Après (attente) |
|---|---|---|
| Diapos | 86 | 89 |
| Questions dans les 6 premières | 1 (voix de `ln_n2` finie sur « ? ») | 0 |
| Première question de bloc | après la diapo 4 | après la diapo 6 |
| Formules dites non écrites | 30 | 19 (anciennes ou faux signalements) |
| Passages ≥ 60 mots sans geste | 0 | 0 |
| Notions clés / redites / annoncées (phrases ≠) | 42 / 9 / 0 (0) | 45 / 45 / 45 (13 tournures) |
| Premier mot le plus fréquent | « دابا » 20 % | « السؤال » 7 % |
| Diapos qui suivent avec le même premier mot | 11 | 0 |
| Débuts de voix répétés | « نفس le » ×5, « la courbe » ×4 | — |
| Tournures recopiées ≥ 5 diapos | 5 | 4 (formule « f de x égale… » et texte des sujets) |
| Réactions au même début (≥ 4) | 1 groupe | 0 |

**Vérifications** : JSON chargé, mêmes clés que le servi, 89 ids uniques, tous dans un bloc, compétences valides ; tous les mots des gestes (`centre`, `pointage`) retrouvés dans la voix ; `nombres_fr.py` : 0. `audio` retiré de chaque piste changée.

## Pistes à générer
165 : 70 voix de diapos (3 nouvelles, 67 au texte changé) et 95 réactions. Pas de « bloc_en_reserve ». Liste : `docs/audit-pedagogie/voix_a_generer/math_ch5_fonctions_ln.json` (calculée avec la logique de `scripts/voix/pistes_changees.py`).

## Mots douteux pour la voix
- « oblique » (`ln_z6_branches`) : rare dans le corpus, gardé car c'est le mot du programme.
- Annonces ajoutées : « حل عينيك مزيان », « وقف معايا شوية », « سمعني مزيان » — mots courants du corpus (≥ 3 fois).
- À écouter en priorité : `ln_z6_branches`, `ln_z8_concavite` (phrases longues, vocabulaire nouveau).
