"""La mémoire de l'élève et la réexplication dans le mode libre (07/12/2026)."""
import json
from datetime import datetime, timedelta, timezone

import pytest

from app.services import accueil_libre, memoire_libre, memoire_longue as ml, retour_comprehension as rc, suivi_acquis
from app.services.session_mode import ModeSession
from app.websockets.session_handler import SessionHandler

MAINTENANT = datetime(2026, 12, 7, 17, 0, tzinfo=timezone.utc)


@pytest.fixture(scope="module")
def cours():
    return ml.tous_les_cours()


@pytest.fixture(scope="module")
def comp_avec_rappels(cours):
    for cid, deck in cours.items():
        for c in deck.get("competences") or []:
            if c.get("rappels") and ml.matiere_de(cid, deck):
                return cid, c
    pytest.skip("aucun cours avec des rappels")


def _reponse(deck_id: str, comp_id: str, correct: bool, jours: int) -> dict:
    return {"deck_id": deck_id, "competence_ids": [comp_id], "correct": correct, "type": "libre",
            "quand": (MAINTENANT - timedelta(days=jours)).isoformat()}


# ── souvenirs ─────────────────────────────────────────────────────

def test_les_matieres_de_l_acces_deviennent_celles_de_la_memoire():
    assert memoire_libre.matieres_memoire({"physique", "chimie", "svt"}) in (["physique-chimie", "svt"],
                                                                             ["svt", "physique-chimie"])
    assert memoire_libre.matieres_memoire(()) == list(memoire_libre.TOUTES)


def test_une_notion_ratee_recemment_est_a_reprendre(cours, comp_avec_rappels):
    cid, c = comp_avec_rappels
    evs = [_reponse(cid, c["id"], False, 2)]
    reprendre = memoire_libre.a_reprendre(evs, MAINTENANT, cours)
    assert reprendre and reprendre[0]["competence_id"] == c["id"] and reprendre[0]["jours"] == 2
    assert reprendre[0]["label"] == c["label"]


def test_une_notion_reussie_ensuite_ou_trop_ancienne_ne_l_est_plus(cours, comp_avec_rappels):
    cid, c = comp_avec_rappels
    assert memoire_libre.a_reprendre([_reponse(cid, c["id"], False, 3), _reponse(cid, c["id"], True, 1)],
                                     MAINTENANT, cours) == []
    assert memoire_libre.a_reprendre([_reponse(cid, c["id"], False, 40)], MAINTENANT, cours) == []


def test_un_rappel_du_apparait_dans_la_matiere_de_l_eleve(cours, comp_avec_rappels):
    cid, c = comp_avec_rappels
    evs = [_reponse(cid, c["id"], True, 2)]            # appris il y a 2 jours : dû à J+1
    matiere = ml.matiere_de(cid, cours[cid])
    rappels = memoire_libre.rappels_dus(evs, [matiere], MAINTENANT, cours)
    assert rappels and rappels[0]["competence_id"] == c["id"]
    autre = next(m for m in memoire_libre.TOUTES if m != matiere)
    assert memoire_libre.rappels_dus(evs, [autre], MAINTENANT, cours) == []


def test_le_salut_propose_un_seul_souvenir_precis():
    s = {"a_reprendre": [{"label": "Le dipôle RC", "cours_titre": "Dipôle RC", "jours": 1}],
         "rappels": [{"competence": "Autre", "cours_titre": "X"}], "derniere_activite": 6}
    bloc = memoire_libre.bloc_ouverture(s)
    assert "Le dipôle RC" in bloc and "hier" in bloc and "Autre" not in bloc
    assert "sans reproche" in bloc
    assert memoire_libre.bloc_ouverture({"a_reprendre": [], "rappels": []}) == ""
    assert memoire_libre.bloc_ouverture(None) == ""


# ── rappel : du bouton de l'accueil à l'échelle J+1, J+3… ──────────

def test_le_bouton_rappel_est_reconnu_par_le_serveur(cours, comp_avec_rappels):
    cid, c = comp_avec_rappels
    r = memoire_libre.rappels_dus([_reponse(cid, c["id"], True, 2)], [ml.matiere_de(cid, cours[cid])], MAINTENANT, cours)[0]
    bouton = memoire_libre.suggestion_rappel(r)
    assert bouton["source"] == "rappel"
    assert memoire_libre.rappel_demande(bouton["prompt"], [r]) == r
    assert memoire_libre.rappel_demande("explique-moi les ondes", [r]) is None
    assert r["question"]["prompt"] in memoire_libre.consigne_rappel(r)


