"""Mémoire de la séance du mode libre (06/12/2026).

Demande de l'utilisateur : « j'ai demandé de retourner sur l'examen, il m'a ouvert un nouvel examen ; il doit avoir
une mémoire de tout ce qu'il a expliqué, ouvert, posé… comme un vrai prof, pour ne pas répéter une chose deux fois
ou rouvrir la même chose ».

Ce qu'elle retient, dans l'ordre : les sujets du national ouverts (avec la question où l'élève en est), les
exercices de la banque ouverts, les questions d'examen déjà expliquées. Elle sert à :
- rouvrir LE MÊME examen, à la même question, quand l'élève demande d'y revenir (sans nouvelle recherche) ;
- dire au tuteur ce qui a déjà été fait (bloc du prompt), pour qu'il ne le refasse pas.
"""
from __future__ import annotations

import re
from typing import Optional

# « retourner sur l'examen », « rja3 l'examen », « revenir à l'exercice », « نرجعو للامتحان »
_RETOUR = re.compile(
    r"(?:retour\w*|revien\w*|reven\w*|reprend\w*|rouvr\w*|n?rj[a3e]\w*|rje\w*|رجع\w*|نرجع\w*|ارجع\w*|عاود\w*)"
    r"[^.?!]{0,40}?"
    r"(?:exam\w*|l'?exercice|exo|bac|national|امتحان|الامتحان|تمرين|التمرين)",
    re.IGNORECASE)
# Le bouton jaune « Suite : <titre> » (LearningSession) : la suite de la MÊME explication, pas les suites numériques.
_SUITE = re.compile(r"^\s*suite\s*:", re.IGNORECASE)


def est_retour_examen(texte: Optional[str]) -> bool:
    return bool(texte and _RETOUR.search(texte))


def est_bouton_suite(texte: Optional[str]) -> bool:
    return bool(texte and _SUITE.match(texte))


#: (07/12/2026, prod) L'élève avait fermé l'examen de chimie, ouvert celui de SVT, puis dit à la voix « عاود شرح ليا
#: la question un ف l'examen » : le tuteur a réexpliqué la question 1 de CHIMIE. Une demande parlée n'était rattachée
#: à aucune question (seuls les boutons du panneau l'étaient) : le modèle prenait celle de l'historique.
_NUMEROS = {
    "1": 1, "un": 1, "une": 1, "premiere": 1, "première": 1, "اللولة": 1, "لولة": 1, "الأول": 1, "الاول": 1, "الأولى": 1, "الاولى": 1,
    "2": 2, "deux": 2, "deuxième": 2, "deuxieme": 2, "الثانية": 2, "التانية": 2, "الثاني": 2, "التاني": 2, "الثانيه": 2, "جوج": 2,
    "3": 3, "trois": 3, "troisième": 3, "troisieme": 3, "التالتة": 3, "الثالثة": 3, "التالت": 3, "الثالث": 3, "تلاتة": 3,
    "4": 4, "quatre": 4, "quatrième": 4, "الرابعة": 4, "ربعة": 4,
    "5": 5, "cinq": 5, "cinquième": 5, "الخامسة": 5, "خمسة": 5,
    "6": 6, "six": 6, "sixième": 6, "السادسة": 6, "ستة": 6,
    "7": 7, "sept": 7, "السابعة": 7, "8": 8, "huit": 8, "الثامنة": 8,
    "9": 9, "neuf": 9, "10": 10, "dix": 10, "11": 11, "onze": 11, "12": 12, "douze": 12,
}
_QUESTION_N = re.compile(r"(?:question|السؤال|سؤال)\s*(?:n°|numéro|numero|رقم)?\s*([\w\u0600-\u06FF]+)", re.IGNORECASE)
_QUESTION = re.compile(r"\bquestion\b|السؤال|سؤال", re.IGNORECASE)
_EXAMEN = re.compile(r"exam|امتحان|national|\bbac\b", re.IGNORECASE)
_SA_QUESTION = re.compile(r"question\s+(?:ديالك|ديالي|dyalek|dyali)|(?:ta|ma|votre)\s+question|سؤالك|سؤالي",
                          re.IGNORECASE)
