"""(07/12/2026) Mode appel : quand l'élève parle, le prof se tait — et ne reprend pas par un autre chemin.

Bug de prod : le journal disait « [TTS][flux] coupé par l'élève après 0 blocs », puis le prof continuait. Un
flux coupé AVANT son premier bloc rendait False (« rien n'est parti »), et l'appelant repassait la réponse
entière par le chemin par segments, qui relisait le compteur de coupure après l'interruption.
"""
import asyncio

from app.services import tts_service as tts_mod
from app.websockets.session_handler import SessionHandler


class _FauxWs:
    def __init__(self):
        self.envois = []

    async def send_json(self, m):
        self.envois.append(m)


def _handler():
    h = SessionHandler.__new__(SessionHandler)
    h.websocket = _FauxWs()
    h.language = "mixed"
    h._coupure_voix = 0
    return h


def _types(h):
    return [m["type"] for m in h.websocket.envois]


def test_coupe_avant_le_premier_bloc_rien_ne_repart_par_segments(monkeypatch):
    h = _handler()

    async def flux(texte, lang):
        h._coupure_voix += 1          # l'élève parle pendant que la voix se prépare
        await asyncio.sleep(0)
        yield 24000, b"\x00\x00" * 100

    segments_demandes = []

    async def segments(texte, language=None):
        segments_demandes.append(texte)
        if False:
            yield None

    monkeypatch.setattr(tts_mod.tts_service, "stream_academy_pcm", flux)
    monkeypatch.setattr(tts_mod.tts_service, "stream_synthesize_segments", segments)
    asyncio.run(h.generate_and_send_audio_chunks("Bonjour, on commence la génétique aujourd'hui."))
    assert segments_demandes == []
    assert "audio_chunk" not in _types(h) and "audio_stream_chunk" not in _types(h)


def test_coupe_pendant_que_le_llm_ecrit_la_voix_de_fin_de_tour_ne_part_pas(monkeypatch):
    h = _handler()
    coupure_tour = h._coupure_voix   # lue au début du tour
    h._coupure_voix += 1             # l'élève parle avant la fin de la rédaction
    appels = []

    async def flux(texte, lang):
        appels.append(texte)
        yield 24000, b"\x00\x00" * 100

    monkeypatch.setattr(tts_mod.tts_service, "stream_academy_pcm", flux)
    asyncio.run(h.generate_and_send_audio_chunks("Une réponse que personne ne doit entendre.", coupure=coupure_tour))
    assert appels == [] and h.websocket.envois == []


def test_sans_coupure_la_voix_part(monkeypatch):
    h = _handler()

    async def flux(texte, lang):
        yield 24000, b"\x00\x00" * 100

    monkeypatch.setattr(tts_mod.tts_service, "stream_academy_pcm", flux)
    asyncio.run(h.generate_and_send_audio_chunks("Bonjour, on commence la génétique aujourd'hui."))
    assert "audio_stream_chunk" in _types(h)


def test_deux_temps_coupe_pendant_l_ouverture_la_suite_n_est_pas_dite(monkeypatch):
    h = _handler()
    dits = []

    async def flux(texte, lang):
        dits.append(texte)
        h._coupure_voix += 1
        yield 24000, b"\x00\x00" * 100

    async def segments(texte, language=None):
        dits.append("SEGMENTS:" + texte)
        if False:
            yield None

    monkeypatch.setattr(tts_mod.tts_service, "stream_academy_pcm", flux)
    monkeypatch.setattr(tts_mod.tts_service, "stream_synthesize_segments", segments)

    async def scenario():
        reste = asyncio.get_running_loop().create_future()
        reste.set_result(" Et voici la suite de la réponse.")
        await h._parler_en_deux_temps("Première phrase de la réponse.", reste, "mixed", coupure=0)

    asyncio.run(scenario())
    assert len(dits) == 1 and not dits[0].startswith("SEGMENTS")
