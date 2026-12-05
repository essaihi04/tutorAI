# Banque des visuels du tuteur — rapport (04–05/12/2026)

Chaque cours a son index `backend/data/banque/<deck_id>.json` : chaque visuel y est relié aux compétences du cours et à sa méthode (croquis, animation, simulation, scène). En mode libre, `banque.candidats` fait passer devant les visuels de la compétence du tour, en propose au moins deux méthodes, met en tête la méthode qui marche avec l'élève dans la matière (essais récents plus lourds) et recule celle qui a déjà échoué sur cette compétence.

« Avant » = visuels qui existaient déjà dans la banque et collent à une compétence (reliés) ; « versés » = scènes des diapositives du cours ajoutées à la banque ; « créés » = nouveaux croquis, animations et simulations. Dernière colonne : compétences qui ont au moins deux méthodes.

| Cours | Clés | Difficiles | Avant (reliés) | Versés | Créés | Total | ≥ 2 méthodes |
|---|---|---|---|---|---|---|---|
| math_ch1_limites_continuite | K1, K2, K4, K5, K7, K8 | K1, K2, K4, K5, K7, K9 | 7 | 31 | 11 | 49 | 8/9 |
| math_ch2_derivation_etude_fonctions | K1, K2, K3, K4, K5, K6, K7, K9, K10 | K1, K2, K4, K5, K6, K9, K10 | 2 | 30 | 11 | 43 | 9/10 |
| math_ch3_suites_numeriques | K1, K2, K3, K4, K5, K6, K7 | K2, K4, K5, K6, K7, K8 | 1 | 32 | 12 | 45 | 8/8 |
| math_ch4_primitives | K1, K3, K4, K5, K6 | K3, K5, K6, K7, K8 | 2 | 32 | 14 | 48 | 8/8 |
| math_ch5_fonctions_ln | K1, K2, K3, K4, K5, K6, K8 | K2, K3, K4, K5, K7, K8 | 2 | 34 | 11 | 47 | 9/9 |
| math_ch6_nombres_complexes | K2, K3, K5, K6, K7, K8 | K4, K6, K7, K8 | 0 | 33 | 11 | 44 | 8/8 |
| phys_ch1_waves_exemple | C1, C2, C3, C4, C6, C7, C8, C9 | C3, C4, C5, C6, C7, C8 | 11 | 21 | 11 | 43 | 9/9 |
| phys_ch2_ondes_periodiques | C2, C3, C4, C5, C6, C7, C8, C9 | C3, C5, C6, C9 | 3 | 32 | 10 | 45 | 9/9 |
| phys_ch3_ondes_lumineuses | C1, C2, C3, C4, C5, C6, C7, C8 | C1, C3, C4, C5, C7 | 0 | 29 | 12 | 41 | 8/8 |
| phys_ch4_radioactivite | C3, C4, C6, C7, C8, C9 | C2, C4, C5, C7, C8, C9 | 0 | 31 | 11 | 42 | 9/9 |
| phys_ch5_energie_nucleaire | C1, C2, C3, C4, C5, C6, C7 | C1, C3, C4, C6, C7, C8 | 0 | 32 | 9 | 41 | 9/9 |
| phys_ch6_dipole_RC | C1, C4, C5, C6, C7, C8 | C1, C3, C4, C5, C7 | 0 | 32 | 10 | 42 | 8/8 |
| phys_ch7_dipole_RL | C1, C3, C4, C5, C6, C7, C8 | C1, C2, C4, C5, C7 | 0 | 32 | 7 | 39 | 8/8 |
| phys_ch8_circuit_RLC | C1, C2, C3, C4, C5, C6, C7 | C1, C3, C4, C7 | 0 | 23 | 10 | 33 | 8/8 |
| phys_ch9_transformations_lentes_rapides | C1, C2, C3, C5, C6, C7 | C2, C3, C6, C7 | 9 | 28 | 11 | 48 | 7/7 |
| phys_ch10_cinetique | C1, C2, C3, C4, C5, C6, C7 | C3, C5, C7, C8 | 6 | 30 | 10 | 46 | 8/8 |
| phys_ch11_transformations_deux_sens | C1, C2, C3, C4, C5, C6, C7 | C2, C3, C4, C5, C6 | 0 | 32 | 10 | 42 | 7/7 |
| phys_ch12_etat_equilibre | C1, C2, C3, C4, C5, C6, C7 | C1, C2, C3, C5, C6 | 0 | 32 | 12 | 44 | 7/7 |
| phys_ch13_acides_bases | C1, C2, C3, C6, C7, C8 | C2, C4, C5, C6, C8 | 0 | 38 | 14 | 52 | 8/9 |
| svt_ch1_reactions_responsables_liberation_energie | C1, C2, C3, C4, C5, C6, C7, C8, C9 | C2, C5, C6, C8, C9 | 18 | 29 | 7 | 54 | 10/10 |
| svt_ch2_role_muscle_strie_squelettique | C1, C2, C3, C4, C5, C6, C7, C8, C9 | C2, C5, C6, C8, C9 | 13 | 29 | 8 | 50 | 9/9 |
| svt_ch3_notion_information_genetique | C2, C3, C4, C6, C7, C8 | C2, C3, C4, C5, C6, C7 | 0 | 30 | 9 | 39 | 8/8 |
| svt_ch4_relation_gene_proteine | C1, C2, C4, C5, C6, C7, C8 | C3, C4, C5, C7, C8 | 1 | 31 | 11 | 43 | 8/8 |
| **Total** | | | 75 | 703 | 242 | 1020 | |

## La méthode de l'élève (par matière, récente)

`suivi_acquis.methodes_par_matiere` calcule, dans UNE matière (maths, physique-chimie, SVT), la réussite de
chaque méthode sur les réponses jugées ; le poids d'un essai est divisé par deux chaque fois que cinq essais plus
récents de la même matière viennent après lui (`DEMI_VIE_ESSAIS`). `methodes_ratees_sur` donne les méthodes dont
le dernier essai sur la compétence a échoué. `fiche_libre.bloc_prompt` dit au tuteur la méthode à essayer d'abord
(« ce qui marche le mieux avec lui en maths, ces derniers temps ») ou, si elle a déjà échoué sur cette
compétence, une autre approche ; `banque.candidats` met cette méthode en tête et recule celles qui ont échoué.
Le visuel montré est compté avec sa méthode (croquis, animation, simulation, scène). Tests :
`backend/app/tests/test_methode_par_matiere.py`.

## Ce qui reste, pour tous les cours

- **Kit craie partagé** : ✅ corrigé le 5 décembre 2026 — les 13 `exposants.js` (maths/commun, physique, chimie)
  envoient une chaîne qui contient `⟦num|dén⟧` au kit, qui écrit la fraction puis chaque étage avec ses exposants ;
  un exposant est mesuré petit (plus de trou devant une fraction). Les contournements locaux de math ch2 et ch5 sont
  retirés. Reste : l'indice après un prime (« f'_d ») ; `K.titre` écrit les titres en cyan alors que la charte les
  veut jaunes ; le prime « ′ » ne s'affiche pas à la craie (écrire « ’ ») ; `Etats` lit « t (s) » comme un état solide.
- **Lexique commun** : ✅ versés le 5 décembre 2026 dans `shared/lexique/` (fiches dans `docs/lexique-visuel/`) :
  plan complexe, nom de vecteur, angle orienté, codage (`Lexique.maths`) ; positon et particule α (`Lexique`) ;
  haut-parleur, falaise, vibreur (`Lexique.physique.ondes`) ; salle, laser, faisceau, fente, écran, éventail, figure
  de diffraction (`Lexique.physique.lumiere`) ; burette (`Lexique.chimie`). Les pages de la banque appellent le
  lexique. Restent dessinés seulement en SVG dans les croquis (le lexique peint sur canvas) : le rayonnement γ
  (phys ch4) et le prisme (phys ch3). Les pages des cours qui gardent leur copie locale sont à brancher.
- **Pas de barre « / » au tableau** : les divisions écrites à la craie dans la banque sont des fractions `⟦num|dén⟧`
  (`node tools/banque/barres-de-calcul.mjs <urls>` relève celles qui restent ; les unités « mol/L », « m/s » sont
  permises). Les pages de calcul des six cours de maths en gardent (≈ 226 lignes dans les `calculs-vues.js` écrits
  par le build des cours, dont les sources ne sont pas dans ce dépôt).
- **Anciens schémas à refaire ou retirer** (écartés de l'index : hors programme, courbes à la main ou texte trop
  petit) : `phys_rlc`, `phys_dipole_rc`, `chem_radioactivite`, `chem_acides_bases`, `math_suites`, `math_exp_ln`,
  `svt_transcription_traduction`, `svt_adn_structure` (couleurs des bases contraires au lexique), `svt_mitose`,
  `svt_croquis_myogrammes`, `svt_chaine_respiratoire`, `svt_cycle_krebs`, `svt_croquis_chaine_respiratoire` ;
  `math_croquis_asymptotes` et `math_croquis_tvi` (courbes de Bézier) restent reliés mais seraient à redessiner.
- **Dépendances** : beaucoup de pages de la banque chargent les scripts du dossier `*-tableau` de leur cours
  (`commun.js`, `exposants.js`…) : déplacer ou renommer ce dossier les casserait.
- **Vérification visuelle** : la machine était saturée pendant le travail ; certaines scènes versées ont été
  ouvertes par échantillon seulement, et quelques retouches finales n'ont pas été recapturées (signalé dans la
  fiche de chaque cours). Les manques par compétence sont listés dans chaque fiche ci-dessous.


## Banque des visuels — math_ch1_limites_continuite (Limites et continuité)

Index : `backend/data/banque/math_ch1_limites_continuite.json` (matière `maths`), vérifié par
`python tools/banque/verifier_index.py math_ch1_limites_continuite` → OK.
Croquis : `frontend/src/components/session/schemas/cours/math_ch1_limites_continuite.ts`.
Pages créées : `frontend/public/media/simulations/banque/math_ch1_limites_continuite/`.

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Calculer une limite, lever une F.I., interpréter géométriquement | oui | oui | exigé dans 20 sujets sur 20 (LC1) ; « 0/0 = 0 », confusion x = a / y = L |
| K2 | Continuité en un point, à droite et à gauche | oui | oui | fonction à deux expressions et paramètre m au national ; oubli du calcul séparé à gauche / à droite, de la comparaison à f(a) |
| K3 | Continuité sur un intervalle | non | non | justification courte (polynôme, quotient, √u avec u ≥ 0) |
| K4 | Image d'un intervalle | oui | oui | J = f(I) à chaque réciproque ; ordre inversé, borne ouverte (limite), [f(a) ; f(b)] sur une fonction non monotone |
| K5 | TVI, solution unique, localisation | oui | oui | tombe chaque année ; rédaction incomplète, localisation de α |
| K7 | Fonction réciproque : existence, J, sens, expression | oui | oui | dans presque tous les problèmes ; expression (y ∈ I, racine positive), f⁻¹ confondue avec 1/f |
| K8 | Courbe de la fonction réciproque | oui | non | question de fin de problème ; symétrie par rapport à y = x |
| K9 | Racines n-ièmes, puissances rationnelles | non | oui | ⁿ√(a + b) = ⁿ√a + ⁿ√b, xⁿ = a avec n pair, √(x²) = x |
| K10 | Limites et continuité avec ⁿ√u | non | non | application directe de K1 et K3 |

(Le cadre LC7, dichotomie, a été retiré du cours : aucun visuel n'en parle ; la localisation de α se fait par un seul
calcul f(0,5) < 0, comme au national.)

### Avant : ce que la banque avait déjà (relié, `origine: existant`)

Aucun preset ni modèle 3D de maths. Croquis au crayon de `schemas_math_sketches.ts` qui collent :
`schema:math_croquis_formes_indeterminees`, `schema:math_croquis_strategie_fi`, `schema:math_croquis_boite_factorisation`,
`schema:math_croquis_trou_limite` (K1, K2), `schema:math_croquis_asymptotes` (K1), `schema:math_croquis_tvi` (K5),
`schema:math_croquis_carte_methodes` (K1, K5). Rien pour K3, K4, K7, K8, K9, K10.
Remarque : les courbes de `math_croquis_asymptotes` et `math_croquis_tvi` sont des courbes de Bézier dessinées à la
main (pas calculées) ; elles restent correctes qualitativement, mais les nouveaux croquis les remplacent pour un dessin
exact.

### Après

#### Versés depuis les diapositives du cours (31, `scene:math_ch1_limites_continuite/<slug>`, URL du cours avec `?vue=`)

- K1 : `trou` (animation), `deux-cotes` (animation), `infini-horizontale` (animation), `racine-infini` (animation),
  `facteur-x-moins-a` (scène), `conjuguee` (scène), `terme-lourd` (simulation).
- K2 : `soudee-coupee` (scène), `limite-egale-image` (simulation), `parametre-m` (simulation), `redaction-continuite` (scène).
- K3 : `usuelles` (animation), `racine-u` (animation), `racine-n-u` (aussi K10).
- K4 : `hauteurs-croissante` (simulation), `decroissante` (animation), `borne-ouverte` (animation), `I-et-J` (aussi K7).
- K5 : `sans-continuite`, `unique` (animations), `droite-k` (simulation), `rediger-tvi` (scène).
- K7 : `un-seul-antecedent`, `I-et-J` (animations), `expression` (scène).
- K8 : `miroir` (simulation), `asymptotes-reciproque` (animation), `national-courbe` (scène).
- K9 : `racine-reciproque` (simulation), `equation-xn` (animation), `simplifier` (scène).
- K10 : `racine-n-u` (animation), `lourd-racine` (scène).

#### Créés (11)

