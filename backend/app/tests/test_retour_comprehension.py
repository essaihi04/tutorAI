"""Raccourcis « J'ai compris » / « Pas compris » du mode libre (06/12/2026)."""
from datetime import datetime, timezone

from app.services import fiche_libre, retour_comprehension as rc, suivi_acquis
from app.websockets.session_handler import SessionHandler


def _comp():
    comp = fiche_libre.trouver("les ondes mécaniques", "", "")
    assert comp
    return comp


def test_les_phrases_des_boutons_sont_reconnues_et_seulement_elles():
    assert rc.lire(rc.COMPRIS) == "compris"
    assert rc.lire(rc.PAS_COMPRIS) == "pas_compris"
    assert rc.lire("je n’ai pas compris") == "pas_compris"
    assert rc.lire("Compris !") == "compris"
    assert rc.lire("j'ai compris la diffraction mais pas la célérité") is None
    assert rc.lire("les ondes mécaniques") is None


def _avec_quand(e):
    return {**e, "quand": datetime.now(timezone.utc).isoformat()}


def test_pas_compris_ecarte_la_methode_montree_sur_cette_competence():
    comp = _comp()
    avant = suivi_acquis.methode_a_essayer([], comp["matiere"], comp["deck_id"], comp["id"])
    montree = avant["d_abord"]
    evs = [_avec_quand(rc.evenement(comp, montree, False))]
    apres = suivi_acquis.methode_a_essayer(evs, comp["matiere"], comp["deck_id"], comp["id"])
    assert montree in apres["echouees_ici"]
    assert apres["d_abord"] != montree


def test_compris_fait_remonter_la_methode_montree():
    comp = _comp()
    evs = [_avec_quand(rc.evenement(comp, "croquis", True)) for _ in range(3)]
    r = suivi_acquis.methode_a_essayer(evs, comp["matiere"], comp["deck_id"], comp["id"])
    assert r["d_abord"] == "croquis"


def test_la_consigne_dit_quoi_faire():
    pas = rc.consigne("pas_compris", "scene", {"d_abord": "scene", "sinon": "croquis"})
    assert "AUTREMENT" in pas and "le croquis" in pas and "pas de nouveau la scène animée" in pas
    oui = rc.consigne("compris", "animation")
    assert "Ne réexplique pas" in oui


class _Faux:
    _noter_retour_comprehension = SessionHandler._noter_retour_comprehension

    def __init__(self, comp, vu):
        self.student_id = "00000000-0000-0000-0000-00000000c0c0"
        self._competence_du_tour = comp
        self._dernier_visuel_libre = vu


def test_le_retour_est_note_avec_la_methode_de_la_derniere_figure(monkeypatch):
    notes = []
    monkeypatch.setattr(suivi_acquis, "enregistrer", lambda sid, e: notes.append(e) or e)
    comp = _comp()
    h = _Faux(comp, {"id": "schema:phys_ondes_mecaniques", "methode": "croquis", "comp": comp})
    assert h._noter_retour_comprehension(rc.PAS_COMPRIS) == "pas_compris"
    assert notes and notes[0]["methodes"]["visuel"] == "croquis" and notes[0]["correct"] is False
    assert notes[0]["competence_ids"] == [comp["id"]]
    # une phrase ordinaire : rien n'est noté
    notes.clear()
    assert h._noter_retour_comprehension("les ondes sonores") is None and not notes
    # figure montrée pour un autre cours : le retour ne la juge pas
    autre = dict(comp, deck_id="svt_ch2_role_muscle_strie_squelettique")
    h2 = _Faux(comp, {"id": "scene:x", "methode": "scene", "comp": autre})
    assert h2._noter_retour_comprehension(rc.COMPRIS) == "compris" and not notes
