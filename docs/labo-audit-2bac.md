# Audit du labo virtuel 3D — manipulations clés du 2ᵉ Bac PC BIOF

*Décembre 2026. Périmètre : programme national de physique-chimie et de SVT de la filière PC, rien d'autre.*

## 1. Méthode

- **Ossature : la liste officielle des TP.** Elle est dans le cadre de référence de l'examen national de PC, à l'annexe 2 de `backend/cours 2bac pc/cadres de references 2BAC PC/cadre-de-reference-de-l-examen-national-physique-chimie-spc-2.json`, avec 12 TP de physique et 10 de chimie. Le cadre SVT, lui, ne donne pas de liste de TP. Il formule des capacités « à partir de données d'observation et d'expérimentation ».
- **Programme et cours.** Sources : `backend/data/courses/*.json`, `programme_semestre1.json`, `backend/data/curriculum/`.
- **Fréquence à l'examen national.** Elle porte sur 20 sujets par matière : les sessions normale (N) et de rattrapage (R) de 2016 à 2025, dans `backend/data/exams/{physique,svt}/<année-session>/exam.json`.
  - Une manip compte pour une session dès qu'un exercice s'appuie sur elle ou sur la grandeur qu'elle exploite (courbe uC(t) et τ pour RC, V_E pour un dosage, t½ pour un suivi temporel, etc.).
  - Le repérage s'est fait par mots-clés, puis par une relecture des cas limites. Le signe « ≈ » marque un comptage flou : manip seulement évoquée, ou QCM.
- **Poids des domaines (cadre)** :
  - Physique : Ondes 11 %, Nucléaire 8 %, Électricité 21 %, Mécanique 27 %.
  - Chimie : rapides/lentes 6 %, non totales 10 %, sens d'évolution 10 %, méthodes de contrôle 7 %.
  - SVT PC : 4 domaines à 25 % chacun.
- **État dans le labo** :
  - ✅ : manip 3D au standard actuel (paillasse Three.js, démo pas à pas, voix et fiche du tuteur).
  - 🆕 : créée dans cette branche.
  - 🟡 : ancienne version 2D ou première version, sans démo (`physique-5-stations.html`, `labo-3-manips.html`).
  - ❌ : absente.
- **Priorité** : fréquence nationale × TP officiel × faisabilité d'un banc 3D (★★★ réglage puis mesure chiffrée, ★★ possible, ★ surtout documentaire).

## 2. Physique (sur 20 sujets)

| Manip | TP officiel | Sessions /20 | Faisab. 3D | Labo | Priorité |
|---|---|---|---|---|---|
| Oscillations libres RLC série / LC, entretien | oui | ≈15 | ★★★ | 🆕 `physique-rlc` | **fait** |
| Pendules (élastique, pesant, torsion), résonance | oui | 12 | ★★★ | 🟡 pendule élastique 2D (5 stations) | **2** |
| Charge d'un condensateur (RC, τ = RC) | oui | 11 | ★★★ | 🆕 `physique-rc` ; 🟡 anciennes versions 2D | **fait** |
| Modulation et démodulation d'amplitude | oui | 11 | ★★ | ❌ | **3** |
| Tension aux bornes d'une bobine (RL, τ = L/R) | oui | 10 | ★★★ | 🆕 `physique-rl` | **fait** |
| Célérité d'une onde mécanique, ultrasons (v = d/τ, λ = v/N) | oui (2 TP) | ≈10 | ★★★ | 🆕 `physique-ultrasons` | **fait** |
| Diffraction d'une onde sonore ou ultrasonore, cuve à ondes | oui | ≈8 | ★★★ | ❌ | 6 |
| Lois de Newton (plan incliné) | oui | ≈7 | ★★★ | ❌ | 7 |
| Chute verticale avec frottement (v_lim, Euler) | oui | 6 | ★★★ | 🟡 chute de bille 2D | 8 |
| Mouvement d'un projectile | oui | 6 | ★★★ | 🟡 2D | 8 |
| Diffraction de la lumière (θ = λ/a) | oui | 5 | ★★★ | 🆕 `physique-diffraction` | **fait** |
| Dispersion de la lumière blanche (prisme) | oui | 3 | ★★ | ❌ | 11 |
| Décroissance radioactive, t½ (simulée) | non | 13 | ★★ | 🟡 demi-vie 2D | 10 (pas un TP) |

## 3. Chimie (sur 20 sujets)

