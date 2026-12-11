"""(11/12/2026) Lien public : micro, voix des réponses de l'IA et question dite au micro sont réservés à la version
Premium — le serveur refuse (402) avant tout appel à la carte louée."""
import asyncio

import pytest
from fastapi import HTTPException

from app.api.v1.endpoints import course_player as cp
from app.api.v1.endpoints import public_cours as pc


class _Requete:
    client = type("C", (), {"host": "127.0.0.1"})()
    headers: dict = {}


def _refuse(coro):
    with pytest.raises(HTTPException) as e:
        asyncio.run(coro)
    assert e.value.status_code == 402


def test_voix_de_l_ia_refusee():
    _refuse(pc.voix(pc.Voix(text="bonjour"), _Requete(), "visiteur"))


def test_micro_refuse():
    _refuse(pc.transcrire(cp.TranscrireRequest(audio_b64="A" * 20), _Requete(), "visiteur"))


def test_question_dite_au_micro_refusee():
    _refuse(pc.question_eleve(cp.QuestionEleveRequest(texte="", audio_b64="A" * 20), _Requete(), "visiteur"))


def test_eveil_n_allume_rien(monkeypatch):
    from app.services.kaggle_tts import pilote
    appels = []
    monkeypatch.setattr(pilote, "besoin_de_voix", lambda *a, **k: appels.append(a))
    monkeypatch.setattr(pc, "_autoriser", lambda *a, **k: None)
    assert asyncio.run(pc.eveil(_Requete(), "visiteur")) == {"etat": "premium"}
    assert appels == []