| id | compétence | méthode | ce qu'il fait autrement |
|---|---|---|---|
| `anim:math_ch1_limites_continuite/deux-asymptotes` (`asymptotes.html?vue=deux_asymptotes`) | K1 | animation | f(x) = (2x + 1)/(x − 1) : les deux limites d'une même courbe, valeurs 10, 100, 1000 puis 1,1, 1,01, 1,001 allumées une à une, chaque limite traduite en droite ; branche verticale calculée, coupée au bord |
| `schema:math_ch1_lim_interpretation` | K1 | croquis | x = a, y = L et le piège « limite infinie à l'infini : pas d'asymptote horizontale » côte à côte |
| `anim:math_ch1_limites_continuite/continuite-deux-cotes` (`continuite.html?vue=continue` et `?vue=saut`) | K2 | animation | un point par côté, chacun avec sa formule ; ①, ②, f(1) comparés ; vue « saut » conclue en rose |
| `schema:math_ch1_continuite_trois_cas` | K2 | croquis | soudée / saut / point à part sur une page |
| `sim:math_ch1_limites_continuite/image-segment` (`image.html?vue=segment`) | K4 | simulation | l'élève glisse a et b sur une parabole : croissante, décroissante, ou piège (minimum atteint dedans) |
| `schema:math_ch1_image_intervalle` | K4, K7 | croquis | les quatre cas de f(I) avec leur formule (ordre inversé, borne infinie → limite, non monotone) |
| `anim:math_ch1_limites_continuite/tvi-redaction` (`tvi.html?vue=redaction`) | K5 | animation | f(x) = 2x³ + x − 1 : chaque ligne de la rédaction allume ce qu'elle utilise sur la figure, puis f(0,5) < 0 → 0,5 < α < 1 |
| `schema:math_ch1_tvi_pieges` | K5 | croquis | contre-exemples : sans continuité (aucune solution), sans monotonie (trois solutions) |
| `schema:math_ch1_reciproque_methode` | K7 | croquis | la démarche en 4 étapes sur x² − 2x sur [1 ; +∞[, avec les courbes et les pièges (f⁻¹ ≠ 1/f, racine positive) |
| `anim:math_ch1_limites_continuite/construire-reciproque` (`reciproque.html?vue=construire`) | K8 | animation | A, B reflétés un par un, C sur y = x reste en place, puis C_f⁻¹ calculée passe par les reflets (même exemple que le croquis K7) |
| `schema:math_ch1_racine_n_regles` | K9 | croquis | x³ et ∛x symétriques, règles en blanc/vert, pièges en rose |

Toutes les courbes sont calculées (`K.courbePart` dans les pages, fonction `chemin` qui échantillonne f dans le
fichier TypeScript). Pages vérifiées avec `?lecture=auto` à 1280 × 640 et 1024 × 560 (aucune erreur JS).

Méthodes par compétence clé/difficile : K1 croquis + animation + scène + simulation ; K2 croquis + animation + scène +
simulation ; K4 croquis + animation + simulation ; K5 croquis + animation + scène + simulation ; K7 croquis + animation +
scène ; K8 animation + scène + simulation ; K9 croquis + animation + scène + simulation.

### Ce qui manque encore

- K8 : pas de croquis fixe de la construction de C_f⁻¹ (asymptotes qui s'échangent : horizontale ↔ verticale) ; la
  scène versée `asymptotes-reciproque` le montre, mais un croquis de révision serait utile.
- K3 et K10 : seulement des scènes du cours (une méthode), pas de croquis « tableau des fonctions continues usuelles et
  opérations ».
- K1 : la limite de référence sin(x)/x (diapositives `lc_l12_*`) n'a pas de visuel dans la banque (la scène du cours
  `rappels.html?vue=sinus` n'a pas été versée, faute d'avoir pu la vérifier sous charge) ; pas de visuel dédié aux
  limites usuelles xⁿ, 1/xⁿ, √x (diapositive `lc_l4c_usuelles` sans visuel).
- Le lecteur ne montre pas les croquis existants `math_croquis_asymptotes` / `math_croquis_tvi` avec des courbes
  calculées : à redessiner un jour, ou à retirer au profit des nouveaux.
- Après fusion : lancer `python tools/generate_schema_catalog.py` pour que les 6 nouveaux croquis entrent dans
  `schema_catalog.py`.

## Banque des visuels — math_ch2_derivation_etude_fonctions (Dérivation et étude des fonctions)

Index : `backend/data/banque/math_ch2_derivation_etude_fonctions.json` (`python tools/banque/verifier_index.py math_ch2_derivation_etude_fonctions` → OK).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Dérivabilité en un point, à droite et à gauche | oui | oui | presque chaque année au national ; il faut lever la forme 0/0 du taux et séparer droite et gauche |
| K2 | Tangente, demi-tangente : équation et interprétation | oui | oui | l'équation est facile, mais l'interprétation (point anguleux, sens de la demi-tangente verticale) est un piège classique |
| K3 | Calculer une dérivée | oui | non | toute étude commence par f'(x) ; c'est mécanique (erreurs : quotient, u' oublié) |
| K4 | Tableau de variations, extremum, signe | oui | oui | à chaque problème ; difficile avec une fonction auxiliaire |
| K5 | Concavité, point d'inflexion | oui | oui | piège : f'' = 0 sans changement de signe |
| K6 | Branches infinies | oui | oui | confusion entre asymptote oblique et branche parabolique ; asymptote verticale mal dessinée |
| K7 | Position relative courbe / droite | oui | non | souvent avec l'asymptote oblique ; un signe à étudier |
| K8 | Axe ou centre de symétrie | non | non | moins fréquent au national |
| K9 | Construire et lire une courbe | oui | oui | beaucoup de points ; il faut tout rassembler, puis lire le nombre de solutions |
| K10 | Dérivée de la réciproque, sa courbe | oui | oui | presque chaque année ; trouver x₀ et la condition f'(x₀) ≠ 0 |

### Avant : ce que la banque avait déjà

- `schema:math_derivation` (K3, K4) : la fiche générale des dérivées (elle contient aussi eˣ et ln, vus plus tard).
- `schema:math_croquis_asymptotes` (K6) : les asymptotes verticale et horizontale (croquis du cours Limites).
- Aucun preset ni modèle 3D de maths.

### Après

#### Versées depuis les diapositives (30 scènes, `scene:math_ch2_derivation_etude_fonctions/<slug>`, pages `maths/derivation-tableau/`)
- K1 : `secante-tangente`, `calcul-nombre-derive`, `point-anguleux`, `demi-tangente-verticale`, `morceaux-national`.
- K2 : `equation-tangente`, `sens-demi-tangente` (et les scènes de K1).
- K3 : `produit-rectangle`, `tableau-derivees`, `produit-quotient`.
- K4 : `signe-variations`, `minimum-inegalite`, `fonction-auxiliaire`, `etude-complete`.
- K5 : `tangente-roule`, `x4-sans-inflexion`.
- K6 : `branche-verticale`, `branche-oblique`, `branche-parabolique-oy`, `branche-direction`, `arbre-branches`.
- K7 : `position-relative`, `branche-oblique`.
- K8 : `axe-symetrie`, `centre-symetrie`.
- K9 : `trace-etapes`, `lire-solutions`, `etude-complete`.
- K10 : `miroir-reflet`, `miroir-pentes`, `miroir-verticale`, `reciproque-national`.

#### Créées (11)
Pages au tableau (`frontend/public/media/simulations/banque/math_ch2_derivation_etude_fonctions/`, elles se dessinent seules avec `?lecture=auto`) :
- `anim:…/taux-derivable`, `anim:…/taux-anguleux`, `anim:…/taux-verticale` (`taux-accroissement.html?vue=derivable|anguleux|verticale`, K1, K2) : une approche numérique. Le tableau des valeurs du taux pour h = 1 ; 0,5 ; 0,1 ; 0,01 s'allume valeur par valeur, à droite et à gauche, pendant que la sécante pivote. On lit ensuite la limite et ce qu'elle veut dire sur la courbe.
- `anim:…/asymptote-verticale` (`asymptote-verticale.html`, K6, K9) : f(x) = (x + 1)/(x − 1). On part du signe du dénominateur, puis les valeurs de f s'allument une à une. La branche calculée part vers −∞ et vers +∞ le long de x = 1 et elle est coupée au bord du repère. Un piège en rose rappelle qu'il n'y a jamais de pic.
- `anim:…/pentes-inflexion` (`pentes-inflexion.html`, K5) : neuf tangentes sont posées sur x³ − 3x. Leurs pentes, comptées en les allumant, baissent puis remontent. On en déduit que f'' change de signe et qu'il y a un point d'inflexion en O.

Croquis SVG (`frontend/src/components/session/schemas/cours/math_ch2_derivation_etude_fonctions.ts`, toutes les courbes sont calculées) :
- `schema:math_ch2_croquis_interpretations` (K1, K2) : les quatre réponses possibles du taux.
- `schema:math_ch2_croquis_sens_demi_tangente` (K2) : les quatre cas de demi-tangente verticale, avec le piège.
- `schema:math_ch2_croquis_branches_infinies` (K6) : les six branches infinies, chacune avec sa limite et sa phrase.
- `schema:math_ch2_croquis_signe_derivee_variations` (K4) : f et f' superposées, puis le tableau.
- `schema:math_ch2_croquis_position_relative` (K7) : l'écart colorié et le tableau de signe.
- `schema:math_ch2_croquis_formulaire_derivees` (K3) : le formulaire du chapitre, avec ses pièges.

Chaque compétence clé ou difficile a au moins deux méthodes (croquis, animation, simulation).

### Ce qui manque encore
- K10 : il n'y a pas de croquis fixe (reflet et pente 1/f'(x₀) sur une seule figure).
- K9 : il n'y a pas de croquis fixe « l'ordre du tracé » ; seules les scènes du cours existent.
- K8 : il n'y a aucune création (la compétence n'est pas clé).
- K3 : il n'y a aucune simulation manipulable (dériver une composée pas à pas).
- Le catalogue des schémas est à régénérer (`tools/generate_schema_catalog.py`, fait par le coordinateur).

### À signaler (fichiers partagés)
`ajouts.js` (local) complète le kit sur deux points :
1. L'indice après le prime (« f'_d(1) ») : c'est une copie de ce que fait déjà `derivation-tableau/demi-tangentes.html`. Ce serait à mettre en commun dans `tableau.js`.
2. Une fraction dont un étage porte un exposant « ⁻ » ou « ² » (« ⟦2|0⁻⟧ ») : `exposants.js` passe avant la fraction et la casse. C'est à corriger dans `maths/commun/exposants.js`.

## Banque des visuels — Suites numériques (math_ch3_suites_numeriques)

Index : `backend/data/banque/math_ch3_suites_numeriques.json` (45 items, `verifier_index.py` : OK).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Termes, suites arithmétiques / géométriques, somme | oui | non | tombe chaque année (terme général, Sₙ) ; piège du nombre de termes n − p + 1 |
| K2 | Récurrence : minoration, majoration, encadrement | oui | oui | ouvre presque chaque exercice ; hérédité mal rédigée, blocage quand uₙ apparaît deux fois |
| K3 | Sens de variation | oui | non | demandé chaque année ; confusion « f croissante » / « (uₙ) croissante » |
| K4 | Suite auxiliaire, uₙ en fonction de n | oui | oui | presque chaque année ; faire apparaître q·vₙ, v₀, retour à uₙ |
| K5 | Limites (qⁿ, nᵅ, opérations, f(uₙ)) | oui | oui | conclut chaque exercice ; cas de qⁿ (q négatif, q ≤ −1), formes indéterminées |
| K6 | Convergence, comparaison | oui | oui | majorant pris pour la limite, inégalité qui devient large, chaîne kⁿ |
| K7 | uₙ₊₁ = f(uₙ) jusqu’à la limite | oui | oui | chaque année dans le problème ; conditions avant ℓ = f(ℓ), choix de la solution dans I |
| K8 | Plus petit rang, somme et sa limite | non | oui | nombre de termes, somme mixte, seuil traduit en inégalité sur n |

### Avant (existant dans la banque)

- `schema:math_croquis_formes_indeterminees` (K5) : relié.
- `schema:math_suites` (schemas_math.ts) : NON relié — il contient du hors programme (« théorème du point fixe », suites adjacentes), du texte 11 px et des fractions à plat.
- Aucun preset ni modèle 3D sur les suites.

### Après

#### Versés depuis les diapositives du cours (32, `scene:math_ch3_suites_numeriques/<slug>`, URL du cours telle quelle)
- K1 : indices, arithmetique, terme-arith, terme-geo, nombre-termes (K1, K8)
- K2 : dominos, trois-titres, heredite-fraction, choisir-heredite, plancher (+ boite, K7/K2)
- K3 : monotonie, difference, sens-f (K3, K7)
- K4 : pourquoi-auxiliaire, auxiliaire-geometrique, auxiliaire-fraction
- K5 : serrement (simulation), reference, qn-positif, qn-negatif, glisse-q (simulation), image-f
- K6 : plafond, sous-plafond (simulation), gendarmes (simulation), ecart-bande
- K7 : escalier (simulation), boite, conditions
- K8 : rang, somme-mixte, limite-somme

Toutes se dessinent seules avec `?lecture=auto` (vérifié sur dominos, qn libre, arbres colonne, plafond sous_plafond, calculs a9).

#### Créés (12)
Pages au tableau (`frontend/public/media/simulations/banque/math_ch3_suites_numeriques/`) :
- `anim:math_ch3_suites_numeriques/somme-gauss` (K1, K8) — barres collées + copie retournée = rectangle, termes comptés en les allumant.
- `anim:math_ch3_suites_numeriques/heredite-droite` (K2) — l’intervalle de l’hypothèse transporté sur trois droites graduées (× ½, + 1).
- `sim:math_ch3_suites_numeriques/distance-limite` (K4, K5) — l’écart à y = 4 divisé par 2 à chaque rang (vₙ = uₙ − 4), poignée u₀.
- `anim:math_ch3_suites_numeriques/escargot` (K7) — f décroissante : la construction tourne autour de (1 ; 1).
- `sim:math_ch3_suites_numeriques/seuil` (K8) — on glisse le seuil, les termes s’allument jusqu’au plus petit rang ; calcul n ≥ (3s − 1)/(1 − s).

Croquis SVG (`frontend/src/components/session/schemas/cours/math_ch3_suites_numeriques.ts`, points / courbes / escalier calculés) :
- `schema:math_ch3_croquis_arith_geo` (K1), `schema:math_ch3_croquis_recurrence` (K2), `schema:math_ch3_croquis_trois_outils_variation` (K3),
  `schema:math_ch3_croquis_suite_auxiliaire` (K4), `schema:math_ch3_croquis_qn_quatre_cas` (K5),
  `schema:math_ch3_croquis_criteres_convergence` (K6), `schema:math_ch3_croquis_etude_f_un` (K7).

Chaque compétence a maintenant au moins trois méthodes (croquis, animation et/ou simulation, scène).

### Ce qui manque encore
- Les croquis ne sont vus par `banque.py` qu’après `python tools/generate_schema_catalog.py` (pas encore lancé).
- K3 : pas de simulation manipulable propre (le quotient uₙ₊₁/uₙ n’a qu’un croquis).
- K6 : une animation pas à pas de la chaîne « 0 < uₙ₊₁ ≤ k·uₙ ⇒ uₙ ≤ kⁿu₀ » sur le graphe (seule la scène gendarmes?vue=membre existe ; non versée).
- K5 : limite d’une fraction en n / formes indéterminées propres aux suites (la scène nuage?vue=fraction existe, non versée).
- Quand le cours quittera `en_attente/`, `_scenes_des_cours` indexera aussi ces pages sous un id `scene:<sha1>` : doublon possible avec les scènes versées.

## Banque des visuels — math_ch4_primitives (Fonctions primitives)

Index : `backend/data/banque/math_ch4_primitives.json` (`python tools/banque/verifier_index.py math_ch4_primitives` → OK).
Captures de contrôle : `/tmp/apercu-math_ch4_primitives/`.

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Vérifier qu'une fonction est une primitive sur un intervalle | oui | | 11 sujets nationaux sur 20 ; erreurs : primitiver f au lieu de dériver F, oublier l'intervalle |
| K2 | Justifier l'existence de primitives | | | une ligne de rédaction ; piège ℝ* déjà couvert par le cours |
| K3 | Toutes les primitives F + k, primitive qui vérifie F(x₀) = y₀ | oui | oui | condition presque chaque année ; oubli de « + k » |
| K4 | Tableau des primitives usuelles, linéarité | oui | | base de tout ; erreurs −1/x, −cos x, 2√x, 1/a |
| K5 | Forme u′uⁿ / u′uʳ en faisant apparaître u′ | oui | oui | forme la plus fréquente ; faire apparaître u′ sans « prêter » x |
| K6 | Formes u′/u², u′/√u, u′cos u, u′sin u | oui | oui | confusion −1/u et 2√u, oubli du moins de −cos u |
| K7 | Reconnaître (uv)′, (u/v)′, transformer l'écriture | | oui | primitive d'un produit faite facteur par facteur |
| K8 | Signe de f ↔ variations de F, f pente de F | | oui | confusion courbe de f / courbe de F, zéro double |

### Avant : ce que la banque avait déjà

Rien de propre au chapitre (aucun preset ni modèle 3D de maths). Reliés : `schema:math_derivation` (tableau des
dérivées, à lire à l'envers ; K1, K4) et `schema:math_integrales` (K4 ; déborde sur ln, exp et l'intégrale).

### Après

**Versés depuis le cours (32 scènes, `scene:math_ch4_primitives/…`)**, URL du cours avec `?vue=` ; le `&arret=…` des
diapositives à question a été retiré pour que la scène se dessine en entier dans la banque. Tous vérifiés avec
`?lecture=auto` (aucune erreur JS) : verifier-trois-lignes, verifier-produit, marche-arriere, national-h-primitive (K1) ;
continuite-existence, toujours-intervalle, bilan-existence-forme (K2) ; famille-translation, primitive-par-un-point
(simulations), toutes-f-plus-k, condition-f0 (K3) ; tableau-envers, puissance-monter, inverse-moins, racines-puissance,
cercle-cos-sin, cos-ax-plus-b, organigramme-methode (K4) ; bulle-u-prime, bulle-il-manque-un-nombre, ax-plus-b-puissance,
racine-u-puissance-r (K5) ; u-prime-sur-u-carre, u-prime-sur-racine-u, trois-denominateurs, u-prime-cos-u (K6) ;
produit-facteur-par-facteur, transformer-ecriture, reconnaitre-produit, reconnaitre-quotient (K7) ; pente-f-de-F
(simulation), tableau-variations-F (K8).

**Créés (14)**

Croquis (`frontend/src/components/session/schemas/cours/math_ch4_primitives.ts`, courbes calculées) :
- `schema:math_ch4_croquis_verifier_primitive` (K1)
- `schema:math_ch4_croquis_famille_translation` (K3)
- `schema:math_ch4_croquis_tableau_primitives` (K4)
- `schema:math_ch4_croquis_faire_apparaitre_u_prime` (K5)
- `schema:math_ch4_croquis_formes_composees` (K5, K6)
- `schema:math_ch4_croquis_produit_reconnaitre` (K7)
- `schema:math_ch4_croquis_signe_variations` (K8, avec le piège du zéro double)

