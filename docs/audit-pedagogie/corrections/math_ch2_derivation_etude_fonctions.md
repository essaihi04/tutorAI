# Corrections — math_ch2_derivation_etude_fonctions (04/12/2026)

Suite de l'audit `docs/audit-pedagogie/` (règles 52 à 56). Longueur gardée : 85 → 89 diapos (quatre diapos courtes
de rappel). Aucune voix n'a été générée.

## Phase 1 — cours servi `backend/data/courses/math_ch2_derivation_etude_fonctions.json` (26/11, déjà faite)

Le cours servi contient déjà la phase 1, la revue des cahiers du 26/11 et les voix v21/v22 du 03/12. Nous l'avons vérifié
dans le JSON, et ces défauts de `ordre-des-notions` sont déjà corrigés :
- défaut 2 : la question « que représente a dans y = ax + b » est dans le bloc `df_n1_b3`, après la diapo de y = ax + b ;
- défaut 3 : « dérive 3x² − 5x + 4 » est dans le bloc `df_n2_b3`, après le rappel sur la dérivée d'un polynôme ;
- défaut 4 : la question sur le signe de (x − 1)(x + 1) ne vient plus avant le rappel du signe d'un produit ;
- défaut 5 : « pourquoi un minimum en −2/3 » est dans le bloc `df_n7_b2`, après les diapos qui donnent −2/3 ;
- la question de la diapo 4 (sécante) est passée dans `exercices_fin_de_cours`.

La copie d'attente était encore celle du 21/11. Elle a été refaite à partir du cours servi.

## Phase 2 — copie d'attente `backend/data/courses/en_attente/math_ch2_derivation_etude_fonctions.json`

Le cours servi n'a pas été modifié. Les cahiers revus sont gardés tels quels (décision du 04/12 : rien n'est ajouté au
cahier). Les nouvelles diapos n'ont pas de cahier. Le cahier du bloc coupé est seulement partagé entre les deux blocs.

### Diapos ajoutées (4)

