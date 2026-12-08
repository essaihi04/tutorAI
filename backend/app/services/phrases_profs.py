"""De vraies phrases de nos profs, données au tuteur à chaque tour (07/12/2026, option 1 de l'utilisateur).

Le skill parler-comme-nos-profs a été tiré de 369 vidéos de profs de 2 Bac ; la consigne n'en donnait que des règles
abstraites. Un modèle imite bien mieux des exemples : on lui montre, à chaque tour, quatre phrases modèles de la
matière (`backend/data/phrases_profs.json`, extraites par scripts/extraire_phrases_profs.py et déjà filtrées de ce qui
enfreint nos règles), choisies selon le moment :
- il EXPLIQUE (annonce, définition, lecture de document ou de formule, image, piège, question) ;
- il RÉAGIT à une réponse de l'élève (encouragement, correction, vérification, piège, question suivante).
Les phrases déjà montrées dans la séance passent après les autres : le tuteur ne s'enferme pas dans quatre tournures.
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Iterable, Optional

FICHIER = Path(__file__).resolve().parents[2] / "data" / "phrases_profs.json"

EXPLIQUER = ("annonce", "definition", "lecture", "analogie", "methode", "piege", "question", "bilan", "examen")
REAGIR = ("encouragement", "correction", "verification", "piege", "question", "bilan")
PAR_TOUR = 4


@lru_cache(maxsize=1)
def _toutes() -> dict:
    try:
        return {k: v for k, v in json.loads(FICHIER.read_text(encoding="utf-8")).items() if not k.startswith("_")}
    except (OSError, ValueError):
        return {}


def matiere_de_style(nom: Optional[str]) -> str:
    """« Chimie », « la SVT », « Mathématiques », « pc »… → maths, physique, chimie ou svt ("" si inconnue)."""
    n = str(nom or "").lower()
    if "chim" in n:
        return "chimie"
    if "svt" in n or "vie" in n or "bio" in n:
        return "svt"
    if "math" in n:
        return "maths"
    if "phys" in n or n == "pc":
        return "physique"
    return ""


def choisir(matiere: str, moment: str = "expliquer", deja: Iterable[str] = (), n: int = PAR_TOUR) -> list[dict]:
    """Une phrase par geste, dans l'ordre des gestes du moment ; les phrases déjà montrées en dernier recours."""
    phrases = _toutes().get(matiere) or []
    if not phrases:
        return []
    vues = set(deja)
    gestes = REAGIR if moment == "reagir" else EXPLIQUER
    choisies: list[dict] = []
    for g in gestes:
        candidates = [p for p in phrases if p["geste"] == g and p not in choisies]
        candidates.sort(key=lambda p: p["texte"] in vues)            # les nouvelles d'abord (tri stable)
        if candidates:
            choisies.append(candidates[0])
        if len(choisies) >= n:
            break
    return choisies


def bloc(phrases: list[dict], moment: str = "expliquer") -> str:
    if not phrases:
        return ""
    lignes = ["[COMMENT PARLENT NOS PROFS — vraies phrases de profs de 2 Bac, à imiter pour le TON, l'ordre et les "
              "mots ; pas à recopier : adapte-les à la question de l'élève]"]
    if moment == "reagir":
        lignes.append("L'élève vient de répondre : réagis comme eux (juste → félicite précisément ; faux → « لا، », "
                      "ce qui est juste, « حيت … », la règle), puis une question nouvelle.")
    lignes += [f"  • ({p['geste']}) {p['texte']}" for p in phrases]
    return "\n".join(lignes)
