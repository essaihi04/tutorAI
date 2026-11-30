# Feuille de route — voix v7 : un jeu de données nettoyé en plusieurs couches

*Rédigée le 28/11/2026 après la discussion avec le responsable. Rien n'est encore lancé.*

## 0. Décisions prises

| Sujet | Décision |
|---|---|
| But | Une voix humaine et expressive, avec des émotions, de la qualité d'ElevenLabs dans notre domaine (darija et français, cours de science, nombres). |
| Départ du modèle | **Notre v6** (Chatterbox multilingue entraîné). Pas de départ de zéro, pas de retour au Chatterbox d'origine. |
| Ordre | **1. Le jeu de données** (ce document). **2. Ensuite** la correction ciblée des erreurs de la v6 (banc d'épreuve, v6.1), puis l'entraînement v7. |
| Données | Le jeu existant, nettoyé et adapté à notre usage : 66 340 extraits, 143 h, 11 voix, plus Bodi (environ 1,3 h). |
| « Chaleur » | La température de génération : aujourd'hui 0,75 partout. Certains mots se dégradent selon sa valeur. |

## 1. Point de départ (inventaire du 28/11, `/srv/corpus_v4/inventaire.jsonl`)

| Texte de l'extrait | Heures |
|---|---|
| Corrigé v2 (Claude, `regles_transcription.md`) — Driss | 30,1 |
| Confirmé (corpus Academy) — Amine Nasrallah, Faress, Bisata, Fati | 19,5 |
| Sous-titres YouTube seuls — Driss, Lamsaf, Mouhib, Tahiri, TopPC | 64,6 |
| Sans texte — surtout Driss | 28,1 |
| Bodi : `bodi_brut` (1,0 h) + `bodi_ext` (16 min) | ≈ 1,3 |

**Déséquilibre :** Driss représente environ 87 h sur 143. Sans rééquilibrage, la v7 imiterait surtout son style.

## 2. Les couches

Chaque extrait traverse les couches dans l'ordre. Chaque couche note sa décision dans l'inventaire : gardé, corrigé ou écarté, avec le motif. Rien n'est effacé, on peut toujours revenir en arrière.

### Couche 1 — Qualité du son
- Musique d'intro ou de fond, bruit, écho, son saturé, deux voix en même temps.
- Extrait coupé au milieu d'un mot, au début ou à la fin. C'est l'une des causes possibles de « quatre » avalé en fin de phrase.
- Durée gardée : entre 2 et 15 secondes.
- Une note de qualité du son par extrait. Les extraits sous le seuil sont écartés.

### Couche 2 — Nouvelle transcription
- Tous les extraits repassent dans **MoulSot v5**, sur Kaggle (seuls les jsonl reviennent sur le serveur, qui n'a que 5,4 Go libres).
- Avant de comparer, on met tous les textes à la même forme :
  - nombres en mots ;
  - tachkil enlevé ;
  - mots français ramenés en lettres latines.

### Couche 3 — Arbitrage
| Cas | Décision |
|---|---|
| Ancien texte et MoulSot v5 concordent | Gardé |
| Petit désaccord | Claude tranche avec les deux textes et `regles_transcription.md` |
| Grand désaccord, nombre différent, ou aucun texte au départ | Troisième avis : Gemini par l'API ; deux avis qui concordent l'emportent |
| Les trois avis divergent | Écoute manuelle (couche 9) |

### Couche 4 — Conventions d'écriture (une seule écriture pour un même son)
- Aucun tachkil.
- Nombres en toutes lettres, dans la langue où ils sont dits, puis vérifiés (`verifier_nombres`).
- Mot dit en français → lettres latines ; mot dit en darija → lettres arabes ; jamais de traduction.
- Symboles, formules, lettres grecques : comme dans `regles_transcription.md`.
- **Hésitations (« euh »)** *(recommandation du 28/11)* :
  - toujours écrites, sous une seule forme : « euh » ;
  - un extrait avec au plus une hésitation est gardé ;
  - un extrait avec plusieurs hésitations, ou une longue, est écarté.
  - Jamais un « euh » entendu mais absent du texte : le modèle en ajouterait au hasard.
  - Les textes des cours n'en contiennent pas, donc la voix des cours n'en dira jamais.
  - Les mots darija de liaison (يعني، واش…) sont de vrais mots : ils restent écrits normalement.
  - Les respirations ne sont pas écrites.
- Le normaliseur de l'app (`speech_normalizer.py`) devra écrire exactement de la même façon.

### Couche 5 — Ponctuation tirée de l'audio
- On aligne chaque mot sur l'audio pour mesurer les silences entre les mots.
- **Placement :**
  - silence court → virgule ;
  - silence long → point ;
  - intonation qui monte en fin de phrase → « ? » ;
  - phrase dite avec force → « ! ».
- Claude place la ponctuation, mais **seulement là où un silence ou une intonation le justifie**.
- L'app devra ponctuer les textes des cours selon les mêmes règles.

### Couche 6 — Émotions et intention
*Recommandation du 28/11 :* trois balises seulement, plus le ton par défaut, au début du texte. Au plus une balise par extrait.

| Balise | Moment du cours |
|---|---|
| *(sans balise)* | expliquer, sur un ton posé : la majorité des extraits |
| `<insister>` | un piège, un point important, un rythme plus lent |
| `<encourager>` | féliciter, rassurer, corriger avec douceur |
| `<enthousiasme>` | une découverte, un résultat d'expérience, l'ouverture d'un cours |

**Pourquoi trois et pas six :**
- **La question n'a pas besoin de balise.** Le « ? » placé à la couche 5 donne déjà l'intonation montante.
- **« Corriger avec douceur » est rangé avec « encourager »** : c'est le même ton bienveillant.
- **Chaque balise doit avoir assez d'exemples.** Les vidéos sont surtout des explications : une balise rare serait mal apprise. On compte les heures par balise après la classification. Une balise sous environ 30 min (seuil de départ, à ajuster) est complétée par des phrases Bodi depuis AI Studio, avec une consigne de ton, ou fusionnée avec une autre.
- **On pourra en ajouter plus tard**, si l'écoute montre qu'un ton manque.

- **Méthode :** Claude lit le texte, et des mesures du son départagent (variation de la hauteur, énergie, débit).
- On écoute un échantillon par balise avant de valider.
- La v6 ne connaît pas ces balises : on les ajoute proprement à son vocabulaire pour qu'elle les apprenne.

### Couche 7 — Adaptation à notre usage
- **Équilibre des voix :** on limite la part de Driss, pour que la voix finale ne copie pas un seul professeur.
- **Équilibre des matières :** physique-chimie et SVT. Il n'y a que 3,2 h de SVT aujourd'hui.
- **Couverture du vocabulaire de nos cours :** chaque terme, unité ou formule de nos cours doit apparaître assez de fois. Il faut aussi assez d'exemples de chaque balise. Pour un mot ou une balise trop rare, on ajoute des phrases Bodi depuis AI Studio, vérifiées par MoulSot. *(Relire d'abord les conditions de Google sur l'usage des sons générés.)*
- **Bodi :** viser 3 à 5 h, avec la même ponctuation et les mêmes balises.

### Couche 8 — Réglages de génération
- **Essai de températures :** les mêmes phrases des cours, par exemple à 0,5, 0,6, 0,75 et 0,9, avec la v6 actuelle, sur une page d'écoute. On choisit à l'oreille.
- **Réglages par balise :** l'exagération (intensité de l'émotion) et la température adaptées à chaque balise.
- **Pour les voix des cours :** générer 3 à 5 versions par phrase. MoulSot vérifie les mots et les nombres, et la note de qualité du son départage les versions justes.

### Couche 9 — Écoute manuelle et validation
- **Page d'écoute rapide :** l'audio, les avis, un bouton « choisir », une case « corriger ». Les nombres passent en premier.
- Un échantillon tiré au hasard de chaque couche est écouté avant de la valider.
- **À la fin :** un rapport (heures gardées par voix, par balise, par motif d'écart) et une version figée du jeu sur Kaggle.
- Le jeu de test fixe (909 extraits) reste hors entraînement.

## 3. Ensuite (hors de ce document)
1. Banc d'épreuve de la v6 et correction ciblée de ses erreurs : nombres, fins de phrase, mots fragiles selon la température. La première source est la liste des pistes ratées au premier essai dans les journaux des lots.
2. Entraînement de la v7 : départ de la v6, tout le jeu propre, taux d'apprentissage modéré, puis une étape sur Bodi.
3. Écoute à l'aveugle : v6, v7 et ElevenLabs sur les mêmes phrases des cours.

## 4. Ce que vise la v7 : critères de réussite (validés le 28/11)

**Ce qu'elle doit apporter :**
1. **Une prononciation sans surprise :**
   - les nombres toujours justes, y compris « vingt-deux » et la fin de « … égale quatre » ;
   - les termes scientifiques français bien dits au milieu du darija ;
   - plus de mots collés comme « فجوج » ;
   - plus de mots fragiles selon la température.
2. **Une voix qui respire :**
   - une petite pause à la virgule, une vraie pause au point ;
   - une voix qui monte en fin de question ;
   - plus de fins de phrase avalées ;
   - plus de « euh » ajoutés au hasard.
3. **Des émotions qu'on commande :** le ton posé, plus 3 balises (insister, encourager, enthousiasme), choisis phrase par phrase dans le cours et reconnaissables à l'écoute. La question passe par le « ? ».
4. **Moins de déchet :** presque toutes les pistes passent la vérification de MoulSot du premier coup.

**Liste de contrôle à la fin de l'entraînement :**

| Critère | Objectif |
|---|---|
| Nombres du banc d'épreuve | justes 5 fois sur 5 |
| Phrases des cours justes au premier essai | 98 % ou plus |
| Mots fragiles selon la température | aucun dans les phrases des cours |
| Ton reconnu à l'aveugle | 4 fois sur 5 au moins |
| Écoute à l'aveugle v6 / v7 | la v7 préférée nettement |
| Écoute à l'aveugle v7 / ElevenLabs, sur nos phrases | aussi bonne ou meilleure en prononciation ; très proche en qualité du son |

Si un critère n'est pas atteint, la v6 reste en service.

**Ce qui ne change pas :**
- **Qualité du son :** même plafond que Chatterbox (24 kHz). ElevenLabs peut garder un léger avantage sur la finesse pure du son.
- **Vitesse :** la même, environ 0,7 fois le temps réel pour la voix en direct.
- **Textes longs :** toujours générés par morceaux au-delà d'environ 300 caractères.
- **Émotions :** celles d'un professeur, sans jeu d'acteur extrême.

## 5. Questions ouvertes
*Les « euh » et les balises d'émotion sont réglés par les recommandations des couches 4 et 6.*

3. **Écoute manuelle** : combien d'extraits par jour ?
4. **Gemini par l'API, en payant**, pour le troisième avis : d'accord ?

## 6. Contraintes
- Le serveur n'a que 5,4 Go libres : tout le travail sur les sons se fait sur Kaggle.
- Quotas Kaggle hebdomadaires, rechargés vers le samedi. Relever le quota réel avant chaque lot.
- Ne jamais relancer `academy-v6-bodi` ni `academy-moulsot-v5` : leur sortie porte les poids.
