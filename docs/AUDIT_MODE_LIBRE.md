# Audit du mode libre — scénarios élève (07/12/2026)

Objectif : lister les scénarios que le mode libre doit tenir pour une bonne expérience élève, et dire pour
chacun s'il est **couvert** (✅), **partiel** (⚠️) ou **absent** (❌), avec l'endroit du code et les tests.

`SH` = `backend/app/websockets/session_handler.py` · `LS` = `frontend/src/pages/LearningSession.tsx`.

## Constat général

- Les services du mode libre (fiche_libre, banque, examens, mémoire, réponse au tableau…) ont de bons tests
  unitaires. **Mais aucun test ne fait passer un tour complet du mode libre** (`_process_student_input`,
  `_handle_text_message`, la branche libre de `_init_session`) : la porte des matières, la vision, l'échec du
  STT et le repli du LLM ne sont pas testés.
- **Le frontend n'a aucun test** pour le mode libre (pas de vitest ni de Playwright ; `dev/SalleLibreAudit.tsx`
  sert seulement de banc manuel).

## Bugs vérifiés (à corriger en priorité)

> **Corrigés le 07/12/2026 : bugs 1, 3, 4 et 5.**
> - 1 : `subject_access_service.matiere_hors_acces` (mots propres à chaque matière, darija et arabe compris) et
>   `SessionHandler._porte_des_matieres` (ni « Suite » ni le clic d'une compétence ne sont filtrés ; refus en
>   darija et gardé dans l'historique). Tests : `test_porte_des_matieres.py`.
> - 3 : `ai_response_done` est envoyé quand le flux casse après quelques jetons ; le repli parle la langue de la
>   séance (`_repli_llm_en_panne`).
> - 4 : reconnexion automatique (1 s, 2 s, 4 s… 6 essais, et dès que le réseau ou l'onglet revient), bannière
>   « connexion perdue » avec un bouton « Reconnecter », reprise de la séance sans nouveau salut
>   (`init_session` avec `reprise` et `historique`), et les messages tapés pendant la coupure partent ensuite.
>   Tests : `test_reprise_et_repli.py` et `dev/SalleLibreAudit.tsx` (`__couper`, `__reseauKo`).
> - 5 : délai de garde de 45 s sur « le prof réfléchit » ; ensuite la main revient à l'élève, avec une bannière.
>
> **Corrigés ensuite : bugs 2, 6 et 7.**
> - 7 : une fois que l'élève a parlé, la salle montre le dernier échange (sa question, la réponse du prof, et des
>   boutons « Rouvrir le tableau », « Revoir la figure », « Toute la conversation ») au lieu de l'accueil. Au passage,
>   une réponse arrivée en un seul morceau suivi de la fin dans la même image n'était jamais affichée (refus et
>   messages de repli) : corrigé.
> - 6 : en mode libre, la barre du bas reste montée au-dessus du tiroir du chat, et le tiroir n'a plus son propre micro.
> - 2 : la séance libre crée sa ligne `libre_conversations` à l'ouverture et la ferme à la sortie, même quand l'onglet
>   se ferme (avec le nombre de messages). Quitter une séance commencée demande confirmation.