| Manip | TP officiel | Sessions /20 | Faisab. 3D | Labo | Priorité |
|---|---|---|---|---|---|
| Dosage par mesure de pH (V_E, pKa à la demi-équivalence) | oui | 12 | ★★★ | ✅ `chimie-dosage-acide-base` | fait |
| Avancement final d'une réaction acide-base (taux τ par pH ou σ) | oui | 10 | ★★★ | 🆕 `chimie-equilibre` | **fait** |
| Constante d'équilibre (conductimétrie ou pH, Qr,éq) | oui | ≈14 calculent K | ★★★ | 🆕 `chimie-equilibre` | **fait** |
| Suivi temporel par conductance (x(t), t½) | oui | 9 (conductimétrie seule : 3) | ★★★ | 🆕 `chimie-cinetique` | **fait** |
| Estérification et hydrolyse (reflux, rendement ≈ 67 %) | oui | 9 | ★★ | ❌ (le reflux existe déjà dans `chimie-linalyle`, tronc commun) | 6 |
| Électrolyse en solution aqueuse | oui | 8 (pile + électrolyse : 15) | ★★★ | ❌ | 7 |
| Pile : constituants, fonctionnement, Q = n(e⁻)·F | oui | 7 | ★★★ | ❌ | 7 |
| Facteurs cinétiques (T, concentrations, catalyseur) | oui | ≈6 | ★★★ | ❌ (variante possible de `chimie-cinetique` : le bain à 40 °C y est déjà discuté) | 8 |
| Préparation et propriétés des savons | oui | ≈3 | ★★ | retiré (voir §5) | — |
| Dosage direct de l'aspirine | oui | 1 | ★★ | ❌ | 12 |
| Préparer une solution de concentration donnée (prérequis de tous les dosages) | — | — | ★★★ | ✅ `solution-naoh` (manip de référence) | fait |
| Dosage conductimétrique | non | 0 | — | — | non prioritaire |

## 4. SVT filière PC, hors géologie : une expérience clé par cours

L'épreuve de SVT est documentaire. On ne garde ici qu'une expérience clé par cours, celle sur laquelle les sujets nationaux s'appuient le plus. Les autres expériences du cours sont exploitées dans les documents.

| Cours | Expérience clé | Sessions /20 | Labo | Priorité |
|---|---|---|---|---|
| Libération de l'énergie (respiration, fermentation) | Levures en aérobie et en anaérobie (ExAO O₂/CO₂) | ≈11 | ✅ `svt-exao-levures` | fait |
| Rôle du muscle strié squelettique | Myogramme : secousse, sommation, tétanos | 6 | 🆕 `svt-myogramme` | **fait** |
| Notion d'information génétique | Observation de la mitose (racine d'oignon) | ≈6 | 🆕 `svt-mitose` | **fait** |
| Relation gène – protéine | Électrophorèse de l'hémoglobine (drépanocytose) | documents (thème : 18) | 🆕 `svt-electrophorese` | **fait** |
| Reproduction sexuée (méiose, fécondation) | Observation de la méiose (anthère) | ≈4 | 🆕 `svt-meiose` | **fait** |
| Lois statistiques de la transmission | Croisements de drosophiles et échiquier | 19 | 🆕 `svt-croisements` | **fait** |
| Déchets ménagers, pollution | Qualité de l'eau (pH, O₂ dissous, nitrates) | ≈6 | ❌ | 6 |

Les manips de tronc commun et de 1ʳᵉ Bac (sols, oignon, osmomètre, acétate de linalyle) restent dans le labo et dans la partie « Labo » de l'application, avec le filtre de niveau. Elles ne comptent pas dans cet audit.

## 5. Points à signaler à l'enseignant

- **Géologie.** Le cadre officiel de la SVT filière PC en fait le domaine 4, soit 25 % de la note. Elle apparaît dans 19 sujets sur 20. La consigne était de l'exclure, je n'ai donc rien créé pour elle. Cette consigne contredit toutefois le cadre : à trancher.
- **Savons.** La préparation et les propriétés des savons figurent dans la liste officielle des TP de chimie. La manip a pourtant été retirée du 2ᵉ Bac à la demande de l'enseignant (novembre 2026), et son adresse renvoie au sommaire. Je ne l'ai pas remise.
- **Cours manquants dans `backend/data/courses/`.** Il n'y en a ni pour la mécanique, la modulation, les piles, l'électrolyse et l'estérification, ni pour la génétique et l'environnement. Les manips correspondantes n'ont donc aucun cours auquel renvoyer.
- **Données d'examen.** Le sujet SVT 2016R porte un coefficient de 7 : c'est peut-être un sujet de la filière SVT. Le dossier `2021-ratrrapage` contient une faute de frappe.

## 6. Ce qui a été fait dans cette branche

