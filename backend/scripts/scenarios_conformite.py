"""Séances de conformité (09/12/2026) : ce que le tuteur DIT, ce que la diapositive AFFICHE, ce que le doigt MONTRE.

Dans chaque cours, deux notions (au tiers et aux deux tiers des diapositives qui ont une scène) : l'élève demande la
notion puis appuie trois fois sur « Suite ». Le relevé se lit avec `analyser_conformite.py`.

    python scripts/scenarios_conformite.py sortie.json <k> <i> [préfixe de cours …]     # lot i sur k
"""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import profils_simules  # noqa: E402
import simuler_seance_libre as s  # noqa: E402
from app.services import enchainement_cours as ec  # noqa: E402


def scenarios() -> dict:
    tous = {}
    for deck in profils_simules.tous_les_decks():
        avec = [d for d in ec.diapos_du_cours(deck) if d["figure"] and d["gestes"] and ec.competence_de(d)]
        vus = set()
        for part in (1, 2):
            if not avec:
                break
            d = avec[min(len(avec) - 1, len(avec) * part // 3)]
            label = (ec.competence_de(d) or {}).get("label") or d["titre"]
            if label in vus:
                continue
            vus.add(label)
            tous[f"conf_{deck}_{part}"] = ("nouveau", None, [f"شرح ليا {label}", "@suite", "@suite", "@suite"])
    return tous


async def main(sortie: str, k: int, i: int, prefixes: list[str]) -> None:
    tous = scenarios()
    noms = [n for n in sorted(tous) if not prefixes or any(n.startswith("conf_" + p) for p in prefixes)]
    noms = [n for j, n in enumerate(noms) if j % k == i]
    s.SCENARIOS.clear()
    s.PARCOURS.clear()
    s.PARCOURS.update({n: (tous[n][0], tous[n][2]) for n in noms})
    print(f"{len(noms)} séances, {sum(len(tous[n][2]) for n in noms)} tours", flush=True)
    await s.main(sortie, [])


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]))
