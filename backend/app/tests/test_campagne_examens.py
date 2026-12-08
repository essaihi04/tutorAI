"""Campagne du 08/12/2026 : de vrais scénarios d'élèves dans le vrai SessionHandler (IA écrite d'avance, sous la forme
de ses balises). Chaque bug trouvé y reste comme garde-fou."""
import json
from pathlib import Path

import pytest
from num2words import num2words

from app.services import banque_exercices, fiche_libre, sujets_national
from app.tests.test_parcours_mode_libre import _envoyer, _run, _seance, banc  # noqa: F401  (fixture)

INDEX = json.loads((Path(__file__).resolve().parents[2] / "data" / "exams" / "index.json").read_text(encoding="utf-8"))
COURT = {"SVT": ("SVT", "علوم الحياة والأرض"), "Physique-Chimie": ("PC", "الفيزياء"), "Mathematiques": ("maths", "الرياضيات")}


def _phrase(i, e):
    court, ar = COURT[e["subject"]]
    y, s = e["year"], e["session"]
    return [f"ouvre-moi l'examen national de {court} {y} {'session normale' if s == 'Normale' else 'session de rattrapage'}",
            f"بغيت l'examen ديال {court} {y} {'الدورة العادية' if s == 'Normale' else 'الدورة الاستدراكية'}",
            f"je veux faire le bac {court} {num2words(y, lang='fr')} {'normal' if s == 'Normale' else 'rattrapage'}",
            f"عطيني امتحان {ar} ديال {y} {'الدورة العادية' if s == 'Normale' else 'الدورة الاستدراكية'}",
            f"examen {court} {y} {s.lower()} stp"][i % 5]


def _reponse(i, e):
    court = COURT[e["subject"]][0]
    # les trois façons dont le modèle répond : balise complète, balise sans année, pas de balise
    return [f"ها هو. <exam_exercise>{court} | {e['year']} {e['session'].lower()}</exam_exercise>",
            f"يلاه. <exam_exercise>{court}</exam_exercise>", "يلاه نبداو، ها هو."][i % 3]


@pytest.mark.parametrize("i", range(len(INDEX)), ids=[e["id"] for e in INDEX])
def test_chacun_des_66_examens_s_ouvre(banc, i):
    ia, _ = banc
    e = INDEX[i]

    async def parcours():
        h = await _seance(subject="Mes matières")
        h.websocket.out.clear()
        ia.reponses = [_reponse(i, e)]
        await _envoyer(h, type="text_input", text=_phrase(i, e))
        ex = [m for m in h.websocket.out if m.get("type") == "exam_exercise" and m.get("exercises")]
        assert ex, f"rien d'ouvert pour « {_phrase(i, e)} »"
        assert {x.get("exam_id") for x in ex[-1]["exercises"]} == {e["id"]}
        assert "plan_matiere" not in h.websocket.types()
    _run(parcours())


@pytest.mark.parametrize("texte, attendu", [
    ("je veux faire le bac SVT deux mille vingt-cinq normal", True),
    ("examen SVT 2019 rattrapage stp", True),
    ("عطيني امتحان الفيزياء ديال 2026 الدورة الاستدراكية", True),
    ("SVT 2019 normale", True),
    ("c'est au bac ?", False),
    ("donne-moi un exercice sur la mitose", False),
    ("explique la mitose", False),
])
def test_demande_de_sujet(texte, attendu):
    assert sujets_national.demande_de_sujet(texte) is attendu


def test_onde_et_ondes_comptent_une_fois():
    assert fiche_libre.trouver("un exercice sur les ondes lumineuses")["deck_id"] == "phys_ch3_ondes_lumineuses"
    assert fiche_libre.trouver("explique moi le tétanos", matiere="svt") is not None


def test_le_nom_d_une_matiere_n_est_pas_une_notion():
    assert fiche_libre.demande_vague("je veux réviser la physique")
    assert fiche_libre.demande_vague("réviser la chimie")
    assert not fiche_libre.demande_vague("explique la réaction chimique")


def test_un_autre_exercice_n_est_pas_le_meme():
    a = banque_exercices.candidats(cours="svt_ch3_notion_information_genetique", matiere="svt", demande="mitose")
    b = banque_exercices.candidats(cours="svt_ch3_notion_information_genetique", matiere="svt", demande="mitose",
                                   deja_ouverts=[a[0]["id"]])
    assert b and b[0]["id"] != a[0]["id"]
