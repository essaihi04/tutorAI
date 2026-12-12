"""La mémoire des questions de l'élève, rangée par durée (11/12/2026, l'utilisateur).

« Il doit toujours avoir un contexte et rester dans le même contexte quand on parle ; ne pas répéter une chose déjà
répondue comme si elle n'avait jamais été expliquée. La mémoire doit être solide, divisée en mémoire courte de cette
séance, des séances de ce jour, des séances d'hier, et de toutes les autres séances de la semaine, du mois… et penser
intelligemment à compacter les séances des mois anciens pour ne pas agrandir le contexte. »

Avant : la séance gardait les notions travaillées (`seances_libres`) et les questions posées PAR LE TUTEUR
(`questions_repondues`), pas les questions posées PAR L'ÉLÈVE. Une question reposée le lendemain était expliquée comme
la première fois.

Ici, chaque question de l'élève est gardée (un fichier par élève), puis relue en six tiroirs :
  séance (tout, mot pour mot) · aujourd'hui · hier · cette semaine · ce mois · plus ancien.
Plus c'est vieux, moins c'est détaillé : la consigne reste courte quelle que soit l'ancienneté de l'élève. Les questions
de plus de trente jours sont COMPACTÉES dans le fichier lui-même : une ligne par mois et par cours (les notions vues,
le nombre de questions), les questions d'origine sont retirées.
"""
from __future__ import annotations

import json
import os
from collections import OrderedDict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Iterable, Optional

from app.services import questions_repondues
from app.services.memoire_longue import jour_local

DOSSIER = Path(os.environ.get("FIL_DES_SEANCES_DIR")
               or Path(__file__).resolve().parents[2] / "data" / "fil_des_seances")

#: au-delà de ce nombre de jours, les questions deviennent un résumé par mois et par cours
JOURS_DETAILLES = 30
#: ce que la consigne montre de chaque tiroir, au plus
MAX_SEANCE, MAX_JOUR, MAX_HIER, MAX_SEMAINE, MAX_MOIS, MAX_ANCIEN = 8, 5, 4, 5, 5, 4
MAX_CONSIGNE = 1500
TIROIRS = ("seance", "jour", "hier", "semaine", "mois", "ancien")


def _fichier(student_id: str) -> Path:
    nom = "".join(c for c in str(student_id) if c.isalnum() or c in "-_") or "inconnu"
    return DOSSIER / f"{nom}.jsonl"


def _court(t: str, n: int) -> str:
    t = " ".join(str(t or "").split())
    return t if len(t) <= n else t[:n - 1].rsplit(" ", 1)[0] + "…"


def _instant(e: dict) -> Optional[datetime]:
    try:
        t = datetime.fromisoformat(str(e.get("quand") or ""))
    except ValueError:
        return None
    return t if t.tzinfo else t.replace(tzinfo=timezone.utc)


def noter(student_id: str, question: str, comp: Optional[dict] = None, diapo: Optional[dict] = None,
          seance: str = "", maintenant: Optional[datetime] = None) -> dict:
    """Garde une question de l'élève, avec le cours, la notion et la diapositive qui y ont répondu."""
    comp, diapo = comp or {}, diapo or {}
    e = {"quand": (maintenant or datetime.now(timezone.utc)).isoformat(timespec="seconds"), "seance": str(seance),
         "q": _court(question, 200), "cours_id": str(comp.get("deck_id") or diapo.get("deck_id") or ""),
         "cours": _court(comp.get("deck_titre") or diapo.get("deck_titre") or "", 70),
         "notion": _court(comp.get("label") or "", 90), "diapo": _court(diapo.get("titre") or "", 70)}
    try:
        DOSSIER.mkdir(parents=True, exist_ok=True)
        with _fichier(student_id).open("a", encoding="utf-8") as f:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    except OSError:
        pass
    return e


def lire(student_id: str) -> list[dict]:
    p = _fichier(student_id)
    if not p.exists():
        return []
    out = []
    for ligne in p.read_text(encoding="utf-8").splitlines():
        try:
            e = json.loads(ligne)
        except ValueError:
            continue
        if isinstance(e, dict):
            out.append(e)
    return out


