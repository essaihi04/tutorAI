"""Durées et notes des examens réels (17/12/2026)."""
import json

from app.services.exam_service import EXAMS_DIR, exam_service, note_au_bareme


def test_trois_heures_pour_les_66_sujets():
    sujets = json.loads((EXAMS_DIR / "index.json").read_text(encoding="utf-8"))
    assert len(sujets) == 66 and {s["duration_minutes"] for s in sujets} == {180}
    assert {(s["subject"], s["coefficient"]) for s in sujets} == {("SVT", 5), ("Physique-Chimie", 7), ("Mathematiques", 7)}


def test_un_seul_choix_compte_en_svt_2020():
    ex = exam_service.get_exam("svt_2020_normale")
    plein = {str(i): q["points"] for i, q in enumerate(ex["questions"])}
    assert note_au_bareme(ex, plein) == 20
    assert "un des deux choix" in ex["questions"][0]["exercise_context"]
    choix2 = {str(i): q["points"] for i, q in enumerate(ex["questions"]) if "Choix 2" in (q["exercise"] or "")}
    assert note_au_bareme(ex, choix2) == 5
    assert note_au_bareme(exam_service.get_exam("svt_2020_rattrapage"), {"0": 1, "1": 0.5}) == 1.5
