"""Profils d'élèves pour les séances simulées (09/12/2026, l'utilisateur : « entrer dans le mode libre avec plusieurs
profils, comme les élèves, investiguer et améliorer »).

Chaque profil écrit, dans les dossiers temporaires du simulateur, le passé d'un élève tel que les autres modes
l'écrivent : lecture d'un cours (stats_cours), réponses aux questions du cours (suivi_acquis), exercices de la banque
(resultats_exercices), questions du national faites, séance libre précédente. La séance simulée part de ce passé :
on voit si le mode libre s'en sert, et ce qu'il laisse aux autres modes à la fin.
"""
from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from app.services import banque_exercices, enchainement_cours as ec, examens_cablage
from app.services import resultats_exercices, stats_cours, suivi_acquis


def _quand(jours: float) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=jours)).isoformat(timespec="seconds")


def _ajouter(fichier: Path, evenements: list[dict]) -> None:
    fichier.parent.mkdir(parents=True, exist_ok=True)
    with fichier.open("a", encoding="utf-8") as f:
        for e in evenements:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")


def _lecture(sid: str, deck: str, diapos: list[dict], jours: float, finie: bool) -> None:
    evs = [{"type": "ouverture", "deck_id": deck, "quand": _quand(jours)}]
    evs += [{"type": "temps", "deck_id": deck, "slide_id": d["id"], "secondes": 40, "quand": _quand(jours)} for d in diapos]
    if finie:
        evs.append({"type": "terminaison", "deck_id": deck, "quand": _quand(jours)})
    _ajouter(stats_cours._fichier(sid), evs)


def _reponse(sid: str, d: dict, correct: bool, tentative: int, jours: float) -> dict:
    return {"deck_id": d["deck_id"], "slide_id": d["id"], "slide_title": d["titre"], "cle": "q", "type": "qcm",
            "competence_ids": [d["competence"]], "methodes": {"visuel": "simulation"},
            "enonce": (d.get("qcm") or {}).get("enonce", "")[:300], "reponse": "", "correct": correct,
            "tentative": tentative, "student_id": sid, "quand": _quand(jours)}


def _exercice(sid: str, deck: str, reussi: bool, jours: float) -> str:
    """Un exercice de la banque du cours, fait en entier (réussi ou raté). Renvoie son id, ou ""."""
    it = next((i for i in banque_exercices.items().values() if i["cours"] == deck and i["par_question"]), None)
    if not it:
        return ""
    evs = [{"exercice_id": it["id"], "question_id": q, "mode": "exercice", "tentative": 1, "sur": 1.0,
            "note": 1.0 if reussi else 0.0, "juste": reussi, "partiel": False, "aides": 0 if reussi else 2,
            "pertes": [] if reussi else ["unité oubliée dans le résultat"], "quand": _quand(jours)}
           for q in it["par_question"]]
    _ajouter(resultats_exercices._fichier(sid), evs)
    _ajouter(suivi_acquis._fichier(sid), [{**ev, "student_id": sid, "quand": _quand(jours)}
                                          for e in evs for ev in banque_exercices.evenements_acquis(e)])
    return it["id"]


def nouveau(sid: str) -> dict:
    return {"qui": "nouvel élève : aucun passé"}


def cours_reussi(sid: str, deck: str = "phys_ch3_ondes_lumineuses") -> dict:
    ds = ec.diapos_du_cours(deck)
    _lecture(sid, deck, ds, 5, True)
    _ajouter(suivi_acquis._fichier(sid), [_reponse(sid, d, True, 1, 5) for d in ds if d.get("qcm") and d["competence"]])
    ex = _exercice(sid, deck, True, 4)
    return {"qui": f"a lu tout le cours {deck} il y a 5 jours, tous les QCM justes ; exercice réussi : {ex or 'aucun'}",
            "deck": deck, "exercice_fait": ex}


