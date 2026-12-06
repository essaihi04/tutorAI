"""Carte du national : ce que les examens nationaux demandent, compétence par compétence (06/12/2026).

Tirée des sujets importés (``backend/data/exams``), du câblage des examens (``examens_cablage.json``) et des explications
préparées (``explications_examens``). Écrit ``backend/data/carte_national.json`` ; le tuteur n'en reçoit que la fiche de
la compétence du moment (``app/services/carte_national.py``) et ne cite un fait d'examen que s'il y est.

À lancer depuis ``backend/`` :  python -X utf8 scripts/carte_national/construire.py
"""
from __future__ import annotations

import collections
import datetime
import json
import re
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BACKEND))

from app.services import aide_question  # noqa: E402
from app.services.exam_bank_service import ExamBankService  # noqa: E402

DATA = BACKEND / "data"
SORTIE = DATA / "carte_national.json"

#: mots d'en-tête qui ne sont pas la consigne (« En utilisant le document 2, montrer… » → « montrer »)
_PAS_VERBE = {"en", "a", "à", "au", "aux", "le", "la", "les", "l", "d", "de", "du", "des", "un", "une", "sachant", "on",
              "par", "pour", "dans", "sur", "avec", "à partir", "partir", "utilisant", "se", "basant", "et", "puis",
              "document", "figure", "doc", "tableau", "question", "exploitant", "si", "que", "qu", "ci", "dessus"}
_VERBES = {
    "montrer", "calculer", "déterminer", "déduire", "vérifier", "justifier", "expliquer", "donner", "écrire",
    "établir", "trouver", "résoudre", "étudier", "tracer", "représenter", "décrire", "comparer", "définir", "citer",
    "interpréter", "dégager", "proposer", "préciser", "identifier", "exprimer", "choisir", "recopier", "compléter",
    "dresser", "construire", "analyser", "schématiser", "relever", "indiquer", "nommer", "classer", "associer",
    "énoncer", "prouver", "conclure", "estimer", "mesurer", "dessiner", "argumenter", "réaliser", "attribuer",
    "formuler", "discuter", "exploiter", "retrouver", "noter", "rappeler", "sélectionner", "reproduire", "situer",
}


def _session(s: str) -> str:
    return "R" if str(s or "").lower().startswith("r") else "N"


def _propre(texte: str) -> str:
    t = re.sub(r"\s+", " ", str(texte or "")).strip()
    t = re.sub(r"^(\(?[0-9IVX]+[.\-)]\s*)+(\(?[a-zA-Z0-9][.\-)]\s+)?", "", t)
    return t.strip(" -–:")


def _verbe(texte: str) -> str | None:
    """Le verbe de consigne : le premier verbe connu dans les 12 premiers mots."""
    mots = re.findall(r"[a-zA-Zàâçéèêëîïôûùüœ’']+", _propre(texte).lower()[:160])
    for m in mots[:12]:
        m = m.strip("'’")
        if m in _VERBES:
            return m
    return None


def _phrase(texte: str, n: int = 170) -> str:
    t = _propre(texte)
    coupe = re.split(r"(?<=[.?!:])\s", t, maxsplit=1)[0]
    if len(coupe) > n:
        coupe = coupe[:n].rsplit(" ", 1)[0] + "…"
    return coupe


