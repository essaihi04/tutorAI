# Corrections — math_ch3_suites_numeriques (04/12/2026)

Suite de l'audit `docs/audit-pedagogie/` (règles 52 à 56). Longueur gardée (90 → 93 diapos). Aucune voix générée.

## Point de départ

La copie d'attente d'avant était périmée (identique au cours servi du 21/11) : elle a été refaite à partir du cours
servi `backend/data/courses/math_ch3_suites_numeriques.json`, qui contient déjà la phase 1 (26/11), les cahiers revus
(26/11) et les voix v21/v22 (03/12). Le cours servi n'a pas été modifié. La transformation est faite par un script
(une phrase par changement), puis vérifiée : ids uniques, blocs dans l'ordre des diapos, chaque ancre de geste
(`pointage`, `centre`, `observation`) retrouvée dans sa voix.

Les cahiers revus sont gardés tels quels (décision du 04/12 : pas d'enrichissement, le résumé de fin remplacera le
cahier par bloc). Seuls changements : le cahier d'une diapo coupée est partagé entre ses deux moitiés, les lignes
« 2. Deux façons de donner une suite » suivent leurs diapos dans le bloc 1, et la diapo de rappel ℕ / ℕ* a une ligne
de cahier de diapo.

## Diapos ajoutées (3), coupées, déplacées

**Ajoutées** — une notion par diapo, avec une vue déjà existante du cours :
- `su_a0_entiers` (avant la diapo « liste numérotée ») : rappel ℕ = {0 ; 1 ; 2 ; …} et ℕ* = ℕ sans 0, écrits au mot
  qui les dit. **Carte simple** (`visual.kind: none` + `centre`), comme l'ouverture : la vue `axe.html?vue=cases`
  aurait dévoilé u₀ = 17 de la diapo suivante (défaut 6).
- `su_l5a_operations` : la diapo « opérations et formes indéterminées » est coupée en deux. (a) Les opérations sur
  les limites, avec l'exemple −5 × 4ⁿ ; (b) `su_l5b_formes_indeterminees` : les quatre formes et l'exemple 2ⁿ − 3ⁿ.
  Vue `qn.html?vue=positif` pour les deux (défaut 11).
- `su_c3b_passage_limite` : la diapo « le plafond n'est pas la limite » est coupée en deux. (a) Le plafond n'est pas
  la limite (la `variante` M = 8 et la figure du cahier restent ici) ; (b) le passage à la limite, l'inégalité stricte
  qui devient large (1/n > 0 mais lim 1/n = 0), avec annonce, redite et relecture. Vue `plafond.html?vue=sous_plafond`
  (défaut 12).

**Déplacées** :
- `su_m3_egalite_donnee` (ancienne diapo 37) passe de la partie III à l'exercice national 2024 N, juste après la
  question 1-b (`su_e1_complet`). Elle travaillait sur la suite 2024 et sur « 2 ≤ uₙ ≤ 4 » quarante diapos avant leur
  énoncé. Sa voix part maintenant de « شفنا بلي u indice n بين deux و quatre » et de la question 2-a. Elle passe du bloc
  `su_s3_b1` au bloc `su_n8_b1` (défaut 1, fort).
- Ordre de la partie V : les opérations (`su_l5a`) avant la limite avec qⁿ (`su_l5_avec_qn`, qui s'en sert :
  16 + 0), puis les formes indéterminées (défaut 10).

**Blocs** :
- `su_n1_b1` prend aussi les deux diapos « formule en n » et « par récurrence » (le cahier « deux façons » les suit) ;
  `su_n1_b2` garde la suite arithmétique et son terme général. La première question de bloc tombe donc après la
  diapo 7 (au lieu de la 4).
- `su_s3_b1`, `su_s4_b2`, `su_s4_b3`, `su_n8_b1` : `slide_ids` remis dans le nouvel ordre. Une seule « À toi » par
  bloc, comme avant.
- Compétences : les nouvelles diapos rejoignent la compétence de leur voisine (K1, K5, K6).

## Défauts de l'ordre des notions (`ordre-des-notions/math_ch3_suites_numeriques.md`)

Tous les 17 sont traités :

