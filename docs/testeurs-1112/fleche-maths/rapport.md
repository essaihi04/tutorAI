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

**e) L'anneau du repère ne suit pas la mise en page.**

- Quand la scène se met en pause, la bulle « Arrêt sur image » s'écrit à gauche. Le dessin se décale alors vers la droite, de 30 à 65 px.
- L'anneau `.repere-anneau`, déjà posé, ne bouge pas (`tableau.js`, `surligner`, l. 531-534). Exemple : `images/vide_apres_ln_v2_003.1s_1366.jpg`.
- Changement proposé : comme pour les anneaux `allume` (l. 571-575), remettre l'anneau à sa place toutes les 250 ms. Garder `el.dataset.repere = id` et la marge `m`. Dans `replacerAllumes`, recalculer `serrer(id, rectRepere(id))`.

**f) Le dessin s'efface parfois une image quand la bulle « Arrêt sur image » apparaît.**

- Observé deux fois en temps réel (df_dt5_sens avant, 1366) et souvent en horloge simulée.
- Ma piste : le canevas change de taille, ce qui l'efface, et le dessin n'est refait qu'à l'image suivante. C'est une piste, pas une cause vérifiée.

## 5. Défaut signalé n° 1 : « les petits nombres sont masqués par ce carré »

**Mesure.**

