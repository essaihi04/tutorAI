# Banque des visuels : svt_ch3_notion_information_genetique (Notion de l'information génétique)

Index : `backend/data/banque/svt_ch3_notion_information_genetique.json` (`python tools/banque/verifier_index.py svt_ch3_notion_information_genetique` → OK).
39 visuels : 30 versés depuis les diapositives du cours, 9 créés (5 croquis, 2 animations, 2 simulations).

## Compétences

| Id | Compétence | Clé | Difficile | Pourquoi |
|---|---|---|---|---|
| C1 | Localiser l'information génétique dans le noyau (amibe, acétabulaire, Gurdon) | non | non | raisonnement simple « le caractère suit le noyau », rarement au cœur d'un exercice |
| C2 | Chromatine, chromosome, chromatide | oui | oui | QCM de restitution (national 2018 R) ; confusion chromatide / chromosome |
| C3 | Cycle cellulaire, courbe de la quantité d'ADN, durée d'une phase | oui | oui | la courbe q → 2q → q et le calcul des durées tombent souvent ; doublement placé à tort pendant la mitose |
| C4 | Phases de la mitose, schéma 2n = 4 | oui | oui | photo et schéma chaque année ; erreurs sur le nombre de chromosomes en anaphase |
| C5 | Transformation bactérienne (Griffith, Avery) | non | oui | raisonnement en plusieurs étapes, principe transformant mal compris |
| C6 | Composition et structure de l'ADN, Chargaff | oui | oui | brin complémentaire, 5′/3′, pourcentages de bases (piège A + T = 50 %) |
| C7 | Réplication semi-conservative (Meselson-Stahl, thymidine) | oui | oui | la notion la plus difficile ; schémas des brins par génération (national 2017 R) |
| C8 | Rédiger comme le barème | oui | non | décrire avec les valeurs, expliquer, schéma titré et légendé |

## Avant : ce que la banque avait déjà

- `schema:svt_adn_structure` et `schema:svt_mitose` (schemas_svt.ts) existent mais ne sont **pas reliés** : couleurs des bases différentes du lexique (A vert, T orange… au lieu de A rouge, T jaune, C bleu, G vert), et la mitose est pauvre (métaphase à 3 traits, étiquettes qui débordent des cellules, télophase en cercles superposés).
- Aucun preset ni modèle 3D du chapitre. Les scènes du cours (`en_attente/`) n'étaient pas dans la banque.

## Après

### Versés depuis le cours (30, `scene:svt_ch3_notion_information_genetique/<slug>`, URL du cours telle quelle)

Tous vérifiés avec `?lecture=auto` (ils se dessinent seuls, sans erreur JS).

- C1 : `amibe`, `acetabulaire`, `greffe`, `gurdon` (animations), `trois-experiences` (scène).
- C2 : `noyau-chromatine`, `condensation` (animations), `feulgen`, `qcm-metaphase` (scènes).
- C3 : `cycle`, `courbe-adn` (animations), `decrire-courbe`, `durees` (scènes).
- C4 : `mitose-animale`, `mitose-vegetale` (animations), `photo-oignon` (scène), `legender-anaphase` (simulation).
- C5 : `griffith` (animation), `avery` (scène).
- C6 : `adn-construire` (animation), `chargaff` (scène), `brin-complementaire`, `legender-adn` (simulations).
- C7 : `meselson`, `thymidine`, `replication` (animations), `meselson-predictions`, `thymidine-document` (scènes), `legender-replication` (simulation).
- C8 : `bilan` (scène), et les scènes d'examen ci-dessus.

### Créés (9)

| Id | Méthode | Compétences | Ce qu'il fait autrement |
|---|---|---|---|
| `schema:svt_ch3_croquis_chromatine_chromosome` | croquis | C2 | les trois aspects du même ADN côte à côte ; règle « 1 centromère = 1 chromosome » ; piège en rose |
| `schema:svt_ch3_croquis_courbe_adn` | croquis | C3 | courbe CALCULÉE q → 2q → q sur les bandes des phases, aspect du chromosome au-dessus |
| `schema:svt_ch3_croquis_mitose_2n4` | croquis | C4, C8 | les quatre phases 2n = 4 légendées comme le schéma attendu au bac |
| `schema:svt_ch3_croquis_adn_chargaff` | croquis | C6 | fragment d'ADN légendé (nucléotide, 5′/3′, liaisons H) + calcul de Chargaff en vraie fraction |
| `schema:svt_ch3_croquis_thymidine_chromatides` | croquis | C7, C8 | brins de chaque molécule et chromatides marquées sur deux cycles |
| `anim:…/parcours-chromosome` | animation | C2, C3, C4 | un seul chromosome suivi de G1 à la télophase, nombre de chromatides et mini-courbe d'ADN en direct |
| `anim:…/duree-phases-compter` (`duree-phases.html?vue=compter`) | animation | C3 | 40 cellules allumées une à une par phase, puis durée = (n/N) × T |
| `sim:…/duree-phases` (`?vue=regler`) | simulation | C3 | pourcentages et durée du cycle à glisser, durées recalculées (départ : T = 24 h, G2 25 % → 6 h) |
| `sim:…/meselson-generations` | simulation | C7 | génération n à glisser (0 à 4) : 2ⁿ molécules, bandes du tube aux densités du cours, proportions |

Pages : `frontend/public/media/simulations/banque/svt_ch3_notion_information_genetique/` ; elles réutilisent `commun.js`, `etapes.js` et `Etapes.Peint` du cours (même dessin des cellules, noyaux, chromosomes, brins). Croquis : `frontend/src/components/session/schemas/cours/svt_ch3_notion_information_genetique.ts`.

## Ce qui manque encore

- C6 : une simulation « pourcentage de C à glisser → A, T, G recalculés (barres collées) » n'a pas été faite.
- C5 : pas de création (deux scènes du cours seulement) ; un croquis bilan Griffith + Avery serait utile.
- C1 et C8 : pas de création (les scènes du cours suffisent pour l'instant).
- `schema:svt_mitose` et `schema:svt_adn_structure` (schemas_svt.ts) contredisent le lexique : à refaire ou à retirer.
