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
