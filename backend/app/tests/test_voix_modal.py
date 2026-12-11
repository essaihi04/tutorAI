"""Voix en direct servie par Modal (adresse fixe) avant Kaggle : réveil par /health, sommeil, secours Kaggle."""
import asyncio
import time

import pytest

from app.config import get_settings
from app.services import kaggle_tts
from app.services.kaggle_tts import PiloteKaggle

settings = get_settings()
URL = "https://equipe--moalim-voix-voix.us-east.modal.run"


@pytest.fixture
def modal(monkeypatch):
    monkeypatch.setattr(settings, "modal_voix_url", URL + "/")
    monkeypatch.setattr(settings, "modal_voix_jeton", "jm")
    monkeypatch.setattr(settings, "kaggle_tts_actif", 1)
    monkeypatch.setattr(settings, "kaggle_username", "prof")
    monkeypatch.setattr(settings, "kaggle_api_token", "jeton-kaggle")
    monkeypatch.setattr(kaggle_tts, "_env_fichier", lambda: {})
    for n in range(2, 11):
        monkeypatch.delenv(f"KAGGLE{n}_USERNAME", raising=False)
        monkeypatch.delenv(f"KAGGLE{n}_API_TOKEN", raising=False)
    pousses = []
    monkeypatch.setattr(kaggle_tts, "pousser_kernel", lambda cle, lancement, jeton, **k: pousses.append(cle))
    monkeypatch.setattr(kaggle_tts, "kaggle_cli", lambda *a, **k: 'has status "KernelWorkerStatus.COMPLETE"')
    import app.services.tts_service as voix
    monkeypatch.setattr(voix, "reinitialiser_disjoncteur_academy", lambda: None)
    return pousses


def _sante(monkeypatch, reponses):
    async def sante(url, jeton):
        assert url == URL and jeton == "jm"
        return reponses.pop(0) if reponses else True
    monkeypatch.setattr(kaggle_tts, "_sante", sante)


def _reveiller(p):
    async def go():
        p.besoin_de_voix("ouverture de séance")
        assert p.etat == "demarrage"
        await p._modal._tache
    asyncio.run(go())


def test_modal_parle_avant_kaggle(tmp_path, modal, monkeypatch):
    _sante(monkeypatch, [True])
    p = PiloteKaggle(tmp_path / "etat.json")
    assert p.cible() is None
    _reveiller(p)
    assert p.etat == "pret" and p.cible() == (URL, "jm")
    assert p.porte(URL) is p._modal.porte
    assert modal == []                       # aucun kernel Kaggle lancé
    assert p.resume()["modal"]["etat"] == "pret"


def test_modal_attend_son_demarrage(tmp_path, modal, monkeypatch):
    _sante(monkeypatch, [False, False, True])
    monkeypatch.setattr(asyncio, "sleep", _sans_attente(asyncio.sleep))
    p = PiloteKaggle(tmp_path / "etat.json")
    _reveiller(p)
    assert p.cible() == (URL, "jm")


def _sans_attente(vrai):
    async def dormir(s, *a):
        await vrai(0)
    return dormir


def test_modal_endormi_apres_silence(tmp_path, modal, monkeypatch):
    _sante(monkeypatch, [True])
    p = PiloteKaggle(tmp_path / "etat.json")
    _reveiller(p)
    p._modal.derniere_activite = time.time() - settings.modal_voix_sommeil_s - 1
    assert p.cible() is None and p.etat == "eteint"


def test_parole_garde_modal_eveille(tmp_path, modal, monkeypatch):
    _sante(monkeypatch, [True])
    p = PiloteKaggle(tmp_path / "etat.json")
    _reveiller(p)
    p._modal.derniere_activite = time.time() - settings.modal_voix_sommeil_s + 5
    p.besoin_de_voix("parole")
    p._modal.derniere_activite -= 10
    assert p.cible() == (URL, "jm")


def test_modal_injoignable_se_reveille(tmp_path, modal, monkeypatch):
    _sante(monkeypatch, [True, True])
    p = PiloteKaggle(tmp_path / "etat.json")
    _reveiller(p)

    async def go():
        p.signaler_injoignable(URL)
        assert p.etat == "demarrage"
        await p._modal._tache
    asyncio.run(go())
    assert p.cible() == (URL, "jm") and modal == []


