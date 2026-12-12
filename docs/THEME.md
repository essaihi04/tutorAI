# Thème Moalim — les règles de couleur (12/12/2026)

Une seule identité pour toutes les pages de l'élève. Avant d'ajouter une couleur, prendre celle de cette liste.

## L'application (accueil connecté, exercices, labo, examens, connexion)

| Rôle | Valeur | Classe Tailwind |
|---|---|---|
| Fond de page | `#070718` | `bg-[#070718]` (variable `--moalim-bg`) |
| Carte | blanc 4 %, bordure blanc 8–10 % | `.glass` ou `bg-white/[0.04] border-white/10` |
| Bouton principal | indigo → cyan, texte blanc | `bg-gradient-to-r from-indigo-500 to-cyan-500` ou `.btn-primary` |
| Bouton secondaire | bordure blanche 20–25 % | `border border-white/25` |
| Gris | famille `slate` uniquement (jamais `gray`) | `text-slate-400`… |
| Texte | blanc ; atténué : blanc 80 % puis 60 % au minimum | `text-white/80`, `text-white/60` |
| Marque | jaune Moalim `#facc15` : logo, badges, filtre actif | `bg-amber-200/300` |

Boutons et liens tactiles : 44 px de haut au minimum sur téléphone (`min-h-11`). Texte : 12 px au minimum.

## Les matières (partout : accueil public, exercices, labo)

| Matière | Couleur |
|---|---|
| Maths | bleu ciel `#38bdf8` |
| Physique | jaune ambre `#fbbf24` |
| Chimie | orange `#fb923c` |
| SVT | vert `#34d399` |

## Le tableau (cours, salle du tuteur, rappels)

Le tableau est la « salle de classe » : il garde ses craies. L'élève choisit entre deux tableaux (bouton ☀️/🌙,
`services/tableau.ts`) :

- **sombre** : vert `#12241c` à carreaux, craies claires ;
- **clair** : papier crème à carreaux, encres foncées.

Une surface de tableau porte `data-tableau-surface`. On écrit toujours avec les craies du mode sombre : en mode clair,
le filtre `#encre` (`index.html`, `index.css`) retourne la luminosité de tout, figures animées comprises ; les photos,
vidéos et la 3D gardent leurs couleurs (`data-couleurs-vraies` pour forcer ce cas).

## Chargement

Une page qui charge montre `<ChargementProf />` (le prof écrit au tableau), jamais un cercle qui tourne.

## Ton

On tutoie l'élève partout. Une page vide propose toujours une action.
