"""Le suivi vu par l'élève (09/12/2026) : chaque scénario d'élève donne le bon résumé et la bonne prochaine étape.

Les scénarios sont ceux de `scripts/scenarios_suivi.py` (les mêmes que l'écran de contrôle /dev/suivi)."""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))

from app.services import examen_au_suivi, profil_eleve, resultats_exercices, stats_cours, suivi_acquis  # noqa: E402


@pytest.fixture()
def dossiers(tmp_path, monkeypatch):
    monkeypatch.setattr(suivi_acquis, "DOSSIER", tmp_path / "acquis")
    monkeypatch.setattr(stats_cours, "DOSSIER", tmp_path / "stats")
    monkeypatch.setattr(resultats_exercices, "DOSSIER", tmp_path / "resultats")
    return tmp_path


def test_tous_les_scenarios_d_eleves_sont_conformes(dossiers, monkeypatch):
    import scenarios_suivi
    monkeypatch.setattr(scenarios_suivi.tempfile, "mkdtemp", lambda prefix="": str(dossiers))
    res = scenarios_suivi.jouer()
    assert len(res) >= 16
    assert {n: r["defaut"] for n, r in res.items() if r["defaut"]} == {}


def test_un_nouvel_eleve_n_a_ni_zero_sur_vingt_ni_diagnostic(dossiers):
    p = profil_eleve.profil("eleve_tout_neuf")
    assert p["resume"]["nouveau"] and p["resume"]["note20"] is None
    assert p["prochaine_etape"]["type"] == "debut" and p["etapes"] == []


def _reponse(slide: str, correct: bool, tentative: int, quand: str, **plus) -> dict:
    return {"deck_id": "d", "slide_id": slide, "cle": "q", "type": "qcm", "competence_ids": ["C1"], "correct": correct,
            "tentative": tentative, "quand": quand, **plus}


DECK = {"id": "d", "competences": [{"id": "C1", "label": "Notion"}],
        "activities": [{"id": "a", "slides": [{"id": "s1", "competence_ids": ["C1"]}]}]}


def _statut(evs: list[dict]) -> str:
    return suivi_acquis.bilan(evs, DECK)["competences"][0]["statut"]


def test_une_lacune_se_regagne_un_autre_jour_pas_le_meme_jour():
    rate = [_reponse("s1", False, 1, "2026-12-01T10:00:00+00:00"), _reponse("s1", False, 2, "2026-12-01T10:01:00+00:00")]
    assert _statut(rate) == "non_acquis"
    meme_jour = rate + [_reponse("x1", True, 1, "2026-12-01T11:00:00+00:00"), _reponse("x2", True, 1, "2026-12-01T12:00:00+00:00")]
    assert _statut(meme_jour) in ("partiel", "non_acquis")
    une = rate + [_reponse("x1", True, 1, "2026-12-03T11:00:00+00:00")]
    assert _statut(une) == "partiel"
    deux = une + [_reponse("x2", True, 1, "2026-12-04T11:00:00+00:00")]
    assert _statut(deux) == "acquis"
    # une nouvelle erreur après : elle retombe
    assert _statut(deux + [_reponse("x3", False, 1, "2026-12-05T11:00:00+00:00")]) != "acquis"


def test_le_raccourci_compris_ne_prouve_rien():
    compris = [_reponse("libre-retour-1", True, 1, "2026-12-01T10:00:00+00:00", source="raccourci")]
    assert _statut(compris) == "non_evalue"
    juste = [_reponse("s1", True, 1, "2026-12-01T10:00:00+00:00")]
    pas = _reponse("libre-retour-2", False, 1, "2026-12-01T10:05:00+00:00", source="raccourci")
    assert _statut(juste) == "acquis" and _statut(juste + [pas]) == "partiel"
    # « pas compris » juste après une question réussie au 2e essai : pas une deuxième erreur
    second = [_reponse("s1", False, 1, "2026-12-01T10:00:00+00:00"), _reponse("s1", True, 2, "2026-12-01T10:01:00+00:00")]
    assert _statut(second) == _statut(second + [pas]) == "partiel"


def test_examen_rate_puis_reussi_compte_un_deuxieme_essai(dossiers, monkeypatch):
    def faux(exam, question_index, score, points_max, exam_id=""):
        return [{"evenement": "examen_question", "cle": "e|x|", "resultat": "juste" if score else "fausse"},
                {"deck_id": "d", "slide_id": f"examen-{exam_id}-{question_index}", "cle": "q", "type": "examen",
                 "competence_ids": ["C1"], "correct": bool(score), "tentative": 1}]
    monkeypatch.setattr(examen_au_suivi, "evenements", faux)
    examen_au_suivi.noter("eleve_examen", {}, 0, 0.0, 1.0, "e")
    examen_au_suivi.noter("eleve_examen", {}, 0, 1.0, 1.0, "e")
    reponses = [e for e in suivi_acquis.lire("eleve_examen", "d")]
    assert [e["tentative"] for e in reponses] == [1, 2]
    assert suivi_acquis.bilan(reponses, DECK)["competences"][0]["statut"] == "partiel"


def test_les_rappels_annonces_sont_ceux_de_la_matiere_ouverte(dossiers, monkeypatch):
    """(09/12/2026, vu en prod) « 14 rappels de SVT » : 14 était le total de toutes les matières."""
    from app.services import memoire_longue
    monkeypatch.setattr(memoire_longue, "accueil", lambda evs: {"dus": {"svt": 5, "mathematiques": 4, "physique-chimie": 5}})
    p = profil_eleve.profil("eleve_rappels")
    rappel = next(a for a in p["a_faire"] if a["type"] == "rappel")
    assert rappel["nombre"] == 5 and p["prochaine_etape"]["titre"].startswith("5 rappels de ")
    assert p["resume"]["rappels_dus"] == 14
