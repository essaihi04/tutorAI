# Élève testeur n° 2 — le clavier de réponse du mode exercice (11/12/2026)

> Étape 1 : le constat. Étape 2 : le nouveau clavier. Étape 3 : la revérification (plus bas).

## Comment j'ai testé

- PC local faible, sans backend. Les `node_modules` du projet étaient vides et l'installation (`npm ci`) a été refusée :
  la page d'exercice **réelle** (`pages/ExercicePage.tsx`, celle de la route `/dev/exercices/:id`) a été montée par un
  petit banc hors dépôt (esbuild + React 18 + Tailwind 3 d'un autre projet ; seuls `services/api`, `CoursePlayer` et
  `ProchaineEtape` remplacés par des bouchons). Les vrais composants du clavier tournent tels quels.
- Navigateur Chromium sans écran (Playwright), aux deux tailles : téléphone en paysage **724×350** et ordinateur **1366×768**.
- **48 réponses attendues** tapées par de vrais clics : 12 en maths, 12 en physique, 12 en chimie, 12 en SVT, prises
  dans la banque d'exercices, réparties sur tous les chapitres, celles qui ont le plus de symboles. Ce qui s'écrit au
  clavier du téléphone (lettres, chiffres, `= + - / ( )`) est tapé ; chaque symbole est cherché sur le clavier d'écran
  (onglet, section, défilement, touche : chaque appui compte pour un geste).
- Recensement par script de **3 830 questions** : exercices et questions des 23 cours servis (42), banque d'exercices
  (1 838), corrections des examens nationaux 2016-2026 (1 950). Pour chaque réponse attendue : ses symboles, s'ils sont
  au clavier, en combien de gestes.

## Où l'élève écrit, et quel clavier il a

