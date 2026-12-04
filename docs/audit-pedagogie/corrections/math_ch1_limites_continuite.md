# Corrections — math_ch1_limites_continuite (04/12/2026)

Suite de l'audit `docs/audit-pedagogie/` (règles 52 à 56). Longueur gardée (79 → 83 diapos, durée + 5 min). Aucune voix générée. Le cours servi `backend/data/courses/math_ch1_limites_continuite.json` n'est pas touché.

## Phase 2 — copie d'attente `backend/data/courses/en_attente/math_ch1_limites_continuite.json`

La copie d'attente est refaite à partir du cours servi. L'ancienne copie d'attente était périmée : rien n'en est gardé. Les cahiers revus du cours servi sont gardés tels quels, sans enrichissement. Quand un bloc est coupé, ses lignes de cahier sont partagées entre les deux blocs.

**Diapos ajoutées (4)** — une notion par diapo :
- `lc_l0_infini` (après la diapo 3, `lc_l1_chemin`) : ce que veut dire « x tend vers +∞ » et « f(x) tend vers +∞ ». On montre une courbe qui longe la hauteur 2, puis x² qui monte sans fin, puis le côté −∞. Vue existante `infini.html?vue=horizontale`, moments `courbe_tracee` puis `droite_horizontale`, 4 lignes au centre. Compétence K1.
- `lc_z8_trigo` (avant `lc_l12_sinus`), rappel : le cercle trigonométrique, le radian, cos x et sin x lus sur le cercle, tan x = sin x / cos x, sin 0 = 0 et cos 0 = 1. **Carte simple** (`visual.kind: none` + `centre`, 4 lignes), K1. C'est le défaut 7.
- `lc_z6_canonique` (avant `lc_r9_valeur_absolue`), rappel : (a + b)² et la forme canonique sur x² + 6x + 5. Carte simple, 5 lignes au centre, K7. C'est le défaut 12.
- `lc_z7_puissances` (avant `lc_p1_exposant`), rappel : aᵐ × aⁿ = aᵐ⁺ⁿ et (aᵐ)ⁿ = aᵐⁿ, avec des exemples chiffrés. Carte simple, 4 lignes au centre, K9. C'est le défaut 13.

Les nouvelles diapos n'ont pas de cahier propre : la règle « ne pas enrichir le cahier » est respectée.

**Ordre de la partie 1** (règle 52, `ordre-des-notions`). Le nouvel ordre est : chemin → **infini** → **usuelles** → remplacer → 0/0 → formes → formes_b → a² − b² → facteur → levée → conjugué → plus lourd → valeur absolue → racine à l'infini → … → **trigo** → sinus.
- Les limites usuelles passent avant « je remplace » et avant les formes : x² → +∞ est vu avant d'être utilisé (défaut 3, fort).
- `lc_l4_formes_b` reste **après** les formes, et non avant « remplacer » comme le proposait l'audit. Sa voix oppose les formes déterminées aux quatre formes indéterminées, et elle porte une question qui ne doit pas tomber dans les 6 premières diapos.

**Blocs de la séance 1** (refaits pour suivre le nouvel ordre ; les lignes de cahier suivent leurs diapos) :

| Bloc | Diapos | Retrouver | Exercice |
|---|---|---|---|
| b1 | ouverture, carte, chemin, infini | nouveau : la notation x → +∞ | gardé (limite en 1) |
| b2 | usuelles, remplacer, 0/0 | l'ancien retrouver de b1 | nouveau : lim x³ en −∞ |
| b3 | formes, formes_b | les anciennes questions de b2 | — |
| b4 | a² − b², facteur, levée | gardé | gardé |
| b5 (nouveau) | conjugué, plus lourd | nouveau : le conjugué | nouveau : (√x − 2)/(x − 4) → 1/4 |

Le cahier de b2 est « 2. Limites usuelles », avec son tableau et la ligne « Méthode ». Le titre de b3 est renuméroté « 3. Les formes indéterminées ».

