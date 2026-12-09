"""Le cours du soir (09/12/2026) : calendrier de la classe, répartition des matières, contrôle, réglage par l'IA."""
from datetime import date

import pytest

from app.services import planning_eleve as pl


@pytest.fixture()
def calendrier(monkeypatch):
    """Trois matières, dont une quatrième ajoutée sans toucher au code : tout vient des données."""
    def cours(prefixe, n, pas=10):
        return [{"id": f"{prefixe}{i}", "titre": f"{prefixe} {i}", "semestre": "S1", "en_ligne": True,
                 "debut": date.fromordinal(date(2026, 9, 14).toordinal() + i * pas).isoformat(),
                 "fin": date.fromordinal(date(2026, 9, 14).toordinal() + (i + 1) * pas - 1).isoformat()} for i in range(n)]
    cal = {"examen": "2027-06-01", "revision_jours": 30, "matieres": {
        "mathematiques": {"cle": "mathematiques", "nom": "maths", "poids": 7.0, "cours": cours("math_", 6)},
        "physique-chimie": {"cle": "physique-chimie", "nom": "physique-chimie", "poids": 7.0, "cours": cours("phys_", 6)},
        "svt": {"cle": "svt", "nom": "SVT", "poids": 5.0, "cours": cours("svt_", 6)},
        "anglais": {"cle": "anglais", "nom": "anglais", "poids": 2.0, "cours": cours("ang_", 6)}}}
    monkeypatch.setattr(pl, "calendrier", lambda: cal)
    return cal


REGL = {**pl.DEFAUT, "jours": [0, 1, 2, 3, 4, 5]}
JOUR = date(2026, 10, 7)        # mercredi ; la classe est sur le 3e cours (indice 2) de chaque matière


def test_la_repartition_suit_les_coefficients_et_accueille_une_nouvelle_matiere(calendrier):
    suite = pl._cycle(pl.poids_effectifs(REGL, JOUR, {}))
    assert len(suite) == pl.CYCLE and set(suite) == {"mathematiques", "physique-chimie", "svt", "anglais"}
    assert suite.count("mathematiques") > suite.count("anglais")
    assert all(suite[i] != suite[i + 1] or suite[i] != suite[i + 2] for i in range(len(suite) - 2))   # jamais 3 de suite


def test_une_matiere_mise_de_cote_ou_renforcee(calendrier):
    regl = {**REGL, "poids": {"anglais": 0, "svt": 3}}
    suite = pl._cycle(pl.poids_effectifs(regl, JOUR, {}))
    assert "anglais" not in suite and suite.count("svt") >= suite.count("mathematiques")


def test_la_seance_suit_la_classe_puis_avance(calendrier):
    regl = {**REGL, "poids": {"physique-chimie": 0, "svt": 0, "anglais": 0}}
    s = pl.seance(JOUR, regl, {})
    assert s["genre"] == "classe" and s["cours"] == "math_2"
    fait = {"math_2": {"vu_pourcent": 100}}
    lacune = [{"type": "exercice", "cours": "math_1", "competence": "C1", "label": "Dériver", "exercice": {"id": "ex1"}}]
    s = pl.seance(JOUR, regl, fait, lacune)
    assert s["genre"] == "lacune" and s["exercice"] == "ex1"
    s = pl.seance(JOUR, regl, fait)
    assert s["genre"] == "rattrapage" and s["cours"] == "math_1"            # le plus récent des cours passés
    tout = {f"math_{i}": {"vu_pourcent": 100} for i in range(3)}
    s = pl.seance(JOUR, regl, tout)
    assert s["genre"] == "avance" and s["cours"] == "math_3"
    assert pl.seance(date(2026, 10, 11), regl, {}) is None                  # dimanche : pas de cours


def test_l_eleve_recale_sa_classe(calendrier):
    m = calendrier["matieres"]["mathematiques"]
    assert pl.position_classe(m, REGL, JOUR) == 2
    regl = pl.valider({"classe": {"mathematiques": "math_4", "svt": "inconnu"}}, REGL, JOUR)
    assert regl["classe"] == {"mathematiques": {"cours": "math_4", "depuis": JOUR.isoformat()}}
    assert pl.position_classe(m, regl, JOUR) == 4
    assert pl.position_classe(m, regl, date(2026, 10, 18)) == 5            # onze jours après : le cours suivant


