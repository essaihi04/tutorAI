"""Données de la page de vérification de la banque (05/12/2026).

    python tools/verifier_banque.py

écrit `frontend/public/media/simulations/banque/verifier-data.json`, lu par `banque/verifier.html` : matière → cours →
compétence (drapeaux clé/difficile) → visuels (approche, famille, id, titre, url d'aperçu). Le navigateur ne peut pas
lire `backend/data/banque/index/` (hors du dossier servi) : c'est pourquoi les données sont générées. À relancer après
toute modification d'un index ou d'un cours.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import inventaire_banque as inv  # noqa: E402

banque = inv.banque
SORTIE = inv.RACINE / "frontend/public/media/simulations/banque/verifier-data.json"
NOMS_MATIERES = {"maths": "Mathématiques", "pc": "Physique-chimie", "svt": "SVT"}


def visuel(it: dict) -> dict:
    o = it.get("ouvrir") or {}
    url = o.get("url") or ""
    apercu = "image" if o.get("media_type") == "image" else ("page" if url else "aucun")
    if apercu == "aucun" and it["id"].startswith(("schema:", "preset:", "modele3d:")):
        apercu = "app"          # dessiné par l'application React : page /apercu-banque?id=…
    return {"id": it["id"], "titre": it["titre"], "type": it["type"], "methode": it["methode"],
            "famille": banque.FAMILLE.get(it["methode"], it["methode"]), "url": url, "apercu": apercu}


def main() -> None:
    items = list(banque.banque_fixe())
    matieres: dict[str, dict] = {}
    n_comp = n_prio = n_prio_ok = n_moins2 = 0
    ids_ranges: set[str] = set()
    for d in inv.cours():
        deck_id = d.get("stable_id") or d.get("id")
        m = banque.matiere_de(deck_id)
        comps = []
        for l in inv.lignes_du_cours(d, items):
            n_comp += 1
            prio = l["cle"] or l["difficile"]
            n_prio += prio
            n_prio_ok += prio and len(l["familles"]) >= 2
            n_moins2 += len(l["familles"]) < 2
            ids_ranges |= {it["id"] for it in l["items"]}
            comps.append({"id": l["id"], "label": l["label"], "cle": l["cle"], "difficile": l["difficile"],
                          "pourquoi": l["pourquoi"], "familles": l["familles"], "methodes": l["methodes"],
                          "visuels": [visuel(it) for it in l["items"]]})
        matieres.setdefault(m, {"matiere": m, "nom": NOMS_MATIERES.get(m, m), "cours": []})["cours"].append(
            {"deck_id": deck_id, "titre": d.get("title", deck_id), "competences": comps})
    ecartes = json.loads(banque.ECARTES.read_text(encoding="utf-8")).get("ecartes", []) if banque.ECARTES.exists() else []
    data = {
        "genere": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "methodes": banque.METHODES, "familles": banque.FAMILLE,
        "totaux": {"visuels_banque": len(items), "visuels_ranges": len(ids_ranges),
                   "visuels_crees": sum(1 for it in items if it["id"].startswith("visuel:")),
                   "competences": n_comp, "cles_ou_difficiles": n_prio, "cles_ou_difficiles_ok": n_prio_ok,
                   "competences_moins_de_2_familles": n_moins2, "ecartes": len(ecartes)},
        "matieres": [matieres[k] for k in ("maths", "pc", "svt") if k in matieres],
        "ecartes": ecartes,
    }
    SORTIE.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"écrit : {SORTIE.relative_to(inv.RACINE)} — {data['totaux']}")


if __name__ == "__main__":
    main()
