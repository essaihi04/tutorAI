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


def _cle_examen(ex: dict) -> str:
    return f"{ex.get('exam_id', '')}|{ex.get('exercise_name') or ''}|{ex.get('part_name') or ''}"


def _libelle(ex: dict) -> str:
    return " ".join(str(x) for x in (ex.get("subject"), ex.get("year"), ex.get("session")) if x) + \
        (f" — {ex.get('exercise_name')}" if ex.get("exercise_name") else "")


class MemoireSeance:
    def __init__(self) -> None:
        self.examens: list[dict] = []          # {cle, libelle, exercises, query, question (rang 0..n-1), total}
        self.exercices: list[dict] = []        # {id, titre}
        self.expliquees: list[str] = []        # « libellé — question k »

    # ── ce qui s'ouvre ──
    def examen_ouvert(self, exercises: list, query: str = "") -> None:
        if not exercises:
            return
        ex = exercises[0]
        cle = _cle_examen(ex)
        deja = self.examen(cle)
        if deja:
            self.examens.remove(deja)
        self.examens.append({
            "cle": cle, "libelle": _libelle(ex), "exercises": exercises, "query": query,
            "question": (deja or {}).get("question", ex.get("question_depart") or 0),
            "total": len(ex.get("questions") or []),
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

    def message_reouverture(self) -> Optional[dict]:
        """Le message `exam_exercise` qui rouvre le dernier examen, à la question où l'élève en était."""
        e = self.dernier_examen()
        if not e:
            return None
        exercises = [dict(x) for x in e["exercises"]]
        exercises[0]["question_depart"] = e["question"]
        return {"type": "exam_exercise", "exercises": exercises, "query": e["query"], "reouverture": True}

    def bloc_prompt(self, rouvert: bool = False) -> str:
        if not (self.examens or self.exercices or self.expliquees):
            return ""
        lignes = ["## Mémoire de la séance (ce qui a DÉJÀ été fait — ne le refais pas, ne le rouvre pas)"]
        for e in self.examens[-5:]:
            lignes.append(f"- Sujet du national ouvert : {e['libelle']} (l'élève en est à la question "
                          f"{e['question'] + 1}/{e['total'] or '?'})")
        for x in self.exercices[-5:]:
            lignes.append(f"- Exercice de la banque ouvert : {x['id']} « {x['titre']} »")
        for q in self.expliquees[-8:]:
            lignes.append(f"- Déjà expliqué : {q}")
        if rouvert:
            e = self.dernier_examen()
            lignes.append(f"\nL'élève demande de REVENIR à l'examen : « {e['libelle']} » vient d'être ROUVERT à la "
                          f"question {e['question'] + 1}. N'émets AUCUNE balise <exam_exercise> ni <exercice> : "
                          "reprends là où vous en étiez, en une ou deux phrases.")
        else:
            lignes.append("Si l'élève veut revenir à un examen ou un exercice déjà ouvert, ne cherche pas un autre "
                          "sujet ; ne réexplique pas une question déjà expliquée sauf s'il le demande (alors autrement).")
        return "\n".join(lignes)