Ce sont des rappels courts, une notion par diapo. Chacun est placé juste avant le premier endroit où il sert. Ce sont des **cartes simples**
(`visual.kind: none` + `concentration.centre`, comme l'ouverture du cours et `ig_n0_molecules` en SVT). Chaque formule
s'écrit au mot qui la dit. Les vues des simulations sont propres à chaque diapo, et cette tâche ne permettait pas d'en
ajouter une.

| Nouvelle diapo | Place | Contenu | Défaut corrigé |
|---|---|---|---|
| `df_z6_factoriser` (diapo 7) | avant le calcul avec un polynôme | P(x₀) = 0 ⟹ P(x) = (x − x₀)·Q(x) ; x² − 3x + 2 = (x − 1)(x − 2) ; utile contre « 0/0 » | 7 |
| `df_z7_conjugue` (diapo 9) | avant le calcul avec une racine | (a − b)(a + b) = a² − b² ; (√2 − 1)(√2 + 1) = 1 ; (√A − B)(√A + B) = A − B² | 6 |
| `df_z8_fonction_derivee` (diapo 13) | avant « Écrire une tangente » | la fonction dérivée f′ : x ↦ f′(x) ; (x)′ = 1 ; (1/x)′ = −1/x² ; (u + v)′ = u′ + v′ | 1 (forte) |
| `df_z9_ensemble_definition` (diapo 31) | avant « dérivable sur un intervalle » | Df : dénominateur ≠ 0, sous la racine ≥ 0 (exemples 1/x et √(x + 1)) | 12 |

**Blocs** :
- `df_n1_b2` aurait eu six diapos. Il est coupé en deux :
  - `df_n1_b2` : M se rapproche, nombre dérivé, rappel de la factorisation, calcul avec un polynôme. Il garde son « retrouver » et son exercice ;
  - le nouveau `df_n1_b2b` : rappel du conjugué, calcul avec une racine, sans question de bloc (la diapo de la racine a déjà sa question). Il reçoit la ligne « Méthode » du cahier de `df_n1_b2`, qui parle du conjugué.
- `df_n1_b3` (z8 ajoutée) et `df_n3_b1` (z9 ajoutée) ont maintenant quatre diapos.
- Les nouvelles diapos sont ajoutées aux `slide_ids` de leurs compétences : K1, K2/K3 et K3.

### Autres défauts de `ordre-des-notions` corrigés

- **1 (fort)** : la diapo z8 rappelle la fonction dérivée et (1/x)′ avant le calcul f′(x) = 1 − 1/x². Ce rappel est repris ensuite :
  - `df_tg2_ecrire` : « بحال اللي شفنا قبل شوية » ;
  - `df_dv1_tableau` : (1/x)′, « اللي استعملنا ف la tangente » ;
  - `df_dv5b_intervalle` : la fonction dérivée « اللي شفناها ف la tangente » ;
  - `df_va8_aux_c` : (1/x)′ avant −2/x.
- **8** : le « vecteur directeur u⃗(1 ; 3/4) » est retiré de `student_trace` de `df_tg2_ecrire`. Il reste : « on avance de 1, on monte de 3/4 ».
- **9** : `df_dt1_droite` rappelle d'abord la valeur absolue. Le taux est ensuite calculé, et non plus seulement affirmé :
  - pour x > 1 : f(x) = x² − 1 et le taux x + 1 tend vers 2. C'est le calcul de l'exemple 1 ;
  - `df_dt2_gauche` fait le même calcul à gauche : f(x) = −(x² − 1), le taux −(x + 1) tend vers −2.

  Ces formules s'écrivent au mot qui les dit (`centre`).
- **10** : `df_dv5_racine_n` rappelle la composée : f∘g(x) = f(g(x)), avec l'exemple √(x² + 1). La règle (f∘g)′ s'écrit ensuite au mot qui la dit.
- **11** :
  - `df_sy4_rediger` définit la parité (paire / impaire, axe des ordonnées / centre O) et l'écrit ;
  - `df_tr5_symetrie` la rappelle, puis explique le domaine d'étude D_E = Df ∩ [0 ; +∞[ avant de compléter par symétrie.
- **13** : `df_tr1_tableau_lu` ne dit plus « on sait déjà ». Il montre f(x) − x = 1/x → 0, puis compare avec 2x + 1 + 1/x.
- **14** : `df_rec1_miroir` rappelle le sens de f⁻¹ (f(a) = b ⟺ f⁻¹(b) = a) et J = f(I) = [1 ; +∞[. Les deux relations s'écrivent chacune à sa phrase.
- **15** : la forme avec h est retirée de l'écran de la diapo 6. Elle est enseignée à la fin de `df_nd4_calcul`, avec l'exemple (f(1 + h) − f(1))/h = 2 + h → 2. C'est la même limite écrite autrement. Elle est écrite au mot qui la dit, et ajoutée à l'écran.

### Règle 53 — pas de question au début

- `df_nd1_secante` (diapo 4) ne finit plus sur « سؤال: … ؟ ». La voix finit sur une redite et sur « عقل : … ».
- Le bloc 1 (ouverture, carte, rappel de la pente, sécante) n'a plus de « retrouver ». Celui-ci demandait la formule de la pente juste après la 4ᵉ diapo. La première question de bloc tombe maintenant après la diapo 8 (`df_n1_b2`). Elle porte sur le taux et sur la définition, qui sont des notions nouvelles.

### Règle 55 — notions clés annoncées, redites, rappelées

**17 notions sont annoncées juste avant d'être dites**, chacune par une phrase différente :

| Diapo | Notion | Phrase d'annonce |
|---|---|---|
| `nd1` | taux d'accroissement | « هادي أول كلمة جديدة ف الدرس، حطها ف راسك » |
| `nd3` | définition du nombre dérivé | « هادي هي القلب ديال الدرس، تبع معايا خطوة بخطوة » |
| `tg1` | équation de la tangente | « وقف معايا شوية هنا، هاد المعادلة كتجي ف كل امتحان » |
| `dt3` | dérivable ⟺ f′d = f′g | « حل عينيك مزيان على السبورة، هنا كاين المهم » |
| `dt4` | taux infini, demi-tangente verticale | « هنا بالضبط فين بزاف ديال التلاميذ كيديرو الغلط، تبع معايا مزيان » |
| `z3` | (xⁿ)′ | « تبع معايا بالشوية، هادي قاعدة غادي تحتاجها ديما » |
| `dv2` | (uv)′ | « ركز معايا مزيان، هاد الجزء مهم » |
| `dv2b` | (u/v)′ | « نسى كلشي شوية، وتبع معايا » |
| `dv3` | (uⁿ)′ | « سمعني مزيان، هادي من أهم الحوايج فهاد الدرس » |
| `dv6` | « montrer que f′(x) = … » | « واخا تكون عيان شوية، هاد الدقيقة بغيتها كاملة معايا » |
| `va1` | signe de f′ et variations | « إلى كانت شي حاجة غادي تبقى فراسك من هاد الدرس، هي هادي » |
| `va2b` | règle de l'extremum | « هاد الجملة بغيتك تحفظها، سمعها مزيان » |
| `co3` | f″ et concavité | « جات اللحظة المهمة، شوف معايا » |
| `bi6` | arbre des branches infinies | « خليك معايا مزيان هنا، هاد الشجرة غادي تنفعك ف كل تمرين » |
| `pr3` | position relative = signe | « هادي بزاف ديال التلاميذ كيديرو فيها الغلط، عادي، ولكن عطيني عينيك » |
| `sy4` | rédaction de la symétrie | « كتب معايا خطوة بخطوة، هاد الكتابة هي اللي كتجيب النقطة فالوطني » |
| `rec3` | (f⁻¹)′ | « حط القلم وسمعني، هاد la formule كتجي ف le national » |

L'audit n'en reconnaît que 8 : il ne lit que les 25 premiers mots de la diapo et une liste fixe de tournures.

**Redites ajoutées** (« بطريقة أخرى », « يعني ببساطة », « بمعنى آخر », « يعني بالدارجة ») :
- `nd1`, `tg1` (c'est encore y = ax + b, avec a = f′(x₀), et la formule s'écrit), `dt2`, `dt4`, `dv2b`, `dv3`, `dv6`, `va1`, `bi6`, `pr3`, `rec3` ;
- les quatre rappels, qui ont chacun une redite et une relecture.

L'audit passe de 8 à 18 notions clés redites sur 47.

**Rappels plus loin** (une diapo qui utilise la notion) :
- factorisation et conjugué : diapos 8 et 10 ;
- fonction dérivée et (1/x)′ : `tg2`, `dv1`, `dv5b`, `aux_c` ;
- Df : `dv5b` ;
- 1/x près de 0 : `dt4` ;
- dérivable ⟹ continue : `ec4_unique`, avec « شفنا بلي dérivable كتعطي continue » ;
- parité : `tr5` ;
- asymptote y = x : `tr1`.

### Règle 56 — tuteur humain

- **« دابا » au début de la voix** : il passait de 14 diapos sur 85 (16 %) à 1 sur 89 (la carte de fin).
  - Les nouveaux débuts font le lien avec la diapo d'avant, par exemple : « عرفنا la pente بين جوج نقط بعاد… », « شفنا القمة؛ نكملو… », « من بعد le produit، le quotient », « les droites و les points كاينين », « هاد المرة العكس ».
  - Aucun mot de début ne dépasse 7 % (« فالوطني »).
  - Aucune diapo ne commence plus comme la diapo d'avant. Avant, il y en avait 3 ; nous avons corrigé aussi `df_ec3_etude_b` (« الخطوة », comme la diapo d'avant).
- **Touches humaines** : « واخا تكون عيان شوية », « عادي », le partage de la difficulté (diapos `dt4` et `pr3`) et l'image de la machine pour f′.
- **Réactions** : nous avons réécrit 6 réactions de `df_dv3_puissance`. Quatre commençaient par « شوف، الجواب الصحيح هو A، يعني ». Elles commencent maintenant par « قريب… », « فهمت علاش ختاريتي… », « خليني نوريك فين كاين الغلط », « قريب بزاف » et « بالضبط ! ». Chacune nomme ce qui était juste dans le choix et l'oubli précis (u′, ou l'exposant n − 1). Elles disaient aussi des nombres en darija (« اثنا عشر في القوس أس ثلاثة », « ثلاثة », « واحد ») : ils sont maintenant dits en français.

### Règle 54 — dit = écrit

Dans chaque diapo nouvelle ou modifiée, la formule s'écrit à la phrase qui la dit (`centre`, inséré dans l'ordre du texte ; les cibles `centre:N` sont renumérotées). C'est le cas pour :
- la forme avec h ;
- (√(x + 1))² − 2² = x − 3 ;
- |A| ;
- le taux à droite et le taux à gauche ;
- la composée ;
- la parité et D_E ;
- f(x) − x = 1/x ;
- les relations de f⁻¹ ;
- y = ax + b avec a = f′(x₀) ;
- la justification de dérivabilité de `dv6` (ce qui coupe un passage de 64 mots sans geste).