| Écran | Champ | Clavier | Matière / chapitre pris en compte ? |
|---|---|---|---|
| Exercice (banque) | `ChampReponse` (copie lignée) | flottant `ClavierFlottant` | « physique-chimie » pour la physique ET la chimie ; pas le chapitre |
| Exercice → « Ma copie » | zones de texte | `Touches` + pistes brutes | idem |
| Lecteur de cours, mémoire | `ChampReponse` | flottant | physique-chimie (chimie = onglet Physique d'abord) |
| Question au professeur (cours) | zone de texte | `ClavierScientifique` sous le champ | sans matière : 4 onglets |
| Mode libre, réponse au tableau | `ChampReponse` | `ClavierScientifique` sous le champ | sans matière : 4 onglets |
| Examens (entraînement, réel, mode libre) | `AnswerInput` | **son propre panneau** de 48 touches | non : le même pour toutes les matières |

Deux claviers différents ; l'onglet ouvert à l'ouverture est le dernier utilisé, jamais celui du chapitre.

## Ce que j'ai vu (avant)

1. **Il faut trouver le clavier.** Sur la page d'exercice il ne s'ouvre pas seul : « ⌨ Symboles » est la 5ᵉ petite
   pastille (12 px) sous le champ.
2. **Deux étages de navigation** : onglet (Physique / Chimie) puis section (Rédiger, Lettres grecques, Opérations,
   Exposants, Indices, Unités, Vecteurs). Les noms de section sont en **12 px**, en pastilles de 24 px de haut.
3. **Téléphone en paysage** : le clavier ne montre que les pistes ; onglets et touches sont plus bas, il faut faire
   défiler le panneau ; la page elle-même défile (en-tête sur deux lignes, énoncé, puis la copie) : la question et le
   champ ne sont **jamais visibles ensemble à l'ouverture** (0 fois sur 36 en physique, chimie, SVT ; 2 sur 12 en maths).
4. **La chimie ouvre l'onglet Physique** ; les indices de la chimie s'arrêtent à ₆ (C₈H₁₈ impossible).
5. **Pistes qui donnent la réponse** : des pistes préparées écrivent la relation ou l'équation entière
   (« [HO⁻] = C », « supposons 0 ≤ uₙ ≤ 3 », « 2I⁻(aq) → I₂(aq) + 2e⁻ »). Elles rendent la saisie rapide… parce
   que la réponse est sur la touche.
6. **Le panneau des examens** n'a aucun indice (₀₁₂ₙ), ni ℝ ℕ ∈, ni vecteur, ni τ, ni flèche de vecteur ;
   touches de 32 px, titres en 12 px.

## Les chiffres (avant)

### Banc : 48 réponses tapées (page d'exercice réelle)

| Matière | Gestes à l'écran (ordinateur) | Gestes (téléphone) | Symboles introuvables | Question + champ visibles à l'ouverture (téléphone) |
|---|---|---|---|---|
| Maths (12) | 199 (16,6 / réponse) | 279 (23,2) | 20 dans 6 réponses : α · ⁰ ¹ ⁴ ⁵ ⁺ ↦ ∛ | 2 / 12 |
| Physique (12) | 272 (22,7) | 341 (28,4) | 12 dans 2 réponses : ᴬ ₈ ₋ | 0 / 12 |
| Chimie (12) | 353 (29,4) | 423 (35,2) | 0 | 0 / 12 |
| SVT (12) | 99 (8,2) | 114 (9,5) | 4 dans 2 réponses : ¹ ⁴ ⁵ | 0 / 12 |

Plus petit texte du clavier : 12 px. Plus petite touche : 32 px au téléphone.

### Recensement : 3 830 questions

| Source / matière | Questions avec symboles | Réponses où il manque un symbole | Symboles introuvables / total |
|---|---|---|---|
| Exercices maths | 468 | 172 | 386 / 3 271 |
| Exercices physique | 573 | 74 | 157 / 4 561 |
| Exercices chimie | 322 | 33 | 50 / 3 167 |
| Exercices SVT | 199 | 92 | 357 / 978 |
| Examens maths | 805 | 653 | 5 838 / 12 021 |
| Examens physique | 478 | 449 | 4 386 / 8 104 |
| Examens chimie | 229 | 203 | 1 866 / 2 984 |
| Examens SVT | 196 | 119 | 526 / 1 087 |

Les plus manquants : aux examens ₙ (769), ˣ (660), flèche de vecteur (583), ⁻ (361), ₁ (300) en maths ;
· (547), ⁻ (468), ₀ (385), ₁ (343), τ (234) en physique ; aux exercices SVT ₂ (187), ₆ (40), ₃ (32) ;
aux exercices physique ½ (63), ₈ (37), ∞ (20).

### Images (avant)

| | Ordinateur 1366×768 | Téléphone 724×350 |
|---|---|---|
| Maths | ![](images/avant_maths_1366x768.jpg) | ![](images/avant_maths_724x350.jpg) |
| Physique | ![](images/avant_physique_1366x768.jpg) | ![](images/avant_physique_724x350.jpg) |
| Chimie | ![](images/avant_chimie_1366x768.jpg) | ![](images/avant_chimie_724x350.jpg) |
| SVT | ![](images/avant_svt_1366x768.jpg) | ![](images/avant_svt_724x350.jpg) |

---

## Le nouveau clavier (étape 2)

Un seul composant de touches (`Touches`, dans `components/course/ClavierScientifique.tsx`) sert partout :
clavier flottant de l'exercice et du cours, clavier sous le champ, « Ma copie », et le panneau des examens
(`AnswerInput`, qui avait son propre jeu de 48 touches). Les jeux de touches sont dans un fichier pur et testé :
`components/course/clavierTouches.ts`.

1. **Il s'adapte à la matière.** La chimie n'est plus « physique-chimie » : les chapitres 9 à 13 ouvrent le clavier
   de chimie. Ordre des onglets :
   physique ★ 123 Grec Unités Rédiger ; chimie ★ Chimie 123 Unités Rédiger ; maths ★ 123 Maths Grec Rédiger ;
   SVT ★ SVT Rédiger 123 Unités. Un seul étage d'onglets (plus de sections), à un geste.
2. **Il s'adapte au chapitre.** Chacun des 23 chapitres a sa famille de touches, tirée du cadre de référence
   (`cadre_reference_2bac_pc.json` : formules et mots clés du chapitre) : par exemple ᴬ_Z X, ⁴₂He, β⁻ en
   radioactivité ; Ke, pKa, [H₃O⁺], 10^(−pH) en acides-bases ; uₙ, uₙ₊₁, ∀n ∈ ℕ en suites ; actine, myosine,
   sarcomère en SVT.
3. **Rangée « pour cette question » (★).** Les pistes préparées de la question, puis la famille du chapitre
   (24 au plus, 12 au téléphone). Une piste qui écrit une relation entière (« [HO⁻] = C ») ou trop longue est
   **refusée** (`pisteSansReponse`) : la touche ne donne plus la réponse. Le même filtre s'applique aux puces
   d'aide de « Ma copie ».
4. **Rangée fixe de 8 signes fréquents** toujours visible, par matière (fréquences comptées dans la banque) :
   physique · × ⁻ ² λ τ ≈ ₀ ; chimie × · ⁻ ⁺ → ⇌ ≈ τ ; maths ² ₙ ∞ √ ⇔ → ≤ ≥ ; SVT → × µ ≈ ⁺ ₂ – %.
5. **Appui long** (0,45 s) : variantes (∞ → +∞ −∞ ; ′ → ″ ; √ → ⁿ√ ; ≤ ≥ …), signalées par ⋯.
6. **Gabarits** : fraction `(▮)/()`, `√(▮)`, `|▮|`, ×10ⁿ… placent le curseur dans la case ; un texte sélectionné
   entre dans la case.
7. **◀ ▶ ⌫** dans l'en-tête du clavier : déplacer le curseur et effacer sans le clavier du téléphone.
8. **Chimie et SVT : indices et charges mis tout seuls.** L'élève tape `H3O+`, `SO42-`, `Cu2+(aq)`, `mol.L-1`,
   `10^-3` ; à l'espace (ou , ; = →) le mot devient H₃O⁺, SO₄²⁻, Cu²⁺(aq), mol·L⁻¹, 10⁻³. Ce qui ne bouge pas :
   nombres (10-3, 2,0e-3), pH, A-T, G1, min2, 25°C.
9. **Téléphone (724×350).** Quand le clavier est ouvert, la page passe en mode compact : en-tête, énoncé et barème
   masqués (bouton « 📄 Énoncé » pour y revenir), question en 16 px, champ sur 2 lignes. Touches de 36 px au moins,
   texte de 15 px au moins.

Correction des réponses : vérifiée sans toucher au backend. Les réponses ouvertes sont jugées par le modèle de
langue (aucune normalisation de caractères à casser) ; les QCM ne passent que par minuscules + espaces ; côté page,
`lireNombre` (juger.ts) lit bien les nombres mis en forme (10⁻³, ×10⁻⁴) — test ajouté.

## Revérification (étape 3)

Les mêmes 48 réponses, retapées par l'élève simulé sur la page réelle. En chimie et SVT il tape les formules en
lettres et chiffres (`H3O+`), la mise en forme automatique fait le reste.

« Avant filtré » = l'ancien clavier **sans** les pistes qui donnent la réponse : c'est la comparaison honnête
(l'ancien « avant » était rapide parce que la réponse était sur la touche).

### Gestes à l'écran (moins = mieux)

| Matière | Avant 1366 | Avant filtré 1366 | **Après 1366** | Avant 724 | Avant filtré 724 | **Après 724** |
|---|---|---|---|---|---|---|
| Maths | 199 | 267 | **297** | 279 | 323 | **309** |
| Physique | 272 | 354 | **283** | 341 | 426 | **289** |
| Chimie | 353 | 398 | **181** | 423 | 476 | **209** |
| SVT | 99 | 100 | **75** | 114 | 116 | **73** |

### Le reste

| | Avant (filtré) | Après |
|---|---|---|
| Symboles introuvables (1366) | maths 34, physique 15, chimie 0, SVT 4 | maths 4 (½ ā √ seul), physique 2 (ᴬ seul), chimie 0, SVT 0 |
| Question + champ visibles à l'ouverture (724) | 2 / 48 | **48 / 48** |
| Plus petit texte du clavier | 12 px | **15 px** |
| Plus petite touche (724) | 32 px | **36 px** |
| Réponses fidèles (texte final = attendu) | 48 / 48 | 47 / 48 à 1366 (ā), 48 / 48 à 724 |

Honnêtement : **les maths ne gagnent pas en gestes** (297 contre 267 à l'ordinateur), parce que les réponses de
maths sont surtout des mots (« donc », « pour tout ») déjà à un geste avant, et que `√` ouvre maintenant un gabarit
`√()`. Le gain des maths est ailleurs : 30 symboles introuvables en moins et l'écran du téléphone. La physique gagne
un peu, la chimie gagne de moitié, la SVT d'un quart.
Après le passage, `½` a été ajouté aux primitives et `ᴬ` seul à la radioactivité. Passage de contrôle avec le code
final (maths + chimie, 724×350) : mêmes résultats (310 et 209 gestes, 24 / 24 fidèles, ½ désormais trouvé).

### Recensement : 3 830 questions, symboles introuvables

| Source / matière | Avant | Après |
|---|---|---|
| Exercices maths | 386 | 28 |
| Exercices physique | 157 | 13 |
| Exercices chimie | 50 | 12 |
| Exercices SVT | 357 | 2 |
| Examens maths | 5 838 | 506 |
| Examens physique | 4 386 | 129 |
| Examens chimie | 1 866 | 159 |
| Examens SVT | 526 | 170 |

Gestes par symbole trouvé, aux exercices : 1,31–1,42 avant, 1,04–1,12 après. Le reste des introuvables aux examens
vient surtout de la conversion du LaTeX des corrigés (ₓ de « lim ₓ→ », ⁽ ⁾, ∘ pour le degré, •), pas de ce que
l'élève doit écrire.

### Images (après)

Mêmes questions que les images « avant » : maths suites q2, physique RC q2, chimie acides-bases q4, SVT code génétique q5.

| | Ordinateur 1366×768 | Téléphone 724×350 |
|---|---|---|
| Maths | ![](images/apres_maths_1366x768.jpg) | ![](images/apres_maths_724x350.jpg) |
| Physique | ![](images/apres_physique_1366x768.jpg) | ![](images/apres_physique_724x350.jpg) |
| Chimie | ![](images/apres_chimie_1366x768.jpg) | ![](images/apres_chimie_724x350.jpg) |
| SVT | ![](images/apres_svt_1366x768.jpg) | ![](images/apres_svt_724x350.jpg) |

## Limites et ce qui n'est pas vérifié

- **Pas de vrai `tsc -b`, ni lint, ni `npm run build`** : `frontend/node_modules` est vide et l'installation a été
  refusée. Fait à la place : vérification de types partielle (TypeScript 5.9, `strict`) des fichiers changés — aucune
  erreur dans ces fichiers ; tests `node --test tests/clavier.test.mjs` : 6 / 6.
- Banc avec React 18 et Tailwind 3 (le projet a React 19 et Tailwind 4) : la mise en page réelle peut différer un peu.
- Le clavier réel du téléphone (qui couvre la moitié de l'écran) n'est pas simulé.
- Vérifiés seulement par lecture du code (il faut un compte ou le backend) : examens (`AnswerInput`), lecteur de
  cours, mémoire, mode libre, « Ma copie ». Question au professeur et réponse au tableau du mode libre n'ont pas de
  matière : ils montrent tous les onglets (8).
- En SVT la rangée ★ montre aussi les leurres préparés (« 3 × N seulement ») : ce n'est pas la réponse, mais à
  relire par un prof. Au téléphone la grille peut défiler dans le panneau quand l'onglet a beaucoup de touches.
- `ā` précomposé : le clavier pose une barre combinante (x̄) ; si le corrigé compare au caractère près, ce sera
  différent (la correction par le modèle de langue n'est pas gênée).

---

## Suite du 12/12/2026 — le clavier dans l'application réelle

Branche `claude/clavier-restes-7303b7`. Rien n'est fusionné dans `main`, rien sur `prod-gel-ouverture`, rien de déployé.

### Demandes de l'utilisateur pendant le travail

1. « Aussi bien les numéros à côté » : un pavé de chiffres à côté des touches.
2. « Le champ de la réponse doit être visible et l'élève voit ce qu'il écrit », téléphone et ordinateur, dans les deux sens.
3. L'écriture se voit **seulement dans le champ du sujet** (un petit écran dans le clavier a été essayé puis retiré à sa demande).
4. « Pour SVT aussi les mots pour créer des phrases selon la question ».

### Ce qui a changé

- **Chiffres à côté des touches** : pavé 0-9, + − / , ( ) =, la lettre la plus écrite de la matière (x, t…) et l'espace. Bouton « 0-9 » pour le ranger (rangé d'office en SVT, où l'on écrit surtout des mots).
- **Le champ toujours visible** : à l'ouverture du clavier et à chaque touche, la page se cale pour que le champ soit juste au-dessus du clavier. Téléphone debout : mode compact (question + champ en haut, clavier en bas). Examens : le clavier est maintenant **sous** le champ (il était au-dessus et poussait le champ hors de l'écran) ; téléphone couché : clavier à droite, champ à gauche.
- **Téléphone** : quand notre clavier est ouvert, celui du téléphone ne monte plus par-dessus ; la touche « abc » referme le nôtre et rend celui du téléphone pour écrire des lettres.
- **Exposants et indices lisibles** : « x » blanc, exposant ou indice en jaune, gras, plus gros ; l'onglet « 123 » s'appelle « x² x₁ ».
- **Maths et physique** : symboles ajoutés ½, z̄, ā, √ seul, ᴬ ; intervalles, limites en ±∞, e^(iθ), π/2… ; rangée fixe des maths refaite (x², xₙ, ∞, √, fraction, ln, ⇔, ∈). **Saisie directe** : taper `x^2`, `u_n`, `u_(n+1)`, `<=`, `=>`, `<=>`, `->`, `+inf`, `sqrt`, `pi`, `lambda` donne x², uₙ, uₙ₊₁, ≤, ⇒, ⇔, →, +∞, √, π, λ. En chimie, `->` et `<=>` donnent → et ⇌.
- **SVT** : les mots de la question (« document 2 », « nucléotides », « ARNm »…) et les liaisons de la phrase (« On constate que », « augmente », « donc », « car »…) sont dans « ★ » ; les petits mots (le, la, de, et…) dans « Rédiger ».
- **Examens** : le bouton « ⌨ Symboles » était gris, en 12 px, et sortait de l'écran sur téléphone : il est visible et tient sur la ligne. Texte du champ : 14 → 16 px.
- **« Ma copie »** : une touche à gabarit (fraction, racine) écrivait le signe « ▮ » dans la copie : corrigé.

### Compilation

- `npx tsc -b` : propre. `npm run build` : réussi. `eslint` : propre sur les fichiers du clavier (le dépôt entier compte 464 problèmes dans d'autres fichiers, non touchés).
- `tests/clavier.test.mjs` : 9 / 9. Les autres tests du frontend passent, sauf `syllable-envelope` qui lit des audios absents de cette copie de travail (audios exclus pour la place disque).

### Vrais écrans (serveur local, vraies pages, vraie réponse écrite au clavier)

Tailles : téléphone couché 724×350, téléphone debout 390×780 (tactiles), ordinateur 1366×768.
Une réponse par matière, écrite avec les touches de l'écran ; « lettres » = caractères qui ne sont sur aucune touche (mots français).

| Écran | Matières | Couché | Debout | Ordinateur |
|---|---|---|---|---|
| Exercice (page réelle `/dev/exercices/…`) | maths, physique, chimie, SVT | ✔ | ✔ | ✔ |
| « Ma copie » | maths | ✔ | ✔ | ✔ |
| Examen (page réelle, serveur simulé) | maths, SVT | ✔ | ✔ | ✔ (maths, physique, SVT) |

✔ = réponse écrite fidèlement, champ visible à 100 % à la fin, aucun symbole introuvable, plus petit texte 15 px, plus petite touche 36 px (couché) ou 38-40 px, pavé entier à l'écran. Sur la page d'exercice la question est visible à 100 % aussi.

Sur téléphone, les réponses de physique et de chimie s'écrivent **entièrement** avec notre clavier (0 lettre au clavier du téléphone) ; en maths il reste les mots (« est décroissante » : 12 à 19 lettres), en SVT 14 lettres.

| | Téléphone couché | Téléphone debout | Ordinateur |
|---|---|---|---|
| Exercice maths | ![](images/reel_exercice_maths_tel_paysage.jpg) | ![](images/reel_exercice_maths_tel_debout.jpg) | ![](images/reel_exercice_maths_ordi.jpg) |
| Exercice physique | ![](images/reel_exercice_physique_tel_paysage.jpg) | ![](images/reel_exercice_physique_tel_debout.jpg) | ![](images/reel_exercice_physique_ordi.jpg) |
| Exercice chimie | ![](images/reel_exercice_chimie_tel_paysage.jpg) | ![](images/reel_exercice_chimie_tel_debout.jpg) | ![](images/reel_exercice_chimie_ordi.jpg) |
| Exercice SVT | ![](images/reel_exercice_svt_tel_paysage.jpg) | ![](images/reel_exercice_svt_tel_debout.jpg) | ![](images/reel_exercice_svt_ordi.jpg) |
| Ma copie (maths) | ![](images/reel_copie_maths_tel_paysage.jpg) | ![](images/reel_copie_maths_tel_debout.jpg) | ![](images/reel_copie_maths_ordi.jpg) |
| Examen maths | ![](images/reel_examen_maths_tel_paysage.jpg) | ![](images/reel_examen_maths_tel_debout.jpg) | — |
| Examen SVT | ![](images/reel_examen_svt_tel_paysage.jpg) | ![](images/reel_examen_svt_tel_debout.jpg) | — |

Les images « avant » sont celles du haut de ce rapport (banc du premier passage). L'image `reel_examen_svt_tel_paysage` date d'avant la mise du clavier à droite.

### Leurres de SVT à relire par un prof

`leurres_svt.md` (même dossier) : 366 questions de SVT, avec pour chacune les aides et les pièges que la rangée « ★ » montre, et les pistes refusées par le clavier. Bilan : 3 630 aides et 745 pièges montrés, 493 pistes refusées.
À regarder en premier : des **aides** qui sont presque la réponse (« affirmation fausse », « 30,5 kJ », « régénéré en permanence ») ; en maths aussi, des pistes préparées comme « (uₙ − 2)² » ou « −uₙ² + 4uₙ − 4 » passent le filtre.

### Ce qui n'a PAS été vérifié

- **Un vrai téléphone.** Le clavier du téléphone n'est pas simulé. Le point à essayer sur un vrai appareil avant toute mise en ligne : notre clavier ouvert empêche celui du téléphone de monter (`inputMode="none"`) et « abc » le rend. Si un téléphone se comporte autrement, l'élève pourrait ne pas pouvoir écrire de lettres.
- **Lecteur de cours** (questions des diapositives) et **mémoire** : non ouverts dans le navigateur ; ils utilisent le même champ et le même clavier flottant que la page d'exercice. Les cours de maths et de SVT n'ont presque pas de question à réponse libre dans le lecteur.
- **Mode libre** : la carte « réponse écrite » n'y est jamais ouverte (la page ne garde que QCM et vrai/faux) ; l'élève écrit dans la barre du bas, qui n'a pas le clavier de symboles. Non modifié : une autre session travaille sur le mode libre.
- **Gestes en maths** : les 48 réponses du premier passage n'ont pas été rejouées ; pas de nouveau chiffre à mettre en face de 309.
- Examens : serveur simulé (une question par matière), pas de vrai sujet ; la correction par le serveur n'est pas testée.
- Captures « avant » sur l'application réelle : non prises.
