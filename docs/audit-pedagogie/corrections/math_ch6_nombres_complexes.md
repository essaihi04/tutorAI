# Corrections — math_ch6_nombres_complexes (04/12/2026)

Suite de l'audit `docs/audit-pedagogie/` (règles 52 à 56). Longueur gardée (78 → 81 diapos). Aucune voix générée.

## Phase 2 — copie d'attente `backend/data/courses/en_attente/math_ch6_nombres_complexes.json`

La copie d'attente (périmée) a été refaite à partir du cours servi, qui n'est pas modifié. Les cahiers revus sont gardés tels quels : seules les trois diapos de rappel ont une ligne de cahier de diapo, et deux lignes de cahier de bloc ont suivi leur diapo dans un autre bloc (repère → `nc_s1_b0`, cercle de centre Ω → nouveau bloc `nc_s4_b2c`). Aucune diapo coupée.

**Diapos ajoutées (3)** — une notion par diapo, titre « Rappel : … » :
- `nc_z0_puissances` (après `nc_a2`, avant la forme algébrique), défaut 3 : (ab)² = a²b², (aᵐ)ⁿ = aᵐⁿ, (−1)ᵏ = 1 si k pair, −1 si k impair. **Carte simple** (`visual.kind: none` + 3 cartes `centre`) : aucune vue de simulation ne montre les règles des puissances. Compétence K1.
- `nc_z7_angles_associes` (après `nc_t2`, avant `nc_t3`), défaut 2 : cos(π − θ), cos(π + θ), cos(−θ) et les sinus, par les symétries du point M. Vue `rappels.html?vue=cercle` (play_until `cos_sin`). Compétence K6.
- `nc_z6_colineaires` (avant `nc_i1`), défaut 1 : AC⃗ = k·AB⃗, k > 0 / k < 0, même origine ⇔ alignés. Vue `alignement.html?vue=alignes&cx=3&cy=1` (C changé pour que la scène soit rechargée à `nc_i1` ; ici k = 2). Compétence K8.

**Diapos déplacées** :
- `nc_z1_repere` passe avant `nc_a2` (défaut 4) : le repère est rappelé avant que i « monte sur l'axe vertical ».
- `nc_a6` (puissances de i) passe après `nc_c1` (identités, développement), et après le rappel des puissances (défaut 3).

**Blocs** : b0 = ouverture, carte, `a1`, `z1_repere`, `a2` ; b1 = `z0`, `a3`, `a4` ; b2 = `a5`, `z5`, `c1`, `a6` ; `nc_s3_b2` reçoit `z7` ; `nc_s4_b2` reçoit `z6`. Nouveau bloc `nc_s4_b2c` « Égalité de distances (2025 N) » = `enonce_2025n`, `i2` : le bloc d'avant avait deux « À toi » (règle 27). Ce bloc n'a ni « retrouver » ni exercice (la question de `i2` suffit). Les « retrouver » et exercices existants n'ont pas changé.

