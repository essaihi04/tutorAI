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
    assert regl["controles"] == [{"matiere": "svt", "date": "2026-10-10", "cours": ["svt_1", "svt_2"]}]
    jours = [date(2026, 10, d) for d in (7, 8, 9, 10)]
    seances = [pl.seance(j, regl, {}) for j in jours]
    assert all(s["genre"] == "controle" and s["matiere"] == "svt" and s["cours"] in ("svt_1", "svt_2") for s in seances)
    assert {s["cours"] for s in seances} == {"svt_1", "svt_2"}              # les cours du contrôle tournent
    assert "pause" in seances[0]["detail"]
    assert pl.seance(date(2026, 10, 12), regl, {})["genre"] != "controle"   # lundi : tout reprend
    assert pl.seance(date(2026, 10, 1), regl, {})["genre"] != "controle"    # plus de sept jours avant : semaine normale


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
    assert pl.seance(date(2026, 12, 14), {**regl, "jours": [0, 1, 2, 3, 4, 5]}, {})["genre"] == "controle"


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
    assert all(par[f"2026-12-{d}"]["seance"]["genre"] == "controle" for d in (10, 11, 12, 14, 15, 16, 17))
    assert par["2026-12-18"]["seance"]["genre"] != "controle"
    # sans horaire choisi : pas de séance, mais vacances et devoirs restent visibles
    vide = pl.calendrier_du_mois(pl.reglages([]), {}, [], 2027, 1, jour)
    assert all(j["seance"] is None for j in vide["jours"]) and any(j["controles"] for j in vide["jours"])