def test_semaine_de_controle_les_autres_cours_attendent(calendrier):
    regl = pl.valider({"controles": [{"matiere": "svt", "date": "2026-10-10", "cours": ["svt_1", "svt_2", "faux"]},
                                     {"matiere": "latin", "date": "2026-10-12"},
                                     {"matiere": "svt", "date": "2026-10-01"}]}, REGL, JOUR)
    assert [(c["matiere"], c["date"], c["cours"]) for c in regl["controles"]] == [("svt", "2026-10-10", ["svt_1", "svt_2"])]
    assert regl["controles"][0]["note_le"] == JOUR.isoformat()
    toutes = [s for d in (7, 8, 9) for s in pl.seances_du_jour(date(2026, 10, d), regl, {}, aujourd_hui=JOUR)]
    assert toutes and all(s["genre"] == "controle" and s["matiere"] == "svt" for s in toutes)
    assert {s.get("cours") for s in toutes if s["nature"] == "cours"} == {"svt_1", "svt_2"}
    assert pl.seance(date(2026, 10, 10), regl, {}, aujourd_hui=JOUR)["genre"] != "controle"   # le soir du contrôle : fini
    assert pl.seance(date(2026, 10, 12), regl, {}, aujourd_hui=JOUR)["genre"] != "controle"   # lundi : tout reprend


# ── Plusieurs contrôles, plusieurs séances, le volume selon les faiblesses (10/12/2026) ──

def _plan(controles, regl=None, cours=None, jour=JOUR):
    r = {**REGL, **(regl or {})}
    r = {**r, **pl.valider({"controles": controles}, r, jour)}
    return r, pl.plan_controles(r, cours or {}, [], jour)


def _seances(plan, matiere=None):
    return [s for ss in plan["jours"].values() for s in ss if matiere is None or s["matiere"] == matiere]


def test_deux_controles_le_meme_jour_sont_prepares_tous_les_deux(calendrier):
    _, plan = _plan([{"matiere": "mathematiques", "date": "2026-10-13", "cours": ["math_1", "math_2"]},
                     {"matiere": "svt", "date": "2026-10-13", "cours": ["svt_1"]}])
    assert {b["matiere"] for b in plan["controles"]} == {"mathematiques", "svt"}
    assert all(b["manque_minutes"] == 0 and b["prevu_minutes"] == b["besoin_minutes"] for b in plan["controles"])
    assert _seances(plan, "mathematiques") and _seances(plan, "svt")
    assert max(len(ss) for ss in plan["jours"].values()) >= 2          # des soirs à plusieurs séances


def test_une_semaine_de_controles_partage_les_soirs_et_reprend_apres_chacun(calendrier):
    _, plan = _plan([{"matiere": "mathematiques", "date": "2026-10-12"},
                     {"matiere": "physique-chimie", "date": "2026-10-14"},
                     {"matiere": "svt", "date": "2026-10-16"}])
    assert all(b["manque_minutes"] == 0 for b in plan["controles"])
    for d, ss in plan["jours"].items():
        for s in ss:
            assert d < s["controle"]["date"]                            # jamais une révision après son contrôle
    apres_maths = [s for d, ss in plan["jours"].items() if d >= "2026-10-12" for s in ss]
    assert apres_maths and all(s["matiere"] != "mathematiques" for s in apres_maths)
    # chaque contrôle a son « sujet type contrôle », la veille de son contrôle (ou le dernier soir avant)
    for b in plan["controles"]:
        entr = [s for s in _seances(plan, b["matiere"]) if s["nature"] == "entrainement"]
        assert len(entr) == 1 and entr[0]["date"] < b["date"]


def test_un_cours_faible_a_plus_de_volume_qu_un_cours_su(calendrier):
    cours = {"math_1": {"vu_pourcent": 100, "lectures_terminees": 1, "competences": {"non_acquis": 0, "partiel": 0}},
             "math_2": {"vu_pourcent": 50, "competences": {"non_acquis": 2, "partiel": 1}}}
    _, plan = _plan([{"matiere": "mathematiques", "date": "2026-10-13", "cours": ["math_1", "math_2"]}], cours=cours)
    par = {c["titre"]: c for c in plan["controles"][0]["cours"]}
    assert par["math_ 2"]["besoin_minutes"] == 4 * 30 and par["math_ 1"]["besoin_minutes"] == 30
    assert par["math_ 2"]["prevu_minutes"] > par["math_ 1"]["prevu_minutes"]
    faible = [s for s in _seances(plan) if s.get("cours") == "math_2"]
    assert any("à revoir" in s["detail"] for s in faible)


