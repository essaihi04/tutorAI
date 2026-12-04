from app.services import fiche_libre, suivi_acquis


def test_la_demande_trouve_sa_competence_dans_les_cours():
    c = fiche_libre.trouver("explique moi le myogramme secousse tétanos", matiere="svt")
    assert c and c["deck_id"].startswith("svt_ch2") and c["cadre"]
    c = fiche_libre.trouver("شرح ليا la glycolyse", matiere="svt")
    assert c and "glycolyse" in c["label"].lower()
    c = fiche_libre.trouver("c'est quoi une onde longitudinale", matiere="pc")
    assert c and "longitudinale" in c["label"].lower()


def test_rien_de_clair_pas_de_competence_devinee():
    assert fiche_libre.trouver("شرح لينا SVT") is None
    assert fiche_libre.trouver("merci") is None


def test_la_preparation_est_courte_et_dans_le_cadre():
    c = fiche_libre.trouver("explique moi le tétanos", matiere="svt")
    bloc = fiche_libre.bloc_prompt("explique moi le tétanos", c, {"statut": "partiel", "echoue": ["table"],
                                                               "reprendre": ["simulation"], "marchent": ["simulation"]})
    assert "Cadre de référence" in bloc and "tétanos" in bloc
    assert "change de méthode" in bloc and "simulation" in bloc
    assert "3 PHRASES" in bloc and "شوف هاد" in bloc
    assert len(bloc) < 3500


def test_une_reponse_du_mode_libre_nourrit_le_suivi():
    c = fiche_libre.trouver("explique moi le myogramme secousse", matiere="svt")
    e = fiche_libre.evenement_libre(c, "simulation", "Combien de phases ?", "trois", True, 1, "1")
    b = suivi_acquis.bilan([e], suivi_acquis.charger_deck(c["deck_id"]))
    assert b["taux_par_methode"].get("simulation") == 1.0
    comp = next(x for x in b["competences"] if x["id"] == c["id"])
    assert comp["statut"] == "acquis"


def test_une_question_courte_trouve_sa_competence_par_un_seul_mot():
    # 04/12/2026 : « asymptote » était dans huit compétences de maths, toutes sous le seuil ; le profil (le muscle)
    # prenait alors la place.
    comp = fiche_libre.trouver("c'est quoi une asymptote ?")
    assert comp is not None and comp["deck_id"].startswith("math_")
    assert not fiche_libre.demande_vague("c'est quoi une asymptote ?")


def test_seule_une_demande_sans_mot_du_cours_est_vague():
    assert fiche_libre.demande_vague("يلاه أجي")
    assert fiche_libre.demande_vague("ok")
    assert not fiche_libre.demande_vague("explique-moi la secousse musculaire")


def test_une_nouvelle_notion_est_situee_par_la_matiere_et_le_titre_du_cours():
    comp = fiche_libre.trouver("explique-moi la secousse musculaire")
    bloc = fiche_libre.bloc_prompt("explique-moi la secousse musculaire", comp)
    assert "هادي فـ la SVT" in bloc and comp["deck_titre"] in bloc
    assert "SITUER" not in fiche_libre.bloc_prompt("et après ?", comp, nouvelle=False)
