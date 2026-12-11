# Brief commun — cours de cinétique « plus de réalisme » (Moalim, bac marocain)

Dépôt : `/home/user/tutorAI`. Cours : `backend/data/courses/phys_ch10_cinetique.json` (85 diapositives, voix en darija).
Simulations au tableau du cours : `frontend/public/media/simulations/chimie/cinetique-tableau/` (pages HTML à la craie,
moteur `deroule.js` ou moteur propre à la page, `commun.js`, kit `shared/tableau/tableau.js`).
Le propriétaire trouve le cours trop « décrit » et pas assez « montré ». Il veut **plus de réalisme** : la manipulation
réelle se déroule sous les yeux, les instruments sont réalistes et bougent, les valeurs mesurées apparaissent sur
l'instrument puis **volent** vers le tableau de mesures ou la courbe x = f(t) ; la simulation d'abord, la formule après, à côté.

Plusieurs agents travaillent EN MÊME TEMPS, chacun sur ses fichiers. **Ne touche qu'aux fichiers qui te sont attribués.**
Ne touche JAMAIS : le JSON du cours (tu écris un correctif, voir § 4), `frontend/src/`, `shared/tableau/`, les fichiers
existants de `shared/`, `commun.js`, `deroule.js`, `exposants.js`, `cin.css`, les pages des autres agents, git (aucun
commit, aucun push, aucun stash, aucun checkout).

## 1. À lire d'abord (règles du propriétaire, obligatoires)
- `.agents/skills/simulations-au-tableau/SKILL.md` (en entier : règles 7, 9, 10, 12, 14, 15, 16, 17, 18, 19, 20)
- `.agents/skills/cours-concentration/SKILL.md` (« The screen », étapes 3, 4, 5 : `pointage`, `centre`, `apres_reponse`)
- `.agents/skills/voix-du-cours/SKILL.md` § 1 (écrire le texte dit) — seulement si tu réécris un texte dit
- `.agents/skills/professeur/SKILL.md` règles 18, 28, 32, 33, 35, 39, 40, 41, 44, 45, 54 (chercher « 18. », « 32. »…)
- `docs/lexique-visuel/README.md` (code des couleurs), `craie.md`, `verrerie.md`, `burette.md`, `agitateur.md`, `conductimetre.md`

## 2. Ce qu'on veut voir dans chaque scène
État actuel (mesuré dans le vrai lecteur) : le dessin n'occupe qu'environ un tiers du cadre de la simulation, avec trois
lignes de texte à la craie dessous qui répètent la voix. À corriger partout :
1. **La manipulation remplit le cadre** (≈ 70 % de la scène) : verrerie et instruments GRANDS. Supprimer ou réduire à
   quelques mots les lignes de phrases sous le dessin (la voix les dit déjà) ; garder les valeurs, les noms d'objets,
   la relation finale (écrite APRÈS la manipulation, à côté, au moment où la voix la dit).