def cours_lacunes(sid: str, deck: str = "svt_ch1_reactions_responsables_liberation_energie") -> dict:
    ds = ec.diapos_du_cours(deck)
    moitie = ds[: len(ds) // 2]
    _lecture(sid, deck, moitie, 2, False)
    qs = [d for d in moitie if d.get("qcm") and d["competence"]]
    evs = []
    for k, d in enumerate(qs):
        if k < 2:                       # faux deux fois sur les deux premières : compétence non acquise
            evs += [_reponse(sid, d, False, 1, 2), _reponse(sid, d, False, 2, 2)]
        else:
            evs.append(_reponse(sid, d, True, 1, 2))
    _ajouter(suivi_acquis._fichier(sid), evs)
    return {"qui": f"a lu la moitié du cours {deck} il y a 2 jours ; faux deux fois sur : "
                   + ", ".join(f"{d['competence']} « {d['titre'][:30]} »" for d in qs[:2]),
            "deck": deck, "lacunes": [d["competence"] for d in qs[:2]]}


def revient_libre(sid: str, deck: str = "math_ch3_suites_numeriques") -> dict:
    ds = [d for d in ec.diapos_du_cours(deck) if d["competence"]]
    comp = ec.competence_de(ds[0]) or {}
    faites = [d for d in ds if d["competence"] == ds[0]["competence"]][:3]
    evs = [{"evenement": "seance_debut", "type": "libre"},
           {"evenement": "libre_notion", "type": "libre", "cours_id": deck, "cours_titre": comp.get("deck_titre", ""),
            "competence": comp.get("id", ""), "label": comp.get("label", "")}]
    evs += [{"evenement": "diapo_faite", "deck_id": deck, "diapo": d["id"], "competence": d["competence"]} for d in faites]
    evs.append({"evenement": "seance_fin", "type": "libre"})
    _ajouter(suivi_acquis._fichier(sid), [{**e, "student_id": sid, "quand": _quand(3)} for e in evs])
    return {"qui": f"séance libre il y a 3 jours sur {deck} : {len(faites)} diapositives faites de {comp.get('id')}, "
                   "notion pas finie", "deck": deck, "faites": [d["id"] for d in faites]}


def exercices_rates(sid: str) -> dict:
    """Un exercice de la banque raté, et un exercice du national déjà fait sur le même chapitre."""
    c = examens_cablage.cablage()
    decks = {i["cours"] for i in banque_exercices.items().values() if i["cours"] and i["par_question"]}
    unite = next((e for e in (c.entrees.values() if c else []) if e.get("type") == "exercice"
                  and e.get("chapitre") in decks), None)
    deck = (unite or {}).get("chapitre") or next(iter(sorted(decks)), "")
    ex = _exercice(sid, deck, False, 1) if deck else ""
    if unite:
        cle = f"{unite['exam_id']}|{unite.get('exercise_name') or ''}|{unite.get('part_name') or ''}"
        _ajouter(suivi_acquis._fichier(sid), [
            {"evenement": "examen_question", "cle": cle, "libelle": f"{unite.get('annee')} {unite.get('session')}",
             "question": n, "total": 4, "resultat": "fausse" if n == 2 else "juste", "student_id": sid, "quand": _quand(1)}
            for n in (1, 2, 3, 4)])
    return {"qui": f"exercice de la banque raté hier ({ex or 'aucun'}) sur {deck} ; national déjà fait : "
                   f"{(unite or {}).get('exam_id')}", "deck": deck, "exercice_fait": ex,
            "examen_fait": (unite or {}).get("exam_id"), "notions": (unite or {}).get("notions")}


# ── Dix élèves par cours (09/12/2026, l'utilisateur : « plusieurs scénarios de 10 élèves pour chaque cours ») ──────

def tous_les_decks() -> list[str]:
    from app.services import fiche_libre
    return sorted({str(c.get("deck_id")) for c in fiche_libre.competences() if c.get("deck_id")})


def _utiles(deck: str) -> list[dict]:
    """Les diapositives qui enseignent : une compétence, pas un rappel, pas un sujet du national, pas un quiz."""
    return [d for d in ec.diapos_du_cours(deck) if d["competence"] and not ec._annexe(d, "")]


def _a(ds: list[dict], part: float) -> dict:
    return ds[min(len(ds) - 1, int(len(ds) * part))]


def hier_meme_notion(sid: str, deck: str) -> dict:
    """Hier, en mode libre : une notion expliquée en entier, ses QCM réussis. Aujourd'hui il redemande la même."""
    ds = _utiles(deck)
    cible = _a(ds, 0.4)
    comp = ec.competence_de(cible) or {}
    siennes = [d for d in ec.diapos_du_cours(deck) if d["competence"] == cible["competence"]]
    evs = [{"evenement": "seance_debut", "type": "libre"},
           {"evenement": "libre_notion", "type": "libre", "cours_id": deck, "cours_titre": comp.get("deck_titre", ""),
            "competence": comp.get("id", ""), "label": comp.get("label", "")}]
    evs += [{"evenement": "diapo_faite", "deck_id": deck, "diapo": d["id"], "competence": d["competence"]} for d in siennes]
    evs += [{k: v for k, v in _reponse(sid, d, True, 1, 1).items() if k not in ("student_id", "quand")}
            for d in siennes if d.get("qcm")]
    evs.append({"evenement": "seance_fin", "type": "libre"})
    _ajouter(suivi_acquis._fichier(sid), [{**e, "student_id": sid, "quand": _quand(1)} for e in evs])
    _ajouter(stats_cours._fichier(sid), [{"type": "libre", "deck_id": deck, "slide_id": d["id"], "quand": _quand(1)}
                                         for d in siennes])
    return {"qui": f"hier, mode libre : {comp.get('id')} expliquée en entier ({len(siennes)} diapositives), QCM justes",
            "deck": deck, "notion": comp.get("id"), "diapo": cible["id"], "faites": [d["id"] for d in siennes]}


def lacune_sur_un_qcm(sid: str, deck: str) -> dict:
    """Il a lu le début du cours et raté deux fois le premier QCM."""
    tous = ec.diapos_du_cours(deck)
    q = next((d for d in tous if d.get("qcm") and d["competence"]), None)
    if not q:
        return {"qui": "aucun QCM dans ce cours", "deck": deck}
    _lecture(sid, deck, tous[: q["rang"] + 1], 2, False)
    _ajouter(suivi_acquis._fichier(sid), [_reponse(sid, q, False, 1, 2), _reponse(sid, q, False, 2, 2)])
    return {"qui": f"faux deux fois, il y a 2 jours, sur « {q['titre'][:40]} » ({q['competence']})", "deck": deck,
            "diapo": q["id"], "notion": q["competence"]}


def parcours_du_cours(deck: str) -> dict:
    """{nom: (profil, argument du profil, ce que dit l'élève)} : dix élèves différents sur ce cours."""
    ds = _utiles(deck)
    if len(ds) < 4:
        return {}
    titre = (ec.competence_de(ds[0]) or {}).get("deck_titre") or deck
    t = lambda d: d["titre"].rstrip(" ?!.:")                     # noqa: E731
    a, b, c = _a(ds, 0.4), _a(ds, 0.2), _a(ds, 0.75)
    q = next((d for d in ds if d.get("qcm") and d["rang"] > a["rang"]), None) or next((d for d in ds if d.get("qcm")), a)
    autres = [x for x in tous_les_decks() if x != deck]
    autre = autres[(tous_les_decks().index(deck) * 7 + 3) % len(autres)]
    titre_autre = (next((ec.competence_de(x) for x in _utiles(autre)), None) or {}).get("deck_titre") or autre
    n = f"cours:{deck}:"
    return {
        n + "01_nouveau": ("nouveau", None, [f"شرح ليا {titre}", "@suite", "@suite", "@qcm_juste"]),
        n + "02_notion_precise": ("nouveau", None, [f"شنو هو {t(a)}", "@suite", "@qcm_juste", "@suite"]),
        n + "03_lacune": ("lacune_sur_un_qcm", deck, ["واخا", "@qcm_juste", "@suite"]),
        n + "04_lendemain": ("hier_meme_notion", deck, [f"شرح ليا {t(a)}", "@suite", "@qcm_juste"]),
        n + "05_cours_reussi": ("cours_reussi", deck, [f"عطيني exercice على {titre}", "ساليت", "بغيت exercice ديال le bac"]),
        n + "06_qcm_faux": ("nouveau", None, [f"شرح ليا {t(q)}", "@qcm_faux", "ما فهمتش", "@suite"]),
        n + "07_en_francais": ("nouveau", None, [f"explique-moi {t(b)}", "je n'ai pas compris", "ok continue"]),
        n + "08_vague": ("nouveau", None, ["سلام", f"بغيت نراجع {titre}", "واخا", "واخا كمل"]),
        n + "09_change_de_cours": ("nouveau", None, [f"شرح ليا {t(a)}", "@suite", f"بغيت ندوز ل {titre_autre}", "@suite"]),
        n + "10_pourquoi_exemple": ("nouveau", None, [f"شنو هو {t(c)}", "علاش؟", "عطيني مثال", "@suite"]),
    }


PROFILS = {"hier_meme_notion": hier_meme_notion, "lacune_sur_un_qcm": lacune_sur_un_qcm, "nouveau": nouveau, "cours_reussi": cours_reussi, "cours_lacunes": cours_lacunes,
           "revient_libre": revient_libre, "exercices_rates": exercices_rates}
