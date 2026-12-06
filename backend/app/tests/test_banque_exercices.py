"""La banque d'exercices du mode libre (06/12/2026) : choix, demande, acquis."""
import json

import pytest

from app.services import banque_exercices as bx
from app.services import resultats_exercices as rx


@pytest.fixture
def banque(tmp_path, monkeypatch):
    index = tmp_path / "index.json"
    index.write_text(json.dumps({"version": 2, "exercices": [
        {"id": "phys_ex_ch6_rc_1", "matiere": "physique", "chapitre": "dipole_RC", "cours": "phys_ch6_dipole_RC",
         "titre": "Charge d'un condensateur", "niveau": "facile", "questions": 2, "cours_titre": "Dipôle RC"},
        {"id": "phys_ex_ch6_rc_2", "matiere": "physique", "chapitre": "dipole_RC", "cours": "phys_ch6_dipole_RC",
         "titre": "Constante de temps par la tangente", "niveau": "moyen", "questions": 2, "cours_titre": "Dipôle RC"},
        {"id": "phys_ex_ch6_rc_3", "matiere": "physique", "chapitre": "dipole_RC", "cours": "phys_ch6_dipole_RC",
         "titre": "Énergie stockée", "niveau": "difficile", "questions": 1, "cours_titre": "Dipôle RC"},
    ]}), encoding="utf-8")
    cab = tmp_path / "cablage.json"
    cab.write_text(json.dumps({"exercices": {
        "phys_ex_ch6_rc_1": {"cours": "phys_ch6_dipole_RC", "competences": ["C2", "C1"],
                             "questions": {"q1": ["C1"], "q2": ["C2"]}, "type_bac": "RC : charge",
                             "audit": {"gravite": "aucun"}},
        "phys_ex_ch6_rc_2": {"cours": "phys_ch6_dipole_RC", "competences": ["C2"], "questions": {"q1": ["C2"], "q2": ["C2"]},
                             "audit": {"gravite": "mineur"}},
        "phys_ex_ch6_rc_3": {"cours": "phys_ch6_dipole_RC", "competences": ["C2"], "questions": {"q1": ["C2"]},
                             "audit": {"gravite": "bloquant", "problemes": ["réponse fausse"]}},
    }}), encoding="utf-8")
    monkeypatch.setattr(rx, "INDEX", index)
    monkeypatch.setattr(bx, "CABLAGE", cab)
    bx._cache["cle"] = None
    return bx


def test_bloquant_jamais_servi(banque):
    ids = [it["id"] for it in banque.candidats(competence="phys_ch6_dipole_RC/C2")]
    assert "phys_ex_ch6_rc_3" not in ids
    assert ids[0] == "phys_ex_ch6_rc_1"          # C2 en compétence principale


def test_niveau_selon_l_etat_et_deja_reussi(banque):
    st = {"phys_ex_ch6_rc_1": {"statut": "reussi"}}
    ids = [it["id"] for it in banque.candidats(competence="phys_ch6_dipole_RC/C2", etat_competence="partiel", deja_faits=st)]
    assert ids[0] == "phys_ex_ch6_rc_2"          # le réussi passe après
    ids = [it["id"] for it in banque.candidats(cours="phys_ch6_dipole_RC", etat_competence="partiel")]
    assert ids[0] == "phys_ex_ch6_rc_2"          # partielle → moyen d'abord


@pytest.mark.parametrize("texte,attendu", [
    ("donne-moi un exercice", True),
    ("عطيني تمرين على RC", True),
    ("un exercice comme le bac sur le dipôle RC", True),
    ("بحال الباك عطيني تمرين", True),
    ("un exercice du bac sur RC", False),
    ("exercice type bac", False),
    ("exercice du national 2019", False),
    ("c'est quoi la constante de temps ?", False),
])
def test_demande_d_entrainement(texte, attendu):
    assert bx.demande_d_entrainement(texte) is attendu


def test_lire_et_retrouver(banque):
    assert banque.lire_choix("يلاه <exercice>phys_ex_ch6_rc_2</exercice>") == "phys_ex_ch6_rc_2"
    assert banque.retrouver("«PHYS_EX_CH6_RC_2»")["id"] == "phys_ex_ch6_rc_2"
    assert banque.retrouver("inconnu") is None


def test_evenement_acquis(banque):
    ev = banque.evenements_acquis({"exercice_id": "phys_ex_ch6_rc_1", "mode": "exercice", "question_id": "q2",
                                   "tentative": 2, "juste": True, "partiel": False})
    assert len(ev) == 1 and ev[0]["deck_id"] == "phys_ch6_dipole_RC"
    assert ev[0]["competence_ids"] == ["C2"] and ev[0]["correct"] is True and ev[0]["tentative"] == 2
    assert ev[0]["methodes"]["exercice"] is True
    # non jugée : rien ; partiellement juste : compte comme fausse pour l'acquisition
    assert banque.evenements_acquis({"exercice_id": "phys_ex_ch6_rc_1", "question_id": "q1", "juste": None}) == []
    ev = banque.evenements_acquis({"exercice_id": "phys_ex_ch6_rc_1", "question_id": "q1", "juste": True, "partiel": True})
    assert ev[0]["correct"] is False and ev[0]["competence_ids"] == ["C1"]


def test_evenement_compte_dans_le_bilan(banque):
    from app.services import suivi_acquis
    deck = {"competences": [{"id": "C1", "label": "Charge"}, {"id": "C2", "label": "Tau"}], "activities": []}
    evs = banque.evenements_acquis({"exercice_id": "phys_ex_ch6_rc_1", "question_id": "q2", "tentative": 1, "juste": True})
    b = suivi_acquis.bilan(evs, deck)
    c2 = next(c for c in b["competences"] if c["id"] == "C2")
    assert c2["statut"] == "acquis"


def test_bloc_prompt_interdit_d_inventer(banque):
    choisis = banque.candidats(competence="phys_ch6_dipole_RC/C2")
    t = banque.bloc_prompt(choisis, {}, True)
    assert "<exercice>phys_ex_ch6_rc_1</exercice>" in t and "JAMAIS" in t and "<exam_exercise>" in t
