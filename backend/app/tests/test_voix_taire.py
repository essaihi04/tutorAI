"""07/12/2026 : l'élève qui coupe le prof arrête aussi la carte (X-Eleve, /taire)."""
import asyncio

from app.services import kaggle_tts


def test_entete_eleve_suit_la_seance():
    assert kaggle_tts.entete_eleve() == {}

    async def seance(eid):
        kaggle_tts.ELEVE_VOIX.set(eid)
        # une tâche lancée par la séance garde son identifiant
        return await asyncio.get_running_loop().create_task(asyncio.sleep(0, kaggle_tts.entete_eleve()))

    assert asyncio.run(seance("abc123")) == {"X-Eleve": "abc123"}
    assert kaggle_tts.entete_eleve() == {}


def test_taire_sans_eleve_ne_fait_rien():
    asyncio.run(kaggle_tts.taire(""))