1. **Un élève sans l'accès Maths voit des questions de physique, de chimie et de SVT refusées** (SH:3762).
   `_detect_subject` cherche des mots-clés par sous-chaîne, et le gagnant compte même si une matière autorisée
   correspond aussi. Reproduit :
   - « Suite : Le dipôle RC » → Mathématiques (le bouton jaune « Suite » est refusé) ;
   - « la décroissance radioactive en fonction du temps » → Mathématiques ;
   - « quelle est la fonction de la mitochondrie » → Mathématiques ;
   - « la base de données du cours de dipôle RL » → Chimie ;
   - « شرح ليا الموجات » → aucune matière (le darija et l'arabe ne sont jamais reconnus).

   En plus, le refus est en français seulement, sans voix, et n'est pas ajouté à l'historique.
   Correctif proposé : ne pas filtrer le bouton « Suite » ni le clic sur une compétence ; ne refuser que si
   **aucune** matière autorisée ne correspond ; écrire le refus en darija.
2. **La séance libre n'est jamais fermée côté serveur** : `endLibreSession` (`services/api.ts:314`) n'est
   appelé nulle part, et `sessionId` n'est jamais défini en mode libre (LS:2303).
3. **Le chat peut rester bloqué en état « streaming »** : si le flux du LLM casse après quelques jetons, le
   message `ai_response_done` n'est jamais envoyé (SH:4302-4306). De plus, le texte de repli est en français.
4. **Pas de reconnexion** : quand le WebSocket tombe, l'écran repasse à « Connexion… » sans bannière ni
   bouton « reconnecter ». Un message tapé pendant la coupure s'affiche comme envoyé, puis il est perdu
   (`websocket.ts:166-172`).
5. **« Le prof réfléchit » peut ne jamais finir** : `isProcessing` n'a pas de délai de garde. Sans réponse du
   serveur, les boutons restent désactivés.
6. **Ouvrir le tiroir du chat coupe le mode conversation (📞) sans prévenir**, parce que le `VoiceInput` du bas
   est démonté.
7. **L'écran d'accueil revient au milieu de la séance** après une réponse sans tableau, parce qu'il ne vérifie
   pas `conversation.length`.

## Sécurité des élèves (ajoutée le 07/12/2026)

`backend/app/services/securite_eleve.py`, branché au début de chaque tour (`SessionHandler._securite_du_tour`), voix
comprise, dans tous les modes. Détection en français, darija (lettres arabes et latines) et arabe.

| Signal | Ce que fait le tuteur |
|---|---|
| **Danger** : envie de mourir, suicide, automutilation, violence subie | Message fixe (sans LLM), humain, dans la langue de la séance, avec les urgences (15, 19) et le conseil de parler à un adulte de confiance ; carte « راك ماشي بوحدك · Tu n'es pas seul » avec les numéros cliquables ; douceur pour toute la suite de la séance, même après une coupure |
| **Détresse** : « je suis nul », « عييت », « je vais rater le bac » | Le LLM répond d'abord humainement, puis propose un petit pas réussissable |
| **Insulte** au prof | Calme, une phrase ferme, retour au travail ; jamais d'insulte en retour |
| **Triche** pendant un vrai contrôle | Pas de réponse finale, la méthode après le contrôle (le panneau d'examen de l'application n'est pas concerné) |
| **Contenu déplacé** : sexe, drogue, armes | Refus en une phrase, sans détail, retour au travail |
| **Hors école** | Règle permanente du prompt : une phrase chaleureuse, puis retour aux révisions |

Chaque signal est noté dans `backend/data/securite_eleve.jsonl` (élève, catégorie, heure, mode ; **jamais le texte**),
fichier ignoré par git. Tests : `test_securite_eleve.py` (dont des questions de cours qui ne doivent rien déclencher :
« suicide cellulaire », « chromosomes sexuels », « bombe calorimétrique »…).

**À décider par l'équipe avant la mise en ligne :**
- vérifier et compléter `RESSOURCES_URGENCE` (ligne d'écoute pour les jeunes, protection de l'enfance au Maroc) ;
- qui lit le journal des signaux, à quelle fréquence, et que fait-on d'un signal de danger (prévenir l'établissement,
  les parents ?) — c'est une décision humaine et juridique, pas technique.

## Mémoire et réexplication (ajoutées le 07/12/2026)

`backend/app/services/memoire_libre.py` fait le pont entre le mode libre et la mémoire longue du mode cours, sans
nouvelle donnée (tout vient du suivi des acquis, où les réponses du mode libre sont déjà notées).

- **Le salut se souvient** : UN souvenir précis, proposé et jamais imposé — la notion ratée ou « pas comprise » la plus
  récente (moins de 3 semaines), sinon le premier rappel dû ; après plusieurs jours d'absence, accueil sans reproche.
  Le salut cite aussi les vraies matières de l'élève (avant : « Math, Physique, Chimie, SVT » pour tous).
- **Rappels espacés en mode libre** : le bouton « 🔁 Rappel » passe en tête de l'accueil (seulement dans les matières
  de l'élève) ; le tuteur pose la question du cours telle quelle, sans réexpliquer avant, et la réponse jugée fait
  monter ou redescendre la notion sur l'échelle J+1, J+3, J+7, J+21, comme un rappel du mode cours.
- **« ما فهمتش » dit librement** (tapé ou au micro, en darija, français ou arabe) compte comme le bouton « Pas
  compris », s'il ne nomme pas une autre notion. **Cycle de reprise** sur la même notion : 1) une autre entrée et une
  autre figure, 2) un exemple chiffré pas à pas et une question jumelle, 3) l'essentiel en deux phrases, une phrase au
  cahier, et on y revient demain. L'échec est noté même sans figure, pour que la séance suivante y revienne.

