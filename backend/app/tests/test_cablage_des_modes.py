"""Le mode libre câblé aux autres modes (09/12/2026) : dossier de l'élève lu et écrit comme le cours, les exercices
et les examens."""
import asyncio

from app.services import enchainement_cours as ec, examen_au_suivi, stats_cours, suivi_acquis

DECK = "phys_ch3_ondes_lumineuses"


def _diapo_a_qcm():
    return next(d for d in ec.diapos_du_cours(DECK) if d.get("qcm") and d["competence"])


def test_le_qcm_du_mode_libre_s_ecrit_comme_celui_du_cours():
    d = _diapo_a_qcm()
    e = ec.evenement_qcm(d, d["qcm"], "ma réponse", True, [])
    assert (e["deck_id"], e["slide_id"], e["cle"], e["type"]) == (DECK, d["id"], "q", "qcm")
    assert e["competence_ids"] == [d["competence"]] and e["correct"] is True and e["tentative"] == 1
    deck = suivi_acquis.charger_deck(DECK)
    b = suivi_acquis.bilan([e], deck)
    assert next(c for c in b["competences"] if c["id"] == d["competence"])["statut"] == "acquis"


def test_juste_apres_deux_essais_faux_en_cours_reste_partiel():
    d = _diapo_a_qcm()
    faux = [{**ec.evenement_qcm(d, d["qcm"], "x", False, []), "tentative": n} for n in (1, 2)]
    e = ec.evenement_qcm(d, d["qcm"], "y", True, faux)
    assert e["tentative"] == 3
    assert ec.statut_de_la_competence(faux, d) == "non_acquis"
    assert ec.statut_de_la_competence(faux + [e], d) == "partiel"
    assert not ec.qcm_deja_reussi(faux, d) and ec.qcm_deja_reussi(faux + [e], d)


def test_la_reprise_commence_a_la_diapositive_ratee():
    d = _diapo_a_qcm()
    comp = ec.competence_de(d)
    assert ec.diapo_a_reprendre([], comp) is None
    faux = [ec.evenement_qcm(d, d["qcm"], "x", False, [])]
    assert ec.diapo_a_reprendre(faux, comp)["id"] == d["id"]
    assert ec.diapo_a_reprendre(faux + [ec.evenement_qcm(d, d["qcm"], "y", True, faux)], comp) is None


def test_le_dossier_regle_l_entree():
    assert "PLUS SIMPLEMENT" in ec.entree_selon_le_dossier("non_acquis")
    assert "Va vite" in ec.entree_selon_le_dossier("acquis")
    assert ec.entree_selon_le_dossier("non_evalue") == ""


def test_demander_le_cours_ouvre_son_debut():
    ds = ec.diapos_du_cours(DECK)
    comp = ec.competence_de(next(d for d in ds if d["competence"] == "C6"))
    d = ec.pour_la_demande(comp, "شرح ليا les ondes lumineuses")
    assert d is not None and d["rang"] <= 2, d and d["titre"]


def test_salut_et_fini():
    assert ec.est_un_salut("سلام") and ec.est_un_salut("Bonjour prof") and not ec.est_un_salut("سلام شرح ليا la mitose")
    assert ec.dit_avoir_fini("ساليت") and ec.dit_avoir_fini("j'ai fini") and not ec.dit_avoir_fini("كمل")
    assert not ec.dit_avoir_fini("واخا")
    assert ec.dit_avoir_ferme("J'ai fermé l'exercice sans le faire.") and ec.dit_avoir_ferme("سديت التمرين")
    assert not ec.dit_avoir_ferme("on ferme l'interrupteur K dans l'exercice du dipôle RL et on observe le courant i")
    assert not ec.dit_avoir_ferme("شرح ليا la fermeture ديال le circuit")


def test_une_diapositive_expliquee_compte_comme_vue(tmp_path, monkeypatch):
    monkeypatch.setattr(stats_cours, "DOSSIER", tmp_path)
    stats_cours.noter("e1", DECK, "libre", "ol_d1_tout_droit")
    r = stats_cours.resumer(stats_cours.lire("e1"))[DECK]
    assert r["diapos_vues"] == ["ol_d1_tout_droit"] and r["ouvertures"] == 0 and r["minutes"] == 0


