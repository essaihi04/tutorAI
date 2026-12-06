# Banque des visuels — Transformations lentes et transformations rapides (`phys_ch9_transformations_lentes_rapides`)

Index : `backend/data/banque/phys_ch9_transformations_lentes_rapides.json` (48 items ; `python tools/banque/verifier_index.py phys_ch9_transformations_lentes_rapides` → OK).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | oxydant, réducteur, couple, oxydation/réduction | oui | non | base de tout exercice d'oxydoréduction du national |
| C2 | demi-équation électronique en milieu acide | oui | oui | tombe chaque année ; ordre des gestes, électrons du mauvais côté, charges mal comptées |
| C3 | équation d'oxydoréduction à partir des deux couples | oui | oui | ouvre presque tous les exercices de chimie ; facteurs oubliés, électrons laissés dans le bilan |
| C4 | distinguer rapide / lente, exemples | non | non | notion de base (QCM) ; le classement dépend du moyen d'observation |
| C5 | la température, facteur cinétique | oui | non | comparer des courbes ; l'état final ne change pas |
| C6 | la concentration initiale, facteur cinétique | oui | oui | piège : augmenter le réactif limitant change aussi le palier |
| C7 | exploiter des courbes comparées, trempe, catalyseur, applications | oui | oui | national 2025 N et 2017 R ; confusion rapidité / état final |

## Avant : ce que la banque avait déjà et qui colle (origine `existant`)

- `schema:chem_croquis_transfert_electrons` (C1, C3), `preset:chem_ch1_oxydoreduction` (C1)
- `schema:chem_croquis_duree_transformation`, `schema:chem_croquis_indices_macroscopiques` (C4), `schema:chem_croquis_carte_cinetique` (C4, C5, C6)
- `schema:chem_croquis_facteurs_controles` (C5, C6, C7), `schema:chem_croquis_trois_bechers` (C5), `schema:chem_croquis_courbes_facteur` (C5, C7)
- `preset:chem_ch1_facteurs_cinetiques` (C5, C6)
- Écartés (hors cadre du chapitre) : `chem_croquis_catalyseur` et `preset:chem_ch1_energie_activation` (énergie d'activation, hors programme), `chem_croquis_quatre_facteurs` et `chem_croquis_surface_contact` (surface de contact hors cadre TLR), `chem_cinetique` (texte trop petit, cite la surface de contact).

## Après

### Scènes versées depuis les diapositives du cours (25, `scene:phys_ch9_transformations_lentes_rapides/…`, URL du cours telle quelle)

- C1 : `zinc-cuivre`, `couple-balance`, `rappel-ion`
- C2 : `demi-permanganate`, `demi-iode`, `demi-eau-oxygenee`
- C3 : `equation-zinc-cuivre`, `equation-fer`, `equation-oxalique`, `equation-verifier`
- C4 : `bechers-comparer`, `bechers-lente`, `bechers-soufre`, `bechers-echelle`
- C5 : `bains-temperature` (simulation, thermomètre à glisser), `rencontres-temperature`, `courbes-temperature`
- C6 : `bechers-concentration`, `rencontres-concentration`, `courbes-concentration`
- C7 : `une-variable`, `trempe`, `vie-courante`, `catalyseur`, `courbes-catalyseur`, `national-2025-lecture`, `national-2017-glacee`, `national-type-40c`

Toutes vérifiées seules avec `?lecture=auto` (elles se dessinent, aucune erreur JS). Non versées : ouverture, carte, bilan, quiz, énoncés d'examen (feuille.html), étapes 0-6 et 8-10 du pas-à-pas.

### Créations (origine `cree`)

Pages dans `frontend/public/media/simulations/banque/phys_ch9_transformations_lentes_rapides/` (moteur local `etapes.js` ; kit craie + `commun.js`/`exposants.js` du cours pour l'échelle et les états physiques ; électrons = `Lexique.electron`) :

- `anim:…/comptage-demi-equation` (+ `-tetrathionate`) — C2 : un tableau de comptage gauche/droite (éléments, charges) dont chaque ligne passe du rose (≠) au vert (=) au geste qui la traite ; totaux calculés à partir des formules.
- `sim:…/equilibrer-demi-equation` (+ `-dichromate`) — C2 : l'élève règle lui-même les coefficients (glisser ou ▲ ▼), inventaire des atomes en billes peintes et des charges, conseil du premier défaut ; « Lancer » montre la solution geste par geste ; `set_parameters`.
- `anim:…/electrons-echanges` (+ `-dichromate-fer`) — C3, C1 : les électrons (billes bleu ciel) passent de la demi-équation du réducteur à celle de l'oxydant, sont barrés, puis bilan avec états et vérification des charges.

Croquis SVG dans `frontend/src/components/session/schemas/cours/phys_ch9_transformations_lentes_rapides.ts` :

- `schema:phys_ch9_ox_red_reconnaitre` (C1, C3), `schema:phys_ch9_demi_equation_4_gestes` (C2),
- `schema:phys_ch9_concentration_limitant` (C6, C7) et `schema:phys_ch9_temperature_courbes` (C5, C7) : courbes CALCULÉES (même modèle pour l'œil que `courbe-reglable.html`),
- `schema:phys_ch9_echelle_durees` (C4).

Méthodes par compétence clé/difficile : C1 croquis + animation ; C2 croquis + animation + simulation ; C3 croquis + animation ; C5 croquis + animation + simulation ; C6 croquis + scène + simulation + animation ; C7 croquis + scène + animation + simulation.

## Ce qui manque encore

- Une animation dédiée de la trempe vue sur la courbe (la courbe du prélèvement qui reste plate pendant que le mélange continue) ; aujourd'hui C7 s'appuie sur les scènes `trempe` et `national-2017-glacee`.
- Une simulation « quel facteur a changé ? » (l'élève reconnaît le facteur à partir de deux courbes).
- Les croquis ne sont pas encore dans `schema_catalog.py` : lancer `python tools/generate_schema_catalog.py`.
