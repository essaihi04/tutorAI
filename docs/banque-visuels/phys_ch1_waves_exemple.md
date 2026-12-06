# Banque des visuels — Ondes mécaniques progressives (`phys_ch1_waves_exemple`)

Index : `backend/data/banque/phys_ch1_waves_exemple.json` (matière `pc`, 43 items). Vérification :
`python tools/banque/verifier_index.py phys_ch1_waves_exemple` → OK.

## Compétences

| id | compétence | clé | difficile | pourquoi |
|----|-----------|-----|-----------|----------|
| C1 | Onde mécanique progressive (pas de transport de matière) | oui | non | définition en QCM ou vrai/faux presque chaque année |
| C2 | Transversale / longitudinale, dimension | oui | non | question de cours classique (son longitudinal, corde transversale) |
| C3 | Célérité v = d/Δt, facteurs | oui | oui | dans presque tous les exercices ; unités (cm, ms) ; l'idée fausse que v dépend de l'amplitude |
| C4 | Retard τ = SM/v, y_M(t) = y_S(t − τ) | oui | oui | cœur du chapitre ; signe de t − τ, décalage entre deux courbes |
| C5 | L = v·θ | non | oui | confusion entre θ et τ, entre L et SM |
| C6 | Aspect y(x), élongation y(t), sens d'un point | oui | oui | forme renversée entre y(x) et y(t) ; points qui montent ou descendent |
| C7 | Deux micros + oscilloscope | oui | oui | TP souvent au national ; on lit un sommet au lieu du début, ou on se trompe de sensibilité |
| C8 | Écho d = v·τ/2 | oui | oui | l'oubli du facteur 2 est l'erreur la plus fréquente |
| C9 | Rédaction barème, cas type | oui | non | méthode valable pour tous les exercices du national |

## Avant : visuels existants qui collent (reliés, `origine: existant`)

- Croquis : `phys_croquis_propagation_locale` (C1), `phys_croquis_transversale_longitudinale` (C2),
  `phys_croquis_son_milieu` (C1, C2), `phys_croquis_dimensions` (C2), `phys_croquis_retard` (C4),
  `phys_croquis_signaux_retard` (C7), `phys_croquis_deux_capteurs` (C3, C7), `phys_croquis_front_dates` (C3),
  `phys_croquis_bilan_ondes` (C9).
- Presets : `phys_ch1_types_ondes` (C2), `phys_ch1_propagation_onde` (C1, C4).
- Écartés : `phys_croquis_superposition` (superposition/interférences hors programme), `phys_croquis_corde_poulie`
  et le preset `phys_ch1_celerite_corde` (v = √(T/μ), hors programme pour ce chapitre).

## Après

### Versés depuis les diapositives (`scene:phys_ch1_waves_exemple/…`, 21)

Pages de `physics/ondes-tableau/` telles quelles. Les URL des corrections avec `&depart=`/`&arret=` sont indexées sans
ces paramètres (avec `?vue=`), sinon `?lecture=auto` ne lance rien. Toutes ouvertes avec `?lecture=auto` : aucune
erreur JS.
`ballon` (C1), `corde-point` (C1), `types` (C2), `son` (C1, C2), `vitesse` (C3), `celerite-front` (C3), `milieux` (C3),
`aspect` (C6), `retard` (C4), `longueur` (C5), `sens` (C6), `micros` (C7), `sonar` (C8), `national-2022n` (C7),
`national-2024r` (C7), `national-2024n` (C3, C6), `national-2021r` (C3), `national-2020r` (C8), `national-2018n` (C4, C7),
`national-2022r` (C4), `carte` (C9).

### Créés (11)

Pages au tableau (`frontend/public/media/simulations/banque/phys_ch1_waves_exemple/`) :
- `anim:phys_ch1_waves_exemple/sens-photo-suivante` (C6) : la même forme décalée dans le sens de propagation ; chaque
  point va verticalement vers la copie. Variante `anim:…/sens-photo-suivante-gauche` (`?vue=gauche`, onde vers la gauche).
- `anim:phys_ch1_waves_exemple/retard-translation` (C4) : la courbe y_S copiée glisse de τ = SM/v, puis le vrai tracé
  de M se pose dessus ; piège du signe.
- `anim:phys_ch1_waves_exemple/compter-divisions` (C7) : les divisions entre les deux débuts s'allument une à une, puis
  τ = 5 × 0,5 ms et v = 340 m/s ; croix roses sur les sommets.
- `sim:phys_ch1_waves_exemple/echo-espace-temps` (C8) : diagramme espace-temps (aller d, retour d, τ) ; la falaise se
  glisse (17 à 85 m) et τ suit.

Croquis SVG (`frontend/src/components/session/schemas/cours/phys_ch1_waves_exemple.ts`, courbes calculées) :
- `schema:phys_ch1_wx_retard_courbes` (C4), `schema:phys_ch1_wx_aspect_elongation` (C6),
  `schema:phys_ch1_wx_theta_tau_longueur` (C5, C4), `schema:phys_ch1_wx_oscillo_lecture` (C7),
  `schema:phys_ch1_wx_echo_aller_retour` (C8), `schema:phys_ch1_wx_celerite_methode` (C3).

Méthodes par compétence clé ou difficile : au moins 2 partout (C3 : croquis, animation, simulation, scène ; C4 : croquis,
animation, simulation, scène ; C5 : animation, croquis ; C6 : croquis, animation, scène ; C7 : croquis, animation,
simulation, scène ; C8 : croquis, simulation, scène).

## Ce qui manque encore

- C2 (dimension de propagation) : pas de visuel créé (l'existant suffit à 2 méthodes, mais un croquis eau/son en 3D
  serait utile).
- C5 : pas de simulation où l'élève règle θ et voit L changer.
- C9 : rien de neuf (la carte, les nationaux et le croquis bilan restent des « scènes » ; une fiche « cas types » manque).
- Le haut-parleur et la falaise peinte sont dessinés dans `ajouts.js` (local) : le haut-parleur, déjà copié dans
  `national.html`, devrait entrer dans `shared/lexique/lexique-physique.js`.
- Lancer `python tools/generate_schema_catalog.py` pour que les 6 croquis entrent dans le catalogue.