**Défauts de l'ordre des notions corrigés (14 sur 14)** :
1. colinéarité : diapo `z6` + rappel dans `i1` ;
2. angles associés : diapo `z7`, et rappel « cos(π − θ) = −cos θ » dans `t3`, `t4`, `t4_b`, `t5` (cartes ajoutées) ;
3. puissances : diapo `z0`, `a6` déplacée ;
4. `a2` ne dit plus « nombre complexe » (« un nouveau nombre, qui n'est pas réel ») ; repère avant ; la question restée dans la voix (« سؤال: تحقق… », déplacée en phase 1) est retirée ;
5. `a3` nomme ℂ et dit que tout réel est un complexe (ℝ ⊂ ℂ, carte) ;
6. `p1` explique u⃗, v⃗, orthonormé, direct (carte) ; `g1` rappelle u⃗ ;
7. `z2_vecteur` ajoute la somme bout à bout / diagonale (carte Chasles) ; `p3` la rappelle ;
8. `p4` rappelle les coordonnées du milieu (carte) avant la formule ;
9. `p5` rappelle d'abord AB⃗ = DC⃗ ⇔ parallélogramme (carte) ; les diagonales de même milieu restent en redite ;
10. `j3` : la fin de voix sur z + z̄ et l'imaginaire pur est déjà retirée dans le servi (vérifié) ;
11. `enonce_2017n` ne lit plus la partie « argument » (« الباقي… نرجعو ليه من بعد ») ;
12. `m5` : rappel de la médiatrice placé avant « حالة أخرى » (carte, gestes sur l'exemple) ;
13. `m6` : Z (grand) ≠ z expliqué, rappel de la méthode « poser z = x + iy » et de y = mx + p (carte) ;
14. `z4` nomme le radian ; `g1` garde « congru modulo 2π » (voir Laissés) mais annonce qu'il est expliqué juste après.

**Notions dites une seule fois** : rappelées plus loin — z·z̄ = |z|² (`m2`, `r3` avec 1/z = z̄/|z|², carte), module d'un quotient (`r3_b`), nθ multiple de π ⇒ zⁿ réel (`r8`, carte), forme trigonométrique → algébrique (`t5`, redite), Moivre (`r6`, carte).

**Laissés** :
- `g1` : « arg z ≡ θ [2π] » reste, la simulation l'écrit (changer la vue sortait du cadre) ; la voix dit qu'on l'explique à la diapo suivante ;
- `c3` nomme le conjugué avant `j1` (défini en passant, déjà là avant) ;
- `m5` n'est pas coupée (cercle puis médiatrice) : le rappel de la médiatrice suffit ;
- le bloc du sujet 2023 N (`nc_s4_b3`) garde ses 3 questions (sujet joué en entier) ;
- la diapo `o1` (carte du cours) n'a ni annonce ni redite : ce n'est pas une notion ;
- les textes `fr` n'ont été mis à jour qu'à peu près ; `nc_r6` fr dit encore « un plus i puissance huit » alors que la question est (√3 + i)⁶ (déjà faux avant), et `nc_r3` fr contient encore le quotient (passé en `r3_b`).

**Règle 53** : 0 question dans les 6 premières diapos ; aucune voix ne finit sur « ? ».

**Règle 54** : cartes `centre` ajoutées au mot de la formule (une vingtaine), dont `n1_b` et `n2` sans changer la voix.

**Règle 55** : 39 notions clés. Chacune (sauf `o1`) a une annonce avant elle, chaque annonce est une phrase différente : « سمعني مزيان… », « حل عينيك… », « هنا المهم… », « هادي مهمة… », « ركز مزيان… », « بغيتك تكون معايا مية فالمية… », « يلا كانت شي حاجة غادي تبقى فراسك… », « هاد الجملة اللي جاية بغيتك تحفظها », « هاد الدقيقة بغيتها كاملة معايا », « خلي عليك كلشي… », « القلب ديال الدرس », « جات اللحظة المهمة… », « هنا كاين فخ معروف، وقف معايا… », etc. L'audit en reconnaît 34 (13 phrases distinctes reconnues). Chacune est redite (« بطريقة أخرى », « يعني بالدارجة », « نعاود نقرا »).

**Règle 56** :
- « شوف » ouvrait 29 % des diapos (« شوف النقطة » ×10), « دابا غادي » ×7 : premier mot le plus fréquent maintenant « هاد » (7 %), aucune diapo qui suit avec le même premier mot ;
- les 6 énoncés de national ne commencent plus tous par « دابا غادي نقراو l'énoncé » ;
- 32 réactions réécrites : les groupes « شوف، مزيان » (17), « مزيان، الجواب » (12), « لا، هادي » (11) sont cassés ; les réactions disent ce qui était juste dans le choix.

**Erreurs dans la voix corrigées** :
- `nc_p4` : la voix disait « le milieu P » puis la formule de z_I : un seul nom (I) ;
- `nc_n1_b` (réaction juste) : phrase embrouillée sur C et le milieu, réécrite ;
- chiffres et symboles dans des réactions : « 6 plus 2i » (`p4`), « 1 plus i » (`i1`), « √3/2 » (`g4_b`) écrits en mots ; mot cassé « وrégarde » (`j4`) → « وشوف » ; « سبع » → « sept » ;
- `nc_a1` : « de moins trois à trois » ; `nc_c4` : « dix sujets sur vingt » ; `nc_r6` : « huit مرات » retiré ;
- `nombres_fr` : « على la forme » → « sous la forme trigonométrique ».

**Pistes à générer** : 96, dont 65 voix de diapos (3 nouvelles, 62 au texte changé) et 31 réactions. Aucun énoncé de « retrouver » n'a changé : pas de réserve. La liste est dans `docs/audit-pedagogie/voix_a_generer/math_ch6_nombres_complexes.json`. L'`audio` de chaque piste changée a été retiré.

## Mesures (`scripts/audit/audit_pedagogie.py`)

| | Avant (servi) | Après phase 2 (attente) |
|---|---|---|
| Diapos | 78 | 81 |
| Questions dans les 6 premières | 0 | 0 |
| Première question de bloc | après la diapo 4 | après la diapo 5 |
| Formules dites non écrites | 69 | 52 (surtout écrites par la simulation au play_until, questions et énoncés : faux signalements) |
| Passages ≥ 60 mots sans geste | 6 | 0 |
| Notions clés / redites / annoncées (phrases ≠) | 37 / 17 / 0 (0) | 39 / 38 / 34 (13) |
| Premier mot le plus fréquent | « شوف » 29 % | « هاد » 7 % |
| Diapos qui suivent avec le même premier mot | 12 | 0 |
| Débuts répétés | « شوف النقطة » ×10, « دابا غادي » ×7 | aucun |
| Tournures recopiées | 4 | 0 |
| Réactions au même début (≥ 4) | 3 groupes (17, 12, 11) | 0 groupe de plus de 5 |

**Vérifications** :
- `verifier_parcours` : rien ;
- `verifier_figures_cahier` : 11 figures, 0 erreur, 0 avertissement ;
- `verifier_pointage_simulations` : DEPART 61 → 63 (les 2 nouvelles vues, `demarrer: start` comme les autres), IFRAME 4 → 4 (inchangés). Les avertissements GESTE (19 → 284) viennent des pistes sans voix : à relancer après la génération ;
- gestes orphelins, cibles hors cartes, ids en double, diapos hors bloc : 0 (contrôles du script de construction) ;
- `nombres_fr.py` (copie d'origin/main) : 0.

## Mots douteux pour la voix

Mots rares ajoutés (fréquence < 3 dans le corpus) remplacés par des mots courants (تبعني, كيغلطو, كتطيح, بالشوية, المراية, مفاجأة…). Reste « associés » (terme du programme, « les angles associés ») : à écouter en priorité dans `nc_z7_angles_associes`.
