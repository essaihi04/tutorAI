"""Fiche des sujets du national : pour chaque matière, chaque année et chaque session, ce qui est tombé.

07/12/2026 (l'utilisateur, essai en prod) : « je lui parle du national 2026 session normale, il n'a pas pu le
ramener » ; « je lui demande un exercice du bac où la notion de ce sujet est en première partie (restitution) : il doit
savoir quelle matière est faite dans chaque année et chaque session, normale ou rattrapage, dans toutes les
matières ». Le tuteur répondait « je n'ai pas le sujet de 2026 » et « le national n'a pas de QCM », alors que les deux
sessions de 2026 sont dans la banque, avec leur restitution (QCM, définitions, vrai/faux, association).

Sources : data/exams (types des questions de la restitution) et data/examens_cablage.json (chapitre et notions de
chaque exercice et de chaque question de restitution).
"""
from __future__ import annotations

import json
import logging
import re
import unicodedata
from pathlib import Path
from typing import Optional

_log = logging.getLogger(__name__)
_DATA = Path(__file__).resolve().parents[2] / "data"

_NOM_MATIERE = {"svt": "SVT", "pc": "Physique-Chimie", "maths": "Mathématiques"}
_MATIERE_DU_SUJET = {"svt": "svt", "physique": "pc", "physique-chimie": "pc", "chimie": "pc", "pc": "pc",
                     "mathematiques": "maths", "maths": "maths"}

_CACHE: dict = {"sig": None, "fiche": None}


