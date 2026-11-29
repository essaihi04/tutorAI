# Architecture — « Équilibre d'un corps solide soumis à deux forces : applications » (`tc_phys_equilibre_deux_forces`, /TCF)

Tronc Commun Sciences option française, physique (29 novembre 2026). Un seul deck, préfixe `eq_`.
Source : `scripts/tcf/eq_donnees_tete.py`, `eq_donnees_1.py`, `eq_donnees_2.py` → `python -X utf8 scripts/tcf/eq_construire.py`
→ `frontend/src/publication/tcf/cours/tc_phys_equilibre_deux_forces.json`, puis `scripts/tcf/lister_voix_tcf.py` → `_voix.json`.
Simulations : `frontend/public/media/simulations/physics/tc_equilibre_deux_forces-tableau/` (kit `shared/tableau`, `commun.js` du
cours mouvement pour la scène à moments, le panneau et les vecteurs, `eq.js` pour ce cours).

## Deux demandes de l'utilisateur propres à ce cours

1. **Pas de cahier** (« donne-moi un cours net, sans la partie où le professeur dit : prends, écris dans le cahier, puis il
   continue ») : le deck n'a **pas de `seances`** (le lecteur ne ferme alors aucun bloc : pas de tableau « Le cours s'arrête :
   recopie dans ton cahier »), aucune diapo n'a `concentration.cahier`, `cahier_figures` ni `student_trace`, et aucun texte
   parlé ne dit d'écrire. `eq_construire.py` refuse un `cahier` dans les données. Les blocs ci-dessous ne servent qu'à
   l'architecture (une question « À toi » par bloc). Les compétences et leurs rappels restent dans le JSON.
2. **La simulation PhET « Masses et ressorts »** (https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_fr.html)
   est intégrée à la diapo `eq_h5_phet`, après la loi de Hooke : l'élève manipule (écran Intro : masses de 100 g puis 200 g,
   règle, amortissement, curseur de raideur). C'est une page externe : le tuteur ne peut ni la piloter ni la pointer
   (pas de `pointage`, pas de `ce_qui_se_voit`) ; la voix dit quoi faire. Elle se charge dans le lecteur (vérifié) ; PhET
   écrit seulement deux avertissements « Permissions policy … unload » dans la console.

## Ordre et raisons

1. Prérequis de zéro (force, poids, deux forces qui se compensent) : **les trois diapos du cours mouvement reprises mot pour
   mot** (`mi_r1_force`, `mi_r2_poids`, `mi_r3b_compense` → `eq_r1_force`, `eq_r2_poids`, `eq_r3_compense`), même simulation
   (`tc_mouvement_inertie-tableau/forces.html`), même texte : leurs voix Bodi peuvent être copiées.
2. Les conditions d'équilibre : l'expérience de la plaque légère (fils alignés, 3 N et 3 N), puis le cas décisif : somme
   nulle mais deux droites → la plaque tourne. Deux conditions : F⃗₁ + F⃗₂ = 0⃗ ET même droite d'action.
3. Application 1, le fil : la boule (fil vertical, passe par G, T = P), méthode en 4 étapes (lampe 1,5 kg → 15 N), l'élève
   (pot 3 kg → 30 N) ; le centre de gravité par deux suspensions (question d'observation), vérifié sur la pointe d'un crayon.
4. Application 2, le ressort : allongement Δl = l − l₀, mesures produites par l'animation puis rangées dans le tableau
   (100…400 g → 1…4 N ; 2…8 cm), courbe T = f(Δl) (droite par l'origine, pente k = 50 N/m), loi de Hooke et raideur (deux
   ressorts), **PhET**, méthode (k = 20 N/m, l₀ = 15 cm, 200 g → l = 25 cm), l'élève (masse inconnue → 200 g).
5. Application 3, Archimède : le constat au dynamomètre (5 N → 3 N, F_A = 2 N), l'eau déplacée (200 mL → 2 N), F_A = ρ·V·g,
   le corps qui flotte (F_A = P), méthode (bois 300 g → 300 cm³), l'élève (bouée 400 g → 400 cm³).
6. Application 4, la réaction d'un plan : sans frottement (glace inclinée : P et R pas alignés → elle glisse, question
   d'observation), avec frottement (R verticale, R = R_N + f), angle de frottement φ = α, tan φ = f/R_N = k ; méthode
   (plan 3-4-5 : sin α = 0,6, cos α = 0,8 ; 2 kg → R_N = 16 N, f = 12 N), l'élève (5 kg → f = 30 N).
7. Bilan (fiche en six blocs), carte (six branches), fermeture.

Nombres simples partout (règle 1 du skill tronc-commun) ; g = 10 N/kg ; ρ_eau = 1 000 kg/m³.

## Blocs (diapos ; ❓ question « À toi », 👀 observation)

| Bloc | Diapos (vue) |
|---|---|
| b1 Une force, le poids | ouverture_cours · r1_force (forces?force) · r2_poids (forces?poids) ❓ |
| b2 Conditions d'équilibre | r3_compense (forces?compense) ❓ · c1_experience (conditions?plaque) · c2_conditions (conditions?deux) ❓ |
| b3 Fil | f1_fil (fil?boule) · f2_methode (fil?methode) · f3_eleve (fil?eleve) ❓ |
| b4 Centre de gravité | g1_suspension (plaque?suspension) 👀 · g2_verification (plaque?verification) ❓ |
| b5 Allongement | h1_ressort (ressort?allongement) · h2_mesures (ressort?mesures) · h3_courbe (ressort?courbe) ❓ |
| b6 Loi de Hooke | h4_raideur (ressort?raideur) · h5_phet (PhET) · h6_methode (ressort?methode) · h7_eleve (ressort?eleve) ❓ |
| b7 Archimède | a1_constat · a2_deplace · a3_formule ❓ (archimede) |
| b8 Flotter | a4_flotte · a5_methode · a6_eleve ❓ (archimede) |
| b9 Réaction d'un plan | p1_sans 👀 · p2_avec · p3_angle ❓ (plan) |
| b10 Méthode du plan | p4_methode · p5_eleve ❓ (plan) |
| b11 Retenir | b1_bilan (bilan?fiche) · b2_carte (bilan?carte) · fermeture_cours |

## Lexique visuel

P⃗ rouge · T⃗ orange (fil, ressort) · F⃗ violet (fils de la plaque, dynamomètre) · R⃗ bleu, R⃗_N et f⃗ bleu fin · poussée
F⃗_A **cyan** (nouveau : `Lexique.physique.MECANIQUE.poussee`) · G point rose · C (centre de poussée) point cyan.
Objets peints nouveaux, dans `Lexique.physique.mecanique` : `potence`, `fil`, `crochet`, `ressort`, `dynamometre` (vertical),
`masseMarquee`, `plaque`, `recipient` (bécher / vase à trop-plein), `planIncline`, `blocBois`. Le dynamomètre horizontal
(`Eq.dynamometreH`) est le dessin de la vue « compense » du cours mouvement.

## Contrat moments / repères

Chaque page décrit ses vues, ses moments et ses repères dans son commentaire d'en-tête (conditions, fil, plaque, ressort,
archimede, plan, bilan). `verifier_pointage.py` contrôle que chaque `mot` est dans le texte parlé et que chaque moment
existe dans la simulation.
