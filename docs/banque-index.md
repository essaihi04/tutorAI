# Index de la banque par compétence (05/12/2026)

Le tuteur du mode libre montre TOUJOURS une figure de notre banque (`backend/app/services/banque.py`), jamais un
dessin improvisé. Pour cela chaque élément de la banque est rangé sous les compétences qu'il sert, avec l'approche
qu'il propose ; quand la compétence du tour est connue, la banque propose d'abord ses éléments, une approche de chaque
sorte, celle qui marche avec l'élève en tête.

## D'où vient l'index

- **Scènes et images des cours** : rangées automatiquement sous les `competence_ids` de leurs diapositives
  (`backend/data/courses/en_attente/*.json`, puis les autres cours). Identifiant : `scene:<sha1(url)[:10]>`,
  `image:<sha1(url)[:10]>`.
- **Tout le reste** : un fichier par cours, `backend/data/banque/index/<deck_id>.json`.

## Format d'un fichier d'index

```json
{
  "deck_id": "math_ch1_limites_continuite",
  "titre": "Limites et continuité",
  "competences": {
    "K1": {"cle": true, "difficile": true, "pourquoi": "tombe chaque année au national ; formes indéterminées"}
  },
  "existants": [
    {"id": "schema:math_croquis_asymptotes", "competences": ["K1"], "methode": "croquis"},
    {"id": "scene:4cf6019ae7", "competences": ["K5"], "methode": "manipulable"},
    {"url": "/media/simulations/maths/limites-continuite-tableau/approche.html?vue=x", "competences": ["K1"]}
  ],
  "nouveaux": [
    {
      "id": "visuel:maths_asymptote_verticale_zoom",
      "titre": "Asymptote verticale : la branche monte sans fin le long de x = 2",
      "url": "/media/simulations/banque/maths/asymptote-verticale.html",
      "methode": "animation",
      "competences": ["K1"],
      "notions": ["asymptote verticale", "limite infinie", "x = a", "branche infinie"]
    }
  ]
}
```

- `competences` : drapeaux posés à la main — `cle` (essentielle au bac national), `difficile` (où les élèves butent).
- `existants` : rattache un élément déjà dans la banque (`schema:`, `preset:`, `modele3d:`, `scene:`…) à des
  compétences et/ou corrige son approche (une scène où l'élève déplace lui-même un curseur est `manipulable`).
  On peut donner l'`url` d'une scène au lieu de son `id`.
- `nouveaux` : les visuels créés pour la banque. Ce sont des pages HTML du kit tableau
  (`frontend/public/media/simulations/banque/<groupe>/…`), ouvertes comme une scène de cours (`?lecture=auto`).

## Les approches (`methode`)

| methode | ce que l'élève voit | famille |
|---|---|---|
| `croquis` | une figure fixe légendée, à lire | fixer |
| `schema` | un schéma bilan | fixer |
| `animation` | une animation qui se déroule pas à pas | dérouler |
| `scene` | une scène du cours dessinée à la craie | dérouler |
| `manipulable` | une simulation que l'élève manipule (curseur, glisser) | manipuler |
| `modele3d` | un modèle 3D | manipuler |
| `image` | une photo ou image réelle | réel |

Une compétence clé ou difficile doit avoir au moins **deux familles** (par exemple une scène du cours + un croquis
légendé, ou une animation + une simulation à manipuler). `python tools/inventaire_banque.py --manques` liste celles
qui n'y sont pas ; `--markdown docs/banque-manques.md` réécrit le rapport.
