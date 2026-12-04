"""Assemble docs/banque-visuels-rapport.md à partir des index (backend/data/banque/) et des fiches par cours
(docs/banque-visuels/<deck_id>.md).    python tools/banque/rapport.py"""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
INDEX = RACINE / "backend" / "data" / "banque"
FICHES = RACINE / "docs" / "banque-visuels"
SORTIE = RACINE / "docs" / "banque-visuels-rapport.md"


def main() -> None:
    lignes, total = [], Counter()
    fiches = []
    for f in sorted(INDEX.glob("*.json"), key=lambda p: (p.stem.split("_")[0], int(''.join(c for c in p.stem.split("_")[1] if c.isdigit()) or 0))):
        d = json.loads(f.read_text(encoding="utf-8"))
        items = d.get("items") or []
        o = Counter(it.get("origine", "?") for it in items)
        comps = d.get("competences") or []
        cles = [c["id"] for c in comps if c.get("cle")]
        diff = [c["id"] for c in comps if c.get("difficile")]
        par_comp: dict[str, set] = {}
        for it in items:
            for c in it.get("competences") or []:
                par_comp.setdefault(c, set()).add(it.get("methode"))
        couvertes = sum(1 for c in comps if len(par_comp.get(c["id"], ())) >= 2)
        lignes.append(f"| {d['deck_id']} | {', '.join(cles)} | {', '.join(diff)} | {o['existant']} | "
                      f"{o['verse']} | {o['cree']} | {len(items)} | {couvertes}/{len(comps)} |")
        total.update(o)
        total["items"] += len(items)
        fiche = FICHES / f"{d['deck_id']}.md"
        if fiche.exists():
            texte = fiche.read_text(encoding="utf-8").strip()
            # les titres de la fiche descendent d'un niveau sous celui du cours
            texte = "\n".join(("#" + l if l.startswith("#") else l) for l in texte.splitlines())
            fiches.append(texte)
    SORTIE.write_text("\n".join([
        "# Banque des visuels du tuteur — rapport (04/12/2026)",
        "",
        "Chaque cours a son index `backend/data/banque/<deck_id>.json` : chaque visuel y est relié aux compétences "
        "du cours et à sa méthode (croquis, animation, simulation, scène). En mode libre, `banque.candidats` fait "
        "passer devant les visuels de la compétence du tour, en propose au moins deux méthodes, met en tête la "
        "méthode qui marche avec l'élève dans la matière (essais récents plus lourds) et recule celle qui a déjà "
        "échoué sur cette compétence.",
        "",
        "« Avant » = visuels qui existaient déjà dans la banque et collent à une compétence (reliés) ; « versés » = "
        "scènes des diapositives du cours ajoutées à la banque ; « créés » = nouveaux croquis, animations et "
        "simulations. Dernière colonne : compétences qui ont au moins deux méthodes.",
        "",
        "| Cours | Clés | Difficiles | Avant (reliés) | Versés | Créés | Total | ≥ 2 méthodes |",
        "|---|---|---|---|---|---|---|---|",
        *lignes,
        f"| **Total** | | | {total['existant']} | {total['verse']} | {total['cree']} | {total['items']} | |",
        "",
        *[x + "\n" for x in fiches],
    ]) + "\n", encoding="utf-8")
    print(f"{SORTIE} : {total['items']} visuels indexés ({total['existant']} reliés, {total['verse']} versés, {total['cree']} créés)")


if __name__ == "__main__":
    main()