def compacter(student_id: str, maintenant: Optional[datetime] = None) -> int:
    """Les questions de plus de trente jours deviennent UNE ligne par mois et par cours. Renvoie le nombre de questions
    retirées (0 : rien à faire, le fichier n'est pas touché)."""
    maintenant = maintenant or datetime.now(timezone.utc)
    limite = maintenant - timedelta(days=JOURS_DETAILLES)
    garde, resumes, retirees = [], OrderedDict(), 0
    for e in lire(student_id):
        t = _instant(e)
        if e.get("resume"):
            cle = (str(e.get("mois") or ""), str(e.get("cours_id") or ""))
            r = resumes.setdefault(cle, {"resume": True, "mois": cle[0], "cours_id": cle[1],
                                         "cours": e.get("cours") or "", "notions": [], "n": 0,
                                         "quand": e.get("quand") or ""})
            r["n"] += int(e.get("n") or 0)
            r["notions"] += [x for x in (e.get("notions") or []) if x not in r["notions"]]
        elif t is None or t >= limite:
            garde.append(e)
        else:
            cle = (jour_local(t).strftime("%Y-%m"), str(e.get("cours_id") or ""))
            r = resumes.setdefault(cle, {"resume": True, "mois": cle[0], "cours_id": cle[1],
                                         "cours": e.get("cours") or "", "notions": [], "n": 0,
                                         "quand": e.get("quand") or ""})
            r["n"] += 1
            r["quand"] = max(str(r["quand"]), str(e.get("quand") or ""))
            nom = e.get("notion") or e.get("diapo") or ""
            if nom and nom not in r["notions"]:
                r["notions"].append(nom)
            retirees += 1
    if not retirees:
        return 0
    for r in resumes.values():
        r["notions"] = r["notions"][:8]
    p = _fichier(student_id)
    tmp = p.with_suffix(".tmp")
    try:
        tmp.write_text("".join(json.dumps(e, ensure_ascii=False) + "\n" for e in list(resumes.values()) + garde),
                       encoding="utf-8")
        os.replace(tmp, p)
    except OSError:
        return 0
    return retirees


def tiroirs(evenements: Iterable[dict], maintenant: Optional[datetime] = None, seance: str = "") -> dict:
    """Les questions rangées par durée, de la plus récente à la plus ancienne dans chaque tiroir."""
    maintenant = maintenant or datetime.now(timezone.utc)
    auj = jour_local(maintenant)
    out = {k: [] for k in TIROIRS}
    for e in evenements:
        if e.get("resume"):
            out["ancien"].append(e)
            continue
        t = _instant(e)
        if t is None:
            continue
        jours = (auj - jour_local(t)).days
        if seance and str(e.get("seance") or "") == str(seance):
            out["seance"].append(e)
        elif jours <= 0:
            out["jour"].append(e)
        elif jours == 1:
            out["hier"].append(e)
        elif jours <= 7:
            out["semaine"].append(e)
        elif jours <= JOURS_DETAILLES:
            out["mois"].append(e)
        else:
            out["ancien"].append(e)
    for k in out:
        out[k].sort(key=lambda e: str(e.get("quand") or ""), reverse=True)
    return out


def deja_explique(question: str, evenements: Iterable[dict], maintenant: Optional[datetime] = None,
                  seance: str = "") -> Optional[dict]:
    """La même question, déjà posée par cet élève : {tiroir, jours, q, diapo} — la plus récente ; None sinon."""
    maintenant = maintenant or datetime.now(timezone.utc)
    t = tiroirs(evenements, maintenant, seance)
    for nom in TIROIRS[:-1]:
        for e in t[nom]:
            if questions_repondues.meme_question(question, str(e.get("q") or "")):
                quand = _instant(e)
                jours = (jour_local(maintenant) - jour_local(quand)).days if quand else 0
                return {"tiroir": nom, "jours": max(0, jours), "q": e.get("q") or "", "diapo": e.get("diapo") or "",
                        "notion": e.get("notion") or ""}
    return None


