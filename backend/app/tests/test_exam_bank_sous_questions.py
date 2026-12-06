"""Une question d'exercice garde ses sous-questions a/b à l'affichage du mode libre (06/12/2026).

SVT 2021 rattrapage, exercice 1 : seule l'amorce « En vous basant sur le document 1 : » s'affichait.
"""
from app.services.exam_bank_service import ExamBankService


def _questions(exam_id: str, exercice: str) -> list[dict]:
    s = ExamBankService()
    s._ensure_loaded()
    return [q for q in s._questions if q["exam_id"] == exam_id and q["exercise_name"] == exercice]


def test_les_sous_questions_cachees_sont_affichees_sans_changer_les_index():
    qs = _questions("svt_2021_rattrapage", "Exercice 1")
    assert [q["question_index"] for q in qs] == [11, 12, 13, 14]
    assert "1.a. Comparez l'activité musculaire" in qs[0]["content"]
    assert "1.b. Proposez une hypothèse" in qs[0]["content"]
    assert "2.b. Déduisez l'action du cyanure" in qs[1]["content"]


def test_un_enonce_qui_contient_deja_ses_sous_questions_ne_change_pas():
    texte = "En se basant sur le document 2 :\na. Décrire la variation.\nb. Proposer une hypothèse."
    sous = [{"number": "a", "content": "Décrire la variation."}, {"number": "b", "content": "Proposer une hypothèse."}]
    assert ExamBankService._avec_sous_questions(texte, sous) == texte
