# Générer les voix Bodi v6 ailleurs (Colab, Kaggle, autre GPU)

Mis à jour le 26/11/2026. Voix **Bodi v6** (`ferdaous04/academy-v6-bodi`), contrôle par **MoulSot v5**
(`zouhairessaihi/academy-moulsot-v5`). Ces deux datasets Kaggle sont privés : le compte qui génère doit y avoir accès.

## Contenu

| Fichier | Rôle | Où il tourne |
|---|---|---|
| `colab_run.py` | télécharge les poids (URL signées), lance le lot, coupe à « FIN », fait le zip | Colab / GPU |
| `dl.py` | zippe `/content/kw` et le télécharge sur le PC (`%env LOT_DL=<lot>` puis `%run /content/dl.py`) | Colab |
| `construire_colab.py` | fabrique le `serveur_<lot>.py` d'une liste, sans le pousser sur Kaggle | VPS (`/srv/corpus_v4/voix_lot`) |
| `urls_poids.py` | écrit `fichiers.json` : URL signées (temporaires) des poids v6 + MoulSot v5 | VPS |
| `lot_sans_tunnel.py` | le lot : génération, transcription, contrôle des nombres, reprises normal → D → C ; `pousser` / `statut` / `recuperer` sur Kaggle | VPS |
| `lancer_lot.sh N [pousser\|statut\|recuperer]` | lance sur le compte N (1 ferdaous04, 2 zouhairessaihi, 3 miftahi, 4 zahraoui) | VPS |
| `suivre_partie.sh N P`, `chaine.sh N P1 P2…` | attend une partie Kaggle et la récupère ; enchaîne les parties (2 GPU par compte) | VPS |
| `poser_colab.py DOSSIER` | range un zip de Colab dézippé dans `att_<deck>/<type>/` avec ses hash | VPS |
| `page_partie.py "titre"` | page d'écoute (MP3 en base64) depuis `liste.json`, `rapport.json`, `voix/` | PC |
| `serveur_modele.py`, `texte_parle.py` | copies de `backend/kaggle_tts/` (le modèle du serveur et la normalisation du texte parlé) | référence |

Aucun secret dans ces fichiers : les clés Kaggle viennent de `/etc/moalim/backend.env` sur le VPS (variables
`KAGGLE*_USERNAME` / `KAGGLE*_API_TOKEN`). Ne jamais les copier dans un notebook.

## 1. Préparer un lot (sur le VPS)

Une liste = `[{"cle": "<deck>/<type>/<id>", "texte": "...", "cours": "<deck>"}]` (clé `cache/<nom>` pour une voix
du cache du site, comme la page d'accueil). Environ 50 pistes par partie.

```
cd /opt/moalim/backend; set -a; . /etc/moalim/backend.env; set +a
export KAGGLE_TTS_SOCLE="" PROPRIETAIRE=ferdaous04
C=/var/www/moalim/_colab_8ba8a6926b5bceea2261a6f7980f73b9
.venv/bin/python /srv/corpus_v4/voix_lot/construire_colab.py LISTE.json $C/lots/d_LOT
cp $C/lots/d_LOT/serveur.py $C/lots/serveur_LOT.py && rm -rf $C/lots/d_LOT
.venv/bin/python /srv/corpus_v4/voix_lot/urls_poids.py $C/fichiers.json   # à refaire avant chaque séance
```

## 2. Générer sur Colab (GPU T4)

Exécution → Modifier le type d'exécution → **GPU T4**. Une cellule, sans parenthèses tapées à la main :

```
!wget -q https://moalim.online/_colab_8ba8a6926b5bceea2261a6f7980f73b9/colab_run.py -O /content/colab_run.py
!wget -q https://moalim.online/_colab_8ba8a6926b5bceea2261a6f7980f73b9/dl.py -O /content/dl.py
!python /content/colab_run.py https://moalim.online/_colab_8ba8a6926b5bceea2261a6f7980f73b9 LOT
```

Après la ligne « FIN » :

```
%env LOT_DL=LOT
%run /content/dl.py
```

Le zip `sortie_LOT_dl.zip` arrive dans Téléchargements. Plusieurs lots peuvent être mis en file l'un après l'autre
(lot, téléchargement, lot suivant…) : `colab_run.py` vide `/content/kw/voix` au départ, donc télécharger un lot avant
de lancer le suivant. Colab gratuit : une seule session GPU à la fois (« Trop de sessions » sinon).

## 3. Générer sur Kaggle (sans Colab)

```
cd /srv/corpus_v4/voix_lot
LISTE=/srv/corpus_v4/voix_lot/LISTE.json KERNEL_LOT=academy-tts-LOT bash lancer_lot.sh N
setsid nohup bash suivre_partie.sh N LOT > /tmp/suivre_LOT.log 2>&1 < /dev/null &
```

Quota : 30 h de GPU par semaine et par compte, 2 sessions à la fois. Un lot peut rester `QUEUED` des heures.

## 4. Ranger, écouter, poser

1. Zip de Colab → VPS : `scp sortie_LOT_dl.zip moalim-vps:/tmp/` ; dézipper dans `/tmp/colab_LOT/` ;
   `python3 poser_colab.py /tmp/colab_LOT` (voix de cache : copier `voix/cache/*.wav` dans
   `/opt/moalim/backend/data/tts_cache/`, propriétaire `moalim`).
2. Page d'écoute : dans un dossier avec `liste.json`, `rapport.json`, `voix/` → `python page_partie.py "titre"` →
   `ecoute.html`. L'utilisateur décide à l'oreille (MoulSot juge mal les mots rares).
3. Poser dans le site (worktree partiel d'origin/main) : exercices `scripts/voix/poser_partie.py VERSION LISTE.json` ;
   tronc commun physique-chimie `scripts/tcf/poser_voix_tcf.py <deck> <att_deck>` ; tronc commun SVT
   `scripts/brancher_voix_edaph.py`. Commit, push, déploiement avec l'accord de l'utilisateur.

Règles complètes : skills `voix-du-cours` (§ 3 bis à 3 quater) et `prononciation`.
