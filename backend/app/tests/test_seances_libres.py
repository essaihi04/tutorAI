"""Séances libres gardées, rappel de la dernière séance, continuité d'une séance à l'autre (08/12/2026)."""
from datetime import datetime, timezone

from app.services import accueil_libre, fiche_libre, memoire_libre, plan_du_cours, seances_libres

MUSCLE = "svt_ch2_role_muscle_strie_squelettique"


def _plan():
    return plan_du_cours.competences_du_cours(MUSCLE)


def _ev(quand, **e):
    return {"quand": quand, **e}


def _deux_jours_avant():
    c1 = _plan()[0]
    return [
        _ev("2026-12-06T10:00:00+00:00", evenement="seance_debut", type="libre"),
        _ev("2026-12-06T10:01:00+00:00", **seances_libres.evenement_notion(c1)),
        _ev("2026-12-06T10:05:00+00:00", deck_id=MUSCLE, type="libre", competence_ids=[c1["id"]], correct=True,
            slide_title=f"Mode libre — {c1['label']}"),
        _ev("2026-12-06T10:20:00+00:00", evenement="seance_bilan", type="libre", notions=[c1["label"]], a_revoir=[],
            justes=1, total=1, conseil=""),
        _ev("2026-12-06T10:21:00+00:00", evenement="seance_fin", type="libre", duree_s=1260),
    ]


def test_la_seance_est_gardee_avec_ses_notions_et_son_bilan():
    s = seances_libres.seances(_deux_jours_avant())
    assert len(s) == 1 and s[0]["jour"] == "2026-12-06"
    assert s[0]["notions"][0]["cours_id"] == MUSCLE and s[0]["bilan"]["justes"] == 1 and s[0]["duree_s"] == 1260


def test_rappel_de_la_derniere_seance_sur_le_cours():
    avant = datetime(2026, 12, 8, 9, 0, tzinfo=timezone.utc)
    souvenir = seances_libres.derniere_sur_le_cours(_deux_jours_avant(), MUSCLE, avant)
    assert souvenir and souvenir["jours"] == 2 and souvenir["labels"] == [_plan()[0]["label"]]
    bloc = seances_libres.bloc_prompt(souvenir, _plan()[1])
    assert "قبل يوماين" in bloc and "INTRODUCTION" in bloc
    assert seances_libres.derniere_sur_le_cours(_deux_jours_avant(), "autre_cours", avant) is None
    # la séance en cours ne se rappelle pas à elle-même
    assert seances_libres.derniere_sur_le_cours(_deux_jours_avant(), MUSCLE,
                                                datetime(2026, 12, 6, 10, 0, tzinfo=timezone.utc)) is None


def test_quand_en_darija():
    assert seances_libres.quand_en_darija(1) == "البارح"
    assert seances_libres.quand_en_darija(4) == "قبل ربعة أيام"
    assert seances_libres.quand_en_darija(30) == "هادي شي مدة"


def test_la_seance_suivante_continue_le_plan():
    evs = _deux_jours_avant()
    suite = seances_libres.suite(evs, datetime(2026, 12, 8, 9, 0, tzinfo=timezone.utc))
    assert suite and not suite["meme"] and suite["comp"]["id"] == _plan()[1]["id"] and suite["jours"] == 2
    assert f"{MUSCLE}/{_plan()[0]['id']}" in seances_libres.fermees(evs)
    # notion pas réussie : on la continue
    evs2 = [e for e in evs if e.get("correct") is not True]
    assert seances_libres.suite(evs2)["meme"]


def test_salut_propose_la_suite():
    s = {"a_reprendre": [], "rappels": [], "derniere_activite": 2,
         "suite": seances_libres.suite(_deux_jours_avant(), datetime(2026, 12, 8, 9, 0, tzinfo=timezone.utc))}
    bloc = memoire_libre.bloc_ouverture(s)
    assert "Propose la suite" in bloc and _plan()[1]["label"][:20] in bloc


def test_accueil_continuer_et_seances():
    c = accueil_libre.continuite("x", _deux_jours_avant())
    assert c["suite"]["source"] == "suite" and c["suite"]["prompt"].startswith("نكملو")
    assert c["seances"] and c["seances"][0]["jour"] == "2026-12-06"
    # le clic retrouve la bonne notion
    trouvee = fiche_libre.trouver(c["suite"]["prompt"])
    assert trouvee and trouvee["deck_id"] == MUSCLE


def test_etat_du_plan_pour_la_page():
    p = _plan()
    e = plan_du_cours.etat(p[1], {plan_du_cours.cle(p[0])})
    assert e["total"] == len(p) and e["faites"] == 1
    assert [n["etat"] for n in e["notions"][:2]] == ["faite", "en_cours"]


# ── le salut : son évolution d'abord, puis les lacunes ; ni philosophie ni anglais (08/12/2026) ──────────────────

def test_matieres_du_salut_sans_philosophie_ni_anglais():
    from app.services import evolution_eleve
    dites = evolution_eleve.matieres_a_dire(["Physique", "Chimie", "SVT", "Mathématiques", "Anglais", "Philosophie"])
    assert dites == ["les maths", "la physique", "la chimie", "la SVT"]
    assert evolution_eleve.matieres_a_dire(["SVT", "Anglais"]) == ["la SVT"]


def test_evolution_au_salut():
    from app.services import evolution_eleve
    evs = _deux_jours_avant()
    profil = {"global": {"minutes": 40, "competences_acquises": 6, "competences_total": 60},
              "cours": {MUSCLE: {"titre": "Rôle du muscle", "competences": {"acquis": 3, "total": 7}}}}
    e = evolution_eleve.evolution(evs, profil, datetime(2026, 12, 8, 9, 0, tzinfo=timezone.utc))
    assert e["minutes_total"] == 61 and e["minutes_semaine_libre"] == 21
    assert e["compris"] == [_plan()[0]["label"]]
    assert e["point_fort"]["cours"] == "Rôle du muscle"
    bloc = evolution_eleve.bloc(e)
    assert "MOTIVER" in bloc and "61 minutes" in bloc and "ENSUITE" in bloc
    assert evolution_eleve.bloc(evolution_eleve.evolution([], {})) == ""
    assert "16 heures" in evolution_eleve.bloc({"minutes_total": 973})


def test_absence_et_conseils_au_salut():
    from app.services import evolution_eleve
    e = evolution_eleve.evolution(_deux_jours_avant(), {"a_faire": [{"type": "exercice", "label": "Le tétanos"}]},
                                  datetime(2026, 12, 12, 9, 0, tzinfo=timezone.utc))
    assert e["jours_absent"] == 6 and e["lacunes"] == ["Le tétanos"]
    bloc = evolution_eleve.bloc(e)
    assert "depuis 6 jours" in bloc and "sans reproche" in bloc and "CONSEIL" in bloc and "régularité" in bloc
    # le début de la séance en cours (il y a deux minutes) ne compte pas comme une visite
    evs = _deux_jours_avant() + [_ev("2026-12-12T08:58:00+00:00", evenement="seance_debut", type="libre")]
    assert evolution_eleve.evolution(evs, {}, datetime(2026, 12, 12, 9, 0, tzinfo=timezone.utc))["jours_absent"] == 6