def test_modal_en_panne_kaggle_prend_la_main(tmp_path, modal, monkeypatch):
    _sante(monkeypatch, [False] * 1000)
    monkeypatch.setattr(settings, "modal_voix_demarrage_max_s", 0)
    p = PiloteKaggle(tmp_path / "etat.json")

    async def go():
        p.besoin_de_voix("ouverture de séance")
        await p._modal._tache
        await asyncio.sleep(0)
        if p._tache:
            await p._tache
    asyncio.run(go())
    assert p._modal.etat == "eteint" and p._modal.derniere_erreur
    assert len(modal) == 1                   # un kernel Kaggle part en secours
    p.besoin_de_voix()
    assert p._modal.etat == "eteint"         # Modal en pause après l'échec


def test_sans_modal_rien_ne_change(tmp_path, modal, monkeypatch):
    monkeypatch.setattr(settings, "modal_voix_url", "")
    p = PiloteKaggle(tmp_path / "etat.json")
    assert p.resume()["modal"] is None
    _sante(monkeypatch, [])

    async def go():
        p.besoin_de_voix("ouverture de séance")
        await p._tache
    asyncio.run(go())
    assert len(modal) == 1 and p._modal.etat == "eteint"


def test_modal_laisse_passer_plusieurs_voix(monkeypatch):
    """La voix vLLM calcule plusieurs morceaux ensemble : la porte Modal n'est plus limitée à 2."""
    monkeypatch.setattr(settings, "modal_voix_paralleles", 16)
    from app.services.kaggle_tts import VoixModal
    porte = VoixModal().porte
    assert porte._sem._value == 16


def test_phrase_attend_le_reveil_de_modal(tmp_path, modal, monkeypatch):
    """(04/12/2026) Voix endormie : la demande la réveille et attend quelques secondes la voix du prof (Modal se
    réveille en ~7 s depuis son snapshot) au lieu de partir sur la voix Google."""
    _sante(monkeypatch, [False, False, True])
    p = PiloteKaggle(tmp_path / "etat.json")
    assert p.cible() is None

    async def go():
        t = time.time()
        await p.attendre_si_presque_pret()
        return time.time() - t
    duree = asyncio.run(go())
    assert p.cible() == (URL, "jm") and 1.5 < duree < 6
    assert modal == []


def test_attente_bornee_si_modal_tarde(tmp_path, modal, monkeypatch):
    _sante(monkeypatch, [False] * 100)
    monkeypatch.setattr(settings, "modal_voix_attente_s", 1.0)
    p = PiloteKaggle(tmp_path / "etat.json")

    async def go():
        t = time.time()
        await p.attendre_si_presque_pret()
        d = time.time() - t
        p._modal._tache.cancel()
        return d
    assert asyncio.run(go()) < 2.0 and p.cible() is None


def test_une_page_ne_reveille_jamais_la_carte(tmp_path, modal, monkeypatch):
    """(11/12/2026) La carte louée se réveille au son (voix, micro, séance) ; une page ouverte ne la réveille jamais."""
    _sante(monkeypatch, [True] * 10)
    p = PiloteKaggle(tmp_path / "etat.json")

    async def go():
        p.besoin_de_voix("page")
        assert p._modal.etat == "eteint"         # ouvrir une page : rien
        p.besoin_de_voix("stt")
        assert p._modal.etat == "demarrage"      # le micro réveille
        await p._modal._tache
        p._modal.etat = "eteint"                 # le relais l'a endormie, personne n'a parlé
        p.besoin_de_voix("page")
        assert p._modal.etat == "eteint"         # la page ne la rallume pas
        p.besoin_de_voix("parole")
        assert p._modal.etat == "demarrage"      # la parole, toujours
        await p._modal._tache
        p._modal.etat = "eteint"
        p.besoin_de_voix("ouverture de séance")
        assert p._modal.etat == "demarrage"      # l'entrée en séance aussi
        await p._modal._tache
    asyncio.run(go())
