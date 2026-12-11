# La flèche du prof dans les cours de maths (élève testeur n° 1, 11/12/2026)

La plainte de l'utilisateur : « il parle d'une chose et met le point sur une autre ».

Les 6 cours de maths servis ont été rejoués avec leurs vrais pointages :

- `math_ch1_limites_continuite` ;
- `math_ch2_derivation_etude_fonctions` ;
- `math_ch3_suites_numeriques` ;
- `math_ch4_primitives` ;
- `math_ch5_fonctions_ln` ;
- `math_ch6_nombres_complexes`.

Le rejeu suit les règles du lecteur (`CourseFocusStage.tsx`) et du kit (`shared/tableau/tableau.js`) :

- l'instant de chaque mot ;
- une commande envoyée 0,9 s plus tôt ;
- l'iframe gardée quand l'adresse ne change pas ;
- les refus de `sansRetourArriere`.

Sur les images, le bandeau du haut donne :

- l'instant de la voix ;
- la phrase dite ;
- le geste du tuteur ;
- l'état de la scène.

Un cadre magenta entoure ce que le kit allume : halo du nombre dit ou anneau du repère. Ce cadre est ajouté pour l'image seulement.

## 1. La cause : la scène court devant la voix

Une scène de maths s'écrit **toute seule dès son chargement**, à 1,5 fois le temps réel (`maths-tableau.js`, `page()`). La diapo envoyait en plus `demarrer: "start"`.

Voici ce qui se passe. Le premier `play_until` de la diapo arrive quelques secondes plus tard. La craie a déjà dépassé ce moment. Le kit refuse alors la commande, car il ne revient jamais en arrière (`sansRetourArriere`). Tous les `play_until` suivants sont refusés de la même façon. La scène écrit donc toute la diapo d'un coup, loin devant la voix.

Trois conséquences pour l'élève :

- **la voix parle de la ligne 2, mais toute la démonstration est déjà au tableau**, résultat compris ;
- **le nombre dit s'allume sur la dernière ligne écrite.** Le kit choisit la dernière occurrence écrite du nombre, donc souvent une autre ligne que celle dont parle la voix. C'est exactement « il parle d'une chose et met le point sur une autre » ;
- le résultat gardé pour après la réponse de l'élève est parfois déjà affiché quand la question est posée (lc_l1 : la limite).

| Cours | diapos avec scène | `play_until` refusés (avance > 1,5 s) | dans … diapos |
|---|---|---|---|
| ch1 limites | 76 | 93 | 31 |
| ch2 dérivation | 83 | 67 | 22 |
| ch3 suites | 99 | 96 | 34 |
| ch4 primitives | 68 | 45 | 12 |
| ch5 ln | 81 | 49 | 18 |
| ch6 complexes | 76 | 10 | 3 |
| **total** | 483 | **≈ 360** | **120** |

Ces chiffres viennent d'un modèle du temps, écrit en Python : il suit le temps de la voix et celui de la scène, diapo par diapo. Le modèle a été recoupé dans le navigateur (images ci-dessous). Il a aussi été recoupé en temps réel sur `approche.html` et `calculs.html?vue=r3`.

## 2. La correction (dans les cours, sans toucher aux scènes)

Les deux changements portent sur chaque diapo fautive. Ils sont faits dans le cours servi **et** dans sa copie `en_attente/`.

1. `demarrer` passe de `start` (ou rien) à **`pause`** : la scène attend la voix au lieu de courir seule.
2. Si le premier `play_until` arrive trop tard, un `play_until` est **ajouté au tout début de la parole**, sur les premiers mots de la diapo. Il vise le dernier moment avant celui du premier pointage. La scène écrit alors son ouverture (titre, figure) pendant que la voix commence, puis s'arrête et suit les pointages suivants.

`speech_text` n'a pas changé. Aucun repère n'a été déplacé par cette correction.

| Cours | diapos corrigées | `play_until` ajoutés | refusés après |
|---|---|---|---|
| ch1 | 31 | 29 | 0 |
| ch2 | 18 | 17 | 9 (dont 3 avec une avance de plus de 1,5 s) |
| ch3 | 31 | 26 | 5 |
| ch4 | 11 | 8 | 0 |
| ch5 | 18 | 18 | 0 |
| ch6 | 2 | 2 | 2 |

Les refus qui restent viennent d'un ordre de la voix différent de l'ordre de la scène. La voix parle d'un moment qui vient après celui que la scène vient d'écrire, puis revient en arrière. Ces diapos sont : df_va2_sommet, df_co2, df_bi6_arbre_b, su_c2, su_c7, su_f2 (iframe gardée) et nc_m3_b. Pour les corriger, il faut réordonner la scène ou la parole. Rien n'a été changé sur ces diapos.

Quatre pointages de repère visaient une autre chose que celle dite par la voix. Ils sont corrigés à la main :

- lc_l1_chemin : le doigt sur « trou » partait sur « هي خط مستقيم » (la droite). Il part maintenant sur « وفيه واحد البلاصة خاوية » ;
- su_a5_terme_arith et su_a7_terme_geo : « n moins p, fois r » et « q puissance n moins p » pointaient `compte`. Ils pointent maintenant `sauts`, le nombre de sauts dont parle la voix ;
- df_va1_monte : « شوف النقطة P » pointait `point_p` avant que la courbe monte. Il part maintenant sur « فاللول، la courbe طالعة: ».

