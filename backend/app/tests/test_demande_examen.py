"""Un sujet du national demandé (16/12/2026) : il s'ouvre d'abord, puis le tuteur annonce CE sujet."""
import asyncio
from types import SimpleNamespace

import pytest

from app.services import demande_examen as d
from app.services import fiche_libre
from app.services.exam_bank_service import exam_bank
from app.websockets.session_handler import SessionHandler

DEMANDE = "داكشي exam ديال الوطني ديال SVT ألفين وستة وعشرين."


class _WS:
    def __init__(self):
        self.envois = []

    async def send_json(self, m):
        self.envois.append(m)


def _seance(**plus):
    h = SessionHandler.__new__(SessionHandler)
    h.websocket = _WS()
    h._mode = SimpleNamespace(legacy="libre")
    h.student_id, h.language = "test-demande-examen", "mixed"
    h.session_context, h.conversation_history = {}, []
    h.current_exam_view, h._demande_de_sujet, h._tour_exam_context = None, True, False
    h.dits = []

    async def dire(texte, coupure=None):
        h.dits.append(texte)
    h.generate_and_send_audio_chunks = dire
    h._append_history = lambda r, t: h.conversation_history.append({"role": r, "content": t})
    for k, v in plus.items():
        setattr(h, k, v)
    return h


def _ouvrir(h, texte):
    async def tour():
        r = await h._ouvrir_sujet_demande(texte)
        await asyncio.sleep(0)
        return r
    return asyncio.run(tour())


def test_svt_2026_pendant_un_cours_de_chimie():
    chimie = next(c for c in fiche_libre.competences() if c["deck_id"] == "phys_ch11_transformations_deux_sens")
    h = _seance(_competence_du_tour=chimie)
    assert _ouvrir(h, DEMANDE)
    types = [m["type"] for m in h.websocket.envois]
    assert types.index("exam_exercise") < types.index("ai_response")       # ouvert avant de parler
    ex = next(m for m in h.websocket.envois if m["type"] == "exam_exercise")["exercises"][0]
    assert (ex["subject"], ex["year"], ex["session"], ex["exercise_name"]) == ("SVT", 2026, "Normale", "Exercice 1")
    dit = h.dits[0]
    assert "SVT 2026" in dit and "Exercice 1" in dit and "3 questions" in dit and "butano" not in dit
    assert h.current_exam_view["subject"] == "SVT" and h.current_exam_view["question_number"] == 1
    assert (h._competence_du_tour or {}).get("deck_id") != "phys_ch11_transformations_deux_sens"


def test_puis_exercice_2_et_question_affichee():
    h = _seance()
    _ouvrir(h, DEMANDE)
    h._demande_de_sujet = False
    assert _ouvrir(h, "دوز ل l'exercice 2")
    assert h.current_exam_view["exercise_name"] == "Exercice 2" and h.current_exam_view["year"] == 2026
    h._question_d_examen_parlee("ما فهمتش هاد السؤال")
    assert h._tour_aide_question and h._tour_exam_context and h.current_exam_view["exercise_name"] == "Exercice 2"


@pytest.mark.parametrize("texte", ["شحال من مرة طاح le RC فالوطني ؟", "عندي examen غدا وخايف", "كيفاش نوجد للوطني",
                                   "بغيت exercice national على la génétique", "c'est au national ?"])
def test_pas_une_demande_directe(texte):
    assert not d.est_directe(texte)


def test_annee_absente_dite_telle_quelle():
    h = _seance()
    assert _ouvrir(h, "examen SVT 2031")
    assert not any(m["type"] == "exam_exercise" for m in h.websocket.envois)
    assert "2031" in h.dits[0] and "ما عنديش" in h.dits[0]


@pytest.mark.parametrize("sujet", ["SVT", "Physique-Chimie", "Mathematiques"])
def test_tous_les_sujets_s_ouvrent_sur_la_bonne_session(sujet):
    """Chaque année et chaque session de la banque : le sujet ouvert est celui qui est demandé, et dit."""
    nom = {"SVT": "SVT", "Physique-Chimie": "physique chimie", "Mathematiques": "maths"}[sujet]
    for annee, session in sorted({(q["year"], q["session"]) for q in (exam_bank._ensure_loaded() or exam_bank._questions)
                                  if q["subject"] == sujet}):
        ex = d.choisir(exam_bank, f"بغيت examen {nom} {annee} {session}", sujet)
        assert ex and (ex["year"], ex["session"]) == (annee, session), (annee, session)
        assert str(annee) in d.annonce(ex, 1, "mixed")


def test_exercice_2_meme_si_une_figure_a_range_l_examen():
    h = _seance()
    _ouvrir(h, DEMANDE)
    h._demande_de_sujet, h.current_exam_view = False, None       # la figure de l'explication a fermé le panneau
    assert _ouvrir(h, "دوز ل l'exercice 2")
    assert (h.current_exam_view["year"], h.current_exam_view["exercise_name"]) == (2026, "Exercice 2")


def test_la_scene_demarre_sur_l_experience_de_son_adresse():
    h = _seance(simulation_orchestration={}, _vue_de_la_scene="manioc_2026")
    envois = []

    async def controle(ident, commande, params, *a):
        envois.append((commande, params))

    async def rien(*a, **k):
        return None
    h._send_simulation_control, h._aligner_simulation_sur_la_parole = controle, rien
    asyncio.run(h._handle_simulation_manifest({"simulation_id": "x", "capabilities": {"config": {"variants": [
        {"id": "vma_2016", "label": "VMA"}, {"id": "manioc_2026", "label": "Manioc"}]}}}))
    assert envois[0] == ("set_variant", {"variant_id": "manioc_2026"})


def test_question_d_un_chapitre_sans_cours_n_ouvre_aucun_cours():
    h = _seance()
    _ouvrir(h, "عطيني national maths 2024 rattrapage")
    h._demande_de_sujet = False
    h._question_d_examen_parlee("ما فهمتش la question 1")
    assert h._bloc_preparation() == "" and h._competence_du_tour is None and h._tour_etape is None