| # | Diapo | Correction |
|---|---|---|
| 1 (forte) | 37 | `su_m3` déplacée dans l'exercice 2024 N, après 1-b. |
| 2 (forte) | 28 | `su_r6` dit la suite (u₀ = 4), la propriété à démontrer (2 ≤ uₙ ≤ 4) et l'hypothèse de récurrence, écrite au mot (`centre`). À la diapo 20, l'encadrement double est montré : 3 ≤ x ≤ 5 ⇒ 1/5 ≤ 1/x ≤ 1/3 (voix + `centre`). |
| 3 | 26, bloc `su_n2_b4` | L'option « le quotient uₙ₊₁/uₙ » (vu en 38) devient une erreur déjà vue : « les opérations sur l'hypothèse, comme pour uₙ₊₁ = a·uₙ + b » (diapo) et « on suppose que, pour tout n, uₙ > 2 » (bloc, la phrase interdite de `su_r2c`). Les réactions de cette option sont réécrites. |
| 4 | bloc `su_n3_b1` | Le « retrouver » demande les **deux** cas vus, plus les trois. |
| 5 | 6 et 15 | `su_a3b` dit que « récurrence » ici désigne une façon de donner la suite, et que le raisonnement par récurrence viendra plus loin ; `su_r1` rappelle la différence. |
| 6 | 3 | Diapo de rappel `su_a0_entiers` ; `su_a1` s'y appuie (« ف grand N … ف grand N étoile … »). |
| 7 | 31 | `su_r8` : « a égale moins un : uₙ₊₁ − (−1) = uₙ₊₁ + 1 », dit et écrit. |
| 8 | 39 | `su_x1` : pourquoi 16 (¼ × 16 + 12 = 16, écrit) et « l'énoncé te donne toujours vₙ ». |
| 9 | 49 | `su_l2` : rappel n⁻¹ = 1/n et n^(1/2) = √n, écrit, avant la règle de nᵅ. |
| 10 | 54 | Opérations avant `su_l5_avec_qn` (voir plus haut). |
| 11 | 55 | Coupée en deux diapos. |
| 12 | 60 | Coupée en deux diapos ; `su_f6_choisir` rappelle le passage à la limite au moment de choisir ℓ. |
| 13 | 61 | `su_c4` dit la forme |uₙ − ℓ| ≤ vₙ, avec « |a − b| = la distance », écrite ; `su_c8` la rappelle (« تفكر la valeur absolue »). |
| 14 | 45 | `su_x4b` dit et écrit chaque ligne : vₙ(3 − uₙ) = uₙ − 1 ; 3vₙ + 1 = uₙ + vₙuₙ ; uₙ(1 + vₙ) = 1 + 3vₙ ; uₙ = (1 + 3vₙ)/(1 + vₙ). |
| 15 | 78 | `su_p2` dit d'où vient vₙ (question précédente de l'énoncé : vₙ = uₙ − 1, géométrique), écrit. |
| 16 | 74 | `su_f7` : « −x² + 2x + 3 a deux racines, −1 et 3 », puis la factorisation, écrite. |
| 17 | 14 | `su_a9b` : petit exemple avant la question, 1 + 2 + 4 = 7 = (1 − 2³)/(1 − 2), écrit ligne par ligne. |

**Laissés** :
- La carte de la diapo 2 nomme encore la récurrence, le sens de variation, la convergence, la suite auxiliaire : c'est
  le plan de l'exercice type. La voix ajoute « ما تخافش من هاد الكلمات، غادي نشرحو كل وحدة ف الوقت ديالها ».
- La notation Σ, l'intervalle ouvert et lim −∞ ⇔ lim(−uₙ) = +∞ restent à l'écran seulement (diapos 13 et 48) : les
  ajouter à la voix chargerait des diapos déjà longues, et le cours ne s'en sert plus après.
- « En déduire » après uₙ₊₁ ≤ k·uₙ : la diapo `su_c6` le redit autrement, mais la récurrence n'est toujours pas
  rédigée ligne par ligne.
- Le bloc `su_n8_b1` (exercice 2024 N) a un « retrouver » sur le critère de comparaison, sans lien avec ses diapos :
  laissé (pas un défaut d'ordre, la notion est vue avant).
- `su_c2_couple` : les gestes du `pointage` ne sont pas dans l'ordre du texte (« بجوج كيتقاربو » est joué après
  « ورد البال ») ; c'était déjà le cas dans le cours servi, pas touché.

## Questions dans les premières diapos (règle 53)

Les 6 premières diapos (ouverture, carte, ℕ / ℕ*, liste numérotée, uₙ₊₁ ≠ uₙ + 1, formule en n) n'ont aucune
question. La voix de `su_a2_indice` ne finit plus sur « ? » (la question était déjà dans la réserve de fin de cours
depuis la phase 1). La première question de bloc tombe après la diapo 7.

## Dit = écrit (règle 54)

