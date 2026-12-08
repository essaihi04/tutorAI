"""08/12/2026 : le mode libre suit l'enchaînement du mode cours, étape après étape."""
import types

from app.services import banque, enchainement_cours as ec, fiche_libre, suivi_acquis
from app.websockets import session_handler as sh

DECK = "svt_ch3_notion_information_genetique"


def _comp(cid):
    return next(c for c in fiche_libre.competences() if c["deck_id"] == DECK and c["id"] == cid)


def test_ordre_du_mode_cours_et_figures_en_banque():
    ds = ec.diapos_du_cours(DECK)
    assert len(ds) > 40 and ds[0]["rang"] == 0
    ids = {it["id"] for it in banque._scenes_des_cours()}
    figures = [d["figure"] for d in ds if d["figure"]]
    assert figures and all(f in ids for f in figures)


def test_suivante_et_premiere_de_la_competence():
    d = ec.premiere_de_la_competence(_comp("C6"))
    assert d["competence"] == "C6"
    s = ec.suivante(d)
    assert s["rang"] == d["rang"] + 1
    assert ec.suivante(d, {s["id"]})["rang"] == d["rang"] + 2      # une étape faite est sautée
    txt = ec.bloc_prompt(d, s)
    assert "ÉTAPE DU COURS" in txt and s["titre"] in txt


def _faux(monkeypatch):
    ecrits = []
    monkeypatch.setattr(suivi_acquis, "lire", lambda sid: [])
    monkeypatch.setattr(suivi_acquis, "enregistrer", lambda sid, ev: ecrits.append(ev))
    h = types.SimpleNamespace(student_id="t", session_mode="libre", _plan_fermees=set())
    for nom in ("_diapos_faites_lues", "_avancer_d_une_etape", "_etape_du_cours"):
        setattr(h, nom, types.MethodType(getattr(sh.SessionHandler, nom), h))
    return h, ecrits


def test_le_tuteur_avance_d_une_etape_sur_kmel(monkeypatch):
    h, ecrits = _faux(monkeypatch)
    c6 = _comp("C6")
    assert h._etape_du_cours(c6, "شنو هو l'ADN")["id"] == "C6"
    d0 = h._diapo
    h._etape_du_cours(c6, "واخا كمل")
    assert h._diapo["rang"] == d0["rang"] + 1 and ecrits[-1]["diapo"] == d0["id"]
    h._etape_du_cours(c6, "A مع T")                                   # une réponse : on reste sur l'étape
    assert h._diapo["rang"] == d0["rang"] + 1


def test_fin_du_cours_premiere_etape_du_cours_suivant(monkeypatch):
    h, _ = _faux(monkeypatch)
    derniere = ec.diapos_du_cours(DECK)[-1]
    apres = h._avancer_d_une_etape(derniere)
    assert apres and apres["deck_id"] == "svt_ch4_relation_gene_proteine"


def test_une_reponse_meme_fausse_ferme_la_notion_pour_la_seance(monkeypatch):
    """l'utilisateur : une question une seule fois ; même notion = pas reposée dans la même séance."""
    h, ecrits = _faux(monkeypatch)
    h._avancer_le_plan = types.MethodType(sh.SessionHandler._avancer_le_plan, h)
    h._envoyer_plan_du_cours = lambda comp: None
    c6 = _comp("C6")
    h._etape_du_cours(c6, "شنو هو l'ADN")
    d0 = h._diapo
    h._competence_du_tour = c6
    h._avancer_le_plan("faux", "")
    assert ecrits[-1]["diapo"] == d0["id"] and h._diapo is None
    assert "svt_ch3_notion_information_genetique/C6" in {f"{x}" for x in h._plan_fermees} or h._plan_fermees
    assert h._a_suivre and h._a_suivre["id"] != "C6"
    d1 = ec.premiere_de_la_competence(h._a_suivre)
    assert h._etape_du_cours(h._a_suivre, "واخا")["id"] == h._a_suivre["id"] and h._diapo["id"] == d1["id"]


def test_deux_a_trois_diapos_avant_une_question(monkeypatch):
    """l'utilisateur : pas une question à chaque explication ; deux à trois diapositives d'affilée, puis une."""
    d = ec.premiere_de_la_competence(_comp("C6"))
    grp = ec.groupe(d)
    assert 2 <= len(grp) <= 3 and [x["rang"] for x in grp] == list(range(d["rang"], d["rang"] + len(grp)))
    txt = ec.bloc_prompt(grp, ec.suivante(grp[-1], {x["id"] for x in grp}))
    assert "D'AFFILÉE" in txt and "UNE seule question" in txt and all(x["titre"] in txt for x in grp)
    assert "UNE seule question" in ec.rappel_final(len(grp))
    h, ecrits = _faux(monkeypatch)
    h._groupe = grp
    apres = h._avancer_d_une_etape(grp[0])
    assert [e["diapo"] for e in ecrits] == [x["id"] for x in grp]      # tout le groupe est fait
    assert apres["rang"] > grp[-1]["rang"]
