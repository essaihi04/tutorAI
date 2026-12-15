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
        p.besoin_de_voix("parole")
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
        p.besoin_de_voix("parole")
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
    """(11-12/12/2026) La carte louée se réveille au son (voix de l'IA, micro) ; ni une page ni l'ouverture d'un cours."""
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
        assert p._modal.etat == "eteint"         # (12/12) ouvrir un cours ou le mode libre : rien, réveil au 1er son IA
    asyncio.run(go())


def test_carte_qui_ne_demarre_pas_ne_fait_plus_attendre(tmp_path, modal, monkeypatch):
    """15/12/2026 : carte relouée. Après un réveil raté, la pause double et une réplique ne s'arrête plus 25 s."""
    p = PiloteKaggle(tmp_path / "etat.json")
    monkeypatch.setattr(kaggle_tts, "comptes_configures", lambda: [])
    p._modal.echecs = 3
    p._modal.dernier_echec = time.time() - 400          # pause : 3 x 4 = 12 min
    assert not p._modal.disponible(time.time())
    assert p._modal.disponible(time.time() + 400)
    p._modal.dernier_echec = 0
    p._modal.etat, p._modal.depuis = "demarrage", time.time()
    debut = time.time()
    asyncio.run(p.attendre_si_presque_pret())
    assert time.time() - debut < 1


def test_adresse_cloudflare_n_est_pas_une_voix():
    assert not kaggle_tts._adresse_possible("https://api.trycloudflare.com")
    assert not kaggle_tts._adresse_possible("")
    assert kaggle_tts._adresse_possible("https://des-mots-au-hasard.trycloudflare.com")
    assert kaggle_tts._adresse_possible("http://127.0.0.1:8095")
