# Élève testeur n° 2 — le clavier de réponse du mode exercice (11/12/2026)

> Étape 1 : le constat, avant toute correction. La suite (nouveau clavier, revérification) sera ajoutée plus bas.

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