def construire() -> dict:
    cab = json.loads((DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    noms = dict(cab.get("competences") or {})
    chapitres = cab.get("chapitres") or {}
    # 06/12/2026 : compétences de maths des chapitres sans cours (cadre officiel) et classement des questions de maths
    # restées sans compétence (scripts/carte_national/competences_maths.py)
    f_maths = DATA / "competences_maths_examens.json"
    maths = json.loads(f_maths.read_text(encoding="utf-8")) if f_maths.is_file() else {}
    noms.update(maths.get("competences") or {})
    classees = maths.get("questions") or {}
    par_exo = {(e["exam_id"], e.get("exercise_name") or "", e.get("part_name") or ""): e for e in cab["exercices"]}

    banque = ExamBankService()
    banque._ensure_loaded()  # noqa: SLF001
    questions = banque._questions  # noqa: SLF001

    C = collections.defaultdict(lambda: {"questions": [], "exercices": set()})
    sans = 0
    for q in questions:
        exam_id = q["exam_id"]
        prep = aide_question.charger_explications(exam_id) or {}
        e = (prep.get("questions") or {}).get(
            aide_question.cle_question(q.get("exercise_name"), q.get("part_name"), q.get("question_index"))) or {}
        exo = par_exo.get((exam_id, q.get("exercise_name") or "", q.get("part_name") or ""))
        cid = e.get("competence")
        if cid not in noms:
            cid = classees.get(f"{exam_id}|" + aide_question.cle_question(
                q.get("exercise_name"), q.get("part_name"), q.get("question_index"))) or cid
        if not cid and exo and len(exo.get("competences") or []) == 1:
            cid = exo["competences"][0]
        if not cid or cid not in noms:
            sans += 1
            continue
        C[cid]["questions"].append({
            "exam_id": exam_id, "annee": int(q.get("year") or 0), "session": _session(q.get("session")),
            "exercice": str(q.get("exercise_name") or q.get("part_name") or "").split(" — ")[0].strip(),
            "index": q.get("question_index"), "points": float(q.get("points") or 0),
            "texte": q.get("content") or e.get("enonce_debut") or "", "piege": e.get("piege"),
            "attendus": e.get("elements_reponse") or [],
        })
    # au niveau de l'exercice : tous les exercices qui mobilisent la compétence (câblage relu)
    for ex in cab["exercices"]:
        for cid in ex.get("competences") or []:
            if cid in noms:
                C[cid]["exercices"].add((ex["exam_id"], ex.get("exercise_name") or "", ex.get("part_name") or ""))

    annee = lambda x: f"{x[0]} {x[1]}"  # noqa: E731
    competences = {}
    for cid, d in C.items():
        qs = sorted(d["questions"], key=lambda x: (-x["annee"], x["session"], x["index"] or 0))
        exos = d["exercices"]
        infos = {par_exo[k]["exam_id"]: par_exo[k] for k in exos if k in par_exo}
        ans = sorted({(x["annee"], x["session"]) for x in qs})
        ans_exos = sorted({(v["annee"], _session(v.get("session"))) for v in infos.values()} | set(ans))
        verbes = collections.Counter(v for v in (_verbe(x["texte"]) for x in qs) if v)
        formulations, vues = [], set()
        for x in qs:
            p = _phrase(x["texte"])
            cle = p[:40].lower()
            ou = f"{x['annee']} {x['session']}"
            if len(p) >= 15 and cle not in vues and ou not in vues and _verbe(p):
                vues.update((cle, ou))
                formulations.append({"texte": p, "ou": f"{x['annee']} {x['session']}"})
            if len(formulations) >= 3:
                break
        pieges, vus = [], set()
        for x in qs:
            p = re.sub(r"\s+", " ", str(x["piege"] or "")).strip()
            if p and p[:30] not in vus and len(p) <= 260:
                vus.add(p[:30])
                pieges.append({"texte": p, "ou": f"{x['annee']} {x['session']}"})
            if len(pieges) >= 2:
                break
        modele = next((x for x in qs if x["attendus"]), None)
        pts = [x["points"] for x in qs if x["points"] > 0]
        competences[cid] = {
            "nom": noms[cid], "chapitre": cid.split("/")[0],
            "questions": len(qs), "exercices": len(exos),
            "annees": [annee(a) for a in ans],
            "annees_exercices": [annee(a) for a in ans_exos],
            "points_moyen": round(sum(pts) / len(pts), 2) if pts else None,
            "points_max": max(pts) if pts else None,
            "verbes": [v for v, _ in verbes.most_common(4)],
            "formulations": formulations,
            "pieges": pieges,
            "attendus": {"ou": f"{modele['annee']} {modele['session']}", "lignes": [str(l) for l in modele["attendus"][:4]]} if modele else None,
            "exemples": [{"exam_id": x["exam_id"], "exercice": x["exercice"], "annee": x["annee"], "session": x["session"],
                          "question_index": x["index"]} for x in qs[:2]],
        }

    chap = {}
    for ch, info in chapitres.items():
        exos = [e for e in cab["exercices"] if e.get("chapitre") == ch]
        tous = [e for e in cab["exercices"] if ch in (e.get("chapitres") or [])]
        cs = sorted(((c, v) for c, v in competences.items() if v["chapitre"] == ch),
                    key=lambda cv: (-cv[1]["questions"], -cv[1]["exercices"]))
        chap[ch] = {
            "titre": info.get("titre"), "matiere": info.get("matiere"),
            "exercices_principal": len(exos), "exercices": len(tous),
            "annees": sorted({f"{e['annee']} {_session(e.get('session'))}" for e in tous}),
            "competences": [c for c, _ in cs],
        }

    sujets = sorted({q["exam_id"] for q in questions})
    ans = sorted({int(q.get("year") or 0) for q in questions if q.get("year")})
    print(f"{len(questions)} questions, {len(sujets)} sujets ; {len(competences)} compétences ; {sans} questions sans compétence")
    return {
        "version": 1, "genere": datetime.date.today().isoformat(),
        "note": "Carte du national, générée par backend/scripts/carte_national/construire.py. Ne pas éditer à la main.",
        "sujets": len(sujets), "annees": [ans[0], ans[-1]] if ans else [],
        "chapitres": chap, "competences": competences,
    }


if __name__ == "__main__":
    carte = construire()
    SORTIE.write_text(json.dumps(carte, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(f"écrit : {SORTIE}")