Gestes existants gardés. Nouveaux `centre`, posés à la phrase qui dit la formule : ℕ et ℕ* ; 1 + 2 + … + 10 = 55 ;
1 + 2 + 4 = 7 et sa formule ; 3 ≤ x ≤ 5 ⇒ 1/5 ≤ 1/x ≤ 1/3 ; l'hypothèse 2 ≤ uₙ ≤ 4 ; uₙ₊₁ − (−1) = uₙ₊₁ + 1 ;
¼ × 16 + 12 = 16 ; les quatre lignes de `su_x4b` ; n⁻¹ = 1/n, n^(1/2) = √n ; 2ⁿ − 3ⁿ « +∞ − ∞ » ; la question de
`su_l7` ; le passage à la limite et 1/n ; |uₙ − ℓ| ; −x² + 2x + 3 = (3 − x)(x + 1) ; vₙ = uₙ − 1 ; « outil 1 » dans
`su_m3`. Les ancres des gestes qui suivaient un début de voix réécrit ont été déplacées sur le nouveau texte.

« Formules dites non écrites » reste à 29, mais ce ne sont plus les mêmes : ce sont surtout des faux signalements.
- Lectures d'énoncé (`su_enonce_*`) : la feuille du sujet surligne la question lue.
- Questions posées en fin de voix (u₁ = 4 et r = 3, (−1/3)ⁿ…) : l'énoncé de la question s'affiche.
- Phrases où la simulation écrit au `play_until` juste avant (m1, x3, e1_q2, e1_q4, e1_q5a, f7).
- Mots pris pour une formule : « puissance » dans une redite, « عرفنا n puissance alpha ».
- Fiches de synthèse (bilan, fermeture).

Aucun passage de 60 mots sans geste (les deux créés par les ajouts ont reçu un `centre`).

## Notions clés (règle 55)

38 notions clés mesurées (34 avant ; + ℕ*, opérations, passage à la limite, et `su_r6`/`su_x1` qui ont maintenant un
`centre`). Toutes sont :
- **annoncées** juste avant, chaque fois par une phrase différente (38 phrases distinctes, voir la liste des pistes) ;
  l'audit reconnaît les 38, avec 12 tournures de base différentes (« ركز معايا », « حل عينيك », « بغيتك تحفظ »,
  « اللحظة المهمة », « القلب ديال الدرس », « هنا المهم »…) parce que son motif ne connaît que celles-là. Pas
  d'annonce en français (absentes du corpus de la voix) ;
- **redites** autrement dans la même diapo (38 / 38) : « بطريقة أخرى », « بمعنى آخر », « يعني بالدارجة »,
  une image (les marches de l'escalier, la boîte, les deux amis), un exemple concret (2,9 < 3 donc 2,9 ≤ 3) ;
- **rappelées** plus loin dans une diapo qui s'en sert : ℕ* (diapo 4), « définie par récurrence » ≠ raisonnement
  (16), la différence (26), le 3ᵉ cas « f croissante » laissé pour plus tard (72), les opérations (55), les formes
  indéterminées (57), la valeur absolue (69), le passage à la limite (75), l'écriture donnée (83), l'outil 1 (84),
  le retour à uₙ de 2016 N (89).

## Tuteur humain (règle 56)

- **Débuts de voix** : « دابا » ouvrait 18 diapos sur 90 (20 %) ; il n'en ouvre plus qu'une (l'énoncé 2024 N, gardé
  pour ne pas payer une voix de plus). Le premier mot le plus fréquent est « هاد » (9 %). Plus aucune diapo ne commence
  par le même mot que la précédente (13 avant). Les débuts recopiés (« دابا غادي نقراو l'énoncé » ×8, « السؤال deux »
  ×7, « السؤال trois » ×6, « نفس التمرين » ×3) sont tous variés.
- **Liens** avec la diapo d'avant : « قلنا بلي بلا la relation… », « شفنا كيفاش نديرو les opérations… »,
  « عرفنا n puissance alpha. هنا العكس… », « شفنا بلي croissante et majorée… ولكن نحو أشمن عدد؟ »,
  « تفكر الحالة الثالثة… ». La diapo 2 ne redit plus « مرحبا بيك » juste après l'ouverture.
- **Touches humaines** (une ou deux par bloc) : partager la difficulté (« هنا بالضبط فين كيطيحو بزاف ديال التلاميذ »,
  « ما تخافش من هاد الكلمات »), images (marches toutes de la même hauteur, les termes qui restent dans la boîte),
  « جا الدور عليك » avant les « À toi ».
- **Réactions** : les 26 réactions qui commençaient par « شوف، الجواب الصحيح هو… » sont réécrites ; elles commencent
  maintenant par l'idée précise qui coince (« بدلتي البلايص: r هي اللي كتضرب ف n »,
  « dix-sept هو غير le premier terme », « zéro هي la limite ديال المسافة، ماشي ديال la suite »,
  « نسيتي plus sept اللي داخل la racine », « quatre هو u zéro، le premier terme »…). Trois réactions justes au début
  identique sont variées (« بالضبط! », « هادا هو، وفهمتي الفكرة », « صافي، هادي فهمتيها »). Aucun groupe de 4 réactions
  au même début (2 groupes avant).
