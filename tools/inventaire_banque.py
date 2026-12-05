"""Inventaire de la banque par compétence (05/12/2026).

Pour chaque cours (`backend/data/courses/en_attente/*.json`) et chaque compétence : ce que la banque propose déjà
(identifiant, approche, titre), les approches distinctes, et les drapeaux « clé » / « difficile » posés dans
`backend/data/banque/index/<deck_id>.json`. Sert à écrire le rapport de manques (docs/banque-manques.md) et à
vérifier qu'une compétence clé ou difficile a au moins deux approches.

    python tools/inventaire_banque.py                  # résumé de tous les cours
    python tools/inventaire_banque.py math_ch1         # détail des cours dont l'id contient « math_ch1 »
    python tools/inventaire_banque.py --manques        # seulement les compétences clé/difficile à moins de 2 approches
    python tools/inventaire_banque.py --markdown docs/banque-manques.md   # réécrit le rapport
"""
from __future__ import annotations

import json
import os
import sys
from collections import Counter
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RACINE / "backend"))
os.environ.setdefault("SUPABASE_URL", "http://localhost:1")

from app.services import banque  # noqa: E402

#: une scène et une animation du cours sont deux façons de « dérouler » ; un croquis et un schéma, deux façons de
#: « fixer ». Pour compter les approches DIFFÉRENTES, on regroupe ainsi.
FAMILLE = banque.FAMILLE  # noqa: E305


def cours() -> list[dict]:
    out = []
    for f in sorted((RACINE / "backend/data/courses/en_attente").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        out.append(d)
    return out


def index_du(deck_id: str) -> dict:
    p = banque.INDEX / f"{deck_id}.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def lignes_du_cours(d: dict, items: list[dict]) -> list[dict]:
    deck_id = d.get("stable_id") or d.get("id")
    idx = index_du(deck_id).get("competences") or {}
    out = []
    for c in d.get("competences") or []:
        cle = f"{deck_id}/{c['id']}"
        its = banque.de_la_competence(items, cle)
        meth = Counter(it["methode"] for it in its)
        familles = {FAMILLE.get(m, m) for m in meth}
        drapeaux = idx.get(c["id"]) or {}
        out.append({"deck_id": deck_id, "id": c["id"], "label": c.get("label", ""), "items": its,
                    "methodes": dict(meth), "familles": sorted(familles),
                    "cle": bool(drapeaux.get("cle")), "difficile": bool(drapeaux.get("difficile")),
                    "pourquoi": drapeaux.get("pourquoi", "")})
    return out


def main() -> None:
    args = sys.argv[1:]
    items = list(banque.banque_fixe())
    filtre = next((a for a in args if not a.startswith("--") and not a.endswith(".md")), "")
    md = next((a for a in args if a.endswith(".md")), "")
    manques = "--manques" in args
    rapport = ["# Banque du mode libre — inventaire et manques, par compétence", "",
               "Fichier généré par `python tools/inventaire_banque.py --markdown docs/banque-manques.md`.", "",
               "Approches : croquis légendé, schéma bilan, animation pas à pas, simulation à manipuler, scène du cours "
               "à la craie, modèle 3D, image réelle. « Familles » regroupe les approches proches (dérouler : scène, "
               "animation ; fixer : croquis, schéma ; manipuler : simulation, 3D ; réel : image). Une compétence clé "
               "ou difficile doit avoir au moins deux familles.", ""]
    total = ok = 0
    for d in cours():
        deck_id = d.get("stable_id") or d.get("id")
        if filtre and filtre not in deck_id:
            continue
        lignes = lignes_du_cours(d, items)
        rapport += [f"## {d.get('title', deck_id)} (`{deck_id}`)", "",
                    "| Compétence | Clé | Difficile | Visuels | Approches | Familles | État |",
                    "|---|---|---|---|---|---|---|"]
        for l in lignes:
            prioritaire = l["cle"] or l["difficile"]
            suffisant = len(l["familles"]) >= 2
            if prioritaire:
                total += 1
                ok += suffisant
            etat = "manque" if prioritaire and not suffisant else ("ok" if suffisant else "—")
            rapport.append(f"| {l['id']} — {l['label'][:90]} | {'oui' if l['cle'] else ''} | "
                           f"{'oui' if l['difficile'] else ''} | {len(l['items'])} | "
                           + ", ".join(f"{m} {n}" for m, n in sorted(l["methodes"].items()))
                           + f" | {', '.join(l['familles'])} | {etat} |")
            if manques and not (prioritaire and not suffisant):
                continue
            if not md:
                print(f"{l['deck_id']}/{l['id']} [{'CLÉ ' if l['cle'] else ''}{'DIFF ' if l['difficile'] else ''}] "
                      f"{l['label'][:80]} — {len(l['items'])} visuels {l['methodes']} familles={l['familles']}")
                if filtre:
                    for it in l["items"][:40]:
                        print(f"    {it['id']} | {it['methode']} | {it['titre'][:90]}")
        rapport.append("")
    rapport.insert(6, f"**Compétences clés ou difficiles couvertes par au moins deux familles : {ok}/{total}.**\n")
    if md:
        Path(md).write_text("\n".join(rapport) + "\n", encoding="utf-8")
        print(f"rapport écrit : {md} ({ok}/{total})")
    else:
        print(f"\nclés/difficiles avec ≥ 2 familles : {ok}/{total}")


if __name__ == "__main__":
    main()