_FERMER = re.compile(r"(?:ferm\w*|clos\w*|سد\w*|نسدو|سدي|خرج\w*\s+من)[^.?!؟]{0,25}?(?:l'?\s*examen|exam|امتحان)|"
                     r"(?:l'?\s*examen|exam|امتحان)[^.?!؟]{0,15}?(?:ferm\w*|مسدود)", re.IGNORECASE)


def numero_de_question(texte: Optional[str]) -> Optional[int]:
    for m in _QUESTION_N.finditer(texte or ""):
        n = _NUMEROS.get(m.group(1).lower())
        if n:
            return n
    return None


def parle_d_une_question_d_examen(texte: Optional[str]) -> bool:
    """« explique la question deux », « عاود شرح ليا la question un ف l'examen » ; pas « ta question »."""
    if not texte or not _QUESTION.search(texte) or _SA_QUESTION.search(texte):
        return False
    return numero_de_question(texte) is not None or bool(_EXAMEN.search(texte))


def est_fermeture_examen(texte: Optional[str]) -> bool:
    """« fermé l'examen », « نسدو l'examen » : fermer, jamais ouvrir un autre examen (07/12/2026, prod)."""
    return bool(texte and _FERMER.search(texte))


def _cle_examen(ex: dict) -> str:
    return f"{ex.get('exam_id', '')}|{ex.get('exercise_name') or ''}|{ex.get('part_name') or ''}"


def _libelle(ex: dict) -> str:
    return " ".join(str(x) for x in (ex.get("subject"), ex.get("year"), ex.get("session")) if x) + \
        (f" — {ex.get('exercise_name')}" if ex.get("exercise_name") else "")


#: (07/12/2026, l'utilisateur) « on a répondu à la question 1, il a corrigé, mais quand on est revenu à l'examen il
#: ne savait plus qu'on avait répondu à la première question : il doit avoir une mémoire de tout ce qui s'est passé
#: dans le mode libre courant et dans les modes libres déjà passés. » Chaque question d'examen jugée (dans la
#: conversation ou dans le panneau) est retenue ici et écrite au suivi de l'élève (événement « examen_question ») ;
#: une séance suivante la relit.
EVENEMENT_QUESTION = "examen_question"
_RESULTATS = {"correct": "juste", "partiel": "à moitié juste", "faux": "fausse"}


def cle_de_vue(view: dict) -> str:
    return f"{view.get('exam_id', '')}|{view.get('exercise_name') or ''}|{view.get('part_name') or ''}"