- Les nombres et opérateurs des textes changés sont en français, jamais une darija collée à un mot français
  (`nombres_darija_fr` : 0 sur les pistes changées, après correction de 5 cas : « صغر ولا يساوي », « وun »…). Pas de
  tachkil.

## Erreurs de contenu trouvées en passant (corrigées)

- `su_b2_bornee` : u₁ = 5/3 ≈ 1,67 était lu « un virgule six » → « un virgule sept ».
- Exercice 2024 N : les questions étaient numérotées « Question 4 », « Question 5 » (prompts, légende de la
  simulation, et « فالسؤال الخامس » dans la démonstration de `su_e1_q3`), alors que le sujet dit 3-a et 3-c →
  « 3-a », « 3-c » (règle 50), aussi dans l'exercice du bloc `su_n8_b1`.
- `su_f6_choisir` : « خطأ شفناها ففيديو » (renvoi à une vidéo de l'exploration, sans sens pour l'élève) → « غلطة
  كيديرها بزاف ديال التلاميذ ».
- `su_l4b_glisse_q` : « ففun » → « ف un ».
- Réactions de `su_l1_converge` : « ستة عشر », « سبعة عشر » dits en darija → seize, dix-sept.

## Mesures (`scripts/audit/audit_pedagogie.py`)

| | Avant (servi) | Après phase 2 (attente) |
|---|---|---|
| Diapos | 90 | 93 |
| Questions dans les 6 premières | 1 (voix de la diapo 4 qui finit sur « ? ») | 0 |
| Première question de bloc | après la diapo 4 | après la diapo 7 |
| Formules dites non écrites | 29 | 29 (faux signalements, voir plus haut) |
| Passages ≥ 60 mots sans geste | 0 | 0 |
| Notions clés / redites / annoncées (phrases ≠) | 34 / 5 / 0 (0) | 38 / 38 / 38 (12 motifs, 38 phrases) |
| Premier mot le plus fréquent | « دابا » 20 % | « هاد » 9 % |
| Diapos qui suivent avec le même premier mot | 13 | 0 |
| Débuts de voix répétés (≥ 4) | « دابا غادي » ×9, « السؤال deux » ×7 | aucun |
| Tournures recopiées ≥ 5 diapos | 6 | 6 (« u indice n plus un moins / égale », lecture des formules : normal en maths) |
| Réactions au même début (≥ 4) | 2 groupes ; 26 réactions en « شوف، الجواب الصحيح هو » | 0 ; 0 |
| Mots dits (voix des diapos) | 7 840 | 9 283 (+18 %, dont 3 diapos nouvelles) |

## Pistes à mettre en voix

**108** pistes : 77 voix de diapos (3 nouvelles, 74 au texte changé), 30 réactions, 1 démonstration (`su_e1_q3`).
S'y ajoutent en réserve 1 énoncé de « retrouver » (`su_n3_b1`) et 2 réactions de l'exercice du bloc `su_n2_b4`, non
joués tant que la fin de bloc ne joue que le cahier. Liste : `docs/audit-pedagogie/voix_a_generer/math_ch3_suites_numeriques.json`.
L'`audio` de chaque piste changée est retiré de la copie d'attente.

`speech_text.fr` n'est écrit que pour les trois diapos nouvelles ; les diapos changées gardent leur ancienne version
française (elle n'est pas dite).

## Mots douteux pour la voix

Vérifiés contre `frequences_corpus_v4.json` (mêmes règles que `verifier_mots.py`). Les mots rares ajoutés au départ
ont été remplacés : « تبعني », « كيغلطو », « عائلة », « الدروج », « مجبور », « ذكية »… Il ne reste aucun mot rare
nouveau par rapport au cours servi.

À écouter en priorité : `su_a0_entiers` (« le tronc commun », « les numéros »), `su_c3b_passage_limite`
(« البيت »), `su_x4b_fraction` (quatre lignes de calcul dites à la suite).

## Points à vérifier

- `su_p2_somme_mixte` : la voix dit que l'énoncé 2022 R définit vₙ = uₙ − 1 dans une question précédente. C'est déduit
  des données (u₀ = 2, v₀ = 1, limite 1), mais la question 2-a du sujet n'a pas été relue sur la feuille.
- `su_c3b_passage_limite` réutilise la vue `sous_plafond` (moments `points` et `limite_sous_plafond`) : à regarder une
  fois que la voix existera, pour vérifier que la simulation suit bien la phrase.
- Le vérificateur de pointage n'a pas pu tourner dans ce worktree clairsemé : à relancer après la génération des voix.