Les gestes existants sont gardés. Quand le début d'une phrase a changé, son `mot` de `pointage` a été réaligné (`nd2`, `z2`, `dt2`, `dv1`, `dv2b`, `va2b`, `tr4`, `ec4`).

### Laissés, et pourquoi

- **« Formules dites non écrites » : 57 → 58.** Les signalements des nouvelles diapos sont faux : ce sont le mot « racine » (z6, z7) et une phrase qui suit juste sa ligne écrite (dv2b, tr1). Les 50 autres sont dans des diapos non modifiées. Ils sont surtout de faux signalements (« la courbe ديال racine de x طالعة », « moins fois plus، moins »). Sinon, la simulation `calculs.html` écrit la ligne par `play_until`. Nous ne les avons pas touchés, comme demandé : il faut les vérifier à l'œil.
- **Notions dites une seule fois et pas rappelées** : les équations des demi-tangentes T_d et T_g (seulement à l'écran), (1/v)′, la racine n-ième, la résolution graphique de f(x) = m et le tracé de f⁻¹. Pour les rappeler, il faudrait changer des voix sans autre raison.
- **Défauts 9, 11 et 14** : le rappel est fait par une ou deux phrases dans la diapo qui l'utilise (valeur absolue, parité, sens de f⁻¹), et non par une diapo de plus. Cela suffit pour une notion d'une ligne, et la longueur du cours est gardée.
- **Cahier** : le cahier de la diapo 6 garde la ligne « Autre écriture … h ». La forme avec h est maintenant enseignée à la diapo 8, mais elle est dans le même bloc, et le cahier du bloc la contient déjà. Aucune ligne n'a été ajoutée pour les rappels (décision du 04/12).
- **Réactions** : trois groupes de trois réactions commencent encore pareil (« شوف، الجواب ديالك فيه … »). C'est sous le seuil de l'audit, et les réécrire coûterait des voix. Les réactions identiques de `df_dt5_sens` et `df_dt5_sens_b` (« شوف، الجواب الصحيح هو A ») sont dans `reponses_fin_de_cours`, qui n'est pas mis en voix : elles n'ont pas été touchées.

## Mesures (`scripts/audit/audit_pedagogie.py`)

| | Avant (servi) | Après phase 2 (attente) |
|---|---|---|
| Diapos | 85 | 89 |
| Questions dans les 6 premières | 1 (voix de la diapo 4 qui finit sur « ? ») | 0 |
| Première question de bloc | après la diapo 4 | après la diapo 8 |
| Formules dites non écrites | 57 | 58 (faux signalements, voir plus haut) |
| Passages ≥ 60 mots sans geste | 0 | 0 |
| Notions clés / redites / annoncées (phrases ≠) | 45 / 8 / 0 (0) | 47 / 18 / 8 (7) mesurées ; 17 annoncées en réalité, toutes ≠ |
| Premier mot le plus fréquent | « دابا » 16 % | « فالوطني » 7 % (« دابا » : 1 diapo) |
| Diapos qui suivent avec le même premier mot | 3 | 0 |
| Débuts de voix répétés (≥ 4) | — | — |
| Réactions au même début (≥ 4) | 1 groupe (4) | 0 |
| Tournures recopiées ≥ 5 diapos | 0 | 1 (« f de x égale x au… », formule) |

**Vérifications** :
- le JSON se charge ; il a les mêmes clés de premier niveau et les mêmes clés de diapo que le cours servi ;
- les ids sont uniques, et les `slide_ids` des blocs suivent exactement l'ordre des diapos ;
- chaque `mot` de `pointage` et de `centre` se trouve dans la voix, et chaque cible `centre:N` existe ;
- `verifier_formules` : 0 avant, 0 après ;
- `verifier_pointage` (copie d'origin/main) : 8 défauts avant, les mêmes 8 après, aucun nouveau ;
- `nombres_darija_fr` (texte_parle d'origin/main) sur les 48 pistes changées : rien à convertir.

Le texte français `speech_text.fr` suit les changements. L'`audio` des 42 diapos et des 6 réactions changées est retiré.

## Pistes à mettre en voix

**48 pistes** : 42 voix de diapos (4 nouvelles, 38 dont le texte a changé) et 6 réactions de `df_dv3_puissance`.
Aucun énoncé de bloc nouveau. La liste est dans `docs/audit-pedagogie/voix_a_generer/math_ch2_derivation_etude_fonctions.json`.

## Mots douteux pour la voix

Nous avons comparé les mots des pistes changées au corpus (`frequences_corpus_v4.json`). Les mots rares que nous avions ajoutés ont été remplacés par des mots courants :

| Mot rare | Remplacé par |
|---|---|
| أداة | حاجة |
| كتختفي | كتمشي |
| تفكرنا | شفنا قبل |
| كتطيح | كتجي |
| تبعني | تبع معايا |
| كيغلطو, كيخلطو | كيديرو الغلط |
| عييتي | عيان |
| واجدين | كاينين |
| تلفنا | فين كاين الغلط |
| rond | la composée |
| المقابلة | (phrase reformulée) |

Il reste des mots rares, mais ils étaient déjà dits dans le cours servi :
- les mots du programme : sécante, accroissement, demi-tangente, anguleux, parité, accolade, concave, convexe, antécédent ;
- des mots ajoutés, peu vus mais au-dessus du seuil : تنفعك (3), dans `bi6` ; آلة (7), dans `z8`. « des conjugués » (pluriel jamais vu) sera dit au singulier par `pluriels_muets`.

À écouter en priorité : `df_z7_conjugue` (« des conjugués »), `df_z8_fonction_derivee` (« آلة »), `df_bi6_arbre` (« تنفعك »).
