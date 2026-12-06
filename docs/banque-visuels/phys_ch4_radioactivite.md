# Banque des visuels : phys_ch4_radioactivite (Décroissance radioactive)

Index : `backend/data/banque/phys_ch4_radioactivite.json` (42 items : 0 existant, 31 versés, 11 créés).
Vérification : `python tools/banque/verifier_index.py phys_ch4_radioactivite` affiche OK.

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | composition d'un noyau, isotopes | non | non | question de démarrage, facile |
| C2 | diagramme (N, Z), stabilité | non | oui | les élèves inversent β⁻ et β⁺ selon la position par rapport à la vallée |
| C3 | définition, lois de Soddy | oui | non | Soddy sert à chaque équation du national |
| C4 | équations α, β⁻, β⁺, γ | oui | oui | demandée chaque année ; erreurs sur le Z de l'électron et du positon |
| C5 | famille radioactive (nombre de α et de β⁻) | non | oui | système A/Z mal posé (2x oublié, signe de y) |
| C6 | loi N(t) = N₀·e^(−λt), λ, τ | oui | non | au cœur de tous les exercices (courbe, tangente, droite ln) |
| C7 | demi-vie, N₀/2ⁿ, pourcentages | oui | oui | pourcentages restants/désintégrés très souvent faux |
| C8 | activité a = λN, N = (m/M)·N_A | oui | oui | conversions d'unités (λ en s⁻¹) |
| C9 | datation t = (1/λ)·ln(a₀/a) | oui | oui | rapport inversé, unités, roche fils/père |

## Avant

Rien ne collait vraiment dans la banque : aucun preset ni modèle 3D de radioactivité. Le seul schéma,
`chem_radioactivite` (schemas_chemistry.ts), n'a pas été relié : fond blanc de fiche, courbe N(t) dessinée à la main
(courbe de Bézier, pas une exponentielle), étiquettes à 10-13 px, et la relation ΔE = Δm·c² y figure alors qu'elle
appartient au chapitre suivant (énergie nucléaire).

## Après

### Versés depuis les diapositives (31, `scene:phys_ch4_radioactivite/<slug>`, pages de `physics/radioactivite-tableau/`)
- C1 : noyau-notation (animation), noyau-isotopes
- C2 : segre-vallee, segre-zones (animation, aussi C4)
- C3 : hasard, chauffer, soddy (animation, aussi C4)
- C4 : alpha, beta-moins, beta-plus, gamma (animations), inconnu (national 2021 R), cas-types
- C5 : famille (animation), soddy-systeme
- C6 : proportion, equation-diff, lambda (simulation), courbe-N (simulation, aussi C7), restants, droite-ln (aussi C8)
- C7 : paliers (simulation), demo-t-demi, pourcentages (simulation)
- C8 : compteur, activite-demo, masse-N, unites
- C9 : datation, datation-demo, fils-pere

Les pages s'ouvrent seules avec `?lecture=auto` (vérifié sur desintegration, segre, courbe, noyau, population, figures,
lambda, activite). Écartés : les diapositives d'ouverture/carte/bilan, les feuilles d'énoncé et les corrections de sujets
nationaux (`national.html`), trop liées au déroulé du cours.

### Créés (11)
Croquis (`frontend/src/components/session/schemas/cours/phys_ch4_radioactivite.ts`, courbes et valeurs calculées) :
- `schema:phys_ch4_croquis_quatre_desintegrations` (C4, C3) : α/β⁻/β⁺/γ en colonnes, particule peinte, ΔA/ΔZ, n → p + e⁻, p → n + e⁺, exemples
- `schema:phys_ch4_croquis_diagramme_nz` (C2, C4) : vallée calculée, zones, zoom sur la grille avec les trois flèches
- `schema:phys_ch4_croquis_courbe_lectures` (C6, C7) : N(t) exacte (iode 131), paliers N₀/2ⁿ, tangente à l'origine, τ à 0,37·N₀, relations
- `schema:phys_ch4_croquis_activite_chaine` (C8) : m → n → N → a avec opérations, exemple calculé (1,0 mg d'iode 131 → 4,61·10¹² Bq), pièges d'unités
- `schema:phys_ch4_croquis_datation` (C9) : méthode en 3 étapes, courbe a/a₀ du ¹⁴C, roche (N₀ = N_P + N_F)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch4_radioactivite/`) :
- `anim:…/soddy-beta-moins`, `anim:…/soddy-alpha`, `anim:…/soddy-beta-plus` (C4, C3) : `soddy-equilibrer.html?vue=…`, deux bilans A puis Z, nombres allumés, case du tableau périodique
- `anim:…/famille-compteurs` (C5) : U 238 → Pb 206, 8 α puis 6 β⁻ allumés un à un, compteurs A et Z, système à côté
- `sim:…/demi-vies` (C7, C6) : `decroissance.html?vue=demi_vies`, point à glisser sur N(t), n = t/t½, N₀/2ⁿ, barres collées restants/désintégrés
- `sim:…/datation-c14` (C9) : `decroissance.html?vue=datation`, rapport a/a₀ à glisser, âge lu et calculé

`ajouts.js` : particules peintes du cours (α, positon, électron, proton, neutron) et petit moteur de temps commun aux trois pages.

## Ce qui manque encore
- Lexique partagé : pas de particule α, de positon ni de rayonnement γ dans `shared/lexique/lexique.js` (dessinés localement dans `ajouts.js` et dans `desintegration.html` du cours) ; à verser au lexique.
- C8 : pas encore de visuel manipulable (activité qui décroît avec un compteur réglable) ni d'animation de la droite ln a = f(t) créée pour la banque.
- C1 : un croquis légendé des isotopes (¹²C, ¹³C, ¹⁴C) serait utile mais la compétence n'est ni clé ni difficile.
- `python tools/generate_schema_catalog.py` reste à lancer (par le coordinateur) pour que les 5 croquis entrent dans le catalogue.
