# Corrections — math_ch4_primitives (04/12/2026)

Suite de l'audit `docs/audit-pedagogie/` (règles 52 à 56). La longueur est gardée : on passe de 60 à 65 diapos. Aucune voix n'a été générée.

## Phase 1 — cours servi `backend/data/courses/math_ch4_primitives.json`

Faite le 26/11 par une autre session (questions de bloc, dit = écrit). Le cours servi n'est pas modifié ici. L'exercice « vrai ou faux » de la diapo 2 (défaut 1) est déjà dans la réserve `exercices_fin_de_cours`.

## Phase 2 — copie d'attente `backend/data/courses/en_attente/math_ch4_primitives.json`

La copie d'attente a été refaite à partir du cours servi, puisque l'ancienne copie était périmée. Le cahier n'est pas enrichi : les nouvelles diapos de rappel n'ont qu'un court cahier de diapo (le rappel lui-même). Les cahiers de bloc ne changent pas, à une exception près : la ligne « −1/x + k » suit la diapo `pr_e2` de `pr_s1_b3` à `pr_s2_b3`.

**Diapos ajoutées (5)** : ce sont des cartes simples (`visual.kind: none` + `centre`), une notion par diapo, et chacune entre dans une compétence existante.
- `pr_z6_intervalle` (avant la définition `pr_d1`) : un intervalle est un morceau de l'axe d'un seul tenant. Notations ]a ; b[, [a ; +∞[ et ]0 ; +∞[ ; intervalle ouvert ou fermé.
- `pr_z7_continuite` (avant la propriété d'existence `pr_e1`) : une fonction continue a une courbe tracée sans lever le crayon. On y donne les fonctions continues avec leur domaine (polynômes sur ℝ, √x sur [0 ; +∞[, 1/x hors de 0, cos et sin).
- `pr_z8_derivee_ax_b` (avant `pr_u7`) : (cos(ax+b))′ = −a sin(ax+b) et (sin(ax+b))′ = a cos(ax+b), avec un exemple.
- `pr_z9_derivees_composees` (avant `pr_c6`) : la règle « dehors × dedans » appliquée à 1/u, √u, cos u et sin u, avec une ligne d'exemple pour chacune.
- `pr_z10_quotient` (avant `pr_r2`) : (u/v)′ = (u′v − uv′)/v², avec un exemple.

**Diapos déplacées (3)** :
- `pr_z2_puissances` passe juste après `pr_z1_pente`. La règle (xⁿ)′ = n xⁿ⁻¹ est donc revue avant que x² → 2x serve à la définition.
- `pr_e2` (l'axe coupé, « toujours un intervalle ») passe après `pr_u4_b`, où la primitive −1/x + k de 1/x² vient d'être vue.
- `pr_e7` (exemple et exercice avec une somme) passe après `pr_l1`, la règle de la somme.

Les blocs touchés sont remis dans l'ordre, et leur titre est ajusté quand il le fallait : `pr_s1_b1`, `pr_s1_b1b`, `pr_s1_b3`, `pr_s2_b1b`, `pr_s2_b3`, `pr_s3_b1`, `pr_s4_b1`, `pr_s4_b3`. Aucun énoncé de « retrouver » ou d'exercice de bloc n'a changé.

**Défauts de `ordre-des-notions/math_ch4_primitives.md`** :

| # | Gravité | Correction |
|---|---|---|
| 1 | forte | Exercice déjà en réserve (phase 1). La voix de `pr_z2` ne finit plus sur « ? ». |
| 2 | forte | `pr_e7` déplacée après `pr_l1` (somme). |
| 3 | forte | Nouvelle diapo `pr_z8`. `pr_u7` ajoute sin(ax+b) → −(1/a)cos(ax+b), voix et carte. |
| 4 | forte | Nouvelle diapo `pr_z10` (quotient) avant `pr_r2`. |
| 5 | moyenne | Nouvelle diapo `pr_z9` (1/u, √u, cos u, sin u) avant `pr_c6`. |
| 6 | moyenne | `pr_z2` remontée juste après `pr_z1`. |
| 7 | moyenne | Nouvelle diapo `pr_z6` (intervalle) avant `pr_d1`. |
| 8 | moyenne | `pr_d3` : carte des fonctions dérivables et où (√x pas en 0, 1/x pas en 0). |
| 9 | moyenne | Nouvelle diapo `pr_z7` (continuité, domaines) avant `pr_e1`. |
| 10 | moyenne | `pr_e2` déplacée après `pr_u4_b`. |
| 11 | moyenne | `pr_z5_cos_sin` : la voix place M en π sur le cercle (abscisse −1, donc cos π = −1) avant la question, avec une carte. |
| 12 | moyenne | `pr_u5_b` : « r est une fraction », x^(p/q) = racine q-ième de x^p, et l'exemple x^(4/3) = ∛(x⁴). |
| 13 | moyenne | `pr_u8` : tan x = (sin x)/(cos x) est dit et écrit. La ligne reste « pour mémoire », sans question. |
| 14 | moyenne | `pr_l3` : rappel (a + b)² = a² + 2ab + b², avec l'exemple. |
| 15 | moyenne | `pr_c8` : x² + 3x − 4 = (x − 1)(x + 4), puis le signe hors des racines. |
| 16 | moyenne | `pr_r2` : « l'autre méthode » est retirée de la voix, de la puce et du pointage. |

**Laissés** :
- La dérivée de tan n'est pas démontrée avec le quotient : la ligne est seulement « pour mémoire », et la démonstration aurait ajouté une diapo hors de l'essentiel.
- Le `fr` des diapos qui n'ont gagné qu'une annonce ou un nouveau début n'est pas réécrit (même sens).
- Aucune ligne n'est ajoutée aux cahiers de bloc (consigne du 04/12).

**Parcours** : `verifier_parcours` signalait déjà dans le cours servi le `rappel` `si_reussi → pr_o1` de `pr_z1_pente`. La question de `pr_o1` est partie dans la réserve en phase 1, si bien que ce rappel pointe dans le vide. Il est retiré dans la copie d'attente. Le cours servi a toujours ce défaut.

**Règle 53** : aucune question dans les 6 premières diapos, et aucune voix qui y finit sur « ? ». La première question de bloc tombe après la diapo 7 (avant : après la diapo 5).

**Règle 54** :
- Les formules ajoutées (rappels, tan, x^(4/3), (a+b)², factorisation, sin(ax+b)) ont chacune une carte `centre` et un pointage au mot qui les dit.
- Les passages de 60 mots ou plus sans geste (`pr_z5`, `pr_c6_b`) ont reçu des cartes.
- Il reste 31 « formules dites non écrites ». Ce sont des énoncés de sujet (`pr_g1`, `pr_g3`, `pr_x1`…`pr_x3`), des questions où écrire la formule donnerait la réponse, et d'anciennes phrases qui n'étaient pas touchées par les défauts (`pr_z3`, `pr_c1`, `pr_c6_b`…). Les écrire aurait coûté des voix sans raison d'ordre.

**Règle 55** : 44 notions clés.
- **Annonces** : chacune a une annonce avant elle, et chaque annonce est une phrase différente. L'audit en reconnaît 40, avec 12 motifs. Les 4 autres (`pr_e4`, `pr_e7`, `pr_x1`, `pr_x2_b`) utilisent « من أهم الحوايج », « رجع معايا » et « مية فالمية », que l'expression de l'audit ne connaît pas.
- **Redites** : chaque notion est redite autrement (« بطريقة أخرى », « بمعنى آخر », « بكلمة أخرى », « يعني بالدارجة »), soit 44 sur 44 contre 10 avant.
- **Rappels plus loin** :
  - dérivée nulle → constante (`pr_l1`) ;
  - formule générale de (ax+b)ⁿ (`pr_c4`) ;
  - sin(ax+b) (`pr_c4`, `pr_c9`) ;
  - xʳ (`pr_c5`) ;
  - √x non dérivable en 0 (`pr_d3`, puis `pr_x1`) ;
  - continuité (`pr_x3`) ;
  - intervalle (`pr_d2`, `pr_e2`).

**Règle 56** :
- Les débuts de voix sont variés et font le lien avec la diapo d'avant. « شوف » ouvrait 15 % des diapos ; le premier mot le plus fréquent est maintenant « هادي », avec 6 %. Aucune diapo ne commence par le même mot que la précédente (avant : 3 fois).
- 39 réactions sont réécrites. Les groupes de réactions qui commençaient pareil allaient jusqu'à 14 ; il n'y en a plus que 3 au plus. Les réactions disent maintenant ce qui était juste dans le choix, ou partagent la difficulté.

**Erreurs trouvées en route** :
- `pr_g3` parlait de « devoirs », ce qui sort du cadre (seul le national compte) : la voix, le `fr` et le titre sont corrigés.
- `pr_u8` : « jusqu'à » devient « حتى هي ».
- Réactions :
  - « l'élève عرف » (`pr_c1`) ;
  - « ديريڤي dyalha » (`pr_d4`) ;
  - « derivina » (`pr_r1`, `pr_c7`) ;
  - « x deux » pour x² (`pr_u2`, `pr_r1`) ;
  - « الرقم أربعة » (`pr_c1`) ;
  - « ديال ديالك » (`pr_c4`) ;
  - « egale » (`pr_e3`) ;
  - « derive » dans les réactions déjà réécrites.
- Laissés : d'autres formes « derive … » dans des réactions non touchées (`pr_l1` q22, `pr_c4` q01, `pr_c7` q02/q22, `pr_r1` e0 11) et « ta réponse » (`pr_r1` q01, e0 21). Les corriger coûterait 7 voix de plus : à faire si on les régénère un jour.

**Pistes à générer** : 98, soit 59 voix de diapos (5 nouvelles et 54 au texte changé) et 39 réactions. Aucun énoncé de bloc n'a changé. La liste est dans `docs/audit-pedagogie/voix_a_generer/math_ch4_primitives.json`, et l'`audio` de chaque piste changée a été retiré. `estimated_minutes` passe de 174 à 181.

## Mesures (`scripts/audit/audit_pedagogie.py`)

| | Avant (servi) | Après phase 2 (attente) |
|---|---|---|
| Diapos | 60 | 65 |
| Questions dans les 6 premières | 1 (voix de `pr_z2` finit sur « ? ») | 0 |
| Première question de bloc | après la diapo 5 | après la diapo 7 |
| Formules dites non écrites | 51 | 31 (énoncés de sujet et anciennes phrases) |
| Passages ≥ 60 mots sans geste | 2 | 0 |
| Notions clés / redites | 43 / 10 | 44 / 44 |
| Annoncées (motifs) | 0 (0) | 40 (12) mesurées ; 44 en réalité |
| Premier mot le plus fréquent | « شوف » 15 % | « هادي » 6 % |
| Diapos qui suivent avec le même premier mot | 3 | 0 |
| Réactions au même début | groupes jusqu'à 14 | 3 au plus |
| Tournures recopiées | 3 | 4 (des formules répétées exprès) |

**Vérifications** :
- structure : les mêmes clés partout, et les 65 identifiants sont uniques ;
- `verifier_pointage` : 0 défaut avant comme après ;
- `verifier_parcours` : rien (après le retrait du rappel vers `pr_o1`) ;
- `verifier_formules` : 0 ;
- nombres en darija collés au français : 0 ;
- `pistes_changees.py -v` : 98 pistes.

## Mots douteux pour la voix

Aucun mot rare (moins de 3 fois dans le corpus) n'a été ajouté. Ceux qui l'étaient ont été remplacés : تبعني، ثقب، حفرة، ترافقنا, et « trinôme », qui reste seulement dans le texte `fr` de `pr_c8` (non dit).

Les mots nouveaux pour le cours, à écouter en priorité :
- « intervalle ouvert / fermé » (`pr_z6_intervalle`) ;
- « rationnelle » et « racine cubique » (`pr_u5_b`) ;
- « tangente » (`pr_u8`).
