"""Les séances du mode libre gardées dans la mémoire de l'élève, et le rappel de la dernière (08/12/2026, l'utilisateur).

« Une petite rappel de ce qui a été vu dans la dernière séance du mode libre, au départ de la nouvelle : deux jours avant
nous avons vu les secousses musculaires, aujourd'hui l'élève demande la structure du muscle ; il doit dire dans
l'introduction ce que nous avons vu dans la dernière séance du muscle. » Et : « toutes ces séances doivent être
enregistrées dans la mémoire de l'élève, dans l'app, pour y revenir. »

Avant, la séance libre ne laissait que son début, sa fin et les réponses jugées : une notion expliquée sans question
posée était oubliée. Chaque notion travaillée est maintenant notée (`libre_notion`), et le bilan de fin aussi
(`seance_bilan`), dans le suivi de l'élève (un JSONL par élève, `suivi_acquis`). Comme la mémoire longue, ces
événements portent `cours_id`, jamais `deck_id` : le bilan d'un cours ne les compte pas comme des réponses.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Iterable, Optional

from app.services.memoire_longue import _instant, jour_local

#: Au plus ce nombre de notions rappelées : une phrase, pas un résumé.
MAX_RAPPEL = 3


def evenement_notion(comp: dict) -> dict:
    return {"evenement": "libre_notion", "type": "libre", "cours_id": str(comp.get("deck_id") or ""),
            "cours_titre": str(comp.get("deck_titre") or ""), "competence": str(comp.get("id") or ""),
            "label": str(comp.get("label") or "")[:160]}


def evenement_bilan(bilan: dict) -> dict:
    return {"evenement": "seance_bilan", "type": "libre",
            "notions": list(bilan.get("notions") or [])[:8], "a_revoir": list(bilan.get("a_revoir") or [])[:8],
            "justes": int(bilan.get("justes") or 0), "total": int(bilan.get("total") or 0),
            "conseil": str(bilan.get("conseil") or "")[:300]}


def _notion_de(e: dict) -> Optional[dict]:
    """La notion qu'un événement du mode libre dit travaillée : notée, ou une réponse jugée du mode libre."""
    if e.get("evenement") == "libre_notion" and e.get("cours_id"):
        return {"cours_id": e["cours_id"], "cours_titre": e.get("cours_titre", ""),
                "competence": e.get("competence", ""), "label": e.get("label", "")}
    if e.get("type") == "libre" and e.get("deck_id") and not e.get("evenement"):
        label = str(e.get("slide_title") or "").replace("Mode libre — ", "").strip()
        return {"cours_id": e["deck_id"], "cours_titre": "", "competence": (e.get("competence_ids") or [""])[0],
                "label": label}
    return None


def seances(evenements: Iterable[dict]) -> list[dict]:
    """Les séances libres, la plus récente d'abord : date, durée, notions par cours, bilan."""
    out: list[dict] = []
    courante: Optional[dict] = None
    for e in sorted((e for e in evenements if _instant(e)), key=_instant):
        t = _instant(e)
        if e.get("evenement") == "seance_debut" and e.get("type") == "libre":
            courante = {"debut": t.isoformat(), "jour": jour_local(t).isoformat(), "notions": [], "bilan": None,
                        "duree_s": None}
            out.append(courante)
            continue
        if courante is None:
            continue
        n = _notion_de(e)
        if n and not any(x["cours_id"] == n["cours_id"] and x["competence"] == n["competence"]
                         for x in courante["notions"]):
            courante["notions"].append(n)
        elif e.get("evenement") == "seance_bilan":
            courante["bilan"] = {k: e.get(k) for k in ("notions", "a_revoir", "justes", "total", "conseil")}
        elif e.get("evenement") == "seance_fin" and e.get("type") == "libre":
            courante["duree_s"] = e.get("duree_s")
    return [s for s in reversed(out) if s["notions"] or s["bilan"]]


def derniere_sur_le_cours(evenements: Iterable[dict], cours_id: str, avant: datetime) -> Optional[dict]:
    """Le dernier jour (avant cette séance) où ce cours a été travaillé en mode libre, et ses notions de ce jour-là."""
    par_jour: dict = {}
    for e in evenements:
        t = _instant(e)
        n = _notion_de(e)
        if not t or not n or n["cours_id"] != cours_id or t >= avant:
            continue
        par_jour.setdefault(jour_local(t), []).append((t, n))
    if not par_jour:
        return None
    jour = max(par_jour)
    labels: list[str] = []
    for _, n in sorted(par_jour[jour], key=lambda x: x[0]):
        if n["label"] and n["label"] not in labels:
            labels.append(n["label"])
    if not labels:
        return None
    return {"jour": jour.isoformat(), "jours": (jour_local(avant) - jour).days, "labels": labels[:MAX_RAPPEL]}


