# Banque des visuels — phys_ch10_cinetique (Suivi temporel, vitesse de réaction)

Index : `backend/data/banque/phys_ch10_cinetique.json` (`python tools/banque/verifier_index.py phys_ch10_cinetique` → OK).
46 visuels : 6 existants reliés, 30 scènes versées depuis le cours, 10 créés (6 croquis + 1 simulation + 3 vues d'animation).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|----|------------|-----|-----------|----------|
| C1 | principe du suivi, choix de la méthode, trempe | oui | | trempe et choix de méthode demandés presque chaque année |
| C2 | tableau d'avancement, x_max, réactif limitant | oui | | première question de tout exercice ; coefficient oublié |
| C3 | x à partir d'un titrage, de σ ou de P | oui | oui | relations σ → x et P → x, unités (mol/m³, Pa, m³), sens σ₀ − σ |
| C4 | courbe x(t), lecture, x_f | oui | | présente dans tous les sujets |
| C5 | v = (1/V)·dx/dt par la tangente | oui | oui | chaque année ; tangente mal tracée, V en mL, 1/V oublié |
| C6 | la vitesse diminue, facteurs, chocs efficaces | oui | | justification classique ; chocs efficaces nouveaux pour l'élève |
| C7 | t₁/₂ : définition, lecture, comparaison | oui | oui | x_max/2 au lieu de x_f/2, lecture sur une courbe décroissante |
| C8 | rédaction au barème, unités | | oui | points perdus sur les unités et les résultats sans unité |

## Avant : ce que la banque avait déjà (relié)

- `schema:chem_croquis_indices_macroscopiques` (C1), `schema:chem_croquis_duree_transformation` (C4),
  `schema:chem_croquis_courbes_facteur` (C6, C7), `schema:chem_croquis_facteurs_controles` (C6),
  `schema:chem_croquis_trois_bechers` (C6), `preset:chem_ch1_facteurs_cinetiques` (C6).
- Rien pour C2, C3, C5, C8 ; aucune scène du cours (la banque ne lit pas `en_attente/`).

## Après

### Scènes versées (URL du cours telles quelles, `scene:phys_ch10_cinetique/<slug>`)

- C1 : `trois-methodes`, `trempe`, `ballon-pression`
- C2 : `tableau-avancement`, `reactif-limitant` (simulation), `composition-date` (simulation)
- C3 : `titrage-diiode`, `pression-vers-x`, `volume-gaz`, `sigma-formule`, `sigma-baisse`, `sigma-droite`, `sigma-calcul` (simulation)
- C4 : `courbe-points`, `courbe-lecture` (simulation), `courbe-palier`
- C5 : `vitesse-definition`, `vitesse-tangente`, `vitesse-bareme`, `vitesse-concentration`, `national-2021-vitesse`
- C6 : `vitesse-diminue`, `vitesse-nulle`, `temperature-vitesse` (simulation)
- C7 : `t-demi-definition`, `t-demi-lecture`, `t-demi-pieges`, `t-demi-comparer` (simulation), `national-2021-sigma-t-demi`
- C8 : `fiche-bilan`

Toutes vérifiées avec `?lecture=auto` (elles se dessinent seules, sans erreur JS).

### Créés

Croquis (`frontend/src/components/session/schemas/cours/phys_ch10_cinetique.ts`, courbes calculées) :
- `schema:phys_ch10_methodes_suivi` (C1) : trois panneaux peints, la trempe, le piège « sans trempe ».
- `schema:phys_ch10_tableau_avancement` (C2) : tableau, deux hypothèses, la plus petite, piège du coefficient 2.
- `schema:phys_ch10_sigma_vers_x` (C3) : droite σ(x), une mesure, x = 0,50 mmol.
- `schema:phys_ch10_tangente_quatre_gestes` (C5) : quatre gestes, tangente exacte à 8 min, v ≈ 0,92 mmol·L⁻¹·min⁻¹.
- `schema:phys_ch10_t_demi_quatre_courbes` (C7) : t₁/₂ sur x totale, x non totale, n(réactif), σ(t).
- `schema:phys_ch10_unites_redaction` (C8, C5, C3) : trois étapes du barème, conversions, exemple rédigé.

Pages (`frontend/public/media/simulations/banque/phys_ch10_cinetique/`) :
- `sim:phys_ch10_cinetique/tangente-glissante` (C5, C6) : on glisse M sur x(t), tangente et v recalculées.
- `anim:phys_ch10_cinetique/chocs-efficaces-temperature`, `-concentration`, `-temps` (C6) : entités peintes, chocs
  efficaces comptés ; la vue temps montre un histogramme (barres collées) qui baisse.

Les pages réutilisent sans les modifier `chimie/cinetique-tableau/{commun,exposants,deroule}.js` et `cin.css` du cours
(moteur du déroulé, peinture des sphères et du choc efficace, `Rendu.barre`) et `shared/lexique/lexique-maths.js`.

## Ce qui manque encore

- C4 : pas de croquis créé propre à la composition à une date (seules les scènes versées et le croquis existant).
- C1 : pas de visuel dédié au choix de la méthode selon la valeur de t₁/₂.
- C3 (pression) : pas de croquis légendé de la relation x = (P − P₀)·V/(R·T) ; seules les scènes du cours.
- Les entités A et B des chocs efficaces sont génériques : il n'existe pas d'objet « entité de réactif générique »
  dans le lexique visuel (`shared/lexique/`).
