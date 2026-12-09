# Reprendre le travail sur ce PC (quand le quota Claude est fini)

Tout le travail est sur ce PC (dossier `C:\Users\HP\Desktop\ai-tutor-bac`), sur le serveur `moalim-vps` et sur la
branche `cours-en-construction`. Rien n'est lié au compte Claude : un autre membre de l'équipe peut continuer.

## 1. Changer de compte
- **Application Claude (bureau)** : en bas à gauche → profil → *Se déconnecter*, puis se connecter avec le compte du
  collègue. Ouvrir l'onglet **Code** et choisir le dossier `C:\Users\HP\Desktop\ai-tutor-bac`.
- **Terminal** : `claude` dans le dossier, puis `/logout` et `/login`.

Restent sur le PC, quel que soit le compte : les fichiers, la mémoire du projet
(`C:\Users\HP\.claude\projects\C--Users-HP-Desktop-ai-tutor-bac\memory\`), la clé SSH du serveur, git.
**La routine cloud** (construction des cours, toutes les 2 h) tourne sur le compte d'origine : elle s'arrête aussi
quand son quota est fini, et repart seule quand il revient.

## 2. Première phrase à donner à Claude
> Lis REPRISE_EQUIPE.md (d'abord le § 3 octodecies, le plus récent — point du 9 décembre au soir : ce qui est en
> ligne, branche `cours-conduite-du-tour` à fusionner —, puis le § 3 septdecies (suivi de l'élève, cours du soir),
> le § 3 sexdecies (voix v8.1 sur Modal, mode libre refondu en cours particulier, examens et exercices câblés)
> et le § 4) et la mémoire du projet, puis
> continue : ce que l'utilisateur teste en séance, les décisions du § 4, déploiement avec mon accord.

Les sous-agents doivent tourner avec le modèle **Opus**. La voix est toujours **Bodi**, jamais Amine. On ne déploie
le serveur **qu'avec l'accord** du responsable.

## 3. Où en est-on (12 novembre 2026)
- **19 cours** sur le lien libre : https://moalim.online/cours-ondes/?matiere=physique · `?matiere=svt` · `?matiere=maths`
  (math ch1-6, physique-chimie ch1-9, SVT ch1-4). Contrôles du skill cours-concentration : cadre OK partout.
- **Voix** : générée sur le serveur par le compte Kaggle zouhairessaihi (`/srv/corpus_v4/voix_lot/voix_compte2.log`).
  ferdaous04 : quota GPU de la semaine épuisé → relancer quand il revient :
  `ssh moalim-vps bash /srv/corpus_v4/voix_lot/lancer_compte1.sh`
- **Poser les voix prêtes** dans les cours puis republier :
  `bash <scratchpad>/voix_lot/rapatrier.sh 10 <deck> ...` puis `python -I scripts/publier_cours_ondes.py`
  (outils dans le scratchpad de la session : `C:\Users\HP\AppData\Local\Temp\claude\9269525a2680ed40\a857ffbb-cf28-4072-880f-f5ac5134ee69\scratchpad\voix_lot\`
  — à copier ailleurs si ce dossier temporaire est nettoyé).
- **Nouveau cours de la routine** (sur la branche) : réactions (`preparer_reponses.py items` + `blocs.py items` →
  `gen_lot.py` sur le serveur → `poser` / `poser_blocs.py`), énoncés lus (`enonces.py` + `gen_enonces_vps.py`),
  `exporter.py` vers la file des voix, installation sur le serveur, republication.
- **Règle d'écriture** : à l'écran, une formule s'écrit en notation (« g(x) = (2x² − 8)/(x − 2) »), jamais en toutes lettres ;
  les mots (« égale », « au carré ») ne vont que dans la voix.

## 3 bis. Lot de voix en attente (13 novembre 2026)

Les questions en trop ont été retirées des 19 cours (règle 27 : une vraie question par bloc). Quand la
voix enregistrée posait la question à la fin, la fin du texte dit a été coupée : **465 pistes de
diapositives sont à refaire**, et la file du serveur est déjà prête (cours.json à jour, pistes périmées
écartées dans `/srv/corpus_v4/voix_lot/_perimees_13nov/`).

1. allumer le GPU : `ssh moalim-vps bash /srv/corpus_v4/voix_lot/lancer_compte1.sh` (ou `lancer_compte2.sh`) ;
2. suivre : `ssh moalim-vps tail -f /srv/corpus_v4/voix_lot/voix.log` ;
3. poser : `bash <scratchpad>/voix_lot/rapatrier.sh 11 <deck> …` ;
4. republier : `python -I scripts/publier_cours_ondes.py`.

**Ne pas republier avant** : le texte dit a changé, les MP3 en ligne posent encore la question.
Détail et tableau par cours : `docs/audit-questions-progression.md`.

## 3 ter. Règles du 13 novembre 2026 (soir)
Plus de prédiction, fin de bloc = cahier seul, un seul tableau « À toi » par bloc ; les exercices en trop sont gardés
dans `exercices_fin_de_cours` pour une future étape de fin de cours. Détail : `docs/audit-questions-progression.md` § 6.
Quatre cours de chimie (ch10–ch13) ajoutés au lien libre (réactions et énoncés écrits, voix en cours).
**Relancer le lot de voix** : arrêter (`pkill -f "[l]anceur_compte2.py"`), puis `bash attendre_compte2.sh` (attend que le
kernel Kaggle s'éteigne : 2 sessions GPU au plus, sinon le push est refusé et rien ne se fait).

## 3 quater. À reprendre (14 novembre 2026, soir) — cours réécrits en attente de leurs voix

**Ce qui est en ligne** (`main` déployé, lien libre reconstruit sur le serveur) :
- animations manipulables au lieu des tableaux (règle 28) ;
- objets peints en couleur (32) ;
- une seule voix à la fois (29) ;
- questions d'observation avec micro et cartes (30), et leurs 28 voix ;
- cahier avec dessins (31) et ses 12 voix ;
- tableaux de données nés d'une animation (35) ;
- lien libre remis à zéro à chaque visite.

**Ce qui attend : les 23 cours réécrits selon les règles 33 et 34** (une chose à la fois, départ de zéro).
- Ils sont dans `backend/data/courses/en_attente/<deck>.json`, un dossier que le site ne sert pas.
- Les cours en ligne n'ont pas changé.
- Audit et listes de voix : `docs/audit-rythme/README.md` et un fichier par matière.
- Griffith (SVT ch3) : le principe, puis les expériences 1, 2 et 3 une par une, la 4ᵉ trouvée par l'élève (question d'observation), puis le bilan des quatre expériences sur un seul écran (`ig_t1f_bilan`).

### Voix (lot du VPS, compte Kaggle `ferdaous04` seul)
- Le compte 2 (`zouhairessaihi`) n'a plus de quota jusqu'au **21 novembre**, et il reste environ 5,9 h de GPU sur `ferdaous04` cette semaine.
- **Dossiers du lot** : `/srv/corpus_v4/voix_lot/att_<deck>/` ne contient que les pistes sans voix des cours en attente (891 pistes au départ). Les dossiers `<deck>/` gardent les réactions des cours en ligne.
- **Ordre de la file** (relance du 14/11 à 18 h 15) : `VOIX_D_ABORD=att_svt_ch3,svt_ch1,svt_ch2,svt_ch3,att_` (script `lancer_compte1_svt3.sh`). Le tri du lot suit l'ordre de la liste.
- **Suivre** : `ssh moalim-vps tail -f /srv/corpus_v4/voix_lot/voix_compte1.log`.
- **Compter ce qui reste** : `scp scripts/voix/compter_restant_vps.py moalim-vps:/tmp/ && ssh moalim-vps python3 /tmp/compter_restant_vps.py`.
- **Relancer le lot** :
  1. `pkill -f "[v]oix_bodi_lot_nouveau.py"` ;
  2. attendre que `kaggle kernels status ferdaous04/academy-tts-essai` ne soit plus RUNNING ;
  3. `bash lancer_compte1_svt3.sh`, qui charge `/etc/moalim/backend.env`.

  Ne jamais relancer pendant que le kernel tourne : le push est refusé et le lot finit « FIN 0 pistes ».

### Mettre un cours réécrit en ligne (un cours à la fois, SVT ch3 d'abord)
1. **Poser ses voix** : `python -X utf8 scripts/voix/attente_poser.py 12 <deck>`.
   - Le script reprend le MP3 du cours en ligne quand le texte n'a pas changé, et ne convertit que les voix neuves en `*_v12.mp3`.
   - Il lit les WAV dans `att_<deck>/`, puis `<deck>/`, puis `_observations/`, et dit ce qui manque.
   - Il faut **0 diapo manquante**. Une réaction manquante n'empêche pas la mise en ligne : la voix en direct ou l'écrit prend le relais.
2. **Vérifier dans le lecteur**, avec le panneau du navigateur visible :
   - copier la version en attente à la place du cours en ligne, en local seulement ;
   - ouvrir `http://localhost:5173/cours-ondes.html?cours=<deck>&diapo=<id>` ;
   - pour Griffith : chaque expérience à son rythme, la question avant le résultat de la 4ᵉ, puis le bilan.
3. **Mettre en ligne** : remplacer `backend/data/courses/<deck>.json` par la copie en attente, puis la supprimer de `en_attente/`. Commiter le cours et ses `*_v12.mp3`.
4. **Déployer et reconstruire le lien libre, sur le serveur** :
   - `cd /opt/moalim && bash deploy/deploy-ubuntu.sh` ;
   - `python3 scripts/publier_cours_ondes.py --sans-envoi` ;
   - puis remplacer `/var/www/moalim/cours-ondes` par `/tmp/moalim-cours-ondes`.
5. **Recommencer pour les autres cours** au fil du lot. `phys_ch1_waves_exemple` est le seul cours servi aux élèves connectés : le vérifier en dernier, avec le plus de soin.

### Pièges (vus aujourd'hui)
- **Le `main` local est en retard** et plusieurs sessions poussent. Commiter avec un index temporaire construit sur le SHA d'`origin/main`, en n'ajoutant que ses fichiers. Pas de `--force`.
- **Ne jamais commiter** :
  - `deploy/backend.env` : il contient des secrets ;
  - `backend/app/services/reponse_eleve.py` et son test : ce sont de vieilles copies locales ;
  - les copies locales plus anciennes que `main` (comparer avant).
- **Ne pas publier le lien libre depuis le PC** : le disque local contient du travail en cours. Le construire sur le serveur, à partir de ce qui est déployé.
- **Disque C: presque plein** (2 à 4 Go libres) : pas de doublons de MP3, et nettoyer les dossiers temporaires.
- **Restes signalés dans les audits** (non traités) :
  - `ln_e1` donne encore sa conclusion ;
  - le réactif limitant est utilisé en ch9 sans être enseigné ;
  - trois blocs du ch4 de physique n'ont pas de « À toi » ;
  - quelques sujets du national sont encore longs ;
  - la voix de `wx_o1_bouee` parle encore de prédiction ;
  - des réactions écrites à la main sont à faire relire par un professeur.

## 3 quinquies. Point du 14 novembre 2026 (nuit) — 21 cours réécrits en ligne

**En ligne** (déployé, lien libre reconstruit sur le serveur) : SVT ch3 (`cba669d8`), puis 20 cours (`04380ab6`) :
maths ch1-6, physique-chimie ch2-6 et ch8-13, SVT ch1, ch2, ch4. Toutes leurs diapositives ont leur voix ; il manque
encore des réactions (la voix en direct ou l'écrit prend le relais).

**Encore dans `en_attente/`** :
- `phys_ch7_dipole_RL` : sa dernière voix de diapositive (`rl_rp3_derivee`) vient d'être faite par le compte 2 →
  `python -X utf8 scripts/voix/attente_poser.py 12 phys_ch7_dipole_RL`, puis mise en ligne comme les autres ;
- `phys_ch1_waves_exemple` : diapositives complètes, mais c'est le cours servi aux élèves connectés → à vérifier en
  dernier, avec le plus de soin (procédure du § 3 quater).

> **⚠ Quota GPU bas jusqu'à la recharge (≈ samedi 21 novembre)** — relevé le 15/11 à 13 h 45 sur le site Kaggle :
> **ferdaous04 : 8 h 27 restantes**, **zouhairessaihi : 2 h 44 restantes** (le lot de la nuit du 14 au 15 a fait
> ~2 600 voix). Règles jusqu'à la recharge :
> - **ne relancer AUCUN lot de voix** (`lancer_compte1*.sh`, `lancer_compte2*.sh`) ;
> - ferdaous04 est réservé à la **voix en direct des élèves** ; zouhairessaihi ne sert qu'à une voix isolée
>   (`voix_unique_compte2.py`, `attendre_bilan.sh` dans `/srv/corpus_v4/voix_lot/`) ;
> - regarder le quota réel sur kaggle.com (profil → *Your Kaggle Quota*) avant toute génération : le compteur du backend
>   (7 jours glissants, plafond `KAGGLE_TTS_BUDGET_H_SEMAINE=30`) ne compte que la voix en direct, pas les lots ;
> - un kernel qui reste en `QUEUED` = GPU T4 de Kaggle saturés : attendre, ne pas repousser (chaque poussée refait la file).
> - ✅ **fait le 15/11 au soir** : la voix du bilan de physique ch3 (`ol_b1_bilan`, 899 caractères, 3 morceaux,
>   compte 2) est posée en v13, commitée (`ed6585ad`), déployée, et le lien libre est reconstruit. Les réactions muettes
>   de physique ch1-4 et ch11 sont posées aussi (`71f2b3a3`). `poser_en_ligne.py --compter` sur `origin/main` :
>   **0 piste muette** dans tous les cours en ligne.
> - voix isolée sur le compte 2 : `voix_unique_compte2.py <dossier> <id>` lancé avec `setsid nohup` et l'env de
>   `lancer_compte2_inverse.sh` (journal ~4 min : démarrage à froid ~190 s, puis ~20 s par morceau). Si le suivi du
>   journal renvoie `500 Server Error … logs/stream` (panne de l'API Kaggle, vue le 15/11 à 18 h 40) ou si le kernel
>   finit en `COMPLETE` avant la voix (veille de 5 min), relancer simplement plus tard : chaque essai coûte ~10 min de GPU.

**Quota Kaggle revenu sur les deux comptes** (14/11 au soir : ferdaous04 23 h 50, zouhairessaihi 14 h 52) : les
deux lots tournent ensemble, depuis les deux bouts de la file, sans se gêner (une piste déjà écrite n'est pas refaite) :
- compte 1 : `voix_compte1.log` (ordre normal) ;
- compte 2 : `bash /srv/corpus_v4/voix_lot/lancer_compte2_inverse.sh` → `voix_compte2.log` (ordre inverse).
Il restait ~2 650 réactions (≈ 20-50 s chacune). Au fil du lot : `attente_poser.py` ne sert plus que pour les cours
encore en attente ; pour les réactions des cours en ligne, poser avec `rapatrier.sh` / `poser` (§ 3) puis republier.

**Réactions muettes** (« bravo » / « pas tout à fait » sans son) : une réaction sans voix posée est demandée à
la voix en direct ; si le GPU dort, l'élève n'entend rien. Le 15/11 à 0 h : 368 posées et déployées (`f337dd17`),
2 213 encore dans la file du lot (~500/h avec les deux comptes, toutes avec le bon texte). Quand le lot avance :
1. `python -X utf8 scripts/voix/poser_en_ligne.py --compter` (muettes / prêtes par cours) ;
2. `python -X utf8 scripts/voix/poser_en_ligne.py 12 <deck…>` (pose les prêtes dans les cours en ligne) ;
3. commiter cours + `*_v12.mp3` (index temporaire), déployer, reconstruire le lien libre (§ 3 quater, étape 4).

**Vérifier un lot de cours avant mise en ligne** : contenu identique à `origin` hors champs audio, chaque URL
`/media/audio/...` présente sur `origin` ou sur le disque, page qui se charge et voix de la 1ʳᵉ diapo qui part.

## 3 sexies. Point du 15 novembre 2026 (soir, 22 h 50)

**Tout ce qui suit est sur `origin/main`, déployé (serveur sur `858af5df` à 23 h 05) et le lien libre est reconstruit
(23 h 06).** Les figures de chimie ch12-ch13 ont suivi (§ 3 septies).

### Voix
- **394 réactions** muettes de physique ch1-4 et ch11 posées en v13 (`71f2b3a3`) ; **bilan de physique ch3**
  (`ol_b1_bilan`) posé (`ed6585ad`).
- **Prononciation** (hématies, cliquer, MeV, henry, BBT/LDL/HDL, codons) : les 144 pistes touchées sont refaites et
  posées en v13 (`01d8a70c`). Les anciennes WAV sont gardées dans `/srv/corpus_v4/voix_lot/_refaire_prononciation/`.
- **Relance « Suite → »** (`frontend/public/media/audio/reactions/relance-suite.mp3`) : le modèle lisait « كليكي »
  comme « koliki ». Elle est maintenant **en français** : « On continue ? Clique sur la suite. » (`de5598d3`, compte 2,
  script `/srv/corpus_v4/voix_lot/voix_relance_compte2.py` et ses variantes `voix_relance_variantes.py`). Pour un mot
  que le modèle déforme, écrire la phrase en français ou ajouter le mot à `PRONONCIATION` dans
  `backend/kaggle_tts/texte_parle.py` : écrire la darija en lettres arabes ne suffit pas.
- ✅ **Schémas à légender de SVT ch1-ch4 : toutes leurs voix sont faites** (`858af5df`, déployé) : les 9 diapositives
  ajoutées par les sessions cloud et leurs 36 réactions (juste, partiel, faux, aide), plus les 4 réactions de
  `rg_s3_construire` (`bca6bb8f`). Script : `/srv/corpus_v4/voix_lot/voix_textes_compte2.py TEXTES.json SORTIE`
  (compte 2, coupe seul les textes de plus de ~330 caractères ; 39 textes ≈ 15 min avec le démarrage à froid).
- Kaggle à 22 h 50 : aucun lot ne tourne ; seul le kernel `ferdaous04/academy-tts-direct` sert les élèves.

### Questions à choix et schémas à légender (lecteur, déployé)
- **Questions à choix** (`3617412f`) : s'il ne reste qu'un seul choix après une erreur (vrai/faux, autres choix barrés),
  la question se ferme comme une faute avec la réponse ; après une faute, le cours attend « Suite → » (il ne passe seul
  qu'après une bonne réponse) ; au bilan, une compétence avec une question réussie seulement au 2e essai (ou ratée) est
  au mieux « partielle ».
- **Schéma à légender** (`bca6bb8f`, contrat détaillé dans le commit) : la simulation expose `legende_total`,
  `legende_places`, `legende_erreurs`, `legende_mal` et le réglage `corrige` ; la diapositive porte
  `concentration.legende.reactions`. Tant que le schéma n'est pas fini, la question ne s'ouvre pas par-dessus et le
  tuteur ne pose les étiquettes qu'après 60 s sans toucher ; le résultat compte au bilan (0 erreur = du premier coup,
  1-2 = partiel, plus = raté). Modèle : `svt/relation_gene_proteine-tableau/schema_bilan.html` vue `construire`.

### Hors programme
- Retiré et en ligne (`01d8a70c`) : la dichotomie (maths ch1) et les relations du prisme (physique ch3). Les deux
  notions sont marquées hors cadre dans la liste du programme ; seul l'examen national compte.

### Sessions cloud (autre compte de l'équipe)
- Elles ont toutes poussé sur `main` entre 21 h 47 et 22 h 37 :
  - figures agrandies en chimie ch9-ch13 (`ad2142cc` en cours, puis ch9, ch11, ch13 et ch12 jusqu'à `a9e32ded`). La
    session s'était arrêtée faute de crédits ; elle a repris après la recharge de 22 h. **Le ch10 (cinétique) n'a que
    la passe « en cours »** : à vérifier dans le lecteur, ou à finir par une nouvelle session ;
  - schémas à légender comme au bac en SVT ch1-ch4 (`93b39e93`, `886f39f2`, `4d70eeba`, `1bda0bcc`, plus
    `bca6bb8f` fait en local) ;
  - textes qui se chevauchent corrigés dans les simulations tableau de maths, physique, chimie et SVT.
- **Ramené en local** sans pull : `python scripts/recuperer_cloud.py de5598d3 --appliquer` → 135 fichiers, 0 conflit.
  Vérifié à 23 h : tout est déjà en local (`recuperer_cloud.py 3617412f .` → 0 fichier, 0 conflit). Prochaine
  récupération : base `858af5df`.
- Une session cloud qui manque de crédits ne pousse rien. La partager avec l'équipe donne seulement un accès en
  lecture : il faut attendre la recharge du forfait (22 h), puis lui demander de commiter et de pousser sur `main`.

## 3 septies. Point du 16 novembre 2026 (nuit, 2 h 40)

**Serveur sur `8f1a2901` (`main`, déployé à 2 h 16) ; lien libre reconstruit à 2 h 19. 0 piste muette dans tous
les cours** (`python -X utf8 scripts/voix/poser_en_ligne.py --compter`).

### Ce qui est en ligne
- **Figures de chimie ch12-ch13** (session cloud du 1er compte, `c29325df` → `034d20cb`, plus la correction des repères
  du montage de dosage `0d65971c`) : d'abord déployées seules, depuis une branche faite exprès
  (`deploy-figures-chimie` = `858af5df` + 12 fichiers), puis reprises par le déploiement de `main`. Pour déployer une
  partie seulement de `main` : faire une telle branche, puis lancer une copie du script avec la branche changée
  (`sed 's/^BRANCH="main"/BRANCH="<branche>"/' deploy/deploy-ubuntu.sh > /tmp/deploy_branche.sh`). Le déploiement
  normal suivant revient à `main`.
- **Audit « conformité au cadre officiel du ministère »** (sessions du 15/11, 23 h 24 → 16/11, 0 h 48) : programmes
  de maths, physique, chimie et SVT alignés sur les PDF officiels (déposés dans le dépôt, `fd27b164`, `859aa2b2` ;
  règle : le PDF officiel fait foi, AlloSchool en cas de conflit, `ca7996d3`) ; cours de maths ch1-ch6, chimie ch9-ch13,
  physique (8 cours, `d8c09306`) et SVT ch1-ch4 corrigés ; vérification ajoutée aux skills (maths, physique, chimie,
  SVT).
- **159 voix refaites après l'audit** (`8f1a2901`) : 12 diapositives, 146 réactions et énoncés, 1 démonstration, voix
  Bodi, compte 2 (`voix_textes_compte2.py`), posées en **v14** pour ne pas servir l'ancienne voix en cache.
- **Labo** : synthèse de l'acétate de linalyle (tronc commun, le savon est retiré) et CCM pour l'identifier
  (`1d4d86cc`, `9cff8b4d`).
- **Animations plus réalistes** jusqu'à 2 h 16 : chimie (lentes/rapides, deux sens, équilibre, cinétique,
  acide-base, laboratoires peints), physique (ondes, condensateurs, RC), SVT (muscle, levures, mitochondrie).

### Poussé sur `main`, pas encore en ligne (après `8f1a2901`)
- Simulations seulement, aucun cours ni voix : SVT ch1 (cellule, mitochondrie, glycolyse, chimiosmose, ATP, documents),
  ch2 (mitose au microscope), ch3 (pollution de l'air et de l'eau), ch4 (coupes géologiques) peints ; petits défauts
  visuels corrigés dans les tableaux d'ondes (ch1-ch3) ; retouches de RC, RL et RLC (légendes hors des courbes, cadres
  de la carte). Dernier commit : `12aca482` (2 h 30). À regarder dans le lecteur, puis déployer `main`.

### Récupération en local
- Tout `origin/main` jusqu'à `12aca482` est en local (fichiers identiques, 0 conflit). Prochaine récupération :
  `python scripts/recuperer_cloud.py 12aca482 --appliquer`.

## 3 octies. Point du 16 novembre 2026 (matin, 9 h 45)

**Serveur sur `main` (dernier déploiement : celui qui pousse ce point), lien libre reconstruit après chaque
déploiement.** Tout ce qui était « pas encore en ligne » au § 3 septies est en ligne.

### Mis en ligne ce matin
- `12aca482` : SVT ch1-ch4 peints (cellule, mitochondrie, mitose, pollution, coupes géologiques) ; retouches
  des tableaux d'ondes, RC, RL et RLC.
- `48a6fda7` : 2e passe « plus vif » des sessions d'animation, de 8 h 55 à 9 h 21 :
  - chimie : béchers et solutions plus vifs dans les 5 chapitres ;
  - physique : courbes nettes et lumineuses (RC, RL, RLC, radioactivité, nucléaire), ondes ch1-ch3 plus lisibles ;
  - SVT : muscle (couleurs vives, barres peintes, réticulum translucide) ;
  - skill `simulations-au-tableau`, règle 9 : remplir le tableau, écrire grand, rien qui se chevauche ni de minuscule
    (`446a72fe`).
- Puis `38309f62` et `001b7409` (9 h 41) : SVT gène-protéine (ARNt et polymérase en volume) et génétique (cellules,
  noyaux, chromosomes plus vifs, légendes hors des objets).

### Ce que l'utilisateur a remarqué
- Dans le chapitre des ondes (lien libre), seules la **corde, les micros et le sonar** ont été repeints ; ballon,
  milieux, types, carte et bilan n'ont eu que des retouches. Le début du cours paraît donc peu changé. Si l'utilisateur
  veut toutes les animations des ondes repeintes, c'est une nouvelle demande aux sessions d'animation.
- Après un déploiement, recharger avec **Ctrl+F5** avant de juger.

### Récupération en local
- Une récupération faite depuis `8f1a2901` avait raté 65 fichiers poussés entre `858af5df` et `8f1a2901`
  (dont `chimie/shared/chem-lab.js`, le matériel peint des labos de chimie, et la suppression des anciennes voix
  v10-v12 de maths ch1) : rattrapés en relançant depuis `858af5df`. **Leçon : la base de la récupération est le
  dernier commit d'origin déjà récupéré, pas le dernier commit déployé.**
- Tout `origin/main` jusqu'à `001b7409` est en local, sauf les 13 fichiers du labo 3D (`frontend/public/labo/`,
  `scripts/publier_labo.py`), modifiés localement par la session « Labo virtuel synthèse savon » : à fusionner par elle.
- Prochaine récupération : `python scripts/recuperer_cloud.py <commit de ce point> --appliquer`.
- Les autres branches d'origin n'ont rien à récupérer (`deploy-figures-chimie` est dépassée par `main`,
  `claude/tts-api-access-951ccc` date d'août).

## 3 octies. Reprise du 18 novembre 2026 (soir, 19 h 30 UTC) — à faire avec l'autre compte

**État** : la logique des 23 cours a été refaite par des sessions cloud (skills `logique-de-cours`,
`cahier-de-l-eleve`, règles 42-43 du professeur, lexique visuel `docs/lexique-visuel/`) ; les cours refaits
attendent dans `backend/data/courses/en_attente/` (rien n'est en ligne). Sessions cloud encore possibles en cours :
cahier de l'élève (SVT, maths, physique, chimie), 2ᵉ passe maths / physique ch6-ch9, lexique visuel. Elles poussent
sur `main` sans déployer.

**Lot de voix en cours sur le VPS** : 1 226 voix des copies en attente, compte Kaggle 3 (`miftahi`), voix Bodi,
lancé à 18 h 58 UTC (`/srv/corpus_v4/voix_lot/lancer_lot5.sh`, journal `voix_lot5.log`), ~2,6 voix/min →
fin vers 02 h 45 UTC le 19/11. 65 anciennes voix dont le texte avait changé ont été renommées `*.wav.ancien`.

**Une fois fini, dans l'ordre :**
1. Ramener le travail cloud en local (sans pull) : `git fetch` puis
   `python -X utf8 scripts/recuperer_cloud.py 07c02e93 --appliquer` (0 conflit attendu).
2. Vérifier la fin du lot : `ssh moalim-vps tail -3 /srv/corpus_v4/voix_lot/voix_lot5.log` (ligne `FIN`).
3. Poser les voix prêtes : `python -X utf8 scripts/voix/attente_poser.py 17` (ne pose que si le hash du texte est le
   même ; 26 voix avaient été posées en local le 18/11 mais pas poussées, la commande les reprend).
4. Lot complémentaire : les sessions ont changé des textes après la liste. Refaire `live_hash.json`
   (voir la fin de ce point), `python -X utf8 scripts/voix/attente_construire.py`, copier les `att_*` sur le VPS, et
   AVANT de relancer, renommer en `.ancien` chaque WAV de `att_<deck>/` dont le hash de `cours.json` diffère du
   nouveau texte (le lanceur saute un fichier qui existe, même si son texte a changé). Puis `lancer_lot5.sh`
   (compte 3 ; `ferdaous04` reste réservé à la voix en direct ; compte 2 épuisé jusqu'au ~21/11).
5. Écoute automatique (skill `prononciation`, `scripts/voix/refaire_verifie.py`), puis commit sur `main` par index
   temporaire (cours en attente + mp3 v17), essai dans le navigateur, mise en ligne avec l'accord de l'utilisateur.

`live_hash.json` : sur le VPS, pour chaque dossier de `/srv/corpus_v4/voix_lot/` (sauf `att_*` et `_*`, mais avec
`_observations`), `{dossier: {"<sous>/<id>": hash}}` des WAV présents ; à placer dans
`%TEMP%/moalim-voix-attente/live_hash.json`.
Environnement cloud « Default » : script corrigé le 18/11 (YOUTUBE-CHANNEL-2 et tutorAI, num2words à part).

## 3 nonies. Point du 21 novembre 2026 (soir, 19 h) — à reprendre avec un autre compte

**En production** (`moalim-vps`, `/opt/moalim`) : `main` jusqu'à `51f070f9`. Les 23 cours en mode concentration sont
servis aux élèves (`status: published`, `remplace_la_base: true`, `lecon_remplacee: <lessons.id>` ; 7871a423). Le
catalogue en ligne montre 23 cours (physique 8, chimie 5, SVT 4, maths 6).
- Déployer : `ssh moalim-vps 'cd /opt/moalim && bash deploy/deploy-ubuntu.sh'` (si la connexion SSH coupe, vérifier
  ensuite : `systemctl is-active moalim-backend`, `git log -1`, site en 200). **Seulement avec l'accord du responsable.**
- Rafraîchir le lien libre des profs après chaque déploiement :
  `ssh moalim-vps 'cd /opt/moalim && timeout 400 python3 scripts/publier_cours_ondes.py --sans-envoi > /tmp/pub.log 2>&1 && rm -rf /var/www/moalim/cours-ondes.old && mv /var/www/moalim/cours-ondes /var/www/moalim/cours-ondes.old && mv /tmp/moalim-cours-ondes /var/www/moalim/cours-ondes && echo public=ok'`
- Committer sans toucher au checkout local (des copies locales des cours diffèrent d'origin : ne jamais les écraser,
  ni pull, reset, stash ou changer de branche) : `git fetch`, index temporaire (`GIT_INDEX_FILE`) + `read-tree
  origin/main`, objets écrits avec `git hash-object -w` à partir de `git show origin/main:<fichier>`, `commit-tree`,
  `git push origin <commit>:refs/heads/main`. Vérifier avant qu'origin n'a pas changé les mêmes fichiers.

**Nouveau cette semaine (tout est en ligne sauf mention)**
- Bibliothèque en cartes presque carrées, avec image de couverture (`frontend/public/media/images/course-covers/<id>.webp`,
  `catalog.cover_image`), filtre par matière, recherche, « Reprendre » ; carte avec % vu et % de compétences ; bouton
  Détails ; bouton ▦ « Toutes les diapositives ». Plus de bandeau « Leçon terminée » ni de seconde zone voix/messages
  sous un cours en concentration.
- Profil d'apprentissage unique de l'élève (`GET /course-player/profil`), lu par le mode libre (51f070f9).
- SVT : schémas à légender du ch4 avec emplacements et traits de rappel ; extrait du tableau du code génétique à côté
  des questions de traduction (`TableauCode.tsx`, champ `tableau_code`) ; exercices en glisser-déposer
  (`GlisserCode.tsx` : traduction, transcription, brin complémentaire ; `TrousGlisser.tsx` : texte à trous) dans SVT ch1
  à ch4 (exercice de type `glisser`).
- QCM rééquilibrés : la bonne réponse n'est plus la plus longue (b9c2cb79, 0a5c3e22, 17b033fa).
- National : l'énoncé est affiché **et lu** tel qu'imprimé, introduction, remarque et données comprises, jamais un
  résumé (93b4e75b ; règle 46 du skill professeur, dcf62595). Règle 50 sur tous les cours : numéro de la question du
  sujet et figure du sujet commentée (83ad33b5).
- Voix : les nombres se disent **en français**, jamais en darija à côté du français (« deux noyaux », pas « جوج
  noyaux ») : 1 165 textes convertis (8be34bc5, 3539d167), script `scripts/voix/nombres_fr.py [--ecrire] <deck>`,
  skills voix-du-cours et prononciation § 8, consigne du tuteur en direct (`llm_service.py`).
- Prononciation choisie à l'écoute : « lim » → « la limite » (règle écrite) ; plomb inchangé ; **xénon : « le xénon »**
  (le symbole « Xe » était lu lettre par lettre). Demandé : par défaut, un symbole chimique du texte parlé se lit par le
  nom de l'élément (Xe, Sr, Cd, Ag, He, Co, Ni ; ions Cu, Zn, Ca, Al, Mn, Fe, Na, Cl), sauf « La, Ce, Si, Au, Re »
  (mots français) et « Sn » (somme Sₙ). Règle et tests en cours dans la session voix.

**Voix : où en est-on**
- Session « Énoncés par parties : physique ch6 à ch10 » (branche `claude/blissful-rosalind-5b05e6`, worktree
  `.claude/worktrees/blissful-rosalind-5b05e6`) : elle pose les voix prêtes cours par cours (version v23, un commit par
  cours, push à la fin de la boucle) ; 1 015 voix prêtes sur le serveur ; 236 dernières pistes en génération ; puis les
  pistes de la règle des symboles. **Rien de tout cela n'est déployé.**
- Écoutes encore à choisir : 38 mots, index `_ecoute_INDEX.md` dans ce worktree (mp3 dans `_ecoute_<mot>/`). C'est
  l'oreille du responsable qui choisit ; ensuite règle dans `PRONONCIATION` + test, puis régénération.
- Après le prochain déploiement : refaire les phrases du tableau du cache voix dont le texte a changé (nombres en
  français), car le backend les construit à partir des cours déployés.
- Comptes Kaggle : les 4 servent aux lots (zouhairessaihi, miftahi, ferdaous04, zahraoui). ferdaous04 n'est plus
  réservé : la voix en direct est en panne (Kaggle coupe le tunnel). zahraoui : lots sans tunnel seulement ; s'il est
  annulé, ne pas relancer en boucle. Ne jamais pousser une nouvelle version d'`academy-v5-bodi` ni
  d'`academy-moulsot-v4` (leur sortie garde les poids). Sur le PC, `~/.kaggle/credentials.json` passe avant les
  variables : lancer avec `KAGGLE_CONFIG_DIR` vide, et l'`id` de `kernel-metadata.json` doit être celui du compte.
  Changer une clé : `ssh -t moalim-vps bash /root/poser_kaggle4.sh`.
- Sorties des lots sur le serveur : `/tmp/kaggle_lot_sortie_*/` (`rapport.json` + `voix/`).

**Disque C: presque plein** : le 21/11 il est tombé à 0 Mo et a tout bloqué. Caches vidés (codex-runtimes, npm, pnpm,
Temp de plus de 2 jours) : ~780 Mo libres. Les worktrees des sessions prennent ~9 Go ; à nettoyer quand leurs
sessions sont finies (Réglages › Ce PC › Stockage). Pas de place → la pose des voix s'arrête.

## 3 decies. Vérification du 21 novembre 2026 (21 h 05 UTC) — fichier et serveur comparés

**Fait (vérifié sur le serveur)** — ce qui contredit le § 3 nonies (« rien n'est déployé ») :
- Production sur `44a2258b` (= `origin/main`), déployée à 19 h 22 ; backend actif, site et lien libre en 200.
- Depuis `51f070f9`, 41 commits en ligne : voix v23 posées dans les 23 cours (`2345bc2b` → `5b242125`), règle « un
  symbole d'élément seul se lit par son nom » (`c46ec8f7`), réponses et démonstrations refaites en v23 pour maths ch1-6
  et physique ch1, ch6-8, ch10-13 (`42707ca4` → `8ba481b4`).
- Lots Kaggle du matin tous finis et posés dans `att_` (nombres_c1/c2/c4, reste_a, reste_b, miftahi, cache, c2).

**Reste à faire**
1. **Lien libre pas rafraîchi** : `/var/www/moalim/cours-ondes` date de 9 h 58, avant le déploiement de 19 h 22 → lancer
   la commande du § 3 nonies (les profs n'entendent pas encore les voix v23).
2. **9 commits non poussés** dans le worktree `.claude/worktrees/blissful-rosalind-5b05e6` (plus 41 fichiers modifiés non
   commités) : réponses refaites v23 de physique ch2-5, ch9 et SVT ch1-4 (`cbb22777` → `e86dd9f6`). Ni sur `main`, ni en ligne.
3. **Physique ch9** : `44a2258b` a remis le cours avant la pose des réponses refaites (MP3 perdus, disque plein) → reposer.
4. **Lots `reste_1` à `reste_4`** (59 voix chacun, 4 comptes, poussés à 18 h 38) : tous en `QUEUED` à 21 h (GPU T4 de
   Kaggle saturés) ; `suivre_compte.sh` les suit et les récupérera seul. Ne pas repousser. Ensuite `enchainer.sh` lance
   seul `liste_symboles.json` (59 voix, compte 3) quand `reste_3` finit.
5. **Écoutes** : les 38 mots de `_ecoute_INDEX.md` (worktree ci-dessus, 39 dossiers `_ecoute_*`) restent à choisir.
6. **Tableau du cache voix** à refaire après ce déploiement (nombres en français) : non vérifié.
7. **Disque C:** 4,9 Go libres (98 %) ; 7 worktrees dans `.claude/worktrees/` à nettoyer quand leurs sessions sont finies.

## 3 undecies. Reprise du 25 novembre 2026 (matin) — liens libres, mode classe, cahiers

Session « liens libres /tronc-commun et /2bacpcf ». Tout est commité sur `main` ; production sur `bb97a9a3` (déployée
le 24/11 à 21 h 15), /tronc-commun et /2bacpcf republiés juste après.

### En ligne (vérifié)
- **Mode classe** (`?classe` sur /tronc-commun et /2bacpcf ; téléphone : `?c=<code>`) :
  - écran du prof : fil des réponses corrigées par l'IA, la plus récente en haut, avec le nom de l'élève, la question,
    l'heure, la note, ce qui est juste et ce qui est perdu ; filtre « Toutes les questions / Question projetée » ;
  - puce « 📱 1-2 » quand un élève regarde une autre question sur son téléphone ;
  - téléphone du prof accepté d'un clic (« ✓ Accepter ») : l'examen s'ouvre aussitôt sur le PC et sur le téléphone ;
    le téléphone du prof sert de télécommande (changer de question change le tableau, bouton Correction) ;
  - lecture des photos guidée par les mots du sujet (« PB » n'est plus lu « Qb ») ; une lettre mal lue sur une photo ne
    coûte plus de points ;
  - **les séances sont gardées pour toujours** (l'utilisateur a renversé « rien d'enregistré ») :
    `/opt/moalim/backend/data/classes/<date>_<code>_<id>/seance.json` + `photos/<réponse>.jpg` ; onglet admin
    **« Mode classe »** (grille élèves × questions, réponse et photo d'un clic, CSV) ; une séance en cours reprend après
    un déploiement ; photos plafonnées à 3 Go (`MAX_DISQUE_PHOTOS`, disque du serveur à 95 %) ;
  - pour entraîner plus tard nos modèles d'OCR, chaque réponse garde la photo lue par l'IA, le texte lu (`lu`) et le
    texte relu (`texte`).
- **Évaluation du Tronc Commun ouverte tout de suite** (plus besoin de finir le cours).
- **Cahier** :
  - nouvelle mise en page commune à tous les cours (`frontend/src/components/course/memoire/LignesCahier.tsx`) : titre
    au milieu, définitions et formules encadrées, méthodes en étapes, tableaux `| a | b |`, charte de couleurs ;
  - règles ajoutées au skill `cahier-de-l-eleve` (§ 2 bis : jamais les données d'un exercice ; § 6 : mise en page et
    charte ; § 7 : le niveau de la classe) ;
  - cahier des 3 cours du Tronc Commun réécrit (`c0a477d5`).

### À reprendre : revue des cahiers de 2ᵉ Bac (demandée par l'utilisateur, PAS commencée)
Appliquer aux cahiers de 2ᵉ Bac toutes les règles du cahier du Tronc Commun. Aucun fichier de cours n'est encore
modifié. Tout est prêt :
- **Brief des agents** : `scripts/revue_cahier/BRIEF.md` (à lire en entier). **Vérificateur** :
  `scripts/revue_cahier/verifier_seul_cahier.py` (seuls `cahier` et `cahier_figures` peuvent changer).
- **Où travailler** : dans un worktree sur `origin/main`. Celui de la session, avec `backend/data/courses/` déjà dans
  son sparse-checkout :
  `C:\Users\HP\AppData\Local\Temp\claude\9269525a2680ed40\1e9c1767-17b1-498d-845f-3ca11b660834\scratchpad\wt-tc`.
  **Ne pas** partir des cours du dossier principal : ils datent du 21/11, et main en a des versions plus récentes.
- **Ampleur** : 22 cours (`backend/data/courses/<deck>.json` ET `en_attente/<deck>.json`) + 2 révisions de /2bacpcf
  (`frontend/src/publication/bac2pcf/cours/rev_*.json`). Au total, environ 2 800 lignes de cahier et 1 500 bulles.
- **Découpage prévu** (un agent Opus par groupe, en parallèle ; chacun ne touche que ses fichiers) :

  | Groupe | Cours |
  |---|---|
  | maths 1 | math_ch1_limites_continuite, math_ch2_derivation_etude_fonctions, math_ch3_suites_numeriques |
  | maths 2 | math_ch4_primitives, math_ch5_fonctions_ln, math_ch6_nombres_complexes |
  | physique 1 | phys_ch2_ondes_periodiques, phys_ch3_ondes_lumineuses, phys_ch4_radioactivite |
  | physique 2 | phys_ch5_energie_nucleaire, phys_ch6_dipole_RC, phys_ch7_dipole_RL |
  | physique 3 | phys_ch8_circuit_RLC, phys_ch9_transformations_lentes_rapides, phys_ch10_cinetique |
  | chimie | phys_ch11_transformations_deux_sens, phys_ch12_etat_equilibre, phys_ch13_acides_bases |
  | SVT 1 | svt_ch1_reactions_responsables_liberation_energie, svt_ch2_role_muscle_strie_squelettique |
  | SVT 2 | svt_ch3_notion_information_genetique, svt_ch4_relation_gene_proteine |
  | révisions | bac2pcf/cours/rev_chim_deux_sens_equilibre, bac2pcf/cours/rev_phys_ondes_radioactivite |

  Phrase pour chaque agent : « Lis en entier `<WT>/scripts/revue_cahier/BRIEF.md` puis le skill qu'il cite, et suis-les
  à la lettre. Tes cours : … (avec leurs deux copies, en ligne et en attente). Rends le rapport court demandé. »
  En maths, le « cours en général », ce sont les définitions, les théorèmes avec leurs conditions, les tableaux de
  limites et de dérivées usuelles et les méthodes : pas les fonctions d'un exercice.
- **Ensuite** :
  1. `verifier_seul_cahier.py` → `OK` sur tous les fichiers ;
  2. relire à l'écran : un aperçu se monte avec un petit fichier `.tsx` qui rend `LignesCahier` et
     `partiesDuCahier`, bundlé avec l'API `require('esbuild').build(...)` dans `frontend/`, puis servi par le serveur de
     test (`.claude/launch.json` → `tronc-commun-api-test`) ;
  3. un commit par groupe, `git fetch && git rebase origin/main && git push origin HEAD:main` ;
  4. **demander l'accord** ; déployer (`ssh moalim-vps 'cd /opt/moalim && bash deploy/deploy-ubuntu.sh'`) ; republier
     /2bacpcf (`python -I scripts/publier_2bacpcf.py --public-secours "C:/Users/HP/Desktop/ai-tutor-bac/frontend/public"`).

### Voix des 171 pistes « facteurs édaphiques » (activités 4 à 7)
**FAIT le 25/11** : générées, écoutées, branchées (`da059f9f`) et en ligne sur /tronc-commun (republié à 7 h 04). Voir
§ 3 duodecies. Historique : la session voix de l'équipe (« Vérification fichier équipe MD ») les a générées, en 4 parties. Ne pas les relancer en
parallèle. Mes deux lots du 24/11 (comptes 3 et 4, kernels `academy-tts-lot` et `academy-tts-lot2`, liste
`/srv/corpus_v4/voix_lot/liste_tc_edaph_suite.json`) sont restés en `QUEUED` et sont abandonnés. Pour les brancher,
poser les MP3 ne suffit pas : il faut lancer `scripts/brancher_voix_edaph.py <frontend/public> --cours <cours.json>
--voix <cours_voix.json>`, qui écrit les champs audio dans le JSON du cours. Ensuite, commit, puis republier
/tronc-commun (`python -I scripts/publier_tronc_commun.py`).

### Pièges vus le 24/11
- **`npx tsc --noEmit -p .` dans `frontend/` ne vérifie aucun fichier** : une chaîne cassée est passée et a fait
  échouer le build sur le serveur. Pour un fichier modifié, vérifier avec
  `node -e "require('esbuild').transformSync(require('fs').readFileSync(F,'utf8'),{loader:'tsx'})"`. Le déploiement
  n'a rien remplacé tant que le build échouait : vérifier la date de `/var/www/moalim/index.html` après un déploiement.
- **Git Bash change les chemins** qui commencent par `/` (`git sparse-checkout add /backend/...` devient
  `C:/Program Files/Git/backend/...`) : modifier directement `$(git rev-parse --git-path info/sparse-checkout)`, puis
  `git sparse-checkout reapply`.
- Un `cp: cannot create … File exists` au déploiement : un autre déploiement tourne → relancer.

### Pas fait, proposé, à décider
- Écran admin « Mode classe » pas vu à l'écran (il faut le mot de passe admin) ; lecture d'un vrai « PB » manuscrit pas
  essayée sur une vraie copie.
- Idées proposées, non demandées : notation rapide au toucher, photos qui tournent, photo de copie entière après la
  séance, feuille-réponse à imprimer.
- 2ᵉ Bac : les totaux `COURS` des révisions affichent encore 38/39 diapositives (il y en a 27/26) ; le relais PC +
  téléphone (`?t`) n'est pas sur /2bacpcf ; la facturation Mistral reste à régler par l'utilisateur.

## 3 duodecies. Reprise du 25 novembre 2026 — voix v6, MoulSot v5, contrôle des nombres, pistes fautives des exercices

Session « Vérification fichier équipe MD » (voix). Skills à lire d'abord : `voix-du-cours` (§ 3 bis, 3 ter, 3 quater)
et `prononciation`.

### Modèles adoptés (en ligne)
- Voix **Bodi v6** : `ferdaous04/academy-v6-bodi` ; STT **MoulSot v5** : `zouhairessaihi/academy-moulsot-v5`
  (`backend/app/config.py` : `kaggle_tts_modele`, `kaggle_stt_modele`, `kaggle_stt_source`). Datasets privés : un compte
  Kaggle qui lance un lot doit y avoir accès (partage fait à la main par l'utilisateur ; ferdaous04, zouhairessaihi et
  miftahi marchent, zahraoui pas vérifié).
- Les bancs MoulSot sont biaisés (MoulSot juge MoulSot) : **l'utilisateur décide à l'écoute**.

### Contrôle des nombres (en ligne, `3bec49bd`)
- La voix rate souvent un nombre français placé juste après un mot arabe (« يعني vingt-deux », « السؤال cinq »).
- Chaque prise est transcrite par MoulSot et ses nombres sont comparés au texte (`fautes_nombres`, dans
  `backend/kaggle_tts/serveur.py` et dans le bloc LOT de `/srv/corpus_v4/voix_lot/lot_sans_tunnel.py`).
- Lot : 3 prises au plus. La prise 1 dit le texte normal ; la prise 2 « D » coupe juste avant le nombre et recolle les
  deux parties ; la prise 3 « C » met un point avant le nombre.
- Voix en direct : un morceau avec un nombre faux est refait 2 fois au plus.

### Pistes fautives des exercices (402 pistes, 8 parties d'environ 50)

| Partie | État |
|---|---|
| 1 | en ligne (`6effd3ef`) |
| 2 à 6 | générées, WAV dans `att_` sur le VPS, pages publiées, **attendent l'écoute de l'utilisateur** |
| 7 | en ligne (`f12e5507` + `f64031f4`) : 47 pistes + les 4 pistes avec أفقي ; 4 pistes reprises au choix de l'utilisateur (tirages a/b/c) |
| 8 | générée le 25/11 (compte miftahi), page publiée, attend l'écoute (10 pistes encore signalées) |

- Pages d'écoute (privées, autonomes, MP3 en base64) : `https://moalim.online/_ecoute_5245cd64121a9f401104c2e4/index.html`.
  On y trouve aussi les 4 parties des facteurs édaphiques, la comparaison « يعني + nombre » A/C (12 phrases,
  sans réponse de l'utilisateur) et les reprises de la partie 7.
- Les 2 pistes de la partie 6 qui disent أفقي sont déjà refaites avec la nouvelle écriture (WAV dans `att_`) : les poser
  avec la partie 6.
- **Poser une partie après l'écoute** : dans un worktree PARTIEL de origin/main (`frontend/public/media/exercices`,
  `scripts/voix`, `scripts/exercices/generateurs`), lancer
  `python -X utf8 scripts/voix/poser_partie.py 2 <liste_fautes_ex_pN.json> <worktree>`. La liste est sur le VPS dans
  `/srv/corpus_v4/voix_lot/`. Retirer d'abord les pistes que l'utilisateur marque. Ensuite `git add --sparse -A`, commit,
  push, puis déployer **avec son accord**.
- **Une piste marquée à l'écoute** : faire un petit lot de tirages a/b plus une version reformulée c, et des écritures
  pour un mot mal dit, puis publier une page groupée (skill `voix-du-cours` § 3 quater).

### Prononciation ajoutée (en ligne)
- `texte_parle.py` : « أفقي » s'écrit « أوفوقي » pour sonner « ofoqi » ; « برر » s'écrit « بَرِّر » pour sonner « barrir »
  (choix de l'utilisateur à l'écoute, tests dans `test_texte_parle.py`).
- Les pistes **des cours** déjà en ligne qui contiennent ces mots (une dizaine de cours) n'ont **pas** été régénérées :
  à décider avec l'utilisateur.
- Texte : écrire un mot français en lettres françaises avant un nombre (« ف la figure deux », pas « بالفيكور deux »).

### Scripts (VPS `/srv/corpus_v4/voix_lot/`, copies dans `scripts/voix/`)
- `LISTE=… KERNEL_LOT=academy-tts-<P> bash lancer_lot.sh N` pousse une partie sur le compte N (1 ferdaous04,
  2 zouhairessaihi, 3 miftahi, 4 zahraoui).
- `suivre_partie.sh N <P>` attend la partie, la récupère dans `att_` et garde la sortie dans `/tmp/sortie_<P>`.
- `chaine.sh N P1 P2…` enchaîne les parties, avec au plus 2 sessions GPU par compte.
- `page_partie.py "<titre>"` fabrique la page d'écoute, lancé dans un dossier qui contient `liste.json`, `rapport.json`
  et `voix/`.
- Colab de l'utilisateur (T4) : `construire_colab.py`, `urls_poids.py`, `colab_run.py`, `poser_colab.py`
  (skill § 3 ter).

### Pièges vus
- Un lot peut rester `QUEUED` des heures : le relancer sur un autre compte.
- Tronc commun : les « : » et « / » d'un id deviennent « __ » dans le nom du MP3. Toujours compter les voix manquantes
  sur le serveur : un mauvais compte le 24/11 a lancé 3 lots inutiles (tc1 à tc3), dont rien n'a été posé.
- Une règle `r"\1…"` écrite par heredoc devient l'octet 0x01 : écrire `lambda mt: mt.group(1) + "…"` et lancer le test.
- Jamais deux déploiements en même temps (`pgrep -f deploy-ubuntu.sh` d'abord).
- À la fin : supprimer `/var/www/moalim/_colab_*` et `/var/www/moalim/_ecoute_*`.

## 3 terdecies. Point du 30 novembre 2026 (14 h 30 UTC) — voix v7, MoulSot v7, et travail des autres sessions

À lire d'abord pour reprendre. Mémoire à relire : `entrainer-jamais-a-l-aveugle`, `kaggle-reprise-et-file`,
`v7-couche4-normalisation`, `voix-v7-dataset-d-abord`, `sauvegarde-drive-zouhair`, `kaggle-annule-envois-externes`.

### A. Ce qu'ont fait les autres sessions (26 au 30/11, sur `origin/main`)
La copie locale `main` du PC a **beaucoup de retard** sur `origin/main` (dernier commit local du 19/11, origin au 30/11) :
toujours partir de `origin/main` (worktree clairsemé, disque C: presque plein). Les modifications non commitées du PC
(skills, cours, examens, `texte_parle.py` avec l'écriture v7, outils de voix, docs d'audit) sont sauvegardées sur la
branche **`sauvegarde/pc-30-11`** (`4f6082a9`, base 144fe74b). Plusieurs de ces fichiers sont **plus anciens** que
`origin/main` : ne jamais la fusionner en bloc, reprendre fichier par fichier (`git diff origin/main sauvegarde/pc-30-11 -- <fichier>`).
- **Page d'accueil** (`landing`) : survol 3D, tableau vivant, tuteur 3D, voix de Google AI Studio (voix « Bodi »,
  mémoire `landing-voix-ai-studio`), extraits de cours par matière, la feuille du national qui parle ; le 30/11
  « Moalim jaillit de son cadre, en 3D » (`f0909fd7`).
- **Cours** : audit pédagogique des 26 cours (règles 52 à 56 du skill professeur). Phase 1 en ligne (aucune question
  dans les 6 premières diapos, questions de bloc après leur leçon, formules écrites à leur mot). Phase 2 (ordre des
  notions, notions annoncées et redites, tuteur plus humain) dans les **copies d'attente** `backend/data/courses/en_attente/`.
- **Le nombre que la voix dit s'allume au tableau** et le doigt du tuteur s'y pose, dans tous les cours (`1b29a0ee`,
  mémoire `nombre-dit-allume`). La diapo suit la voix d'après les pauses réelles de la piste.
- **Cours de référence SVT** « Consommation de la matière organique et flux d'énergie » : 41 diapos, simulations de
  l'activité 1, dossier de l'inspecteur, 201/201 voix posées (`afc51a15`). C'est l'étalon de tous les cours. Décision du
  28/11 : deux parcours d'un même cours, **renforcement** puis **découverte** (mémoire `renforcement-puis-decouverte`,
  `docs/feuille-de-route-parcours.md`), rien de commencé.
- **Revue des cahiers** des 23 cours et des 2 révisions de /2bacpcf (26/11).
- **Exercices et mode classe** : 📱 téléphone relié, 📷 photo de toute la feuille découpée et corrigée question par
  question, OCR avec les règles du mode classe ; séances et photos **gardées** (mémoire `mode-classe-garde-et-ocr`).
- **Tronc commun / TCF** : voix Bodi v6 des cours de physique-chimie posées ; nouveau cours « Équilibre d'un corps soumis
  à deux forces : applications » (130/130 voix, avec PhET), publié sur /TCF (29/11).
- **Labo 3D** : manips 1re Bac « turgescence et plasmolyse » et « loi de l'osmose » ; légende masquée par défaut
  (mémoire `legende-masquee-par-defaut`).

### B. Jeu v7 (voix ET MoulSot) — fait le 29/11
- Textes : `/srv/corpus_v4/v7/conventions/textes_v7.jsonl` (normaliseur `v7/normaliser_v7.py` : sans tachkil, هادا, تلاتة,
  zéro en latin, sigles épelés A T P). Gemini pour les 12 442 douteux ; correction des nombres (4 826 gardés en texte Gemini).
- Jeux Kaggle privés : `academy-v7-textes` (ferdaous04 pour la voix, zouhairessaihi pour MoulSot) : `tts_train`
  50 977 extraits / 111,4 h, `stt_train` 57 810 / 126,6 h, `test` 892 (test figé, **jamais** entraîné). Construit par
  `v7/construire_kaggle_v7.py`. Bodi v7 (2 267 audios sûrs, 5 h, 6 tons) : `academy-v7-bodi` sur les deux comptes.
- Les sons sont dans `zouhairessaihi/academy-yt-driss-1/2`, `academy-yt-v4-nouvelles`, `academy-corpus-confirme`.
  **`academy-corpus-confirme` ne se télécharge pas par l'API** (taille 0) : archive faite par le kernel CPU
  `zouhairessaihi/academy-copie-confirme` (`corpus_confirme.tar`, 3,2 Go), récupérable par `kaggle kernels output`.

### C. Voix v7-langue (Chatterbox, départ des poids v6) — EN COURS
- Générateur : `/srv/corpus_v4/faire_v7.py` (patch du script v6) → `kernel_v7_langue/`. Correctif **(13)** ajouté le 30/11 :
  `finetune.py` d'origine appelle `train(resume_from_checkpoint=False)` en dur, la reprise ne reprenait rien.
- Session 1 (ferdaous04, 29-30/11) : étapes 0 → 4000 sur 6 707, validation 4,981 → 4,932, nombres mal dits 17 → 10.
- Session 2 : essais sur Colab (L4, le notebook `moalim_colab/voix_v7_session2.ipynb`), reprise vérifiée (lr 4,03e-6 à
  l'epoch 0,6), validation 4,928 à l'étape 4250 ; **Colab s'est déconnecté vers 11 h 55 UTC** (étape ~4 640) et n'avait
  plus de GPU libre ensuite.
- **Tourne maintenant sur ferdaous04** (`academy-v7-langue` version 7, lancée vers 13 h 55 UTC) depuis le checkpoint 4000
  du jeu `ferdaous04/academy-v7-reprise` (checkpoint + poids v6). Fin prévue vers 20 h UTC. Sortie : poids
  `t3_mtl23ls_v2.safetensors`, `courbes.json`, `bench.json` (phrases témoins relues par **MoulSot v6**).
- **À faire à la fin** : télécharger la sortie (`kaggle kernels output ferdaous04/academy-v7-langue`), lancer l'analyse
  complète (scripts `analyse_gen.py` + `analyse_juge.py`, dans le Drive `moalim_colab/analyse_v7/` : ~240 phrases du
  test figé par type, v6 contre v7 à T = 0,5 / 0,7 / 0,9, juge MoulSot v6), puis page d'écoute et choix de la
  température. **Ne pas adopter sans l'écoute de l'utilisateur.**

### D. MoulSot v7 (Qwen3-ASR + LoRA) — EN COURS
- MoulSot v6 (29/11, `zouhairessaihi/academy-moulsot-v6`) : à l'écoute, l'utilisateur le juge **meilleur que v5** et
  parfois meilleur que Gemini (le banc chiffré disait l'inverse : références du test non vérifiées). Pas encore en prod.
- Chasse aux erreurs (`/srv/tmp_chasse/`) : la v6 a lu les 3 004 extraits jamais entraînés ; **1 656 extraits sûrs**
  (texte confirmé par 2 sources) dans `surs_v7.jsonl` (jeu `zouhairessaihi/academy-moulsot-v7-surs`).
- **MoulSot v7 (A)**, `zouhairessaihi/academy-moulsot-v7` : fini, mais presque rien appris — sa validation venait
  d'extraits déjà appris par la v6 → arrêt précoce à 600 pas, meilleur à l'étape 150. Résultat ≈ v6. Ne pas l'adopter.
- **MoulSot v7-profs (B)**, `zouhairessaihi/academy-moulsot-v7-profs` **version 4, EN COURS** (depuis 13 h 26 UTC) :
  vrais profs seulement (tout Driss), 1 506 extraits sûrs ×2, 5 % de darija générale, LoRA décodeur + 8 dernières
  couches de l'encodeur audio, vitesse ×0,9–1,1 et masques façon SpecAugment ; **validation sur 350 extraits jamais
  entendus** (200 du test figé + 150 extraits sûrs), banc sur les 692 autres + 150 erreurs ciblées. Départ v6.
  Fin prévue vers 18–19 h UTC. Comparer v6 / A / B puis page d'écoute ; décision de l'utilisateur.
- Générateurs : `/srv/corpus_v4/faire_moulsot_v6.py`, `faire_ms7_kaggle.py`, `faire_ms7_profs.py`. Tous les scripts du
  30/11 (correctifs de B, reprise, chasse, analyse, notebooks Colab) sont rangés dans
  `/srv/corpus_v4/v7/scripts_30nov/`.

### E. Pages d'analyse (règle « jamais à l'aveugle »)
- Voix : https://claude.ai/artifact/RGH2ak9shAXTisUzCQTaWq — MoulSot : https://claude.ai/artifact/Sg3gaBwLdbAmtWoRADx9kt
  (privées). Constats : « quatre-vingt-douze » jamais dans le jeu voix ; **906 mots des cours jamais entendus** par la
  voix (ohms, iodure, demi-vies, Moivre…) ; Bodi ≈ 6 h seulement ; Driss 56 % (voix) / 59 % (MoulSot) ;
  **0 h de voix d'élèves** pour MoulSot. Les cours écrivent encore « dyal », « dima », « ell » en lettres latines.
- Page d'écoute Gemini / MoulSot v5 / v6 sur 40 extraits : `gemini_moulsot/` dans le dossier du projet (hors git,
  `.git/info/exclude`), servie par la config `gemini-moulsot` de `.claude/launch.json`.

### F. Comptes, Colab, Drive
- Kaggle : ferdaous04 (voix), zouhairessaihi (MoulSot, et 2ᵉ voix au besoin), miftahi (pas d'accès aux sons privés),
  zahraoui. 2 sessions GPU par compte. Clés : `/etc/moalim/backend.env` (KAGGLE_*, KAGGLE2_*, KAGGLE3_*, KAGGLE4_*),
  CLI `/srv/corpus_v4/venv/bin/kaggle` 2.2.5 avec `KAGGLE_API_TOKEN`. Pas d'annulation par l'API : l'utilisateur annule
  dans l'interface. **Un kernel qui envoie quelque chose vers l'extérieur est annulé par Kaggle** : le suivi reste dans
  Kaggle, jamais sur notre serveur.
- Colab Pro du compte Zouhair : **une seule session GPU à la fois**, A100 rarement libre (L4 donnée à la place), ne tourne
  pas PC éteint. `/kaggle/input` y est en lecture seule (utiliser `/content/kin`). `kagglehub` ne lit pas les clés
  `KGAT_` : utiliser `kaggle==2.2.5` + `KAGGLE_API_TOKEN`. Secrets Colab : `KAGGLE_USERNAME`, `KAGGLE_KEY` (posés par
  l'utilisateur). Notebooks dans le Drive `moalim_colab/` (`voix_v7_session2`, `voix_v7_reprise_auto`, `moulsot_v7`).
- Drive Zouhair : `rclone` `gdrive_zouhair` (scope drive.file : il ne voit QUE ses propres fichiers, pas ceux écrits par
  Colab). La sauvegarde du 29/11 (`sauvegarde_drive.sh`) a **échoué en grande partie** (erreur 401 à 23 h 26) :
  seuls `vps/v7` et 3 sorties Kaggle y sont. **À relancer** et vérifier.

### G. Pièges du 30/11 (aussi en mémoire)
- Reprise ignorée par `finetune.py` (False en dur) ; filtre `"reprise" not in p` qui écartait le jeu `academy-v7-reprise`.
- Validation tirée d'extraits déjà appris par le modèle de départ → arrêt précoce, modèle inchangé.
- Un kernel qui se cite lui-même dans `kernel_sources` est resté en file ~1 h ; passer le checkpoint par un jeu.
- Kernels de voix restés en file sur zouhairessaihi pendant que MoulSot démarrait tout de suite : si > 15 min, essayer
  l'autre compte (ferdaous04 a démarré tout de suite).
- `pkill -f motif` dans une cellule Colab tue la cellule ; la page Kaggle a montré un captcha au navigateur piloté :
  ne jamais le contourner, demander à l'utilisateur.

## 3 quattuordecies. Point du 1er décembre 2026 (matin) — voix v7 gardée, MoulSot v7.1 écartée, MoulSot v8 lancée
Tout est sur le VPS (`/srv/corpus_v4/…`), rien n'est commité ni déployé sauf mention contraire.

### A. Voix : v7 gardée (meilleure que v6 à l'écoute)
- Écoute v6 / v7 (page locale `voix_v6_v7/`, port 8794, 281 phrases) : **v7 meilleure que v6**, sauf 3 défauts :
  « huit » sauté dans « huit cents », « hématies » mal dit, série 80-99 qui sonne comme une langue étrangère.
- Cause trouvée : la v7 n'a appris que les clips Bodi `ton == "neutre"` (524 sur 2 267, 1,24 h sur 5,14 h) ;
  elle a entendu « quatre-vingt » dans 25 phrases seulement, jamais « huit cents », « hématies » une fois.
- **Lot M Bodi** (Gemini TTS Batch, `/srv/corpus_v4/v7/bodi_gen/lot_m_voix71.py`, ids GM001–GM218) : 218 phrases
  neutres (70-99, centaines, années, SVT, mots des cours) → 184 gardées (20,7 min), **24 « à écouter » en attente**,
  10 à régénérer. Exportées dans le jeu `ferdaous04/academy-v71-bodi-m`.
- **Voix v7.1** (`ferdaous04/academy-voix-v71`, `/srv/corpus_v4/kernel_voix_v71/`, sorties `/srv/tmp_voix_v71/`) :
  départ poids v7, 4 000 extraits v7 contre l'oubli + lot M ×3. Validation montée dès le début (4,928 → 4,940),
  CER 0,287 → 0,292, 80-99 toujours faux. **Écoute (page `voix_v7_v71/`, port 8796, 36 témoins) : pareilles, sauf
  « حسب » moins bien dit par la v7.1 → v7.1 écartée, on garde la v7.**
- « hématies » : règle de `backend/kaggle_tts/texte_parle.py` passée de « émassi » à **« hémacies »** (choix de
  l'utilisateur), test mis à jour, 66 tests OK. **Pas commité, pas déployé.**
- **Suite voix proposée** : corriger d'abord 80-99 et « huit cents » **par l'écriture** (comme « hémacies ») — générer
  quelques phrases avec la v7, faire écouter, garder ce qui marche, sans GPU. Si ça ne suffit pas : vrai entraînement
  avec beaucoup plus de phrases de nombres que les 90 du lot M, **après** MoulSot v8.
- Notes d'écoute : `/srv/corpus_v4/v8/remarques_ecoute_voix.md`.

### B. MoulSot : v7-profs recommandée, v7.1 écartée
- Décisions d'écoute de l'utilisateur : « أس اثنان », « الوماض », « ليشان » restent en arabe ; **« vidéo(s) », « le
  lien » s'écrivent en français**. Références corrigées : mouhib_000091 « ADN مالو transcrit », tahiri_000055
  « deux x plus un, مالها ? », mouhib_000101 « astuce », tahiri_000024 « strictement، أش، croissante ».
  Références vérifiées : driss_000110 « تسعود وربعين فاصلة », driss_jowndHx4OrI_000116, lamsaf_000087 الحليل الطافر.
  Fichiers : `/srv/corpus_v4/v8/{corrections_ref_test,refs_verifiees_test}.jsonl`, `remarques_ecoute.md`.
- Jeu v7.1 : `corriger_termes_fr.py` (termes français écrits en arabe → latin, 621 lignes train) et
  `uniformiser_nombres.py` (une écriture par nombre, centaines collées) → `academy-moulsot-v71-textes`.
- **MoulSot v7.1** (`ferdaous04/academy-moulsot-v71`, sorties `/srv/tmp_ms71_f/`) : départ v7-profs, 1 époque, LR 3e-5.
  Validation plate. Banc v7p / v71 : test_v4 10,86 / 11,00 ; test_cible 41,89 / 41,39 ; test_ms 12,40 / 12,77.
  Corrige الحليل الطافر, تسعود وربعين ; ne corrige pas astuce, visible, مالها ; recule sur soit → سوا, المورثة.
  Page `moulsot_v7_v71/` (port 8795). Verdict utilisateur : « toujours des erreurs graves » → **repartir de v7-profs**.
- **Adoption v7-profs en prod : décision de l'utilisateur en attente.** La prod est toujours sur MoulSot v5.
  Pour l'adopter : l'utilisateur partage le kernel sur Kaggle avec ferdaous04, miftahi et zahraoui, puis on met
  `KAGGLE_STT_MODELE` et `KAGGLE_STT_SOURCE` dans `/etc/moalim/backend.env` et on redémarre `moalim-backend.service`.

### C. MoulSot v8 — EN COURS (priorité)
- Choix : de vrais profs pris sur Internet, transcrits par Gemini en Batch, **plafond fixé par l'utilisateur : 5 $**.
- Recherche YouTube (`chercher.py`, hors des 294 vidéos déjà au corpus) : 19 cours 2e Bac en darija choisis ;
  15 téléchargés (3 refusés par YouTube : 8CIyJAE-Sm0, OhmtUeAB7cY, h1hmKAkI8oI) → **3 312 extraits, 6,35 h**,
  découpés aux silences (3–15 s), sur le VPS dans `/srv/corpus_v4/v8/yt/clips` + `clips.jsonl`.
- Transcription : `/srv/corpus_v4/v8/yt/transcrire_v8.py` (même consigne que v7, `gemini-4-hydrogen`, réflexion
  « low », lots de 15). `envoyer N` puis `suivre` (range dans `transcriptions.jsonl`, jetons dans `jetons.jsonl`).
  **Tranche 1 envoyée (v8_00 : 600 extraits, 40 lots)**. À son retour : compter les jetons, estimer le coût total,
  n'envoyer le reste que s'il tient sous 5 $.
- Ensuite : garder surtout les extraits avec les mots ratés (astuce, visible/invisible, brin, المورثة, الطافر,
  الحليل, soit, moins l'infini, nombres darija…) → **page d'écoute pour l'utilisateur** → entraîner **MoulSot v8
  depuis v7-profs** (+ éventuellement les 184 phrases Bodi du lot M), validation sur des phrases jamais vues → banc
  + page d'écoute → décision.

### D. Comptes, Colab, pièges du 30/11 au 1/12
- ferdaous04 ne lit pas les sorties de kernels ni les jeux privés de zouhairessaihi (403) : recopier en jeu
  ferdaous (déjà fait : bodi-prep, stt-fautes, yt-v4-nouvelles, yt-driss-1/2, corpus-confirme,
  moulsot-v7-profs-poids).
- **Colab mis en pause à la demande de l'utilisateur** (T4 seulement, coupures après 2–3 h). Analyses Colab
  rangées sur Drive `moalim_colab/analyse_v7/sortie/analyse/`.
- Pas de ffmpeg sur le VPS : convertir les sons en MP3 sur le PC.
- Un grep « rror » dans un suivi a pris une ligne 403 pour une erreur : attendre « ready » / « COMPLETE ».
- Les pages d'écoute locales (`voix_v6_v7/`, `moulsot_v7_v71/`, `voix_v7_v71/`) sont dans `.git/info/exclude`
  (contenu des profs) : ne jamais les commiter.

## 3 quindecies. Point du 1er décembre 2026 (fin de matinée) — jeu YouTube v8, nettoyage du son, voix v8 lancée
Tout est sur le VPS, rien n'est commité ni déployé.

### A. Jeu YouTube v8 (sert à MoulSot v8 ET à la voix v8)
- Choix de l'utilisateur : **tout le programme du 1er semestre** (`backend/data/curriculum/programme_semestre1.json`),
  les chapitres à problèmes d'abord (limites, dosage/« astuce », électricité, nombres), jusqu'à épuisement du quota.
- Vague 1 : 15 vidéos (génétique, radioactivité, ondes lumineuses), 3 312 extraits, 6,35 h, transcrits (v8_00–02).
  Vagues 2-3 : 41 vidéos du semestre (`videos_v23.json`, 7 hors semestre écartées : `hors_semestre1.txt`),
  téléchargées **sur le VPS** (yt-dlp + imageio-ffmpeg dans le venv, ~15 s par vidéo : bien plus rapide que le PC),
  7 664 extraits, 19,0 h gardées. Tout dans `/srv/corpus_v4/v8/yt/` (audio/, clips/, clips.jsonl,
  clips_bords.jsonl, clips23_v2.jsonl, transcriptions.jsonl, rognage.jsonl).
- **Défauts entendus par l'utilisateur et corrigés :**
  1. fin de mot non transcrite → l'ancien découpage coupait en pleine parole (12 s forcées, seuil fixe −32 dB).
     Nouveau découpage `recouper.py` : seuil relatif au bruit de la vidéo, coupe au milieu des vraies pauses (2/96
     extraits avec un bord parlé au lieu de 24/118). Contrôle d'énergie des bords → `bord_parle` écarté (539 en
     vague 1, 860 en vagues 2-3). Consigne Gemini + « transcris le tout premier et le tout dernier son » et champ
     `coupe` (10/1 500 signalés).
  2. craie au tableau / 1–2 s de silence au début → **Silero VAD** (ONNX, `/srv/corpus_v4/v8/silero_vad.onnx`,
     `vad_rogner.py`) : 859 extraits avec ≥ 0,8 s de bruit au début, 650 à la fin, 25 sans parole ; 22,2 h de
     parole après rognage.
- Transcription : `transcrire_v8.py` (ICI/LISTE par variables d'environnement), boucle `tranches.sh`.
  Transcrits : vagues 1 + v8_03–05 (+ v8_06 en cours au moment d'écrire) ; ~800 extraits de la fin jamais envoyés.
- **Quota Gemini épuisé** (HTTP 402 Payment Required à 09:22 UTC). Jetons cumulés avant v8_06 : audio 2,07 M,
  texte entrée 0,84 M, sortie+réflexion 1,03 M. Prix exact du modèle non publié : le montant réel est dans la
  facturation Google AI Studio.
- Pages d'écoute locales (dans `.git/info/exclude`) : `moulsot_v8_t1/` (génétique, 8797), `moulsot_v8_phys/`
  (Noureddine, 8798), `moulsot_v8_t3/` (maths/chimie/électricité, nouveau découpage + son rogné, 8799),
  `voix_v8_nettoyage/` (avant/après nettoyage, 8800).

### B. Voix v8 — LANCÉE automatiquement sur Kaggle **zouhairessaihi** (demande de l'utilisateur)
- Constat : la v7 = 116,9 h dont **Driss 62,4 h (53 %)** et **Bodi 5,8 h (5 %)**, Bodi neutre seulement.
- Attention : les 72,6 h « concorde » de la v7 sont des textes **Claude confirmés par MoulSot v5**, PAS par Gemini.
  Seules 35,6 h de l'ancien jeu sont des textes Gemini.
- Choix de l'utilisateur : **Gemini d'abord** ; Driss = textes Gemini seulement (~19 h) ; autres anciens profs =
  tous leurs textes Gemini + Claude confirmé **gardé** (≤ 3 h/prof, ~21,5 h : la confirmation Gemini a été
  préparée — `/srv/corpus_v4/v8/confirme/`, 10 093 extraits en FLAC — mais bloquée par le quota) ; **tous** les
  extraits sûrs des nouveaux profs (pas de mot incertain, pas coupés, pas de chiffre) ; **Bodi tous les tons**
  (2 451 phrases, 5,48 h + lot M) ×3 ; 2 vidéos entières tenues à part (test v8 : 6QkcLjtbJvo, Q8xTm8tYQtM).
- Premier passage du jeu (`/srv/corpus_v4/v8/voix/construire_voix_v8.py` → `textes/`) : 65,6 h avant Bodi,
  Driss 19 h (29 %), nouveaux profs 15,8 h (plus avec v8_06), 44,1 h Gemini / 21,5 h Claude.
- **Nettoyage du son dans le kernel, validé à l'écoute par l'utilisateur** (« ces coupures sont bonnes ») : Silero
  sur chaque extrait, bords enlevés (marge 0,15 s / 0,25 s), pauses > 0,8 s ramenées à 0,4 s (fondu 20 ms),
  extraits sans parole ou < 1 s écartés. Appliqué à TOUT (anciens, nouveaux, Bodi).
- Kernel `zouhairessaihi/academy-voix-v8` (`/srv/corpus_v4/kernel_voix_v8/`, construit par
  `v8/voix/faire_voix_v8.py` depuis le kernel v7.1) : départ poids v7 (checkpoint-4000), **entraînement complet**
  (LR 1e-5, 1 époque, éval toutes les 400 étapes), validation 15 extraits par ancienne voix et 3 par nouveau prof,
  banc base = v7 / entraîné = v8 avec le témoin « hémacies » en plus.
- Jeux zouhair : `academy-v8-depart` (poids v7), `academy-v8-bodi` (bodi/ext/b7/bm), `academy-v8-yt` (clips +
  silero), `academy-v8-voix-textes`, + les jeux d'origine corpus-confirme, yt-driss-1/2, yt-v4-nouvelles.
- Script `/srv/corpus_v4/v8/lancer_v8.sh` (journal `/srv/corpus_v4/voix_v8.log`) : attend la fin de
  `tranches.sh`, reconstruit les textes, les envoie, attend les 4 jeux, pousse le kernel, le suit, rapatrie les
  sorties dans `/srv/tmp_voix_v8`. Ensuite : courbes, banc, **page d'écoute v7 / v8**, décision de l'utilisateur.

### C. Pièges du jour
- **Disque C: du PC plein** (0 Mo) : le découpage local a planté. Travail déplacé sur le VPS ; le PC a ~3 Go libres.
- La CLI Kaggle du VPS est configurée **ferdaous04** par défaut ; pour zouhair :
  `set -a; . /etc/moalim/backend.env; set +a; export KAGGLE_USERNAME=zouhairessaihi KAGGLE_API_TOKEN=$KAGGLE2_API_TOKEN`.
  Télécharger un jeu zouhair entier avec le jeton ferdaous → 404 ; prendre la copie ferdaous.
- Une commande ssh qui fait `tail -2` sans fichier attend stdin et bloque : toujours `< /dev/null`.
- Le VPS (prod, 2 CPU / 3 Go) : calculs lourds en `nice -n 19`, un seul fil ONNX.
- L'autre session a fait le **contrôle SVT du tronc commun** : 4 versions + corrigés, 3 pages chacun, dossier
  `Téléchargements/Controle_SVT_TC_4_versions`.

## 3 sexdecies. Point du 9 décembre 2026 — tout ce qui a changé du 1er au 9 décembre

318 commits sur `origin/main` du 01/12 au 09/12, plus des réglages faits sur le serveur. **La prod (`moalim-vps`,
`/opt/moalim`) est à `c43ab8e4`** (09/12, 02 h UTC) : rien de commité n'attend d'être déployé. La page publiée date du
08/12 22 h 53 (les commits suivants ne touchent que le serveur).

Le checkout principal `C:\Users\HP\Desktop\ai-tutor-bac` a plus de 600 commits de retard et des fichiers modifiés non
commités : **ne pas y faire de pull, reset ni stash**. Travailler dans un worktree partiel sur `origin/main`
(celui de cette session : `<scratchpad>/wt_tab`, branche `reponse-tableau`, poussé sur `main` et `reponse-tableau`).

### A. Voix : v8 puis v8.1, servie en direct par Modal avec vLLM
- **02/12 : voix v8 adoptée** (`KAGGLE_TTS_MODELE=academy-voix-v8`, sauvegarde `backend.env.avant_voix_v8`).
  Régénération des pistes fautives et des nombres difficiles (`voix_lot/regen_v8.sh`) : 535 voix (v21) et 310 voix
  (v22) refaites et posées le 03/12.
- **07/12 : voix v8.1 adoptée** après écoute (« le tout correct ») : kernel `ferdaous04/academy-voix-v81`, départ v8,
  40,3 h sans Driss, 299 phrases B81. Retour arrière : `/etc/moalim/backend.env.avant_v81_202612071308`.
- **Modal** (créé le 02/12, offre Starter 30 $/mois) : lots sur 2 × L4 (`voix_lot/lancer_modal.sh`), puis voix EN
  DIRECT depuis le 03/12 20 h 47 (accord de l'utilisateur) : app `moalim-voix-vllm-direct` (vLLM, graphes CUDA,
  S3Gen par lots) ; 16 demandes à la fois (`MODAL_VOIX_PARALLELES`), réveil en 7 s (snapshot GPU), le backend attend
  la voix Modal au réveil au lieu de la voix Google (`MODAL_VOIX_ATTENTE_S=25`). Kaggle reste en secours.
  Depuis le 07/12 : compte `ferdaousmoubarrir095` (toujours `MODAL_PROFILE=ferdaousmoubarrir095`).
- Plantages CUDA de la nuit du 04/12 : cause trouvée (S3Gen sur un flux CUDA à part de vLLM) ; version protégée.
- « ln » épelé « L N » environ 2 fois sur 5 : aucune écriture ne tient ; 402 pistes refaites à 0,4 pour l'écoute.
- **Copies d'attente** : 2 912 pistes en phrases simples (`scripts/voix/verifier_phrases_v8.py`), générées sur
  Kaggle zouhair (`att_chaine.sh` / `att_compte.sh 2`). À poser (`scripts/voix/attente_poser.py`), écouter, puis
  mettre en ligne avec accord. **État de la génération non revu depuis le 04/12.**
- Émotions par les mots (validées à l'écoute le 07/12) : « ههه », « تبارك الله عليك! », « شحال من مرة قلت ليك »…
- Détails : mémoire `voix-v81-adoptee`, `essai-vllm-chatterbox`, `modal-gpu-lots`, `latence-voix-ou-ca-ralentit`.

### B. Modèle du tuteur et micro
- **03/12 : DeepSeek d'abord partout, photos comprises ; Claude Haiku en secours** (`llm_principal = "deepseek"`).
  **Depuis le 08/12, DeepSeek répond 402 (crédit épuisé) : tout passe par le secours `claude-haiku-5-5`.**
  À recharger, ou à assumer (Haiku obéit moins bien ; la séance tient maintenant la fin des tours elle-même).
- **04/12 : le micro du mode libre passe par MoulSot v7** (service voix Modal, `/stt`) ; la reconnaissance du
  navigateur ne sert qu'en repli. Gemini retiré du STT.
- 07/12 : conversation comme au téléphone (micro continu, l'élève coupe le prof, voix dès la 1re phrase) ; un bruit
  ne coupe plus le prof ; préparation d'un tour 3 s → 0,05 s (les cours lus une fois).

### C. Cours (lecteur) — décision du 04/12 : plateforme de RENFORCEMENT
- Deux types de cours par chapitre : **complet** et **révision** (tirée du complet, fiches
  `backend/data/courses/revision/<cours>.json`, 24). Plus aucune écriture pendant le cours ; à la fin, un **résumé à
  compléter** puis un schéma circulaire de la leçon. QCM de fin de bloc sans cahier. Détails : mémoire
  `renforcement-puis-decouverte`. Restent : 8 fiches à ajuster après les copies d'attente, phrase « écrire dans le
  cahier » des ouvertures, schémas à légender dans le résumé.
- 06/12 : téléphone — animations en portrait au-dessus du tuteur, paysage automatique, écran gardé allumé.

### D. Banque de visuels (05/12) et labo 3D
- Toutes les figures rangées **par compétence et par méthode** (178/178 compétences couvertes), une page de
  vérification de toute la banque, des centaines de schémas **peints et animés** (muscle, glycolyse, Krebs, ondes,
  chimie, RLC, génétique…). Le tuteur reçoit deux approches, celle qui marche avec l'élève d'abord.
- Labo 3D : lot du semestre 1 publié (diffraction, RL, équilibre, myogramme, mitose, électrophorèse, méiose,
  croisements, RLC), réalisme repris, manips ouvertes dans l'application. Sources du labo dans le dépôt.

### E. Examens et national
- Nationaux 2026 importés (maths N et **R**, PC N et R, SVT N et R) ; **câblage des 60 examens sur le programme**
  (`backend/data/examens_cablage.json`), 83 anomalies reprises, corrections SVT et PC alignées sur les corrigés
  officiels (audit ch1/ch2, 66 corrections PC refaites).
- **Explications préparées** de toutes les questions du national (618 PC du S1, maths 2016-2026, SVT ch1-ch4) avec
  animation et éléments de réponse officiels ; scripts de contrôle `verifier_champs_*`.
- **Carte du national** (`backend/data/carte_national.json`, `scripts/carte_national/construire.py`, à relancer
  après tout import ; ajouter avec `git add -f`) : le tuteur ne cite une année ou un barème que s'il est dans la fiche.
- Affichage : chaque question ne montre que ses documents ; tableaux, retours à la ligne et `\boxed` (08/12).

### F. Exercices
- **06/12 : plus aucun exercice inventé en séance.** « exercice » / « comme le bac » → la banque
  (`frontend/public/media/exercices`, `banque_exercices.py`, câblage `backend/data/banque_exercices/cablage.json`) ;
  « du bac » / « national » → un vrai exercice du national câblé. Nouveaux exercices SVT, physique, maths.
- 08/12 : la page des exercices garde les réponses de l'élève et le retour du tuteur, et les réaffiche.

### G. Mode libre — refondu en « prof particulier à domicile » (04/12 → 09/12)
Règles de l'utilisateur (mémoire `mode-libre-cours-particulier`, `ordre-attention-tuteur-humain`) :
- L'élève pose une question → rappel ou intro courte → la **diapositive du mode cours** qui y répond s'ouvre et le
  tuteur l'explique (5 phrases au plus) → « Suite » = la diapositive suivante du plan → fin de notion = un exercice
  **jamais ouvert par cet élève**, suivi, corrigé et réexpliqué jusqu'à compréhension.
- **Aucune question orale** ; seulement le QCM de la diapositive, en carte. Une question par notion et par séance.
- Une seule figure par tour, celle de la diapositive ; **la scène est conduite par la séance** au rythme de la parole
  (réglages, moments, doigt sur les repères : `enchainement_cours.gestes_du_tour`, 09/12).
- Parler comme nos profs (corpus de 89 000 phrases) : darija qui porte la phrase, **termes du programme toujours en
  français** (skill `termes-scientifiques-en-francais`, listes `backend/app/data/termes_translitteres.py`), mots
  simples (« واخا، نكملو », jamais « ما بأس »), nombres en français, état (aq)/(s) jamais lu.
- Mémoire : séances gardées, salut dit sans le modèle (un souvenir vrai), reprise de la dernière séance, rappels
  espacés, notion déjà vue un autre jour = rappel de deux phrases, QCM déjà réussi jamais reposé, reprise à la
  diapositive ratée, examens et exercices déjà faits jamais reproposés.
- **Câblé aux autres modes (08-09/12)** : la réponse au QCM entre dans les compétences du cours (clé du mode cours) ;
  une diapositive expliquée compte comme vue dans le mode cours ; une question corrigée dans la page des examens
  entre au dossier (`examen_au_suivi.py`).
- Interface : barre de lecture de l'audio (pause, réécouter), boutons « ▶ Suite », « ✅ J'ai compris »,
  « 🔁 Réexplique » ; la voix se coupe dès que l'élève écrit ou parle ; reprise après une coupure réseau.
- Sécurité de l'élève (07/12) : danger, détresse, insultes, triche, contenu déplacé.
- Données des élèves gardées pour l'entraînement (voix, transcriptions, séances), sauvegarde Drive à 3 h 45.

### H. Outils de contrôle du mode libre (à réutiliser après chaque changement)
- `backend/scripts/simuler_seance_libre.py` : vraie séance, vrai modèle, élève simulé, voix coupée, rien écrit chez
  les élèves. À lancer sur le VPS depuis `/srv/essai_libre/backend` (copie de `app` + scripts ; `data` en lien vers
  la prod) : `set -a; . /etc/moalim/backend.env; set +a; export SUPABASE_URL=http://127.0.0.1:9;
  /opt/moalim/backend/.venv/bin/python scripts/simuler_seance_libre.py sortie.json <filtre>`.
  Filtres : `maths_`, `profil_` (5 élèves avec un passé), `decks:tous/2/0` et `/2/1` (**10 élèves sur chacun des
  24 cours**, ~1 h par moitié ; deux lots en parallèle au plus, le VPS porte la prod).
- `backend/scripts/analyser_audit_libre.py a.json b.json` : tenue du cours, mémoire du lendemain, mots en arabe,
  nombres hors diapositive, scène pilotée, ancrage (la réponse parle-t-elle de SA diapositive).
- Audit du 09/12 (864 tours) puis correction : sorties du cours particulier 9 % → 0,7 % ; réponses sur une autre
  diapositive 13 % → 3 % ; rappel du lendemain 13/24 → 10/12 ; reprise à la diapositive ratée 20/24 → 12/12.
  Relecture de fiabilité par trois relecteurs (maths, PC, SVT) : 233 réponses fiables sur 312 avant correction ;
  restent des erreurs de fond du modèle (ex. « la plante fabrique le CO₂ »).

### I. Pièges vus du 1er au 9 décembre
- Heredoc bash qui change `\\n` en vrai saut de ligne dans du code Python : écrire les correctifs avec un fichier.
- Le worktree est partiel : `backend/scripts/`, `.agents/` et `REPRISE_EQUIPE.md` s'ajoutent avec `git add --sparse` ;
  `frontend/node_modules` est une jonction vers le checkout principal, à recréer si elle disparaît.
- Le simulateur réveillait la voix à chaque séance (GPU payé) : coupé le 09/12.
- Le kit des scènes au tableau refuse un `simulation_id` qui n'est pas le sien : la séance envoie ses gestes sans id.
- Kaggle : nom de partie sans « _ » ; `att_file.txt` jamais écrit depuis Windows (fins de ligne `\r`) ; ne jamais
  `pkill -f att_chaine` par ssh.
- Disque du VPS plein le 02/12 : les poids partent sur le Drive (`poids_drive.sh`) ; client OAuth rclone propre
  depuis le 05/12.

### J. Défauts qui restent à investiguer (mode libre, au 9 décembre)
Relevés par l'audit des 24 cours (`decks:tous`), la relecture de fiabilité (fichiers `fiabilite_maths.json`,
`fiabilite_pc.json`, `fiabilite_svt.json` du scratchpad de la session, 312 réponses relues **avant** les
corrections du 09/12) et les retours de l'utilisateur. Du plus grave au moins grave.

1. **Erreurs de fond du modèle quand il reformule ou ajoute un exemple** (≈ 15 sur 312, dont 9 graves). Exemples :
   « la plante fabrique le CO₂ et l'eau » (elle les utilise) ; dans la mérotomie de l'amibe, « les deux fragments ont
   un noyau » ; « le thiosulfate donne I₂ » (il le consomme) ; ouverture et fermeture de K confondues (RL) ;
   « protons et neutrons, l'un s'appelle nucléon » ; « deux limites égales suffisent » (il faut = f(a)) ;
   « ln est la primitive de 1/x qui vaut 1 en 1 » ; « k/0 = ∞ » sans k ≠ 0 ; K d'équilibre confondue avec la
   constante de cellule ; « primitive d'une somme ≠ somme des primitives ». Les calculs recopiés de la diapositive
   sont justes ; les erreurs viennent des reformulations. Pistes : refaire la relecture après les corrections du
   09/12 ; limiter la réponse au texte de la diapositive (reformulation contrôlée) ; un contrôle de fond
   par un second modèle sur les phrases qui ne sont pas dans la diapositive. Le modèle actuel est Claude Haiku en
   secours (DeepSeek à 402) : mesurer aussi avec DeepSeek rechargé.
2. **Valeurs et questions inventées** : 0,67 mol, 4 V, « numéro de candidat », un faux exercice « du bac » insoluble,
   une réponse à une question que la diapositive ne pose pas, une année du bac citée hors carte (2019, 2023 dans
   17 tours sur 343 du dernier audit). À traquer dans le journal : nombres absents de la diapositive.
3. **Le tuteur reprend peu ce qui est écrit au tableau** : 26 à 31 % des mots écrits sur la diapositive (« à
   retenir », légende) se retrouvent dans ce qu'il dit ; 130 tours sur 343 sous 25 %. L'utilisateur veut qu'il
   pointe ce qu'il dit sur ce qui est écrit. Le doigt suit maintenant les gestes de la diapositive, mais la parole ne
   lit pas forcément la trace écrite. Piste : lui donner la trace à lire mot pour mot en dernière phrase.
4. **Scène pilotée : non vérifiée dans la vraie page**. Les commandes partent (vérifié dans le simulateur) et la
   scène du muscle obéit (vérifié à part), mais pas la chaîne complète page → iframe en séance, ni le calage des
   gestes sur la vraie voix (placés à 13 caractères par seconde, départ estimé 3 s après l'écriture).
5. **Aiguillage d'une demande à froid par un titre vague** (« Dans quel sens », « Les deux définitions », « Un motif
   qui se répète ») : ouvre parfois une diapositive d'un autre cours. En partie un artefact du jeu de test (titres
   seuls), mais un vrai élève peut écrire pareil. Piste : préférer le cours ouvert ou la matière du dernier tour.
6. **Retour sur un cours** (« رجع ل la glycolyse ») : il reprend une diapositive déjà vue au lieu de la suivante non
   vue. **« ما فهمتش » juste après un QCM raté** compte une deuxième erreur sur la même notion.
7. **Part de darija** sous 55 % dans 6 tours sur 10 (explications denses, et les mots arabes techniques passés en
   français font baisser la part). À juger à l'oreille avec l'utilisateur plutôt qu'au seuil. Le profil « élève qui
   écrit en français » reçoit des réponses tout en français.
8. **Mots détournés ou inventés** relevés : الدهب (l'or) dans une réaction, الماس, الماكلة, الشوكات ; une consigne
   interne qui fuit en français dans une réponse ; quelques phrases « tout en français ». `القاعدة` veut dire « la
   base » en acide-base : pas remplacée (sinon « la règle » partout devient « la base »), le tuteur doit écrire
   `la base`.
9. **Exercices en SVT** : les relecteurs notent qu'une demande d'exercice donne parfois un énoncé tronqué ou une
   question annoncée jamais posée. À vérifier sur la page des exercices (contenu de la banque) et dans la séance.
10. ~~**Appel**~~ : le mode appel (micro continu) est supprimé depuis `3fd129e1`. Reste à vérifier au vrai micro
    que le bruit de la pièce (télé), transcrit avant, ne fait plus répondre le tuteur.
11. **Voix** : « λ₀ » lu « lambda 0 », quelques formules encore mal lues (`T₀ = 2π√(LC)`, cos avec un coefficient) ;
    « ln » épelé au hasard par la voix elle-même (§ A).
12. **Tours hors cours** (pas de cours reconnu, examen) : gardent l'ancienne consigne longue ; ils ne profitent ni
    de la fin tenue par la séance ni du contrôle « autre diapositive ».
13. **Câblage page des examens → dossier** : testé par des tests unitaires seulement, jamais joué dans une séance.
14. **Tests** : 3 échecs dans `test_fiche_libre.py` / `test_phrases_profs.py` (longueur de la consigne > 5 000,
    texte du style, phrases des profs) et 2 échecs connus faute de données en local
    (`test_memoire_entre_seances::test_demande_d_exercice_apres_un_autre_cours`,
    `test_parcours_mode_libre::test_le_tuteur_recoit_de_vraies_phrases_de_profs`). À trier : défaut réel ou test à
    mettre à jour.

### K. Investigation du 9 décembre (après-midi) : scénarios par défaut du § J
- `backend/scripts/scenarios_investigation.py sortie.json <k> <i> [préfixe]` : un groupe de séances par défaut
  (`inv_j1_` … `inv_j12_`), élèves au profil « nouveau ». 53 séances, 246 tours joués (Claude Haiku, DeepSeek à 402) ;
  sorties sur le VPS : `/srv/essai_libre/inv_0.json`, `inv_1.json`.
- **Corrigé** (`e16d09c5` déployé le 09/12 à 12 h 35 ; le « ما فهمتش » : `765517e0`, déployé le 09/12 au soir) :
  - « عطيني تمرين آخر » ouvrait un exercice de cinétique chimique dans tous les cours (8 séances sur 8) : sur
    l'ouverture du cours et « Ce qu'il faut retenir » (sans compétence), la séance perdait le cours ouvert
    (`enchainement_cours.competence_du_cours`). Rejoué : 8 sur 8 dans le bon cours.
  - J6, retour sur un cours : « رجع ل la glycolyse » reprend après la diapositive quittée
    (`reprise_du_cours`, `_diapos_quittees`). Rejoué : 3 sur 3.
  - J6, « ما فهمتش » : un seul échec par notion et par séance au dossier ; un QCM raté compte déjà
    (`_echecs_au_dossier`). Le cycle de reprise compte toujours. Rejoué : maths 3 erreurs → 1, physique 2 → 1 ;
    en SVT il en reste 2 car le second « ما فهمتش » porte sur une autre notion.
- **Confirmé, pas corrigé** :
  - J1 : 44 réponses fiables sur 87 relues ; 4 erreurs graves, 17 inventions, 21 hors sujet. Presque tout vient de
    « عطيني مثال آخر » et « مثال بالأرقام » ; les « علاش؟ » sont bien traités. Hors sujet : il récite la diapositive
    ouverte au lieu de répondre (« limite de k/0 » reçoit ln(1+x)/x).
  - J2 : années et barèmes inventés quand l'élève demande « ça tombe au bac ? en quelle année ? ».
  - J3 : 30 % des mots du tableau repris, 64 tours sur 176 sous 25 %.
  - J5 : titre vague à froid, 3 sur 3 dans un autre cours ; cours ouvert, il y reste sans aller à la diapositive.
  - J12 : « coefficient de SVT » ouvre le quotient de réaction ; « examen physique 2022 » finit sur « Rappel :
    l'ion » ; consigne de 190 000 à 218 000 caractères hors cours (20 000 en cours particulier).
- **Non reproduits** : J7 (57 % de darija ; l'élève qui écrit en français reçoit de la darija), J8.
- J9 : banque saine (187 exercices) ; `svt_ex_ch4_substitution_1` et `phys_ex_ch3_prisme_5` citent un « document 2 »
  absent ; aucun exercice pour `svt_ch1_reference_consommation_mo`.
- J13 : clés page des examens / mode libre concordantes sur 2 161 questions de 66 sujets.
- Pas vérifiés : J4, J10, J11 (vraie séance), J14 (pas de pytest sur le VPS).
## 3 septdecies. Point du 9 décembre 2026 (après-midi) — le suivi de l'élève, une seule source, un seul écran

Travail fait sur la branche locale `suivi-eleve` (worktree `<scratchpad 798253606959>/wt`, partie de `a62002fe`).
**Tout est maintenant sur `main` et en ligne** (`b188b426` → `2e0b133a`, voir § 3 octodecies A).

### A. Ce que l'audit a trouvé (serveur + écrans)
- L'accueil et « Mes progrès » lisaient l'ancien plan d'étude, l'ancien diagnostic et l'historique du chat : un cours
  suivi, une séance libre ou un exercice de la banque n'y changeaient rien. Quatre moteurs de « quoi faire » (ancien
  plan, profil, accueil du mode libre, `adaptive-next` mort), deux « moyennes » différentes sur le même écran.
- Un clic « J'ai compris » valait une bonne réponse du premier coup ; une erreur ancienne bloquait la compétence à
  « partiel » pour toujours ; à l'examen, raté puis réussi valait « juste du premier coup » ; l'épreuve réelle
  (`/exam/submit`) n'entrait pas au dossier ; un nouvel élève voyait « 0/20 » et était envoyé vers un diagnostic.

### B. Ce qui a changé
- **Règles de statut** (`suivi_acquis.bilan`) : les raccourcis « compris / pas compris » sortent du score (un « pas
  compris » plus récent que la dernière réponse plafonne à « partiel », sans compter une 2e erreur) ; une lacune se
  **regagne** : 2 questions nouvelles justes du premier coup un AUTRE jour (`REUSSITES_POUR_REGAGNER`) — le même jour,
  la règle du 15 novembre tient.
- **Examens** : `examen_au_suivi.noter` (une seule voie pour l'entraînement et l'épreuve réelle), essais numérotés.
- **Profil unique** (`profil_eleve.profil`) : `resume` (notions sues / à consolider / à revoir, note sur 20 seulement
  à partir de 3 notions évaluées ou d'un exercice), rappels dus en tête de `a_faire`, `prochaine_etape` et `etapes`
  dits à l'élève (titre, phrase, bouton).
- **Écrans** : `services/profilEleve.ts`, `components/suivi/` (ProchaineEtape, ResumeSuivi, DetailSuivi). L'accueil
  porte tout le suivi (prochaine étape → où j'en suis → à reprendre → mes cours → 4 portes). **« Mes progrès » est
  fondue dans l'accueil** (demande de l'utilisateur : « la même chose »), `/progress` renvoie à l'accueil, l'onglet
  devient « Examens ». « Et maintenant » à la fin d'un cours, d'une séance libre, d'un exercice, d'un examen.
- Retirés : `pages/Progress.tsx`, `pages/TutorHub.tsx`, `LearningSession.tsx.backup`, 8 appels morts de `api.ts`.

### C. Outils de contrôle (à relancer après tout changement du suivi)
- `python scripts/scenarios_suivi.py [sortie.json]`, lancé depuis `backend/` (fichier `backend/scripts/scenarios_suivi.py`) : 12 élèves types (nouveau, cours réussi, lacunes, lacune regagnée,
  même jour, « compris » seul, « pas compris », exercice raté, retour du mode libre…), sans modèle ni voix ; code de
  sortie 1 si un scénario n'est pas conforme. Test : `app/tests/test_scenarios_suivi.py`.
- Écran `/dev/suivi` (dev) : le vrai accueil avec le profil de chaque scénario
  (`frontend/src/dev/suivi_scenarios.json`, à régénérer par le script ; ignoré par git : `git add -f`).

### D. Ce qui reste (pas fait)
- Jamais joué avec un vrai compte sur la prod (pas de mot de passe saisi par Claude) : à essayer après déploiement.
- Minutes : le temps du mode libre, des exercices et des examens n'est pas compté (`seance_fin` sans durée).
- L'ancien parcours reste en place sans lien depuis l'accueil : `/coaching/diagnostic`, `/coaching/plan`, `/mock-exam`,
  l'écriture du chat par mots-clés dans `student_answer_history` (`session_handler.py`), les endpoints et tables morts
  listés par l'audit (`/coaching/progress`, `/proficiency`, `adaptive-next`, `spaced_repetition.py`,
  `boite_erreurs.py`, `exercise_attempts`…). À supprimer avec accord.
- `CourseLibrary` calcule encore son « % compétences acquises » sur tout le catalogue ; `/exercices/progression`
  garde sa propre formule ; le mode classe n'entre pas au suivi ; `/acquis` sans le filtre `_compte`.

### E. Le cours du soir (09/12, même branche `suivi-eleve`)
Demande de l'utilisateur : des cours à heure fixe comme les cours de soutien, réglables par élève, qui suivent la
classe réelle, répartis sur les matières (d'autres s'ajouteront), réglables par l'IA ; une semaine de contrôle n'est
pas une semaine de cours.
- **Calendrier de la classe** : `backend/data/curriculum/calendrier_classe.json` (dates des semestres, examen, matières
  avec leur poids = coefficient) + `programme_semestre1.json` (ordre des cours). Ajouter une matière = une entrée dans
  ces deux fichiers, aucun code. **Dates du semestre 1 approchées, semestre 2 absent : à donner par l'utilisateur.**
- **Service** `planning_eleve.py` : réglages de l'élève (événement « planning » du dossier : jours, heure, minutes,
  poids par matière, « où en est ma classe », contrôles), répartition pondérée des matières (coefficient × retard sur
  la classe × réglage), séance du jour dans l'ordre : cours que la classe fait → lacune → cours passé en classe →
  avance ; révision sur le national les 30 jours avant l'examen.
- **Contrôle** : `controles: [{matiere, date, cours}]`. Les 7 jours avant, toutes les séances révisent ces cours (les
  moins sus d'abord), les autres matières sont en pause, tout reprend le lendemain.
- **IA** : `POST /course-player/planning/ia {demande}` ; le modèle reçoit avancement, difficultés, temps travaillé,
  contrôles, semaine, et ne renvoie que des réglages, passés par `valider` (bornes, matières et cours du calendrier).
  **Jamais essayé avec le vrai modèle** (pas de clé en local) : à essayer après déploiement.
- **Écran** : `components/suivi/CoursDuSoir.tsx` sur l'accueil (semaine, « Dis-le à Moalim », mes soirs, j'ai un
  contrôle, où en est ma classe). Le cours du soir devient la prochaine étape les jours de séance.
- Routes : `GET/POST /course-player/planning`. Tests : `test_planning_eleve.py`, 2 scénarios de plus (14).
- **Pas fait** : notification téléphone fermé (push, WhatsApp ou SMS) — le rappel ne s'affiche que dans l'application ;
  parties d'un cours pour un contrôle (le choix se fait par cours entier) ; le tuteur du mode libre ne modifie pas
  encore le planning en pleine séance (il le lit dans le profil).

### F. Données réelles du calendrier (recherche du 09/12, même branche)
`calendrier_classe.json` est refait d'après les textes trouvés (sources dans son champ `_sources`) :
- **Année 2026-2027** (décision n° 047.26, lue sur trois sites, pas sur le PDF officiel) : cours le 7 septembre 2026,
  cinq périodes de vacances, fin des cours de 2e bac le 29 mai 2027, national du 1er au 3 juin, rattrapage du 1er au
  3 juillet. **Les dates des semestres ne sont données nulle part** : S1 pris jusqu'au 23 janvier 2027.
- **Devoirs surveillés, notes 142 du 16/11/2007 (CNEE)** : maths (142-08) 3 par semestre de 2 h, avec contenus ;
  physique-chimie (142-09, tableau 5) 3 par semestre de 2 h, contenus et périodes (2e semaine de novembre, 2e de
  décembre, fin du semestre ; 2e de mars, fin avril, fin du semestre), chimie 7 points sur 20 ; SVT option PC
  (142-10) 2 par semestre de 1 h 30, à la fin de chaque unité, 75 % devoirs + 25 % activités.
- **Blocs** : chaque matière est une suite de blocs (les cours entre deux devoirs) ; physique et chimie alternent
  dans un bloc comme la note le prévoit. Le semestre 2 est décrit par titres (cours pas encore construits).
- `controles_prevus` : le devoir officiel qui approche est proposé à l'élève (« Le préparer »), date à confirmer.
- **À confirmer** : numéros de semaine des devoirs de maths (PDF aux chiffres mal encodés : 5, 11, 15 déduits) ;
  ordre des unités 1 et 2 de SVT (une progression de 2006 met la génétique avant l'énergie) ; horaires et
  coefficients (source de 2015-2016) ; heures par leçon (aucune source lisible).
- Outil : `python -I <scratchpad>/outils/extraire_pdf.py fichier.pdf` (PyMuPDF) pour lire les PDF arabes.

### G. L'accueil en trois colonnes avec le calendrier du mois (09/12, en ligne : `62ae95fd`)
Demande de l'utilisateur : un vrai calendrier des cours une fois l'horaire réglé, les cours en cartes avec leur
progression (les derniers consultés d'abord, les autres à la demande), le tout sur une page sans défilement, en colonnes.
- `pages/Dashboard.tsx` : Maintenant (prochaine étape, rappels, où j'en suis) | calendrier du mois | Mes cours.
  Ordinateur : la page tient dans l'écran, chaque colonne défile seule. Téléphone : empilé en portrait, deux colonnes
  en paysage (bouton de la prochaine étape visible à 724×350). Les quatre portes sont retirées (elles sont au menu).
- `components/suivi/CalendrierDuSoir.tsx` (remplace `CoursDuSoir`) : grille du mois, une couleur par matière, vacances,
  devoirs surveillés (« Devoir PC » prévu, « Contrôle » noté par l'élève), jours passés marqués « Fait » s'il a
  travaillé, détail du jour touché, réglage à la place de la grille. `MesCours.tsx` remplace `DetailSuivi`.
- Serveur : `planning_eleve.calendrier_du_mois` et `GET /course-player/planning?mois=2026-12`. Le titre du cours n'est
  donné que pour les 7 prochains jours (au-delà : la matière seule, c'est une prévision) ; le passé n'est jamais recalculé.
- Sur le banc `/dev/suivi`, les flèches du mois rendent le même mois (profils figés).

### H. Préparer plusieurs contrôles : volume selon les faiblesses (09/12, en ligne : `2e0b133a`)
Demande de l'utilisateur : deux contrôles ou plus le même jour, ou une semaine de contrôles, tous préparés ; plusieurs
séances le même soir ; un cours avec des lacunes a plus de volume ; des séances de plus de 30 min si le volume manque.
- `planning_eleve.plan_controles` : un seul plan pour tous les contrôles notés. Volume en unités (= la durée de séance
  de l'élève) : 1 par cours, +1 s'il n'est pas vu en entier, +1 par notion à revoir, +1 pour deux à consolider (2 au
  plus) ; un « sujet type contrôle » facultatif la veille. Chaque soir reçoit sa part (reste ÷ soirs qui restent, par
  contrôle ouvert) ; les unités d'un cours le même soir font une séance plus longue (1 h 30 au plus), des cours
  différents font des séances différentes (`seances_max`, 2 par défaut), 15 min de pause, 3 h par soir au plus, fini
  avant minuit. Le soir d'un contrôle, il est passé (sauf séance du matin, `heure` < 12).
- Si le volume manque : la préparation commence plus tôt (jusqu'à 14 jours), puis on PROPOSE (jamais sans l'élève) une
  séance de plus par soir, de commencer plus tôt le soir, ou des soirs précis en plus (`jours_en_plus`).
- Réglages nouveaux : `seances_max` (1-4), `jours_en_plus` (dates), `note_le` sur chaque contrôle (la préparation ne
  commence pas avant). Un même contrôle noté deux fois est fusionné.
- Écran : la case du jour montre « Maths ×2 », le détail donne chaque séance avec son horaire, un bloc « Contrôle de …
  : n séances sur n soirs » avec le manque et les boutons de proposition ; réglage « Avant un contrôle, jusqu'à n séances ».
- Tests : 10 cas dans `test_planning_eleve.py` ; scénarios `deux_controles_le_meme_jour`, `semaine_de_controles` (16).

## 3 octodecies. Point du 9 décembre 2026 (soir) — tout ce qui a changé l'après-midi, toutes sessions

La prod (`moalim-vps`, `/opt/moalim`) est à **`2e0b133a`**. Rien de commité sur `main` n'attend d'être déployé.
Une branche d'une autre session, **`cours-conduite-du-tour`**, n'est PAS fusionnée (voir D).

### A. Ce qui est en ligne, dans l'ordre (sur `main`)
| Commit | Session | Quoi |
|---|---|---|
| `e16d09c5` | mode libre | un autre exercice reste dans le cours ouvert ; revenir à un cours reprend après la diapositive quittée (§ 3 sexdecies K) |
| `765517e0` | mode libre | « ما فهمتش » n'écrit plus qu'un échec par notion et par séance au dossier |
| `3fd129e1` | mode libre | les phrases du prof en haut de sa colonne (`ParolesDuTuteur`), la transcription MoulSot de l'élève ; **le mode appel (micro continu) est supprimé** |
| `b188b426` | suivi | profil unique : statuts justes (le « compris » ne compte plus, une lacune se regagne), examens au dossier, prochaine étape ; « Mes progrès » fondue dans l'accueil (§ 3 septdecies A-D) |
| `bb31bd29`, `91a2abc0` | suivi | cours du soir et calendrier de la classe d'après les notes 142 (§ 3 septdecies E-F) |
| `a5fb5e7e` | suivi | « N rappels de SVT » annonce ceux de la matière ouverte, plus le total |
| `3b758fe1`, `049c77bc` | mode libre | test de conformité voix / diapositive / doigt (192 explications, 23 cours) ; le doigt suit ce que le tuteur dit (phrase d'appui cherchée en darija, attente du premier son) ; une diapositive sans scène ouvre sa feuille, son image ou son texte |
| `62ae95fd` | suivi | accueil en trois colonnes : maintenant, calendrier du mois, mes cours en cartes (§ 3 septdecies G) |
| `6677f35d` | mode libre | `scripts/scenarios_fond.py` : séances de fond et hors programme |
| `4ae5c04c` | examens | 19 corrigés notés faux par les audits, réécrits et revérifiés (maths 2018-2023, SVT 2018-2020) |
| `2e0b133a` | suivi | plusieurs contrôles préparés ensemble, plusieurs séances par soir, volume selon les faiblesses (§ 3 septdecies H) |

### B. Les déploiements du jour
Quatre déploiements de cette session (`91a2abc0`, `a5fb5e7e`, `62ae95fd`, `2e0b133a`), toujours ainsi :
`deploy-ubuntu.sh` fait `git reset --hard` ; avant, copier les fichiers suivis modifiés sur le serveur
(`backend/data/libre_journal.jsonl`, `schema_gaps.jsonl`, `rag_cache/*`) dans `/root/sauve_avant_deploy_<date>` ; après,
remettre la sauvegarde + ce qui a été écrit pendant le déploiement (les journaux du dépôt sont plus courts). L'index RAG
se reconstruit seul au démarrage (`faiss_*`, ~1 min). Dernière sauvegarde : `/root/sauve_avant_deploy_20261209_1621`.

### C. Contrôles à relancer
- Suivi et planning : `python scripts/scenarios_suivi.py [sortie.json]` depuis `backend/` (16 élèves types) et l'écran `/dev/suivi` ;
  `app/tests/test_planning_eleve.py` (19 tests), `test_scenarios_suivi.py`, `test_profil_eleve.py`.
- Mode libre : `scenarios_investigation.py`, `scenarios_conformite.py` + `analyser_conformite.py`, `scenarios_fond.py`
  (sur le VPS, voir § 3 sexdecies H).
- **Un test du mode libre est à mettre à jour** : `test_memoire_libre::test_le_handler_compte_les_cycles_et_note_l_echec`
  attend deux échecs au dossier ; depuis `765517e0` il n'en est écrit qu'un (voulu). C'est le test qui est en retard.

### D. Branche d'une autre session, pas encore fusionnée : `cours-conduite-du-tour`
Mode COURS (pas le mode libre), trois commits du 09/12 après-midi, déjà rebasés sur `main` par des fusions :
- `67886de1` : la question de l'élève conduit le cours — avancer, revenir, rejouer, parler moins vite reconnus sans le
  modèle ; sécurité de l'élève comme en mode libre ; mémoire des échanges de la diapositive ; barre de lecture,
  « Réexplique », « J'ai compris », micro dans la barre. Mesuré : navigation 0/40 → 40/40, détresse et insulte 0/16 →
  16/16, termes en arabe dans la voix 371 → 1. Outils : `simuler_questions_cours.py`, `test_conduite_du_cours.py`.
- `7e586c28` : `verifier_synchronisation.py` ; repères de voix mesurés sur les 1 737 pistes des 24 cours (diapositives
  sans repères 1 539 → 1 ; pointages décalés de plus d'1 s 3 070 → 19).
- `45550c18` : relecture du fond des réponses avant de partir (modèle de la notation ; `COURS_RELECTURE=0` la coupe) :
  erreurs de fond 30 % → 7 %, réponses graves 12 % → 1 % ; le tuteur reçoit ce qui est ÉCRIT sur la diapositive ;
  bruit et hors-cours reconnus ; gestes calés sur les mots. **Coût : réponse médiane 5 s → 9,7 s.**
Restent (d'après la session) : hors-sujet sans terme français une fois sur deux, deux diapositives qui annoncent leur
propre réponse, dernières corrections non relues. **À fusionner et déployer avec l'accord de l'utilisateur.**

## 4. Ce qui attend une décision
**Au 9 décembre au soir (§ 3 septdecies et octodecies) :**
- **Branche `cours-conduite-du-tour`** (mode cours, autre session) : fusionner et déployer ? Elle double le temps de
  réponse du mode cours (relecture du fond), coupable par `COURS_RELECTURE=0`.
- **Calendrier de la classe** à confirmer : dates des semestres, semaines des devoirs de maths, ordre des unités 1-2
  de SVT, horaires et coefficients (sources de 2007 et 2015).
- **Préparation des contrôles** : le soir même d'un contrôle, les cours ordinaires reprennent (ou soir libre ?) ; une
  semaine de trois contrôles met toutes les séances en révision pendant six jours.
- **Notification téléphone fermé** (push, WhatsApp ou SMS) pour le cours du soir : pas faite.
- **Ancien parcours** (diagnostic, plan d'étude, examens blancs, routes et tables mortes du serveur) : à supprimer ?
- Rien n'a été essayé avec un vrai compte élève : accueil, calendrier, « Dis-le à Moalim » avec le vrai modèle.

**Au 9 décembre (§ 3 sexdecies) :**
- **Crédit DeepSeek** épuisé (402 depuis le 08/12) : recharger, ou garder Claude Haiku comme modèle du tuteur.
- **Mode libre à essayer en vraie séance** : la scène qui se règle seule pendant l'explication (ex. « sans
  dioxygène » du muscle), le calage des gestes sur la voix, le rappel du lendemain, la barre de lecture
  (le mode appel est supprimé : `3fd129e1`). Relire ensuite le journal (`[Cours]`, `[Réponse complète]`).
- **Défauts à investiguer** : la liste ordonnée est au § 3 sexdecies J (erreurs de fond en premier).
- **Fiabilité des explications** : refaire la relecture par matière après les corrections du 09/12 ; décider si l'on
  bride davantage le modèle (réponse limitée au texte de la diapositive) pour supprimer les erreurs de fond.
- **Copies d'attente** : vérifier la génération sur Kaggle zouhair, poser, écouter, mettre en ligne.
- **Voix v8.1 pour les lots** : créer le jeu `zouhairessaihi/academy-v81-poids-voix` (les lots lisent encore la v8).
- **Modal** : choisir entre voix allumée aux heures de cours, veille plus longue, ou réveil de 7 s (coût 30 $/mois).
- Cours : ajuster 8 fiches de révision, phrase « écrire dans le cahier » des ouvertures, schémas à légender.
- Exercices « comme le bac » à créer hors ligne sur les compétences peu couvertes du câblage, relus avant service.

**Plus anciennes :**
- ~~**Voix v8** : courbes, banc, écoute v7 / v8~~ → v8 adoptée le 02/12, puis v8.1 le 07/12 (§ 3 sexdecies A).
- **Crédit Gemini** : à recharger si l'utilisateur veut finir les ~800 extraits restants et confirmer les 21,5 h de
  textes Claude (§ 3 quindecies A-B).
- **MoulSot v8** : écouter les pages 8797/8798/8799, puis entraîner depuis v7-profs avec le jeu YouTube nettoyé
  (§ 3 quindecies A).
- ~~**Adopter MoulSot v7-profs en prod**~~ → le micro du mode libre passe par MoulSot v7 depuis le 04/12 (§ 3 sexdecies B).
- **Voix** : essai d'écriture pour 80-99 et « huit cents » ; commiter et déployer « hémacies » avec l'accord de
  l'utilisateur ; écouter les 24 phrases « à écouter » du lot M (§ 3 quattuordecies A).
- ~~Voix v7 : analyse et écoute v6 / v7~~ → faite, v7 gardée (§ 3 quattuordecies A).
- ~~MoulSot v7-profs : banc et écoute~~ → faits, v7-profs recommandée (§ 3 quattuordecies B).
- Données v8 proposées : lexique Bodi des ~1 500 mots des cours absents ou rares, grille de nombres, plus de Bodi,
  voix d'élèves du mode classe (avec accord), 292 extraits « presque sûrs » à écouter (§ 3 terdecies E).
- Relancer la sauvegarde Drive (§ 3 terdecies F) ; `texte_parle.py` (`ecriture_v7`) pas commité ni déployé.
- Écouter les parties 2 à 6 et 8 des pistes fautives des exercices, puis les poser (§ 3 duodecies).
- Régénérer ou non les pistes des cours qui disent أفقي / برر (§ 3 duodecies).
- Écouter et choisir les 38 mots douteux (§ 3 nonies), puis les symboles chimiques douteux.
- Pousser les 9 commits de voix du worktree, reposer physique ch9, déployer, puis rafraîchir le lien libre (§ 3 decies).
- Repeindre aussi ballon, milieux, types, carte et bilan du chapitre des ondes, si l'utilisateur le veut (§ 3 octies).
- Passer le nouveau lecteur sur `main` pour les élèves connectés, après la relecture des profs.