_NOMBRES_AR = {3: "تلاتة", 4: "ربعة", 5: "خمسة", 6: "ستة"}


def quand_en_darija(jours: int) -> str:
    if jours <= 0:
        return "فالحصة اللي فاتت اليوم"
    if jours == 1:
        return "البارح"
    if jours == 2:
        return "قبل يوماين"
    if jours <= 6:
        return f"قبل {_NOMBRES_AR[jours]} أيام"
    if jours <= 13:
        return "السيمانة اللي فاتت"
    return "هادي شي مدة"


def bloc_prompt(souvenir: Optional[dict], comp: dict) -> str:
    if not souvenir:
        return ""
    vus = " ; ".join(f"« {l} »" for l in souvenir["labels"])
    quand = quand_en_darija(int(souvenir.get("jours") or 0))
    return (f"RAPPEL DE LA DERNIÈRE SÉANCE SUR CE COURS ({quand}, cours « {comp.get('deck_titre', '')} ») : vous avez "
            f"vu {vus}. Ton INTRODUCTION commence par ce rappel, en UNE phrase courte (« {quand} شفنا … »), puis relie-le "
            "à ce que l'élève demande maintenant (« اليوم غادي نزيدو … »). Ne réexplique pas l'ancienne notion, ne pose "
            "pas de question dessus : c'est un pont, pas une révision.")


def avant_cette_seance(debut: float) -> datetime:
    return datetime.fromtimestamp(debut, timezone.utc)


# ── La continuité d'une séance à l'autre (08/12/2026, l'utilisateur : « le mode libre ne part pas toujours de zéro,
#    il suit une continuité ») ─────────────────────────────────────────────────────────────────────────────────────

def fermees(evenements: Iterable[dict]) -> set[str]:
    """Les compétences déjà réussies (une réponse juste, en libre ou en cours) : le plan ne les refait pas."""
    out = set()
    for e in evenements:
        if e.get("correct") is True and e.get("deck_id"):
            for c in e.get("competence_ids") or []:
                out.add(f"{e['deck_id']}/{c}")
    return out


def suite(evenements: list[dict], avant: Optional[datetime] = None) -> Optional[dict]:
    """Où reprendre : la dernière notion travaillée en mode libre ; réussie → la suivante du plan, sinon la même."""
    from app.services import fiche_libre, plan_du_cours
    notions = sorted(((t, n) for t, n in ((_instant(e), _notion_de(e)) for e in evenements)
                      if t and n and n.get("competence") and (avant is None or t < avant)), key=lambda x: x[0])
    if not notions:
        return None
    t, n = notions[-1]
    # (10/12/2026) Une question isolée sur un autre cours ne détourne pas la suite : un élève qui suit le muscle et
    # demande une fois « pourquoi τ = RC ? » retrouve « Continuer : le muscle ». Le cours change quand il y travaille
    # vraiment (une deuxième notion), ou quand l'autre cours date de plus d'une semaine.
    par_cours: dict[str, set] = {}
    for _, x in notions:
        par_cours.setdefault(x["cours_id"], set()).add(x["competence"])
    if len(par_cours[n["cours_id"]]) == 1:
        suivi = next(((t2, n2) for t2, n2 in reversed(notions)
                      if n2["cours_id"] != n["cours_id"] and len(par_cours[n2["cours_id"]]) >= 2), None)
        if suivi and (t - suivi[0]).days < 7:
            t, n = suivi
    comp = next((c for c in fiche_libre.competences()
                 if c["deck_id"] == n["cours_id"] and c["id"] == n["competence"]), None)
    if not comp:
        return None
    faites = fermees(evenements)
    finie = plan_du_cours.cle(comp) in faites
    prochaine = plan_du_cours.suivante(comp, faites) if finie else comp
    if not prochaine:
        return None
    from app.services.memoire_longue import maintenant_utc
    return {"jours": (jour_local(avant or maintenant_utc()) - jour_local(t)).days, "cours_titre": comp["deck_titre"],
            "vu": comp["label"], "meme": not finie, "comp": prochaine}
