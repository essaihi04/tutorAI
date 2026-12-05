"""05/12/2026 : l'exercice du bac ouvert en mode libre doit porter sur la notion demandée par le tuteur."""
from app.services.exam_bank_service import exam_bank


def _texte(ex):
    return " ".join(q["content"] for q in ex["questions"]).lower()


def test_myogramme_ouvre_une_question_sur_le_myogramme():
    r = exam_bank.search_full_exercises(
        query="myogramme secousse musculaire sommation tétanos intensité stimulation", subject="SVT", count=1)
    assert r and "myogramme" in _texte(r[0])


def test_sommation_ne_trouve_plus_consommation():
    assert not exam_bank._word_start_hit("sommation", "consommation de la matière organique")
    assert exam_bank._word_start_hit("secousse", "deux secousses fusionnées")