- Pages des 6 cours, scène finie, fond du tableau du cours (#0f1d18), taille téléphone 724 × 350.
- Pour chaque nombre que la voix dit dans une diapo, j'ai appelé `dit {nombre}` comme le lecteur, puis comparé l'écran sans et avec le halo :
  - taille de la cible ;
  - contraste encre/fond (rapport WCAG) ;
  - part de l'encre recouverte.
- Même mesure pour chaque repère pointé, avec l'anneau `highlight`.

| Cours | nombres dits mesurés | dont petits (≤ 16 px de haut) | petits devenus peu lisibles (contraste < 3 avec le halo) | anneaux de repère qui gênent la lecture |
|---|---|---|---|---|
| ch1 | 200 | 63 | 43 | 5 / 20 |
| ch2 | 197 | 97 | 51 | 13 / 94 |
| ch3 | 307 | 93 | 66 | 9 / 51 |
| ch4 | 152 | 20 | 12 | 5 / 176 |
| ch5 | 244 | 89 | 48 | 5 / 135 |
| ch6 | 206 | 50 | 27 | 4 / 157 |
| **total** | 1306 | **412** | **247** | 41 / 633 |

- Sur un petit nombre, le contraste médian tombe de **4,7 à 2,8**. Sur les autres nombres, il tombe de 5,8 à 3,4.
- Les anneaux de repère gênent peu : contraste médian de 4,8 à 4,3. Les 41 cas sont presque tous des anneaux de 20 px autour d'un point (`point_p`, `centre_o`, `intersection`…).

**La cause est dans le kit partagé, pas dans les cours.** Je ne l'ai pas modifié. Il y a trois raisons.

1. `tableau.css` l. 171 : `.nombre-dit` a un fond jaune (`rgba(250,204,21,.2)`), une lueur intérieure (`inset 0 0 8px`) et une grosse lueur extérieure (`0 0 16px 3px … .7`).
   - Sur un chiffre de 10 à 15 px, la lueur intérieure remplit tout le cadre. Le chiffre, cyan, blanc ou jaune, se noie dans le jaune.
   - La lueur extérieure déborde sur les signes voisins.
2. `tableau.js` l. 622-624 : le cadre est la boîte typographique du nombre plus 4 px.
   - Pour un indice comme le « 1 » de uₙ₊₁, cela donne 5 × 15 px. Le bord de 2 px passe à 2 px du trait du chiffre et coupe le « + » voisin.
   - La boîte descend aussi sous la ligne de base (`haut … + taille·1,05`, l. 325-333) : le cadre n'est pas centré sur le chiffre.
3. Le halo ne suit pas le recentrage (voir 4 a). Il finit sur le signe d'à côté.

**Changement proposé, à faire une seule fois par la session mère.**

- `tableau.css`, remplacer la ligne 171 par :

  ```css
  .nombre-dit { position: absolute; z-index: 50; pointer-events: none; box-sizing: border-box; border-radius: 9px; border: 2px solid #fde047; background: transparent; box-shadow: 0 0 8px 1px rgba(250, 204, 21, .45); animation: nombreDit 3.2s ease-out both; }
  .nombre-dit.souligne { border: none; border-bottom: 3px solid #fde047; border-radius: 2px; box-shadow: 0 5px 6px -4px rgba(250, 204, 21, .7); }
  ```

- `tableau.js`, dans `direNombre` :
  - l. 617 : garder la craie du nombre. Écrire `mieux = { ...n, vu, cr }`.
  - l. 622-624 : serrer le halo sur l'encre réellement tracée. C'est le même calcul que `serrer` (l. 469-486), mais pour `mieux.cr` et la boîte du nombre, sans le test `cr.complet`.
  - Sous 18 px de haut, poser un **trait jaune sous le nombre** : classe `souligne`, `left = g.x − 3`, `top = g.y − 1`, `width = g.w + 6`, `height = g.h + 5`.
  - Sinon, un cadre de marge 5 px, d'au moins 16 × 16 px, centré sur l'encre.

Images (sans halo / halo actuel / halo proposé, injecté seulement dans la page de test) :

- `images/halo_su_e1_indice_724.jpg` et `halo_su_e1_indice_1366.jpg` : le « 1 » de uₙ₊₁ ;
- `images/halo_df_z3_coef_724.jpg` : le « 3 » de 3x².

Avec le halo actuel, le « 3 » cyan devient pâle et le cadre coupe le « = » et le « x ». Avec la proposition, le chiffre reste net.

**Corrigés dans mes fichiers : 0.** La cause n'est ni dans les cours ni dans les scènes de maths. **Restants : tous**, jusqu'au changement du kit.

## 6. Défaut signalé n° 2 : « il encadre une zone encore vide »

**Cause.**

- Dans les scènes de maths, chaque repère est déclaré à chaque image, avec sa boîte complète, même avant que la craie l'écrive : `maths-tableau.js` l. 344, `c.repere(...)` juste après `c.texte(...)`, même quand rien n'est encore tracé.
- `highlight` trouve donc toujours le repère (`tableau.js` l. 774). Il l'entoure tout de suite, autour d'une boîte vide ou à moitié écrite.
- `guetter` (l. 777-781) n'attend que si le repère n'est pas déclaré du tout.
- Dans les cours, c'est surtout le même mot qui porte `play_until X` et le doigt sur `X`. La commande part 0,9 s avant le mot, mais la craie met 1 à 10 s à écrire `X`.

**Mesure.**

- Pour chaque repère pointé, j'ai relevé dans le navigateur le temps de scène où sa boîte commence à recevoir de la craie, et celui où elle est pleine à 90 %. Cela fait 246 pages et 633 repères.
- J'ai comparé ces temps à la scène à l'instant du doigt, avec le modèle du temps.
- « Zone vide » : rien d'écrit quand l'anneau apparaît. « À moitié écrite » : un objet court (écrit en 3 s ou moins) n'est pas fini, ou un objet long n'est pas commencé depuis 0,5 s.

| Cours | repères mesurés | zone vide : avant → après | à moitié écrite : avant → après |
|---|---|---|---|
| ch1 | 19 | 0 → 0 | 2 → 1 |
| ch2 | 101 | 12 → 6 | 8 → 2 |
| ch3 | 49 | 4 → 3 | 3 → 0 |
| ch4 | 168 | 10 → 3 | 26 → 2 |
| ch5 | 135 | 8 → 4 | 36 → 0 |
| ch6 | 165 | 25 → 9 | 32 → 2 |
| **total** | 637 | **59 → 25** | **107 → 7** |

« Avant » désigne l'état après la correction du § 2. Dans le cours d'origine, il y avait 54 zones vides et 89 à moitié écrites : la scène qui courait devant cachait une partie du défaut.

**Correction (134 pointages, cours servis et copies `en_attente/`).** La règle : l'élément s'écrit d'abord, il s'allume ensuite, au mot qui le nomme.

- Le `play_until` qui écrit la chose part un peu plus tôt, à la fin de la phrase d'avant, juste le temps qu'il faut à la craie, sans dépasser le pointage précédent. Dans 2 cas, c'est un `play_until` vers le moment de cette chose qui est ajouté.
  - Exemple, df_dt5_sens : `play_until droite_moins_infini` part sur « والسهم طالع. » au lieu de « الحالة الثانية: ». Le 2ᵉ cas est dessiné quand la voix dit « الحالة الثانية ».
- Si ce n'est pas possible, le doigt se pose quelques mots plus loin, **dans la même phrase**, 6 mots au plus.
  - Exemple, nc_a3 : le doigt sur `axes` passe de « هادا هو le plan: » à « l'axe réel ».
- Chaque changement est gardé seulement si le modèle montre que la craie a écrit au moment du doigt.
- 3 changements ne s'appliquent pas à la copie `en_attente/`, car sa parole est différente : pr_l3, pr_c6 et nc_a1.

**Restants (25 zones vides).** Le pointage d'avant est trop près, ou le dessin arrive bien après dans la scène. Pour ceux-là, il faut réordonner la parole ou la scène. La liste :

- ch2 : df_dt4_infini, df_bi5_direction, df_tr1_tableau_lu, df_tr3_points, df_rec2_pente, df_rec3_formule ;
- ch3 : su_x1_pourquoi, su_l1_converge, su_l4b_glisse_q ;
- ch4 : pr_c3, pr_x1_b, pr_x3_b ;
- ch5 : ln_c4, ln_e3_b, ln_e3_c, ln_e4_d ;
- ch6 : nc_j1, nc_m1, nc_m5, nc_g1, nc_g2, nc_g4_b, nc_r2, nc_r5, nc_i4.

Le changement du kit proposé ci-dessous les règle tous d'un coup.

**Correction de fond proposée (kit, pour toutes les matières).**

- `tableau.js` l. 524, dans `surligner`, juste après `const rect = serrer(...)`, ajouter :
  ```js
  if (REPERES[id] && REPERES[id].craie && !encreDans(id, boite(rect))) return false;   // rien d'écrit : on attend la craie
  ```
- Passer l'attente de `guetter` (l. 779) de 3000 à 6000 ms. L'anneau se pose alors dès que la craie arrive dans la boîte, jamais sur du vide.

**Images (temps réel, 1366 × 613) :**

- `vide_avant_df_dt5_sens_019.8s_1366.jpg` : anneau sur le cadre du 2ᵉ cas encore vide. Le reste du dessin a aussi disparu sur cette image, voir 4 f. Version 724 : `vide_avant_df_dt5_sens_019.8s_724.jpg`, l'anneau décalé de 4 e.
- `vide_apres_df_dt5_sens_019.8s_1366.jpg` : le 2ᵉ cas est dessiné quand l'anneau apparaît.
- `vide_avant_ln_v2_000.6s_1366.jpg` : anneau autour d'une ligne à moitié écrite. `vide_apres_ln_v2_003.1s_1366.jpg` : la ligne est entière. L'anneau est décalé à cause de la bulle (4 e).
- `vide_avant_pr_c6_b_026.3s_1366.jpg` : la règle s'écrit encore sous l'anneau. `vide_apres_pr_c6_b_026.3s_1366.jpg` : la règle est finie et encadrée.

## 7. Ce qui n'a pas été vérifié

- Les chiffres viennent d'un modèle du temps : chargement de la scène 1 s avant la voix, règle de trois quand la piste n'a pas de repères. Il a été recoupé en temps réel sur 6 diapos, mais l'instant réel dépend du chargement de l'iframe. Les pointages posés au tout premier mot de la diapo sont les plus incertains.
- Les copies `en_attente/` n'ont pas de piste audio : on ne peut pas les chronométrer. Elles ont reçu les mêmes changements.
- Je n'ai écouté aucune voix. Je n'ai rien testé sur le vrai site.
- La mesure des petits nombres a été faite à 724 × 350 seulement, scène finie.

## 7. Kit commun corrigé (12 décembre 2026)

Fichiers : `frontend/public/media/simulations/shared/tableau/tableau.css` et `tableau.js`. Vaut pour toutes les scènes, toutes les matières.

- **Petit nombre masqué par le carré** : le halo n'a plus de fond. Il se serre sur l'encre du nombre. Sous 18 px de haut (indice, exposant, graduation), c'est un trait dessous, plus de cadre. Images : `kit_petit_nombre_724.png`, `kit_petit_nombre_1366.png` (le « 1 » de uₙ₊₁ et le « 2 »).
- **Zone encore vide entourée** : un repère dessiné à la craie n'est entouré que lorsque la craie a écrit dans sa boîte. Le kit guette l'écriture pendant 12 s (3 s avant), et un nouveau pointage arrête le guet de l'ancien. Une boîte restée vide n'est jamais entourée. Image : `kit_anneau_apres_ecriture.png`.

Vérifié dans un navigateur sur `suites-tableau/calculs.html?vue=e1_q1` (724×350 et 1366×613) et `cinetique-tableau/vitesse.html?vue=pente` : anneau absent tant que la boîte est vide, présent dès la première lettre ; absent sur une scène en pause dont la phrase n'est pas écrite ; immédiat sur un repère déjà dessiné.

Non vérifié : les 23 cours n'ont pas été remesurés avec ce kit ; le lecteur de cours réel (doigt du tuteur) n'a pas été regardé.
