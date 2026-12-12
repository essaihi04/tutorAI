# EQUIPE — reprendre le travail en cours (point du 12 décembre 2026, mis à jour à 12 h)

Le § 6 résume ce qui est fait, ce qui n'est pas encore vérifié et les pistes à découvrir. Ce fichier dit, pour chaque chantier ouvert, **ce qui est fait, ce qui reste et le contexte pour le reprendre** sans
la personne qui l'a commencé. L'historique plus ancien (jusqu'au 9 décembre) est dans `REPRISE_EQUIPE.md`.

## 1. Pour commencer
- Ouvrir l'application Claude (onglet **Code**) sur le dossier `C:\Users\HP\Desktop\ai-tutor-bac`, se connecter avec
  son compte. Première phrase à donner à Claude :
  > Lis EQUIPE.md et la mémoire du projet, puis reprends le chantier « … » (§ 4). Rien ne se fusionne dans main, ne
  > se déploie ni ne loue de carte GPU sans l'accord du responsable.
- La mémoire du projet reste sur ce PC (`C:\Users\HP\.claude\projects\C--Users-HP-Desktop-ai-tutor-bac\memory\`),
  avec la clé SSH du serveur (`ssh moalim-vps`).

## 2. Règles à garder
- **Ne jamais faire de git dans `C:\Users\HP\Desktop\ai-tutor-bac`** (main local très en retard, fichiers non
  commités). Travailler dans un worktree (souvent sparse, sans `frontend/public/media/audio`) et vérifier
  `git rev-parse --show-toplevel` avant chaque commande git. Git Bash : `MSYS_NO_PATHCONV=1` devant les motifs sparse
  qui commencent par « / ». Disque C: presque plein (~6 Go libres).
- **Prod** = branche `prod-gel-ouverture` sur `moalim-vps` (`/opt/moalim`). Commit sur `main`, puis
  `git cherry-pick -x` sur `prod-gel-ouverture` (suffixe « (report de XXXXXXXX) », `-m 1` pour un merge).
  Déploiement : un seul à la fois (`pgrep -af deploy`), copier le dernier `/root/deploy_gel_<date>.sh`, le lancer par
  `setsid nohup … < /dev/null &` ; sauver avant et remettre après `backend/data/libre_journal.jsonl`,
  `schema_gaps.jsonl`, `rag_cache/faiss_*` (chown moalim) ; fini quand le journal dit « ✅ Moalim déployé ».
  Retour arrière : `bash /opt/moalim/deploy/retour-arriere.sh`. **Toujours avec l'accord du responsable.**
- **Pages publiques** (`/var/www/moalim/{cours-ondes,2bacpcf,TCF,tronc-commun}`) : pas reconstruites par le
  déploiement. Après tout changement du lecteur : `scripts/publier_<page>.py --sans-envoi`, puis envoyer
  `index.html` + `assets/` et les médias absents du serveur.
- **Carte GPU de la voix** (Vast 3090, instance 65187656, relais `moalim-relais-voix`) : réveillée seulement par la
  parole ou le micro, éteinte 5 min après. **Ne pas louer d'autre carte.** Lots de voix : vLLM, 16 en parallèle,
  un seul passage (skill `voix-du-cours` § 3 zero). Voix v8.1 « Bodi », jamais Amine.
- Sous-agents en modèle **Opus**. Noter chaque règle ou décision dans la mémoire du projet.

## 3. État des branches (12/12, 12 h)
| Branche | Tête | État |
|---|---|---|
| `main` | `9724dabe2` | **tout est fusionné** : moustique, nationaux SVT et PC, carrousel des énoncés, testeurs (flèche + clavier), restes du clavier, mode libre |
| `prod-gel-ouverture` | `9ad483242` | **en ligne** : jusqu'au réveil de la carte au 1er son de l'IA. **Rien des chantiers ci-dessus n'est encore en prod.** |
| `cours-ache-moustique`, `cours-svt4-nationaux-realisme`, `cours-pc-nationaux-realisme`, `enonces-carrousel`, `testeurs-baguette-clavier`, `claude/clavier-restes-7303b7`, `libre-choix-diapo` | — | fusionnées dans main, plus rien à y faire (sauf si une session y commite encore : refusionner) |
| `sauvegarde/agent-a70cfb-5dec` | `c099cdf78` | **locale seulement**, commit sauvé d'un worktree supprimé, à examiner |

Vérifié après la fusion (12/12, 12 h) : 78 JSON de cours valides, `verifier_parcours.py` propre, `tsc -b` 0 erreur,
121 tests du mode libre, de la voix et du lien public : 119 passent, 2 échecs déjà connus (`test_fiche_libre` :
`test_la_preparation_est_courte_et_dans_le_cadre`, `test_le_style_de_nos_profs_suit_la_matiere`). `npm run build`
complet pas relancé après la fusion (le déploiement le fera).

## 4. Décisions qui attendent le responsable
1. Reporter main sur `prod-gel-ouverture` et déployer (cherry-pick des fusions avec `-m 1`, ou fusion de main) : seulement
   après avoir rejoué un cours, un examen et le mode libre dans le vrai lecteur (§ 6 « non vérifié »).
2. Voix nouvelles : sur Kaggle **ferdaous04 et zouhair** (consigne du 12/12), pas sur la carte Vast.
3. Écouter les 114 voix des 4 cours repris (pages d'écoute au § « Reprise des 4 cours cloud »).
4. Mode libre : « tableau périodique / règle de l'octet » hors cadre ou non (`backend/data/curriculum/perimetre.json`).
5. Crédit DeepSeek épuisé (402) : tout passe par Claude en secours.
6. Changer le mot de passe du compte de test.

## 5. Les chantiers, un par un

---

### Voix, carte GPU, labo et liens publics (session « vérifier les commits / GPU / labo / Premium », 11/12)

- **Objectif** : « le GPU reste allumé même quand on ne parle pas : il doit se réveiller à l'utilisation du son et
  s'éteindre après 5 min sans son » ; « on n'entend pas le son à l'ouverture de la démo du labo : commencer par la voix
  d'entrée » ; « bloquer le micro et les réponses de l'IA par voix dans les cours en lien public, étiquette d'erreur
  dorée version Premium, et ces réponses ne doivent pas allumer notre GPU ».
- **Fait et en ligne** (tout déployé, prod = `prod-gel-ouverture` 90e2766e2) :
  - Carte : une page ouverte ne réveille plus jamais la carte (`besoin_de_voix("page")` inerte) ; seuls la parole
    (tts) et le micro (stt) la réveillent ; veille après 300 s sans son. main 7ad504e7 / prod 2dae3a01.
  - Relais `/opt/relais_voix/relais.py` (hors dépôt, service `moalim-relais-voix`, 127.0.0.1:8095) : garde-fou qui
    arrête (vast stop) toute carte trouvée allumée alors que le relais est en veille. Config
    `/etc/moalim/relais_voix.json` {"cartes":[65187656],"veille_s":300}. État : `curl 127.0.0.1:8095/relais`.
  - Labo (`labo-2bac/labo-voix-tuteur.js`) : son refusé par le navigateur → la phrase attend le toucher
    (« 🔇 touche l'écran ») au lieu de passer en sous-titre (c0719cd6 / 1c6ddb9a) ; la démo commence toujours par
    la voix d'entrée, étape 0 (8c48fd08 / 95efa96a). Publié avec `python -I -X utf8 scripts/publier_labo.py labo-2bac`.
  - Lien public Premium (26ae75e4 / 90e2766e) : `frontend/src/services/premium.ts` + `BadgePremium.tsx` (pastille
    dorée « ⚠️🎙️ Micro : version Premium 👑 », bandeau doré « Voix de l'IA » 6 s) ; serveur
    `public_cours.py` : `/voix`, `/transcrire`, question avec audio → 402 ; `/eveil` → {"etat":"premium"}, ne réveille
    rien. Les 4 pages publiques republiées le 11/12 à 22 h 55 (cours-ondes, 2bacpcf, TCF, tronc-commun).
  - Skill `voix-du-cours` § 3 zero : lots de voix toujours en vLLM, 16 en parallèle, regroupés en un seul passage
    (f4dcdffc).
- **Reste à faire** : rien d'obligatoire. Optionnel : regarder une page publique dans un vrai navigateur
  (moalim.online/cours-ondes/) pour voir la pastille dorée en ligne (vérifiée seulement en local).
- **Pièges** :
  - Le déploiement du site NE reconstruit PAS les pages publiques (`/var/www/moalim/{cours-ondes,2bacpcf,TCF,tronc-commun}`).
    Après tout changement du lecteur : `scripts/publier_<page>.py --sans-envoi`, puis envoyer `index.html` + `assets/`
    ET les médias absents du serveur (comparer `find media -type f`) — il en manquait 627 (2bacpcf) et 296 (cours-ondes).
  - Ne pas louer d'autre carte sans l'accord du responsable (« ne pas louer pour le moment »).
  - Un réveil de la carte à l'ouverture d'une séance d'élève connecté est voulu.
- **Mémoire** : carte-voix-eteinte-sans-parole, lots-voix-vllm-economiser-gpu, labo-demo-commence-par-l-entree,
  lien-public-sans-micro-ni-voix-ia, deploiement-attendre-le-bon-processus.
- **Branche** : rien en suspens ; worktree de travail `%TEMP%\wt-voix` (à jour avec main 26ae75e4, peut être supprimé).

---

### Reprise des 4 cours cloud inachevés (maths ch3-ch4, RC/RL/RLC, cinétique, SVT ch2)

**Objectif (demande de l'utilisateur)**
Reprendre en local, un par un, le travail de 4 agents cloud du compte équipe arrêtés le 11/12 vers 12:12 (maths ch3-ch4, RC/RL/RLC, cinétique, SVT ch2 muscle), le finir, le vérifier à l'écran (téléphone paysage 724×350), générer les voix manquantes, puis — sur accords successifs de l'utilisateur — fusionner dans main, ajouter les nouvelles scènes à la révision, déployer.

**Fait et où**
- Branches des agents finies et poussées : `claude/admiring-bell-g5exg3` (maths ch3 suites + ch4 primitives, `70e855361`), `claude/modest-gates-v38o3v` (RC, RL, RLC, `b48ebc6aa`), `claude/epic-gates-ygx557` (cinétique, `aad95a341`), `claude/ecstatic-goodall-7ev3bt` (SVT ch2, `0d5e49d11`).
- Voix v8.1 : 96 pistes (maths 23, élec 48, cinétique 27) puis 18 pistes SVT ch2, posées en `_v30` avec repères ; 0 piste muette dans les 7 cours servis. **Aucune piste écoutée par une personne.** Pages d'écoute : https://moalim.online/_ecoute_f7b3c1965fb775d9ae3f/reprise1212.html (24 pistes) et …/svt2_1212.html (18 pistes).
- Fusion dans `main` sans conflit : 4 merges `5b6b6eaa3`, `678a2e37e`, `0d155f1dc`, `4471ddf51`.
- Révision : `7765e4911` (6 diapositives dont des essentielles dépendent) puis `d397a9f93` (28 scènes réelles : accroches, tirelire, balle, café, réservoir, voitures, robinets, coffre, clés, compteur, banc RC, décharge, sang du muscle, myofibrille, calcium libéré, conversion). Fiches : `backend/data/courses/revision/<cours>.json`, champ `essentiels`.
- Correctif `9b639ed56` : `frontend/public/media/simulations/physics/circuit-rlc-tableau/solution.html`, colonne « Lecture » sur téléphone.
- **En prod** : reports sur `prod-gel-ouverture` (`8af12ae22`, `298d8c6dc`, `8a4d7af9a`, `80d2c9978`, `aa0f1b37e`, `1003cfa10`, `bf67404d8`), déployés (puis la prod est passée à `90e2766e2`, qui les contient).

**Reste à faire**
- Écoute par l'utilisateur des 114 voix (pages ci-dessus) ; mots rares relevés par `verifier_mots.py` (balle, tirelire, tasse, réservoir, robinets, bulle, critère…).
- Rejouer au moins un cours complet et une révision dans le vrai lecteur (seules les scènes et les vérificateurs ont été contrôlés). La révision est plus longue (primitives à 41 %, plafond 45 %) : vérifier que les enchaînements restent naturels.
- Copies `en_attente/` : sans voix ; celle de la cinétique n'a pas les 12 nouvelles diapositives → `verifier_fiches.py --cours backend/data/courses/en_attente phys_ch10_cinetique` échoue (3 « diapo inconnue »). Le cours servi est correct.
- Cinétique : 10 énoncés du national > 900 caractères (le fichier `a6/enonces.py` de l'agent est perdu).
- Maths ch3 : repère « compte » absent pour la baguette sur `su_a5_terme_arith` et `su_a7_terme_geo`.
- Petits défauts visuels sur téléphone : RLC `solution.html` (formule ω₀ minuscule, « U_m = 6 V » contre le titre de l'axe, « rad » contre son cadre) ; SVT `sang.html` textes petits, cheval dessiné à la main, vide en haut à droite de `synthese.html` ; une quinzaine de vues « texte hors cadre » (cinétique, RLC, maths) non relues une à une.

**Contexte indispensable**
- Worktrees sparse : `.claude/worktrees/reprise-{maths,elec,cine,svt2}` ; `git add --sparse` pour les MP3 hors cône.
- Note de passation détaillée et outils : `C:\Users\HP\AppData\Local\Claude-3p\side-session-notes\local_8e7ebfba-a267-45b5-9fd6-eff41b9c68ad\reprise-agents-cloud.md`, `outils/` (`audit_scenes.py`, `capt_vue.py`, `planche.py`, `liste_muettes.py`), captures dans `audit/` et `baguette/`.
- Chaîne de voix (sur `moalim-vps`, `/srv/corpus_v4/voix_lot`) : `liste_muettes.py` → tâches avec `lot_sans_tunnel.py` (python du venv backend + `/etc/moalim/backend.env`) → `colab_v81/lot_vllm_relais.py TACHES SORTIE 16 http://127.0.0.1:8095` (16 en parallèle, un seul passage) → `poser_colab.py DOSSIER` → en local `scripts/voix/poser_en_ligne.py 30 <cours>` → `scripts/reperes_voix.py frontend/public <cours.json>`.
- Pièges : `verifier_pointage.py` donne de faux « moment inconnu » quand la scène écrit `{ nom: '…' }` ; JSON en CRLF dans la copie de travail (édition textuelle, pas de réécriture) ; Playwright : chromium à `C:/Users/HP/AppData/Local/ms-playwright/chromium-1181/chrome-win/chrome.exe` ; pas de session cloud depuis l'application de bureau (à lancer soi-même sur claude.ai/code).
- Mémoire : plusieurs-agents-en-cloud, deploiement-attendre-le-bon-processus, lots-voix-vllm-economiser-gpu, carte-voix-eteinte-sans-parole, renforcement-puis-decouverte, telephone-en-paysage, verifier-worktree-avant-git, agents-avec-opus.

**Comment vérifier**
- `python -X utf8 scripts/verifier_pointage.py backend/data/courses/<cours>.json` — attendu : ch3 3, ch4 0, RC 42, RL 39, RLC 41, cinétique 0, SVT ch2 18 (déjà présents avant, sauf faux positifs RC/RL).
- `cd backend && python -I scripts/verifier_parcours.py` (rien imprimé = bon) ; `scripts/verifier_formules.py` (0) ; `python -X utf8 -I scripts/revision/verifier_fiches.py` (7 fiches « ok ») ; `scripts/voix/poser_en_ligne.py --compter` (0 muette).
- `scripts/verifier_baguette.py <cours.json> --base http://localhost:PORT --sortie DIR --diapo ID` et regarder la planche ; `outils/audit_scenes.py <worktree> <sortie> <cours> --fractions 0.5,1` pour les captures à 724×350.

**Branches**
- `main` contient tout jusqu'à `d397a9f93` ; `prod-gel-ouverture` contient les reports jusqu'à `bf67404d8`.
- `claude/admiring-bell-g5exg3`, `claude/modest-gates-v38o3v`, `claude/epic-gates-ygx557`, `claude/ecstatic-goodall-7ev3bt` : fusionnées, plus rien à y faire.
- Branches locales sans intérêt après fusion : `reprise/maths-ch3-ch4`, `reprise/rc-rl-rlc`, `reprise/cinetique`, `reprise/svt-ch2`, `fusion/reprise-1212`, `report/reprise-1212`, `revision/scenes-reelles`, `report/revision-scenes`. **`sauvegarde/agent-a70cfb-5dec` (`c099cdf78`) : commit local non poussé, sauvé d'un worktree supprimé, à examiner avant de l'effacer.**

---

### National SVT 2020 N, exercice 2 : moustique et AChE (cours SVT 4)

- **Objectif (mots de l'utilisateur, 11/12)** : « veuillez voir l'insecte et améliorer le rendu, je veux qu'il bouge, et revoir de bien expliquer ce sujet de national avec plus de réalisme ». Puis : « en parallèle vérifier les autres sujets de SVT dans le cours et augmenter son réalisme et ses expériences, rendant plus simple », « aussi bien pour les examens des cours de physique chimie et brancher », « si un examen existe avec ancien examen, veuillez faire la mise à jour après la fin ».
- **Fait et où** : branche `cours-ache-moustique` (créée sur origin/main 26ae75e44), un seul commit `b581ef2be`, poussé. PAS fusionné dans main, PAS reporté sur prod-gel-ouverture, PAS déployé.
  - `frontend/public/media/simulations/shared/lexique/lexique.js` : moustique (vol, pose, mort), enzymeAChE, acetylcholine, choline, acetate, carbamate ; fiches `docs/lexique-visuel/moustique.md` et `acetylcholinesterase.md` (+ index README).
  - `frontend/public/media/simulations/svt/relation_gene_proteine-tableau/national.html` : trois vues `ache`, `moustiques`, `hypothese` à la place de l'ancienne ; `exposants.js` copié dans ce dossier.
  - Cours `backend/data/courses/svt_ch4_relation_gene_proteine.json` ET `en_attente/` : nouvelle diapositive `rg_e7a_ache` (question 1), `rg_e7_moustiques` réécrite (question 2), `rg_e7b_hypothese` (pointages seulement, voix inchangée).
  - `backend/data/explications_examens/svt/svt_2020_normale.json` : questions 1 et 2 de l'exercice 2 renvoient aux nouvelles vues (scene:52d00708af pour ache) et aux nouveaux moments ; activité de R à 1 mg/L corrigée (28, pas 29).
- **Reste à faire**
  1. Voix à générer (carte GPU payante : **accord de l'utilisateur pas encore donné**) : `rg_e7a_ache` (voix principale, énoncé du QCM, démonstration, 5 réactions q.0.1, q.0.2, q.1.juste, q.2.1, q.2.2) et `rg_e7_moustiques` (voix principale). Ces deux diapositives n'ont plus de champ `audio`. Lots en vLLM regroupés (skill voix-du-cours § 3 zero).
  2. Vérifier dans le vrai lecteur de cours (seules les scènes ont été testées, hors lecteur).
  3. Relancer `scripts/verifier_baguette.py` en entier sur les trois diapositives.
  4. Fusion dans main, report sur prod-gel-ouverture, déploiement : seulement avec l'accord de l'utilisateur.
- **Contexte indispensable**
  - Worktree sparse `C:\Users\HP\wt-moustique` (fichiers de travail non suivis `_*.py`, `_img/`, `_baguette/` sans valeur, à supprimer).
  - La figure a du document 2 du sujet est un TABLEAU (S : 97/8/0 ; R : 32/32/28 pour 0, 10⁻², 1 mg/L), pas des barres. Souche S blanche, souche R rose.
  - Le vivant bouge même scène figée : horloge du navigateur + `setInterval` qui met `scene.sale = true`.
  - `lexique.js` chargé AVANT `lexique-genetique.js` ; `exposants.js` est par dossier.
  - Identifiant de banque d'une scène = `scene:` + 10 premiers caractères du sha1 de l'URL (`backend/app/services/banque.py`) ; `banque/verifier-data.json` est un instantané généré.
  - Vues `moustiques_seq` et `blackfan` non touchées (blackfan est à la session SVT ci-dessous).
  - Mémoire : vivant-qui-bouge-scene-figee, un-objet-un-seul-dessin, simulations-reelles-qui-bougent, pas-de-photocopie-de-tableau, telephone-en-paysage, national-enonce-puis-demo-sur-figure, verifier-worktree-avant-git.
- **Comment vérifier**
  - Dans `frontend/public` : `python -m http.server 8791`, ouvrir `/media/simulations/svt/relation_gene_proteine-tableau/national.html?vue=ache` (puis `moustiques`, `hypothese`) à 724×350 et sur ordinateur ; console sans erreur ; `window.executeAICommand('play_until', {moment:'mortalite_s'})`.
  - `PYTHONIOENCODING=utf-8 python scripts/verifier_pointage.py`, `backend/scripts/verifier_parcours.py`, `scripts/verifier_formules.py`, `scripts/verifier_baguette.py` sur les deux copies du cours (aucun défaut sur les trois diapositives ; 35 défauts plus anciens ailleurs, non touchés).
  - Images avant/après : dossier de notes `C:\Users\HP\…\side-session-notes\local_fcb37a69-…\moustique-avant-apres\`.
- **Branche** : `origin/cours-ache-moustique` @ b581ef2be, propre, poussée ; rebaser sur main avant le report. Terminé sauf voix et vérification dans le lecteur.

---

### Élèves testeurs : flèche du prof, clavier des exercices, mode libre (état 12/12, 0 h 30)

- **Objectif (mots de l'utilisateur)** : « créer des élèves [testeurs] : un pour le mode cours, les schémas et le positionnement de la flèche du prof avec ce qu'il dit dans tous les cours, je trouve souvent qu'il parle d'une chose et met le point sur une autre ; deuxième élève sur le mode exercice, la simplicité et la richesse du clavier […] flexible à chaque cours » ; puis un troisième : « vérifier les réponses du tuteur sans voix aux questions des élèves [en mode libre] : est-ce qu'il sort du programme, l'ouverture de son propre tableau quand il ne trouve pas de réponse dans la banque, son écriture, ses dessins, précis, réexplique d'une autre manière ». Cadre : « bac PC, non SVT ». Ajouts du 11/12 : numéro de la question + exercice + année/session sur le tableau du tuteur ; mémoire par durées (séance, jour, hier, semaine, mois, anciens mois compactés) ; « le tableau affiché par le prof doit être bien affiché : écriture, schéma, dessin, croquis, fiabilité » ; « quand il allume et entoure les petits nombres ils sont masqués par ce carré » ; « parfois il encadre et allume une zone encore vide, la notion vient d'après ».

- **Fait et où** (rien fusionné dans `main`, rien sur `prod-gel-ouverture`, rien déployé) :
  - Branche `libre-choix-diapo` (poussée, tête `1de87eb68` = wip dessins du tableau du tuteur par-dessus `1f1d8993d` : `services/dessin_du_tuteur.py`, `tests/test_dessin_du_tuteur.py` ; compile, tests NON relancés) : `3cd990dca` question de l'élève d'abord, symboles reconnus (λ, θ, Qr, MnO4…), fil gardé, « ما فهمتش » réexpliqué autrement ; `70917af49` numéro au tableau (`services/numero_au_tableau.py`) et mémoire par durées (`services/fil_des_seances.py`) ; `1f1d8993d` tableau propre du tuteur (`enchainement_cours.consigne_tableau` / `tableau_en_ui` / `a_ecrire`, `_tableau_propre` dans `session_handler.py`), diapo par mot rare (`_par_mot_rare`), λ radioactif, termes translittérés. Rejeu des 39 séances (93 tours) sur une copie du serveur : 19 tableaux ouverts par le tuteur contre ~1 avant. Tests mode libre : 63 réussis, 2 échecs déjà présents avant (`test_la_preparation_est_courte_et_dans_le_cadre`, `test_le_style_de_nos_profs_suit_la_matiere`).
  - Branche `testeurs-baguette-clavier` (poussée, tête `2752f945c` = wip 46 fichiers des testeurs physique et chimie-SVT, JSON valides, NON relus, NON rejoués ; avant : `f93f4eb26`) : clavier `400f5ce05` constat, `94f0ccd47` nouveau clavier par matière et chapitre (`clavierTouches.ts`), `3102c6f34` 0 erreur de style (`clavierFlottantEtat.ts`, `clavierChamp.ts`) — tsc 0 erreur, build réussi, 6 tests sur 6 ; flèche maths `3a8689fe4` constat, `3355aa6cc` la scène attend la voix (`demarrer: pause` sur 111 diapos), `9c644f26a` doigt plus sur une zone vide (59 → 25), `ef195b4eb` rapport ; flèche physique `f93f4eb26` constat cours 1 à 6.
  - Rapports dans le dépôt : `docs/testeurs-1112/clavier/`, `fleche-maths/`, `fleche-physique/`.

- **Reste à faire** :
  1. Flèche physique (`phys_ch1`–`phys_ch8`) et flèche chimie-SVT (`phys_ch9`–`phys_ch13`, `svt_ch1`–`svt_ch4`) : deux sous-agents actifs dans `C:\Users\HP\wt-testeurs`, commités en wip `2752f945c` à 0 h 45 ; ils continuent par-dessus (vérifier `git log origin/testeurs-baguette-clavier` et `git -C C:\Users\HP\wt-testeurs status`). Rien encore sur `phys_ch7`, `phys_ch8`, `svt_ch1`.
  2. Kit commun des scènes, à corriger UNE fois (proposé au § 4-5 de `docs/testeurs-1112/fleche-maths/rapport.md`) : `frontend/public/media/simulations/shared/tableau/tableau.css` l. 171 (halo jaune plein qui masque les petits nombres : 247 cas en maths → cadre sans fond, trait sous le chiffre sous 18 px) ; `tableau.js` l. 622-624 (serrer le halo sur l'encre) et l. 524 (pas d'anneau tant que la boîte est vide ; 25 cas restants) ; le halo ne suit pas le recentrage ni la bulle « Arrêt sur image » ; après pause/relance la scène file au bout. Attendre la fin des testeurs flèche, puis re-mesurer les 23 cours.
  3. Maths : 10 `play_until` encore refusés (df_va2, df_co2, df_bi6, su_c2, su_c7, su_f2, nc_m3_b) ; 3 corrections non applicables à `en_attente/` (pr_l3, pr_c6, nc_a1).
  4. Clavier : suite dans la section « Clavier des exercices » ci-dessous ; leurres SVT de la rangée ★ à relire par un prof ; 2 remarques de style dans `CoursePlayer.tsx` (l. 74 et 733).
  5. Mode libre : suite dans la section « Mode libre : corrections restantes du tableau du tuteur » ; plantage du scénario `profil_cours_lacunes` (`KeyError('cours')`).

- **Contexte indispensable** :
  - Worktrees : `C:\Users\HP\wt-libre` (branche `libre-choix-diapo`, extraction partielle backend) ; `C:\Users\HP\wt-testeurs` (branche `testeurs-baguette-clavier`, sparse SANS `frontend/public/media/audio`, `backend/data/tts_cache`, `backend/data/extracted`, `backend/cours` ; `frontend/node_modules` installé). Piège Git Bash : préfixer `MSYS_NO_PATHCONV=1` aux motifs sparse commençant par « / » (sinon les audios, 5 Go, sont extraits).
  - Simulateur du mode libre, sans voix : sur `moalim-vps`, copie `/tmp/testeur_libre/b` (jamais `/opt/moalim`) : `cd /tmp/testeur_libre/b && set -a && . /etc/moalim/backend.env && set +a && SUPABASE_URL=http://127.0.0.1:9 /opt/moalim/backend/.venv/bin/python /tmp/testeur_libre/lancer.py scenarios.json sortie.json` ; comparaison `comparer.py`. **Ne jamais tester le mode libre sur moalim.online** quand la voix doit rester éteinte (une séance réveille la carte GPU à `init_session`).
  - Trois garde-fous retiraient le tableau du tuteur pendant une étape du cours : `enchainement_cours.nettoyer_reponse`, `_une_seule_figure_ce_tour`, le rappel « explique la diapositive » collé au message de l'élève ; plus `craie_courte` (6 lignes de 10 mots).
  - Cause de la flèche décalée (maths) : la scène s'écrit seule dès le chargement, à 1,5× ; le premier `play_until` arrive trop tard et le kit le refuse ; le kit allume la DERNIÈRE occurrence du nombre dit.
  - Notes hors dépôt : `C:\Users\HP\AppData\Local\Claude-3p\side-session-notes\local_fcb37a69-c60d-4ba0-a9bb-958b050e8192\` (`eleve3_mode_libre/rapport.md`, `avant_apres.txt`, `tableaux_du_tuteur.txt`, `scenarios.json` ; `eleve1_*`, `eleve2_clavier` ; `briefs_cloud/`).
  - Mémoire : libre-numero-au-tableau-et-memoire-par-durees, libre-tableau-propre-du-tuteur, allumage-cadre-lisible-et-apres-l-ecriture, mode-libre-test-sans-voix-1112, programme-hors-cadre.

- **Comment vérifier** :
  - Mode libre : dans `wt-libre/backend`, `SUPABASE_URL=http://127.0.0.1:9 SUPABASE_SERVICE_ROLE_KEY=<jeton factice JWT> SUPABASE_ANON_KEY=<le même> SUPABASE_JWT_SECRET=x python -m pytest app/tests/test_fiche_libre.py app/tests/test_libre_reponse_ou_sujet.py app/tests/test_enchainement_cours.py app/tests/test_parcours_mode_libre.py app/tests/test_fil_des_seances.py app/tests/test_numero_au_tableau.py app/tests/test_tableau_du_tuteur.py` (63 réussis, 2 échecs connus), puis rejeu ciblé sur la copie du serveur.
  - Clavier : dans `wt-testeurs/frontend`, `npx tsc -b`, `npm run build`, `node --test tests/clavier.test.mjs`.
  - Flèche : `python -m http.server 8772 --directory frontend/public` + `audit_baguette.py` (notes `eleve1_maths/`) ; images avant/après dans `docs/testeurs-1112/fleche-*/images/`.

---

### Clavier des exercices — finir le travail du testeur n° 2

- **Objectif (mots de l'utilisateur)** : « les élèves ne trouvent pas sur le clavier les éléments pour répondre » ; un clavier simple, riche, qui s'adapte à chaque cours (SVT, maths, physique, chimie). Ajouts : « aussi bien les numéros à côté » ; « au moment de la saisie le champ de la réponse doit être visible et l'élève voit ce qu'il écrit, téléphone et PC, dans les deux modes » ; « pour SVT aussi les mots pour créer des phrases selon la question ».
- **Fait et où** : branche `claude/clavier-restes-7303b7` (partie de `testeurs-baguette-clavier` @ 9c644f26a), commit `17414f1a7` poussé. PAS fusionné dans main, PAS sur prod-gel-ouverture, PAS déployé.
  - pavé des chiffres à côté des touches (bouton « 0-9 ») ; écran en haut du clavier qui montre en direct ce qu'on écrit ; sur écran tactile le clavier ouvert met `inputMode=none` (plus de clavier du téléphone par-dessus), bouton « abc » pour y revenir ; le champ revient à l'écran après chaque touche.
  - touches d'exposants/indices lisibles (x blanc, exposant jaune gras) ; onglet « 123 » affiché « x² x₁ ».
  - maths/physique : saisie directe (x^2, u_n, u_(n+1), <=, =>, <=>, ->, +inf, sqrt, pi, lambda…) ; symboles ½, z̄, ā, √ seul, ᴬ ; intervalles, limites, e^(iθ) ; rangée fixe maths refaite.
  - SVT : mots de l'énoncé + liaisons de phrase dans « ★ », petits mots dans « Rédiger ».
  - « Ma copie » : bug corrigé (les gabarits écrivaient « ▮ »).
  - `docs/testeurs-1112/clavier/leurres_svt.md` : 366 questions SVT, aides/pièges, pistes refusées (à relire par un prof).
  - Vérifié : tsc -b propre ; eslint propre sur les fichiers du clavier ; `npm run build` OK (8 min) ; `tests/clavier.test.mjs` 9/9 (un test sans rapport, syllable-envelope, échoue seulement parce que les audios sont exclus du worktree).
- **Reste à faire, dans l'ordre** :
  1. Passage sur les vrais écrans : exercice (4 matières), « Ma copie », examens (serveur simulé), à 724×350, 390×780 et 1366×768 ; mesures (champ visible, écran = champ, texte ≥ 15 px, touches ≥ 36 px, pavé dans l'écran) et corrections.
  2. Lecteur de cours (`/dev/course-player?deck=phys_ch6_dipole_RC&diapo=rc_e2a_additivite` et `deck=phys_ch9_transformations_lentes_rapides&diapo=tl_np1_demi`) et mémoire (`/dev/memoire`) : pas encore ouverts.
  3. Captures « avant » sur l'appli réelle (`git checkout 9c644f26a -- <fichiers du clavier>`, capturer, puis `git checkout HEAD -- <fichiers>`), puis rapport `docs/testeurs-1112/clavier/rapport.md` avec images avant/après.
  4. Rejouer les 48 réponses du testeur (`jouer_eleve.py`) pour chiffrer les gestes en maths.
  5. Lire le résultat complet de `eslint .`.
  6. **Essayer sur un vrai téléphone** (`inputMode=none` et retour « abc ») avant toute mise en prod.
- **Contexte indispensable** :
  - Fichiers : `frontend/src/components/course/{clavierTouches.ts, ClavierScientifique.tsx, ClavierFlottant.tsx, clavierFlottantEtat.ts, clavierChamp.ts, clavierVue.ts (nouveau), SaisieReponse.tsx}`, `components/exam/AnswerInput.tsx`, `pages/ExercicePage.tsx`, `tests/clavier.test.mjs`.
  - Script des vrais écrans : notes `…\side-session-notes\local_fcb37a69-…\clavier_restes\ecrans.py` (`python ecrans.py 5173 apres [ecran] [taille]`) ; captures dans `clavier_restes/captures/` ; scripts du 1er testeur dans `…/eleve2_clavier/scripts`.
  - `npm run dev` dans frontend (port 5173), très lent sur ce PC (24 s la première page).
  - Mode libre : la carte « réponse écrite » n'est jamais ouverte (LearningSession ignore `forme=ecrit`), l'élève écrit dans la barre, qui n'a pas le clavier de symboles — non touché.
- **Comment vérifier** : `cd frontend ; npx tsc -b ; node --experimental-strip-types --test tests/clavier.test.mjs ; npm run dev` puis http://localhost:5173/dev/exercices/math_ex_ch3_suites_4 (cliquer dans le champ : clavier ouvert, pavé à droite, écran en haut).
- **Mise à jour 1 h 10** : commit `4229a3c69` — sur la vraie page d'exercice, 12 passages bons (4 matières, téléphone couché, debout, ordinateur : question et champ visibles, aucun symbole introuvable, texte ≥ 15 px, touches ≥ 36 px). « Ma copie » et les examens restent à passer.
- **Branche / worktree** : `claude/clavier-restes-7303b7`, worktree `C:\Users\HP\Desktop\ai-tutor-bac\.claude\worktrees\clavier-restes-7303b7`, propre (tout poussé).

---

### Autres chantiers du 12/12 (mode libre, nationaux SVT et PC)

#### Mode libre : schémas et courbes sur le tableau du tuteur

- **Objectif (mots de l'utilisateur)** : « le tableau affiché par le prof doit être bien affiché : écriture, schéma, dessin, croquis, fiabilité, et tout de meilleure qualité ». Puis le 12/12 : « ne pas toucher les examens, c'est ma faute ».
- **Fait et où** : branche `libre-choix-diapo`, worktree `C:\Users\HP\wt-libre`, commits `f26b72db2` puis `58b0c6753`, poussés. NI fusionné, NI sur prod-gel-ouverture, NI déployé. Nouveau `backend/app/services/dessin_du_tuteur.py` : dans `<tableau>`, la ligne `schema: <id>` (schéma du catalogue proposé par la séance, aucun autre ne s'ouvre) et `courbe: f(x) = … sur [a ; b]` (points calculés par le serveur, asymptote jamais traversée). Branché dans `enchainement_cours.py` (`tableau_en_ui`, `consigne_tableau`), `session_handler.py` (`_schemas_du_tour`), `croquis_libre.py` (la courbe scellée passe). Aussi : diapo « module et argument » corrigée, « رسم ليا » compté comme question, carte du chapitre écartée, une formule n'est plus prise pour un génotype (1/x̄), scénario `profil_cours_lacunes` du simulateur réparé.
- **Reste à faire, dans l'ordre** :
  1. Rejouer `dessin.json` sur la copie du serveur avec `58b0c6753` — au rejeu précédent (avant ce commit) : 0 dessin à l'écran sur 13 questions (la seule courbe demandée était retirée par `croquis_libre` ; le modèle n'écrit `courbe:`/`schema:` qu'une fois sur 5 tableaux : consigne à renforcer).
  2. « رسم ليا la courbe ديال f(x) = x² − 4x + 3 » ouvre encore « Le miroir y = x » et le tuteur parle de f⁻¹.
  3. « la courbe ديال uC ف la charge » ouvre la décharge.
  4. Défauts du front non corrigés : `boardLines.tsx::AnimatedGraph` graduations fontSize 9 → ~6 px sur téléphone ; `formuleEnClair` met un exposant dans `\text{}` → LaTeX rouge ; zone de dessin de LiveBoard trop petite à 724×350.
  5. Décision du responsable : tableau périodique / règle de l'octet hors cadre ou non (`perimetre.json` pas touché).
- **Contexte indispensable** : note complète `C:\Users\HP\AppData\Local\Claude-3p\side-session-notes\local_f3501fd6-6c1a-4e32-8ad5-27afecc1a761\libre_dessin_du_tuteur\reprise.md` (avec `relecture.txt`, `relecture2.txt`, `dessin.json`). Page d'essai hors dépôt `C:\Users\HP\essai-tableau` (vrai composant du tableau, `node serveur.mjs` port 5199, `capturer.py`, images dans `images\`). Rejeu : copie `/tmp/testeur_libre/b` sur moalim-vps, `lancer_b.py`, jamais `/opt/moalim` ni le vrai site (la carte GPU se réveillerait). Pièges : quatre garde-fous retirent ce que le tuteur écrit en trop (`nettoyer_reponse`, `_une_seule_figure_ce_tour`, `craie_courte`, `croquis_libre`). Mémoire : libre-tableau-propre-du-tuteur.
- **Comment vérifier** : `cd backend`, variables Supabase factices, `python -m pytest app/tests/test_dessin_du_tuteur.py app/tests/test_croquis_libre.py` (29 + 4 passent). Série du mode libre avant les dernières corrections : 87 passent, 2 échouent (déjà avant, `test_fiche_libre`) ; pas relancée en entier après `58b0c6753`.
- **Branche** : `libre-choix-diapo` dans `C:\Users\HP\wt-libre`, tout poussé ; `backend/data/banque_exercices_manques.jsonl` est produit par les tests, à ne pas commiter.

#### Nationaux SVT du cours 4 (relation gène-protéine) : scènes plus réalistes

- **Objectif (mots de l'utilisateur)** : « en parallèle vérifier les autres sujets de SVT dans le cours et augmenter son réalisme et ses expériences, rendant plus simple » (tous les nationaux du cours `svt_ch4_relation_gene_proteine` sauf le 2020 N moustiques). Ajout du 12/12 : « si un examen existe avec ancien examen, veuillez faire la mise à jour après la fin ».
- **Fait et où** : commit `82465958e` sur `origin/cours-svt4-nationaux-realisme` (basée sur main `26ae75e44`). PAS fusionné, PAS sur prod-gel-ouverture, PAS déployé. 4 fichiers : `frontend/public/media/simulations/svt/relation_gene_proteine-tableau/national.html` (partie blackfan seulement) et `examen.html` (vue `amelogenine_pas` refaite, vue `reperages` corrigée pour téléphone), `backend/data/courses/svt_ch4_relation_gene_proteine.json` et `en_attente/` (pointage de `rg_e5a_document`, `rg_e5_national`, `rg_e8_ribosomes`, `rg_e8b_hemoglobine`).
  - 2022 N ex. 1 Blackfan-Diamond : fait (histogramme barres collées + personnes peintes, puis ribosomes et hémoglobine comptés en allumant).
  - 2024 N ex. 2 amélogénèse : fait (document 1 rangée par rangée, puis document 2 ; réponse après sa consigne).
  - 2025 N : énoncé de la vue `reperages` lisible sur téléphone (lignes encore serrées).
  - Aucun texte parlé changé : aucune voix à régénérer.
- **Reste à faire** :
  1. « Ancien examen » : recherche faite, mise à jour PAS faite. À comparer aux nouvelles scènes : `frontend/public/media/simulations/banque/svt_ch4_relation_gene_proteine/national-mutations.html` (+ `banque/verifier-data.json`, `backend/data/banque/index/svt_ch4_relation_gene_proteine.json`) ; `backend/data/explications_examens/svt/svt_2022_normale.json` (ses repères existent-ils encore dans la vue blackfan ?) ; `backend/data/examens_cablage.json`, `backend/scripts/cablage_examens/corrections_svt.py`, `frontend/public/media/examens/svt/2022-normale.json`. Rien trouvé pour 2024 N et 2025 N, à confirmer.
  2. Regarder les 4 diapositives dans le vrai lecteur de cours.
  3. 2025 N : document 1 (peroxysome, ALDP) joué nulle part → nouvelle diapositive + voix ; aérer l'interligne de l'énoncé sur téléphone.
  4. Drépanocytose (`rg_e6_drepanocytose`) pas refaite ; idée : personne malade + vaisseau peints.
  5. 2024 N : la scène écrit « émail atteint / Personne malade », le sujet « Émail dentaire anormal / Personne atteinte » (à aligner sur le sujet) ; doublon possible ARNm/acides aminés entre figure et colonne de démonstration de `rg_e5_national`.
- **Contexte indispensable** :
  - **Recouvrement** avec `cours-ache-moustique` sur `national.html` : cette branche ne touche que la section « 2022 N : Blackfan-Diamond » et la ligne `blackfan: {…}` des vues. En cas de conflit, fusionner à la main en gardant les deux parties.
  - `lexique.js` commence par `if (window.Lexique) return;` : chargé après `lexique-genetique.js` il ne fait rien → la vue blackfan utilise un chargeur `bfLexique()` (inutile mais sans danger si l'ordre de chargement change).
  - Les deux vues ont `encre: [0, 4, 760, 418]` (sinon le bas est coupé) et vivent à l'arrêt (horloge + `scene.sale`).
  - Moments de `amelogenine_pas` renommés (doc_saine, document, q1, rel_saine, rel_malade, q1_reponse, q2, arnm_normal, aa_normal, arnm_mute, aa_mute, q2_reponse, q3, q3_reponse) : tout autre écran qui pointe l'ancienne vue est à revoir.
  - Notes, outils, images : `C:\Users\HP\AppData\Local\Claude-3p\side-session-notes\local_fcb37a69-c60d-4ba0-a9bb-958b050e8192\svt4_nationaux\` (`audit.md`, `planche_avant_apres.jpg`, `avant/`, `apres/`, `outils/capt.py`, `outils/maj_cours.py`).
  - Mémoire : national-enonce-puis-demo-sur-figure, national-par-parties, croquis-realistes, simulations-reelles-qui-bougent, compter-en-allumant, histogramme-barres-collees, telephone-en-paysage, vivant-qui-bouge-scene-figee, verifier-worktree-avant-git.
- **Comment vérifier** : `node --check` sur le script des deux html ; captures 724×350 et 1280×640 avec `outils/capt.py` ; `python scripts/verifier_pointage.py` (35 défauts par copie, tous sur d'autres diapositives) ; `python -I backend/scripts/verifier_parcours.py` ; `python -I scripts/verifier_formules.py` ; `python scripts/verifier_baguette.py --diapo rg_e5a_document rg_e5_national rg_e8_ribosomes rg_e8b_hemoglobine` (0 défaut).
- **Branche / worktree** : `C:/Users/HP/wt-svt4-nationaux` (sparse), branche `cours-svt4-nationaux-realisme` = origin, propre.

#### Nationaux des cours de physique-chimie : réalisme et branchement

- **Objectif (mots de l'utilisateur, 11/12)** : « revoir de bien expliquer ce sujet de national avec plus de réalisme », « aussi bien pour les examens des cours de physique chimie et brancher », « si un examen existe avec ancien examen veuillez faire la mise à jour après la fin ». Périmètre : nationaux des 13 cours `phys_ch1` … `phys_ch13`.
- **Fait et où** : commit `215768aed` sur `cours-pc-nationaux-realisme`, poussé. Non fusionné, non reporté, non déployé.
  - Un seul fichier : `frontend/public/media/simulations/physics/circuit-rlc-tableau/figures.html` (figures `fig_2020N` et `fig_2025N` du cours 8 RLC).
  - Sujets refaits : 2020 N (diapos `lc_n1_2020N`, `_b`, `_c`) et 2025 N (`lc_n2_2025N`, `_b`) : montage réel du sujet (banc.js + lexique), courant qui bouge pendant que la figure se trace, tableaux qui se suivent, lectures allumées sur la figure, toute la largeur, texte ≥ 15 px à 724×350.
  - Moments et repères gardés : aucun texte parlé, aucun JSON de cours modifié. Aucune voix à générer.
  - Audit des 13 cours (320 diapos de national, 166 scènes capturées aux deux tailles), hors dépôt : `C:\Users\HP\AppData\Local\Claude-3p\side-session-notes\local_fcb37a69-c60d-4ba0-a9bb-958b050e8192\pc_nationaux\audit.md` (+ `avant/`, `avant_warp/`, `apres/`, `planches/`, `outils/`).
- **Reste à faire** (par gravité, détail dans `audit.md` § 2) :
  1. Cours 7 RL : `rl_n1_2022R`, `rl_n2_2024N`, `rl_t4_national`, `rl_e7_2021R`, `rl_e8_2019R`, `rl_b10_national` (`dipole-rl-tableau/figures.html`) : schémas à la craie sans montage, textes à 12 px.
  2. Cours 6 RC : `rc_n1_2019`, `rc_n2_2021R`, `rc_e8_national`, `rc_l4_deduire` (`dipole-rc-tableau/figures.html`) : même défaut.
  3. Pages pas-à-pas des cours 6 à 9 (~40 diapos, `pas-a-pas.js`) : étiquettes qui se chevauchent (« τ = 50 ms » en double, « (C₁) » sous « E = 12 V », « étape n sur 9 » sur « Ta copie »), banc minuscule sur `lc_np0_sujet`.
  4. Chimie cours 10 à 13 : pages de calcul trop denses, textes de 7 à 11 px au téléphone (`td_n2`…`td_n4b`, `td_e6`, `ee_n1`…`ee_n6`, `ab_b3`, `ab_k4`, `ab_n5`, `ci_n6a`…).
  5. Cours 5, 4, 3 : quelques chevauchements (`en_e4_polonium`, `en_a3_comparer`, `ra_f3_famille2024`, `ol_x3d_2021_lambda`).
  6. Découpage énoncé/réponse (règles 33 et 48) : plusieurs énoncés avant une seule réponse (`rc_n1_2019`, `rl_t4_national`, `rl_n1_2022R`, `lc_n1_2020N`) : nouveau texte parlé → nouvelles voix (sur Kaggle ferdaous).
  7. Démonstrations sans ligne « allumée » dans 11 cours (compte dans l'audit).
  8. « Ancien examen » (explications d'examen, banque) pour 2020 N et 2025 N RLC : à vérifier après fusion.
- **Contexte indispensable** :
  - Méthode à réutiliser (dans le `figures.html` du RLC) : `VIVANTES` (figures redessinées même à l'arrêt, cadre sur toute la largeur), `apres(nom)` + `fantome(c, efface, fn)` pour effacer un tableau sans décaler les instants, `banc()`, `spot()`, `ligneRes()`, `tailleLigne()`, `TRACE`, option `xtBas` de `graphe()`.
  - Pièges : le cadre des `figures.html` reste à 760 de large hors mode « large » ; ce qui est peint après une étiquette la recouvre (poser le banc avant ses étiquettes) ; fond de page transparent (fond sombre pour les captures) ; `verifier_pointage.py` signale à tort les repères des pages pas-à-pas (41 au cours 8, avant comme après).
  - Machine lente : un seul navigateur et un seul serveur à la fois.
  - Ne pas toucher à la fin de `shared/lexique/lexique.js` ; chaque cours existe en deux copies (servie + `en_attente/`) à modifier ensemble par id de diapo.
  - Mémoire : simulations-reelles-qui-bougent, simulation-d-abord, telephone-en-paysage, national-par-parties, national-enonce-puis-demo-sur-figure, compter-en-allumant, nombre-dit-allume, charte-des-couleurs, un-objet-un-seul-dessin, verifier-worktree-avant-git.
- **Comment vérifier** : servir `frontend/public` (`python -m http.server 8795`), ouvrir `/media/simulations/physics/circuit-rlc-tableau/figures.html?fig=fig_2020N` (puis `&depart=C`, `&depart=phase`) et `?fig=fig_2025N` (`&depart=signe_i`) ; `outils/essai.py` et `outils/depart.py` du dossier de notes ; `python scripts/verifier_baguette.py backend/data/courses/phys_ch8_circuit_RLC.json --base http://localhost:8795 --diapo lc_n1_2020N` (0 défaut) ; planches `planches/avant_apres_ch8_tel.jpg` et `_pc.jpg` (PC pas refaite après les dernières finitions).
- **Branche / worktree** : `cours-pc-nationaux-realisme` = origin `215768aed`, worktree `C:/Users/HP/wt-pc-nationaux` (sparse), propre.

---

## 6. Bilan pour compléter : fait, pas encore vérifié, pistes à découvrir

### 6.1 Fait et vérifié
- **En ligne (prod 9ad48324)** : carte louée réveillée seulement par la voix de l'IA ou le micro (ni page, ni ouverture de
  cours ou du mode libre), veille 5 min, garde-fou du relais ; lien public : micro et voix IA réservés au Premium
  (pastille dorée, 402 côté serveur), les 4 pages publiques republiées ; labo : la démo commence par la voix d'entrée,
  son refusé = la phrase attend le toucher ; les 4 cours cloud repris (maths ch3-ch4, RC/RL/RLC, cinétique, SVT ch2) et
  la révision avec 28 scènes réelles.
- **Dans main, vérifié hors lecteur** : clavier par matière (pavé 0-9, écran de saisie, saisie directe, mots SVT) passé
  sur la vraie page d'exercice (4 matières × 3 tailles) ; scènes refaites des nationaux SVT 2020 N (moustique), 2022 N
  (Blackfan), 2024 N (amélogénèse), RLC 2020 N et 2025 N (captures téléphone/PC, `verifier_baguette` 0 défaut) ; flèche
  du prof en maths (scène attend la voix, doigt plus sur une zone vide : 59 → 25) ; mode libre : numéro au tableau,
  mémoire par durées, tableau propre du tuteur (19 tableaux au rejeu contre ~1), tests unitaires.

### 6.2 Fait mais PAS encore vérifié (à faire en premier)
- **Rien n'a été rejoué dans le vrai lecteur de cours avec la voix** : moustique (`rg_e7a_ache`, `rg_e7_moustiques`,
  `rg_e7b_hypothese`), SVT 4 (`rg_e5a_document`, `rg_e5_national`, `rg_e8_ribosomes`, `rg_e8b_hemoglobine`), RLC
  (`lc_n1_2020N`…`lc_n2_2025N_b`), carrousel des énoncés d'examen, cours repris + révision.
- **Voix du moustique** : 9 pistes (2 729 car.) en lot sur Kaggle ferdaous et zouhair (`academy-tts-v81moustique`,
  liste `/srv/corpus_v4/voix_lot/liste_moustique1212.json`), **restées en file d'attente chez Kaggle** au 12/12 11 h 30.
  Quand un lot finit : `KERNEL_LOT=academy-tts-v81moustique bash lancer_lot.sh 1 recuperer` (ou `2`), puis
  `scripts/voix/poser_en_ligne.py 30 svt_ch4_relation_gene_proteine` et `scripts/reperes_voix.py`, page d'écoute.
- **Flèche du prof en physique et chimie-SVT** : commit wip (46 fichiers de pointage), JSON valides, **ni relu ni
  rejoué** ; rapports des deux testeurs jamais arrivés ; rien sur `phys_ch7`, `phys_ch8`, `svt_ch1`.
- **Mode libre, dessins du tuteur** (`dessin_du_tuteur.py`) : au dernier rejeu, 0 dessin à l'écran sur 13 questions
  (le modèle écrit rarement `schema:`/`courbe:`) ; rejouer `dessin.json` sur la copie du serveur.
- **Clavier** : « Ma copie », examens, lecteur de cours (`/dev/course-player?deck=phys_ch6_dipole_RC&diapo=rc_e2a_additivite`),
  mémoire (`/dev/memoire`) pas passés ; `inputMode=none` + bouton « abc » **à essayer sur un vrai téléphone**.
- **Carrousel des énoncés** (`CourseFocusStage.tsx`) : téléphone : 87 énoncés sous 13 px, 7 débordent encore ; si la
  voix est mise en pause au milieu, la page tourne quand même.
- **Mode libre en ligne** : numéros au tableau et « déjà expliqué hier » vérifiés seulement par tests unitaires.
- **Les 114 voix des cours repris** : aucune écoutée par une personne.

### 6.3 Pistes à découvrir / à corriger ensuite
- **Kit commun des scènes** (`shared/tableau/tableau.css` l. 171, `tableau.js` l. 524 et 622-624) : halo jaune qui masque
  les petits nombres (247 cas en maths), anneau sur une boîte encore vide (25 cas), halo qui ne suit pas le recentrage ni
  « Arrêt sur image », scène qui file au bout après pause/relance. Corriger une fois, puis re-mesurer les 23 cours.
- **Physique-chimie** (audit `pc_nationaux/audit.md`) : RL et RC nationaux à la craie sans montage (textes 12 px), pages
  pas-à-pas des cours 6-9 avec étiquettes qui se chevauchent, chimie 10-13 trop dense au téléphone (7-11 px),
  découpage énoncé/réponse (règle 48) qui demandera de nouvelles voix, démonstrations sans ligne allumée dans 11 cours.
- **SVT cours 4** : 2025 N document 1 (peroxysome, ALDP) joué nulle part (nouvelle diapo + voix) ; drépanocytose
  (`rg_e6_drepanocytose`) pas refaite ; 2024 N : mots de la scène à aligner sur le sujet ; « ancien examen »
  (`national-mutations.html`, `svt_2022_normale.json`, `examens_cablage.json`, `2022-normale.json`) pas mis à jour.
- **Mode libre** : parabole qui ouvre « Le miroir y = x », charge de u_C qui ouvre la décharge ; front du tableau
  (`AnimatedGraph` graduations ~6 px, `formuleEnClair` exposant dans `\text{}`, zone de dessin trop petite à 724×350) ;
  la carte « réponse écrite » n'a pas le clavier de symboles.
- **Maths** : 10 `play_until` encore refusés (df_va2, df_co2, df_bi6, su_c2, su_c7, su_f2, nc_m3_b) ; repère « compte »
  absent sur `su_a5_terme_arith`, `su_a7_terme_geo`.
- **Cours repris** : cinétique, 10 énoncés du national > 900 caractères ; copies `en_attente/` sans voix (cinétique sans
  ses 12 nouvelles diapos) ; RLC `solution.html` et SVT `sang.html`/`synthese.html` petits défauts sur téléphone.
- **Coût de la carte louée** : le disque coûte ~0,27 $/jour même éteinte ; crédit Vast restant ~1,8 $ au 12/12.
