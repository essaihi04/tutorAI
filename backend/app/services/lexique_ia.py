"""Le lexique de l'IA (16/12/2026, l'utilisateur : « un lexique qui va être enrichi pas à pas »).

Un seul fichier, data/lexique_ia.json :
- notions : la notion demandée telle quelle → la page du cours qui la définit (services/notions_directes.py) ;
- examens : une tournure de l'élève → ce qu'elle veut dire (« السنة الفارطة » → le dernier national) ;
- mots    : ce que le modèle écrit de travers → ce qu'il faut dire (au fil de la réponse).
Ce que la séance ne comprend pas s'écrit dans data/lexique_a_verifier.jsonl (la phrase seule, jamais l'élève) : on y
choisit les prochains ajouts (scripts/lexique_ia.py).
"""
from __future__ import annotations

import json
import re
from datetime import date
from functools import lru_cache
from pathlib import Path

DOSSIER = Path(__file__).resolve().parent.parent.parent / "data"
FICHIER = DOSSIER / "lexique_ia.json"
A_VERIFIER = DOSSIER / "lexique_a_verifier.jsonl"


@lru_cache(maxsize=1)
def lire() -> dict:
    from app.services.notions_directes import _noyau
    d = json.loads(FICHIER.read_text(encoding="utf-8"))
    for e in d["notions"]:
        e["_motif"] = re.compile(e["motif"] or r"(?!)")
        e["_aussi"] = {_noyau(x) for x in e.get("aussi") or []}
    for e in d["examens"] + d["mots"]:
        e["_motif"] = re.compile(e["motif"], re.IGNORECASE)
    return d


def dernier_national(jour: date | None = None) -> int:
    j = jour or date.today()
    return j.year if j.month > 7 else j.year - 1


def traduire_examen(texte: str) -> str:
    """La demande de l'élève, suivie de ce que ses tournures veulent dire (« … السنة الفارطة national 2026 »)."""
    t = texte or ""
    plus = [e["veut_dire"].format(dernier=dernier_national()) for e in lire()["examens"] if e["_motif"].search(t)]
    return " ".join([t, *plus]) if plus else t


def retoucher(texte: str) -> str:
    """Les fautes connues du modèle, corrigées ; les voyelles arabes ôtées (elles abîment la prononciation)."""
    texte = re.sub(r"[\u064b-\u0652\u0670]", "", texte).replace("\u0671", "ا")
    for e in lire()["mots"]:
        # une préposition collée (« فالدرجة ») reste : « ف la droite »
        texte = e["_motif"].sub(lambda m, x=e["il_faut"]: (f"{m.group(1)} " if m.re.groups and m.group(1) else "") + x, texte)
    return texte


def noter(raison: str, phrase: str) -> None:
    """Une demande non comprise : elle attend d'être ajoutée au lexique."""
    phrase = re.sub(r"\s+", " ", phrase or "").strip()[:160]
    if len(phrase) < 3:
        return
    try:
        if A_VERIFIER.exists() and A_VERIFIER.stat().st_size > 2_000_000:
            return
        with A_VERIFIER.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"jour": date.today().isoformat(), "raison": raison, "phrase": phrase}, ensure_ascii=False) + "\n")
    except OSError:
        pass
