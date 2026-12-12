"""La craie du mode libre : des mots-clés, pas des paragraphes (05/12/2026).

Le prof l'a vu sur « Respiration cellulaire » : la colonne de craie recopiait des phrases entières (« Glycolyse :
Dans le cytoplasme, le glucose (C6) est coupé en 2 acides pyruviques (C3). Bilan : 2 ATP… »). Au tableau on
n'écrit que l'essentiel — mots-clés, bilans, formules, flèches courtes : « Glycolyse → cytoplasme : glucose →
2 pyruvates, 2 ATP ». L'explication, elle, va dans la voix.

Le prompt le demande (CONSIGNE_CRAIE, reprise par LIBRE_MODE_PROMPT) ; ce module est le garde-fou quand le modèle
déborde quand même : une ligne trop longue est découpée en phrases, une phrase trop longue est ramenée à son
intitulé et à sa première proposition, et le tableau garde au plus MAX_LIGNES lignes écrites.
"""
from __future__ import annotations

import re

#: Au plus 10 mots par ligne écrite (les formules entre $…$ comptent pour un mot, les flèches pour rien).
MAX_MOTS = 10
#: Au plus 6 lignes écrites par tableau, titre compris : au-delà, la colonne défile ou écrase la figure.
MAX_LIGNES = 6
#: Une ligne que la séance a déjà vérifiée entière (tableau propre du tuteur) peut aller jusque-là sans être coupée.
MOTS_D_UNE_LIGNE_ENTIERE = 14

#: La consigne du prompt, avec les mêmes nombres que le garde-fou.
CONSIGNE_CRAIE = (
    f"CRAIE = MOTS-CLÉS : au plus {MAX_LIGNES} lignes écrites (titre compris), au plus {MAX_MOTS} mots par ligne "
    "(8 c'est mieux). Seulement l'essentiel : mots-clés, bilans, formules, flèches courtes, par ex. "
    "« Glycolyse → cytoplasme : glucose → 2 pyruvates, 2 ATP ». JAMAIS de phrase complète ni de paragraphe "
    "au tableau : l'explication se DIT, elle ne s'écrit pas."
)

#: Les lignes de craie qu'on raccourcit ; les formules, tableaux, QCM et figures passent tels quels.
TYPES_DE_CRAIE = {"title", "subtitle", "text", "step", "note", "tip", "warning", "box"}
_SANS_COMPTE = {"title", "subtitle", "text", "step", "note", "tip", "warning", "box", "math", "illustration"}

_FORMULE = re.compile(r"\$[^$]*\$|\\\(.*?\\\)")
_PHRASES = re.compile(r"(?<=[.!?;])\s+|\s+[—–]\s+")
_SYMBOLE_SEUL = re.compile(r"^[\W_]+$", re.UNICODE)


def compter_mots(texte: str) -> int:
    """Les mots qu'on lit : une formule compte pour un, une flèche ou un signe seul ne compte pas."""
    if not isinstance(texte, str):
        return 0
    sans_formules = _FORMULE.sub(" F ", texte)
    return sum(1 for jeton in sans_formules.split() if not _SYMBOLE_SEUL.match(jeton))


def _premiers_mots(texte: str, n: int) -> str:
    """Les n premiers mots lus (les symboles qui les séparent restent), suivis de « … » si on a coupé."""
    jetons, gardes, compte = texte.split(), [], 0
    for jeton in jetons:
        if not _SYMBOLE_SEUL.match(jeton):
            if compte == n:
                return " ".join(gardes).rstrip(" ,;:") + " …"
            compte += 1
        gardes.append(jeton)
    return " ".join(gardes)


def _resserrer_phrase(phrase: str, max_mots: int) -> str:
    """Une phrase trop longue → son intitulé et sa première proposition (« Glycolyse : Dans le cytoplasme »)."""
    intitule, deux_points, reste = phrase.partition(":")
    if deux_points and 0 < compter_mots(intitule) <= 4:
        premiere = reste.split(",")[0].strip()
        court = f"{intitule.strip()} : {premiere}" if premiere else intitule.strip()
        return court if compter_mots(court) <= max_mots else intitule.strip()
    premiere = phrase.split(",")[0].strip()
    if 2 <= compter_mots(premiere) <= max_mots:
        return premiere
    return _premiers_mots(phrase, max_mots)


def raccourcir_contenu(contenu: str, max_mots: int = MAX_MOTS) -> list[str]:
    """Le contenu d'une ligne de craie → une ou plusieurs lignes courtes."""
    contenu = re.sub(r"\s+", " ", contenu or "").strip()
    if compter_mots(contenu) <= max_mots:
        return [contenu] if contenu else []
    morceaux = []
    for phrase in _PHRASES.split(contenu):
        phrase = phrase.strip().rstrip(".;").strip()
        if not phrase:
            continue
        morceaux.append(phrase if compter_mots(phrase) <= max_mots else _resserrer_phrase(phrase, max_mots))
    return morceaux or [_premiers_mots(contenu, max_mots)]


def raccourcir_lignes(lines: list, max_mots: int = MAX_MOTS, max_lignes: int = MAX_LIGNES) -> tuple[list, int]:
    """Applique les deux bornes à un tableau. Rend (lignes, nombre de lignes retouchées ou écartées).

    Les lignes qui ne sont pas de la craie (formule, tableau, QCM, figure…) passent telles quelles ; les formules
    comptent dans le nombre de lignes, les blocs et les figures non.
    """
    sortie: list = []
    retouches = 0
    ecrites = 0
    for ligne in lines or []:
        if not isinstance(ligne, dict):
            sortie.append(ligne)
            continue
        ltype = str(ligne.get("type", "text")).lower().strip()
        contenu = ligne.get("content")
        compte = ltype in _SANS_COMPTE and isinstance(contenu, str) and contenu.strip()
        if ltype in TYPES_DE_CRAIE and isinstance(contenu, str) and ligne.get("entiere") is True \
                and compter_mots(contenu) <= MOTS_D_UNE_LIGNE_ENTIERE and ecrites < max_lignes:
            # (12/12/2026) une ligne du tableau PROPRE du tuteur, déjà ramenée à une idée entière par la séance : la
            # couper au dixième mot la terminait par « … » (« du côté qui en … »)
            sortie.append({k: v for k, v in ligne.items() if k != "entiere"})
            ecrites += 1
            continue
        if ltype in TYPES_DE_CRAIE and isinstance(contenu, str):
            if ltype in ("title", "subtitle"):
                court = contenu.strip() if compter_mots(contenu) <= max_mots else _premiers_mots(contenu.strip(), max_mots)
                morceaux = [court] if court else []
            else:
                morceaux = raccourcir_contenu(contenu, max_mots)
            if morceaux != [contenu.strip()]:
                retouches += 1
            for morceau in morceaux:
                if ecrites >= max_lignes:
                    retouches += 1
                    continue
                sortie.append({**ligne, "content": morceau})
                ecrites += 1
            continue
        if compte:
            if ecrites >= max_lignes:
                retouches += 1
                continue
            ecrites += 1
        sortie.append(ligne)
    return sortie, retouches