**La copie `en_attente/`.** Sa parole diffère du cours servi sur 21 diapos. Le `play_until` ajouté en tête y reprend les premiers mots de SA parole. Ces copies n'ont pas de piste audio : on ne peut pas les chronométrer. La correction y est la même que dans le cours servi.

## 3. Avant / après (1366 × 613, et 724 × 350 pour trois cas)

| Diapo | voix à | avant | après |
|---|---|---|---|
| df_z3_deriver_polynome | 20,6 s | la voix dit le 1er terme ; la scène est finie : f′(x) = 6x − 5 et le graphique sont déjà là. Halo sur un « 3 » d'une autre ligne. | la scène est sur le 1er terme |
| df_dv2_produit_quotient | 26,1 s | la voix énonce la formule ; l'exemple et la vérification sont déjà écrits | seule la formule est au tableau |
| lc_o1_carte | 19,4 s | la voix pose la 4e question ; les six réponses et les chiffres du national sont déjà écrits | on en est à la 4e question |
| su_f1_escalier | 24,7 s | la voix dit « on va à droite » ; l'escalier est déjà tracé jusqu'au point fixe | l'escalier commence |
| pr_z3_ecrire | 27,7 s | la voix vérifie ; la scène a écrit la dérivée de 1/x et √x avant d'en parler | la vérification arrive avec la voix |
| lc_r4_deux_lignes | 18,2 s | la voix dit « strictement monotone » ; la conclusion J = [−2 ; +∞[ et l'avertissement sont déjà là | la ligne « monotone » s'écrit |
| su_o1_questions | 27,1 s | la voix pose la 3e question ; les 5 questions sont déjà écrites | trois questions |
| df_sy4_rediger | 17,9 s | la voix commence la somme ; la conclusion « donc Ω est centre » est déjà encadrée | la somme s'écrit |
| su_e1_complet | 17,1 s | la voix dit « l'initialisation » ; l'hérédité est finie, le halo de « 2 » est sur la dernière ligne | l'initialisation s'écrit |
| pr_l0_robinets | 16,0 s | la voix additionne les débits ; « 2 × 2 = 4 L/min » et « k·f → k·F » sont déjà là | la somme s'écrit |
| lc_l1_chemin | 16,0 s et 44,4 s | à 16 s, « lim f(x) = 2 », gardé pour après la réponse, est déjà affiché | la limite n'apparaît qu'après la réponse |
| su_r3_heredite_affine | 20,8 s | la voix dit « × 1/16 » ; l'hérédité entière est écrite | image en temps réel : la scène est à « × 1/16 » |

Les images sont dans `images/` (`avant_<diapo>_<instant>_<largeur>.jpg` et `apres_…`).

Note : en horloge simulée, une scène en pause donne parfois une image vide. Cela touche lc_t6, nc_r5, pr_d0 et su_r3 après correction. La scène, elle, est au bon moment. su_r3 a donc été refait en temps réel (`…_temps_reel.jpg`). Les trois autres ne sont pas montrés.

## 4. Défauts vus hors de mes fichiers (pas modifiés)

**a) Le halo du nombre dit ne suit pas le recentrage de la scène.**

- Pendant l'écriture, `maths-tableau.js` recentre le dessin (ligne 165 : `scene.ox` recalculé à chaque image). Par exemple, sur `rappels.html?vue=derivee`, `ox` passe de 49 à 69 puis à 10 px.
- Le halo `.nombre-dit` est un `div` posé une fois pour 3,2 s (`tableau.js`, `direNombre`, l. 622-626). Il reste donc à l'ancienne place, sur « = » ou sur la lettre voisine.
- C'est visible sur df_z3 après et sur su_e1 après : le halo de « deux » est sur « ≤ u ».
- Changement proposé : faire suivre le halo comme les anneaux `allume`. Garder `mieux.cle` et la craie dans le div. Dans le `setInterval(replacerAllumes, 250)`, recalculer sa place depuis `cr._nombres` (même `cle`, sinon même valeur et même ligne).
- Autre solution : ne pas recentrer pendant l'écriture. Calculer la boîte une fois sur la construction complète, ce que fait déjà `scene.mesurant`.

**b) L'élève met la voix en pause puis la relance : la scène repart jusqu'au bout.**

- `CourseFocusStage.tsx` envoie `pause`, puis `resume`.
- `resume` relance la scène sans limite (`jusqua` a été vidé par `pause()`).
- Proposition : au `resume`, garder le dernier `play_until` reçu.

**c) Une commande prévue à t = 0 se perd si l'iframe n'est pas encore chargée.**

- La voix part en autoPlay. `demarrer` n'est envoyé qu'au chargement de l'iframe, plus 700 ms.

**d) Dans les scènes de maths, `start` réécrit tout depuis 0, en roue libre.**

- Le commentaire du kit parle de « l'ouverture seulement ».
- Avec la correction ci-dessus, les cours de maths n'envoient plus `start`.
- Une autre scène qui en enverrait un retomberait dans le même défaut.
