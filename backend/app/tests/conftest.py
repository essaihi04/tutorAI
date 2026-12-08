"""Ce que la suite de tests n'a pas le droit de salir.

Deux journaux servent d'observation de la PRODUCTION : `visual_gaps.jsonl`
liste les primitives que le validateur a jetées d'une figure, `schema_gaps.jsonl`
les notions que la bibliothèque ne couvre pas. On les relit pour décider quoi
dessiner ensuite — c'est leur seule raison d'être.

Or la suite de tests appelle le validateur avec des figures VOLONTAIREMENT
invalides : une aire sans bornes, un texte sans légende. Chaque exécution y
ajoutait donc ses deux refus, et six jours d'exécutions ont suffi pour que les
fixtures deviennent majoritaires — 150 lignes sur 154, toutes fausses.
`classement()`, dont le travail est de dire quelle primitive manque vraiment
aux élèves, ne classait plus que du décor de test.

Les tests écrivent maintenant dans un fichier jetable. Le journal de
production ne contient plus que ce que des élèves ont réellement provoqué.
"""
from __future__ import annotations

import os
import tempfile
from pathlib import Path

# Posé AVANT l'import des modules applicatifs : ils lisent ces variables au
# moment où ils sont chargés, c'est-à-dire pendant la collecte des tests.
_jetable = Path(tempfile.mkdtemp(prefix="gaps-tests-"))
os.environ.setdefault("VISUAL_GAPS_PATH", str(_jetable / "visual_gaps.jsonl"))
os.environ.setdefault("SCHEMA_GAPS_PATH", str(_jetable / "schema_gaps.jsonl"))
os.environ.setdefault("LIBRE_JOURNAL_PATH", str(_jetable / "libre_journal.jsonl"))
os.environ.setdefault("PERIMETRE_JOURNAL_PATH", str(_jetable / "perimetre_journal.jsonl"))
os.environ.setdefault("KAGGLE_TTS_ETAT_PATH", str(_jetable / "kaggle_tts_etat.json"))
os.environ.setdefault("QUESTIONS_REPONDUES_DIR", str(_jetable / "questions_repondues"))


import pytest as _pytest


@_pytest.fixture(autouse=True)
def _client_voix_neuf():
    """(08/12/2026) `kaggle_tts.client_voix()` garde un client HTTP par boucle asyncio, rangé sous `id(boucle)`.
    Chaque `asyncio.run` d'un test crée une boucle neuve, et Python réutilise l'identifiant d'une boucle fermée :
    un test recevait le client — et le faux réseau — d'un test précédent (test_stt_kaggle, test_tts_stream ne
    passaient que seuls). En production il n'y a qu'une boucle."""
    from app.services import kaggle_tts
    kaggle_tts._CLIENTS.clear()
    yield
    kaggle_tts._CLIENTS.clear()


@_pytest.fixture(autouse=True)
def _stats_de_cours_jetables(tmp_path, monkeypatch):
    """(09/12/2026) Le mode libre note chaque diapositive expliquée comme VUE dans le mode cours (`stats_cours`).
    Les tests qui jouent une séance écrivaient donc dans `data/stats_cours/` : ils écrivent dans un dossier jetable."""
    from app.services import stats_cours
    if stats_cours.DOSSIER == stats_cours.COURS.parent / "stats_cours":
        monkeypatch.setattr(stats_cours, "DOSSIER", tmp_path / "stats_cours")
    yield
