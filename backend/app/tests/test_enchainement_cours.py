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


def test_la_diapositive_repond_a_la_question():
    """l'utilisateur : « ouverture d'une diapo selon la question demandée » (pas la première de la notion)."""
    rc = next(c for c in fiche_libre.competences() if c["deck_id"] == "phys_ch6_dipole_RC" and c["id"] == "C6")
    d = ec.pour_la_demande(rc, "c'est quoi la constante de temps tau")
    assert d and "τ" in d["titre"]
    assert "mitose" in ec.pour_la_demande(_comp("C4"), "شرح ليا la mitose")["titre"].lower()
    assert ec.pour_la_demande(rc, "واخا") is None


def test_accepter_la_suite_n_est_pas_repondre():
    for oui in ("واخا", "كمل", "ok vas y", "نكملو الدرس", "oui", "✅ J'ai compris"):
        assert ec.accepte_la_suite(oui), oui
    for non in ("oui il augmente", "Tétanos parfait", "nn", "علاش ؟", "c'est quoi la mitose"):
        assert not ec.accepte_la_suite(non), non


def test_explication_sans_question_et_qcm_du_cours():
    ds = ec.diapos_du_cours("phys_ch6_dipole_RC")
    avec = next(d for d in ds if d["qcm"])
    txt = ec.bloc_explication(avec, ec.suivante(avec), qcm=True)
    assert "AUCUNE question" in txt and "<reponse_tableau>" in txt and avec["qcm"]["options"][0] in txt
    sans = next(d for d in ds if not d["qcm"] and ec.suivante(d))
    txt = ec.bloc_explication(sans, ec.suivante(sans))
    assert "نكملو" in txt and "<reponse_tableau>{" not in txt
    q = avec["qcm"]
    assert ec.verdict_qcm(q, q["options"][q["correct"]]) is True
    assert ec.verdict_qcm(q, q["options"][(q["correct"] + 1) % len(q["options"])]) is False
    assert ec.verdict_qcm(q, "ما عرفتش") is None


def _faux(monkeypatch, exercice=None):
    ecrits = []
    monkeypatch.setattr(suivi_acquis, "lire", lambda sid: [])
    monkeypatch.setattr(suivi_acquis, "enregistrer", lambda sid, ev: ecrits.append(ev))
    h = types.SimpleNamespace(student_id="t", session_mode="libre", _plan_fermees=set())
    for nom in ("_diapos_faites_lues", "_marquer_faite", "_avancer_d_une_etape", "_etape_du_cours", "_noter_qcm_pose",
                "_une_seule_figure_ce_tour", "_avancer_le_plan", "_reprise_de_l_exercice"):
        setattr(h, nom, types.MethodType(getattr(sh.SessionHandler, nom), h))
    h._envoyer_plan_du_cours = lambda comp: None
    h._exercice_jamais_ouvert = lambda notion: exercice
    return h, ecrits


def test_question_puis_suite_du_plan(monkeypatch):
    h, ecrits = _faux(monkeypatch)
    c4 = _comp("C4")
    assert h._etape_du_cours(c4, "شرح ليا la mitose")
    d0 = h._diapo
    assert "mitose" in d0["titre"].lower() and h._tour_etape == "explique" and h._figure_etape == d0["figure"]
    assert "première fois" in h._bloc_etape and h._une_seule_figure_ce_tour() == bool(d0["figure"])
    h._etape_du_cours(c4, "oui il augmente")              # une phrase qui n'accepte pas la suite : même diapositive
    assert h._diapo["id"] == d0["id"] and h._figure_etape == ""
    h._etape_du_cours(c4, "واخا كمل")
    assert h._diapo["rang"] > d0["rang"] and ecrits[-1]["diapo"] == d0["id"] and h._figure_etape == h._diapo["figure"]


