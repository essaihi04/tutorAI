"""La voix d'une réponse calculée PENDANT que le LLM l'écrit (03/12/2026).

Le lecteur de cours (CourseFocusStage.tsx) attend la réponse JSON entière de /course-player/question-eleve, puis
demande la voix de « parole » morceau par morceau (`decouperParole`, deux à la fois). Ici, pendant le flux du LLM,
chaque morceau devenu définitif part tout de suite vers la voix ; quand le navigateur le demande, `synthesize` lui
rend le même calcul (en cours ou déjà en cache) au lieu d'en relancer un. Le premier son gagne le temps d'écriture
du reste de la réponse, sans rien changer au navigateur.

Les morceaux doivent être EXACTEMENT ceux du navigateur : `decouper_parole` est la copie de `decouperParole`.
"""
from __future__ import annotations

import asyncio
import json
import logging
import re
from typing import Optional

from app.services.simulation_reaction import parole_propre

logger = logging.getLogger(__name__)

_PHRASE = re.compile(r"[^.!?؟…]+[.!?؟…]*")
_FIN = ".!?؟…"


def decouper_parole(texte: str) -> list[str]:
    """Copie de `decouperParole` (CourseFocusStage.tsx) : un premier morceau court, puis des groupes de phrases."""
    phrases = [p.strip() for p in (_PHRASE.findall(texte) or [texte])]
    phrases = [p for p in phrases if p]
    out: list[str] = []
    courant = ""
    for ph in phrases:
        limite = [70, 120][len(out)] if len(out) < 2 else 170
        if len(courant) >= 25 and len(courant) + len(ph) > limite:
            out.append(courant)
            courant = ph
        else:
            courant = f"{courant} {ph}" if courant else ph
    if courant:
        out.append(courant)
    return out


def champ_partiel(brut: str, nom: str) -> Optional[tuple[str, bool]]:
    """La valeur (chaîne) du champ `nom` dans un JSON en cours d'écriture : (texte décodé, fini ?) ; None s'il n'a pas commencé."""
    m = re.search(r'"%s"\s*:\s*"' % re.escape(nom), brut)
    if not m:
        return None
    i, n = m.end(), len(brut)
    j = i
    while j < n:
        c = brut[j]
        if c == "\\":
            j += 2
            continue
        if c == '"':
            return json.loads('"' + brut[i:j] + '"'), True
        j += 1
    brut_val = brut[i:n]
    # une séquence d'échappement coupée en fin de flux (\ ou \u12) attend le morceau suivant
    brut_val = re.sub(r"\\(u[0-9a-fA-F]{0,3})?$", "", brut_val)
    try:
        return json.loads('"' + brut_val + '"'), False
    except json.JSONDecodeError:
        return None


def morceaux_definitifs(parole: str, fini: bool) -> list[str]:
    """Les morceaux de la parole que la suite du texte ne peut plus changer."""
    if fini:
        return decouper_parole(parole_propre(parole))
    # couper après la dernière fin de phrase SUIVIE d'un autre caractère (« ... » peut encore s'allonger)
    coupe = -1
    for k in range(len(parole) - 1):
        if parole[k] in _FIN and parole[k + 1] not in _FIN:
            coupe = k + 1
    if coupe < 0:
        return []
    debut = parole_propre(parole[:coupe])
    if len(debut) >= 880:      # parole_propre tronque à 900 : près de la limite, le texte final peut différer
        return []
    return decouper_parole(debut)[:-1]


class VoixDAvance:
    """Suit le texte du LLM et lance la voix des morceaux de « parole » dès qu'ils sont définitifs."""

    def __init__(self, langue: str = "mixed", seulement_categories: Optional[tuple[str, ...]] = ("diapo",)):
        self.langue = langue
        self.categories = seulement_categories
        self.lances: list[str] = []
        self.coupe = False

    def _voix_prete(self) -> bool:
        try:
            from app.services.tts_service import _academy_is_available
            return _academy_is_available()
        except Exception:  # noqa: BLE001
            return False

    def nourrir(self, brut: str) -> None:
        if self.coupe:
            return
        if self.categories is not None:
            cat = champ_partiel(brut, "categorie")
            if cat is None or not cat[1]:
                return
            if cat[0].strip().lower() not in self.categories:
                self.coupe = True
                return
        p = champ_partiel(brut, "parole")
        if p is None:
            return
        nouveaux = morceaux_definitifs(*p)[len(self.lances):]
        if not nouveaux:
            return
        if not self.lances and not self._voix_prete():
            self.coupe = True      # la voix dort : le repli ne doit pas remplir le cache à sa place
            return
        from app.services.tts_service import synthesize
        for m in nouveaux:
            self.lances.append(m)
            tache = asyncio.ensure_future(synthesize(m, self.langue))
            tache.add_done_callback(lambda t: t.exception() if not t.cancelled() else None)
        if p[1]:
            self.coupe = True
        logger.info("[Voix d'avance] %d morceau(x) lancé(s) pendant l'écriture", len(self.lances))
