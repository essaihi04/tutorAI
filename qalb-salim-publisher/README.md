# Qalb Salim · قلب سليم : publication automatique

Deux scripts pour publier les Shorts sans le faire à la main :

| Script | Plateforme | Fonctionnement |
|---|---|---|
| `publish_youtube.py` | YouTube Shorts | Envoie les vidéos en **privé programmé** : YouTube les rend publiques tout seul, une par jour, à l'heure choisie. |
| `publish_instagram.py` | Instagram Reels | Publie **la vidéo du jour** à chaque lancement (l'API Instagram ne permet pas de programmer à l'avance). |

Les titres, descriptions et tags des 31 vidéos sont dans `videos.json`.

---

## 0. Installation (une seule fois)

1. Installez Python 3.10+ (https://www.python.org/downloads/, cochez « Add Python to PATH »).
2. Dans ce dossier :
   ```bash
   pip install -r requirements.txt
   ```
3. Copiez les vidéos (`00_qalb_salim_anime.mp4`, `01_qalb_salim.mp4` … `30_qalb_salim.mp4`) dans le dossier `videos/`.
4. Vérifiez le planning sans rien envoyer :
   ```bash
   python publish_youtube.py --dry-run
   ```

---

## 1. YouTube

### Créer la chaîne
Sur youtube.com, connectez-vous avec votre compte Google → photo de profil → **Créer une chaîne** → nom : **Qalb Salim · قلب سليم**, identifiant : `@qalb.salim` (ou proche s'il est pris).

### Autoriser le script (Google Cloud)
1. Allez sur https://console.cloud.google.com/ → **Nouveau projet** (« qalb-salim »).
2. **API et services → Bibliothèque** → activez **YouTube Data API v3**.
3. **Écran de consentement OAuth** → type *Externe* → ajoutez votre propre adresse Gmail dans **Utilisateurs test**.
4. **Identifiants → Créer → ID client OAuth → Application de bureau** → téléchargez le JSON et renommez-le `client_secret.json` dans ce dossier.

### Lancer
```bash
python publish_youtube.py --start 2026-12-05 --time 19:00
```
- Au premier lancement, le navigateur s'ouvre : connectez-vous au compte de la chaîne et acceptez.
- **Quota gratuit ≈ 6 vidéos par jour.** Relancez la même commande chaque jour (la date de départ est mémorisée) jusqu'à ce que les 31 soient envoyées. Les vidéos déjà envoyées sont sautées.
- Chaque vidéo envoyée affiche son lien `youtube.com/shorts/...`.

### ⚠️ Limite importante de Google
Les vidéos envoyées par un projet API **non vérifié** restent **bloquées en privé**, même programmées. Pour qu'elles deviennent publiques, il faut faire valider le projet par Google : formulaire *YouTube API Services – Audit and Quota Extension* (gratuit, quelques semaines).

En attendant cette validation, la solution la plus simple est **YouTube Studio** :
**Créer → Importer des vidéos** (jusqu'à 15 à la fois) → pour chaque vidéo : copier titre et description depuis `videos.json` → **Visibilité → Programmer**.

Avec l'écran de consentement en mode *Test*, Google demande de se reconnecter environ tous les 7 jours : supprimez `token_youtube.json` et relancez si une erreur d'autorisation apparaît.

---

## 2. Instagram

### Pré-requis
1. Créez le compte Instagram **@qalb.salim** dans l'application Instagram.
2. Passez-le en **compte professionnel** : Paramètres → Type de compte → *Créateur* ou *Entreprise*.
3. Sur https://developers.facebook.com/ → **Créer une app** → produit **Instagram (API avec connexion Instagram)** → ajoutez votre compte comme testeur → générez un **jeton d'accès** avec les permissions `instagram_business_basic` et `instagram_business_content_publish`. Notez aussi l'**ID utilisateur Instagram**.
4. **Hébergez les vidéos** sur une adresse publique `https://` (votre site, un stockage en ligne…). L'API Instagram télécharge la vidéo depuis cette adresse ; elle n'accepte pas un fichier de votre ordinateur.

### Configurer
Copiez `config.example.json` en `config.json` et remplissez :
```json
{
  "graph_host": "graph.instagram.com",
  "graph_version": "v21.0",
  "ig_user_id": "123456789",
  "access_token": "IGAA...",
  "video_base_url": "https://mon-site.com/qalb-salim"
}
```
(La vidéo `01_qalb_salim.mp4` doit alors être accessible à `https://mon-site.com/qalb-salim/01_qalb_salim.mp4`.)

### Lancer
```bash
python publish_instagram.py --dry-run
python publish_instagram.py
```
Une seule vidéo est publiée par jour, même si vous lancez le script plusieurs fois.

Le jeton longue durée expire après 60 jours : renouvelez-le dans le tableau de bord Meta.

---

## 3. Automatiser chaque jour

**Windows** : Planificateur de tâches → Créer une tâche de base → *Quotidien* 19:00 →
Programme : `python` · Arguments : `publish_instagram.py` · Démarrer dans : ce dossier.
(Ajoutez une 2ᵉ tâche avec `publish_youtube.py` tant que toutes les vidéos YouTube ne sont pas envoyées.)

**Mac / Linux** (`crontab -e`) :
```
0 19 * * * cd /chemin/vers/qalb-salim-publisher && python3 publish_instagram.py >> log.txt 2>&1
5 19 * * * cd /chemin/vers/qalb-salim-publisher && python3 publish_youtube.py >> log.txt 2>&1
```

---

## Sécurité
- `client_secret.json`, `token_youtube.json` et `config.json` contiennent vos accès : **ne les partagez jamais** et ne les mettez pas dans Git (déjà exclus par `.gitignore`).
- Avant chaque publication, vérifiez le texte des versets et des hadiths (quran.com, sunnah.com).