Pages au tableau (`frontend/public/media/simulations/banque/math_ch4_primitives/`) :
- `anim:math_ch4_primitives/verifier-deriver`, `anim:…/verifier-piege` (verifier.html ; K1, K3)
- `anim:…/faire-apparaitre-u-prime`, `anim:…/pourquoi-moins-et-deux` (formes.html ; K5, K6)
- `anim:…/reconnaitre-produit`, `anim:…/reconnaitre-quotient` (reconnaitre.html ; K7)
- `sim:…/construire-F-par-les-pentes` (pentes.html ; K8, K3 : F construite trait par trait avec la pente f(x),
  poignée A(0 ; k) qui translate la courbe)
- `outils.js` : aides locales de mise en page (rangée de morceaux, allumage, fractions avec exposants).

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation, souvent + simulation).

### Ce qui manque encore

- K2 n'a que des scènes du cours (pas de croquis propre) : un croquis « ℝ* n'est pas un intervalle » serait utile.
- K4 : pas de simulation manipulable (par ex. choisir n et voir xⁿ⁺¹/(n + 1) se vérifier).
- Pas de visuel des formes u′/uⁿ (règle générale, diapositive pr_c6_b sans visuel dans le cours).

### Problème signalé (fichier partagé)

`maths/commun/exposants.js` : une chaîne qui contient à la fois un exposant (²) et une fraction `⟦num|dén⟧` sort la
fraction en clair (« ⟦1|x²⟧ »), car le module prend toute la chaîne dès qu'il voit un exposant. Contourné localement
(`outils.js`, `BanquePrim.ecrire`) ; à corriger dans le fichier partagé. Aucun élément du lexique ne manquait.

## Banque des visuels — math_ch5_fonctions_ln (Fonctions logarithmiques)

Index : `backend/data/banque/math_ch5_fonctions_ln.json` (`python tools/banque/verifier_index.py math_ch5_fonctions_ln` → OK).
47 visuels : 2 existants reliés, 34 scènes versées depuis le cours, 11 créations (4 pages au tableau + 7 croquis SVG).

### Compétences

| id | clé | difficile | pourquoi |
|---|---|---|---|
| K1 définition, dérivée, signe, e, courbe | oui | non | ln 1 = 0, ln′ = 1/x, signe et croissance servent dans chaque problème |
| K2 ensemble de définition | oui | oui | 1ʳᵉ question de chaque étude ; oubli d'une condition, u ≥ 0, ln\|u\| |
| K3 propriétés algébriques | oui | oui | pièges ln(a + b), ln(x²) = 2 ln x |
| K4 équations, inéquations, systèmes | oui | oui | domaine oublié, solution interdite gardée, borne 0 oubliée |
| K5 limites de base | oui | oui | asymptotes, croissances comparées, formes indéterminées |
| K6 dériver ln u, signe de f′ | oui | non | demandé chaque année (1 − ln x, fonction auxiliaire) |
| K7 primitives u′/u | non | oui | coefficient à faire apparaître, valeur absolue |
| K8 étude complète, inégalité auxiliaire | oui | oui | le problème d'analyse du national ; c'est là que se perdent le plus de points |
| K9 logarithme décimal | non | non | peu de points en maths, utile pour le pH |

### Avant (déjà dans la banque, qui collent)
- `schema:math_croquis_asymptotes` (K5, K8), `schema:math_croquis_formes_indeterminees` (K5).
- `schema:math_exp_ln` n'est **pas** relié : sa courbe de ln est tracée à la main (courbes de Bézier), pas calculée.
- Aucun preset ni modèle 3D sur ln.

### Après

#### Versées depuis le cours (`scene:math_ch5_fonctions_ln/<slug>`, URL `maths/ln-tableau/…?vue=…`, 34)
- K1 : famille, choix, monte, signe, nombre-e, tangente (avec K8), bilan
- K2 : domaine-une, domaine-quotient, domaine-valeur-absolue
- K3 : barres-produit, produit-translation (simulation), barres-puissance, somme-piege
- K4 : compare, trier, inequation, changement-x
- K5 : lente, plonge, course (simulation), zero-plus, nombre-derive (simulation), plus-fort
- K6 : derivee-u, signe-derivee, auxiliaire (avec K8)
- K7 : uprime-tableau, uprime-miroir
- K8 : inegalite (simulation), position, construire-2019
- K9 : log-regle, log-ph
Toutes vérifiées : s'ouvrent seules avec `?lecture=auto`, aucune erreur JS.

#### Créées
Pages au tableau (`frontend/public/media/simulations/banque/math_ch5_fonctions_ln/`) :
- `sim:math_ch5_fonctions_ln/domaine-glisser` (K2) : on promène x ; ln(u(x)) existe là où la courbe de u est au-dessus de l'axe ; tableau de signe, D_f, puis les branches de f qui plongent en −1 et 2.
- `sim:math_ch5_fonctions_ln/equation-ln-r` (K4) : on bouge la droite y = r ; un seul point en eʳ ; ln x < r ⇔ 0 < x < eʳ ; piège du domaine.
- `anim:math_ch5_fonctions_ln/etude-lnx-sur-x` (K8, K5, K6) : étude complète de (ln x)/x dans l'ordre du bac.
- `sim:math_ch5_fonctions_ln/pente-un-sur-x` (K1, K6) : la pente de la tangente à ln reportée en hauteur dessine 1/x.
- `ajouts.js` : aides locales (courbe calculée affinée près d'une asymptote verticale, segment sur l'axe, promenade, droite horizontale) + correctif local fraction/exposant (voir plus bas).

Croquis (`frontend/src/components/session/schemas/cours/math_ch5_fonctions_ln.ts`, courbes calculées) :
- `schema:math_ch5_ln_croquis_courbe_reference` (K1, K5, K8)
- `schema:math_ch5_ln_croquis_six_limites` (K5)
- `schema:math_ch5_ln_croquis_regles_pieges` (K3)
- `schema:math_ch5_ln_croquis_derivee_primitive` (K6, K7)
- `schema:math_ch5_ln_croquis_domaine` (K2)
- `schema:math_ch5_ln_croquis_equation_methode` (K4)
- `schema:math_ch5_ln_croquis_log_decimal` (K9)

Chaque compétence clé/difficile a maintenant au moins deux méthodes (croquis + animation/simulation/scène).

### Ce qui manque encore
- K4 : une animation des systèmes (changement d'inconnues) et du « plus petit entier n » (qⁿ < a).
- K8 : une simulation de position courbe/droite (signe de f(x) − x) à manipuler ; l'étude de ln(u(x)) (diapositives ln_e6*) n'a pas de visuel.
- K7 : pas de page animée créée (seulement les scènes du cours et le croquis).

### Problèmes signalés (fichiers partagés, non modifiés)
- `maths/commun/exposants.js` : un texte qui contient à la fois une fraction `⟦…|…⟧` et un exposant (« ⟦1 − ln x|x²⟧ ») n'est pas écrit en fraction (les ⟦ | ⟧ restent affichés). Corrigé localement dans `ajouts.js` (le texte passe d'abord par `_texteFractions`) ; à reporter dans exposants.js.
- `tools/banque/apercu.mjs page` : le fond `#0f2a22` est posé sans `!important`, donc écrasé par `background: transparent !important` de maths.css ; les captures sont sur fond blanc (craie blanche invisible). Il faut `style.setProperty('background', '#0f2a22', 'important')`.
- Le kit : après `set_parameters`, l'arrêt sur le dernier moment reprend les instants calculés avant le changement ; si un texte change de longueur avec le paramètre, la fin est coupée. Dans mes pages, les textes qui dépendent du paramètre ont une `duree` fixe.
- Les pages du cours tracent ln en rouge, alors que le lexique dit courbe cyan ; mes créations suivent le lexique.

## Banque des visuels — Nombres complexes (première partie) · `math_ch6_nombres_complexes`

Index : `backend/data/banque/math_ch6_nombres_complexes.json` (`python tools/banque/verifier_index.py math_ch6_nombres_complexes` → OK).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|----|-----------|-----|-----------|----------|
| K1 | ℂ, forme algébrique, puissances de i | – | – | notion de départ, peu notée seule |
| K2 | calcul algébrique, quotient par le conjugué | oui | – | chaque année (vérifier b = (1 + i)a, quotient) ; piège (1 − i)(1 + i) = 0 |
| K3 | plan complexe, affixe d'un point, d'un vecteur, du milieu | oui | – | outil de toutes les questions de géométrie |
| K4 | conjugué, équation avec z̄ | – | oui | confusion z̄ / −z ; on ne pose pas z = x + iy |
| K5 | module, distance AB = \|z_B − z_A\| | oui | – | demandé chaque année ; pièges i² sous la racine, \|z + z′\| |
| K6 | argument, forme trigonométrique | oui | oui | question systématique ; angle de base gardé sans regarder les signes |
| K7 | produit, quotient, Moivre | oui | oui | 2017 N, 2020 R, 2023 R, 2024 N ; arguments multipliés au lieu d'additionnés |
| K8 | interprétation géométrique, ensembles de points | oui | oui | dernière question du national ; traduction module → distance, quotient → angle |

### Avant

La banque n'avait aucun visuel sur les nombres complexes (aucun schéma, preset ou modèle 3D ne correspond) : 0 existant relié.

### Après

#### Versés depuis les diapositives du cours (33, `scene:math_ch6_nombres_complexes/<slug>`, pages de `maths/operations-formes-tableau/`, toutes vérifiées avec `?lecture=auto`, sans erreur JS)
- K1 : `i-quart-de-tour`, `puissances-de-i` (simulation), `reels-imaginaires-purs`, `egalite-deux-equations`, `fois-i`
- K2 : `produit-algebrique`, `quotient-conjugue`, `z-fois-conjugue`, `national-2023`
- K3 : `placer-un-point` (simulation), `affixe-vecteur`, `affixe-milieu`
- K4 : `conjugue-miroir` (simulation), `conjugue-reel`, `egalite-deux-equations`, `z-fois-conjugue`, `conjugue-inverse`
- K5 : `module-triangle`, `module-cercle`, `module-produit`, `distance-ab`, `egalite-distances-2025`
- K6 : `argument-angle` (simulation), `argument-axes`, `argument-quadrants`, `forme-trigo-passage`, `forme-trigo-signes`, `fausses-formes`, `angles-remarquables`, `forme-trigo-retour`
- K7 : `produit-arguments`, `fois-i`, `conjugue-inverse`, `moivre-spirale` (simulation), `moivre-reel`, `module-produit`
- K8 : `points-alignes` (simulation), `nature-triangle`, `egalite-distances-2025`, `national-2023`, `reels-imaginaires-purs`, `module-cercle`, `distance-ab`, `affixe-milieu`

#### Créés (11)
Pages (`frontend/public/media/simulations/banque/math_ch6_nombres_complexes/`, aides locales dans `ajouts.js`) :
- `anim:math_ch6_nombres_complexes/ensembles-cercle` (K8, K5) — `ensembles.html?vue=cercle` : |z − (1 + i)| = 2, M tourne autour de A et trace le cercle ; piège du signe pour lire le centre.
- `anim:math_ch6_nombres_complexes/ensembles-mediatrice` (K8) — `ensembles.html?vue=mediatrice` : AM = BM, M glisse sur la médiatrice, équation y = x.
- `sim:math_ch6_nombres_complexes/ensembles-libre` (K8, K5) — `ensembles.html?vue=libre` : M à glisser, AM et BM comparés.
- `sim:math_ch6_nombres_complexes/forme-trigo-quadrants` (K6) — `forme-trigo.html?vue=quadrants` : M à glisser sur les 16 angles remarquables, valeurs exactes, angle de base, θ choisi par les signes, forme trigonométrique.
- `anim:math_ch6_nombres_complexes/forme-trigo-methode` (K6, K5) — `forme-trigo.html?vue=methode` : −1 − i√3 en 4 étapes (troisième quart, θ = −2π/3).

Croquis (`frontend/src/components/session/schemas/cours/math_ch6_nombres_complexes.ts`, positions calculées depuis les affixes, fractions en vraies fractions) :
- `schema:math_ch6_croquis_module_argument` (K5, K6)
- `schema:math_ch6_croquis_quatre_quarts` (K6)
- `schema:math_ch6_croquis_quotient_conjugue` (K2, K4)
- `schema:math_ch6_croquis_regles_trigo` (K7)
- `schema:math_ch6_croquis_dictionnaire_geometrie` (K8, K5)
- `schema:math_ch6_croquis_equation_conjugue` (K4)

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation/simulation/scène).

### Ce qui manque encore
- K8 : ensemble « droite » par Re(Z) = 0 / Im(Z) = 0 sous forme d'animation dédiée (seulement dans la scène du national 2023) ; angle de deux vecteurs (AB⃗, CD⃗) quelconques.
- K7 : animation dédiée « Moivre : montrer qu'une puissance est imaginaire pure ».
- K3 : croquis du parallélogramme z_A + z_C = z_B + z_D.
- Le catalogue des schémas (`tools/generate_schema_catalog.py`) reste à régénérer pour que les 6 croquis entrent dans la banque.

## Banque des visuels — Ondes mécaniques progressives (`phys_ch1_waves_exemple`)

Index : `backend/data/banque/phys_ch1_waves_exemple.json` (matière `pc`, 43 items). Vérification :
`python tools/banque/verifier_index.py phys_ch1_waves_exemple` → OK.

### Compétences

| id | compétence | clé | difficile | pourquoi |
|----|-----------|-----|-----------|----------|
| C1 | Onde mécanique progressive (pas de transport de matière) | oui | non | définition en QCM ou vrai/faux presque chaque année |
| C2 | Transversale / longitudinale, dimension | oui | non | question de cours classique (son longitudinal, corde transversale) |
| C3 | Célérité v = d/Δt, facteurs | oui | oui | dans presque tous les exercices ; unités (cm, ms) ; l'idée fausse que v dépend de l'amplitude |
| C4 | Retard τ = SM/v, y_M(t) = y_S(t − τ) | oui | oui | cœur du chapitre ; signe de t − τ, décalage entre deux courbes |
| C5 | L = v·θ | non | oui | confusion entre θ et τ, entre L et SM |
| C6 | Aspect y(x), élongation y(t), sens d'un point | oui | oui | forme renversée entre y(x) et y(t) ; points qui montent ou descendent |
| C7 | Deux micros + oscilloscope | oui | oui | TP souvent au national ; on lit un sommet au lieu du début, ou on se trompe de sensibilité |
| C8 | Écho d = v·τ/2 | oui | oui | l'oubli du facteur 2 est l'erreur la plus fréquente |
| C9 | Rédaction barème, cas type | oui | non | méthode valable pour tous les exercices du national |

### Avant : visuels existants qui collent (reliés, `origine: existant`)

- Croquis : `phys_croquis_propagation_locale` (C1), `phys_croquis_transversale_longitudinale` (C2),
  `phys_croquis_son_milieu` (C1, C2), `phys_croquis_dimensions` (C2), `phys_croquis_retard` (C4),
  `phys_croquis_signaux_retard` (C7), `phys_croquis_deux_capteurs` (C3, C7), `phys_croquis_front_dates` (C3),
  `phys_croquis_bilan_ondes` (C9).
- Presets : `phys_ch1_types_ondes` (C2), `phys_ch1_propagation_onde` (C1, C4).
- Écartés : `phys_croquis_superposition` (superposition/interférences hors programme), `phys_croquis_corde_poulie`
  et le preset `phys_ch1_celerite_corde` (v = √(T/μ), hors programme pour ce chapitre).

### Après

#### Versés depuis les diapositives (`scene:phys_ch1_waves_exemple/…`, 21)

Pages de `physics/ondes-tableau/` telles quelles. Les URL des corrections avec `&depart=`/`&arret=` sont indexées sans
ces paramètres (avec `?vue=`), sinon `?lecture=auto` ne lance rien. Toutes ouvertes avec `?lecture=auto` : aucune
erreur JS.
`ballon` (C1), `corde-point` (C1), `types` (C2), `son` (C1, C2), `vitesse` (C3), `celerite-front` (C3), `milieux` (C3),
`aspect` (C6), `retard` (C4), `longueur` (C5), `sens` (C6), `micros` (C7), `sonar` (C8), `national-2022n` (C7),
`national-2024r` (C7), `national-2024n` (C3, C6), `national-2021r` (C3), `national-2020r` (C8), `national-2018n` (C4, C7),
`national-2022r` (C4), `carte` (C9).

#### Créés (11)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch1_waves_exemple/`) :
- `anim:phys_ch1_waves_exemple/sens-photo-suivante` (C6) : la même forme décalée dans le sens de propagation ; chaque
  point va verticalement vers la copie. Variante `anim:…/sens-photo-suivante-gauche` (`?vue=gauche`, onde vers la gauche).
- `anim:phys_ch1_waves_exemple/retard-translation` (C4) : la courbe y_S copiée glisse de τ = SM/v, puis le vrai tracé
  de M se pose dessus ; piège du signe.
