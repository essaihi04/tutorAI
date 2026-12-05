"""La méthode de l'élève : par matière, les essais récents plus lourds, une autre approche après un échec (04/12/2026)."""
from app.services import banque, fiche_libre, suivi_acquis


def _ev(deck, comp, visuel, correct, n, quand=None):
    e = {"deck_id": deck, "slide_id": f"libre-{n}", "cle": "q", "type": "libre", "competence_ids": [comp],
         "methodes": {"visuel": visuel}, "correct": correct, "tentative": 1}
    if quand:
        e["quand"] = quand
    return e


MATHS, SVT = "math_ch1_limites_continuite", "svt_ch2_role_muscle_strie_squelettique"


def test_la_methode_est_calculee_par_matiere():
    evs = [_ev(MATHS, "K1", "animation", True, i) for i in range(3)] \
        + [_ev(SVT, "K1", "animation", False, 10 + i) for i in range(3)] \
        + [_ev(SVT, "K1", "schema", True, 20 + i) for i in range(3)]
    assert suivi_acquis.methodes_par_matiere(evs, "maths")["d_abord"] == "animation"
    svt = suivi_acquis.methodes_par_matiere(evs, "svt")
    assert svt["d_abord"] == "schema"
    assert svt["taux"]["animation"] == 0.0
    assert suivi_acquis.methodes_par_matiere(evs, "pc")["d_abord"] == ""


def test_les_essais_recents_pesent_plus_que_les_anciens():
    # longtemps la simulation a marché, puis elle échoue et le croquis réussit : la méthode change
    anciens = [_ev(MATHS, "K1", "simulation", True, i) for i in range(8)]
    recents = [_ev(MATHS, "K2", "simulation", False, 10 + i) for i in range(4)] \
        + [_ev(MATHS, "K2", "schema", True, 20 + i) for i in range(4)]
    m = suivi_acquis.methodes_par_matiere(anciens + recents, "maths")
    assert m["d_abord"] == "schema"
    # sans pondération, la simulation aurait encore 8/12 ≈ 0,67 de réussite
    assert m["taux"]["simulation"] < 0.5
    assert suivi_acquis.methodes_par_matiere(anciens, "maths")["d_abord"] == "simulation"


def test_l_heure_ordonne_les_essais_plutot_que_le_fichier():
    a = _ev(MATHS, "K1", "animation", False, 1, quand="2026-12-04T10:00:00+00:00")
    b = _ev(MATHS, "K1", "animation", True, 2, quand="2026-11-01T10:00:00+00:00")
    assert [p["slide_id"] for p, _ in suivi_acquis._essais_juges([a, b])] == ["libre-2", "libre-1"]


def test_pas_assez_d_essais_pas_de_methode_devinee():
    assert suivi_acquis.methodes_par_matiere([_ev(MATHS, "K1", "schema", True, 1)], "maths")["d_abord"] == ""


def test_une_methode_ratee_sur_la_competence_puis_relevee():
    evs = [_ev(MATHS, "K3", "animation", False, 1)]
    assert suivi_acquis.methodes_ratees_sur(evs, MATHS, "K3") == ["animation"]
    evs.append(_ev(MATHS, "K3", "animation", True, 2))
    assert suivi_acquis.methodes_ratees_sur(evs, MATHS, "K3") == []
    assert suivi_acquis.methodes_ratees_sur(evs, MATHS, "K1") == []


def _comp(deck, cid):
    return next(c for c in fiche_libre.competences() if c["deck_id"] == deck and c["id"] == cid)


