"""La notion demandée telle quelle → la diapositive qui la DÉFINIT (16/12/2026).

118 questions d'élève rejouées dans toutes les matières : une trentaine n'ouvraient pas leur page. « شنو هي l'ADN ؟ »
ouvrait la courbe de la quantité d'ADN, « l'indice de réfraction » une suite numérique, « une asymptote » rien.
La recherche par mots reste la règle. Cette table ne sert que si la phrase, une fois ôtés « شنو هي », « شرح ليا », les
articles…, n'est QUE la notion : « شنو هي l'ADN » oui, « la quantité d'ADN pendant la phase S » non.
La table s'enrichit dans data/lexique_ia.json, sans toucher au code.
"""
from __future__ import annotations

import re
import unicodedata
from typing import Optional

_DEMANDE = re.compile(
    r"(?<![^\s])(?:شنو|اشنو|أشنو|شنهي|شنهو|واش|هي|هو|هوما|هاد|هادي|شرح|شرحي|شرحها|لي|ليا|ليك|ليه|فهمني|عاود|بغيت|نفهم|نقرا|نعرف|"
    r"ما|مافهمتش|فهمتش|مفهمتش|كيفاش|نلقا|نحسب|نبين|ندرس|نديرو|نحسبو|كنحسب|كنحسبو|كنلقاو|نلقاو|كنبينو|نبينو|كنديرو|كنعرفو|نعرفو|كنستعملو|علاش|ديال|د|ف|فـ|في|فيها|على|عن|من|بلي|الدرس|درس|تعريف|"
    r"c'?est|quoi|qu'?est|ce|que|quel|quelle|est|sont|explique|expliquez|moi|definir|definis|definition|comprends?|compris|"
    r"je|j'?ai|pas|n'?ai|comment|calculer|trouver|montrer|le|la|les|un|une|du|des|de|d|l|svp|stp|aide|aider|s'?il|te|plait|cours|notion|"
    r"role)(?![^\s])")


def _noyau(texte: str) -> str:
    """La phrase sans la demande (« شنو هي », « explique-moi ») ni les articles : « l'ADN » → « adn »."""
    t = unicodedata.normalize("NFD", (texte or "").lower())
    t = "".join(c for c in t if not ("\u0300" <= c <= "\u036f" or "\u064b" <= c <= "\u0652"))
    t = re.sub(r"[ـ؟?!.،,;:«»\"]", " ", t).replace("’", "'")
    t = re.sub(r"\b(?:l|d|qu|c|j|n|s)'\s*(?=\w)", " ", t)
    t = re.sub(r"(?<=[a-z])-(?=moi\b)", " ", t)
    avant = None
    while avant != t:
        avant, t = t, _DEMANDE.sub(" ", t)
    return re.sub(r"\s+", " ", t).strip(" -'")


def diapo_directe(demande: str) -> Optional[tuple[str, str]]:
    """(cours, diapositive) qui définit la notion demandée, ou None : la recherche par mots décide."""
    if not demande or len(demande) > 90:
        return None
    noyau = _noyau(demande)
    if not noyau:
        return None
    from app.services import lexique_ia
    for e in lexique_ia.lire()["notions"]:
        if e["_motif"].fullmatch(noyau) or noyau in e["_aussi"]:
            return e["cours"], e["page"]
    return None
