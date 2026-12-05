# Banque des visuels — phys_ch13_acides_bases (Transformations associées aux réactions acido-basiques)

Index : `backend/data/banque/phys_ch13_acides_bases.json` (52 items ; `python tools/banque/verifier_index.py phys_ch13_acides_bases` → OK).

## Compétences

| id | clé | difficile | pourquoi |
|---|---|---|---|
| C1 Ke, pKe, acide/neutre/basique, [HO⁻] = Ke/[H₃O⁺] | oui | non | sert dans presque chaque exercice du national |
| C2 pH d’une base, τ d’une base par Ke | oui | oui | erreur classique τ = 10^(−pH)/C |
| C3 Ka, pKa, mesure, Ka = Ke/Qr,éq | oui | non | demandé presque chaque année |
| C4 comparer deux acides / deux bases | non | oui | règle inversée pour les bases |
| C5 K = Ka₁/Ka₂ = 10^(pKa₂ − pKa₁) | non | oui | quel Ka en haut |
| C6 prédominance, distribution, indicateur | oui | oui | tombe chaque année ; confusions de côté |
| C7 dosage, équivalence, C_A·V_A = C_B·V_BE | oui | non | cœur de l’exercice de chimie |
| C8 exploiter la courbe de dosage | oui | oui | lectures graphiques (E à pH 7, pKa mal lu) |
| C9 rédiger comme le barème | non | non | transversal |

## Avant

Un seul visuel de la banque touchait le chapitre : `schema:chem_acides_bases`. **Non relié** : sa courbe de titrage est dessinée à la main (Bézier) et DESCEND (pH qui baisse quand on verse la base), et il parle de « tampon » (hors cadre, `perimetre.json`). Aucun preset, aucun modèle 3D du chapitre.

## Après

**Versés (38 scènes du cours, `origine: verse`)**, pages de `chimie/acides-bases-tableau/` avec leur `?vue=` : autoprotolyse, ke-mesures, solutions, calcul-ho (C1) ; ph-soude, ammoniac, taux-base, national-2022r-methylamine (C2) ; ka-definition, pka, mesure-pka, ka-ammonium (C3) ; comparer-acides, comparer-bases, axe-pka (C4) ; k-reaction, k-puissance, k-totale (C5) ; relation-ph-pka, domaines, distribution, indicateur, zones-virage (C6) ; montage-dosage, reaction-dosage, equivalence (C7) ; courbe-dosage, tangentes, derivee, ph-equivalence, demi-equivalence, choix-indicateur, dosage-base, conductimetrie, national-2018n-tangentes, national-2025r-distribution (C8) ; fiche, carte (C9). Ids : `scene:phys_ch13_acides_bases/<slug>`. Vérifié : elles se dessinent seules avec `?lecture=auto`.

**Créés — simulations** (`frontend/public/media/simulations/banque/phys_ch13_acides_bases/`, toutes calculées) :
- `sim:phys_ch13_acides_bases/dosage-manipulable` (C7, C8) — poignée V_B : courbe, burette, pH-mètre, quantités en barres (acide restant, A⁻ formé, HO⁻ en excès).
- `sim:…/distribution-couple`, `sim:…/distribution-bbt` (C6, C8) — curseur pH : pourcentages, rapport 10^(pH − pKa), espèce prédominante ; BBT : zone de virage et couleur du tube.
- `sim:…/comparer-acides`, `sim:…/comparer-bases` (C4, C3, C2) — on glisse deux pKa : pH et τ recalculés.
- `sim:…/ke-curseur`, `sim:…/ke-soude` (C1, C2) — échelle en puissances de dix : les barres [H₃O⁺] et [HO⁻] font toujours 14 crans ; soude : [HO⁻] = C.

**Créés — croquis** (`frontend/src/components/session/schemas/cours/phys_ch13_acides_bases.ts`) :
`schema:phys_ch13_ke_deux_echelles` (C1), `schema:phys_ch13_taux_base` (C2), `schema:phys_ch13_predominance` (C6), `schema:phys_ch13_courbe_dosage` (C8, C7 ; courbe calculée, tangentes calculées), `schema:phys_ch13_equivalence` (C7), `schema:phys_ch13_comparer` (C4), `schema:phys_ch13_k_deux_couples` (C5).

## Ce qui manque encore

- C5 : pas de simulation à manipuler (K en glissant deux couples sur l’axe des pKa).
- C8 : pas de simulation σ = f(V) à manipuler, ni de dosage d’une base par un acide à manipuler.
- C3 : pas de croquis « Ka = Ke/Qr,éq pour une base ».
- La burette n’existe pas dans le lexique commun : copie locale dans `ajouts.js` (à verser dans `lexique-chimie.js`).
- `python tools/generate_schema_catalog.py` reste à lancer (coordinateur).