def test_quand_le_volume_manque_les_seances_s_allongent_et_se_multiplient(calendrier):
    lourd = {f"svt_{i}": {"vu_pourcent": 0, "competences": {"non_acquis": 2, "partiel": 2}} for i in range(4)}
    _, plan = _plan([{"matiere": "svt", "date": "2026-10-09", "cours": ["svt_0", "svt_1", "svt_2", "svt_3"]}], cours=lourd)
    seances = _seances(plan)
    assert max(s["minutes"] for s in seances) > 30                     # plus de 30 min quand il faut du volume
    assert max(s["minutes"] for s in seances) <= pl.DUREE_MAX
    assert all(sum(s["minutes"] for s in ss) <= pl.MINUTES_JOUR_MAX for ss in plan["jours"].values())
    assert max(len(ss) for ss in plan["jours"].values()) == 2          # au plus `seances_max` séances le soir
    for ss in plan["jours"].values():                                   # l'une après l'autre, avec la pause
        for a, b in zip(ss, ss[1:]):
            assert b["debut_minutes"] >= a["debut_minutes"] + a["minutes"] + pl.PAUSE


def test_note_la_veille_il_manque_du_volume_et_on_propose(calendrier):
    lourd = {f"svt_{i}": {"vu_pourcent": 0, "competences": {"non_acquis": 1}} for i in range(3)}
    _, plan = _plan([{"matiere": "svt", "date": "2026-10-08", "cours": ["svt_0", "svt_1", "svt_2"]}], cours=lourd)
    b = plan["controles"][0]
    assert b["soirs"] == 1 and b["manque_minutes"] > 0
    types = {x["type"] for x in plan["propositions"]}
    assert "manque" in types and "seances_max" in types
    assert any("Il manque" in x["texte"] for x in plan["propositions"])


def test_peu_de_soirs_on_propose_des_soirs_en_plus_et_ils_comptent(calendrier):
    regl = {"jours": [1, 3]}                                            # mardi et jeudi seulement
    controles = [{"matiere": "physique-chimie", "date": "2026-10-12", "cours": ["phys_1", "phys_2", "phys_3", "phys_4"]}]
    r, plan = _plan(controles, regl=regl)
    prop = next(x for x in plan["propositions"] if x["type"] == "jours_en_plus")
    assert prop["dates"] and all(date.fromisoformat(x).weekday() not in (1, 3) for x in prop["dates"])
    avant = plan["controles"][0]["manque_minutes"]
    r2 = {**r, **pl.valider({"jours_en_plus": prop["dates"]}, r, JOUR)}
    plan2 = pl.plan_controles(r2, {}, [], JOUR)
    assert plan2["controles"][0]["manque_minutes"] < avant
    assert set(prop["dates"]) & set(plan2["jours"])                      # les soirs ajoutés ont des séances


def test_tard_le_soir_on_ne_depasse_pas_minuit_et_on_propose_plus_tot(calendrier):
    _, plan = _plan([{"matiere": "mathematiques", "date": "2026-10-10", "cours": ["math_1", "math_2"]}],
                    regl={"heure": 22, "minutes": 60})
    for ss in plan["jours"].values():
        fin = max(s["debut_minutes"] + s["minutes"] for s in ss)
        assert fin <= 24 * 60
    assert any(x["type"] == "heure" and x["valeur"] < 22 for x in plan["propositions"])


def test_une_seance_le_matin_peut_reviser_le_jour_meme(calendrier):
    _, soir = _plan([{"matiere": "svt", "date": "2026-10-09", "cours": ["svt_1"]}])
    _, matin = _plan([{"matiere": "svt", "date": "2026-10-09", "cours": ["svt_1"]}], regl={"heure": 6})
    assert "2026-10-09" not in soir["jours"] and "2026-10-09" in matin["jours"]


def test_le_meme_controle_note_deux_fois_n_en_fait_qu_un(calendrier):
    r = pl.valider({"controles": [{"matiere": "svt", "date": "2026-10-13", "cours": ["svt_1"]},
                                  {"matiere": "svt", "date": "2026-10-13", "cours": ["svt_2"]},
                                  {"matiere": "mathematiques", "date": "2026-10-13", "cours": []}]}, REGL, JOUR)
    assert [(c["matiere"], c["cours"]) for c in r["controles"]] == [("svt", ["svt_1", "svt_2"]), ("mathematiques", [])]
    assert pl.valider({"seances_max": 9}, REGL, JOUR)["seances_max"] == 2 and pl.valider({"seances_max": 3}, REGL, JOUR)["seances_max"] == 3
    assert pl.valider({"jours_en_plus": ["2026-10-11", "2026-10-01", "x"]}, REGL, JOUR)["jours_en_plus"] == ["2026-10-11"]