def test_la_darija_en_lettres_latines_est_refaite():
    assert ec.en_lettres_latines("Ghadi nchoufo ensemble le plan complexe, w kifach nmatchiw un point.")
    assert not ec.en_lettres_latines("Une lumière monochromatique est constituée d'une seule radiation.")
    assert not ec.en_lettres_latines("هادي هي la mitose، هي اللي كتعطي ليا deux cellules filles.")

    async def flux(morceaux):
        for m in morceaux:
            yield m

    async def jouer():
        out = []
        async for x in ec.tenir_la_fin(
                flux(["اليوم معانا الدرس ديال les nombres complexes. ", "Ghadi nchoufo dyal le plan. ", "W kifach ndiro had chi. "]),
                "نكملو؟", refaire=lambda motif="latin": flux(["اليوم معانا الدرس. ", "غادي نشوفو le plan complexe. ", "كل نقطة عندها affixe. "])):
            out.append(x)
        return "".join(out)
    texte = asyncio.run(jouer())
    assert "Ghadi" not in texte and "kifach" not in texte
    assert "غادي نشوفو le plan complexe" in texte and texte.count("اليوم معانا") == 1 and texte.endswith("نكملو؟")


def test_une_question_d_examen_corrigee_entre_au_dossier():
    exam = {"subject": "SVT", "year": 2025, "session": "Normale", "questions": [
        {"exercise": "Exercice 1", "part": "Examen", "content": "a"},
        {"exercise": "Exercice 1", "part": "Examen", "content": "b"},
        {"exercise": "Exercice 2", "part": "Examen", "content": "c"}]}
    evs = examen_au_suivi.evenements(exam, 1, 0.25, 1.0, "svt_x_2025")
    assert evs[0]["evenement"] == "examen_question" and evs[0]["cle"] == "svt_x_2025|Exercice 1|Examen"
    assert (evs[0]["question"], evs[0]["total"], evs[0]["resultat"]) == (2, 2, "fausse")
    assert examen_au_suivi.evenements(exam, 2, 1.0, 1.0, "svt_x_2025")[0]["resultat"] == "juste"
    assert examen_au_suivi.evenements(exam, 9, 1.0, 1.0, "svt_x_2025") == []
    assert examen_au_suivi.evenements(exam, 0, 1.0, 0.0, "svt_x_2025") == []


# ── Ce que le tuteur dit, la scène le montre (09/12/2026) ────────────────────────────────────────────────────

def _muscle(ident):
    return next(d for d in ec.diapos_du_cours("svt_ch2_role_muscle_strie_squelettique") if d["id"] == ident)


def test_la_scene_est_reglee_sur_ce_que_la_diapositive_explique():
    """Prod : « il veut expliquer sans oxygène, il n'a pas changé le paramètre, c'est moi qui l'ai changé »."""
    d = _muscle("ms_t3_sans_dioxygene")
    assert ec.scene_pilotee(d)
    g = ec.gestes_du_tour(d, "نعاودو التجربة بلا dioxygène. شوف l'interrupteur. la chaleur initiale بقات هي هي، "
                             "ولكن la chaleur retardée ما جاتش.")
    assert ("set_parameters", {"dioxygene": False}) in [(c, p) for _, c, p in g]
    assert ("highlight", {"target": "interrupteur_o2"}) in [(c, p) for _, c, p in g]
    assert [t for t, _, _ in g] == sorted(t for t, _, _ in g)
    # même si le tuteur ne dit aucun des mots prévus, le réglage part quand même
    assert ("set_parameters", {"dioxygene": False}) in [(c, p) for _, c, p in ec.gestes_du_tour(d, "واخا، نكملو.")]


def test_la_scene_avance_avec_la_parole():
    d = _muscle("ms_t2_chaleur_retardee")
    g = ec.gestes_du_tour(d, d["parle"])
    moments = [p["moment"] for _, c, p in g if c == "play_until"]
    assert moments == ["fin_secousse", "chaleur_retardee", "fin"]
    assert "DANS CET ORDRE" in ec.bloc_gestes(d) and "PENDANT QUE TU PARLES" in ec.bloc_explication(d, None)


def test_presque_toutes_les_scenes_des_cours_ont_leurs_gestes():
    from app.services import fiche_libre
    decks = sorted({str(c.get("deck_id")) for c in fiche_libre.competences() if c.get("deck_id")})
    scenes = [d for k in decks for d in ec.diapos_du_cours(k) if d["figure"]]
    assert scenes and sum(1 for d in scenes if d["gestes"]) / len(scenes) > 0.95


