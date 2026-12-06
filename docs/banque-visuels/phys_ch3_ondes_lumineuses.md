# Banque des visuels — phys_ch3_ondes_lumineuses (Propagation d'une onde lumineuse)

Index : `backend/data/banque/phys_ch3_ondes_lumineuses.json` (41 items). `python tools/banque/verifier_index.py phys_ch3_ondes_lumineuses` → OK.

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| C1 | Reconnaître la diffraction, aspect ondulatoire | oui | oui | question 1 du national presque chaque année ; piège : la figure s'étale perpendiculairement à la fente |
| C2 | θ = λ/a | oui | non | relation de base, unités (rad, m) |
| C3 | Établir et utiliser L = 2λD/a | oui | oui | « établir L » très fréquent ; L/2 dans le triangle, tan θ ≈ θ, conversions |
| C4 | Comparer deux expériences (rapport, fil, cuve) | oui | oui | 2023 R, 2025 R ; les élèves recalculent tout au lieu du rapport |
| C5 | Exploiter une courbe | oui | oui | 2021 N ; tracer en 1/a, unités de la pente (m²), k = 2λD |
| C6 | Radiation : ν, λ₀ = c/ν, spectre visible | oui | non | vérification de résultat dans presque chaque sujet |
| C7 | v = c/n, λ = λ₀/n | oui | oui | piège : la fréquence ne change pas |
| C8 | Dispersion par un prisme | oui | non | question qualitative fréquente |

## Avant

Aucun visuel de la banque (schema_catalog, presets, modèles 3D) ne portait sur les ondes lumineuses : rien d'existant relié.

## Après

**Versés depuis les diapositives du cours (29, `scene:phys_ch3_ondes_lumineuses/<slug>`, URL du cours telles quelles)** :
diffraction-ouverture, diffraction-figure, eau-lumiere, diffraction-fil (C1) ; ecart-angulaire, diffraction-reglage, diffraction-mesure (C2) ;
triangle-tan, isoler-L, montage-examen, cas-types, national-2023 (C3) ; deux-experiences, cuve (C4) ; courbe, courbe-L-a, courbe-theta,
courbe-L-D, national-2021-courbe (C5) ; monochromatique, spectre, soleil-vide (C6) ; milieu, indice, vide-milieu (C7) ; prisme,
deux-celerites, trois-phenomenes, fente-blanche (C8). Pas de diapositives d'ouverture, de feuille d'énoncé, de bilan ni de carte.

**Créés (12)** :
- Pages au tableau, `frontend/public/media/simulations/banque/phys_ch3_ondes_lumineuses/` :
  - `anim:…/etablir-L` (C3, C2) — démonstration de L = 2λD/a jouée sur le triangle du montage + application numérique.
  - `sim:…/largeur-tache` (C2, C3, C4) — poignées a, D, λ ; L = 2λD/a et rapport L/L₀ recalculés ; démonstration automatique.
  - `anim:…/comparer-rapport`, `anim:…/comparer-cuve`, `anim:…/comparer-fil` (C4, C7, C1) — `comparer-deux.html?vue=rapport|cuve|fil`.
  - `anim:…/courbe-pente` (C5) — mesures allumées une à une, droite, pente avec unités, λ = k/(2D).
  - `ajouts.js` : objets peints (laser, fente, écran, éventail, figure sinc²) et moteur pas à pas commun.
- Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch3_ondes_lumineuses.ts`) :
  `schema:phys_ch3_croquis_montage_diffraction`, `…_direction_etalement`, `…_courbes_diffraction`, `…_vide_milieu`,
  `…_prisme_dispersion`, `…_spectre_visible`.

Chaque compétence clé/difficile a au moins deux méthodes (croquis + animation/scène/simulation).

## Ce qui manque encore

- Le catalogue des schémas n'est pas régénéré (`tools/generate_schema_catalog.py`, laissé au coordinateur).
- Le lexique partagé n'a pour la lumière que `couleurDe` : laser, fente, écran, faisceau, figure de diffraction et prisme sont
  dessinés localement (`ajouts.js`, et une copie TS de `couleurDe` dans le fichier des croquis). À verser dans
  `lexique-physique.js` et la fiche `docs/lexique-visuel/lumiere.md`.
- Pas encore de simulation manipulable pour C6/C7 (régler ν puis n et lire λ₀ puis λ) ni pour C8 (prisme où l'on choisit la radiation).