def test_a_l_approche_de_l_examen_on_revise(calendrier):
    s = pl.seance(date(2027, 5, 20), REGL, {})
    assert s["genre"] == "revision" and "national" in s["titre"]


def test_les_reglages_de_l_ia_sont_bornes(calendrier):
    r = pl.reglages_depuis_ia('Voici : {"jours": [1, 3, 9, "x"], "heure": 99, "minutes": 45, "poids": {"svt": 12, "latin": 2}, '
                              '"autre": 1, "explication": "Je mets tes cours le mardi et le jeudi."}')
    assert r["explication"].startswith("Je mets") and "autre" not in r["changements"]
    v = pl.valider(r["changements"], REGL, JOUR)
    assert v["jours"] == [1, 3] and v["heure"] == 20 and v["minutes"] == 45 and v["poids"] == {"svt": 3.0}
    assert pl.reglages_depuis_ia("pas de json") is None
    assert pl.valider({"jours": []}, REGL, JOUR)["jours"] == REGL["jours"]   # jamais « aucun jour »


def test_le_vrai_calendrier_suit_les_notes_officielles():
    cal = pl.calendrier()
    assert {"mathematiques", "physique-chimie", "svt"} <= set(cal["matieres"])
    assert cal["examen"] == "2027-06-01" and len(cal["vacances"]) == 5
    for m in cal["matieres"].values():
        dates = [c["debut"] for c in m["cours"]]
        assert dates == sorted(dates) and all(c["debut"] <= c["fin"] for c in m["cours"])
        ids = [c["id"] for c in m["cours"]]
        assert len(ids) == len(set(ids))
    # nombre de devoirs surveillés par an : notes 142-08 (maths), 142-09 (physique-chimie), 142-10 (SVT, option PC)
    assert {k: len(m["controles"]) for k, m in cal["matieres"].items()} == {"mathematiques": 6, "physique-chimie": 6, "svt": 4}
    pc = cal["matieres"]["physique-chimie"]
    premier = pc["controles"][0]["cours"]                 # physique et chimie en parallèle dès le premier devoir
    assert "phys_ch1_waves_exemple" in premier and "phys_ch10_cinetique" in premier
    assert "phys_ch6_dipole_RC" in pc["controles"][1]["cours"] and "phys_ch8_circuit_RLC" in pc["controles"][2]["cours"]


def test_le_devoir_officiel_qui_approche_est_propose_une_seule_fois():
    jour = date(2026, 12, 9)
    prevus = pl.controles_prevus(pl.DEFAUT, jour)
    pc = next(c for c in prevus if c["matiere"] == "physique-chimie")
    assert pc["date"] == "2026-12-19" and "phys_ch6_dipole_RC" in pc["cours"] and pc["duree_minutes"] == 120
    regl = pl.valider({"controles": [{"matiere": "physique-chimie", "date": pc["date"], "cours": pc["cours"]}]}, pl.DEFAUT, jour)
    assert all(c["matiere"] != "physique-chimie" for c in pl.controles_prevus(regl, jour))
    assert pl.seance(date(2026, 12, 14), {**regl, "jours": [0, 1, 2, 3, 4, 5]}, {}, aujourd_hui=jour)["genre"] == "controle"


