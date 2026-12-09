"""La route du bac de l'accueil (services/route_bac.py) : la formule, cas par cas, sur un petit calendrier."""
from datetime import date

from app.services import route_bac as rb

J = date(2026, 12, 9)

CAL = {
    "examen": "2027-06-01",
    "vacances": [{"nom": "v", "debut": "2026-12-06", "fin": "2026-12-07"}],
    "matieres": {
        # coefficient 7, deux cours : chacun pèse 3,5
        "mathematiques": {"cle": "mathematiques", "nom": "maths", "poids": 7.0, "cours": [
            {"id": "m1", "titre": "M1", "semestre": "Semestre 1", "debut": "2026-09-07", "fin": "2026-11-30", "en_ligne": True},
            {"id": "m2", "titre": "M2", "semestre": "Semestre 2", "debut": "2027-02-01", "fin": "2027-05-29", "en_ligne": False},
        ]},
        # coefficient 5, un cours
        "svt": {"cle": "svt", "nom": "SVT", "poids": 5.0, "cours": [
            {"id": "s1", "titre": "S1", "semestre": "Semestre 1", "debut": "2026-09-07", "fin": "2027-01-23", "en_ligne": True},
        ]},
    },
}


def _cours(vu, acquis=0, partiel=0, total=4):
    return {"vu_pourcent": vu, "competences": {"total": total, "acquis": acquis, "partiel": partiel,
                                                 "non_acquis": 0, "non_evalue": total - acquis - partiel}}


def _jours(*isos):
    return [{"type": "reponse", "deck_id": "m1", "quand": f"{d}T18:00:00+00:00"} for d in isos]


def test_nouvel_eleve_au_depart():
    r = rb.calculer({}, [], J, calendrier=CAL)
    assert r["parcouru"] == 0 and r["restant"] == 100
    assert r["regularite"]["taux"] == 0
    assert r["classe"] > 0                  # la classe, elle, a déjà avancé


def test_tout_fait_et_regulier_donne_100():
    cours = {k: _cours(100, acquis=4) for k in ("m1", "m2", "s1")}
    tous = [(J.fromordinal(J.toordinal() - k)).isoformat() for k in range(28)]
    r = rb.calculer(cours, _jours(*tous), J, calendrier=CAL)
    assert r["parcouru"] == 100 and r["restant"] == 0


def test_la_formule_d_un_cours():
    # m1 vu en entier (0,25), 2 notions sur 4 acquises + 1 partielle → compris 0,625 (× 0,5) ; pas d'exercice dans la
    # banque → (0,25 + 0,3125) / 0,75 = 0,75 ; poids 3,5 sur 12 → A = 0,21875
    m = rb.maitrise(_cours(100, acquis=2, partiel=1), 0, False)
    assert round(m["maitrise"], 4) == 0.75
    r = rb.calculer({"m1": _cours(100, acquis=2, partiel=1)}, [], J, calendrier=CAL)
    assert r["avance_programme"] == 21.9
    # aucune régularité : 85 % de l'avance
    assert r["parcouru"] == round(100 * 0.21875 * 0.85, 1)


def test_les_exercices_comptent_quand_la_banque_en_a():
    items = {"e1": {"cours": "m1"}, "e2": {"cours": "m1"}}
    sans = rb.calculer({"m1": _cours(100, acquis=4)}, [], J, {}, items, CAL)
    un = rb.calculer({"m1": _cours(100, acquis=4)}, [], J, {"e1": {"statut": "reussi"}}, items, CAL)
    deux = rb.calculer({"m1": _cours(100, acquis=4)}, [], J, {"e1": {"statut": "reussi"}, "e2": {"statut": "reussi"}}, items, CAL)
    assert sans["parcouru"] < un["parcouru"] < deux["parcouru"]
    assert deux["composantes"]["exercices"] == 100


def test_la_regularite_pese_quinze_pour_cent_au_plus():
    cours = {"m1": _cours(100, acquis=4)}
    tous = [(J.fromordinal(J.toordinal() - k)).isoformat() for k in range(28)]
    regulier = rb.calculer(cours, _jours(*tous), J, calendrier=CAL)
    un_jour = rb.calculer(cours, _jours("2026-11-12"), J, calendrier=CAL)
    assert regulier["regularite"]["taux"] == 100
    assert un_jour["regularite"]["taux"] < 10
    assert round(un_jour["parcouru"] / regulier["parcouru"], 2) >= 0.85


def test_pas_puni_avant_son_premier_jour_ni_en_vacances():
    # il a commencé hier, et a travaillé hier : régularité pleine
    r = rb.calculer({"m1": _cours(50)}, _jours("2026-12-08"), J, calendrier=CAL)
    assert r["regularite"]["jours_prevus"] == 1 and r["regularite"]["taux"] == 100


def test_les_horaires_choisis_definissent_les_jours_prevus():
    # séances le mercredi seulement (jour 2) : 3 mercredis dans les 28 derniers jours (du 12/11 au 09/12 ; aujourd'hui, mercredi,
    # n'est pas compté : la soirée n'est pas finie ; le 11/11 est hors de la fenêtre)
    regl = {"evenement": "planning", "jours": [2], "heure": 20, "minutes": 30, "quand": "2026-11-01T10:00:00+00:00"}
    mercredis = ["2026-12-02", "2026-11-25", "2026-11-18", "2026-11-11"]
    r = rb.calculer({"m1": _cours(50)}, [regl, *_jours(*mercredis)], J, calendrier=CAL)
    assert r["regularite"]["jours_prevus"] == 3 and r["regularite"]["taux"] == 100
    assert r["horaires_choisis"] is True


def test_le_choix_de_la_silhouette_n_est_pas_du_travail():
    evs = [{"evenement": "silhouette", "silhouette": "fille", "quand": "2026-12-08T10:00:00+00:00"}]
    assert rb.silhouette(evs) == "fille"
    assert rb.calculer({}, evs, J, calendrier=CAL)["regularite"]["jours_travailles"] == 0
    assert rb.silhouette([*evs, {"evenement": "silhouette", "silhouette": "garcon"}]) == "garcon"


def test_reperes_semestres_et_classe():
    r = rb.calculer({}, [], J, calendrier=CAL)
    s1, s2 = r["semestres"]
    # S1 = m1 (3,5) + s1 (5) = 8,5 sur 12
    assert s1["nom"] == "Semestre 1" and s1["fin_sur_la_route"] == round(100 * 8.5 / 12, 1)
    assert s2["fin_sur_la_route"] == 100
    # la classe a fini m1 (3,5) et fait une partie de s1
    assert 100 * 3.5 / 12 < r["classe"] < 100 * 8.5 / 12
    assert r["examen"]["jours"] == 174
