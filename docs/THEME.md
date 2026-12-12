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
le filtre `#encre` (`index.html`, `index.css`) change chaque couleur en son encre, figures animées comprises ; les
photos, vidéos et la 3D gardent leurs couleurs (`data-couleurs-vraies` pour forcer ce cas : la feuille d'examen, déjà
du papier blanc, le porte).

### La règle de couleur du tableau clair

Pour une couleur de craie de luminosité `Y` (0 = noir, 1 = blanc) :

1. `f(Y)` dit combien d'encre poser, par la table `0 · .02 · .18 · .55 · .80 · .88 · .92 · .95 · .97 · .99 · 1`
   (un point tous les 0,1) : un fond sombre (`Y` < 0,15) ne reçoit presque pas d'encre et reste une teinte pâle ;
   une couleur d'écriture (`Y` > 0,3) reçoit beaucoup d'encre et devient foncée ;
2. la base va du papier `#fdfaf1` (`f` = 0) à l'encre bleu marine `#14213d` (`f` = 1) ;
3. on y ajoute la teinte de départ, renforcée de 15 % : un jaune reste jaune (brun doré), un rose reste rose
   (magenta foncé), un vert reste vert.

| Craie (sombre) | Encre (clair) |
|---|---|
| blanc `#ffffff` | bleu marine `#14213d` |
| jaune `#fde047` | brun doré `#3f2b00` |
| rose `#f472b6` | magenta `#990f76` |
| rouge `#ef4444` | rouge `#dc2136` |
| fond du tableau `#12241c` | vert très pâle `#e0f2e2` |

Une grande feuille claire dessinée dans une figure (feuille d'enregistrement, papier millimétré) suit le tableau :
`professor-locate.js` la repère dans le canevas et la retourne (sombre sur le tableau sombre, claire sur le clair).

Le filtre `#encre-retour` fait le chemin inverse (photos, feuille d'examen) ; il est recopié dans
`public/media/simulations/professor-locate.js` : on change les deux ensemble.

## Chargement

Une page qui charge montre `<ChargementProf />` (le prof écrit au tableau), jamais un cercle qui tourne.

## Ton

On tutoie l'élève partout. Une page vide propose toujours une action.