**Autres blocs** :
- `s2_b2` : le retrouver était le doublon de √(x²). Il est remplacé par 1/(x − 1) en 1⁺ et 1⁻. L'exercice « notation x → +∞ », déjà vu, est remplacé par un exercice sur une asymptote.
- `s3_b2` : le retrouver √(x²) en double est remplacé par la définition de f(I). L'exercice recopiait la question de la diapo 33 ; il est remplacé par f′ de x³ − 3x.
- `s4_b1` : nouveau retrouver, les deux conditions du TVI.
- `s2_b3`, `s5_b3`, `s6_b3` : ces blocs reçoivent les diapos de rappel `z8`, `z6` et `z7`.

## Défauts de l'audit (`ordre-des-notions/math_ch1_limites_continuite.md`)

| # | État | Ce qui est fait |
|---|---|---|
| 1 (fort) | corrigé | Fait en phase 1 : l'exercice sur +∞ est dans la réserve. En phase 2, la voix de la diapo 3 ne finit plus sur « ? », et la notation +∞ est enseignée (`l0_infini`) avant le retrouver de b1. |
| 2 | corrigé par l'ordre | L'infini et les limites usuelles passent avant « remplacer ». |
| 3 (fort) | corrigé | Les usuelles passent avant les formes. |
| 4 | en partie | k/∞ → 0 est dit après les usuelles. k/0 reste dans `formes_b`, mais il est dit « à voir de près plus tard, à droite et à gauche », et la voix de `l10_signe` le rappelle. Raison : le moment `k_zero` de la simulation est dessiné de toute façon. |
| 5 | corrigé | Le conjugué est défini avant le calcul : on change le signe du milieu ; exemple √5 − 2 → √5 + 2. Ajouté à l'écran et au centre. |
| 6 | corrigé | Le « poids » est défini (le terme qui domine à l'infini). Le calcul par le conjugué est fait et écrit ligne par ligne jusqu'à 1/2. |
| 7 | corrigé | Diapo `z8_trigo`. tan(x)/x et (1 − cos x)/x² sont ajoutés au centre de `l12_sinus` et dits. |
| 8 | corrigé | `z3_derivee` rappelle le calcul de la dérivée ((xⁿ)′, constante, somme), sur f(x) = x³ + x − 1. |
| 9 | corrigé | « Antécédent » est défini à `r1` (f(2) = 5 : 2 est l'antécédent de 5), écrit au centre. |
| 10 | **laissé** | L'écran « y = √(x − 1) » de la diapo 54 est écrit par la simulation `miroir.html` (vue `reflet`, ligne 224), pas par le JSON. À corriger dans la simulation. La voix ne le lit pas. |
| 11 | corrigé | `r7` dit les deux sens : verticale x = a ↔ horizontale y = a, et les axes x = 0 ↔ y = 0. Écrits au centre, avec la question. |
| 12 | corrigé | Diapo `z6_canonique`. La voix de `r9` dit « تفكر la forme canonique ». |
| 13 | corrigé | Diapo `z7_puissances` avant `p1`. La voix de `p1` dit que ces règles sont admises avec des exposants en fraction. |
| 14 | en partie | x = ∛(x³) est dit et écrit à `lr4`. La comparaison x^(2/3) / x reste dite par le « poids », sans règle générale de comparaison des puissances. |
| 15 (fort) | corrigé | x < y ⇔ ⁿ√x < ⁿ√y est enseigné à `n2` (centre, écran, voix) avant le retrouver du bloc. |

**Notions dites une seule fois** (liste de l'audit) :
- les limites tan et cos sont maintenant dites et écrites à `l12_sinus` ;
- f(x) = k ⇔ h(x) = 0 est redit et écrit à `t7` ;
- f(α) = 0 est utilisé à `t9` et dans le bilan `e2` ;
- la forme canonique a sa diapo `z6` ;
- les racines emboîtées sont écrites en deux lignes à `n3` ;
- les règles des puissances sont rappelées à `z7` et redites à `p3` (avec 1/xʳ = x⁻ʳ écrit).

Le bilan `e2_bilan` et la carte `e3` ne sont pas enrichis : c'est la règle du cahier.

## Erreurs trouvées

- **Réactions** : une trentaine disaient des valeurs mathématiques en arabe classique ou en darija : « زائد ما لا نهاية », « اثنان », « أربعة », « ثلاثة », « صفر », « un على جوج », et « سلايد ». Elles sont réécrites en français : « plus l'infini », « deux », « un demi »…
- **Nombre collé** : dans la voix de `c4`, « الجوج branches » devient « les deux branches ».
- **Bloc `s3_b2`** : son exercice était la copie de la question de la diapo 33. Il est remplacé.
- **Bloc `s6_b2`** : son retrouver demandait une inégalité jamais enseignée (défaut 15). Elle est maintenant enseignée à `n2`.
- **`lc_l1_chemin`** : il gardait un `apres_reponse` alors qu'il n'a plus de question depuis la phase 1. `verifier_parcours` le signalait comme ERREUR, déjà dans le cours servi. Il est retiré de la copie d'attente.
- Gardé : l'exercice de `s5_b1` (f(x) = x + 1 → f⁻¹). Il se comprend avec « défait », dit juste avant.

## Règle 55 (notions clés)

L'audit compte 53 notions clés. 48 sont redites autrement (« بطريقة أخرى », « بمعنى آخر », « يعني بالدارجة », « نعاود نقرا »), contre 15 avant.

Il en reste 5 sans redite : `r7`, `r9_b`, `p3`, `lr4`, `e1_probleme`. Ce sont des diapos d'application ou de problème : les redire coûterait des voix sans apport.

**Annonces** :
- Chaque annonce est une phrase différente.
- 14 diapos ont une annonce avec un mot-clé de l'audit : سمعني مزيان, تبع معايا, ركز معايا, تبعني, حل عينيك, وقف معايا, بغيتك تحفظ, هاد الجزء مهم, ركز مزيان, هنا المهم, القلب ديال الدرس, هادي مهمة, اللحظة المهمة, مهم بزاف.
- L'audit n'en compte que 8, parce qu'il ne lit que les 25 premiers mots. Dans `c4b`, `c5`, `l10`… l'annonce est placée juste avant la définition, au milieu de la voix.
- Une vingtaine d'autres annonces sont des phrases propres, non reconnues par l'audit, par exemple « هادي هي القاعدة اللي غادي تحتاجها ديما », « هاد الكتابة الجديدة خاصك تعرفها مزيان », « هاد الطريقة كتعاونك بزاف، خليها عندك ».

**Rappels plus loin** : l'infini (dans `l2` et `l8`), la valeur absolue (`z4` → `r9_b`), la forme canonique (`r9`), le conjugué (`l8`), k/0 (`l10`), les règles des puissances (`p3`).

Les diapos sans changement (`i2`, `t2`, `r5`, `r6_miroir`, `n6`, `n6_b`, `e1`…) restent sans annonce : aucune voix n'est dépensée pour elles.

## Règle 56 (débuts et réactions)

- **Diapos** : « دابا » ouvrait 14 % des voix, avec 7 paires de diapos de suite au même premier mot. Maintenant, le premier mot le plus fréquent est « قبل » (6 %), et aucune diapo ne suit une autre avec le même premier mot. « دابا » reste au milieu de quelques voix, jamais en premier mot.
- **Pointages** : 7 mots de pointage qui commençaient par « دابا » sont renommés, et les textes suivent.
- **Réactions** : les 35 qui commençaient par « شوف، الجواب الصحيح هو » sont réécrites. Elles disent ce qui était juste dans le choix ou nomment le piège, avec des débuts variés. Il ne reste aucun groupe de réactions au même début (avant : « شوف، الجواب الصحيح هو B، يعني » ×7, et « …moins l'infini، » ×4).

## Mesures (`scripts/audit/audit_pedagogie.py`)

| | Avant (servi) | Après phase 2 (attente) |
|---|---|---|
| Diapos | 79 | 83 |
| Questions dans les 6 premières | 1 (voix de `l1_chemin` sur « ? ») | 0 |
| Première question de bloc | après la diapo 4 | après la diapo 4 (`s1_b1`, après `l0_infini` : la notation est enseignée) |
| Formules dites non écrites | 48 | 59 (voir plus bas) |
| Passages ≥ 60 mots sans geste | 2 (`l4_formes` 73, `fermeture` 68) | 1 (`fermeture` 68, inchangée) |
| Notions clés / redites / annoncées (phrases ≠) | 48 / 15 / 0 (0) | 53 / 48 / 8 (8) mesurées, 14 avec mot-clé |
| Premier mot le plus fréquent | « دابا » 14 % | « قبل » 6 % |
| Diapos qui suivent avec le même premier mot | 7 | 0 |
| Débuts de voix répétés | — | « قبل ما » ×4 (rappels « قبل ما نكملو / نشوفو ») |
| Tournures recopiées ≥ 5 diapos | 4 | 6 (« f de x égale x carré », « la limite de f de x, quand x tend vers » : la lecture des formules) |
| Réactions au même début (≥ 4) | 2 groupes (7, 4) | 0 |

**Formules dites non écrites, 48 → 59.** Les voix réécrites disent plus de calculs. 18 nouvelles ancres ont été posées : 6 mots de pointage ou de centre déplacés, et 12 lignes au centre ajoutées (`j3`, `t7`, `r7` ×2, `z6`, `r9_b`, `n1`, `n3`, `n4`, `p3`…). Sur 31 nouveaux signalements, il en reste 19, qui sont presque tous des faux positifs :
- le mot « racine » nommé sans formule : « ولكن يلا كانت فيهم racine؟ », « racine de u », « la racine n-ième » ;
- des redites d'une formule déjà écrite une phrase avant (`l8`, `p1`, `z7`).

**Vérifications** :
- le JSON se charge ; la structure est la même ; les ids sont uniques ; l'ordre des blocs suit celui des diapos ; tous les `mot` (pointage, centre, observation) se trouvent dans la voix ;
- `verifier_parcours` : rien sur la copie d'attente (le cours servi a 1 ERREUR, voir plus haut) ;
- `verifier_figures_cahier` : 15 figures, 0 erreur ;
- les moments `courbe_tracee` et `droite_horizontale` existent dans `infini.html` ;
- `verifier_mots` et `nombres_fr` **non lancés** : `backend/kaggle_tts/texte_parle.py` n'est pas extrait dans le worktree partiel. Un balayage à la main ne trouve ni tachkil, ni nombre en darija ou en arabe classique pour une valeur mathématique. Il reste des « جوج / ثلاثة ديال » pour compter des choses (deux façons, trois fois).

## Pistes à générer

134 pistes, dans `docs/audit-pedagogie/voix_a_generer/math_ch1_limites_continuite.json` :
- 67 voix de diapos : 4 nouvelles et 63 au texte changé ;
- 67 réactions.

S'y ajoutent 9 énoncés de bloc, gardés dans `bloc_en_reserve` parce que la fin de bloc n'est pas encore jouée (`FIN_DE_BLOC_COMPLETE`) :
- retrouver : b1, b5, `s2_b2`, `s3_b2`, `s4_b1` ;
- exercice : b2, b5, `s2_b2`, `s3_b2`.

## Mots à écouter

- **Français** : « pi » et « deux pi », « le radian » (`z8_trigo`) ; « racine huitième », « racine sixième », « n m-ième » (`n3`, `n4`) ; « deux tiers », « trois demis » (`p3`) ; « quatre-vingt-un ».
- **Darija** : « الإعدادي » (`z7`), « مقطعة » (`c4`), « خفيفة » (`lr4`).