def test_le_calendrier_du_mois_montre_seances_vacances_et_devoirs():
    jour = date(2026, 12, 9)
    regl = {**pl.DEFAUT, "regle": True, "jours": [0, 1, 2, 3, 4, 5]}
    m = pl.calendrier_du_mois(regl, {}, [], 2026, 12, jour)
    assert m["nom"] == "Décembre 2026" and m["precedent"] == "2026-11" and m["suivant"] == "2027-01"
    assert len(m["jours"]) % 7 == 0 and m["jours"][0]["date"] == "2026-11-30"          # semaines entières, lundi d'abord
    par = {j["date"]: j for j in m["jours"]}
    assert par["2026-12-09"]["aujourd_hui"] and par["2026-12-09"]["vacances"] and "titre" in par["2026-12-09"]["seance"]
    assert par["2026-12-13"]["seance"] is None                                             # dimanche : pas de cours
    assert par["2026-12-08"]["seance"] is None and par["2026-12-08"]["passe"]             # le passé n'est pas une prévision
    fait = pl.calendrier_du_mois(regl, {}, [], 2026, 12, jour, {"2026-12-08"})
    assert [j["date"] for j in fait["jours"] if j["travaille"]] == ["2026-12-08"]
    assert par["2026-12-28"]["seance"] and "titre" not in par["2026-12-28"]["seance"]      # loin : la matière seulement
    assert any(c["genre"] == "prevu" and c["matiere"] == "physique-chimie" for c in par["2026-12-19"]["controles"])
    # l'élève note son contrôle : il apparaît à SA date, et la semaine d'avant passe sur cette matière
    regl = pl.valider({"controles": [{"matiere": "physique-chimie", "date": "2026-12-17", "cours": []}]}, regl, jour)
    par = {j["date"]: j for j in pl.calendrier_du_mois({**regl, "regle": True}, {}, [], 2026, 12, jour)["jours"]}
    assert [c["genre"] for c in par["2026-12-17"]["controles"]] == ["note"]
    assert all(par[f"2026-12-{d}"]["seance"]["genre"] == "controle" for d in (10, 11, 12, 14, 15, 16))
    assert par["2026-12-17"]["seance"]["genre"] != "controle"                             # le soir du contrôle : il est passé
    assert all(len(par[f"2026-12-{d}"]["seances"]) >= 1 for d in (10, 11, 12, 14, 15, 16))
    # sans horaire choisi : pas de séance, mais vacances et devoirs restent visibles
    vide = pl.calendrier_du_mois(pl.reglages([]), {}, [], 2027, 1, jour)
    assert all(j["seance"] is None for j in vide["jours"]) and any(j["controles"] for j in vide["jours"])


def test_aucune_seance_le_jour_du_bac_ni_apres(calendrier):
    """09/12/2026, l'utilisateur : « le calendrier dépasse la date de l'examen et reste dans des séances »."""
    veille = date(2027, 5, 31)                       # lundi : dernière séance, une révision
    assert [s["genre"] for s in pl.seances_du_jour(veille, REGL, {}, [], veille)] == ["revision"]
    for d in (date(2027, 6, 1), date(2027, 6, 2), date(2027, 6, 15), date(2027, 9, 6)):
        assert pl.seances_du_jour(d, REGL, {}, [], veille) == []


def test_un_controle_ou_un_soir_en_plus_apres_le_bac_n_est_pas_garde(calendrier):
    r = pl.valider({"controles": [{"matiere": "svt", "date": "2027-06-10", "cours": []},
                                   {"matiere": "svt", "date": "2027-05-20", "cours": []}],
                    "jours_en_plus": ["2027-06-05", "2027-05-25"]}, REGL, date(2027, 5, 1))
    assert [c["date"] for c in r["controles"]] == ["2027-05-20"]
    assert r["jours_en_plus"] == ["2027-05-25"]


def test_le_calendrier_de_juin_marque_le_bac_et_ne_prevoit_rien_apres(calendrier):
    calendrier["fin_examen"] = "2027-06-03"
    regl = {**REGL, "regle": True}
    mois = pl.calendrier_du_mois(regl, {}, [], 2027, 6, date(2027, 5, 20))
    par_date = {j["date"]: j for j in mois["jours"]}
    assert [d for d, j in par_date.items() if j["examen"]] == ["2027-06-01", "2027-06-02", "2027-06-03"]
    assert all(not j["seances"] for d, j in par_date.items() if d >= "2027-06-01")
    assert par_date["2027-05-31"]["seances"] and par_date["2027-06-10"]["apres_le_bac"]


def test_le_bandeau_des_controles_garde_les_notes_et_les_devoirs_lointains():
    jour = date(2026, 11, 2)
    tous = pl.prochains_controles(pl.DEFAUT, jour)
    assert tous and all(not c["note"] for c in tous)
    assert len({c["matiere"] for c in tous}) == len(tous)              # un devoir officiel par matière
    assert len(tous) >= len(pl.controles_prevus(pl.DEFAUT, jour))     # sans la limite des 21 jours
    m = tous[0]["matiere"]
    regl = {**pl.DEFAUT, "controles": [{"matiere": m, "date": "2026-11-10", "cours": []}]}
    avec = pl.prochains_controles(regl, jour)
    assert avec[0] == {"matiere": m, "nom_matiere": avec[0]["nom_matiere"], "nom": "Contrôle", "date": "2026-11-10",
                       "note": True, "jours": 8}
    assert [c["date"] for c in avec] == sorted(c["date"] for c in avec)
    assert all(c["date"] < pl.calendrier()["examen"] for c in pl.prochains_controles(pl.DEFAUT, date(2027, 5, 1)))