2. **Réaliste et vivant** : bécher/ballon/erlenmeyer en verre peint avec **liquide visible** dont la couleur change
   réellement (incolore → jaune → brun pour le diiode…), **étiquette** collée dessus (`LaboReel.etiquette` : « H₂O₂ »,
   « KI », « mélange », « eau glacée »…), **bulles de gaz** qui montent (`Lexique.chimie.bulles`,
   `LaboReel.effervescence`), **éprouvette graduée qui se remplit** de gaz (`LaboReel.eprouvette` + `LaboReel.cuve`),
   **chronomètre réaliste qui tourne** (`LaboReel.chronometre`, à la place des cercles à la craie `chrono(...)`),
   **manomètre / conductimètre à afficheur** dont la valeur défile (`Lexique.chimie.appareil` ou `LaboReel.afficheur` :
   même boîtier sombre à écran vert partout — pas de cadran à aiguille dans une vue et d'afficheur dans une autre),
   agitateur magnétique et barreau qui tourne, burette dont le niveau descend goutte à goutte, pipette qui prélève.
3. **Les mesures volent** : quand une valeur est lue sur l'instrument (V_E, σ, P, V(H₂), x), un point lumineux part de
   l'instrument et vole (`LaboReel.envol`) jusqu'à sa case du tableau de mesures ou son point sur la courbe x(t), où
   il se pose (halo). La courbe se trace ensuite par les points posés.
4. **Un même objet a le même dessin dans tout le cours** : même bécher, même chronomètre, même afficheur, même
   teinte pour la même solution (teintes de `Lexique.chimie.SOLUTIONS` ; diiode brun, incolore bleuté).
5. **La voix pilote** : un `moment` nommé par étape que la voix décrit ; rien n'est affiché avant que la voix le dise
   (une valeur, une relation ou un résultat s'écrit au mot qui le dit). Un nombre dit par la voix doit être ÉCRIT sur
   le canvas (en chiffres, par `c.texte` ou `ctx.fillText`) à ce moment-là : le kit l'allume tout seul (règle 20).
6. **Tient sur un écran**, téléphone en paysage compris : aucun texte sous 15 px à l'écran, rien de coupé, rien sous
   la barre du lecteur, aucun chevauchement — au début, au milieu et à la fin de l'animation.
7. Ne change PAS le contenu scientifique (valeurs, exemples, formules, ordre des notions). Rien hors programme.

### Compatibilité obligatoire (une copie « en attente » du cours utilise les mêmes pages avec d'autres mots)
- **Garde tous les noms de `moments`, de `repere` et de vues (`?vue=`) existants**, dans le même ordre logique : tu peux
  en AJOUTER, enrichir ce que montre un moment, mais jamais en renommer ni en supprimer. `?depart=<moment>` doit
  continuer à marcher.
- Garde le protocole (`Tableau.protocole`, `play_until`, `set_time`, `reset`, `pause`, `resume`, `set_parameters`,
  `ce_qui_se_voit` mis à jour pour dire ce qui est maintenant visible).

### Le kit réaliste commun (déjà écrit, à utiliser, ne pas le modifier)
`/media/simulations/shared/lexique/lexique-labo-reel.js` → `window.LaboReel` (lis son en-tête : chronometre, etiquette,
afficheur, eprouvette, cuve, effervescence, comprime, verre, glacons, vapeur, thermometre, table, frigo, fruit, lait,
envol, halo). Ajoute dans ta page `<script src="/media/simulations/shared/lexique/lexique-labo-reel.js"></script>`
(et `lexique-chimie.js` si elle ne l'a pas : `window.Lexique.chimie` — becher, burette, agitateur, barreau, appareil,
cellule, bulles, pipette, goutte, filet, potence, bain, Labo.*). Tout se peint sur `c.ctx` DANS `c.direct(() => …)`,
en coordonnées du cadre virtuel, AVANT la craie qui le légende. S'il te manque un objet réaliste, écris-le dans TA page
(fonction locale) en reprenant le style du kit, et signale-le dans ton rapport.
Pièges : apostrophe typographique ’ dans les chaînes JS ; déclarer avant d'utiliser ; une scène figée doit encore
dessiner ce qui bouge ; `node --check` sur chaque bloc `<script>` extrait.

## 3. Vérifier (obligatoire avant de rendre)
Un serveur Vite tourne déjà sur http://127.0.0.1:5173 (ne pas le relancer, ne pas le tuer). Outils dans
`/tmp/claude-0/s/590461873582/scratchpad/` (les lancer depuis ce dossier, `timeout 150 node …`) :
- `node shot.js <url> <out.png> <w> <h> [attente_ms] [js]` : capture d'une page seule (fond de tableau ajouté).
  Ex. `node shot.js "http://127.0.0.1:5173/media/simulations/chimie/cinetique-tableau/suivi.html?vue=titrage" shots/x.png 760 420 9000 "window.postMessage({type:'simulation_control',command:'play_until',parameters:{moment:'fin'}},'*')"`
- `node joue.js <id_diapo> <w> <h> <prefixe_png> [moment1,moment2,…] [deck.json]` : ouvre la diapositive dans le VRAI
  lecteur du cours, joue jusqu'à chaque moment et capture (`<prefixe>_<i>_<moment>.png`). C'est la vérification qui
  compte : **1100×620 et 724×350** pour chaque diapositive touchée, à plusieurs moments (début, milieu, fin).
  Regarde chaque capture avec l'outil Read (ce sont des images) et corrige ce qui est petit, coupé, chevauché, vide.
  Le 6e argument est ton deck d'essai (voir § 4). Écris tes captures dans `shots/<ton_numéro>_…`.
- `python3 -X utf8 scripts/verifier_pointage.py <deck.json>` (0 défaut), `python3 -I scripts/verifier_formules.py <deck.json>`
  et sur le dossier des simulations (rien), `python3 -I backend/scripts/verifier_parcours.py <deck.json>` (rien).
- Textes dits réécrits : `python3 /tmp/claude-0/s/590461873582/scratchpad/controle_texte.py <deck.json> <id> [<id>…]`
  (longueur, chiffres, symboles, `mot` introuvables).

## 4. Le correctif du cours (tu ne modifies pas le JSON du dépôt)
Écris `/tmp/claude-0/s/590461873582/scratchpad/patch_<N>.py` (N = ton numéro) :
```python
def apply(deck, S, inserer_avant, inserer_apres):
    # S : dict id → diapositive (objets du deck, modifiables en place). Ne touche qu'à TES diapositives.
    d = S['ci_xxx']
    d['concentration']['pointage'] = [...]
    # nouvelle diapositive (nouvel id, préfixe ci_) : inserer_avant('ci_existante', {...}) ou inserer_apres(...)
```
Essai : `python3 /tmp/claude-0/s/590461873582/scratchpad/appliquer.py <N> /tmp/claude-0/s/590461873582/scratchpad/deck_<N>.json`
part du cours du dépôt, applique TON correctif seul, écrit ce deck d'essai (à passer à `joue.js` et aux vérificateurs)
et affiche les contrôles. Règles du correctif :
- **Garder** les `id`, `competence_ids`, `question`, `exercises`, leurs bonnes réponses et `concentration.reponses`.
- **Ne change un texte dit (`speech_text.mixed` et `.fr`) QUE si c'est demandé** (voix trop longue, diapositive nouvelle,
  ou scène impossible à piloter sinon) : chaque texte changé coûte une voix à refaire. Quand le texte ne change pas,
  réécris seulement `concentration.pointage` sur des mots DÉJÀ dits (`mot` = extrait exact de `speech_text.mixed`,
  dans l'ordre de la parole), `concentration.centre`, `visual` (url, caption, alt). Ne touche pas au champ `audio`
  (appliquer.py le retire tout seul quand le texte dit a changé).
- Jamais de changement de texte sur `ci_h2_lecture`, `ci_n5_trois`, `ci_r1_litres` (voix refaites hier) ; `ci_h2_lecture`
  garde son id (bouton du labo).
- **Voix trop longues** : un texte dit (`mixed`) ne dépasse pas **900 caractères** (jamais 1 000). Raccourcir d'abord
  (répétitions, annonces, « autrement dit » redondant) sans perdre une étape du raisonnement ni une valeur ; sinon
  scinder en deux diapositives : **la diapositive d'origine garde son `id`, sa question et la DERNIÈRE partie** ; la
  première partie va dans une diapositive NOUVELLE insérée avant (`inserer_avant`), avec un nouvel `id` (`ci_…`), les
  mêmes `competence_ids`, son `title`, `screen_content` (lead, bullets, student_trace répartis), `visual`,
  `speech_text` {fr, mixed}, `concentration` {demarrer: "reset", pointage, centre, cahier}. Deux diapositives qui se
  suivent sur la même page : la seconde ouvre avec `&depart=<moment où la première s'arrête>`.
- **Texte dit** (darija) : garder le style du cours (lis 5 ou 6 textes voisins). Termes scientifiques, nombres,
  unités, opérateurs, formules EN FRANÇAIS, en toutes lettres (« douze virgule six millilitres », « en millimole »),
  jamais translittérés en lettres arabes ; aucun chiffre, aucun symbole, aucun tashkil ; jamais un nombre darija collé
  à un mot français (« deux fois », pas « جوج fois » ; « mille fois », pas « mille مرة ») ; éviter un nombre français juste
  après un mot arabe quand on peut ; phrase toute en français de plus de dix mots coupée par des virgules ;
  « الحرارة », jamais « السخانة ». `speech_text.fr` = la traduction française fidèle du même texte.
- `concentration.centre` : 2 à 4 cartes courtes au plus (relation, valeur), jamais une phrase que la scène montre.
- Champs écrits (title, bullets, cahier, centre…) : notation (x_max, t₁/₂, fractions `a/b` sans espaces), équations
  avec états physiques (aq), (l), (g), (s) ; jamais dans un texte dit.

## 5. Ton rapport final (court, factuel)
Fichiers modifiés/créés ; pour chaque diapositive : ce que la scène montre maintenant, moments ajoutés ; liste des `id`
dont le texte dit a changé + ids nouveaux ; ce qui n'a pas pu être fait ou reste imparfait (sois honnête) ; résultat
des vérifications (captures regardées à 1100×620 et 724×350).