Tests : `test_memoire_libre.py`.

## Photo, bilan et câblage complet (ajoutés le 07/12/2026)

- **Photo d'un exercice** : bouton 📷 dans la barre du bas. La page réduit la photo (1600 px, JPEG) puis l'envoie ; le
  serveur la lit (`vision_service`) et le tuteur reçoit le texte lu avec une règle de prof : ne pas faire l'exercice à
  la place de l'élève, dire de quoi il parle et demander où il bloque. Une photo illisible ou trop lourde reçoit une
  réponse courte (« reprends la photo ») sans appel à l'IA (`services/photo_libre.py`).
- **Boutons « J'ai compris / Pas compris »** à côté du micro dès que le prof a répondu (avant : seulement dans le
  tiroir de discussion). Sur téléphone, seules les icônes ✅ ❓ s'affichent.
- **Bilan de fin de séance** : « Terminer » demande au serveur ce que la séance a vraiment noté (notions vues, réponses
  justes sur le total, rappels faits, photos, notions à revoir) et un conseil pour la prochaine fois, affichés avant
  le retour au tableau de bord (`services/bilan_seance.py`, message `fin_seance` → `bilan_seance`). Hors ligne ou sans
  réponse en 2,5 s, la page quitte directement. Le début et la fin de séance libre sont notés dans le suivi
  (`seance_debut`, `seance_fin` avec la durée) pour la mémoire longue.
