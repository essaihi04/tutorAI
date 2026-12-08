"""Le jonglage tableau / image / examen en mode libre (07/12/2026) : le tuteur ouvre et ferme la bonne zone selon le
contexte. De vrais tours passent par le vrai SessionHandler ; seule l'IA est simulée (banc de test_parcours_mode_libre)."""
import pytest

from app.services import commandes_ecran
from app.tests.test_parcours_mode_libre import _envoyer, _run, _seance, banc  # noqa: F401  (fixture)

TABLEAU = ('شوف. <ui>{"actions":[{"type":"whiteboard","action":"show_board","payload":{"title":"T","lines":['
           '{"type":"title","content":"T"},{"type":"math","content":"u = RC"}]}}]}</ui> <eval>aucune</eval>')
EXAMEN = "ها هو. <exam_exercise>décroissance radioactive demi-vie</exam_exercise>"


@pytest.mark.parametrize("phrase, attendu", [
    ("ferme le tableau", "fermer_tableau"),
    ("سد التصويرة", "fermer_figure"),
    ("ferme tout", "fermer_tout"),
    ("رجع التابلو", "montrer_tableau"),
    ("remontre-moi le tableau", "montrer_tableau"),
    ("reviens à l'image", "montrer_figure"),
    ("ferme le tableau et explique-moi la mitose", None),
    ("explique le tableau d'avancement", None),
    ("montre-moi une image de la mitose", None),
    ("ferme l'examen", None),
])
def test_commandes_ecran_lues(phrase, attendu):
    assert commandes_ecran.lire(phrase) == attendu


def _types(h):
    return h.websocket.types()


async def _tour(h, ia, texte, reponse=None, **m):
    h.websocket.out.clear()
    ia.reponses = [reponse] if reponse else []
    n = len(ia.prompts)
    await _envoyer(h, type="text_input", text=texte, **m)
    return len(ia.prompts) > n


def test_fermer_et_remontrer_le_tableau_sans_le_modele(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        await _tour(h, ia, "explique-moi la charge du condensateur dans le dipôle RC", TABLEAU)
        assert "whiteboard_live" in _types(h)
        # 08/12/2026 : le premier tour d'un cours ouvre aussi son montage (simulation réglée sur la parole)
        figure_montree = "show_media" in _types(h)
        assert not await _tour(h, ia, "ferme le tableau")
        assert "hide_whiteboard" in _types(h) and "whiteboard_live" not in _types(h)
        assert not await _tour(h, ia, "remontre-moi le tableau")
        assert "montrer_tableau" in _types(h)
        if figure_montree:
            # une figure a été montrée : elle revient sans le modèle
            assert not await _tour(h, ia, "remontre-moi l'image")
            assert "montrer_figure" in _types(h)
        else:
            # aucune image n'a été montrée : la demande suit le chemin normal (le tuteur peut en proposer une)
            assert await _tour(h, ia, "remontre-moi l'image")
            assert "montrer_figure" not in _types(h)
    _run(parcours())


def _examen_ouvert(h):
    ex = h.websocket.de_type("exam_exercise")
    if not ex or not ex[-1].get("exercises"):
        pytest.skip("aucun examen de radioactivité dans la banque")
    return ex[-1]["exercises"]


def test_examen_garde_pour_une_notion_du_meme_cours_puis_retour_sans_exercice(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        await _tour(h, ia, "donne-moi un exercice du bac sur la radioactivité", EXAMEN)
        _examen_ouvert(h)
        await _tour(h, ia, "c'est quoi la demi-vie ?", TABLEAU)
        assert "fermer_examen" not in _types(h) and "whiteboard_live" in _types(h)
        await _tour(h, ia, "ok je reviens à l'exercice")
        assert "exam_exercise" in _types(h) and "ouvrir_exercice" not in _types(h)
    _run(parcours())


def test_reponse_verifiee_reste_dans_le_panneau(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        await _tour(h, ia, "donne-moi un exercice du bac sur la radioactivité", EXAMEN)
        _examen_ouvert(h)
        await _tour(h, ia, "Ma réponse à la question 1: P -> S + e", TABLEAU.replace("aucune", "correct"),
                    exam_context=True, suppress_whiteboard=True, exam_question_number=1)
        assert not {"whiteboard_live", "clear_whiteboard", "exam_exercise", "fermer_examen"} & set(_types(h))
    _run(parcours())


def test_question_de_l_examen_a_la_voix_s_explique_au_tableau(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        await _tour(h, ia, "donne-moi un exercice du bac sur la radioactivité", EXAMEN)
        exercices = _examen_ouvert(h)
        ex = exercices[0]
        await _envoyer(h, type="set_exam_panel_view", exam_id=ex.get("exam_id"), subject=ex.get("subject"),
                       year=ex.get("year"), exercise_index=0, question_index=0, question_number=1,
                       question_content=(ex.get("questions") or [{}])[0].get("content", ""))
        await _tour(h, ia, "explique-moi la question 2 de l'examen", TABLEAU)
        assert "whiteboard_live" in _types(h)
        assert "exam_exercise" not in _types(h) and "fermer_examen" not in _types(h)
    _run(parcours())


def test_nouvelle_notion_oublie_l_ancienne_figure(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        await _tour(h, ia, "explique-moi la charge du condensateur dans le dipôle RC", TABLEAU)
        await _tour(h, ia, "c'est quoi la mitose ?")
        assert any(m.get("oublier") for m in h.websocket.de_type("hide_media"))
    _run(parcours())


def test_demi_vie_est_de_la_physique():
    from app.websockets.session_handler import SessionHandler
    from app.tests.test_parcours_mode_libre import WS
    h = SessionHandler(WS(), "eleve-matiere")
    assert h._detect_subject_from_text("la décroissance radioactive et la demi-vie") == "Physique"
