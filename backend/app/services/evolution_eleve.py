"""L'évolution de l'élève, dite au salut du mode libre pour le motiver (08/12/2026, l'utilisateur).

« Dans l'intro, lui dire son évolution, on veut le motiver : combien de temps, qu'est-ce qu'il a bien compris, ses
avantages ; ensuite on passe aux lacunes. » Et : ne pas citer la philosophie ni l'anglais, pas encore branchés.

Tout vient du suivi (faits notés, rien d'inventé) :
* le temps : minutes de lecture des cours (profil) + durée des séances libres (`seance_fin`), cette semaine et en tout ;
* ce qu'il a bien compris : les compétences réussies ces sept derniers jours (réponses justes) ;
* son point fort : le cours où il a le plus de compétences acquises ;
* le chemin fait : compétences acquises sur le total.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any, Iterable, Optional

from app.services.memoire_longue import _instant, maintenant_utc

#: Les matières que le tuteur sait vraiment faire aujourd'hui (la philosophie et l'anglais ne sont pas branchés).
MATIERES_BRANCHEES = ("les maths", "la physique", "la chimie", "la SVT")


def matieres_a_dire(noms_autorises: Iterable[str]) -> list[str]:
    """Les matières de l'élève que le salut peut citer : seulement celles qui sont branchées."""
    dites = []
    for n in noms_autorises or ():
        m = str(n).lower()
        if "math" in m:
            dites.append("les maths")
        elif "phys" in m:
            dites.append("la physique")
        elif "chim" in m:
            dites.append("la chimie")
        elif "svt" in m or "vie" in m:
            dites.append("la SVT")
    out = [m for m in MATIERES_BRANCHEES if m in dites]
    return out or list(MATIERES_BRANCHEES)


def _labels() -> dict[str, dict]:
    from app.services import fiche_libre
    return {f"{c['deck_id']}/{c['id']}": c for c in fiche_libre.competences()}


def evolution(evenements: list[dict], profil: Optional[dict] = None, maintenant: Optional[datetime] = None) -> dict:
    maintenant = maintenant or maintenant_utc()
    semaine = maintenant - timedelta(days=7)
    libre_total = libre_semaine = 0.0
    compris: list[str] = []
    for e in sorted((e for e in evenements if _instant(e)), key=_instant, reverse=True):
        t = _instant(e)
        if e.get("evenement") == "seance_fin" and e.get("duree_s"):
            libre_total += float(e["duree_s"])
            if t >= semaine:
                libre_semaine += float(e["duree_s"])
        elif e.get("correct") is True and e.get("deck_id") and t >= semaine:
            for c in e.get("competence_ids") or []:
                cle = f"{e['deck_id']}/{c}"
                if cle not in compris:
                    compris.append(cle)
    noms = _labels()
    p = profil or {}
    g = p.get("global") or {}
    point_fort = None
    for cle, c in (p.get("cours") or {}).items():
        comp = c.get("competences") or {}
        if comp.get("acquis", 0) >= 2 and (point_fort is None or comp["acquis"] > point_fort[1]):
            point_fort = (c.get("titre") or cle, comp["acquis"], comp.get("total", 0))
    return {
        "minutes_total": round((g.get("minutes") or 0) + libre_total / 60),
        "minutes_semaine_libre": round(libre_semaine / 60),
        "compris": [noms[k]["label"] for k in compris if k in noms][:2],
        "point_fort": {"cours": point_fort[0], "acquis": point_fort[1], "total": point_fort[2]} if point_fort else None,
        "acquises": g.get("competences_acquises", 0), "total": g.get("competences_total", 0),
    }


def _court(t: str, n: int = 70) -> str:
    t = str(t or "").strip()
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def _duree(minutes: int) -> str:
    """« 973 minutes » ne parle pas : « 16 heures »."""
    return f"{minutes} minutes" if minutes < 90 else f"{round(minutes / 60)} heures"


def bloc(e: Optional[dict]) -> str:
    """La consigne : son évolution, en une ou deux phrases, AVANT les lacunes. Rien si le suivi est vide."""
    if not e:
        return ""
    faits = []
    if e.get("minutes_total", 0) >= 5:
        faits.append(f"il a travaillé environ {_duree(e['minutes_total'])} en tout sur la plateforme"
                     + (f", dont {e['minutes_semaine_libre']} en séance libre cette semaine"
                        if e.get("minutes_semaine_libre", 0) >= 5 else ""))
    if e.get("compris"):
        faits.append("cette semaine il a bien compris " + " et ".join(f"« {_court(c)} »" for c in e["compris"]))
    if e.get("point_fort"):
        pf = e["point_fort"]
        faits.append(f"son point fort : le cours « {pf['cours']} » ({pf['acquis']} notions acquises sur {pf['total']})")
    if e.get("acquises") and e.get("total"):
        faits.append(f"en tout, {e['acquises']} notions acquises sur {e['total']}")
    if not faits:
        return ""
    return ("\n\n[SON ÉVOLUTION — faits vérifiés, pour le MOTIVER] " + " ; ".join(faits) + ". Juste après le salut, "
            "dis-lui son évolution en UNE ou DEUX phrases chaleureuses et précises (le temps, ce qu'il a bien compris, son "
            "point fort), comme un prof fier de son élève (« شحال هادي وانت خدام مزيان… فهمتي مزيان … »). Les nombres "
            "en français. Rien d'autre que ces faits ; ENSUITE seulement, passe à ce qui reste à travailler.")
