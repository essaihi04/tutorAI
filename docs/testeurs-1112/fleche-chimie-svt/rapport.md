# Flèche du prof — chimie et SVT (élève testeur n° 1, 11-12/12/2026)

But : la baguette montre ce que la voix nomme, au même instant.
Cours : `phys_ch9` à `phys_ch13` (chimie), `svt_ch1` à `svt_ch4`.

## Méthode

- Serveur local `python -m http.server 8774 --directory frontend/public` (jamais moalim.online).
- Un seul Chromium sans tête (Playwright). Une horloge simulée (`horloge.js`) fait avancer la scène au rythme de la voix.
- L'instant de chaque pointage est calculé comme dans le lecteur (`CourseFocusStage.tsx`) : première occurrence du mot, règle de trois sur la durée du son (pas de repères audio), commandes envoyées 0,9 s plus tôt.
- À l'instant du pointage, on mesure : le repère existe-t-il (sinon **ABSENT**), l'encre de craie dans son cadre (0 = **VIDE**), et le moment que la scène doit atteindre (s'il est plus loin = **en retard**).
- Une image par pointage (`_d` = ordinateur, `_p` = téléphone 724×350 pour les diapos corrigées).
- Scripts et captures brutes : hors du dépôt, dossier de notes `eleve1_chimie_svt/`.

Attention à la lecture des images :
- Les scènes de chimie ont un fond transparent. Dans le cours, le tableau sombre passe derrière. Mes captures ont donc un **fond blanc** : la craie blanche s'y voit mal. Ce n'est pas un défaut du cours.
- Le cadre **magenta pointillé** est celui de mon audit (la cible déclarée). Le bandeau du bas donne l'instant, le mot dit et la cible.
- Les feuilles d'examen (`enonce*.html`, `shared/examen`) s'allument elles-mêmes (case, ligne). Mon audit ne sait pas les mesurer : elles sont exclues des comptes.

## Bilan par cours

« Fautifs avant » = ABSENT + VIDE + en retard d'au moins 3 s (chimie). En SVT, les repères ne portent pas « au moment … » : le retard n'est pas calculable, seuls ABSENT et VIDE comptent.

| Cours | Diapos | Pointages | ABSENT | VIDE | Retard ≥ 3 s | Diapos corrigées | Fautifs corrigés (sur ces diapos) | Restants connus |
|---|---|---|---|---|---|---|---|---|
| ch9 lentes/rapides | 52 | 179 | 3 | 16 | 24 | 8 | ABSENT 3→0, VIDE 6→4, retard≥1 s 7→5 | tl_x1 atome_zn 4 s trop tôt ; résultat des demi-équations écrit 3,5-5 s après « le résultat » |
| ch10 cinétique | 76 | 463 | 0 | 21 | 42 | 16 | VIDE 16→5, retard≥1 s 36→20 | ci_g4b tableau +3,9 s ; ci_g5b ; ci_p1 ; ouvertures en retard de 3-5 s pendant l'écriture |
| ch11 deux sens | 47 | 255 | 7 | 18 | 42 | 4 | ABSENT 7→0, VIDE 2→0, retard≥1 s 9→8 | retards à l'écriture |
| ch12 équilibre | 55 | 289 | 3 | 15 | 22 | 3 | VIDE 1→0, retard≥1 s 3→2 (ABSENT 2→3 : cadres de diluer.html posés 0,5-1,2 s après le mot, voir plus bas) | ee_k2b, ee_n3 (+5,5/6,5 s), ee_x2-x5 rappel |
| ch13 acides-bases | 61 | 370 | 1 | 37 | 60 | 8 | VIDE 9→4, retard≥1 s 10→6 | ab_x3-x6 (courbe et E pas encore tracés, voir plus bas) ; ab_c2 (+7 à 9,7 s), ab_w3 (+10,5 s), ab_i1, ab_d4 (+11,5 s), ab_w1b (pas d'objet tableau) |
| svt1 énergie | 52 | 329 | 0 | 1 | – | 0 | – | rien de grave vu |
| svt2 muscle | 68 | 180 | 7 | 4 | – | 9 | ABSENT 5→0, VIDE 0→1 | ms_u5 bande_sombre |
| svt3 info génétique | 72 | 237 | 15 | 6 | – | 6 | ABSENT 7→2, VIDE 3→1 | ig_l6 et ig_t1e (1 cadre chacun) ; ig_n1a (retard ~10 s), ig_n1b, ig_x3 |
| svt4 gène-protéine | 62 | 339 | 5 | 0 | – | 4 | ABSENT 2→0 | rg_p4b « شوف le tableau. » (tableau dessiné à la fin), rg_e8 barres_sain |

Détail avant/après des diapos corrigées : section « Avant / après ».

## Les 10 pires cas

1. ci_m1_mesures, ligne 8 : 9 s de retard (la ligne se lit avant d'être écrite).
2. ci_v1_pente, « la courbe » : courbe pas encore tracée.
3. td_bl_fiche, bloc pH : ABSENT (fiche bloquée sur le premier bloc, voir `bilan.html`).
4. td_b3b_eau, « exemples » : repère qui n'existe pas.
5. td_n4b_calcul, ligne 1 : vide.
6. ci_a3_lien, « l'égalité » : vide.
7. ci_v8_temperature, « vingt degrés » : montre le bécher, la voix parle de la courbe.
8. ab_x3_concentration, « le point E » : courbe et E pas tracés.
9. ms_x3_hypothese, lactique_100 : ABSENT, la scène avait tout joué seule avant la voix.
10. ig_t1e_exp4, « le principe » : caché par `conclusions=false`.

Images : dossier `images/` (avant = `*_avant.jpg`, après = `*_apres.jpg`).

## Corrections faites

### JSON (cours servi + copie `en_attente/`, mêmes changements)

`speech_text` n'a jamais été touché. Seuls `pointage` (mot, cible, ordre) et l'URL de la scène changent.

| Diapo | Mot | Avant | Après |
|---|---|---|---|
| tl_x3_couple | « la double flèche » (trop tôt) | double_fleche, encore vide (+8,9 s) | pointage retiré (la flèche est montrée avec le couple) |
| tl_x5_charges, tl_x6_eau, tl_x6b_diiode | « le résultat » | résultat vide 15 s (play_until verifier venait plus tard) | play_until verifier ajouté à « le résultat » : reste 3,5 à 5 s d'écriture |
| tl_r7_titrage | « كنديرو le titrage » | étiquette d'une scène en train de démarrer | `bechers.html?vue=lente&depart=palier` ; pointage retiré |
| ci_a3_lien | « l'égalité » | zone vide | `avancement.html?vue=lien&depart=tableau` |
| ci_a6_composition | « huit minutes » | chronomètre montré à « huit » d'avant | mot « la date: huit minutes » (servi ; absent de la copie) |
| ci_n6c_montrer, ci_n6d_vitesse | rappel | cible d'une autre vue | pointage retiré |
| ci_m1_mesures | lignes du tableau | jusqu'à 9 s de retard | mots recalés sur la lecture de chaque ligne + prélèvements raccourcis dans `suivi.html` |
| ci_v1_pente | « la courbe », « x كيطلع دغيا » | courbe pas tracée ; bécher au lieu de la pente | `&depart=courbe` ; becher → triangle |
| ci_v8_temperature | « vingt degrés », « theta » | béchers (la voix parle des courbes) | courbe_20, courbe_40 |
| ci_h4_comparer | idem | béchers | courbe_lente, courbe_rapide |
| ci_v3, ci_v5, ci_v6, ci_v7, ci_h3 | « la courbe » | courbe encore vide | `&depart=courbe` (ou courbe_reactif) |
| ci_r2_unites | « sigma zéro égale lambda » | terme encore vide | play_until terme_ho ajouté |
| td_d2_taux | « la ligne الثانية », « zéro virgule trente-deux » | bécher, loupe | afficheur, ligne_3 |
| td_b3b_eau | « exemples » | repère inexistant (ABSENT) | exemple_3, exemple_4 au mot qui les nomme |
| td_n4b_calcul | lignes du calcul | lignes vides (rappel pas écrit) | `&depart=rappel` |
| ee_f4_bilan | « le bilan » | bécher | titre |
| ee_k1_trois | « trois béchers », « le p H mètre » | lignes vides | play_until bechers → mesures, mesures → ligne_1 |
| ab_w2a_mesures | « السطر اللول » | tableau montré deux fois | doublon retiré |
| ab_r1b_eau_ph | couples de l'eau | vides | `eau.html?vue=rappel&depart=eau_deux_couples` |
| ab_e5b_pourquoi | droite | vide | `&depart=droite_2` |
| ab_x3 à ab_x6 (national 2018) | « le point E », barres… | courbe et E pas tracés | `&depart=rappel` |
| ms_e1, ms_e2, ms_r6b, ms_x1, ms_x3, ms_n1, ms_n2, ms_n3, ms_x4 | toutes | la scène partait seule et finissait avant la voix (repères ABSENT) | `depart=0` : la scène attend la voix |
| ig_m2_prophase | « deux asters » | asters montrés au premier « deux » | « بين deux asters » (servi ; copie : mot absent) |
| ig_t1e_exp4 | « le principe » | caché par `conclusions=false` | URL sans ce paramètre |
| ig_r3_g1, ig_r5_semi, ig_m4b_telophase | set_time | scène arrêtée avant le dessin nommé | 13,4→15,0 ; 24→26 ; 13,2→16,9 |
| ig_l6_definition | « l'amibe » | play_until qui ne dessinait pas l'amibe | set_time 6,8 |
| rg_g3b_mutation | « هاد les deux colonies » | colonies pas encore là | set_time 7 + play_until deja_presentes avant le pointage |
| rg_m1_comparer | « هنا les deux allèles » | allèles pas encore là | play_until identiques déplacé sur ce mot |
| rg_t2b_arbre_noel | « شوف le tableau. » | tableau ABSENT (dessiné 5 s plus tard) | pointage retiré ; les lignes sont montrées une à une ensuite |
| rg_c1b_nirenberg | « شوف le tableau. » | rangée vide, scène à l'arrêt | play_until poly_u avancé à ce mot |
| ms_n1_voies | « شوف la barre ديالو » | (après `depart=0`) barre du 100 m jamais jouée | play_until barre_100 ajouté |

### Scènes (mes fichiers)

- `chimie/transformations-lentes-rapides-tableau/courbe-reglable.html` : `playUntil` met à jour `S.moment` ; statut `paused` entre deux réglages. Avant, le statut `finished` faisait refuser tous les play_until suivants (cibles ABSENT dans tl_f4, tl_f7).
- `chimie/cinetique-tableau/accroche.html` : les repères étaient décalés deux fois (double transformation) → cadres à côté de la cible.
- `chimie/cinetique-tableau/suivi.html` : prélèvements de la vue `mesures` raccourcis, pour que chaque ligne s'écrive quand la voix la lit.
- Les 5 `bilan.html` (chimie ch9 à ch13) : chaque bloc de la fiche a maintenant son propre moment (1,01, 1,02…). Avant, tous valaient 1 : le kit refuse un play_until dont le moment est ≤ au temps courant, donc la fiche restait sur le premier bloc et les blocs suivants étaient ABSENT.

## Avant / après (diapos corrigées, ré-auditées)

58 diapos corrigées ré-auditées (ordinateur + téléphone 724×350), même méthode. Comptes sur ces diapos seulement.

| Cours | Diapos | ABSENT | VIDE | Retard ≥ 1 s |
|---|---|---|---|---|
| ch9 | 8 | 3 → 0 | 6 → 4 | 7 → 5 |
| ch10 | 16 | 0 → 0 | 16 → 5 | 36 → 20 |
| ch11 | 4 | 7 → 0 | 2 → 0 | 9 → 8 |
| ch12 | 3 | 2 → 3 | 1 → 0 | 3 → 2 |
| ch13 | 8 | 0 → 0 | 9 → 4 | 10 → 6 |
| svt2 | 9 | 5 → 0 | 0 → 1 | – |
| svt3 | 6 | 7 → 2 | 3 → 1 | – |
| svt4 | 3 | 2 → 0 | 0 → 0 | – |
| **Total** | **57** | **26 → 5** | **37 → 15** | **65 → 41** |

Images regardées (avant et après) : ci_m1, ci_v1, ci_a3, ci_v8, td_bl_fiche, td_b3b, td_n4b, ee_k1, ab_r1b, ab_x3, ms_x3, ig_t1e, rg_c1b, rg_t2b, tl_x5, tl_f4. Copies dans `images/`.

Ce que montrent les images après :
- ci_v1 : la courbe est tracée quand la voix dit « la courbe ». ci_a3 : « n(I₂) = x » écrit et entouré. td_n4b et ee_k1 : la ligne 1 est écrite quand elle est entourée.
- td_bl_fiche : le bloc « 2 - Le pH » s'ouvre au mot « le pH » (avant : fiche bloquée sur le bloc 1).
- td_b3b : le couple H₃O⁺/H₂O entouré au mot qui le nomme.
- ms_x3 : la barre « acide lactique après 100 m » (30,5) est entourée ; avant, la scène avait joué seule jusqu'au tableau final.
- ig_t1e : « le principe transformant » écrit et entouré.
- ci_m1 ligne 8 : beaucoup mieux (9 s → environ 1 s), mais à l'instant du mot, la ligne de 6 min s'écrit encore ; la ligne de 8 min vient juste après.
- **Pas réglé** — ab_x3 à ab_x6 (national 2018) : avec `depart=rappel`, la courbe et le point E ne sont toujours pas là au mot « شوف la courbe و le point E ». Le cadre est posé à un endroit vide, et ailleurs que le E dessiné plus tard. Il faut regarder `national.html` (`rappelCourbe`), pas fait.
- ee_f4 : 3 cadres ABSENT à l'instant exact du mot. `diluer.html` crée la ligne quand son étape finit, 0,5 à 1,2 s après. La boucle « guetter » du kit (3 s) les rattrape : pas de faux cadre.
- ms_n1_voies : `depart=0` avait cassé deux cadres (la barre du 100 m n'avait pas de play_until). Corrigé : play_until barre_100 à « شوف la barre ديالو ». Ré-audit : plus de défaut.

## Défaut A — « les petits nombres sont masqués par ce carré »

Mesuré sur le tableau sombre (fond `#0f1d18` injecté), `eau.html?vue=ke_mesures`.
- Exposant « 7 » de 10⁻⁷ : cible 6,4 × 13,5 px, lueur `.nombre-dit` 14,3 × 21,5 px (marge 4 px), fond jaune à 20 % + ombre intérieure. Contraste du chiffre (luminance p90-p10) : 109 sans lueur, 44 avec. Le chiffre ne se lit presque plus.
- « 1,0 » : 195 → 154 (lisible).
- Cause : le kit partagé (`tableau.css` l. 171 et `tableau.js` l. 622), pas mes scènes. Changement proposé plus bas.
- Anneau `.repere-anneau` : marges mesurées 0 à 0,4 px (case_i2, point_lu, produit_1) : le pointillé touche les lettres (`tableau.js` l. 513).
- Petites cibles pointées par mes JSON (h ≤ 22 ou l ≤ 24 px) : ch10 2, ch12 3 (ee_z2 zero_1..3, 17 × 27 px), ch13 1, svt1 2, svt2 11, svt3 6, svt4 5. Aucune corrigée dans mes fichiers : la cause est le kit.
- Les lueurs jaunes propres à mes scènes restent lisibles sur le tableau sombre : non modifiées.
- Images : `images/petits_nombres_planche.jpg` (planche) ; `images/petit_nombre_7_avec_lueur.jpg` et `images/petit_nombre_7_sans_lueur.jpg` (exposant 7, zoom ×2) ; `images/ee_z2_puissance_05_zero_2_petite_cible.jpg` (un zéro de 1 000, 17 × 27 px).
- Cas par cours : chaque nombre dit par la voix et écrit au tableau reçoit cette lueur (kit). Le risque est surtout pour les exposants et indices (10⁻⁷, pKa, puissances de 10) : ch11, ch12, ch13 surtout. Je ne les ai pas tous comptés un par un. Corrigés dans mes fichiers : 0. Restants : tous, en attente du changement du kit.

## Défaut B — « il allume une zone encore vide »

- Cause commune (kit, `tableau.js` l. 480) : quand rien n'est encore tracé dans le cadre, le kit garde la boîte déclarée et l'entoure quand même.
- Cas comptés (VIDE ou ABSENT à l'instant du cadre), avant : ch9 19, ch10 21, ch11 25, ch12 18, ch13 38, svt1 1, svt2 11, svt3 21, svt4 5.
- Retard du dessin sur la voix ≥ 3 s (chimie) : ch9 24, ch10 42, ch11 42, ch12 22, ch13 60.
- Corrigés dans mes fichiers : les diapos de la table « Corrections faites » (ordre des commandes, `depart=`, mots recalés).
- Restants : surtout des écritures longues (3 à 5 s) ; le changement du kit (attendre l'encre) les règle tous.

## Changements à faire dans le kit partagé (session mère)

Je n'ai pas modifié ces fichiers. Un seul changement sert tous les cours.

1. `frontend/public/media/simulations/shared/tableau/tableau.css`, ligne 171 (`.nombre-dit`) : la lueur ne doit plus recouvrir le chiffre.
   - Remplacer `border: 2px solid #fde047; background: rgba(250, 204, 21, .2); box-shadow: 0 0 16px 3px rgba(250, 204, 21, .7), inset 0 0 8px rgba(250, 204, 21, .25);`
   - par `border: 0; background: transparent; outline: 2px solid #fde047; outline-offset: 3px; box-shadow: 0 0 10px 2px rgba(250, 204, 21, .45);`
2. `tableau.js`, ligne 622 (`direNombre`) : `const mg = 4` → `const mg = Math.max(5, Math.round(mieux.height * .35))`. Un exposant de 13 px a alors un cadre à 5 px du chiffre, plus collé dessus.
3. `tableau.js`, ligne 513 (`marges`) : `m[k] = Math.max(0, m[k])` → `m[k] = Math.max(3, m[k])`. Aujourd'hui la marge tombe souvent à 0 (mesuré : 0 à 0,4 px sur case_i2, point_lu, produit_1). Le pointillé de `.repere-anneau` est alors posé sur le bord des lettres.
4. `tableau.js`, ligne 480 (`serrer`) : `if (r < 0) return rect;` → `if (r < 0) return null;` (rien n'est encore tracé dans le cadre). `surligner` (l. 524) rend alors `false` et la boucle « guetter » réessaie au lieu d'entourer une zone vide.
   - Ligne 471 : même chose quand `cr.complet === false` et que le cadre n'a encore aucune encre.
   - Ligne 779 : porter l'attente de `3000` à `6000` ms. Les écritures longues (résultat d'une demi-équation, ligne de tableau) prennent 3 à 5 s.
5. Pour info (pas un bug du kit) : `sansRetourArriere` (l. 752-766) refuse un play_until si le statut est `finished` ou si `t >= moments[cible]`. Une scène doit donc donner des moments croissants et ne jamais rester en `finished` entre deux réglages. C'est ce qui bloquait `courbe-reglable.html` et les `bilan.html`.

## Ce qui n'est pas vérifié ou pas fini

- ab_x3 à ab_x6 : la courbe et E ne sont toujours pas dessinés au premier mot (voir plus haut).
- Restants connus, non corrigés : ch9 tl_x1 ; ch10 ci_g4b, ci_g5b, ci_p1, ci_z1 ; ch12 ee_k2b, ee_n3, ee_x2-x5 ; ch13 ab_c2, ab_w3, ab_i1, ab_d4, ab_w1b ; svt2 ms_u5 ; svt3 ig_n1a, ig_n1b, ig_x3 ; svt4 rg_p4b (« شوف le tableau. » alors que le tableau est dessiné à la fin), rg_e8.
- Les écritures longues (résultat d'une demi-équation, lignes de calcul) restent en retard de 1 à 5 s. Le changement 4 du kit les règle tous.
- Les retards en SVT ne sont pas calculables (pas de « au moment »). En SVT, je n'ai compté que les cadres ABSENT et VIDE.
- Deux diapos n'ont pas pu être auditées : le_x1d_reactions, ig_x1e_associer (erreur de mon script).
- Pas de son ni de vraie voix. Instants calculés par règle de trois, comme le lecteur quand le son n'a pas de repères.
- ig_m2_prophase et ci_a6 : changement fait sur le cours servi seulement. Dans la copie `en_attente`, le mot n'est pas dans le texte.
- Changement du kit pour les petits nombres : proposé, pas testé dans un navigateur.
- Rien testé sur moalim.online.
