"""La mémoire des questions déjà répondues (07/12/2026) : le tuteur ne repose pas une question que l'élève a déjà bien
répondue, ni dans la séance (au-delà des six derniers échanges) ni à la séance suivante."""
import pytest

from app.services import questions_repondues as qr
from app.tests.test_parcours_mode_libre import _envoyer, _run, _seance, banc  # noqa: F401  (fixture)


@pytest.fixture
def dossier(tmp_path, monkeypatch):
    monkeypatch.setattr(qr, "DOSSIER", tmp_path / "qr")
    return tmp_path


def test_reformulation_reconnue():
    assert qr.meme_question("Quelle est l'unité de la constante de temps tau ?",
                            "Et l'unité de la constante de temps τ, c'est quoi ?")
    assert not qr.meme_question("Quelle est l'unité de la constante de temps ?",
                                "Que vaut la tension aux bornes du condensateur à t = tau ?")


def test_enregistre_et_construit_le_bloc(dossier):
    qr.enregistrer("e1", "Quelle est l'unité de tau ?", "la seconde", "correct", matiere="pc")
    qr.enregistrer("e1", "Que vaut uC à t = tau ?", "E", "faux", matiere="pc")
    qr.enregistrer("e1", "", "x", "correct")                    # sans question : ignoré
    qr.enregistrer("e1", "Q ?", "x", "aucune")                   # sans jugement : ignoré
    evs = qr.lire("e1")
    assert len(evs) == 2
    bloc = qr.bloc_prompt(evs, matiere="pc")
    assert "NE LES REPOSE PAS" in bloc and "unité de tau" in bloc and "la seconde" in bloc
    assert "✗ « Que vaut uC" in bloc
    assert qr.deja_reussie("Rappelle-moi : quelle est l'unité de tau ?", evs)
    assert not qr.deja_reussie("Que vaut uC à t = tau ?", evs)   # ratée : peut revenir (autrement)


def test_ratee_puis_reussie_devient_reussie(dossier):
    qr.enregistrer("e2", "Quelle est l'unité de tau ?", "volt", "faux")
    qr.enregistrer("e2", "Quelle est l'unité de tau ?", "seconde", "correct")
    etat = qr.etat(qr.lire("e2"))
    assert len(etat) == 1 and etat[0]["resultat"] == "correct" and etat[0]["fois"] == 2


QUESTION = "مزيان. Quelle est l'unité de la constante de temps tau ? <eval>aucune</eval>"


def test_la_reponse_juste_est_retenue_d_une_seance_a_l_autre(banc, dossier):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = [QUESTION]
        await _envoyer(h, type="text_input", text="explique-moi la charge du condensateur dans le dipôle RC")
        ia.reponses = ["صحيح ! C'est bien la seconde. <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="la seconde")
        assert qr.etat(qr.lire("eleve-e2e"))[0]["resultat"] == "correct"

        # nouvelle séance : la question réussie est dans la consigne du tuteur
        h2 = await _seance(subject="Mes matières")
        n = len(ia.prompts)
        ia.reponses = [QUESTION]
        await _envoyer(h2, type="text_input", text="on révise le dipôle RC")
        consigne = ia.prompts[n]
        assert "QUESTIONS DÉJÀ RÉPONDUES" in consigne and "constante de temps tau" in consigne
        # le tuteur l'a reposée quand même : c'est repéré, et dit au tour suivant
        assert h2._question_reposee
        n = len(ia.prompts)
        await _envoyer(h2, type="text_input", text="j'ai déjà répondu, c'est la seconde")
        assert "DÉJÀ bien répondue" in ia.prompts[n]
    _run(parcours())


def test_reponse_d_examen_hors_de_cette_memoire(banc, dossier):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = [QUESTION]
        await _envoyer(h, type="text_input", text="explique-moi la charge du condensateur dans le dipôle RC")
        ia.reponses = ["صحيح ! <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="Ma réponse à la question 1: la seconde", exam_context=True,
                       suppress_whiteboard=True, exam_question_number=1)
        assert qr.lire("eleve-e2e") == []
    _run(parcours())
