# La banque des visuels, indexée par compétence (04/12/2026)

Un fichier par cours : `backend/data/banque/<deck_id>.json`. `app/services/banque.py` les lit au démarrage
(`banque_fixe()` → `_appliquer_index`) : chaque visuel y est relié aux compétences du cours et à sa MÉTHODE,
et `banque.candidats(..., competence=comp)` fait passer devant les visuels de la compétence du tour (celle
que `fiche_libre.trouver` a reconnue), en gardant au moins deux méthodes différentes.

```json
{
  "deck_id": "math_ch1_limites_continuite",
  "matiere": "maths",                       // maths | pc | svt
  "titre": "Limites et continuité",
  "competences": [
    {"id": "K3", "label": "…", "cle": true, "difficile": true, "pourquoi": "tombe chaque année au national…"}
  ],
  "items": [
    // 1. un visuel DÉJÀ dans la banque (schema:, preset:, modele3d:) : on le relie seulement
    {"id": "schema:math_croquis_asymptotes", "competences": ["K3"], "methode": "croquis",
     "approche": "les trois asymptotes côte à côte, légendées", "origine": "existant"},
    // 2. un visuel défini ici (scène versée depuis une diapositive, ou animation / simulation créée)
    {"id": "anim:math_ch1/asymptote-verticale", "type": "scene", "titre": "Asymptote verticale : la branche part vers +∞",
     "competences": ["K3"], "methode": "animation", "approche": "la courbe se trace pas à pas en approchant x = 1",
     "notions": ["asymptote verticale", "limite infinie en un point"],
     "ouvrir": {"url": "/media/simulations/banque/math_ch1_limites_continuite/asymptote-verticale.html",
                "caption": "…"},
     "origine": "cree"}
  ]
}
```

- `id` : préfixe `schema:` (croquis SVG, `frontend/src/components/session/schemas/…`), `preset:`, `modele3d:`,
  `scene:<deck>/<slug>` (scène versée depuis une diapositive du cours, URL du cours telle quelle, `?vue=` compris),
  `anim:<deck>/<slug>` (animation pas à pas créée), `sim:<deck>/<slug>` (simulation à manipuler créée).
- `type` (ce que l'élève voit, seulement pour un visuel défini ici) : `scene` (page au tableau qui se dessine seule,
  ouverte avec `?lecture=auto`), `simulation` (page à manipuler).
- `methode` : `croquis` (figure légendée fixe), `animation` (pas à pas), `simulation` (à manipuler), `scene`
  (expérience, document du bac), `modele3d`, `image`. C'est ce que le suivi de l'élève compte pour savoir ce qui
  marche avec lui.
- `approche` : une phrase, ce que CE visuel fait autrement que les autres de la compétence.
- `origine` : `existant` (déjà dans la banque), `verse` (pris des diapositives du cours), `cree` (fait pour la banque).
- Les fichiers créés : croquis dans `frontend/src/components/session/schemas/cours/<deck_id>.ts` (un `export const`
  par schéma, déjà enregistré dans `index.ts` ; puis `python tools/generate_schema_catalog.py`), pages dans
  `frontend/public/media/simulations/banque/<deck_id>/`.
- Vérifier : `python tools/banque/verifier_index.py <deck_id>` ; voir : `node tools/banque/apercu.mjs …`.
