"""Une voix de la pièce coupe le prof, puis est écartée : le prof reprend (08/12/2026, prod).

Le prof répondait « ههه، ما بأس… » à l'écran sans un son : la prise qui l'avait coupé n'était qu'un bruit."""
import asyncio
import time

from app.services.parole_adressee import reprise
from app.websockets.session_handler import SessionHandler

REPONSE = "ههه، ما بأس، ما كنتش غادي نضربك. كنت غير كنحاول نفهم واش فهمتي. فـ la respiration، le glucose كيتحرق كامل."


def _prof(interruption, t_llm, derniere="assistant"):
    h = SessionHandler.__new__(SessionHandler)
    h._interruption = interruption
    h._t_llm = t_llm
    h._coupure_voix = 3
    h.conversation_history = [{"role": "user", "content": "علاش ?"}, {"role": derniere, "content": REPONSE}]
    h._extract_display_text = lambda t: t
    dits = []

    async def dire(texte, coupure=None):
        dits.append((texte, coupure))
    h.generate_and_send_audio_chunks = dire
    return h, dits


def _lancer(h):
    async def go():
        await h._reprendre_la_voix()
        await asyncio.sleep(0)
    asyncio.run(go())


def test_reprend_a_la_phrase_que_la_voix_disait():
    maintenant = time.time()
    h, dits = _prof({"t": maintenant, "parlait": True, "phrase": "كنت غير كنحاول نفهم واش فهمتي", "t_llm": 0},
                    maintenant - 5)
    _lancer(h)
    assert dits and dits[0][0].startswith("كنت غير كنحاول")
    assert dits[0][1] == 3


def test_reponse_pas_encore_dite_reprend_depuis_le_debut():
    maintenant = time.time()
    h, dits = _prof({"t": maintenant, "parlait": False, "phrase": "", "t_llm": 0}, maintenant - 1)
    _lancer(h)
    assert dits and dits[0][0] == REPONSE


def test_rien_si_la_reponse_etait_finie_ou_l_eleve_a_parle():
    maintenant = time.time()
    h, dits = _prof({"t": maintenant, "parlait": False, "phrase": "", "t_llm": 0}, maintenant - 120)
    _lancer(h)
    assert dits == []
    h, dits = _prof({"t": maintenant, "parlait": True, "phrase": "", "t_llm": 0}, maintenant - 2, derniere="user")
    _lancer(h)
    assert dits == []
    h, dits = _prof({"t": maintenant - 60, "parlait": True, "phrase": "", "t_llm": 0}, maintenant - 62)
    _lancer(h)
    assert dits == []


def test_reprise_sans_phrase_reconnue():
    assert reprise(REPONSE, "blabla xyz") is None
