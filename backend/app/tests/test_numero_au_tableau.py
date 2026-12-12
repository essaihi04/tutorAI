"""Le numéro de la question, l'exercice, l'année et la session sur le tableau du tuteur (11/12/2026)."""
import json

from app.services import numero_au_tableau as nt

VUE = {"subject": "Physique-Chimie", "year": 2022, "session": "normale", "exercise_index": 1, "question_number": "1-1"}
UI = '<ui>{"actions":[{"type":"whiteboard","action":"show_board","payload":{"title":"Calcul de la demi-vie","lines":[{"type":"title","content":"Calcul de la demi-vie"},{"type":"math","content":"t = ln2/λ"}]}}]}</ui>'


def test_la_reference_dit_le_sujet_l_exercice_et_la_question():
    assert nt.reference(VUE) == "National 2022 Normale — Exercice 2 — Question 1-1"
    assert nt.reference({"exercise_name": "Exercice de la banque", "question_number": 3}) == \
        "Exercice de la banque — Question 3"
    assert nt.reference(None) == "" and nt.consigne({}) == ""
    assert "National 2022 Normale" in nt.consigne(VUE) and "« 1-1 : … »" in nt.consigne(VUE)


def test_le_titre_du_tableau_recoit_la_reference():
    sortie = nt.numeroter("شوف هاد التصحيح. " + UI, VUE)
    p = json.loads(sortie.split("<ui>")[1].split("</ui>")[0])["actions"][0]["payload"]
    assert p["title"] == "National 2022 Normale — Exercice 2 — Question 1-1 : Calcul de la demi-vie"
    assert p["lines"][0]["content"].startswith("National 2022 Normale") and p["lines"][1]["content"] == "t = ln2/λ"
    assert sortie.startswith("شوف هاد التصحيح. ")


def test_un_titre_deja_numerote_ou_un_tour_sans_examen_ne_change_pas():
    deja = UI.replace("Calcul de la demi-vie", "National 2022 Normale — 1-1 : demi-vie")
    assert nt.numeroter(deja, VUE) == deja
    assert nt.numeroter(UI, None) == UI and nt.numeroter("pas de tableau", VUE) == "pas de tableau"
    assert nt.numeroter("<ui>{pas du json}</ui>", VUE) == "<ui>{pas du json}</ui>"
