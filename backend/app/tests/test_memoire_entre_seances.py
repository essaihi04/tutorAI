"""La mémoire de l'élève d'une séance libre à l'autre (08/12/2026, campagne lot G : scripts/campagne/g_memoire.py)."""
import pytest

from app.services import fiche_libre, memoire_libre, questions_repondues as qr
from app.tests.test_parcours_mode_libre import _envoyer, _evenements, _run, _seance, banc  # noqa: F401  (fixture)

Q_MIT = "واخا. Dans quelle phase de la mitose les chromatides se séparent-elles ? <eval>aucune</eval>"
Q_LIM = "واخا. Que vaut la limite de 1/x en plus l'infini ? <eval>aucune</eval>"


@pytest.fixture
def dossier_qr(tmp_path, monkeypatch):
    monkeypatch.setattr(qr, "DOSSIER", tmp_path / "qr")


def _libres(dossier):
    return [(e["deck_id"], e["correct"]) for e in _evenements(dossier) if e.get("type") == "libre" and e.get("cle") == "q"]


def test_une_demande_qui_nomme_une_notion_change_de_sujet():
    assert fiche_libre.nouvelle_question("donne-moi un exercice sur la mitose")
    assert fiche_libre.nouvelle_question("on révise la glycolyse")
    assert not fiche_libre.nouvelle_question("donne-moi un autre exercice")
    assert not fiche_libre.nouvelle_question("عطيني تمرين آخر")
    assert not fiche_libre.nouvelle_question("la seconde")


def test_matiere_devinee_pese_moins_qu_une_matiere_nommee():
    c = fiche_libre.trouver("établir l'équation différentielle du dipôle RC", matiere="maths", matiere_sure=False)
    assert c and c["deck_id"].startswith("phys_")


def test_reponse_d_examen_ne_juge_pas_la_question_libre(banc, dossier_qr):
    ia, dossier = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = [Q_MIT, "لا، c'est en anaphase. <eval>faux</eval>"]
        await _envoyer(h, type="text_input", text="explique-moi la mitose")
        await _envoyer(h, type="text_input", text="en prophase")
        ia.reponses = ["مزيان، صحيح. <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="Ma réponse à la question 1: B", exam_context=True,
                       suppress_whiteboard=True, exam_question_number=1)
    _run(parcours())
    assert _libres(dossier) == [("svt_ch3_notion_information_genetique", False)]
    s = memoire_libre.souvenirs("eleve-e2e", evenements=_evenements(dossier))
    assert s["a_reprendre"] and "mitose" in s["a_reprendre"][0]["label"].lower()


def test_sujet_change_abandonne_la_question_en_suspens(banc, dossier_qr):
    ia, dossier = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = [Q_LIM, Q_MIT, "صحيح ! <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="explique-moi les limites en maths")
        await _envoyer(h, type="text_input", text="explique-moi la mitose")
        await _envoyer(h, type="text_input", text="en anaphase")
    _run(parcours())
    assert _libres(dossier) == [("svt_ch3_notion_information_genetique", True)]


def test_demande_d_exercice_apres_un_autre_cours(banc, dossier_qr):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = ["مزيان. Quelle est l'unité de tau ? <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="on révise le dipôle RC")
        h.websocket.out.clear()
        await _envoyer(h, type="text_input", text="donne-moi un exercice sur la mitose")
        return [m["exercice"]["id"] for m in h.websocket.de_type("ouvrir_exercice")]
    ids = _run(parcours())
    assert ids and "mitose" in ids[-1]


def test_examen_deja_travaille_repart_a_la_question_suivante(banc, dossier_qr):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = ["ها هو. <exam_exercise>PC | 2019 normale</exam_exercise>"]
        await _envoyer(h, type="text_input", text="examen PC 2019 normale")
        x0 = h.websocket.de_type("exam_exercise")[-1]["exercises"][0]
        vue = {k: x0.get(k) for k in ("exam_id", "subject", "year", "session", "exercise_name")}
        vue.update(part_name=x0.get("part_name") or "", question_number=1, question_index=0,
                   question_total=len(x0.get("questions") or []))
        await _envoyer(h, type="set_exam_panel_view", view=vue)
        ia.reponses = ["مزيان، صحيح. <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="Ma réponse à la question 1: B", exam_context=True,
                       suppress_whiteboard=True, exam_question_number=1)
        # séance suivante : même sujet → le panneau part de la question 2
        h2 = await _seance(subject="Mes matières")
        ia.reponses = ["ها هو. <exam_exercise>PC | 2019 normale</exam_exercise>"]
        await _envoyer(h2, type="text_input", text="examen PC 2019 normale")
        return x0, h2.websocket.de_type("exam_exercise")[-1]["exercises"][0]
    avant, apres = _run(parcours())
    assert apres["exam_id"] == avant["exam_id"] and apres.get("question_depart") == 1