- **Nouvelles manips** (sources dans `labo-2bac/`, pages publiées dans `frontend/public/labo/`) :
  - `chimie-cinetique` : suivi cinétique par conductimétrie, hydrolyse du 2-chloro-2-méthylpropane. σ(t), x/x_max = σ/σ_f, t½, et question sur l'effet de la température. Démo de 13 étapes.
  - `physique-ultrasons` : célérité des ultrasons, par coïncidences (λ = d/k, v = λ·N) et par salves (v = d/τ). Oscilloscope bicourbe. Démo de 14 étapes.
  - `physique-rc` : charge d'un condensateur RC, lecture de τ à l'oscilloscope (0,63·E, tangente à l'origine), comparaison avec R·C. Démo de 12 étapes.
- **Une démo animée pour chaque manip.** Chaque geste est synchronisé avec une phrase de la voix « Bodi ». Les textes sont dans `labo-2bac/voix/<manip>.json`. Tant que le MP3 manque, la page affiche un sous-titre. Les outils sont dans `labo-2bac/voix/outils_voix.py` : `lot` donne la liste à générer, `poser` range les MP3, `verifier` contrôle les règles d'écriture.
- **Le tuteur 3D**, injecté dans chaque page par `scripts/publier_labo.py` à partir de `labo-2bac/labo-voix-tuteur.js` :
  - Le professeur est libre, à droite de l'écran, et on peut le glisser à gauche. Par défaut on ne voit que lui : sa bulle de texte s'ouvre quand on clique sur lui.
  - Une fois la bulle ouverte, ses commandes apparaissent : refaire l'expérience, montrer une étape, principe, compétence visée, à retenir, évaluation.
  - On lui pose des questions écrites ou orales avec le bouton en bas au milieu.
  - Il pilote tous les objets à travers les actions de leur menu.
  - Le panneau de la démo et les étapes du guide sont masqués par défaut.
  - La vue de la paillasse est recadrée pour ne jamais passer sous ces panneaux.
- **La fiche de chaque manip** (`labo-2bac/fiches/<manip>.json`) : principe, compétences du cadre, utilité, essentiel, QCM d'évaluation et questions fréquentes.
- **Le backend** : `POST /api/v1/labo/question` (`backend/app/api/v1/endpoints/labo.py`) répond par la parole, l'écrit et des actions filtrées.
- **La partie « Labo » de l'application** (`/laboratoire`), à côté de Cours et d'Exercices, avec des filtres par matière, par niveau et par recherche. Elle s'appuie sur le catalogue `frontend/public/labo/manips.json`.

## 6 bis. Lot du premier semestre (programme_semestre1.json)

Une expérience clé par cours du premier semestre. Tous les cours de PC et de SVT du semestre 1 ont maintenant la leur, sauf les deux cours de nucléaire, qui n'ont pas de TP officiel.

| Cours du semestre 1 | Manip |
|---|---|
| Ondes mécaniques progressives et périodiques | `physique-ultrasons` |
| Propagation d'une onde lumineuse | `physique-diffraction` |
| Dipôle RC | `physique-rc` |
| Dipôle RL | `physique-rl` |
| Oscillations libres RLC | `physique-rlc` (sans régime critique ni « résistance négative », hors cadre ; entretien par un générateur u_G = k·i) |
| Transformations lentes et rapides, suivi temporel | `chimie-cinetique` |
| Transformations dans les deux sens, état d'équilibre | `chimie-equilibre` |
| Réactions acido-basiques | `chimie-dosage-acide-base` |
| Libération de l'énergie | `svt-exao-levures` |
| Rôle du muscle strié | `svt-myogramme` |
| Notion d'information génétique | `svt-mitose` |
| Expression de l'information génétique | `svt-electrophorese` (notations HbA//HbS et génotype : à valider par l'enseignant) |
| Méiose et fécondation | `svt-meiose` |
| Monohybridisme, dihybridisme, hérédité liée au sexe | `svt-croisements` (la démo montre le monohybridisme ; dihybridisme et liée au sexe sont faisables par l'élève) |

## 7. Ce qui reste

1. Semestre 2, à faire plus tard : pendules et résonance, modulation et démodulation, estérification, pile et électrolyse, lois de Newton, chute avec frottement et projectile (à refaire en 3D), qualité de l'eau.
2. Générer l'audio Bodi des phrases de démo hors de cette session, avec `outils_voix.py lot`, puis `poser`, puis la republication.
3. Tester le tuteur du serveur en conditions réelles (LLM et micro MoulSot) avec un compte connecté. Sans connexion, la page répond seule à partir de la fiche.
4. Faire un essai sur un vrai téléphone (portrait et paysage).