def test_une_question_qui_ne_nomme_rien_porte_sur_l_ecran():
    for q in ("علاش؟", "عطيني مثال", "كيفاش؟", "pourquoi ?", "شنو يعني هادشي؟"):
        assert ec.question_sur_la_diapo(q), q
    for q in ("علاش la mitose كتعطي deux cellules", "شرح ليا le dipôle RC", "واخا"):
        assert not ec.question_sur_la_diapo(q), q


def test_la_notion_se_retrouve_par_le_titre_d_une_diapositive():
    d = ec.diapo_par_titre("شنو هو La figure de diffraction")
    assert d and d["deck_id"] == "phys_ch3_ondes_lumineuses" and "figure" in d["titre"].lower()
    assert ec.diapo_par_titre("واخا") is None


def test_le_rappel_d_une_notion_deja_expliquee():
    debut, consigne = ec.entree_rappel("البارح", None)
    assert "البارح" in debut and "rappel" in debut and "DEUX phrases" in consigne

    async def flux():
        for m in ["<eval>aucune</eval>\n", "هادي هي القاعدة. ", "رد البال من الإشارة. ", "وهادي جملة زايدة. ", "وهادي حتى هي. "]:
            yield m

    async def jouer():
        return "".join([x async for x in ec.tenir_la_fin(flux(), "نكملو؟", phrases_max=3, debut=debut)])
    t = asyncio.run(jouer())
    assert t.startswith("<eval>aucune</eval>\n" + debut) and t.count("<eval>") == 1
    assert "جملة زايدة" in t and "حتى هي" not in t and t.endswith("نكملو؟")


def test_le_salut_dit_ce_qu_il_propose():
    from app.services import memoire_libre
    s = {"a_reprendre": [{"cours_id": "phys_ch6_dipole_RC", "competence_id": "C1", "label": "x"}]}
    assert memoire_libre.proposition_du_salut(s) == ("phys_ch6_dipole_RC", "C1")
    assert memoire_libre.proposition_du_salut({"suite": {"meme": True, "vu": "x", "comp": {"deck_id": "d", "id": "K2", "label": "y"}}}) == ("d", "K2")
    assert memoire_libre.proposition_du_salut({}) is None


def test_le_premier_mot_du_retour_au_qcm_est_celui_de_la_seance():
    """Relecture des maths : l'élève répond juste, le tuteur commençait par « لا »."""
    assert ec.debut_du_verdict(True).startswith("مزيان") and ec.debut_du_verdict(False).startswith("لا")
    assert ec.debut_du_verdict(None) == ""

    async def flux():
        for m in ["<eval>correct</eval>\n", "لا، هادي ماشي مشكلة: moins l'infini. ", "حيت la règle des signes. "]:
            yield m

    async def jouer():
        return "".join([x async for x in ec.tenir_la_fin(flux(), "نكملو؟", debut=ec.debut_du_verdict(True))])
    t = asyncio.run(jouer())
    assert t.startswith("<eval>aucune</eval>\nمزيان، الجواب ديالك صحيح.") and "لا،" not in t and "moins l'infini" in t


def test_il_explique_la_diapositive_ouverte_pas_une_autre():
    """Relecture des maths : « ln, la primitive de 1/x » sur la diapositive des puissances."""
    d = next(x for x in ec.diapos_du_cours("math_ch5_fonctions_ln") if "puissances" in x["titre"].lower())
    voc = ec.vocabulaire_de_la_diapo(d, "واخا كمل")
    assert ec.parle_d_autre_chose("ها هو la fonction logarithme népérien: ln est définie sur l'intervalle.", voc)
    assert not ec.parle_d_autre_chose("دابا les puissances: deux puissance trois هي huit.", voc)
    assert not ec.parle_d_autre_chose("مزيان، دابا نتقدمو.", voc)

    async def flux(m):
        for x in m:
            yield x

    async def jouer():
        return "".join([x async for x in ec.tenir_la_fin(
            flux(["ها هو la fonction logarithme népérien définie. ", "ln 1 = 0. "]), "نكملو؟",
            refaire=lambda motif: flux(["دابا les puissances: deux puissance zéro هي un. "]),
            autre_chose=lambda ph: ec.parle_d_autre_chose(ph, voc))])
    t = asyncio.run(jouer())
    assert "logarithme" not in t and "puissance zéro" in t