def _sans_accents(t: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", t or "") if unicodedata.category(c) != "Mn").lower()


# ── année, session, partie dites par l'élève ───────────────────────────────────────────────────────────────────

_UNITES = {"dix": 10, "onze": 11, "douze": 12, "treize": 13, "quatorze": 14, "quinze": 15, "seize": 16,
           "dix-sept": 17, "dix sept": 17, "dix-huit": 18, "dix huit": 18, "dix-neuf": 19, "dix neuf": 19,
           "vingt": 20, "vingt et un": 21, "vingt-et-un": 21, "vingt et une": 21}
for _i, _m in enumerate(["deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"], start=2):
    _UNITES[f"vingt-{_m}"] = 20 + _i
    _UNITES[f"vingt {_m}"] = 20 + _i
_ANNEE_MOTS = re.compile(r"deux[ -]mille[ -](" + "|".join(sorted((re.escape(k) for k in _UNITES), key=len, reverse=True))
                         + r")\b")
_ANNEE_CHIFFRES = re.compile(r"(?<!\d)(20[0-4]\d)(?!\d)")
# 07/12/2026 (prod) : « ألفين وستة وعشرين », « الفين و تسعطاش » — l'année dite en darija.
_AR_UNITES = {"واحد": 1, "جوج": 2, "زوج": 2, "اثنين": 2, "ثنين": 2, "تلاتة": 3, "ثلاثة": 3, "تلاثة": 3,
              "ربعة": 4, "أربعة": 4, "اربعة": 4, "خمسة": 5, "ستة": 6, "سبعة": 7, "تمنية": 8, "ثمانية": 8,
              "تسعة": 9, "تسعود": 9}
_AR_DIZAINES = {"عشرة": 10, "حداش": 11, "طناش": 12, "تناش": 12, "تلطاش": 13, "ربعطاش": 14, "خمسطاش": 15,
                "سطاش": 16, "سبعطاش": 17, "تمنطاش": 18, "تسعطاش": 19}
_ALFIN = r"(?:ألفين|الفين|إلفين|ألفان)\s*و\s*"
_ANNEE_AR = re.compile(
    _ALFIN + r"(?:(?P<u>" + "|".join(_AR_UNITES) + r")\s*و\s*عشرين|(?P<v>عشرين)|(?P<d>" + "|".join(_AR_DIZAINES) + r"))")


def _annee_darija(texte: str) -> int | None:
    m = _ANNEE_AR.search(texte or "")
    if not m:
        return None
    if m.group("u"):
        return 2020 + _AR_UNITES[m.group("u")]
    if m.group("v"):
        return 2020
    return 2000 + _AR_DIZAINES[m.group("d")]
_RATTRAPAGE = re.compile(r"rattrap|استدراك|ستدراك|الدورة الاستدراكية")
_NORMALE = re.compile(r"\bnormale?s?\b|العادية|عادية|الدورة العادية")
_PARTIE_1 = re.compile(r"premi[eè]re? partie|partie (1|une|un)\b|part 1|restitution|\bqcm\b|vrai[ -]ou[ -]faux|"
                       r"vrai/faux|la partie (اللولة|الأولى|الاولى|لولة)|الجزء (الأول|الاول|اللول)|الجزء 1|"
                       r"(البارتي|لبارتي) (اللولة|لولة|الأولى)")
_PARTIE_2 = re.compile(r"deuxi[eè]me partie|seconde partie|partie (2|deux)\b|part 2|raisonnement scientifique|"
                       r"la partie (التانية|الثانية|تانية)|الجزء (الثاني|التاني)|الجزء 2")


def annee_session_partie(texte: str) -> dict:
    """{'annee': 2026|None, 'session': 'Normale'|'Rattrapage'|None, 'partie': 'part1'|'part2'|None}"""
    from app.services.lexique_ia import traduire_examen
    texte = traduire_examen(texte or "")          # « السنة الفارطة » → le dernier national (data/lexique_ia.json)
    t = _sans_accents(texte)
    brut = (texte or "").lower()
    annee = None
    m = _ANNEE_CHIFFRES.search(t)
    if m:
        annee = int(m.group(1))
    else:
        m = _ANNEE_MOTS.search(t)
        if m:
            annee = 2000 + _UNITES[m.group(1)]
        else:
            annee = _annee_darija(texte)
    session = "Rattrapage" if _RATTRAPAGE.search(t) or _RATTRAPAGE.search(brut) else (
        "Normale" if _NORMALE.search(t) or _NORMALE.search(brut) else None)
    partie = "part1" if (_PARTIE_1.search(t) or _PARTIE_1.search(brut)) else (
        "part2" if (_PARTIE_2.search(t) or _PARTIE_2.search(brut)) else None)
    return {"annee": annee, "session": session, "partie": partie}


_ANNEE_MOTS_I = re.compile(_ANNEE_MOTS.pattern, re.IGNORECASE)
_SESSION_I = re.compile(r"\b(?:session\s+)?(?:normale?s?|rattrapage)\b|الدورة العادية|الدورة الاستدراكية|العادية|"
                        r"استدراك\w*", re.IGNORECASE)


def sans_annee_session(texte: str) -> str:
    """La phrase sans l'année ni la session (« deux mille vingt-six, normale », « 2026 rattrapage »).

    07/12/2026 (prod, l'utilisateur) : « dans l'examen de deux mille vingt-six, normal » pendant les limites ouvrait le
    cours de chimie « transformations dans les DEUX sens » — le « deux » de l'année, rapproché comme une notion — puis
    un examen de physique. Une année ou une session ne désigne aucune notion : on les retire avant tout rapprochement."""
    t = _ANNEE_MOTS_I.sub(" ", texte or "")
    t = _ANNEE_CHIFFRES.sub(" ", t)
    t = _ANNEE_AR.sub(" ", t)
    t = _SESSION_I.sub(" ", t)
    return re.sub(r"\s+", " ", t).strip()


#: (07/12/2026, campagne des 66 examens) les mots qui désignent un sujet du national
# 08/12/2026 : « sujet » seul n'en est plus un : le bouton « Exercice … sur le SUJET en cours » ouvrait un examen au hasard
_MOT_SUJET = re.compile(r"\b(examens?|exam|national|nationale)\b|\bsujets? (?:du |de |d'|de l'|d’)?(?:bac|examen|annee)\b|امتحان|الامتحان|لامتحان|الوطني|ليكزامان|لكزامان")
_MOT_BAC = re.compile(r"\bbac\b|باك|الباك")
_SESSION = re.compile(r"\bnormale?\b|rattrap|العادية|الاستدراكية|استدراك")


def demande_de_sujet(texte: str) -> bool:
    """L'élève demande un sujet du national : « examen SVT 2019 », « بغيت امتحان الفيزياء ديال 2026 », « le bac SVT
    deux mille vingt-cinq normal ». Un mot du bac seul (« c'est au bac ? ») ne suffit pas : il faut une année ou une
    session avec lui. « exercice » seul non plus : c'est la banque d'exercices."""
    from app.services.lexique_ia import traduire_examen
    texte = traduire_examen(texte or "")
    t = _sans_accents(texte or "")
    brut = (texte or "").lower()
    cible = annee_session_partie(texte or "")
    if _MOT_SUJET.search(t) or _MOT_SUJET.search(brut):
        return True
    if (_MOT_BAC.search(t) or _MOT_BAC.search(brut)) and (cible["annee"] or cible["session"]):
        return True
    if cible["annee"] and len(t.split()) <= 8:
        from app.services.demande_examen import matiere    # (17/12/2026) « SVT 2024 », « عطيني exercice 2 ديال PC 2024 »
        if matiere(texte):
            return True
    return bool(cible["annee"] and (_SESSION.search(t) or _SESSION.search(brut)))


# ── la fiche ───────────────────────────────────────────────────────────────────────────────────────────────────

def _type_restitution(q: dict) -> str:
    t = str(q.get("type") or "")
    if t == "qcm":
        return "QCM"
    if t == "vrai_faux":
        return "vrai/faux"
    if t == "association":
        return "association"
    contenu = _sans_accents(str(q.get("content") or ""))
    if contenu.lstrip("ivx.- ").startswith("defini") or "definir" in contenu[:60]:
        return "définitions"
    return "question de cours"


def _signature() -> tuple:
    fichiers = [_DATA / "examens_cablage.json", _DATA / "exams" / "index.json"]
    try:
        return tuple(p.stat().st_mtime for p in fichiers)
    except OSError:
        return ()


def fiche() -> dict:
    """{matiere: [{'annee', 'session', 'exam_id', 'restitution': [{'type','chapitre','titre','notions'}],
    'exercices': [{'nom','chapitre','titre','notions'}]}]} — sessions de la plus récente à la plus ancienne."""
    sig = _signature()
    if _CACHE["fiche"] is not None and _CACHE["sig"] == sig:
        return _CACHE["fiche"]
    out: dict[str, list[dict]] = {}
    try:
        cab = json.loads((_DATA / "examens_cablage.json").read_text(encoding="utf-8"))
        index = json.loads((_DATA / "exams" / "index.json").read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        _log.warning(f"[Sujets national] fiche non construite : {e}")
        _CACHE.update(sig=sig, fiche={})
        return {}
    titres = {k: re.sub(r"\s*\(.*?\)", "", (v or {}).get("titre") or k).strip()
              for k, v in (cab.get("chapitres") or {}).items()}
    par_examen: dict[str, list[dict]] = {}
    for e in cab.get("exercices") or []:
        par_examen.setdefault(e.get("exam_id"), []).append(e)
    for meta in index:
        matiere = _MATIERE_DU_SUJET.get(_sans_accents(str(meta.get("subject") or "")))
        if not matiere:
            continue
        # types des questions de la restitution, dans l'ordre (sous-questions comprises)
        types: list[str] = []
        try:
            ex = json.loads((_DATA / "exams" / meta["path"] / "exam.json").read_text(encoding="utf-8"))
            for p in ex.get("parts") or []:
                nom = _sans_accents(str(p.get("name") or p.get("title") or ""))
                if "restitution" in nom or nom.startswith("premiere partie"):
                    for q in p.get("questions") or []:
                        types.append(_type_restitution(q))
        except (OSError, json.JSONDecodeError, KeyError):
            pass
        unites = par_examen.get(meta.get("id"), [])
        restit, exos = [], []
        for u in unites:
            ch = u.get("chapitre") or ""
            entree = {"chapitre": ch, "titre": titres.get(ch, ch), "notions": list(u.get("notions") or [])[:5],
                      "competence": u.get("competence_principale")}
            if u.get("type") == "restitution":
                restit.append(entree)
            else:
                nom = str(u.get("exercise_name") or "").split(" — ")[0].strip()
                entree["nom"] = re.sub(r"\s*-\s*Sujet \d+", "", nom) or "Exercice"
                exos.append(entree)
        out.setdefault(matiere, []).append({
            "annee": meta.get("year"), "session": meta.get("session"), "exam_id": meta.get("id"),
            "types_restitution": list(dict.fromkeys(types)), "restitution": restit, "exercices": exos})
    for v in out.values():
        v.sort(key=lambda s: (s["annee"] or 0, s["session"] == "Normale"), reverse=True)
    _CACHE.update(sig=sig, fiche=out)
    return out


def session(matiere: str, annee: int, session_: str) -> Optional[dict]:
    for s in fiche().get(matiere, []):
        if s["annee"] == annee and s["session"] == session_:
            return s
    return None


def _ligne(s: dict, chapitre: str = "") -> str:
    abrev = "N" if s["session"] == "Normale" else "R"
    morceaux = []
    if s["restitution"] or s["types_restitution"]:
        chap = list(dict.fromkeys(r["titre"] for r in s["restitution"]))
        types = ", ".join(s["types_restitution"]) or "questions de cours"
        morceaux.append(f"P1 restitution ({types}) : " + " ; ".join(chap[:3]))
    for e in s["exercices"]:
        marque = " ◀" if chapitre and e["chapitre"] == chapitre else ""
        morceaux.append(f"{e['nom']} : {e['titre']}{marque}")
    return f"{s['annee']} {abrev} — " + " | ".join(morceaux)


def par_chapitre(matiere: str) -> list[dict]:
    """Chaque chapitre de la matière : combien de sessions l'ont fait tomber, et où (P1 restitution, P2 exercice)."""
    vus: dict[str, dict] = {}
    for s in fiche().get(matiere) or []:
        ab = f"{s['annee']} {'N' if s['session'] == 'Normale' else 'R'}"
        for r in s["restitution"]:
            d = vus.setdefault(r["chapitre"], {"chapitre": r["chapitre"], "titre": r["titre"], "p1": [], "ex": []})
            if ab not in d["p1"]:
                d["p1"].append(ab)
        for e in s["exercices"]:
            d = vus.setdefault(e["chapitre"], {"chapitre": e["chapitre"], "titre": e["titre"], "p1": [], "ex": []})
            if ab not in d["ex"]:
                d["ex"].append(ab)
    for d in vus.values():
        d["sessions"] = len(set(d["p1"]) | set(d["ex"]))
    return sorted(vus.values(), key=lambda d: -d["sessions"])


_PARLE_DU_NATIONAL = re.compile(
    r"\b(bac|national|nationale|examen|exam|session|normale|rattrapage|restitution|qcm|partie)\b|20[12]\d|"
    r"deux[ -]mille|باك|الوطني|امتحان|الدورة|عادية|استدراك|الجزء|البارتي|لبارتي", re.IGNORECASE)


def _mots_du_national() -> set:
    from app.services import banque
    return set(banque.mots(
        "bac national nationale examen exam session sessions normale normal rattrapage partie parties premiere "
        "deuxieme restitution qcm vrai faux exercice exercices question questions sujet sujets annee annees fois "
        "deux mille dix onze douze treize quatorze quinze seize sept huit neuf vingt un une trois quatre cinq six"))


MOTS_DU_NATIONAL = _mots_du_national()


def parle_du_national(texte: str) -> bool:
    return bool(_PARLE_DU_NATIONAL.search(_sans_accents(texte)) or _PARLE_DU_NATIONAL.search(texte or ""))


def bloc_prompt(matiere: str, chapitre: str = "", demande: str = "") -> str:
    """La fiche de la matière, pour le tuteur : ce qui est tombé à chaque session, et où tombe le chapitre en cours."""
    sessions = fiche().get(matiere) or []
    if not sessions:
        return ""
    nom = _NOM_MATIERE.get(matiere, matiere)
    lignes = [_ligne(s, chapitre) for s in sessions]
    vise = annee_session_partie(demande)
    txt = [f"\n── FICHE DES SUJETS DU NATIONAL ({nom}) : TOUS ces sujets sont dans la banque, tu peux les ouvrir "
           "(N = normale, R = rattrapage" + (", ◀ = chapitre en cours" if chapitre else "") + ") :"]
    txt += lignes
    nb = len(sessions)
    txt.append(f"PAR CHAPITRE (sur {nb} sessions, de {sessions[-1]['annee']} à {sessions[0]['annee']}) : "
               "nombre de sessions où il est tombé, puis les sessions")
    for d in par_chapitre(matiere):
        if not d["chapitre"]:
            continue
        marque = " ◀" if chapitre and d["chapitre"] == chapitre else ""
        ligne = f"• {d['titre']}{marque} : {d['sessions']}/{nb} — exercice : {', '.join(d['ex']) or 'jamais'}"
        if matiere == "svt":
            ligne += f" ; restitution : {', '.join(d['p1']) or 'jamais'}"
        txt.append(ligne)
    if chapitre:
        p1 = [f"{s['annee']} {'N' if s['session'] == 'Normale' else 'R'}" for s in sessions
              if any(r["chapitre"] == chapitre for r in s["restitution"])]
        p2 = [f"{s['annee']} {'N' if s['session'] == 'Normale' else 'R'}" for s in sessions
              if any(e["chapitre"] == chapitre for e in s["exercices"])]
        if p1 or p2:
            txt.append(f"Chapitre en cours au national : en restitution (P1) {', '.join(p1) or 'jamais'} ; "
                       f"en exercice (P2) {', '.join(p2) or 'jamais'}.")
    if matiere == "svt":
        txt.append("La SVT a TOUJOURS une première partie « Restitution des connaissances » (5 points) avec QCM, "
                   "définitions, vrai/faux, associations : ne dis jamais que le national n'a pas de QCM.")
    txt.append("Combien de fois, quelles années, quelle partie : réponds avec CES chiffres (nombres en mots "
               "français). Un exercice où ce chapitre est tombé : ouvre une session de la liste avec la balise.")
    txt.append("Pour ouvrir un sujet précis, ajoute l'année, la session et la partie dans la balise : "
               "<exam_exercise>notions | 2026 normale partie 1</exam_exercise>. Ne dis JAMAIS que tu n'as pas un "
               "sujet de cette liste ; cite seulement ce qui y est écrit.")
    if vise["annee"]:
        s = session(matiere, vise["annee"], vise["session"] or "Normale")
        if s is None:
            txt.append(f"L'élève demande {vise['annee']} : ce sujet n'est PAS dans la banque, dis-le simplement.")
    return "\n".join(txt) + " ──"