- `anim:phys_ch1_waves_exemple/compter-divisions` (C7) : les divisions entre les deux débuts s'allument une à une, puis
  τ = 5 × 0,5 ms et v = 340 m/s ; croix roses sur les sommets.
- `sim:phys_ch1_waves_exemple/echo-espace-temps` (C8) : diagramme espace-temps (aller d, retour d, τ) ; la falaise se
  glisse (17 à 85 m) et τ suit.

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch1_waves_exemple.ts`, courbes calculées) :
- `schema:phys_ch1_wx_retard_courbes` (C4), `schema:phys_ch1_wx_aspect_elongation` (C6),
  `schema:phys_ch1_wx_theta_tau_longueur` (C5, C4), `schema:phys_ch1_wx_oscillo_lecture` (C7),
  `schema:phys_ch1_wx_echo_aller_retour` (C8), `schema:phys_ch1_wx_celerite_methode` (C3).

Méthodes par compétence clé ou difficile : au moins 2 partout (C3 : croquis, animation, simulation, scène ; C4 : croquis,
animation, simulation, scène ; C5 : animation, croquis ; C6 : croquis, animation, scène ; C7 : croquis, animation,
simulation, scène ; C8 : croquis, simulation, scène).

### Ce qui manque encore

- C2 (dimension de propagation) : pas de visuel créé (l'existant suffit à 2 méthodes, mais un croquis eau/son en 3D
  serait utile).
- C5 : pas de simulation où l'élève règle θ et voit L changer.
- C9 : rien de neuf (la carte, les nationaux et le croquis bilan restent des « scènes » ; une fiche « cas types » manque).
- Le haut-parleur et la falaise peinte sont dessinés dans `ajouts.js` (local) : le haut-parleur, déjà copié dans
  `national.html`, devrait entrer dans `shared/lexique/lexique-physique.js`.
- Lancer `python tools/generate_schema_catalog.py` pour que les 6 croquis entrent dans le catalogue.

## Banque des visuels — phys_ch2_ondes_periodiques (Ondes mécaniques progressives périodiques)

Index : `backend/data/banque/phys_ch2_ondes_periodiques.json` (45 items ; `python tools/banque/verifier_index.py phys_ch2_ondes_periodiques` → OK).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|----|-----------|-----|-----------|----------|
| C1 | Définir / reconnaître une onde progressive périodique | non | non | QCM ou première question, peu d'erreurs |
| C2 | T et N sur un enregistrement / oscillogramme | oui | non | lecture divisions × sensibilité presque chaque année ; erreurs d'unité dans N = 1/T |
| C3 | λ sur l'aspect du milieu, distinguer T et λ | oui | oui | compter les crêtes au lieu des intervalles ; confondre y(x) et y(t) |
| C4 | λ = v·T, v = λ·N | oui | non | utilisée dans tous les exercices (2017 N, 2020 N, 2022 R) |
| C5 | En phase / opposition de phase | oui | oui | unité de d et λ, confusion kλ / (2k+1)λ/2 |
| C6 | Stroboscope et deux récepteurs : mesurer λ et v | oui | oui | N = k·N_e, retour en phase d = n·λ |
| C7 | Diffraction : condition et invariants | oui | non | a ≤ λ, N, λ, v inchangés (2020 N) |
| C8 | Milieu dispersif | oui | non | comparer v (pas λ) pour deux fréquences |
| C9 | Retard, y_M(t) = y_S(t − τ) | oui | oui | signe de τ, conversion, τ = kT ↔ en phase |

### Avant (déjà dans la banque, et qui colle)

Presque rien pour ce chapitre : les croquis existants sont ceux du chapitre 1. Reliés à C9 seulement :
`schema:phys_croquis_retard`, `schema:phys_croquis_signaux_retard`, `preset:phys_ch1_propagation_onde` (variante retard).
Aucun modèle 3D pertinent.

### Après

#### Versées depuis les diapositives (31 scènes, `scene:phys_ch2_ondes_periodiques/<slug>`, URL du cours telles quelles)
- C1 : corde-vibreur, frise-periodique, rappel-sinusoide, sons-non-sinusoidal
- C2 : corde-periode, frequence-inverse (simulation), oscillo-national, recepteurs-ecran, corde-double
- C3 : corde-lambda, corde-double, cuve-rides, cuve-rectiligne, cuve-compter, strobo-immobile, national-2017, national-2020
- C4 : corde-avance, national-2017, national-2020, national-2022
- C5 : corde-phase (simulation), methode-phase (simulation), recepteurs-reculer
- C6 : strobo-eclair, strobo-immobile (simulation), strobo-ralenti, recepteurs-reculer, recepteurs-ecran, recepteurs-deja-ecartes, cuve-compter
- C7 : fente-large, fente-etroite (simulations), ultrasons-diffraction, national-2020
- C8 : cuve-frequence, air-comparaison, milieu-dispersif (simulation)
- C9 : corde-retard, national-2022, source-yM-2022

Écartées : ouverture/fermeture, transitions, feuilles d'énoncé (`shared/examen/feuille.html`), URLs `&depart=` (elles s'ouvrent figées et ne se dessinent pas seules avec `?lecture=auto`).

#### Créées (10)
Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch2_ondes_periodiques.ts`, sinusoïdes calculées) :
- `schema:phys_ch2_double_periodicite` (C3, C2, C4)
- `schema:phys_ch2_phase_opposition` (C5)
- `schema:phys_ch2_recepteurs_lambda` (C6, C5)
- `schema:phys_ch2_diffraction` (C7)
- `schema:phys_ch2_milieu_dispersif` (C8)
- `schema:phys_ch2_retard_periodique` (C9)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch2_ondes_periodiques/`, pilote commun `anim.js`) :
- `anim:phys_ch2_ondes_periodiques/oscillogramme-periode` (C2) : les 5 divisions s'allument une à une, T puis N
- `anim:phys_ch2_ondes_periodiques/compter-intervalles` (C3, C6) : piège des crêtes, intervalles allumés, λ = d/n
- `anim:phys_ch2_ondes_periodiques/periode-avance-lambda` (C4, C3) : corde et film de la source tracés ensemble
- `sim:phys_ch2_ondes_periodiques/phase-deux-courbes` (C5) : on glisse P, les films y_M(t) et y_P(t) se superposent ou s'opposent

Chaque compétence clé/difficile a au moins deux méthodes (croquis + animation/simulation/scène).

### Ce qui manque encore
- Lexique : le **vibreur** de la corde n'est pas dans `shared/lexique/` (il est local à `corde.html`) ; copié fidèlement dans `ajouts.js` — à verser dans `Lexique.physique.ondes.vibreur` et sa fiche.
- Pas d'animation créée pour C7, C8 (les scènes du cours, dont des simulations à poignée, suffisent pour l'instant) ni pour le stroboscope (C6 : 3 scènes versées).
- C1 n'a pas de création (compétence peu difficile).
- Un croquis de la condition stroboscopique N = k·N_e pourrait compléter C6.
- `python tools/generate_schema_catalog.py` reste à lancer (coordinateur) pour les 6 croquis.

## Banque des visuels — phys_ch3_ondes_lumineuses (Propagation d'une onde lumineuse)

Index : `backend/data/banque/phys_ch3_ondes_lumineuses.json` (41 items). `python tools/banque/verifier_index.py phys_ch3_ondes_lumineuses` → OK.

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Reconnaître la diffraction, aspect ondulatoire | oui | oui | question 1 du national presque chaque année ; piège : la figure s'étale perpendiculairement à la fente |
| C2 | θ = λ/a | oui | non | relation de base, unités (rad, m) |
| C3 | Établir et utiliser L = 2λD/a | oui | oui | « établir L » très fréquent ; L/2 dans le triangle, tan θ ≈ θ, conversions |
| C4 | Comparer deux expériences (rapport, fil, cuve) | oui | oui | 2023 R, 2025 R ; les élèves recalculent tout au lieu du rapport |
| C5 | Exploiter une courbe | oui | oui | 2021 N ; tracer en 1/a, unités de la pente (m²), k = 2λD |
| C6 | Radiation : ν, λ₀ = c/ν, spectre visible | oui | non | vérification de résultat dans presque chaque sujet |
| C7 | v = c/n, λ = λ₀/n | oui | oui | piège : la fréquence ne change pas |
| C8 | Dispersion par un prisme | oui | non | question qualitative fréquente |

### Avant

Aucun visuel de la banque (schema_catalog, presets, modèles 3D) ne portait sur les ondes lumineuses : rien d'existant relié.

### Après

**Versés depuis les diapositives du cours (29, `scene:phys_ch3_ondes_lumineuses/<slug>`, URL du cours telles quelles)** :
diffraction-ouverture, diffraction-figure, eau-lumiere, diffraction-fil (C1) ; ecart-angulaire, diffraction-reglage, diffraction-mesure (C2) ;
triangle-tan, isoler-L, montage-examen, cas-types, national-2023 (C3) ; deux-experiences, cuve (C4) ; courbe, courbe-L-a, courbe-theta,
courbe-L-D, national-2021-courbe (C5) ; monochromatique, spectre, soleil-vide (C6) ; milieu, indice, vide-milieu (C7) ; prisme,
deux-celerites, trois-phenomenes, fente-blanche (C8). Pas de diapositives d'ouverture, de feuille d'énoncé, de bilan ni de carte.

**Créés (12)** :
- Pages au tableau, `frontend/public/media/simulations/banque/phys_ch3_ondes_lumineuses/` :
  - `anim:…/etablir-L` (C3, C2) — démonstration de L = 2λD/a jouée sur le triangle du montage + application numérique.
  - `sim:…/largeur-tache` (C2, C3, C4) — poignées a, D, λ ; L = 2λD/a et rapport L/L₀ recalculés ; démonstration automatique.
  - `anim:…/comparer-rapport`, `anim:…/comparer-cuve`, `anim:…/comparer-fil` (C4, C7, C1) — `comparer-deux.html?vue=rapport|cuve|fil`.
  - `anim:…/courbe-pente` (C5) — mesures allumées une à une, droite, pente avec unités, λ = k/(2D).
  - `ajouts.js` : objets peints (laser, fente, écran, éventail, figure sinc²) et moteur pas à pas commun.
- Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch3_ondes_lumineuses.ts`) :
  `schema:phys_ch3_croquis_montage_diffraction`, `…_direction_etalement`, `…_courbes_diffraction`, `…_vide_milieu`,
  `…_prisme_dispersion`, `…_spectre_visible`.

Chaque compétence clé/difficile a au moins deux méthodes (croquis + animation/scène/simulation).

### Ce qui manque encore

- Le catalogue des schémas n'est pas régénéré (`tools/generate_schema_catalog.py`, laissé au coordinateur).
- Le lexique partagé n'a pour la lumière que `couleurDe` : laser, fente, écran, faisceau, figure de diffraction et prisme sont
  dessinés localement (`ajouts.js`, et une copie TS de `couleurDe` dans le fichier des croquis). À verser dans
  `lexique-physique.js` et la fiche `docs/lexique-visuel/lumiere.md`.
- Pas encore de simulation manipulable pour C6/C7 (régler ν puis n et lire λ₀ puis λ) ni pour C8 (prisme où l'on choisit la radiation).

## Banque des visuels : phys_ch4_radioactivite (Décroissance radioactive)

Index : `backend/data/banque/phys_ch4_radioactivite.json` (42 items : 0 existant, 31 versés, 11 créés).
Vérification : `python tools/banque/verifier_index.py phys_ch4_radioactivite` affiche OK.

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | composition d'un noyau, isotopes | non | non | question de démarrage, facile |
| C2 | diagramme (N, Z), stabilité | non | oui | les élèves inversent β⁻ et β⁺ selon la position par rapport à la vallée |
| C3 | définition, lois de Soddy | oui | non | Soddy sert à chaque équation du national |
| C4 | équations α, β⁻, β⁺, γ | oui | oui | demandée chaque année ; erreurs sur le Z de l'électron et du positon |
| C5 | famille radioactive (nombre de α et de β⁻) | non | oui | système A/Z mal posé (2x oublié, signe de y) |
| C6 | loi N(t) = N₀·e^(−λt), λ, τ | oui | non | au cœur de tous les exercices (courbe, tangente, droite ln) |
| C7 | demi-vie, N₀/2ⁿ, pourcentages | oui | oui | pourcentages restants/désintégrés très souvent faux |
| C8 | activité a = λN, N = (m/M)·N_A | oui | oui | conversions d'unités (λ en s⁻¹) |
| C9 | datation t = (1/λ)·ln(a₀/a) | oui | oui | rapport inversé, unités, roche fils/père |

### Avant

Rien ne collait vraiment dans la banque : aucun preset ni modèle 3D de radioactivité. Le seul schéma,
`chem_radioactivite` (schemas_chemistry.ts), n'a pas été relié : fond blanc de fiche, courbe N(t) dessinée à la main
(courbe de Bézier, pas une exponentielle), étiquettes à 10-13 px, et la relation ΔE = Δm·c² y figure alors qu'elle
appartient au chapitre suivant (énergie nucléaire).

### Après

#### Versés depuis les diapositives (31, `scene:phys_ch4_radioactivite/<slug>`, pages de `physics/radioactivite-tableau/`)
- C1 : noyau-notation (animation), noyau-isotopes
- C2 : segre-vallee, segre-zones (animation, aussi C4)
- C3 : hasard, chauffer, soddy (animation, aussi C4)
- C4 : alpha, beta-moins, beta-plus, gamma (animations), inconnu (national 2021 R), cas-types
- C5 : famille (animation), soddy-systeme
- C6 : proportion, equation-diff, lambda (simulation), courbe-N (simulation, aussi C7), restants, droite-ln (aussi C8)
- C7 : paliers (simulation), demo-t-demi, pourcentages (simulation)
- C8 : compteur, activite-demo, masse-N, unites
- C9 : datation, datation-demo, fils-pere

Les pages s'ouvrent seules avec `?lecture=auto` (vérifié sur desintegration, segre, courbe, noyau, population, figures,
lambda, activite). Écartés : les diapositives d'ouverture/carte/bilan, les feuilles d'énoncé et les corrections de sujets
nationaux (`national.html`), trop liées au déroulé du cours.

