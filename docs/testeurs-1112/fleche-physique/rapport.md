# La flèche du prof dans les cours de physique (élève testeur n° 1, 11-12/12/2026)

> État final du 12/12 (arrêt demandé) : cours 1 à 7 rejoués ; cours 1 à 6 corrigés ; cours 7 : 3 diapos corrigées et rejouées « après ». Cours 8 (RLC) pas rejoué. Les corrections des cours 1 à 6 n'ont pas été rejouées « après ».

La plainte : « il parle d'une chose et met le point sur une autre ».

## Méthode

Chaque diapo à scène est rejouée dans Chromium (une page, horloge virtuelle). Le rejeu suit les règles du lecteur (`CourseFocusStage.tsx`) et du kit (`shared/tableau/tableau.js`) :

- instant de chaque mot (repères de la piste, sinon règle de trois) ;
- commande envoyée 0,25 s (repères) ou 0,9 s plus tôt ;
- `demarrer` envoyé au début de la voix ;
- refus de `sansRetourArriere` : le kit ne revient jamais en arrière ;
- iframe gardée si l'adresse ne change pas.

Pour chaque pointage on note :

- la cible existe-t-elle au mot ? à +0,8 s ? à +3 s ?
- y a-t-il déjà de la craie dans la boîte de la cible (zone vide) ?