class MemoireSeance:
    def __init__(self) -> None:
        self.examens: list[dict] = []          # {cle, libelle, exercises, query, question (rang 0..n-1), total}
        self.exercices: list[dict] = []        # {id, titre}
        self.expliquees: list[str] = []        # « libellé — question k »
        # questions d'examen déjà faites : cle -> {numéro (1..n): {resultat, passee (séance d'avant)}}
        self.faites: dict[str, dict[int, dict]] = {}
        self.libelles: dict[str, str] = {}
        self.derniere_vue: Optional[dict] = None
        self.deck_vue: str = ""          # cours de la question affichée (câblage), pour la reconnaître hors panneau

    # ── questions faites ──
    def question_faite(self, view: Optional[dict], resultat: str, passee: bool = False) -> Optional[dict]:
        """Une question d'examen jugée : retenue (la dernière note l'emporte). Renvoie l'événement à écrire."""
        if not isinstance(view, dict) or not view.get("exam_id"):
            return None
        n = view.get("question_number")
        if not isinstance(n, int) or n < 1:
            return None
        cle = cle_de_vue(view)
        libelle = _libelle(view)
        self.libelles[cle] = libelle
        self.faites.setdefault(cle, {})[n] = {"resultat": resultat, "passee": passee}
        return {"evenement": EVENEMENT_QUESTION, "cle": cle, "libelle": libelle, "question": n,
                "total": view.get("question_total"), "resultat": resultat}

    def charger_passe(self, evenements) -> int:
        """Les questions faites lors des séances précédentes (suivi de l'élève)."""
        k = 0
        for e in evenements or []:
            if e.get("evenement") != EVENEMENT_QUESTION or not e.get("cle"):
                continue
            n = e.get("question")
            if not isinstance(n, int):
                continue
            self.libelles.setdefault(e["cle"], e.get("libelle") or e["cle"])
            self.faites.setdefault(e["cle"], {})[n] = {"resultat": e.get("resultat", ""), "passee": True}
            k += 1
        return k

    def prochaine(self, cle: str, total: int, depuis: int = 0) -> int:
        """Rang (0..n-1) de la première question pas encore faite, à partir de `depuis`."""
        faites = self.faites.get(cle) or {}
        for i in range(max(0, depuis), max(total, 1)):
            if (i + 1) not in faites:
                return i
        return max(0, min(depuis, total - 1))

    # ── ce qui s'ouvre ──
    def examen_ouvert(self, exercises: list, query: str = "") -> None:
        if not exercises:
            return
        ex = exercises[0]
        cle = _cle_examen(ex)
        deja = self.examen(cle)
        if deja:
            self.examens.remove(deja)
        total = len(ex.get("questions") or [])
        depart = (deja or {}).get("question", ex.get("question_depart") or 0)
        if not deja and self.faites.get(cle):
            depart = self.prochaine(cle, total, depart)     # déjà travaillé (cette séance ou une d'avant)
        self.examens.append({
            "cle": cle, "libelle": _libelle(ex), "exercises": exercises, "query": query,
            "question": depart, "total": total,
        })

    def vue(self, view: dict) -> None:
        """Le panneau dit quelle question est affichée : on la retient pour y revenir."""
        if not isinstance(view, dict) or not view.get("exam_id"):
            return
        cle = f"{view.get('exam_id', '')}|{view.get('exercise_name') or ''}|{view.get('part_name') or ''}"
        e = self.examen(cle) or next((x for x in reversed(self.examens)
                                      if x["cle"].startswith(f"{view.get('exam_id')}|{view.get('exercise_name') or ''}|")),
                                     None)
        n = view.get("question_number")
        if e and isinstance(n, int) and n >= 1:
            e["question"] = min(n - 1, max(0, e["total"] - 1))
        self.derniere_vue = dict(view)

    def exercice_ouvert(self, ident: str, titre: str = "") -> None:
        self.exercices = [x for x in self.exercices if x["id"] != ident] + [{"id": ident, "titre": titre}]

    def question_expliquee(self, view: Optional[dict]) -> None:
        if not isinstance(view, dict) or not view.get("exam_id"):
            return
        ex = {"subject": view.get("subject"), "year": view.get("year"), "session": view.get("session"),
              "exercise_name": view.get("exercise_name")}
        cle = f"{_libelle(ex)} — question {view.get('question_number', '?')}"
        if cle not in self.expliquees:
            self.expliquees.append(cle)

    # ── ce qu'on retrouve ──
    def examen(self, cle: str) -> Optional[dict]:
        return next((e for e in self.examens if e["cle"] == cle), None)

    def dernier_examen(self) -> Optional[dict]:
        return self.examens[-1] if self.examens else None

    def vue_question(self, n: Optional[int] = None, cle: Optional[str] = None) -> Optional[dict]:
        """La vue (comme celle du panneau) de la question n (1..) de l'examen `cle`, ou du dernier examen ouvert ;
        sans numéro : la question où l'élève en est."""
        e = (self.examen(cle) if cle else None) or self.dernier_examen()
        if not e or not e.get("exercises"):
            return None
        ex = e["exercises"][0]
        qs = ex.get("questions") or []
        if not qs:
            return None
        i = (n - 1) if isinstance(n, int) and 1 <= n <= len(qs) else min(e["question"], len(qs) - 1)
        q = qs[i]
        return {
            "exam_id": ex.get("exam_id"), "subject": ex.get("subject"), "year": ex.get("year"),
            "session": ex.get("session"), "exam_title": ex.get("exam_label"),
            "exercise_name": ex.get("exercise_name") or "", "part_name": ex.get("part_name") or "",
            "topic": ex.get("topic") or "",
            "exercise_context": "\n\n".join(x for x in (ex.get("exercise_context") or "", q.get("intro_partie") or "")
                                             if x)[:1500],
            "question_index": q.get("question_index"), "question_number": i + 1, "question_total": len(qs),
            "question_content": str(q.get("content") or "")[:1500],
            "question_correction": str(q.get("correction") or "")[:1500],
            "question_points": q.get("points") or 0, "question_type": q.get("type") or "open",
            "previous_questions": [str(x.get("content") or "")[:200] for x in qs[:i]],
        }

    def message_reouverture(self) -> Optional[dict]:
        """Le message `exam_exercise` qui rouvre le dernier examen, à la question où l'élève en était."""
        e = self.dernier_examen()
        if not e:
            return None
        # la question où il en était est déjà faite : la suivante
        if (e["question"] + 1) in (self.faites.get(e["cle"]) or {}):
            e["question"] = self.prochaine(e["cle"], e["total"], e["question"])
        exercises = [dict(x) for x in e["exercises"]]
        exercises[0]["question_depart"] = e["question"]
        return {"type": "exam_exercise", "exercises": exercises, "query": e["query"], "reouverture": True}

    def _faites_txt(self, cle: str) -> str:
        f = self.faites.get(cle) or {}
        if not f:
            return ""
        return ", ".join(f"{n} ({_RESULTATS.get(v['resultat'], v['resultat'])}"
                         f"{', séance précédente' if v.get('passee') else ''})" for n, v in sorted(f.items()))

    def bloc_prompt(self, rouvert: bool = False) -> str:
        if not (self.examens or self.exercices or self.expliquees or self.faites):
            return ""
        lignes = ["## Mémoire de la séance (ce qui a DÉJÀ été fait — ne le refais pas, ne le rouvre pas)"]
        vus = set()
        for e in self.examens[-5:]:
            vus.add(e["cle"])
            faites = self._faites_txt(e["cle"])
            lignes.append(f"- Sujet du national ouvert : {e['libelle']} (l'élève en est à la question "
                          f"{e['question'] + 1}/{e['total'] or '?'})"
                          + (f" ; questions DÉJÀ répondues et corrigées : {faites}" if faites else ""))
        for cle in [c for c in self.faites if c not in vus][-5:]:
            lignes.append(f"- Examen travaillé avant : {self.libelles.get(cle, cle)} ; questions déjà faites : "
                          f"{self._faites_txt(cle)}")
        for x in self.exercices[-5:]:
            lignes.append(f"- Exercice de la banque ouvert : {x['id']} « {x['titre']} »")
        for q in self.expliquees[-8:]:
            lignes.append(f"- Déjà expliqué : {q}")
        if rouvert:
            e = self.dernier_examen()
            autres = [x["libelle"] for x in self.examens[:-1] if x["libelle"] != e["libelle"]]
            if autres:
                lignes.append(f"\nL'examen ouvert est « {e['libelle']} » ; les autres ({' ; '.join(autres[-3:])}) sont "
                              "FERMÉS : n'en parle pas, ne prends pas leurs questions.")
            lignes.append(f"\nL'élève demande de REVENIR à l'examen : « {e['libelle']} » vient d'être ROUVERT à la "
                          f"question {e['question'] + 1}. N'émets AUCUNE balise <exam_exercise> ni <exercice> : "
                          "reprends là où vous en étiez, en une ou deux phrases. Une question déjà répondue n'est "
                          "PAS à refaire : dis-le (« la question un, déjà درناها ») et passe à la suivante.")
        else:
            lignes.append("Si l'élève veut revenir à un examen ou un exercice déjà ouvert, ne cherche pas un autre "
                          "sujet ; ne réexplique pas une question déjà expliquée sauf s'il le demande (alors autrement).")
        return "\n".join(lignes)
