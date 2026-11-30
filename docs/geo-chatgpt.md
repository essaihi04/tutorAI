# Trafic venu des IA et référencement dans ChatGPT (30/11/2026)

Source : journaux nginx de `moalim-vps`, du 16 au 30 novembre 2026 (15 jours, lecture seule).

## 1. Visites venues de ChatGPT

| | 15 jours |
|---|---|
| Arrivées sur une page avec `utm_source=chatgpt.com` | **25** |
| Visiteurs distincts (adresse IP) | **14** |
| Pages d'arrivée | `/` : 23 · article *annales SVT corrigées* : 1 · `/signup` : 1 |
| Par jour | 19/11 : 2 · 21/11 : 2 · 22/11 : 8 · 25/11 : 7 · 29/11 : 4 · 30/11 : 2 |

- Perplexity, Gemini, Copilot, Claude, DeepSeek : **0 visite**.
- Comparaison : Google ≈ 330 arrivées, Facebook/Instagram ≈ 40, Bing ≈ 14 sur la même période.
- ChatGPT envoie surtout vers **www.moalim.online** (pas de redirection vers moalim.online : deux adresses pour la même page).
- Les visiteurs venus de ChatGPT ouvrent l'accueil puis le catalogue des concours (`/api/v1/concours/catalog`, 19 appels).

## 2. Robots IA (requêtes de scan `.env`, clés, etc. retirées)

| Robot | Requêtes | Ce qu'il lit surtout |
|---|---|---|
| ChatGPT-User (ChatGPT ouvre la page pour répondre à un élève) | 82 | `/` (58 fois), `/tronc-commun/`, article *examen national 2026* |
| OAI-SearchBot (index de ChatGPT Search) | 151 | `robots.txt` (107), *programme officiel 2 Bac SVT* (16), *examen national 2026* (9), `/` (4) |
| GPTBot (entraînement) | 73 | `sitemap.xml`, `/`, mentions légales |
| PerplexityBot / Perplexity-User | 20 / 7 | quelques articles du blog |
| ClaudeBot / Claude-User | 35 / 8 | `/`, *seuils grandes écoles 2026* |
| MistralAI | 23 | *orientation post-bac*, *seuils 2026* |
| Bingbot (sert aussi Copilot et ChatGPT Search) | 156 | *examen national 2026* (22), `/`, *seuils 2026*, *calcul de moyenne* |
| Googlebot | 121 | `/`, `/inscription`, `/login`, `/orientation` |

Aucun robot IA légitime n'est bloqué : les 403 viennent de scanners qui se font passer pour ces robots.

## 3. Ce que les IA lisent aujourd'hui (le problème principal)

Le site est une application React : sans JavaScript, un robot ne voit que `index.html`. Son texte de secours (`<noscript>`),
ses données structurées et `llms.txt` décrivaient encore **« le tuteur IA qui prédit les sujets du BAC 2026 »**, le **pack à 149 DH**,
les filières SM/SE/arabisée, `/orientation`, et une FAQ « sujets probables 2026 ». Or la vitrine actuelle dit : BAC 2027, 2ᵉ Bac PC et SVT BIOF,
cours en darija au tableau, gratuit pour commencer, prix et orientation masqués (27/11). ChatGPT-User a ouvert `/` 58 fois : c'est ce texte
périmé qu'il a résumé aux élèves.

Autres constats :
- `og:image` = `favicon.svg` (SVG non affiché par la plupart des aperçus).
- Toute adresse inconnue renvoie 200 + `index.html` (pas de vraie page 404).
- Les articles les plus lus par les robots sont datés 2026 (*examen national 2026*, *seuils 2026*) ; plusieurs renvoient encore vers `/orientation`.
- L'article et l'ancien texte d'accueil donnaient « moyenne = 30 % régional + 70 % national » : à faire vérifier (règle généralement citée : 25 % contrôle continu, 25 % régional, 50 % national).

## 4. Optimisations, classées par effet attendu

