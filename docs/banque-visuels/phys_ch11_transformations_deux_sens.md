# Banque des visuels — phys_ch11_transformations_deux_sens (Transformations chimiques s'effectuant dans les deux sens)

Index : `backend/data/banque/phys_ch11_transformations_deux_sens.json` (`python tools/banque/verifier_index.py phys_ch11_transformations_deux_sens` → OK).
42 visuels : 0 existant relié, 32 scènes versées, 10 créations (3 pages au tableau, 7 croquis).

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Brønsted : acide, base, couple, demi-équation, réaction | oui | non | équation de l'acide avec l'eau et couples demandés chaque année |
| C2 | pH ↔ [H₃O⁺], pH-mètre | oui | oui | premier calcul de presque tous les exercices ; 10^(−3,4) pris pour 3,4·10⁻⁴ |
| C3 | tableau, x_max, x_f, τ, totale/limitée | oui | oui | cœur du national ; confusion x_f / x_max, mL non convertis |
| C4 | deux sens (⇌), état d'équilibre, équilibre dynamique | oui | oui | idée fausse : « à l'équilibre la réaction s'arrête » |
| C5 | conductimétrie : σ → [H₃O⁺] → τ | oui | oui | unités (mS/m, mol/m³ → mol/L) |
| C6 | dilution et nature de l'acide | oui | oui | contre-intuitif : en diluant le pH monte ET τ augmente |
| C7 | rédaction national | oui | non | points de rédaction perdus (flèche simple, unité, relation) |

## Avant : ce que la banque avait déjà

Rien qui colle vraiment. `schema:chem_acides_bases` (Ka, pKa, titrage, Kb, tampon) et `schema:chem_esterification` (K = 4, rendements)
sortent du cadre de ce chapitre (constantes d'équilibre au chapitre suivant ; « tampon » hors programme) : non reliés.
Aucun preset ni modèle 3D de chimie.

## Après

### Versées depuis les diapositives (origine `verse`, URL du cours telle quelle, ouvertes avec `?lecture=auto`, sans erreur JS)

- C1 : `scene:…/acide`, `base`, `couple`, `reaction`, `acide-eau`, `base-eau`
- C2 : `ph-definition`, `ph-calcul` (poignée pH), `phmetre`, `meme-concentration`
- C3 : `acide-eau`, `si-totale`, `tableau`, `x-max`, `x-f`, `taux`, `totale-hcl`, `relation-tau-ph`, `national-2021-relation`
- C4 : `double-fleche`, `etat-equilibre`, `dynamique`, `esterification`, `national-2017`
- C5 : `conductimetrie-ions`, `conductimetrie-relation`, `conductimetrie-calcul`, `national-2019`
- C6 : `meme-concentration`, `dilution-mesures`, `dilution-taux` (diluer.html), `nature-acide`, `national-2021-courbe`
- C7 : `tableau`, `relation-tau-ph`, `national-2017`, `national-2019`, `national-2021-relation`, `national-2021-courbe`, `bilan`

(préfixe complet : `scene:phys_ch11_transformations_deux_sens/<slug>`). Non versées : ouverture, carte, rappels des prérequis,
feuilles d'examen (`shared/examen/feuille.html`), diapositives du chapitre précédent.

### Créées (origine `cree`)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch11_transformations_deux_sens/`, kit craie + `commun.js`/`deroule.js` du cours, lexique chimie) :
- `sim:phys_ch11_transformations_deux_sens/taux-ph-poignee` (C3, C2) — simulation : l'élève glisse le pH lu ; [H₃O⁺], x_f, x_max, τ (fraction), barres x_max/x_f collées, loupe 25 molécules ; à pH 2,0 τ = 1.
- `anim:phys_ch11_transformations_deux_sens/equilibre-compteurs` (C4) — animation : 25 molécules (τ = 0,040 = 1/25), un seul H₃O⁺ mais jamais le même ; anneaux vert (sens 1) / rose (sens 2), compteurs N₁, N₂, graphe constant ; les échanges continuent après la fin.
- `sim:phys_ch11_transformations_deux_sens/tau-dilution-nature` (C6) — simulation : courbes τ = f(C) calculées (HCl, HCOOH, CH₃COOH, couleurs du cours), poignée C le long de l'axe. pH au centième et τ exact (0,039 ; 0,12 ; 0,33 au lieu de 0,040 ; 0,13 ; 0,32 du cours, mesurés au dixième) pour que les points restent sur les courbes.

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch11_transformations_deux_sens.ts`) :
- `schema:phys_ch11_bronsted_couples` (C1), `schema:phys_ch11_ph_concentration` (C2), `schema:phys_ch11_methode_taux` (C3, C7),
  `schema:phys_ch11_equilibre_dynamique` (C4), `schema:phys_ch11_conductimetrie_chaine` (C5), `schema:phys_ch11_dilution_nature` (C6),
  `schema:phys_ch11_redaction_national` (C7).

Chaque compétence clé/difficile a au moins deux méthodes (croquis + animation/simulation/scène).

## Ce qui manque encore

- C5 : pas de simulation manipulable (poignée σ → τ) ; seulement scènes et croquis.
- C1 : pas de visuel pour la base de Brønsted avec l'eau en « exercice inverse » (trouver les couples d'une équation donnée).
- Une animation dédiée à la démonstration de α = 1 − τ (national 2023 N) : seulement la scène `avancement.html?vue=proportion` du cours (non versée).
- `python tools/generate_schema_catalog.py` à lancer (coordinateur) pour inscrire les 7 croquis au catalogue.

## Signalé

- `exposants.js` (dossier du cours) court-circuite la notation fraction `⟦num|dén⟧` du kit dès qu'une chaîne contient un exposant.
  Contourné localement dans `banque/phys_ch11_transformations_deux_sens/ajouts.js` ; à reporter dans `exposants.js` si d'autres pages en ont besoin.
- `tools/banque/apercu.mjs` capture sur fond blanc les pages qui imposent `background: transparent !important` (tds.css) : la craie blanche y paraît pâle.
  J'ai fait mes contrôles avec une copie locale qui force le fond sombre (`setProperty(..., 'important')`).
