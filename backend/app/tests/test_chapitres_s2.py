"""06/12/2026 — chapitres du programme sans cours écrit (2e semestre) : reconnus en mode libre, leurs exercices du
national ouverts par le chapitre, sans détourner les demandes du 1er semestre."""
from collections import defaultdict

import pytest

from app.services import chapitres_s2, examens_cablage, fiche_libre
from app.services.exam_bank_service import exam_bank


@pytest.fixture(scope="module")
def par_exo():
    d = defaultdict(set)
    for e in examens_cablage.cablage().entrees.values():
        d[(e["exam_id"], e.get("exercise_name") or "")].update(e.get("chapitres") or [])
    return d


@pytest.mark.parametrize("demande,chapitre", [
    ("exercice bac lois de Newton chute verticale", "pc_prog_lois_newton"),
    ("bghit exercice 3la la pile", "pc_prog_piles"),
    ("شرح ليا estérification", "pc_prog_esterification"),
    ("exercice sur les satellites", "pc_prog_satellites"),
    ("calcul intégral", "math_prog_integrales"),
    ("exercice probabilité urne boules", "math_prog_probabilites"),
    ("résoudre l'équation différentielle y' = 2y + 1, solution générale", "math_prog_equations_differentielles"),
    ("la subduction et les ophiolites", "svt_prog_chaines_montagnes"),
    ("bghit la génétique mendélienne", "svt_prog_lois_statistiques"),
])
def test_un_chapitre_sans_cours_est_reconnu(demande, chapitre):
    r = fiche_libre.notion_sans_cours(demande)
    assert r and r["chapitre"] == chapitre, r
    assert fiche_libre.trouver(demande) is None      # aucune compétence du 1er semestre ne le remplace


@pytest.mark.parametrize("demande", [
    "le dipôle RC : établir l'équation différentielle", "la radioactivité, le noyau de l'atome",
    "décharge d'un condensateur dans une bobine", "forme trigonométrique d'un nombre complexe",
    "les limites du logarithme", "la glycolyse"])
def test_le_premier_semestre_n_est_pas_detourne(demande):
    assert fiche_libre.notion_sans_cours(demande) is None


def test_aucune_competence_du_premier_semestre_n_est_detournee():
    fautes = [(c["deck_id"], c["id"]) for c in fiche_libre.competences()
              for t in (c["label"], c["deck_titre"]) if fiche_libre.notion_sans_cours(t)]
    assert not fautes, fautes


def test_chaque_chapitre_ouvre_ses_exercices_du_national(par_exo):
    cab = examens_cablage.cablage()
    for ch in chapitres_s2.chapitres():
        a_des_exos = any(ch["id"] in v for v in par_exo.values())
        for q in (f"{ch['id']}: {ch['titre']}", ch["titre"]):
            r = exam_bank.search_full_exercises(q, cab.sujet_du_chapitre(ch["id"]) if ":" in q else None, 1)
            if not a_des_exos:
                assert not r, (ch["id"], "aucun exercice au national : rien ne doit s'ouvrir")
            elif ch["exige"]:
                continue     # « Équations différentielles » seul reste ambigu (physique ou maths) sans balise
            else:
                assert r and ch["id"] in par_exo[(r[0]["exam_id"], r[0].get("exercise_name") or "")], (ch["id"], q)


def test_la_consigne_donne_l_identifiant_du_chapitre():
    bloc = fiche_libre.bloc_prompt("exercice bac lois de Newton", None)
    assert "pc_prog_lois_newton" in bloc and "<exam_exercise>pc_prog_lois_newton:" in bloc