def test_un_rappel_reussi_du_premier_coup_monte_d_une_marche(cours, comp_avec_rappels):
    cid, c = comp_avec_rappels
    evs = [_reponse(cid, c["id"], True, 2)]
    r = memoire_libre.rappels_dus(evs, [ml.matiere_de(cid, cours[cid])], MAINTENANT, cours)[0]
    e = {**memoire_libre.evenement_rappel(r, True), "quand": MAINTENANT.isoformat()}
    plan = ml.planning([*evs, e], cours)[f"{cid}::{c['id']}"]
    assert plan["marche"] == 1


class FauxWebSocket:
    async def send_json(self, message: dict):
        pass


def _handler(tmp_path, monkeypatch) -> SessionHandler:
    monkeypatch.setattr(suivi_acquis, "DOSSIER", tmp_path)
    h = SessionHandler.__new__(SessionHandler)
    h.websocket = FauxWebSocket()
    h._mode = ModeSession("question")
    h.student_id = "eleve-1"
    return h


def test_le_handler_note_le_rappel_apres_deux_essais(tmp_path, monkeypatch, cours, comp_avec_rappels):
    cid, c = comp_avec_rappels
    h = _handler(tmp_path, monkeypatch)
    r = memoire_libre.rappels_dus([_reponse(cid, c["id"], True, 2)], [ml.matiere_de(cid, cours[cid])], MAINTENANT, cours)[0]
    h._rappel_en_cours = {**r, "posee": False, "tours": 0, "premier": None}
    h._noter_rappel_libre("aucune")          # le tour qui pose la question
    h._noter_rappel_libre("faux")            # premier essai
    assert h._rappel_en_cours is not None
    h._noter_rappel_libre("correct")         # second essai
    assert h._rappel_en_cours is None
    e = json.loads((tmp_path / "eleve1.jsonl").read_text(encoding="utf-8").splitlines()[-1])
    assert e["evenement"] == "rappel" and e["correct"] is False and e["correct_2"] is True
    assert e["competence_id"] == c["id"] and "prochaine" in e


def test_un_rappel_sans_reponse_est_abandonne(tmp_path, monkeypatch):
    h = _handler(tmp_path, monkeypatch)
    h._rappel_en_cours = {"cours_id": "x", "competence_id": "K1", "posee": False, "tours": 0, "premier": None}
    for _ in range(1 + memoire_libre.TOURS_MAX_RAPPEL):
        h._noter_rappel_libre("aucune")
    assert h._rappel_en_cours is None


# ── « ما فهمتش » : le cycle de reprise ─────────────────────────────

@pytest.mark.parametrize("texte", ["ما فهمتش", "ما فهمتش هادي", "j'ai pas compris là", "ma fhemtch", "لم أفهم",
                                   "je comprends rien", "mafhamtch a ustad", "je suis perdu"])
def test_pas_compris_dit_librement(texte):
    assert rc.lire_libre(texte) == "pas_compris"


@pytest.mark.parametrize("texte", ["je n'ai pas compris la loi de Newton", "c'est quoi le dipôle RC",
                                   "j'ai compris la diffraction mais pas la célérité",
                                   "ما فهمت والو ف الموجات الميكانيكية", ""])
def test_une_nouvelle_demande_n_est_pas_un_retour(texte):
    assert rc.lire_libre(texte) is None


def test_la_consigne_change_a_chaque_cycle():
    un, deux, trois = (rc.consigne("pas_compris", "", None, cycle=n) for n in (1, 2, 3))
    assert "AUTREMENT" in un
    assert "EXEMPLE CONCRET" in deux and "JUMELLE" in deux
    assert "cahier" in trois and "demain" in trois
    assert len({un, deux, trois}) == 3


def test_le_handler_compte_les_cycles_et_note_l_echec(tmp_path, monkeypatch):
    h = _handler(tmp_path, monkeypatch)
    h._competence_du_tour = {"deck_id": "phys_ch2_dipole_rc", "id": "K3", "label": "Charge du condensateur",
                             "matiere": "physique"}
    h._noter_retour_comprehension("ما فهمتش")
    h._noter_retour_comprehension("j'ai pas compris là")
    assert h._cycle_reprise == 2
    lignes = (tmp_path / "eleve1.jsonl").read_text(encoding="utf-8").splitlines()
    assert len(lignes) == 2 and all(json.loads(x)["correct"] is False for x in lignes)
    h._noter_retour_comprehension(rc.COMPRIS)
    assert h._cycle_reprise == 0


# ── l'accueil ────────────────────────────────────────────────────

def test_le_rappel_passe_en_tete_de_l_accueil():
    rappel = {"source": "rappel", "competence": "c/K1", "label": "Limites", "prompt": "Rappel du jour : …"}
    cours_ = {"source": "cours", "competence": "c/K2", "label": "Dérivée", "prompt": "…"}
    out = accueil_libre.suggestions("x", {"rappel": [rappel], "cours": [cours_]})
    assert out[0]["source"] == "rappel" and out[1]["source"] == "cours"
