"""Une question corrigée dans la page des examens entre dans le dossier de l'élève (09/12/2026, l'utilisateur :
« câbler le mode libre avec tous les autres modes : cours, exercices et examens »).

Avant, la page des examens gardait ses notes pour elle : le tuteur du mode libre proposait un sujet du national déjà
fait, et une question ratée à l'examen ne changeait rien aux compétences du cours.

Deux événements, au format que le mode libre et le mode cours lisent déjà (`suivi_acquis`) :
  - « examen_question » (`memoire_seance`) : la question est FAITE — le mode libre ne repropose pas ce sujet et sait
    où l'élève en est ;
  - une réponse sur la compétence du cours, seulement quand le câblage dit sans doute laquelle : une question de
    restitution (câblée une par une), ou un exercice câblé sur UNE seule compétence. Un exercice qui touche plusieurs
    compétences n'en accuse aucune : on ne sait pas laquelle la question vise.
"""
from __future__ import annotations

from typing import Optional

from app.services import examens_cablage
from app.services.memoire_seance import EVENEMENT_QUESTION

SEUIL_JUSTE, SEUIL_MOITIE = 0.8, 0.4


def _resultat(score: float, points_max: float) -> Optional[str]:
    if not points_max or points_max <= 0:
        return None
    part = max(0.0, min(1.0, score / points_max))
    return "juste" if part >= SEUIL_JUSTE else "à moitié juste" if part >= SEUIL_MOITIE else "fausse"


def evenements(exam: Optional[dict], question_index: int, score: float, points_max: float,
               exam_id: str = "") -> list[dict]:
    """Les événements à écrire au suivi pour cette question corrigée ([] : rien de sûr à écrire)."""
    questions = (exam or {}).get("questions") or []
    if not 0 <= question_index < len(questions):
        return []
    resultat = _resultat(float(score or 0), float(points_max or 0))
    if resultat is None:
        return []
    q = questions[question_index]
    exam_id = str(exam_id or exam.get("id") or exam.get("exam_id") or "")
    exercice, partie = q.get("exercise") or "", q.get("part") or ""
    if not exam_id:
        return []
    cle = f"{exam_id}|{exercice}|{partie}"
    freres = [i for i, x in enumerate(questions) if (x.get("exercise") or "") == exercice and (x.get("part") or "") == partie]
    libelle = " ".join(str(x) for x in (exam.get("subject"), exam.get("year"), exam.get("session")) if x) + (
        f" — {exercice}" if exercice else "")
    out = [{"evenement": EVENEMENT_QUESTION, "cle": cle, "libelle": libelle, "question": freres.index(question_index) + 1,
            "total": len(freres), "resultat": resultat, "source": "page_examen"}]
    c = examens_cablage.cablage()
    unite = c.entrees.get(examens_cablage.cle_unite(exam_id, exercice or None, partie or None, question_index)) if c else None
    if unite:
        comps = [str(x) for x in unite.get("competences") or [] if "/" in str(x)]
        visee = (unite.get("competence_principale") if not exercice else None) or (comps[0] if len(comps) == 1 else None)
        if visee and "/" in str(visee):
            deck, comp = str(visee).split("/", 1)
            out.append({
                "deck_id": deck, "slide_id": f"examen-{exam_id}-{question_index}", "slide_title": f"Examen — {libelle}"[:120],
                "cle": "q", "type": "examen", "competence_ids": [comp],
                "methodes": {"visuel": "exercice", "exercice": True, "examen": True},
                "enonce": str(q.get("content") or "")[:300], "reponse": "", "correct": resultat == "juste", "tentative": 1,
                "exam_id": exam_id})
    return out


def noter(student_id: str, exam: Optional[dict], question_index: int, score: float, points_max: float,
          exam_id: str = "") -> list[dict]:
    """Écrit la question corrigée au dossier de l'élève (page d'entraînement ET épreuve réelle : une seule voie).

    (09/12/2026) Le numéro de l'essai est compté dans le dossier : une question ratée puis réussie vaut « juste au
    2e essai » (0,5), plus « juste du premier coup » — tous les essais portaient `tentative: 1`."""
    from app.services import suivi_acquis
    evs = evenements(exam, question_index, score, points_max, exam_id)
    reponses = [e for e in evs if e.get("slide_id")]
    if reponses:
        deja = suivi_acquis.lire(student_id, reponses[0]["deck_id"])
        for e in reponses:
            e["tentative"] = 1 + sum(1 for x in deja if x.get("slide_id") == e["slide_id"] and x.get("correct") is not None)
    return [suivi_acquis.enregistrer(student_id, e) for e in evs]