def consigne_deja(deja: dict, quand_dit: str) -> str:
    """Il repose une question déjà répondue : le tuteur le sait, et ne refait pas tout comme la première fois."""
    if deja["tiroir"] == "seance":
        return (f" DÉJÀ RÉPONDU DANS CETTE SÉANCE : il a déjà posé cette question (« {_court(deja['q'], 80)} ») et tu y as "
                "répondu. Ne refais PAS l'explication comme si c'était la première fois : dis-le en une phrase (« هادي "
                "يالاه شفناها »), puis redonne l'essentiel en DEUX phrases, avec un AUTRE exemple que tout à l'heure.")
    return (f" DÉJÀ EXPLIQUÉ ({quand_dit}) : il a déjà posé cette question (« {_court(deja['q'], 80)} »). Ne fais pas "
            f"comme si c'était la première fois : commence par « هادي راه شفناها {quand_dit} », puis un rappel court en "
            "DEUX ou TROIS phrases (la règle, puis le piège), sans refaire toute l'explication.")


def _par_notion(evs: list[dict], n: int) -> list[str]:
    vus: "OrderedDict[str, int]" = OrderedDict()
    for e in evs:
        nom = e.get("notion") or e.get("diapo") or e.get("cours") or ""
        if nom:
            vus[nom] = vus.get(nom, 0) + 1
    return [f"{_court(k, 60)}" + (f" ({v} questions)" if v > 1 else "") for k, v in list(vus.items())[:n]]


def _par_cours(evs: list[dict], n: int) -> list[str]:
    vus: "OrderedDict[str, int]" = OrderedDict()
    for e in evs:
        nom = e.get("cours") or e.get("cours_id") or ""
        if nom:
            vus[nom] = vus.get(nom, 0) + int(e.get("n") or 1)
    return [f"{_court(k, 50)} ({v})" for k, v in list(vus.items())[:n]]


def bloc_prompt(evenements: Iterable[dict], maintenant: Optional[datetime] = None, seance: str = "") -> str:
    """Ce que le tuteur sait des questions de l'élève, du plus récent (détaillé) au plus ancien (résumé)."""
    t = tiroirs(evenements, maintenant, seance)
    if not any(t.values()):
        return ""
    lignes = ["MÉMOIRE DES QUESTIONS DE L'ÉLÈVE (par durée ; plus c'est ancien, plus c'est résumé). Reste dans le fil de "
              "cette séance ; une chose déjà répondue n'est jamais réexpliquée comme une nouveauté : tu dis que vous "
              "l'avez vue, et tu vas à l'essentiel."]
    if t["seance"]:
        lignes.append("• Cette séance (dans l'ordre) : " + " ; ".join(
            f"« {_court(e.get('q'), 70)} »" + (f" → {_court(e.get('diapo') or e.get('notion'), 40)}"
                                                if (e.get("diapo") or e.get("notion")) else "")
            for e in reversed(t["seance"][:MAX_SEANCE])))
    if t["jour"]:
        lignes.append("• Plus tôt aujourd'hui : " + " ; ".join(f"« {_court(e.get('q'), 60)} »" for e in t["jour"][:MAX_JOUR]))
    if t["hier"]:
        lignes.append("• Hier : " + " ; ".join(f"« {_court(e.get('q'), 50)} »" for e in t["hier"][:MAX_HIER]))
    if t["semaine"]:
        lignes.append("• Cette semaine (notions) : " + " ; ".join(_par_notion(t["semaine"], MAX_SEMAINE)))
    if t["mois"]:
        lignes.append("• Ce mois (cours, nombre de questions) : " + " ; ".join(_par_cours(t["mois"], MAX_MOIS)))
    if t["ancien"]:
        lignes.append("• Plus ancien (cours) : " + " ; ".join(_par_cours(t["ancien"], MAX_ANCIEN)))
    bloc = "\n".join(lignes)
    return bloc if len(bloc) <= MAX_CONSIGNE else bloc[:MAX_CONSIGNE - 1].rsplit(" ; ", 1)[0] + "…"