Une image est prise au mot. Le cadre magenta montre ce que le kit allume (ajouté pour l'image seulement).

## Constat avant corrections

| Cours | diapos | repères pointés | commandes | repère absent au mot | absent même à 3 s |
|---|---|---|---|---|---|
| ch1 ondes | 47 | 125 | 175 | 13 | 3 |
| ch2 ondes périodiques | 62 | 134 | 165 | 31 | 17 |
| ch3 ondes lumineuses | 66 | 96 | 208 | 2 | 1 |
| ch4 radioactivité | 85 | 34 | 276 | 2 | 1 |
| ch5 énergie nucléaire | 55 | 29 | 203 | 3 | 1 |
| ch6 dipôle RC | 87 | 99 | 279 | 3 | 3 |
| ch7 dipôle RL | 44 | 129 | 124 | 2 | 2 |
| ch8 RLC | pas rejoué | | | | |

## La cause principale : la scène court devant la voix

Beaucoup de scènes se lancent seules au chargement, ou reçoivent `demarrer: "start"`. Elles finissent avant la voix. Ensuite le kit refuse les `play_until` (il ne revient pas en arrière). Pour l'élève :

- la voix annonce une chose, l'écran montre déjà la fin (résultat compris) ;
- ou l'inverse : la voix nomme un objet que la scène n'a pas encore dessiné, et l'anneau entoure un vide.

Cas mesurés : ch6, 89 `play_until` refusés, 22 diapos avec 3 s d'avance ou plus. ch7 : 47 `play_until` refusés, 13 diapos avec 3 s d'avance ou plus (jusqu'à 17,8 s sur rl_l5_droite).

## Défauts trouvés et corrigés (cours servi ET copie `en_attente/`)

### ch1 ondes (7 diapos)
- **wx_o1_bouee** (grave) : la scène démarrait seule et finissait avant « طاحت واحد النقطة ». → plus de démarrage seul dans le cours (`ballon.html`) ; repère `vue_dessus`.
- wx_i1_corde : élongation montrée = 0. → `set_time 0,92`.
- wx_i3_types, wx_i3b_longitudinale : corde / ressort pas encore dessinés. → `play_until` avancés.
- wx_r1b_elongation, wx_l1_aspect : la voix parle des courbes / du front, l'anneau est sur les axes. → repères `courbes`, `front_droite`, `front_gauche` ajoutés (`ondes-tableau/corde.html`).
- wx_n3 : « la point O » → toute la cuve. → `origine`.

### ch2 ondes périodiques (14 diapos)
- **op_l1_photo, op_l5_intervalles, op_c1_avance, op_c4_photo_datee, op_d2_invariants, op_s1_frequence** (graves) : règle, front ou photo arrivent 9 à 13 s après la voix, ou la scène a déjà tout fini. → `set_time` / `play_until` placés au bon mot ; repère `vue_photo`.
- op_p1, op_p2 : « شحال بيناتهم » → règle inexistante. → repère `distance_mp`.
- op_p4, op_s2, op_m1, op_l4, op_x3, op_r4 : cibles absentes ou commandes sans effet. → corrigés (repère `cuve` dans `stroboscope.html`).

### ch3 ondes lumineuses (4 diapos)
- **ol_l8_ordre_grandeur** (grave) : « six cent cinquante… rouge » pendant que le curseur est sur l'UV. → `play_until rouge_800` + `set_time 10,5`.
- ol_c1 : le mot « a ديال la » était trouvé dans une autre phrase : la flèche sautait sur la fente pendant qu'il parle du laser. → mot précisé.
- ol_p3, ol_d3 : fronts pas encore là ; taches secondaires sans repère (ajouté dans `diffraction.html`).

### ch4 radioactivité (4 diapos)
- **ra_s4_fleches, ra_s4b_alpha** (graves, zone vide) : l'anneau entoure les flèches α, β encore non tracées (8 s de retard). → départ `zone_alpha`, `set_time 11,6`, puis `play_until fin` ; repères des flèches déclarés seulement une fois tracées (`segre.html`).
- ra_l6_lambda : λ·t écrit 1,4 s après le mot. → `play_until` avancé.
- ra_l7b_037 (zone vide) : τ pas encore tracé. → `set_time 20,82`.

### ch5 énergie nucléaire (8 diapos)
- **en_r2_fission** (grave) : le mot « كيتقسم لجوج » n'existe pas dans la parole : la commande partait à 0 s, le noyau était déjà coupé. → mot « كيتقسم ل deux noyaux ».
- **en_l4_par_nucleon** (grave, zone vide) : colonne vide pendant « شوف la colonne… vingt-huit virgule trente ». → `set_time 13,0`.
- en_d2_balance, en_d4_carbone, en_e4_polonium, en_a2_zones (zones vides) : → ordre et instants corrigés ; repères déclarés à leur moment (`balance.html`, `aston.html`).
- en_p2 (repère jamais là → `dix`), en_n2 (conclusion 1-2 s en retard → avancée).

### ch6 dipôle RC (20 diapos + 3 par la scène)
- **rc_m5_observer, rc_t2_influence, rc_t3_C** (graves) : « نضربو R ف deux » : la nouvelle courbe n'était jamais tracée (scène « finished », relance refusée par le kit). → `set_parameters {R_kohm}` / `{C_uF}`.
- **rc_a1_parallele, rc_a2_serie** (graves) : `associations.html` disait « finished » après chaque étape : tensions et formule jamais écrites. → « finished » seulement à la dernière étape.
- **rc_m4_regimes** (grave) : « la courbe وصلات ل E » sur un écran rejoué de zéro. → `set_time 14,31`.
- rc_m2_acquisition, rc_e2b_uR, rc_s6_tableau (zones vides) → `set_time` au bon moment, cible changée.
- rc_l8_calcul (zone vide) : dans `energie.html?vue=calcul`, les lignes à fraction sortaient du panneau (double recalage). → corrigé dans `zones.js`.
- 13 diapos `figures.html` (rc_c4, c6, e1, e2, e3, e4, s1, s2, s4, t1, l4, l5, d1) : la figure s'écrivait 1,6 × plus vite que la voix et finissait 5 à 14 s avant. → `demarrer: "pause"`.

### ch7 dipôle RL (3 diapos, rejouées après : 0 refus, toutes les cibles présentes)
- **rl_b2_lampes** (grave) : pendant « la lampe de la résistance s'allume vite… celle de la bobine en retard », les deux lampes brillaient déjà et la conclusion était écrite. → `demarrer: "pause"`. Images `avant_/apres_rl_b2_lampes_lampe_R_1366.jpg`.
- **rl_b6_triangle** (grave) : scène finie, « L = 0,02 H » écrit pendant « i كتطلع بسرعة ثابتة ». → `demarrer: "pause"`. Images `avant_/apres_rl_b6_triangle_pente_1366.jpg`.
- **rl_m5_observer** (grave) : « دابا نضربو L » : la courbe L doublée jamais tracée (même cause que rc_m5). → `set_parameters {L_H: 0.24}`, puis `{L_H: 0.12, R_ohm: 110}`. Images `avant_/apres_rl_m5_observer_courbe_1_1366.jpg`. Limite : pour R doublée, la courbe en pointillés est celle de L doublée (même palier 100 mA que la référence), pas la référence.

## Ce qui reste

- ch6 : rc_rp1, rp3, rp4, rp5, rp7, rc_c2, rc_c5, rc_s6_banc (`rappels.html`, `intensite.html`, `circuit-rc.html`) : 4 à 9 s d'avance, non corrigés. rc_d2_continuite : graphes vides 1 à 3 s.
- ch4 ra_l7b_037 : la voix décrit la lecture par 0,37·N₀, la scène trace la tangente.
- ch5 en_d2 : `vue_masses` pointée quand la colonne est encore vide (léger).
- ch7 non corrigés (scène en avance, à traiter de la même façon, puis à rejouer) : rl_rp1, rl_rp2 (7 s), rl_s1_forme, rl_s4c_condition (15 s), rl_s6_pourcent, rl_l5_droite (17,8 s), rl_l6_ub, rl_t1_rupture, rl_t3_diode, rl_l8_double, rl_n1_banc. Zones vides : rl_e0b_remplacer et rl_e2_remplacer (flèches u_R, u_b jamais dessinées dans les 3 s), rl_t2_descente axe_t (0,8 s), rl_l7_energie barre, rl_np10_copie. rl_l8_double : repère `fois` absent.
- ch8 : non rejoué.
- ch1 léger : wx_n5 « la sonde » → corps ; wx_m1b écran vide 1-2 s.

## Défaut 1 : petits nombres masqués par le carré

Cause trouvée dans le kit partagé (non modifié, à faire par la session mère) :

- `frontend/public/media/simulations/shared/tableau/tableau.css`, ligne 171, `.nombre-dit` : fond jaune `rgba(250, 204, 21, .2)` + lueur intérieure `inset 0 0 8px` + lueur extérieure `0 0 16px 3px … .7`, posés sur une craie souvent jaune. Sur un nombre de 12 à 16 px, la marge n'est que de 4 px : le fond et la lueur couvrent les chiffres.
  Changement proposé : `background: transparent;` et `box-shadow: 0 0 10px 1px rgba(250, 204, 21, .45);` (plus d'`inset`).
- `tableau.js`, ligne 622, `direNombre` : `const mg = 4` → `const mg = Math.max(6, mieux.height * .35)` : le cadre passe autour du nombre, pas dessus.
- `tableau.js`, ligne 513, `marges` : `m[k] = Math.max(0, m[k])` → `Math.max(3, m[k])` : l'anneau d'un repère serré ne touche plus le texte.

Mesure avant/après sur pages réelles : **pas encore faite** (outil prêt, navigateur occupé par le rejeu).

## Défaut 2 : zone allumée encore vide

| Cours | cas trouvés | corrigés | restants |
|---|---|---|---|
| ch1-ch3 | mesure de l'encre non faite (cibles absentes ci-dessus) | — | — |
| ch4 | 3 (ra_s4_fleches, ra_s4b_alpha, ra_l7b_037) | 3 | 0 |
| ch5 | 6 (en_l4, en_d2, en_d4, en_e4, en_a2, + vue_masses) | 5 | 1 léger |
| ch6 | 7 (rc_m4, rc_m2, rc_e2b, rc_s6, rc_l8, rc_m5/t2/t3 courbes) | 7 | rc_d2 léger |
| ch7 | 10 sur 129 repères (rl_e0b ×2, rl_e2 ×2, rl_t2, rl_l7, rl_np10, rl_b4, rl_m5 courbe_1, …) | 1 (rl_m5) | 9 |
| ch8 | non vérifié | | |

## Pas vérifié

- Rejeu « après » des corrections : pas fait. Les corrections sont faites d'après le rejeu « avant » et les moments des scènes.
- Téléphone (724 × 350) : pas fait.
- ch8 pas du tout.
- Mesure du défaut 1.
- `verifier_parcours.py` passe sans erreur sur les 16 fichiers ch1 à ch8.

## Fichiers modifiés

- `backend/data/courses/phys_ch1…ch7*.json` et leurs copies `en_attente/`.
- Scènes : `ondes-tableau/ballon.html`, `ondes-tableau/corde.html`, `ondes-periodiques-tableau/corde.html`, `ondes-periodiques-tableau/stroboscope.html`, `ondes-lumineuses-tableau/diffraction.html`, `radioactivite-tableau/segre.html`, `energie-nucleaire-tableau/aston.html`, `energie-nucleaire-tableau/balance.html`, `dipole-rc-tableau/associations.html`, `dipole-rc-tableau/zones.js`.