| # | Changement | Effet attendu | État |
|---|---|---|---|
| 1 | Réécrire le texte statique d'`index.html` (noscript), le JSON-LD (organisation, cours gratuit, FAQ fr + darija) et `og:image` | Fort : c'est la page que ChatGPT ouvre ; il décrira Moalim tel qu'il est (2027, darija, gratuit) au lieu de « prédictions 2026 à 149 DH » | **Prêt** (branche `geo-chatgpt`) |
| 2 | Nouvelle page statique `/programme-2-bac-pc.html` : les 13 chapitres de PC + maths + SVT, en darija, avec données structurées | Fort : répond aux requêtes « cours 2 bac pc en darija », « dipôle RC 2 bac »… avec une page lisible sans JS | **Prêt** |
| 3 | `llms.txt` réécrit (court, à jour, liens vers les pages utiles) | Moyen | **Prêt** |
| 4 | `sitemap.xml` : + programme, + labo, − `/orientation`, date de l'accueil | Moyen (découverte par Bing → Copilot/ChatGPT Search) | **Prêt** |
| 5 | `robots.txt` : + Claude-User, Claude-SearchBot, DuckAssistBot, MistralAI-User, Amazonbot | Faible (tout était déjà autorisé par `*`) | **Prêt** |
| 6 | Rediriger `www.moalim.online` → `moalim.online` (301 dans nginx) | Moyen : une seule adresse citée | À décider (modif nginx en prod) |
| 7 | Mettre à jour les articles de 2026 (examen national, seuils, calcul de moyenne, programme SVT) ou les dater clairement | Moyen à fort : ce sont les pages que Bing et OAI-SearchBot lisent le plus | À faire (contenu à relire) |
| 8 | Une page statique par chapitre (13 en PC), avec un extrait du cours et une question du national | Fort à terme | À faire après le n° 2 |
| 9 | Vraie 404 pour les adresses inconnues (liste des routes de l'app côté nginx) | Faible à moyen | À décider |
| 10 | Soumettre le sitemap dans Bing Webmaster Tools + IndexNow après déploiement (`scripts/notify_indexnow.ps1`) | Moyen : ChatGPT Search s'appuie sur l'index Bing | Après déploiement |

## 5. Google

### Ce qu'on mesure (16 au 30/11, hors robots et scanners)
- ≈ 330 vraies arrivées depuis Google (110 adresses IP) : accueil 200, `/tronc-commun/` 80 (+ fautes de frappe `/tranc-commun`), `/about.html` 20, `/inscription` 15.
- **Le blog ne reçoit presque rien de Google (2 arrivées en 15 jours).** Les visiteurs tapent surtout « moalim » : c'est un trafic de marque, pas de recherche de cours.
- Pic le 24-25/11 (75 puis 129 arrivées).
- Dans les résultats, le titre affiché pour l'accueil est encore « Moalim — Tuteur IA BAC 2026 Maroc », et les articles 2026 (examen national, seuils, orientation) sont ceux qui sortent.

### Corrigé dans la branche
- 22 articles du blog :
  - liens vers `/orientation` remplacés par la page programme ou l'inscription (la page est masquée et renvoie vers l'accueil) ;
  - liens vers `/exam` (page réservée aux élèves connectés) remplacés ;
  - « 100+ sujets » remplacé (il y en a 60) ;
  - `og:image` passée en PNG.
- `calcul-moyenne-bac-maroc.html` : la description Google annonçait « 30 % régional + 70 % national », alors que l'article dit 25/25/50. Le moteur de recherche signalait lui-même cette contradiction.
- L'index du blog met à la une la page programme au lieu des « prédictions BAC 2026 ».

### À faire de ton côté
1. **Google Search Console** (propriété de domaine `moalim.online`) : envoyer `sitemap.xml`, puis demander une nouvelle indexation de `/` et de `/programme-2-bac-pc.html` après le déploiement. C'est ce qui fera changer le titre « BAC 2026 » dans Google.
2. **Bing Webmaster Tools** : même chose. C'est aussi l'index utilisé par ChatGPT Search et Copilot.

### À décider (nginx en prod, avec ton accord)
- Redirection 301 de `www.moalim.online` vers `moalim.online`. Aujourd'hui les deux renvoient la même page.
- Les adresses inconnues renvoient 200 + l'accueil : Google les compte comme des doublons (« soft 404 »). Il faudrait une vraie 404, avec la liste des routes de l'application dans nginx ou une page `404.html`.

### Contenu à écrire ensuite (le plus gros levier Google)
- Une page statique par chapitre (`/cours/2-bac-pc/dipole-rc.html`…) : notions, formules, une question du national expliquée, lien vers le cours. Ce sont les recherches que font les élèves (« dipôle RC 2 bac pc », « décroissance radioactive exercice corrigé »).
- Passer les articles 2026 en 2027 (examen national, seuils), ou les dater clairement, et vérifier le reste de leur contenu.

## 6. À relire avant déploiement

- Les chapitres annoncés sur `/programme-2-bac-pc.html` sont ceux des cours du dépôt (`backend/data/courses`) : confirmer qu'ils sont tous ouverts aux élèves.
- Les phrases en darija (FAQ).
- Déploiement : seulement avec accord, via `deploy/deploy-ubuntu.sh`.