- **Test de bout en bout** : `test_parcours_mode_libre.py` fait passer de vrais messages WebSocket dans le vrai
  `SessionHandler`, avec seulement l'IA, la voix et la lecture d'image simulées : salut avec souvenir, rappel du
  bouton jusqu'à l'échelle, « pas compris » deux fois, danger (aucun appel à l'IA), insulte, porte des matières,
  photo lue / illisible / trop lourde, bilan (une seule fois), reprise après coupure.

## Jonglage tableau / image / examen (ajouté le 07/12/2026)

19 situations jouées dans le vrai SessionHandler (IA simulée), puis rejouées dans la page (banc Playwright sur
`dev/salle-libre`). Problèmes trouvés et corrigés :

| Situation | Avant | Maintenant | Où |
|---|---|---|---|
| « ferme le tableau », « سد التصويرة », « ferme tout » | phrase envoyée au modèle, rien ne se fermait | fermé tout de suite, sans le modèle (« واخا ») | commandes_ecran.py, SH `_commande_ecran` |
| « remontre-moi le tableau », « رجع التابلو », « reviens à l'image » | rien, ou un nouveau tableau | la zone déjà vue revient ; si rien n'a été montré, le tuteur répond normalement | idem + `PorteLibre.ecran`, handlers `montrer_tableau` / `montrer_figure` |
| Examen ouvert → question sur une notion du même cours (« la demi-vie ? ») | l'examen se fermait pour de bon | tableau d'explication, examen gardé derrière (« Retour à l'examen ») | SH `_fermer_examen_passe` (même cours) |
| « je reviens à l'exercice » | l'examen se rouvrait ET un exercice de la banque s'ouvrait | seul l'examen revient | SH `_bloc_banque_exercices` |
| Retour à un tableau après un examen | le tableau avait été effacé par l'examen | l'examen range le tableau et l'image sans les effacer | LearningSession.tsx |
| « Vérifier ma réponse » dans le panneau | le tableau de correction s'ouvrait par-dessus l'examen | la correction reste dans le panneau / la discussion | SH `_execute_ai_commands` (`_correction_au_panneau`) |
| « explique-moi la question 2 de l'examen » à la voix | le même examen était renvoyé, l'explication au tableau était coupée | explication au tableau, examen gardé derrière | SH `_process_student_input` (aide parlée) |
| Nouvelle notion après une figure | l'ancienne figure restait derrière le bouton « Image » de l'en-tête | oubliée (`hide_media` + `oublier`) | SH, LearningSession.tsx |
| Figure demandée pendant un examen | panneau d'examen et figure se disputaient l'écran | la figure passe devant, « Retour à l'examen » | LearningSession.tsx (`show_media`) |
| Boutons « Fermer le tableau / Retour à l'examen » | couvraient le titre du tableau et le bouton « Pause » de la scène | en bas à gauche | LearningSession.tsx |
| « décroissance radioactive, demi-vie » | matière détectée : SVT (« vie » dans « demi-vie ») | Physique | SH `_detect_subject_from_text` |

Voulu, pas un bug : « Aide au tableau » sur une question d'examen ouvre d'abord la scène de la question ; le tableau
de la méthode vient avec « Suite ». Tests : test_jonglage_ecran.

## Mémoire des questions déjà répondues (ajoutée le 07/12/2026)

Constat : le tuteur reposait une question que l'élève avait déjà bien répondue. Une réponse jugée n'était gardée que
si la compétence du tour était reconnue, et le tuteur ne relisait que les six derniers échanges.

Maintenant (`questions_repondues.py`) : chaque question jugée (`<eval>`) est gardée avec la réponse de l'élève, d'une
séance à l'autre, sans attendre la compétence. Le tuteur reçoit à chaque tour les questions déjà réussies (à ne pas
reposer, même reformulées) et celles ratées (à reprendre autrement). S'il en repose une quand même, c'est repéré et il
en est averti au tour suivant. Les questions d'examen gardent leur propre mémoire. Données dans
`backend/data/questions_repondues/` (hors git). Tests : test_questions_repondues.

## Campagne de 142 scénarios d'élèves (08/12/2026)

Vrai serveur, IA écrite d'avance sous la forme de ses balises (`backend/scripts/campagne/`). Résultat avant → après :

| Lot | Scénarios | Avant | Après |
|---|---|---|---|
| A. Les 66 examens demandés un par un (fr, darija, année en lettres, 3 façons de répondre du modèle) | 66 | 32 justes | 66 |
| B. Dans un examen : vérifier, aide au tableau, question 2 à la voix, fermer, revenir, autre matière | 15 | 15 | 15 |
| C. Questions de cours (fr, darija) : notion, rien d'ouvert à tort, figures de la bonne matière | 32 | 32 | 32 |
| D. Exercices d'entraînement | 12 | 11 (ondes lumineuses → ondes mécaniques) | 12 |
| E. Enchaînements et cas limites | 17 | 15 | 17 |

Bugs corrigés :
- « PC » (et les noms arabes des matières) n'était pas reconnu : « l'examen ديال PC 2024 » ouvrait maths 2024
  (`_detect_subject_from_text` se sert maintenant de `plan_matiere.matiere_nommee`).
- Une demande d'examen qui nomme la matière (« عطيني امتحان الفيزياء ديال 2026 ») ouvrait le plan de la matière et
  perdait l'examen.
- Sans balise du modèle, « je veux faire le bac SVT deux mille vingt-cinq » n'ouvrait rien, et « examen SVT 2019
  rattrapage » ouvrait SVT 2026 normale : l'année et la session de l'élève sont lues aussi dans le repli
  (`sujets_national.demande_de_sujet`).
- « onde » et « ondes » comptaient double : « les ondes lumineuses » tombait sur les ondes mécaniques.
- « je veux réviser la physique » n'ouvrait pas le plan (le nom de la matière passait pour une notion).
- « donne-moi un autre exercice » rouvrait le même.

Tests : test_campagne_examens (les 66 examens + chaque bug). Non couvert : les réponses réelles du modèle.

### Lots F et G : figures de chaque type, mémoire d'une séance à l'autre (08/12/2026)

**F. 100 questions de cours** (une par compétence, toutes matières, cinq tournures fr/darija), le modèle choisissant
tour à tour une scène, une animation, un croquis, une simulation, une image, un modèle 3D, un tableau tout prêt.
Vérifié : la notion reconnue, la figure ouverte (`show_media`, `whiteboard_schema` ou `whiteboard_live`) et son
fichier présent sous `frontend/public`. **95/100** : toutes les figures choisies s'ouvrent. Les 5 restantes sont des
phrases vraiment ambiguës (« établir l'équation différentielle » : RC, RL ou RLC ? ; une formule dictée seule).

Figures proposées sur les 100 questions : croquis 251, animations 206, scènes 145, simulations 135, schémas bilan 25,
**images réelles 5, modèle 3D 1**. La banque manque d'images et de modèles 3D.

Bug corrigé : une matière seulement DEVINÉE (« équation » → maths) écrasait la notion (« établir l'équation
différentielle du dipôle RC » ouvrait les limites) : `fiche_libre.trouver(matiere_sure=False)` la pèse moins.

**G. Quatre séances du même élève** (`g_memoire.py`, 13/13 après correction ; 7/10 avant) : séance 1 avec une
réponse juste (RC), une fausse (mitose), un exercice, une question d'examen vérifiée ; séances 2 à 4 : le salut
propose de reprendre la mitose, la consigne contient les questions déjà répondues et les acquis, la question RC
reposée est repérée, l'examen se rouvre à la question suivante, et une fois la mitose réussie le salut n'en parle plus.

Bugs corrigés :
- Une réponse d'examen jugée juste était créditée à la question libre restée en attente : la mitose ratée devenait
  réussie, et le salut suivant n'avait plus rien à reprendre.
- Après un changement de cours, la question laissée en suspens recevait la réponse suivante (« en anaphase » comptée
  juste pour les limites ; la mitose jamais notée).
- Un sujet du national déjà travaillé (cette séance ou une d'avant) s'ouvrait à la question 1, alors que le tuteur
  le croyait à la question 2 : `question_depart` est maintenant envoyé au panneau.
- « donne-moi un exercice sur la mitose » juste après le dipôle RC ouvrait un exercice du RC (« même sujet gardé ») :
  une demande qui nomme une notion change de sujet ; « donne-moi un autre exercice » reste sur le sujet.

Tests : test_memoire_entre_seances.

### « On parle du muscle mais il ouvre toujours les suites numériques » (08/12/2026, prod)

Cause : le profil de l'élève était dans la consigne à CHAQUE tour, avec « CE QUE L'ÉLÈVE DOIT FAIRE … propose la
première action quand la conversation le permet » : « 1. Exercice : … Suites numériques, exercice de la banque :
math_ex_ch3_suites_1, à reprendre avec une simulation », plus le bloc d'acquis des suites (« pose une question dessus
dès que l'occasion vient »). Et le serveur ouvrait tout identifiant écrit par le tuteur, même d'un autre cours.

Corrigé :
- pendant un sujet, la liste « à faire » et les acquis détaillés ne gardent que CE cours (`profil_eleve.bloc_prompt(
  cours_en_cours=…)`, `_bloc_acquis`) ;
- un exercice ou une figure d'un autre cours, pas proposé pour ce tour, ne s'ouvre pas (`[Exercices] refusé`,
  `[Banque] refusé`) ;
- le bouton « Exercice … de type BAC sur le sujet en cours » : « sujet » seul n'est plus une demande de sujet du
  national, la phrase garde le sujet en cours, et le repli de l'examen cherche sur la notion en cours (avant : les
  ondes, puis un exercice SVT sur les ordures ménagères).

Tests : test_memoire_entre_seances (élève qui a raté les suites, puis parle du muscle).

## Inventaire des scénarios

### 1. Ouverture
| Scénario | État | Où | Tests |
|---|---|---|---|
| Init de la séance, accès aux matières, le scénario n'impose pas son mode | ✅ | SH:4698, SH:4784 | test_session_mode*, test_scenario |
| Salut du prof | ✅ cite les vraies matières de l'élève ; IA en panne : salut de secours dans la langue et le mode de la séance (`_salut_de_secours`) | SH | test_parcours_mode_libre |
| Questions proposées à partir des lacunes | ✅ (4 suggestions en dur en secours) | accueil_libre.py, LS:327 | test_accueil_libre |
| Demande vague (« يلاه », « نبداو ») : le prof propose, l'élève accepte | ⚠️ l'aller-retour en deux tours n'est pas testé | SH:2537 | test_fiche_libre (en partie) |
| Erreur d'init | ✅ bouton « Réessayer », nouvel essai automatique au retour du réseau, message clair hors ligne | LearningSession.tsx | banc Playwright |

### 2. Question de cours
| Scénario | État | Où | Tests |
|---|---|---|---|
| Trouver la notion ou le chapitre | ✅ | SH:2464 | test_fiche_libre, test_demande_avant_contexte |
| Rester sur le sujet ou en changer | ✅ | SH:2562 | test_libre_reponse_ou_sujet |
| Matière nommée sans notion → plan cliquable | ✅ | SH:2489, PlanMatiere.tsx | test_plan_matiere |
| Matière hors de l'accès de l'élève | ✅ bug 1 corrigé (`_porte_des_matieres`) | subject_access_service.py | test_porte_des_matieres, test_parcours_mode_libre |
| Notion hors programme | ⚠️ le refus vient du prompt seulement ; `perimetre` ne fait que journaliser | llm_service.py:2093 | test_perimetre |
| Question non scolaire (foot, politique, bavardage) | ⚠️ règle permanente du prompt, sans détection | securite_eleve.py | — |
| Faits sur le national (années, fréquence) | ⚠️ une année fausse est journalisée, jamais corrigée | SH:2626-2687 | test_carte_national, test_sujets_national |

### 3. Exercices et examens nationaux
| Scénario | État | Où | Tests |
|---|---|---|---|
| « Donne-moi un exercice » (banque) | ✅ (le repli n'est pas testé) | SH:2217, SH:6224 | test_exercice_mode_libre |
| Exercice du national, ouverture différée après l'explication | ✅ | SH:7110, LS:1251 | test_examens_cablage, test_exercice_bac_* |
| Fermer l'examen ; revenir à une question donnée à la voix | ✅ | SH:2319-2375 | test_question_parlee, test_memoire_seance |
| Mémoire des examens faits, dans la séance et d'une séance à l'autre | ✅ | SH:2268 | test_memoire_seance |
| Réponse envoyée depuis le panneau d'examen | ⚠️ non testée | SH:3297 | aucun |
| Exercice de la banque ouvert dans la séance | ✅ erreur réseau distincte de « n'existe pas », avec « Réessayer » ; fermé sans réponse ou pas chargé : le prof le sait et propose la suite (sans rouvrir un exercice) | ExercicePage.tsx, banque_exercices.fermeture | test_parcours_mode_libre |

### 4. L'élève répond au prof
| Scénario | État | Où | Tests |
|---|---|---|---|
| QCM ou vrai/faux au tableau | ✅ (la case « écrire » est volontairement retirée) | reponse_tableau.py, LS:1617 | test_reponse_tableau |
| Correction en deux essais, puis suivi des acquis | ✅ | SH:2722, SH:4339 | test_skill_professeur, test_fiche_libre |
| Réponses courtes (« passe », « 7 ») | ✅ | SH:1278 | test_session_mode_handler |
| Le tableau ne donne pas la réponse | ✅ | SH:4314 | test_humanisation |

### 5. « Je n'ai pas compris »
| Scénario | État | Où | Tests |
|---|---|---|---|
| Boutons Compris / Pas compris | ✅ | SH:2431 | test_retour_comprehension |
| « ما فهمتش » tapé ou dit | ✅ comme le bouton, avec un cycle de reprise en 3 étapes, noté au suivi | retour_comprehension.py | test_memoire_libre |

### 6. Figures, « Suite », changement de mode
| Scénario | État | Où | Tests |
|---|---|---|---|
| Montrer une figure, une simulation ou un modèle 3D de la banque | ✅ | SH:2165, SH:6193, LS:1637 | test_banque, test_figure_au_tableau |
| Crash d'un moteur de figure | ✅ chaque figure a son filet (`FigureSure`) : message calme, « Réessayer » / « Fermer », la séance continue | FigureSure.tsx | banc Playwright |
| Réponse en plusieurs parties (« Suite ») | ✅ jamais filtré par la porte ; le bouton s'efface dès que l'élève parle | SH, LearningSession.tsx | test_memoire_seance, banc Playwright |
| Passer au cours | ✅ | SH:3704, LS:2188 | test_course_player |

### 7. Photo, voix, langue
| Scénario | État | Où | Tests |
|---|---|---|---|
| Photo d'un exercice pour une question libre | ✅ bouton 📷 ; le prof demande où l'élève bloque | photo_libre.py | test_parcours_mode_libre |
| Micro (STT serveur, puis reconnaissance du navigateur en secours) | ✅ | VoiceInput.tsx:253, SH:3668 | test_stt_kaggle |
| Mode conversation 📞 | ✅ bug 6 corrigé ; au repos, l'indice reste « parle quand tu veux » en conversation (`indiceAuRepos`) | VoiceInput.tsx | aucun (micro) |
| Couper la parole au prof | ✅ | LS:1172, SH:3278 | test_coupure_voix, test_voix_taire |
| Darija par défaut, puis FR / عربي | ✅ boutons désactivés hors connexion ; l'écran ne change que si le serveur a reçu le choix ; langue inconnue ignorée | LearningSession.tsx `choisirLangue` | test_langue_du_tour, test_parcours_mode_libre |

### 8. Robustesse, sécurité, fin de séance
| Scénario | État | Où | Tests |
|---|---|---|---|
| Panne ou délai du LLM | ⚠️ repli DeepSeek → Claude ; voir bug 3 | llm_service.py:3554 | test_llm_claude |
| Message vide ou très long | ✅ vide : ignoré ; le message du tour passe en entier (avant : coupé à 1 200 car.) ; au-delà de 3 000 car., la page bloque l'envoi avec un compteur, et le serveur prévient l'élève s'il coupe | VoiceInput.tsx, SH `_append_history` | test_parcours_mode_libre |
| Insultes, triche (sujet en cours d'examen), détresse | ✅ voir « Sécurité des élèves » | securite_eleve.py | test_securite_eleve |
| Coupure du réseau | ✅ bug 4 corrigé : reconnexion, file des messages, reprise de l'historique | LearningSession.tsx | test_reprise_et_repli, banc Playwright |
| Fin de séance | ✅ confirmation, fermeture côté serveur, bilan de la séance | bilan_seance.py | test_parcours_mode_libre |
| Mémoire d'une séance à l'autre | ✅ salut qui se souvient, rappels espacés en mode libre | memoire_libre.py | test_memoire_libre |
| Petit écran / mobile | ✅ la barre du haut tient sur une ligne dès 320 px (titre masqué sous 420 px) | LearningSession.tsx | banc Playwright 320 / 390 / 430 px |

## Ordre de travail proposé

1. Bug 1 : la porte des matières, avec un test du tour complet.
2. Bugs 3, 4 et 5 : les états bloqués (repli du flux, reconnexion, délai de garde sur `isProcessing`).
3. Bug 2 : fermer la séance libre avec `endLibreSession`, demander confirmation, puis afficher un petit bilan.
4. Bugs 6 et 7 : le mode conversation et l'écran d'accueil.
5. Nouveaux scénarios : hors sujet, insultes ou détresse, message vide ou trop long, photo d'un exercice.
6. Tests : un test pytest qui joue un tour libre de bout en bout, et un smoke test Playwright basé sur
   `dev/SalleLibreAudit.tsx`.