def test_qcm_de_la_diapositive_puis_retour(monkeypatch):
    h, ecrits = _faux(monkeypatch)
    ds = ec.diapos_du_cours(DECK)
    d = next(x for x in ds if x["qcm"] and x["competence"])
    h._diapo = ds[d["rang"] - 1]
    comp = ec.competence_de(d)
    h._etape_du_cours(comp, "واخا")
    if h._tour_etape == "propose_exercice":               # (pas d'exercice dans ce faux : ne doit pas arriver)
        raise AssertionError
    assert h._diapo["id"] == d["id"] and h._qcm_du_tour == d["qcm"]
    h._competence_du_tour = comp
    h._avancer_le_plan("aucune", "…")
    assert h._qcm_pose and h._qcm_pose["diapo"]["id"] == d["id"]
    bonne = d["qcm"]["options"][d["qcm"]["correct"]]
    h._etape_du_cours(comp, bonne)
    assert h._tour_etape == "retour_qcm" and "JUSTE" in h._bloc_etape and h._figure_etape == ""
    assert h._une_seule_figure_ce_tour() and ecrits[-1]["diapo"] == d["id"]
    h._avancer_le_plan("correct", "…")                    # la notion ne se ferme pas sur une réponse
    assert not h._plan_fermees and h._diapo["id"] == d["id"]
    h._etape_du_cours(comp, "واخا")
    assert h._diapo["rang"] > d["rang"] and not h._qcm_pose


def test_fin_de_notion_exercice_jamais_ouvert(monkeypatch):
    h, _ = _faux(monkeypatch, exercice={"id": "ex_test", "titre": "Exercice test"})
    ds = ec.diapos_du_cours(DECK)
    k = next(i for i in range(len(ds) - 1) if ds[i]["competence"] and ds[i + 1]["competence"]
             and ds[i]["competence"] != ds[i + 1]["competence"])
    h._diapo = ds[k]
    notion = ec.competence_de(ds[k])
    assert h._etape_du_cours(notion, "واخا")["id"] == notion["id"]
    assert h._tour_etape == "propose_exercice" and "ex_test" not in h._bloc_etape and "Exercice test" in h._bloc_etape
    assert h._plan_fermees and h._diapo["id"] == ds[k + 1]["id"] and h._figure_etape == ""
    garde = dict(h._exercice_propose)
    h._etape_du_cours(notion, ec.CHOIX_EXERCICE[0])
    assert h._tour_etape == "ouvre_exercice" and h._exercice_a_ouvrir["id"] == "ex_test" and "ex_test" in h._bloc_etape
    # il préfère continuer : la diapositive qui attendait s'explique, sans en sauter une
    h._exercice_propose = garde
    h._etape_du_cours(notion, ec.CHOIX_EXERCICE[1])
    assert h._tour_etape == "explique" and h._diapo["id"] == ds[k + 1]["id"] and h._figure_etape == ds[k + 1]["figure"]


def test_fin_du_cours_premiere_etape_du_cours_suivant(monkeypatch):
    h, _ = _faux(monkeypatch)
    derniere = ec.diapos_du_cours(DECK)[-1]
    apres = h._avancer_d_une_etape(derniere)
    assert apres and apres["deck_id"] == "svt_ch4_relation_gene_proteine"


def test_apres_l_exercice_correction_puis_reexplication(monkeypatch):
    """l'utilisateur : l'exercice est suivi — correction, réexplication jusqu'à ce qu'il comprenne ; noté en mémoire."""
    from app.services import banque_exercices as bx
    h, ecrits = _faux(monkeypatch)
    monkeypatch.setattr(bx, "resume_resultat", lambda sid, ex: {"id": ex, "statut": "moyen",
                        "texte": "Exercice ouvert tout à l'heure : « T » — 3/3 questions faites. Si c'est le moment, …"})
    monkeypatch.setattr(bx, "statuts", lambda sid: {"ex1": {"pertes": ["unité manquante", "résultat faux"],
                                                            "note": 2, "sur": 4}})
    c4 = _comp("C4")
    h._etape_du_cours(c4, "شرح ليا la mitose")
    d = h._diapo
    h._exercice_ouvert = "ex1"
    h._etape_du_cours(c4, "ساليت")
    assert h._tour_etape == "retour_exercice" and "unité manquante" in h._bloc_etape and "CORRECTION" in h._bloc_etape
    assert ecrits[-1]["evenement"] == "exercice_fait" and h._exercice_ouvert is None and h._figure_etape == ""
    h._etape_du_cours(c4, "ما فهمتش")
    assert "AUTREMENT" in h._bloc_etape and "unité manquante" in h._bloc_etape
    h._etape_du_cours(c4, "واضح")
    assert "résultat faux" in h._bloc_etape and "CORRECTION" in h._bloc_etape
    h._etape_du_cours(c4, "واخا فهمت")                   # tout est repris : le cours continue
    assert h._tour_etape == "explique" and h._diapo["rang"] > d["rang"] and h._reprise_exercice is None
