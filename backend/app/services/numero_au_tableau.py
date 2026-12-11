"""Le numéro de la question et de l'exercice sur le tableau du tuteur (11/12/2026, l'utilisateur).

« Il doit aussi écrire le numéro de la réponse et l'exercice ; et si c'est un exercice d'examen à corriger dans son
propre tableau, il ajoute l'année et la session. » Le tuteur corrigeait une question d'un sujet sur son tableau sous un
titre libre (« Calcul de la demi-vie ») : l'élève ne savait plus de quelle question il s'agissait, ni de quel sujet.

Ici, la référence est calculée par la séance d'après le panneau affiché à l'élève (jamais devinée par le modèle), mise
dans la consigne, puis REMISE en tête du titre du tableau si le modèle l'a oubliée.
"""
from __future__ import annotations

import json
import re
from typing import Optional

_UI = re.compile(r"<ui>(.*?)</ui>", re.S)
_TABLEAUX = {"show_board", "show_live"}


def reference(vue: Optional[dict]) -> str:
    """« National 2022 Normale — Exercice 2 — Question 1-1 », d'après l'examen ou l'exercice affiché ; "" sinon."""
    if not isinstance(vue, dict):
        return ""
    annee = str(vue.get("year") or "").strip()
    session = str(vue.get("session") or "").strip().capitalize()
    idx = vue.get("exercise_index")
    exercice = str(vue.get("exercise_name") or "").strip() or (f"Exercice {idx + 1}" if isinstance(idx, int) else "")
    q = vue.get("question_number")
    question = f"Question {q}" if q not in (None, "") else ""
    sujet = " ".join(x for x in ("National" if annee else "", annee, session if annee else "") if x)
    return " — ".join(x for x in (sujet, exercice[:60], question) if x)


def consigne(vue: Optional[dict]) -> str:
    ref = reference(vue)
    if not ref:
        return ""
    q = (vue or {}).get("question_number")
    numero = f"« {q} : … »" if q not in (None, "") else "son numéro"
    return (f"\nTABLEAU — si tu écris sur ton tableau (correction, méthode, calcul), son TITRE commence par « {ref} », "
            f"et la réponse écrite commence par {numero}. Tu dis aussi ce numéro au début de ta réponse. Tu ne changes "
            "ni l'année, ni la session, ni le numéro.\n")


def _porte_deja(titre: str, vue: dict) -> bool:
    t = (titre or "").lower()
    q = str(vue.get("question_number") or "").lower()
    annee = str(vue.get("year") or "")
    return bool((not q or re.search(rf"(?<![\w.-]){re.escape(q)}(?![\w-])", t)) and (not annee or annee in t)
                and (q or annee))


def numeroter(reponse: str, vue: Optional[dict]) -> str:
    """La réponse du tuteur, où le titre de chaque tableau porte la référence de la question affichée."""
    ref = reference(vue)
    if not ref or "<ui>" not in (reponse or ""):
        return reponse

    def refaire(m: re.Match) -> str:
        try:
            donnees = json.loads(m.group(1))
        except (ValueError, TypeError):
            return m.group(0)
        change = False
        for a in (donnees.get("actions") or []) if isinstance(donnees, dict) else []:
            if not isinstance(a, dict) or a.get("action") not in _TABLEAUX or not isinstance(a.get("payload"), dict):
                continue
            p = a["payload"]
            titre = str(p.get("title") or "")
            if _porte_deja(titre, vue):
                continue
            nouveau = f"{ref} : {titre}" if titre.strip() else ref
            p["title"] = nouveau
            for ligne in p.get("lines") or []:
                if isinstance(ligne, dict) and ligne.get("type") == "title":
                    if not _porte_deja(str(ligne.get("content") or ""), vue):
                        ligne["content"] = f"{ref} : {ligne.get('content') or ''}".rstrip(" :")
                    break
            change = True
        return f"<ui>{json.dumps(donnees, ensure_ascii=False)}</ui>" if change else m.group(0)

    return _UI.sub(refaire, reponse)