def test_le_tuteur_essaie_d_abord_ce_qui_marche_puis_une_autre_approche():
    comp = _comp(MATHS, "K1")
    # en maths, l'animation marche avec lui…
    evs = [_ev(MATHS, "K2", "schema", ok, 40 + i) for i, ok in enumerate((True, False, True))] \
        + [_ev(MATHS, "K2", "animation", True, i) for i in range(6)]
    etat = fiche_libre.etat_de_l_eleve(evs, comp)
    assert etat["matiere"] == "maths" and etat["d_abord"] == "animation" and not etat["autre"]
    bloc = fiche_libre.bloc_prompt("comment lever une forme indéterminée", comp, etat)
    assert "essayer d'abord" in bloc and "animation pas à pas" in bloc and "en maths" in bloc
    assert fiche_libre.methodes_pour_la_banque(etat) == ("animation", [])
    # … mais elle vient d'échouer sur CETTE compétence : une autre approche
    evs.append(_ev(MATHS, "K1", "animation", False, 30))
    etat = fiche_libre.etat_de_l_eleve(evs, comp)
    assert etat["echoue"] == ["animation"] and etat["autre"] == "schema"
    bloc = fiche_libre.bloc_prompt("comment lever une forme indéterminée", comp, etat)
    assert "déjà échoué" in bloc and "autre approche" in bloc
    assert fiche_libre.methodes_pour_la_banque(etat) == ("croquis", ["animation"])


def test_une_matiere_ne_dicte_pas_la_methode_d_une_autre():
    comp = _comp(SVT, next(c["id"] for c in fiche_libre.competences() if c["deck_id"] == SVT))
    evs = [_ev(MATHS, "K2", "animation", True, i) for i in range(5)]
    etat = fiche_libre.etat_de_l_eleve(evs, comp)
    assert etat["matiere"] == "svt" and etat["d_abord"] == "" and etat["marchent"] == []
    assert "en SVT" in fiche_libre.bloc_prompt("le muscle", comp, etat)


def test_la_banque_propose_d_abord_la_methode_de_l_eleve_sur_la_competence():
    comp = {"deck_id": "deck_x", "id": "K1"}
    base = dict(matiere="maths", chapitre="", notions=["limite"], ouvrir={"url": "/x"})
    items = []
    for ident, genre, methode in (("anim:a", "scene", "animation"), ("schema:b", "croquis", "croquis"),
                                  ("sim:c", "simulation", "simulation")):
        it = banque._item(ident, genre, "Limite en un point", **base)
        it["methode"], it["competences"] = methode, ["deck_x:K1"]
        items.append(it)
    hors = banque._item("schema:z", "croquis", "Autre chose", "maths", "", ["suite"], {"schema_id": "z"})
    items.append(hors)
    ids = [c["id"] for c in banque.candidats("je comprends pas", items, competence=comp, methode_d_abord="simulation")]
    assert ids[0] == "sim:c" and "schema:z" not in ids and len(ids) == 3
    ids = [c["id"] for c in banque.candidats("je comprends pas", items, competence=comp,
                                             methode_d_abord="croquis", methodes_evitees=["animation"])]
    assert ids[0] == "schema:b" and ids[-1] == "anim:a"


def test_le_visuel_montre_est_compte_avec_sa_methode():
    assert fiche_libre.visuel_de({"type": "scene", "methode": "animation"}) == "animation"
    assert fiche_libre.visuel_de({"type": "croquis", "methode": "croquis"}) == "schema"
    assert fiche_libre.visuel_de({"type": "modele3d"}) == "simulation"


def test_chaque_visuel_des_index_est_dans_la_banque_avec_sa_competence():
    """Les 23 index (data/banque/) : aucun visuel perdu au chargement, chacun relié à son cours, et la compétence
    du tour fait sortir au moins deux méthodes quand l'index en a deux."""
    items = {it["id"]: it for it in banque.banque_fixe()}
    index = banque.lire_index()
    assert len(index) == 23
    par_url = {it["ouvrir"].get("url"): it for it in items.values() if it["ouvrir"].get("url")}
    for d in index:
        for e in d["items"]:
            it = items.get(e["id"]) or par_url.get((e.get("ouvrir") or {}).get("url"))
            assert it, f"{d['deck_id']} : {e['id']} absent de la banque"
            for cid in e["competences"]:
                assert f"{d['deck_id']}:{cid}" in it["competences"]
    comp = _comp(MATHS, "K1")
    choisis = banque.candidats("je n'ai pas compris", items.values(), competence=comp, matiere="maths")
    assert len({c["methode"] for c in choisis if f"{MATHS}:K1" in c["competences"]}) >= 2
