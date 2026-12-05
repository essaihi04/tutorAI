# Banque des visuels — math_ch4_primitives (Fonctions primitives)

Index : `backend/data/banque/math_ch4_primitives.json` (`python tools/banque/verifier_index.py math_ch4_primitives` → OK).
Captures de contrôle : `/tmp/apercu-math_ch4_primitives/`.

## Compétences

| id | compétence | clé | difficile | pourquoi |
|---|---|---|---|---|
| K1 | Vérifier qu'une fonction est une primitive sur un intervalle | oui | | 11 sujets nationaux sur 20 ; erreurs : primitiver f au lieu de dériver F, oublier l'intervalle |
| K2 | Justifier l'existence de primitives | | | une ligne de rédaction ; piège ℝ* déjà couvert par le cours |
| K3 | Toutes les primitives F + k, primitive qui vérifie F(x₀) = y₀ | oui | oui | condition presque chaque année ; oubli de « + k » |
| K4 | Tableau des primitives usuelles, linéarité | oui | | base de tout ; erreurs −1/x, −cos x, 2√x, 1/a |
| K5 | Forme u′uⁿ / u′uʳ en faisant apparaître u′ | oui | oui | forme la plus fréquente ; faire apparaître u′ sans « prêter » x |
| K6 | Formes u′/u², u′/√u, u′cos u, u′sin u | oui | oui | confusion −1/u et 2√u, oubli du moins de −cos u |
| K7 | Reconnaître (uv)′, (u/v)′, transformer l'écriture | | oui | primitive d'un produit faite facteur par facteur |
| K8 | Signe de f ↔ variations de F, f pente de F | | oui | confusion courbe de f / courbe de F, zéro double |

## Avant : ce que la banque avait déjà

Rien de propre au chapitre (aucun preset ni modèle 3D de maths). Reliés : `schema:math_derivation` (tableau des
dérivées, à lire à l'envers ; K1, K4) et `schema:math_integrales` (K4 ; déborde sur ln, exp et l'intégrale).

## Après

**Versés depuis le cours (32 scènes, `scene:math_ch4_primitives/…`)**, URL du cours avec `?vue=` ; le `&arret=…` des
diapositives à question a été retiré pour que la scène se dessine en entier dans la banque. Tous vérifiés avec
`?lecture=auto` (aucune erreur JS) : verifier-trois-lignes, verifier-produit, marche-arriere, national-h-primitive (K1) ;
continuite-existence, toujours-intervalle, bilan-existence-forme (K2) ; famille-translation, primitive-par-un-point
(simulations), toutes-f-plus-k, condition-f0 (K3) ; tableau-envers, puissance-monter, inverse-moins, racines-puissance,
cercle-cos-sin, cos-ax-plus-b, organigramme-methode (K4) ; bulle-u-prime, bulle-il-manque-un-nombre, ax-plus-b-puissance,
racine-u-puissance-r (K5) ; u-prime-sur-u-carre, u-prime-sur-racine-u, trois-denominateurs, u-prime-cos-u (K6) ;
produit-facteur-par-facteur, transformer-ecriture, reconnaitre-produit, reconnaitre-quotient (K7) ; pente-f-de-F
(simulation), tableau-variations-F (K8).

**Créés (14)**

Croquis (`frontend/src/components/session/schemas/cours/math_ch4_primitives.ts`, courbes calculées) :
- `schema:math_ch4_croquis_verifier_primitive` (K1)
- `schema:math_ch4_croquis_famille_translation` (K3)
- `schema:math_ch4_croquis_tableau_primitives` (K4)
- `schema:math_ch4_croquis_faire_apparaitre_u_prime` (K5)
- `schema:math_ch4_croquis_formes_composees` (K5, K6)
- `schema:math_ch4_croquis_produit_reconnaitre` (K7)
- `schema:math_ch4_croquis_signe_variations` (K8, avec le piège du zéro double)

Pages au tableau (`frontend/public/media/simulations/banque/math_ch4_primitives/`) :
- `anim:math_ch4_primitives/verifier-deriver`, `anim:…/verifier-piege` (verifier.html ; K1, K3)
- `anim:…/faire-apparaitre-u-prime`, `anim:…/pourquoi-moins-et-deux` (formes.html ; K5, K6)
- `anim:…/reconnaitre-produit`, `anim:…/reconnaitre-quotient` (reconnaitre.html ; K7)
- `sim:…/construire-F-par-les-pentes` (pentes.html ; K8, K3 : F construite trait par trait avec la pente f(x),
  poignée A(0 ; k) qui translate la courbe)
- `outils.js` : aides locales de mise en page (rangée de morceaux, allumage, fractions avec exposants).

Chaque compétence clé ou difficile a au moins deux méthodes (croquis + animation, souvent + simulation).

## Ce qui manque encore

- K2 n'a que des scènes du cours (pas de croquis propre) : un croquis « ℝ* n'est pas un intervalle » serait utile.
- K4 : pas de simulation manipulable (par ex. choisir n et voir xⁿ⁺¹/(n + 1) se vérifier).
- Pas de visuel des formes u′/uⁿ (règle générale, diapositive pr_c6_b sans visuel dans le cours).

## Problème signalé (fichier partagé)

`maths/commun/exposants.js` : une chaîne qui contient à la fois un exposant (²) et une fraction `⟦num|dén⟧` sort la
fraction en clair (« ⟦1|x²⟧ »), car le module prend toute la chaîne dès qu'il voit un exposant. Contourné localement
(`outils.js`, `BanquePrim.ecrire`) ; à corriger dans le fichier partagé. Aucun élément du lexique ne manquait.