#### Créés (11)
Croquis (`frontend/src/components/session/schemas/cours/phys_ch4_radioactivite.ts`, courbes et valeurs calculées) :
- `schema:phys_ch4_croquis_quatre_desintegrations` (C4, C3) : α/β⁻/β⁺/γ en colonnes, particule peinte, ΔA/ΔZ, n → p + e⁻, p → n + e⁺, exemples
- `schema:phys_ch4_croquis_diagramme_nz` (C2, C4) : vallée calculée, zones, zoom sur la grille avec les trois flèches
- `schema:phys_ch4_croquis_courbe_lectures` (C6, C7) : N(t) exacte (iode 131), paliers N₀/2ⁿ, tangente à l'origine, τ à 0,37·N₀, relations
- `schema:phys_ch4_croquis_activite_chaine` (C8) : m → n → N → a avec opérations, exemple calculé (1,0 mg d'iode 131 → 4,61·10¹² Bq), pièges d'unités
- `schema:phys_ch4_croquis_datation` (C9) : méthode en 3 étapes, courbe a/a₀ du ¹⁴C, roche (N₀ = N_P + N_F)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch4_radioactivite/`) :
- `anim:…/soddy-beta-moins`, `anim:…/soddy-alpha`, `anim:…/soddy-beta-plus` (C4, C3) : `soddy-equilibrer.html?vue=…`, deux bilans A puis Z, nombres allumés, case du tableau périodique
- `anim:…/famille-compteurs` (C5) : U 238 → Pb 206, 8 α puis 6 β⁻ allumés un à un, compteurs A et Z, système à côté
- `sim:…/demi-vies` (C7, C6) : `decroissance.html?vue=demi_vies`, point à glisser sur N(t), n = t/t½, N₀/2ⁿ, barres collées restants/désintégrés
- `sim:…/datation-c14` (C9) : `decroissance.html?vue=datation`, rapport a/a₀ à glisser, âge lu et calculé

`ajouts.js` : particules peintes du cours (α, positon, électron, proton, neutron) et petit moteur de temps commun aux trois pages.

### Ce qui manque encore
- Lexique partagé : pas de particule α, de positon ni de rayonnement γ dans `shared/lexique/lexique.js` (dessinés localement dans `ajouts.js` et dans `desintegration.html` du cours) ; à verser au lexique.
- C8 : pas encore de visuel manipulable (activité qui décroît avec un compteur réglable) ni d'animation de la droite ln a = f(t) créée pour la banque.
- C1 : un croquis légendé des isotopes (¹²C, ¹³C, ¹⁴C) serait utile mais la compétence n'est ni clé ni difficile.
- `python tools/generate_schema_catalog.py` reste à lancer (par le coordinateur) pour que les 5 croquis entrent dans le catalogue.

## Banque des visuels — phys_ch5_energie_nucleaire (Noyaux, masse et énergie)

Index : `backend/data/banque/phys_ch5_energie_nucleaire.json` (`python tools/banque/verifier_index.py phys_ch5_energie_nucleaire` → OK).

### Compétences

| id | clé | difficile | pourquoi |
|---|---|---|---|
| C1 E = m·c², unités u / MeV / J | oui | oui | conversions dans tous les exercices ; « 1 u = 931,5 MeV » sans /c² |
| C2 défaut de masse | oui | non | première question fréquente (2022 R) |
| C3 E_ℓ et E_ℓ/A | oui | oui | chaque année ; oubli du × 931,5 ou de la division par A |
| C4 stabilité, courbe d'Aston | oui | oui | piège « plus grande E_ℓ = plus stable » (2019, 2023) |
| C5 fission / fusion, Soddy | oui | non | équation à compléter, question d'ouverture |
| C6 E_lib par les masses | oui | oui | chaque année ; signe de Δm et ΔE, E_lib = abs(ΔE) |
| C7 E_lib par les E_ℓ, diagramme | oui | oui | ordre réactifs − produits inversé (2020, 2023) |
| C8 échantillon, fission vs fusion | non | oui | N = m·N_A/M, unités g et g/mol, MeV → J (2025) |
| C9 rédiger comme le barème | non | non | synthèse de méthode |

### Avant

Aucun visuel de la banque existante ne couvrait le chapitre (seul `schema:chem_radioactivite`, décroissance radioactive, hors compétences ici). Aucun preset ni modèle 3D.

### Après

**32 scènes versées** (`scene:phys_ch5_energie_nucleaire/<slug>`, URL du cours avec `?vue=`/`?fig=`, toutes vérifiées avec `?lecture=auto`, sans erreur JS) :
einstein, unites, 931 (C1) ; balance-helium, defaut-formule, national-2022-carbone14 (C2) ; liaison-separer, liaison-former, liaison-calcul, par-nucleon (C3) ; stabilite, aston-comparer (simulation), aston-courbe, national-2019-radon (C4) ; spontanee, fission, chaine, fusion, soddy (C5) ; balance-fusion, methode-masses, balance-fission, national-2016-fusion, national-2017-cobalt (C6) ; diagramme-fusion, methode-liaison, national-2023-liaison, national-2020-polonium (C7) ; echantillon, comparaison, national-2025-cadmium (C8) ; cas-types (C9).

**9 créations** :
- croquis (`frontend/src/components/session/schemas/cours/phys_ch5_energie_nucleaire.ts`) :
  `schema:phys_ch5_croquis_unites` (C1), `schema:phys_ch5_croquis_defaut_masse` (C2, C3),
  `schema:phys_ch5_croquis_aston` (C4, C5 ; courbe calculée par interpolation monotone des valeurs du cours),
  `schema:phys_ch5_croquis_fission_fusion` (C5), `schema:phys_ch5_croquis_deux_methodes` (C6, C7, C9) ;
- pages (`frontend/public/media/simulations/banque/phys_ch5_energie_nucleaire/`, moteur commun `moteur.js`) :
  `sim:phys_ch5_energie_nucleaire/conversion-masse-energie` (C1, C3 ; poignée m sur une règle en u, deux chemins MeV / J),
  `anim:phys_ch5_energie_nucleaire/piege-el-par-nucleon` (C3, C4 ; histogrammes à barres collées E_ℓ puis E_ℓ/A, noyaux peints par `Lexique.noyau`),
  `anim:phys_ch5_energie_nucleaire/signe-delta-m` (C6 ; barres de masse sur axe coupé, la tranche disparue devient ΔE),
  `sim:phys_ch5_energie_nucleaire/echantillon-energie` (C8 ; poignée m en g, N, E, équivalent pétrole).

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation, et souvent simulation ou scène du national).

### Ce qui manque encore

- C7 : pas de diagramme énergétique manipulable (déplacer un palier) ; seulement les scènes du cours et le croquis des deux méthodes.
- C5 : pas de simulation « compléter l'équation » (A et Z à trouver par l'élève).
- C9 : pas de visuel propre au-delà des scènes du national et du croquis des deux méthodes.
- `python tools/generate_schema_catalog.py` reste à lancer (coordinateur) pour que les 5 croquis entrent au catalogue.

## Banque des visuels — phys_ch6_dipole_RC (Dipôle RC)

Index : `backend/data/banque/phys_ch6_dipole_RC.json` (42 items ; `python tools/banque/verifier_index.py phys_ch6_dipole_RC` → OK).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | condensateur, q = C·u_C, i = C·du_C/dt | oui | oui | dans chaque exercice RC ; signe de i (convention récepteur, i < 0 en décharge) |
| C2 | capacité équivalente, charge à courant constant | non | non | peu demandé ; la pente de u_C(t) ou de q(u) revient parfois |
| C3 | réponse à un échelon, brancher l'acquisition | non | oui | entrée Y / masse, continuité de u_C et saut de i |
| C4 | équation différentielle (charge, décharge) | oui | oui | question 1 de presque tous les sujets ; R·C oublié, second membre de la décharge |
| C5 | constantes de la solution, q(t), i(t), u_R(t) | oui | oui | identification A, τ, B chaque année ; courbes de i et u_R confondues |
| C6 | τ = R·C, unité, influence de R et C | oui | non | analyse dimensionnelle classique |
| C7 | τ graphiquement, exploiter les courbes | oui | oui | dans tous les sujets ; 63 % et 37 % confondus |
| C8 | énergie E_e = ½·C·u_C² | oui | non | question courte quasi systématique ; µF et carré oubliés |

### Avant

- La banque n'avait que `schema:phys_dipole_rc` (schéma général) : **non relié**, car ses courbes sont des Bézier approximatives et il contient un panneau RL hors chapitre (à refaire ou à retirer). Aucun preset ni modèle 3D sur le RC.
- Les scènes du cours (dossier `physics/dipole-rc-tableau/`) n'étaient pas dans la banque.

### Après

#### Scènes versées (32, `origine: verse`, URL du cours telle quelle, ouvertes avec `?lecture=auto`)

`scene:phys_ch6_dipole_RC/` + condensateur-plaques, condensateur-charge, unites-capacite, intensite-pente (simulation), boite-relations (C1) ; association-parallele, association-serie (simulations), generateur-courant, droite-q-u (C2) ; montage-acquisition, enregistrement-charge, continuite-uc-i (C3) ; ed-charge, ed-decharge, tableau-huit-equations (C4) ; resolution-constantes, condition-initiale, q-et-i-charge, uc-ur-somme, decharge-solution, decharge-uc-i (C5) ; dimension-tau, tau-curseurs (simulation), courbe-R-C-double (C6) ; tau-tangente, tau-63, tau-37-descente, droite-du-dt, national-2022-tangente (C7) ; energie-lampe, energie-calcul (C8) ; bilan (plusieurs).

#### Créés (10, `origine: cree`)

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch6_dipole_RC.ts`, courbes calculées à partir des exponentielles exactes) :
- `schema:phys_ch6_croquis_condensateur_relations` (C1) : armatures ±q, flèches i / u_C, q = C·u_C, i = C·du_C/dt, piège du signe de i.
- `schema:phys_ch6_croquis_associations` (C2) : parallèle et série.
- `schema:phys_ch6_croquis_montage_acquisition` (C3) : K à deux positions, entrée Y / masse, échelons montant et descendant.
- `schema:phys_ch6_croquis_equation_differentielle` (C4) : la méthode en quatre lignes, puis la décharge.
- `schema:phys_ch6_croquis_quatre_courbes` (C5, C3) : u_C, q, i, u_R en charge et en décharge.
- `schema:phys_ch6_croquis_dimension_tau` (C6) : [R·C] = [T], simplifications barrées.
- `schema:phys_ch6_croquis_lectures_tau` (C7) : tangente, 63 %, 37 %.

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch6_dipole_RC/`, moteur local `moteur.js` qui réutilise `tableau.js`, `commun.js` et `exposants.js` du cours) :
- `sim:phys_ch6_dipole_RC/lecture-tau` (`lecture-tau.html?vue=charge`) et `sim:phys_ch6_dipole_RC/lecture-tau-decharge` (`?vue=decharge`) (C7) : poignée P sur la courbe ; u_C/E en %, tangente en P qui coupe l'asymptote (ou l'axe des temps) τ plus loin.
- `sim:phys_ch6_dipole_RC/energie-uc` (C8) : poignée sur la parabole E_e(u_C), condensateur peint du lexique et jauge ; u_C double → E_e × 4.

Captures vérifiées : `/tmp/apercu-phys_ch6_dipole_RC/` (1280 × 640 et 1024 × 560, aucune erreur JS).

### Ce qui manque encore

- Une animation pas à pas créée pour C5 (identification de A, τ, B) autre que les scènes du cours : aujourd'hui scènes + croquis seulement.
- Une animation « oscilloscope en créneaux (GBF) » pour C3 / C7 (u_G et u_C sur deux voies) : pas faite.
- Refaire ou retirer `schema:phys_dipole_rc` (courbes approximatives, panneau RL hors chapitre).
- Rien de nouveau pour la charge à courant constant (C2) en dehors des scènes du cours.

## Banque des visuels : phys_ch7_dipole_RL (Dipôle RL)

Index : `backend/data/banque/phys_ch7_dipole_RL.json` (`python tools/banque/verifier_index.py phys_ch7_dipole_RL` → OK).

### Compétences

| Id | Compétence | Clé | Difficile | Pourquoi |
|---|---|---|---|---|
| C1 | Bobine, u_b = L·di/dt + r·i | oui | oui | dans tous les exercices ; on confond i et di/dt, on oublie r·i |
| C2 | Rôle de la bobine : retard, continuité de i | non | oui | QCM ; on croit que u_b est continue elle aussi |
| C3 | Réponse à un échelon, I₀, i vu par u_R | oui | non | I₀ = E/(R + r) et u_R image de i chaque année |
| C4 | Équation différentielle (établissement, rupture) | oui | oui | question systématique ; oubli de r·i, membre de droite en u_R |
| C5 | Vérifier la solution, A, τ, i(t), u_R(t), u_b(t) | oui | oui | dérivée de l'exponentielle, identification « pour tout t » |
| C6 | τ = L/(R + r), unité, influence de L et R | oui | non | analyse dimensionnelle, QCM d'influence |
| C7 | Exploiter les courbes : τ, I₀, E, r, L | oui | oui | tangente, 63 %, 37 %, droite di/dt = f(i), conversions |
| C8 | Énergie E_m = ½·L·i² | oui | non | question courte ; piège I₀ double → × 4 |

### Avant

Rien de propre au dipôle RL dans la banque. Écartés : `phys_dipole_rc` (son encadré RL écrit τ = L/R sans r et cite la loi de Lenz, hors programme), `phys_rlc` (chapitre suivant), `math_exp_ln` (maths générales).

### Après

**Scènes versées depuis le cours (32)**, `scene:phys_ch7_dipole_RL/…` (URL du cours, `?vue=` compris), toutes vérifiées avec `?lecture=auto` sans erreur JS :
- C1 : bobine-objet, bobine-mesure, courant-triangle (simulation), calcul-ub-segments
- C2 : deux-lampes, continuite-i, etincelle-diode, ub-courbe
- C3 : montage-oscilloscope, fermeture-K, regimes-I0, observer-L-R (simulation)
- C4 : equation-differentielle, formes-equation, equation-uR, rupture-circuit, verifier-rupture, national-2023-equation
- C5 : deriver-solution, identifier-tau-A, descente-37, national-2023-constantes
- C6 : dimension-tau, influence-L, influence-R (simulations)
- C7 : tau-tangente, tau-63, trouver-r-L, droite-didt, national-2023-tangente
- C8 : energie-barre, energie-carre (simulation)

**Créés (7)** :
- Croquis (`frontend/src/components/session/schemas/cours/phys_ch7_dipole_RL.ts`, courbes calculées avec les valeurs du cours) :
  `schema:phys_ch7_rl_convention_bobine` (C1), `schema:phys_ch7_rl_continuite_i` (C2), `schema:phys_ch7_rl_equation_etapes` (C4),
  `schema:phys_ch7_rl_lire_tau` (C7, C6), `schema:phys_ch7_rl_solutions` (C5, C3).
- Pages (`frontend/public/media/simulations/banque/phys_ch7_dipole_RL/`, moteur commun `moteur.js`) :
  `anim:phys_ch7_dipole_RL/ub-pente` (C1, C2 : bobine réelle, u_b segment par segment, saut de u_b),
  `sim:phys_ch7_dipole_RL/identifier-A-tau` (C5, C7 : on glisse A et τ, les deux conditions passent du rose au vert).

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation/scène/simulation).

### Ce qui manque encore

- Une animation de l'énergie E_m(t) pendant la rupture (dissipation par effet Joule) et un croquis E_m ∝ i².
- Une simulation de la droite di/dt = f(i) où l'élève place lui-même les points.
- Dans le cours, `courbe.html?vue=ub` trace u_b en vert alors que le lexique le veut violet (fichier du cours, non modifié).

## Banque des visuels — phys_ch8_circuit_RLC (Oscillations libres d'un circuit RLC série)

Index : `backend/data/banque/phys_ch8_circuit_RLC.json` (`python tools/banque/verifier_index.py phys_ch8_circuit_RLC` → OK).
Valeurs du cours partout : E = 6 V, C = 4 µF, L = 0,1 H, R + r = 20 Ω, T₀ = 2π√(LC) ≈ 4 ms (2020 N pour le calcul de C).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | décharge dans une bobine, i = dq/dt = C·du_C/dt, u_b(0⁺) | oui | oui | signe de i et u_b(0⁺) = −E presque chaque année ; signe de i (pente de u_C) et signe moins de u_b(0⁺) mal faits |
| C2 | régimes périodique / pseudo-périodique / apériodique, rôle de R + r | oui | non | reconnaissance quasi systématique ; idée fausse « la résistance fait osciller » |
| C3 | équation différentielle en q ou u_C (RLC, LC) | oui | oui | dans presque tous les sujets ; second membre E au lieu de 0, oubli de r·i, dérivation |
| C4 | solution U_m·cos(2πt/T₀ + φ), T₀ = 2π√(LC), U_m et φ | oui | oui | chaque année ; φ : cos φ donne deux angles, le sens de départ choisit |
| C5 | lire T, T ≈ T₀, calculer L ou C, influence de L et C | oui | non | presque tous les sujets ; unités et oubli du carré |
| C6 | E = ½·C·u_C² + ½·L·i², échange condensateur ↔ bobine | oui | non | très fréquent, peu de calcul |
| C7 | amortissement par effet Joule, dE/dt = −(R + r)·i², énergie perdue | oui | oui | régulier ; dérivation de E, choix des instants (i = 0), (U₁² − U₂²) ≠ (U₁ − U₂)² |
| C8 | entretien u_G = k·i, k = R + r | non | non | moins fréquent, raisonnement court |

### Avant

La banque n'avait pour ce chapitre que `schema:phys_rlc` (schemas_physics.ts). **Non relié** : il contient du hors programme
(régime sinusoïdal forcé, impédance, résonance, facteur de qualité, bande passante — interdits par `perimetre.json`) et des
courbes dessinées à la main. Aucun preset ni modèle 3D pour le RLC.

### Après

#### Scènes versées depuis le cours (23, `origine: verse`, toutes vérifiées avec `?lecture=auto`)

- C1 : `scene:phys_ch8_circuit_RLC/decharge-bascule` (animation), `…/signe-de-i` (animation, aussi C4), `…/maille-ub-depart` (animation, aussi C3), `…/national-2025N` (scène, aussi C3, C5, C7)
- C2 : `…/oscillogramme-pseudo` (scène, aussi C5), `…/oscillogramme-aperiodique` (scène), `…/regimes-curseur` (simulation), `…/national-2021R-deux-resistances` (scène), `…/national-2020N` (scène, aussi C5, C8)
- C3 : `…/national-2022N-equation` (scène)
- C4 : `…/phase-conditions-initiales` (animation), `…/periode-propre-T0` (scène, aussi C5), `…/national-2022N-choisir-courbe` (scène, aussi C5)
- C5 : `…/observer-L-C` (simulation), `…/influence-C` (scène), `…/isoler-C-carre` (animation), `…/national-2023N-calcul-C` (scène)
- C6 : `…/echange-circuit` (animation), `…/energie-echange` (animation)
- C7 : `…/energie-amortie` (animation), `…/national-2022N-energie-dissipee` (scène, aussi C6)
- C8 : `…/entretien` (animation), `…/national-2022N-entretien` (scène)

Écartés : diapositives d'ouverture/carte (`carte.html`), feuilles d'énoncé (`shared/examen/feuille.html`), `bilan.html` (page
personnelle « ce qu'il te reste à retravailler » avec `?lecture=auto`), rappels venant d'autres chapitres (RC, RL).

#### Créations (10, `origine: cree`)

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch8_circuit_RLC.ts`, courbes calculées par la solution exacte) :
- `schema:phys_ch8_rlc_croquis_signe_i` (C1) — maille fléchée, pente de u_C → signe de i, u_b(0⁺) = −E et piège du signe
- `schema:phys_ch8_rlc_croquis_trois_regimes` (C2) — trois régimes côte à côte, mêmes L et C, seule R + r change
- `schema:phys_ch8_rlc_croquis_equation` (C3) — l'équation en quatre lignes, version u_C, cas LC
- `schema:phys_ch8_rlc_croquis_phase` (C4) — deux courbes depuis 3 V + cercle trigonométrique, φ = −π/3
- `schema:phys_ch8_rlc_croquis_calcul_lc` (C5) — 3T sur l'oscillogramme de 2020 N, C = T₀²/(4π²L) = 2,5 µF, pièges
- `schema:phys_ch8_rlc_croquis_energie_echange` (C6) — E_e, E_m, E sur 1,5 T₀ et réservoirs à 0, T₀/4, T₀/2
- `schema:phys_ch8_rlc_croquis_energie_dissipee` (C7) — E par paliers, pente max quand |i| max, |ΔE| = 4·10⁻⁵ J

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch8_circuit_RLC/`) :
- `anim:phys_ch8_circuit_RLC/quatre-quarts` (C1, C6) — circuit LC vivant (charges qui s'inversent, flèche de i, deux réservoirs) synchronisé avec u_C(t) et i(t), arrêt à chaque quart de T₀
- `sim:phys_ch8_circuit_RLC/phase` (C4) — on fait glisser M sur le cercle : départ U_m·cos φ, monte/descend selon sin φ ; « Faire tourner »
- `sim:phys_ch8_circuit_RLC/pente-energie` (C7) — curseur t : tangente à E(t) = −(R + r)·i², paliers quand i = 0, |ΔE| entre deux sommets

Chaque compétence clé/difficile a maintenant au moins trois méthodes (croquis + animation/scène + simulation pour C2, C4, C5, C7).

### Ce qui manque encore

- C3 : pas de simulation (une page où l'élève remplace lui-même chaque tension serait utile) ; C8 : pas de croquis dédié.
- `schema:phys_rlc` (schemas_physics.ts) devrait être corrigé ou retiré : hors programme pour le bac BIOF (résonance, impédance, facteur de qualité).
- Le catalogue `schema_catalog.py` est à régénérer (`tools/generate_schema_catalog.py`) pour que les 7 croquis soient visibles côté serveur.

## Banque des visuels — Transformations lentes et transformations rapides (`phys_ch9_transformations_lentes_rapides`)

Index : `backend/data/banque/phys_ch9_transformations_lentes_rapides.json` (48 items ; `python tools/banque/verifier_index.py phys_ch9_transformations_lentes_rapides` → OK).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | oxydant, réducteur, couple, oxydation/réduction | oui | non | base de tout exercice d'oxydoréduction du national |
| C2 | demi-équation électronique en milieu acide | oui | oui | tombe chaque année ; ordre des gestes, électrons du mauvais côté, charges mal comptées |
| C3 | équation d'oxydoréduction à partir des deux couples | oui | oui | ouvre presque tous les exercices de chimie ; facteurs oubliés, électrons laissés dans le bilan |
| C4 | distinguer rapide / lente, exemples | non | non | notion de base (QCM) ; le classement dépend du moyen d'observation |
| C5 | la température, facteur cinétique | oui | non | comparer des courbes ; l'état final ne change pas |
| C6 | la concentration initiale, facteur cinétique | oui | oui | piège : augmenter le réactif limitant change aussi le palier |
| C7 | exploiter des courbes comparées, trempe, catalyseur, applications | oui | oui | national 2025 N et 2017 R ; confusion rapidité / état final |

### Avant : ce que la banque avait déjà et qui colle (origine `existant`)

- `schema:chem_croquis_transfert_electrons` (C1, C3), `preset:chem_ch1_oxydoreduction` (C1)
- `schema:chem_croquis_duree_transformation`, `schema:chem_croquis_indices_macroscopiques` (C4), `schema:chem_croquis_carte_cinetique` (C4, C5, C6)
- `schema:chem_croquis_facteurs_controles` (C5, C6, C7), `schema:chem_croquis_trois_bechers` (C5), `schema:chem_croquis_courbes_facteur` (C5, C7)
- `preset:chem_ch1_facteurs_cinetiques` (C5, C6)
- Écartés (hors cadre du chapitre) : `chem_croquis_catalyseur` et `preset:chem_ch1_energie_activation` (énergie d'activation, hors programme), `chem_croquis_quatre_facteurs` et `chem_croquis_surface_contact` (surface de contact hors cadre TLR), `chem_cinetique` (texte trop petit, cite la surface de contact).

### Après

#### Scènes versées depuis les diapositives du cours (25, `scene:phys_ch9_transformations_lentes_rapides/…`, URL du cours telle quelle)

- C1 : `zinc-cuivre`, `couple-balance`, `rappel-ion`
- C2 : `demi-permanganate`, `demi-iode`, `demi-eau-oxygenee`
- C3 : `equation-zinc-cuivre`, `equation-fer`, `equation-oxalique`, `equation-verifier`
- C4 : `bechers-comparer`, `bechers-lente`, `bechers-soufre`, `bechers-echelle`
- C5 : `bains-temperature` (simulation, thermomètre à glisser), `rencontres-temperature`, `courbes-temperature`
- C6 : `bechers-concentration`, `rencontres-concentration`, `courbes-concentration`
- C7 : `une-variable`, `trempe`, `vie-courante`, `catalyseur`, `courbes-catalyseur`, `national-2025-lecture`, `national-2017-glacee`, `national-type-40c`

Toutes vérifiées seules avec `?lecture=auto` (elles se dessinent, aucune erreur JS). Non versées : ouverture, carte, bilan, quiz, énoncés d'examen (feuille.html), étapes 0-6 et 8-10 du pas-à-pas.

#### Créations (origine `cree`)

Pages dans `frontend/public/media/simulations/banque/phys_ch9_transformations_lentes_rapides/` (moteur local `etapes.js` ; kit craie + `commun.js`/`exposants.js` du cours pour l'échelle et les états physiques ; électrons = `Lexique.electron`) :

- `anim:…/comptage-demi-equation` (+ `-tetrathionate`) — C2 : un tableau de comptage gauche/droite (éléments, charges) dont chaque ligne passe du rose (≠) au vert (=) au geste qui la traite ; totaux calculés à partir des formules.
- `sim:…/equilibrer-demi-equation` (+ `-dichromate`) — C2 : l'élève règle lui-même les coefficients (glisser ou ▲ ▼), inventaire des atomes en billes peintes et des charges, conseil du premier défaut ; « Lancer » montre la solution geste par geste ; `set_parameters`.
- `anim:…/electrons-echanges` (+ `-dichromate-fer`) — C3, C1 : les électrons (billes bleu ciel) passent de la demi-équation du réducteur à celle de l'oxydant, sont barrés, puis bilan avec états et vérification des charges.

Croquis SVG dans `frontend/src/components/session/schemas/cours/phys_ch9_transformations_lentes_rapides.ts` :

- `schema:phys_ch9_ox_red_reconnaitre` (C1, C3), `schema:phys_ch9_demi_equation_4_gestes` (C2),
- `schema:phys_ch9_concentration_limitant` (C6, C7) et `schema:phys_ch9_temperature_courbes` (C5, C7) : courbes CALCULÉES (même modèle pour l'œil que `courbe-reglable.html`),
- `schema:phys_ch9_echelle_durees` (C4).

Méthodes par compétence clé/difficile : C1 croquis + animation ; C2 croquis + animation + simulation ; C3 croquis + animation ; C5 croquis + animation + simulation ; C6 croquis + scène + simulation + animation ; C7 croquis + scène + animation + simulation.

### Ce qui manque encore

- Une animation dédiée de la trempe vue sur la courbe (la courbe du prélèvement qui reste plate pendant que le mélange continue) ; aujourd'hui C7 s'appuie sur les scènes `trempe` et `national-2017-glacee`.
- Une simulation « quel facteur a changé ? » (l'élève reconnaît le facteur à partir de deux courbes).
- Les croquis ne sont pas encore dans `schema_catalog.py` : lancer `python tools/generate_schema_catalog.py`.

## Banque des visuels — phys_ch10_cinetique (Suivi temporel, vitesse de réaction)

Index : `backend/data/banque/phys_ch10_cinetique.json` (`python tools/banque/verifier_index.py phys_ch10_cinetique` → OK).
46 visuels : 6 existants reliés, 30 scènes versées depuis le cours, 10 créés (6 croquis + 1 simulation + 3 vues d'animation).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|----|------------|-----|-----------|----------|
| C1 | principe du suivi, choix de la méthode, trempe | oui | | trempe et choix de méthode demandés presque chaque année |
| C2 | tableau d'avancement, x_max, réactif limitant | oui | | première question de tout exercice ; coefficient oublié |
| C3 | x à partir d'un titrage, de σ ou de P | oui | oui | relations σ → x et P → x, unités (mol/m³, Pa, m³), sens σ₀ − σ |
| C4 | courbe x(t), lecture, x_f | oui | | présente dans tous les sujets |
| C5 | v = (1/V)·dx/dt par la tangente | oui | oui | chaque année ; tangente mal tracée, V en mL, 1/V oublié |
| C6 | la vitesse diminue, facteurs, chocs efficaces | oui | | justification classique ; chocs efficaces nouveaux pour l'élève |
| C7 | t₁/₂ : définition, lecture, comparaison | oui | oui | x_max/2 au lieu de x_f/2, lecture sur une courbe décroissante |
| C8 | rédaction au barème, unités | | oui | points perdus sur les unités et les résultats sans unité |

### Avant : ce que la banque avait déjà (relié)

- `schema:chem_croquis_indices_macroscopiques` (C1), `schema:chem_croquis_duree_transformation` (C4),
  `schema:chem_croquis_courbes_facteur` (C6, C7), `schema:chem_croquis_facteurs_controles` (C6),
  `schema:chem_croquis_trois_bechers` (C6), `preset:chem_ch1_facteurs_cinetiques` (C6).
- Rien pour C2, C3, C5, C8 ; aucune scène du cours (la banque ne lit pas `en_attente/`).

### Après

#### Scènes versées (URL du cours telles quelles, `scene:phys_ch10_cinetique/<slug>`)

- C1 : `trois-methodes`, `trempe`, `ballon-pression`
- C2 : `tableau-avancement`, `reactif-limitant` (simulation), `composition-date` (simulation)
- C3 : `titrage-diiode`, `pression-vers-x`, `volume-gaz`, `sigma-formule`, `sigma-baisse`, `sigma-droite`, `sigma-calcul` (simulation)
- C4 : `courbe-points`, `courbe-lecture` (simulation), `courbe-palier`
- C5 : `vitesse-definition`, `vitesse-tangente`, `vitesse-bareme`, `vitesse-concentration`, `national-2021-vitesse`
- C6 : `vitesse-diminue`, `vitesse-nulle`, `temperature-vitesse` (simulation)
- C7 : `t-demi-definition`, `t-demi-lecture`, `t-demi-pieges`, `t-demi-comparer` (simulation), `national-2021-sigma-t-demi`
- C8 : `fiche-bilan`

Toutes vérifiées avec `?lecture=auto` (elles se dessinent seules, sans erreur JS).

#### Créés

Croquis (`frontend/src/components/session/schemas/cours/phys_ch10_cinetique.ts`, courbes calculées) :
- `schema:phys_ch10_methodes_suivi` (C1) : trois panneaux peints, la trempe, le piège « sans trempe ».
- `schema:phys_ch10_tableau_avancement` (C2) : tableau, deux hypothèses, la plus petite, piège du coefficient 2.
- `schema:phys_ch10_sigma_vers_x` (C3) : droite σ(x), une mesure, x = 0,50 mmol.
- `schema:phys_ch10_tangente_quatre_gestes` (C5) : quatre gestes, tangente exacte à 8 min, v ≈ 0,92 mmol·L⁻¹·min⁻¹.
- `schema:phys_ch10_t_demi_quatre_courbes` (C7) : t₁/₂ sur x totale, x non totale, n(réactif), σ(t).
- `schema:phys_ch10_unites_redaction` (C8, C5, C3) : trois étapes du barème, conversions, exemple rédigé.

Pages (`frontend/public/media/simulations/banque/phys_ch10_cinetique/`) :
- `sim:phys_ch10_cinetique/tangente-glissante` (C5, C6) : on glisse M sur x(t), tangente et v recalculées.
- `anim:phys_ch10_cinetique/chocs-efficaces-temperature`, `-concentration`, `-temps` (C6) : entités peintes, chocs
  efficaces comptés ; la vue temps montre un histogramme (barres collées) qui baisse.

Les pages réutilisent sans les modifier `chimie/cinetique-tableau/{commun,exposants,deroule}.js` et `cin.css` du cours
(moteur du déroulé, peinture des sphères et du choc efficace, `Rendu.barre`) et `shared/lexique/lexique-maths.js`.

### Ce qui manque encore

- C4 : pas de croquis créé propre à la composition à une date (seules les scènes versées et le croquis existant).
- C1 : pas de visuel dédié au choix de la méthode selon la valeur de t₁/₂.
- C3 (pression) : pas de croquis légendé de la relation x = (P − P₀)·V/(R·T) ; seules les scènes du cours.
- Les entités A et B des chocs efficaces sont génériques : il n'existe pas d'objet « entité de réactif générique »
  dans le lexique visuel (`shared/lexique/`).

## Banque des visuels — phys_ch11_transformations_deux_sens (Transformations chimiques s'effectuant dans les deux sens)

Index : `backend/data/banque/phys_ch11_transformations_deux_sens.json` (`python tools/banque/verifier_index.py phys_ch11_transformations_deux_sens` → OK).
42 visuels : 0 existant relié, 32 scènes versées, 10 créations (3 pages au tableau, 7 croquis).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Brønsted : acide, base, couple, demi-équation, réaction | oui | non | équation de l'acide avec l'eau et couples demandés chaque année |
| C2 | pH ↔ [H₃O⁺], pH-mètre | oui | oui | premier calcul de presque tous les exercices ; 10^(−3,4) pris pour 3,4·10⁻⁴ |
| C3 | tableau, x_max, x_f, τ, totale/limitée | oui | oui | cœur du national ; confusion x_f / x_max, mL non convertis |
| C4 | deux sens (⇌), état d'équilibre, équilibre dynamique | oui | oui | idée fausse : « à l'équilibre la réaction s'arrête » |
| C5 | conductimétrie : σ → [H₃O⁺] → τ | oui | oui | unités (mS/m, mol/m³ → mol/L) |
| C6 | dilution et nature de l'acide | oui | oui | contre-intuitif : en diluant le pH monte ET τ augmente |
| C7 | rédaction national | oui | non | points de rédaction perdus (flèche simple, unité, relation) |

### Avant : ce que la banque avait déjà

Rien qui colle vraiment. `schema:chem_acides_bases` (Ka, pKa, titrage, Kb, tampon) et `schema:chem_esterification` (K = 4, rendements)
sortent du cadre de ce chapitre (constantes d'équilibre au chapitre suivant ; « tampon » hors programme) : non reliés.
Aucun preset ni modèle 3D de chimie.

### Après

#### Versées depuis les diapositives (origine `verse`, URL du cours telle quelle, ouvertes avec `?lecture=auto`, sans erreur JS)

- C1 : `scene:…/acide`, `base`, `couple`, `reaction`, `acide-eau`, `base-eau`
- C2 : `ph-definition`, `ph-calcul` (poignée pH), `phmetre`, `meme-concentration`
- C3 : `acide-eau`, `si-totale`, `tableau`, `x-max`, `x-f`, `taux`, `totale-hcl`, `relation-tau-ph`, `national-2021-relation`
- C4 : `double-fleche`, `etat-equilibre`, `dynamique`, `esterification`, `national-2017`
- C5 : `conductimetrie-ions`, `conductimetrie-relation`, `conductimetrie-calcul`, `national-2019`
- C6 : `meme-concentration`, `dilution-mesures`, `dilution-taux` (diluer.html), `nature-acide`, `national-2021-courbe`
- C7 : `tableau`, `relation-tau-ph`, `national-2017`, `national-2019`, `national-2021-relation`, `national-2021-courbe`, `bilan`

(préfixe complet : `scene:phys_ch11_transformations_deux_sens/<slug>`). Non versées : ouverture, carte, rappels des prérequis,
feuilles d'examen (`shared/examen/feuille.html`), diapositives du chapitre précédent.

#### Créées (origine `cree`)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch11_transformations_deux_sens/`, kit craie + `commun.js`/`deroule.js` du cours, lexique chimie) :
- `sim:phys_ch11_transformations_deux_sens/taux-ph-poignee` (C3, C2) — simulation : l'élève glisse le pH lu ; [H₃O⁺], x_f, x_max, τ (fraction), barres x_max/x_f collées, loupe 25 molécules ; à pH 2,0 τ = 1.
- `anim:phys_ch11_transformations_deux_sens/equilibre-compteurs` (C4) — animation : 25 molécules (τ = 0,040 = 1/25), un seul H₃O⁺ mais jamais le même ; anneaux vert (sens 1) / rose (sens 2), compteurs N₁, N₂, graphe constant ; les échanges continuent après la fin.
- `sim:phys_ch11_transformations_deux_sens/tau-dilution-nature` (C6) — simulation : courbes τ = f(C) calculées (HCl, HCOOH, CH₃COOH, couleurs du cours), poignée C le long de l'axe. pH au centième et τ exact (0,039 ; 0,12 ; 0,33 au lieu de 0,040 ; 0,13 ; 0,32 du cours, mesurés au dixième) pour que les points restent sur les courbes.

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch11_transformations_deux_sens.ts`) :
- `schema:phys_ch11_bronsted_couples` (C1), `schema:phys_ch11_ph_concentration` (C2), `schema:phys_ch11_methode_taux` (C3, C7),
  `schema:phys_ch11_equilibre_dynamique` (C4), `schema:phys_ch11_conductimetrie_chaine` (C5), `schema:phys_ch11_dilution_nature` (C6),
  `schema:phys_ch11_redaction_national` (C7).

Chaque compétence clé/difficile a au moins deux méthodes (croquis + animation/simulation/scène).

### Ce qui manque encore

- C5 : pas de simulation manipulable (poignée σ → τ) ; seulement scènes et croquis.
- C1 : pas de visuel pour la base de Brønsted avec l'eau en « exercice inverse » (trouver les couples d'une équation donnée).
- Une animation dédiée à la démonstration de α = 1 − τ (national 2023 N) : seulement la scène `avancement.html?vue=proportion` du cours (non versée).
- `python tools/generate_schema_catalog.py` à lancer (coordinateur) pour inscrire les 7 croquis au catalogue.

### Signalé

- `exposants.js` (dossier du cours) court-circuite la notation fraction `⟦num|dén⟧` du kit dès qu'une chaîne contient un exposant.
  Contourné localement dans `banque/phys_ch11_transformations_deux_sens/ajouts.js` ; à reporter dans `exposants.js` si d'autres pages en ont besoin.
- `tools/banque/apercu.mjs` capture sur fond blanc les pages qui imposent `background: transparent !important` (tds.css) : la craie blanche y paraît pâle.
  J'ai fait mes contrôles avec une copie locale qui force le fond sombre (`setProperty(..., 'important')`).

## Banque des visuels — phys_ch12_etat_equilibre (État d'équilibre d'un système chimique)

Index : `backend/data/banque/phys_ch12_etat_equilibre.json` (`python tools/banque/verifier_index.py phys_ch12_etat_equilibre` → OK).
44 items : 0 déjà dans la banque, 32 scènes versées depuis le cours, 12 créées (9 croquis, 2 simulations, 1 animation).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Écrire Qr (eau et solides absents, exposants, sans unité) | oui | oui | tous les ans ; eau/solide dans Qr, coefficient devant, unité |
| C2 | Qr,i (mélange), Qr évolue jusqu'à l'équilibre | oui | oui | 2017 N, 2020 R ; oubli du volume total |
| C3 | Qr,éq à partir du pH et du tableau | oui | oui | 2017 N ; [AH]éq remplacé par C |
| C4 | K = Qr,éq ne dépend que de T ; inverse 1/K | oui | non | QCM / vrai-faux réguliers |
| C5 | K = C·τ²/(1 − τ), pH-métrie et conductimétrie | oui | oui | 2019 N, 2021 N, 2022 R ; démonstration, mol/m³ → mol/L |
| C6 | τ dépend de K et de C ; la dilution augmente τ, pas K | oui | oui | confusion τ / K |
| C7 | Rédiger un exercice du national | oui | non | méthode attendue partout |

### Avant

Rien dans la banque ne collait vraiment : `chem_acides_bases` (schema_catalog) parle de pH et de titrage, pas de Qr ni de K ;
aucun preset ni modèle 3D sur ce chapitre. Les pages du cours (`chimie/etat-equilibre-tableau/`) n'étaient pas dans la banque.

### Après

**Versées** (`scene:phys_ch12_etat_equilibre/<slug>`, URL du cours avec `?vue=`, toutes vérifiées avec `?lecture=auto`, aucune erreur JS) :
- C1 : definition, forme-generale, eau-solvant, solides, sans-unite, national-2017-pile
- C2 : qr-initial, melange, qr-au-cours (simulation), national-2017-pile, national-2020-melange
- C3 : concentrations-eq, qr-eq, expression-c-ph, national-2017-qreq
- C4 : trois-concentrations, partir-des-produits, constante-k, reaction-inverse, diluer-bilan, national-2017r-courbe
- C5 : k-c-tau, national-2021, national-2022-base, conductimetre, sigma-vers-k, national-2019-q4, national-2019-q5
- C6 : dilution-tau, nature-acide, courbe-tau-c (simulation), diluer-bilan, trois-concentrations
- C7 : bilan, carte + les nationaux ci-dessus

**Créées** :
- Croquis (`frontend/src/components/session/schemas/cours/phys_ch12_etat_equilibre.ts`) :
  `schema:phys_ch12_croquis_qr_recette` (C1), `schema:phys_ch12_croquis_qr_pieges` (C1, C7),
  `schema:phys_ch12_croquis_qri_melange` (C2), `schema:phys_ch12_croquis_qreq_ph` (C3),
  `schema:phys_ch12_croquis_k_temperature` (C4), `schema:phys_ch12_croquis_k_c_tau` (C5),
  `schema:phys_ch12_croquis_conductimetrie` (C5), `schema:phys_ch12_croquis_tau_facteurs` (C6, courbes τ(C) calculées),
  `schema:phys_ch12_croquis_rediger_national` (C7).
- Pages (`frontend/public/media/simulations/banque/phys_ch12_etat_equilibre/`) :
  `sim:phys_ch12_etat_equilibre/qr-vers-k` (C2, C4 : poignée Qr,i, Qr(t) calculé finit sur K),
  `sim:phys_ch12_etat_equilibre/concentrations-equilibre` (C3, C6, C4 : barres à l'échelle de C, poignée C),
  `anim:phys_ch12_etat_equilibre/dilution-de-pres` (C6, C5 : deux loupes de 25 molécules, comptage allumé).
  Elles réutilisent les scripts du cours (`commun.js`, `deroule.js`, `exposants.js`) sans les modifier.

### Ce qui manque encore

- Pas d'animation « trier les espèces » (aq / l / s) au-delà des scènes du cours pour C1.
- Pas de visuel dédié à la pH-métrie d'une base (seule la scène 2022 R).
- Pas de modèle 3D.
- `ajouts.js` (local) : fonction `Fraction` — dans ce dossier, `exposants.js` intercepte `Craie.texte` dès qu'un exposant est
  présent et la notation `⟦num|dén⟧` n'est plus lue (elle s'écrit telle quelle). À corriger dans le kit partagé.

## Banque des visuels — phys_ch13_acides_bases (Transformations associées aux réactions acido-basiques)

Index : `backend/data/banque/phys_ch13_acides_bases.json` (52 items ; `python tools/banque/verifier_index.py phys_ch13_acides_bases` → OK).

### Compétences

| id | clé | difficile | pourquoi |
|---|---|---|---|
| C1 Ke, pKe, acide/neutre/basique, [HO⁻] = Ke/[H₃O⁺] | oui | non | sert dans presque chaque exercice du national |
| C2 pH d’une base, τ d’une base par Ke | oui | oui | erreur classique τ = 10^(−pH)/C |
| C3 Ka, pKa, mesure, Ka = Ke/Qr,éq | oui | non | demandé presque chaque année |
| C4 comparer deux acides / deux bases | non | oui | règle inversée pour les bases |
| C5 K = Ka₁/Ka₂ = 10^(pKa₂ − pKa₁) | non | oui | quel Ka en haut |
| C6 prédominance, distribution, indicateur | oui | oui | tombe chaque année ; confusions de côté |
| C7 dosage, équivalence, C_A·V_A = C_B·V_BE | oui | non | cœur de l’exercice de chimie |
| C8 exploiter la courbe de dosage | oui | oui | lectures graphiques (E à pH 7, pKa mal lu) |
| C9 rédiger comme le barème | non | non | transversal |

### Avant

Un seul visuel de la banque touchait le chapitre : `schema:chem_acides_bases`. **Non relié** : sa courbe de titrage est dessinée à la main (Bézier) et DESCEND (pH qui baisse quand on verse la base), et il parle de « tampon » (hors cadre, `perimetre.json`). Aucun preset, aucun modèle 3D du chapitre.

### Après

**Versés (38 scènes du cours, `origine: verse`)**, pages de `chimie/acides-bases-tableau/` avec leur `?vue=` : autoprotolyse, ke-mesures, solutions, calcul-ho (C1) ; ph-soude, ammoniac, taux-base, national-2022r-methylamine (C2) ; ka-definition, pka, mesure-pka, ka-ammonium (C3) ; comparer-acides, comparer-bases, axe-pka (C4) ; k-reaction, k-puissance, k-totale (C5) ; relation-ph-pka, domaines, distribution, indicateur, zones-virage (C6) ; montage-dosage, reaction-dosage, equivalence (C7) ; courbe-dosage, tangentes, derivee, ph-equivalence, demi-equivalence, choix-indicateur, dosage-base, conductimetrie, national-2018n-tangentes, national-2025r-distribution (C8) ; fiche, carte (C9). Ids : `scene:phys_ch13_acides_bases/<slug>`. Vérifié : elles se dessinent seules avec `?lecture=auto`.

**Créés — simulations** (`frontend/public/media/simulations/banque/phys_ch13_acides_bases/`, toutes calculées) :
- `sim:phys_ch13_acides_bases/dosage-manipulable` (C7, C8) — poignée V_B : courbe, burette, pH-mètre, quantités en barres (acide restant, A⁻ formé, HO⁻ en excès).
- `sim:…/distribution-couple`, `sim:…/distribution-bbt` (C6, C8) — curseur pH : pourcentages, rapport 10^(pH − pKa), espèce prédominante ; BBT : zone de virage et couleur du tube.
- `sim:…/comparer-acides`, `sim:…/comparer-bases` (C4, C3, C2) — on glisse deux pKa : pH et τ recalculés.
- `sim:…/ke-curseur`, `sim:…/ke-soude` (C1, C2) — échelle en puissances de dix : les barres [H₃O⁺] et [HO⁻] font toujours 14 crans ; soude : [HO⁻] = C.

**Créés — croquis** (`frontend/src/components/session/schemas/cours/phys_ch13_acides_bases.ts`) :
`schema:phys_ch13_ke_deux_echelles` (C1), `schema:phys_ch13_taux_base` (C2), `schema:phys_ch13_predominance` (C6), `schema:phys_ch13_courbe_dosage` (C8, C7 ; courbe calculée, tangentes calculées), `schema:phys_ch13_equivalence` (C7), `schema:phys_ch13_comparer` (C4), `schema:phys_ch13_k_deux_couples` (C5).

### Ce qui manque encore

- C5 : pas de simulation à manipuler (K en glissant deux couples sur l’axe des pKa).
- C8 : pas de simulation σ = f(V) à manipuler, ni de dosage d’une base par un acide à manipuler.
- C3 : pas de croquis « Ka = Ke/Qr,éq pour une base ».
- La burette n’existe pas dans le lexique commun : copie locale dans `ajouts.js` (à verser dans `lexique-chimie.js`).
- `python tools/generate_schema_catalog.py` reste à lancer (coordinateur).

## Banque des visuels : svt_ch1_reactions_responsables_liberation_energie (05/12/2026)

Index : `backend/data/banque/svt_ch1_reactions_responsables_liberation_energie.json` (54 items, `verifier_index.py` : OK).

### Compétences
| id | clé | difficile | pourquoi |
|---|---|---|---|
| C1 ATP (hydrolyse, phosphorylation) | oui | non | restitution presque chaque année |
| C2 ExAO levures : respiration / fermentation | oui | oui | document fréquent ; les élèves déduisent sans décrire |
| C3 Glycolyse | oui | non | réaction globale ; piège du gain net 4 − 2 |
| C4 Mitochondrie, lieux des étapes | oui | non | schéma à légender ; confusion des lieux |
| C5 Matrice : acétyl-CoA, Krebs | oui | oui | comptages, oubli du × 2 |
| C6 Chaîne respiratoire, inhibiteur | oui | oui | cœur du national, la notion la plus difficile |
| C7 Fermentations comparées | oui | non | piège du CO2 en fermentation lactique |
| C8 Bilans et rendements | oui | oui | 38 ATP, 40,5 % / 2,13 % |
| C9 Exploiter un document | oui | oui | décrire avec valeurs, puis déduire |
| C10 Schéma de synthèse, tableau | non | non | révision |

### Avant : existants reliés (18)
Croquis `svt_croquis_atp_adp`, `_experience_levures`, `_glycolyse`, `_mitochondrie`, `_cellule_mitochondrie`, `_krebs`,
`_respiration_fermentation`, `_bilan_respiration` ; presets `svt_ch1_cycle_atp`, `_levures_exao`, `_glycolyse_etapes`,
`_ultrastructure_mitochondrie`, `_pyruvate_acetyl_coa`, `_vesicules_atp_synthase`, `_flux_protons`, `_fermentations_photos`,
`_rendement_energetique` ; modèle 3D `mitochondrion`.
Écartés (hors programme) : `svt_croquis_chaine_respiratoire` (complexes I, III, IV), `svt_chaine_respiratoire` et
`svt_cycle_krebs` de schemas_svt.ts (complexes, ubiquinone, citrate, GTP…), preset `svt_ch1_krebs_detaille` (GTP).

### Après
#### Versées depuis les diapositives (29, `scene:svt_ch1_reactions_responsables_liberation_energie/<slug>`)
atp, glucose-energie, exao-levures, national-levures, taxi-nad, glycolyse, mitochondrie, mitochondrie-construire,
exao-mitochondries, glucose-marque, pyruvate, krebs, exao-pulse-o2, chaine, chaine-cyanure, vesicules, chaine-examen,
chaine-construire, fermentation-lactique, fermentation-alcoolique, compteur-atp, rendement, comparer, national-sportifs,
national-restitution, national-reactions, chaine-en-panne, synthese, carte.
URL du cours avec `?vue=` et les autres paramètres, **sans `depart=`** : le kit ne lance pas `?lecture=auto` quand
`depart` est présent (`depart=0` donnerait un tableau vide). Toutes vérifiées avec `?lecture=auto` (elles se dessinent).
`bilan.html` non versée (en lecture auto elle finit sur « Ta page », vide hors séance).

#### Créées (7)
- `schema:svt_ch1_lib_localisation_etapes` (C4, C3, C5, C6, C10) : cellule et mitochondrie peintes, pastilles 1–4, étape → lieu.
- `schema:svt_ch1_lib_chaine_quatre_temps` (C6) : les quatre temps de la chaîne numérotés, membrane peinte.
- `schema:svt_ch1_lib_pieges` (C3–C7) : six erreurs fréquentes, faux en rose / juste en vert.
- `schema:svt_ch1_lib_fermentations_comparees` (C7, C10) : deux colonnes, réactions globales, ce qui est commun.
- `anim:…/compteur-matrice` (C5, C8) : un acide pyruvique suivi, chaque sortie comptée en s'allumant, puis × 2.
- `anim:…/barrage-protons` (C6, C9) : analogie du barrage ; sans O2 (ou cyanure) les niveaux s'égalisent, plus d'ATP.
- `sim:…/lire-courbe-exao` (C2, C9) : curseur glissé sur l'enregistrement : lectures, phase, description puis déduction.

### Ce qui manque encore
- Une simulation manipulable pour C8 (calcul guidé du rendement avec les données d'un énoncé).
- Un croquis du tableau comparatif respiration / fermentation au format du bac (C10).
- Équations écrites sans états physiques, comme au bac SVT et dans le cours (la règle « (aq), (l)… » vise la chimie).

## Banque des visuels : svt_ch2_role_muscle_strie_squelettique (Rôle du muscle strié squelettique)

Index : `backend/data/banque/svt_ch2_role_muscle_strie_squelettique.json` (50 items ; `python tools/banque/verifier_index.py svt_ch2_role_muscle_strie_squelettique` → OK).

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Lire un myogramme (secousse : 3 phases, amplitude, durées) | oui | non | lu dans presque tous les sujets |
| C2 | Intensité (seuil, recrutement), fréquence (fusion, tétanos), fatigue | oui | oui | confusion fusion incomplète / complète, tétanos imparfait / parfait ; c'est la phase où tombe l'excitation suivante qui compte |
| C3 | Phénomènes thermiques et chimiques | oui | non | chaleur initiale / retardée, dosages : à relier à la régénération de l'ATP |
| C4 | Organisation du muscle jusqu'au sarcomère, légende | oui | non | restitution fréquente (légender) |
| C5 | Sarcomère relâché / contracté, glissement | oui | oui | piège : les filaments ne raccourcissent pas, la bande A ne change pas |
| C6 | ATP et Ca²⁺ nécessaires, mécanisme de la contraction | oui | oui | ordre des étapes, double rôle de l'ATP (hydrolyse / détachement) |
| C7 | Voies de régénération de l'ATP (équations, comparaison) | oui | non | restitution chaque année |
| C8 | Effort, fibres, voie bloquée → voie dominante | oui | oui | exploitation de documents, raisonner en voie dominante |
| C9 | Raisonner sur un document comme à l'épreuve | oui | oui | toute l'épreuve |

### Avant : visuels déjà dans la banque, reliés (13)

- C4 : `schema:svt_croquis_hierarchie_muscle`, `schema:svt_muscle_sarcomere` (aussi C5), `schema:svt_fibre_musculaire`, `modele3d:muscle_excitation_contraction` (aussi C6).
- C5 : `preset:svt_ch1_glissement_sarcomere`.
- C6 : `preset:svt_ch1_couplage_excitation_contraction`, `preset:svt_ch1_cycle_actomyosine`, `schema:svt_croquis_cycle_actomyosine`, `preset:svt_ch1_cycle_atp` (aussi C7).
- C3 : `preset:svt_ch1_chaleurs_muscle`, `schema:svt_croquis_chaleurs_muscle`.
- C7/C8 : `preset:svt_ch1_filieres_effort`, `schema:svt_croquis_filieres_muscle`.
- Écartés : `schema:svt_croquis_myogrammes` et `preset:svt_ch1_myogrammes` (termes hors cours, « sommation », « tétanos incomplet/complet » ; courbes dessinées à la main, tétanos imparfait irrégulier) — remplacés par le croquis calculé `svt_ch2_croquis_reponses_intervalle`.

### Après : scènes versées du cours (29, `scene:svt_ch2_role_muscle_strie_squelettique/…`)

- C1 : `myographe-montage` (scène), `myographe-secousse` (animation).
- C2 : `intensite`, `sommation-deux`, `sommation-serie`, `sommation-nomme` (simulations), `sommation-fatigue` (animation).
- C3 : `chaleur` (simulation, aussi C7), `consommation` (scène).
- C4 : `structure`, `sarcomere-construire`, `calcium-molecules` (animations), `sarcomere-etiquettes` (simulation).
- C5 : `sarcomere-contraction` (simulation).
- C6 : `exigences`, `atpase` (scènes), `calcium-acces`, `cycle`, `cycle-etapes` (animations).
- C7/C8 : `voies` (simulation), `national-trois-voies`, `national-intensite`, `inhibiteurs` (scènes).
- C8/C9 : `national-fibres`, `national-chaine`, `national-nageurs`, `national-entraine` (animations : correction jouée sur la figure), `enonce-2016` (feuille d'examen), `carte`.

### Après : créations (8)

Pages au tableau (`frontend/public/media/simulations/banque/svt_ch2_role_muscle_strie_squelettique/`, réutilisent `commun.js`, `recit.js`, `myogramme.js` du cours et `lexique-muscle.js`) :
- `sim:svt_ch2_role_muscle_strie_squelettique/lire-myogramme` (C1, simulation) : curseur à glisser sur la secousse ; t, amplitude, phase ; dents de 0,01 s comptées en s'allumant ; bilan et piège.
- `anim:svt_ch2_role_muscle_strie_squelettique/pourquoi-fusion` (C2, animation) : trois cas superposés (Δ = 0,15 / 0,07 / 0,03 s), phase de S1 où tombe S2 allumée, secousses seules en pointillés.
- `anim:svt_ch2_role_muscle_strie_squelettique/chaine-contraction` (C6, C9, animation) : chaîne causale en 8 cases peintes, cycle, pannes sans Ca²⁺ / sans ATP.

Croquis SVG (`frontend/src/components/session/schemas/cours/svt_ch2_role_muscle_strie_squelettique.ts`, courbes calculées avec le modèle du cours) :
- `schema:svt_ch2_croquis_secousse_legendee` (C1)
- `schema:svt_ch2_croquis_reponses_intervalle` (C2)
- `schema:svt_ch2_croquis_sarcomere_relache_contracte` (C5, C4)
- `schema:svt_ch2_croquis_etapes_contraction` (C6)
- `schema:svt_ch2_croquis_trois_voies_atp` (C7, C8)

### Ce qui manque encore

- C3 : pas de création propre (couvert par `chaleur`, `consommation` et l'existant) ; un croquis des dosages avant/après manque.
- C8 : une simulation « effort → voie dominante » avec intensité ET durée réglables (la page `voies` ne règle que la durée).
- C9 : un croquis « méthode : décrire / comparer / déduire » générique.
- Les équations biologiques sont écrites sans états physiques, comme dans le cours.
- Lancer `python tools/generate_schema_catalog.py` pour que les 5 croquis entrent au catalogue.

## Banque des visuels : svt_ch3_notion_information_genetique (Notion de l'information génétique)

Index : `backend/data/banque/svt_ch3_notion_information_genetique.json` (`python tools/banque/verifier_index.py svt_ch3_notion_information_genetique` → OK).
39 visuels : 30 versés depuis les diapositives du cours, 9 créés (5 croquis, 2 animations, 2 simulations).

### Compétences

| Id | Compétence | Clé | Difficile | Pourquoi |
|---|---|---|---|---|
| C1 | Localiser l'information génétique dans le noyau (amibe, acétabulaire, Gurdon) | non | non | raisonnement simple « le caractère suit le noyau », rarement au cœur d'un exercice |
| C2 | Chromatine, chromosome, chromatide | oui | oui | QCM de restitution (national 2018 R) ; confusion chromatide / chromosome |
| C3 | Cycle cellulaire, courbe de la quantité d'ADN, durée d'une phase | oui | oui | la courbe q → 2q → q et le calcul des durées tombent souvent ; doublement placé à tort pendant la mitose |
| C4 | Phases de la mitose, schéma 2n = 4 | oui | oui | photo et schéma chaque année ; erreurs sur le nombre de chromosomes en anaphase |
| C5 | Transformation bactérienne (Griffith, Avery) | non | oui | raisonnement en plusieurs étapes, principe transformant mal compris |
| C6 | Composition et structure de l'ADN, Chargaff | oui | oui | brin complémentaire, 5′/3′, pourcentages de bases (piège A + T = 50 %) |
| C7 | Réplication semi-conservative (Meselson-Stahl, thymidine) | oui | oui | la notion la plus difficile ; schémas des brins par génération (national 2017 R) |
| C8 | Rédiger comme le barème | oui | non | décrire avec les valeurs, expliquer, schéma titré et légendé |

### Avant : ce que la banque avait déjà

- `schema:svt_adn_structure` et `schema:svt_mitose` (schemas_svt.ts) existent mais ne sont **pas reliés** : couleurs des bases différentes du lexique (A vert, T orange… au lieu de A rouge, T jaune, C bleu, G vert), et la mitose est pauvre (métaphase à 3 traits, étiquettes qui débordent des cellules, télophase en cercles superposés).
- Aucun preset ni modèle 3D du chapitre. Les scènes du cours (`en_attente/`) n'étaient pas dans la banque.

### Après

#### Versés depuis le cours (30, `scene:svt_ch3_notion_information_genetique/<slug>`, URL du cours telle quelle)

Tous vérifiés avec `?lecture=auto` (ils se dessinent seuls, sans erreur JS).

- C1 : `amibe`, `acetabulaire`, `greffe`, `gurdon` (animations), `trois-experiences` (scène).
- C2 : `noyau-chromatine`, `condensation` (animations), `feulgen`, `qcm-metaphase` (scènes).
- C3 : `cycle`, `courbe-adn` (animations), `decrire-courbe`, `durees` (scènes).
- C4 : `mitose-animale`, `mitose-vegetale` (animations), `photo-oignon` (scène), `legender-anaphase` (simulation).
- C5 : `griffith` (animation), `avery` (scène).
- C6 : `adn-construire` (animation), `chargaff` (scène), `brin-complementaire`, `legender-adn` (simulations).
- C7 : `meselson`, `thymidine`, `replication` (animations), `meselson-predictions`, `thymidine-document` (scènes), `legender-replication` (simulation).
- C8 : `bilan` (scène), et les scènes d'examen ci-dessus.

#### Créés (9)

| Id | Méthode | Compétences | Ce qu'il fait autrement |
|---|---|---|---|
| `schema:svt_ch3_croquis_chromatine_chromosome` | croquis | C2 | les trois aspects du même ADN côte à côte ; règle « 1 centromère = 1 chromosome » ; piège en rose |
| `schema:svt_ch3_croquis_courbe_adn` | croquis | C3 | courbe CALCULÉE q → 2q → q sur les bandes des phases, aspect du chromosome au-dessus |
| `schema:svt_ch3_croquis_mitose_2n4` | croquis | C4, C8 | les quatre phases 2n = 4 légendées comme le schéma attendu au bac |
| `schema:svt_ch3_croquis_adn_chargaff` | croquis | C6 | fragment d'ADN légendé (nucléotide, 5′/3′, liaisons H) + calcul de Chargaff en vraie fraction |
| `schema:svt_ch3_croquis_thymidine_chromatides` | croquis | C7, C8 | brins de chaque molécule et chromatides marquées sur deux cycles |
| `anim:…/parcours-chromosome` | animation | C2, C3, C4 | un seul chromosome suivi de G1 à la télophase, nombre de chromatides et mini-courbe d'ADN en direct |
| `anim:…/duree-phases-compter` (`duree-phases.html?vue=compter`) | animation | C3 | 40 cellules allumées une à une par phase, puis durée = (n/N) × T |
| `sim:…/duree-phases` (`?vue=regler`) | simulation | C3 | pourcentages et durée du cycle à glisser, durées recalculées (départ : T = 24 h, G2 25 % → 6 h) |
| `sim:…/meselson-generations` | simulation | C7 | génération n à glisser (0 à 4) : 2ⁿ molécules, bandes du tube aux densités du cours, proportions |

Pages : `frontend/public/media/simulations/banque/svt_ch3_notion_information_genetique/` ; elles réutilisent `commun.js`, `etapes.js` et `Etapes.Peint` du cours (même dessin des cellules, noyaux, chromosomes, brins). Croquis : `frontend/src/components/session/schemas/cours/svt_ch3_notion_information_genetique.ts`.

### Ce qui manque encore

- C6 : une simulation « pourcentage de C à glisser → A, T, G recalculés (barres collées) » n'a pas été faite.
- C5 : pas de création (deux scènes du cours seulement) ; un croquis bilan Griffith + Avery serait utile.
- C1 et C8 : pas de création (les scènes du cours suffisent pour l'instant).
- `schema:svt_mitose` et `schema:svt_adn_structure` (schemas_svt.ts) contredisent le lexique : à refaire ou à retirer.

## Banque des visuels — svt_ch4_relation_gene_proteine (Relation gène – protéine)

Index : `backend/data/banque/svt_ch4_relation_gene_proteine.json` (43 items : 1 existant, 31 versés, 11 créés).
`python tools/banque/verifier_index.py svt_ch4_relation_gene_proteine` → OK.

### Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Définir caractère, gène, allèle, mutation | oui | non | restitution presque chaque année |
| C2 | Relation caractère – protéine (documents) | oui | non | 1re question de l’exercice national (drépanocytose, albinisme, LDL, AChE) |
| C3 | ARN et expériences de marquage | non | oui | autoradiographies mal lues (lieu de synthèse ARN / protéines) |
| C4 | Transcription, écrire l’ARNm | oui | oui | demandé chaque année ; T laissés, complément du mauvais brin, sens 5’→3’ |
| C5 | Utiliser le code génétique | oui | oui | lecture avant AUG, mauvaise case, stop traduit |
| C6 | Étapes de la traduction, schéma bilan | oui | non | nommer les étapes, légender, construire le schéma |
| C7 | Signification génétique d’une mutation | oui | oui | cœur du national ; décalage du cadre mal compris |
| C8 | Rédiger comme le barème | oui | oui | chaîne mutation → codon → acide aminé → protéine → caractère |

### Avant (existant dans la banque)

- `schema:svt_adn_structure` (C1) — relié.
- `schema:svt_transcription_traduction` **non relié** : il mentionne « ARN pré-messager → ARNm mature » (maturation, hors programme d’après `perimetre.json`) et ses textes font 10–11 px.
- Aucun preset ni modèle 3D de génétique.

### Après

#### Versés depuis les diapositives (31, `scene:svt_ch4_relation_gene_proteine/<slug>`)
Tous ouverts seuls avec `?lecture=auto`, sans erreur JS.
- C1 : rappel-adn, locus-alleles, mutation-nouvel-allele
- C2 : proteine-chaine, drepanocytose-sang, drepanocytose-molecule, trois-echelles, albinisme, beadle-tatum, document-ldl
- C3 : adn-arn, marquage-uracile (sim.), marquage-acides-amines (sim.), synthese-in-vitro
- C4 : transcription, brins-transcrit-non-transcrit (sim.), arbre-de-noel, arnm-sort-du-noyau
- C5 : codons-trois-lettres, tableau-code-genetique (sim.), proprietes-code, nirenberg
- C6 : traduction-etapes, polysome, trois-schemas, schema-bilan, construire-schema (sim.)
- C7 : mutations-types (sim.), moustiques-sequences
- C8 : lignes-bareme, phrase-origine (+ drepanocytose-molecule, trois-echelles, schema-bilan, moustiques-sequences)

#### Créés (11)
Pages (`frontend/public/media/simulations/banque/svt_ch4_relation_gene_proteine/`, moteur `etapes.js` du cours + lexique génétique) :
- `sim:…/ecrire-arnm-transcrit` et `sim:…/ecrire-arnm-non-transcrit` (C4) — `ecrire-arnm.html?vue=transcrit|non_transcrit` : poignée à glisser le long du gène, l’ARNm s’écrit jusqu’à elle ; toucher une base la change.
- `anim:…/traduire-arnm` (C5) — chercher AUG, codons comptés, perles calculées, arrêt au stop, pièges.
- `anim:…/comparer-alleles` (C7, C8) — drépanocytose : comparaison triplet par triplet, puis chaîne gène → caractère et phrase du barème.

Croquis (`frontend/src/components/session/schemas/cours/svt_ch4_relation_gene_proteine.ts`, séquences calculées) :
- `schema:svt_ch4_deux_chemins_arnm` (C4), `schema:svt_ch4_methode_traduire_arnm` (C5),
  `schema:svt_ch4_consequences_mutations` (C7), `schema:svt_ch4_traduction_legendee` (C6),
  `schema:svt_ch4_transcription_traduction_comparees` (C4, C6), `schema:svt_ch4_chaine_origine_genetique` (C8, C2),
  `schema:svt_ch4_lire_marquage` (C3).
- Ils n’apparaîtront dans la banque qu’après `python tools/generate_schema_catalog.py`.

### Ce qui manque encore
- Un croquis des définitions (gène / allèle / locus) pour C1, et un croquis initiation / terminaison (seule l’élongation est légendée).
- Une simulation « insertion » dédiée (le décalage est couvert par mutation.html et le croquis des conséquences).
- Pas de modèle 3D du ribosome.

