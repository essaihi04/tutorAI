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
    assert "AUCUNE question" in txt and "La séance pose elle-même le QCM" in txt
    sans = next(d for d in ds if not d["qcm"] and ec.suivante(d))
    txt = ec.bloc_explication(sans, ec.suivante(sans))
    assert "La séance ajoute elle-même la phrase de fin" in txt
    q = avec["qcm"]
    assert ec.verdict_qcm(q, q["options"][q["correct"]]) is True
    assert ec.verdict_qcm(q, q["options"][(q["correct"] + 1) % len(q["options"])]) is False
    assert ec.verdict_qcm(q, "ما عرفتش") is None
    # la phrase de fin est celle de la séance : le QCM de la diapositive, sinon la suite du plan
    assert ec.fin_du_tour("explique", avec, ec.suivante(avec), q).rstrip().endswith(("?", "؟"))
    assert ec.fin_du_tour("explique", sans, {"titre": "Réduit ou oxydé ?"}, None) == "نكملو ل Réduit ou oxydé؟"
    assert ec.fin_du_tour("retour_exercice", None, None, None) == "واضح دابا؟"


def test_la_seance_tient_la_fin_du_tour():
    """47 tours simulés (08/12/2026) : le modèle finissait une fois sur trois par sa propre question."""
    import asyncio

    async def flux():
        t = ("<eval>aucune</eval>\nهادي هي la mitose. واش فهمتي؟ دابا كتقسم الخلية، x = 2.5 mol. جرب تحسب بنفسك؟ "
             "إذن كتعطي deux cellules. <ui>{\"a\":1}</ui> نكملو ل شي حاجة؟")
        for i in range(0, len(t), 7):
            yield t[i:i + 7]

    async def lire(n=ec.PHRASES_MAX):
        return "".join([m async for m in ec.tenir_la_fin(flux(), "نكملو ل Le cycle cellulaire؟", n)])
    out = asyncio.run(lire())
    assert out.count("؟") == 1 and out.endswith("نكملو ل Le cycle cellulaire؟") and "<ui>" not in out
    assert "x = 2.5 mol." in out and "<eval>aucune</eval>" in out
    court = asyncio.run(lire(1))
    assert "دابا كتقسم" not in court and court.endswith("نكملو ل Le cycle cellulaire؟")


def _faux(monkeypatch, exercice=None):
    ecrits = []
    monkeypatch.setattr(suivi_acquis, "lire", lambda sid, deck_id=None: [])
    from app.services import stats_cours
    monkeypatch.setattr(stats_cours, "noter", lambda *a, **k: None)
    monkeypatch.setattr(stats_cours, "lire", lambda sid: [])
    monkeypatch.setattr(suivi_acquis, "enregistrer", lambda sid, ev: ecrits.append(ev))
    h = types.SimpleNamespace(student_id="t", session_mode="libre", _plan_fermees=set())
    for nom in ("_diapos_faites_lues", "_marquer_faite", "_avancer_d_une_etape", "_etape_du_cours", "_noter_qcm_pose",
                "_une_seule_figure_ce_tour", "_avancer_le_plan", "_reprise_de_l_exercice",
                "_demande_hors_programme", "_dossier_du_cours", "_cours_deja_lu", "_arreter_les_gestes", "_jours_depuis_la_diapo"):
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
    assert h._une_seule_figure_ce_tour() and ecrits[-2]["diapo"] == d["id"]
    # 09/12/2026 : la réponse entre dans les compétences du cours, sous la clé du mode cours
    assert (ecrits[-1]["slide_id"], ecrits[-1]["cle"], ecrits[-1]["correct"]) == (d["id"], "q", True)
    assert ecrits[-1]["competence_ids"] == [d["competence"]]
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
    h._diapos_faites = {x["id"] for x in ds if x["competence"] == ds[k]["competence"] and x["id"] != ds[k]["id"]}
    notion = ec.competence_de(ds[k])
    assert h._etape_du_cours(notion, "واخا")["id"] == notion["id"]
    assert h._tour_etape == "propose_exercice" and "ex_test" not in h._bloc_etape and "Exercice test" in h._bloc_etape
    assert h._plan_fermees and h._diapo["id"] == ds[k + 1]["id"] and h._figure_etape == ""
    garde = dict(h._exercice_propose)
    h._etape_du_cours(notion, ec.CHOIX_EXERCICE[0])
    assert h._tour_etape == "ouvre_exercice" and h._exercice_a_ouvrir["id"] == "ex_test" and "l'exercice" in h._replique_fixe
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


def test_exercice_sur_le_cours_ouvert_meme_sans_competence():
    """09/12/2026 : sur l'ouverture du cours et sur « Ce qu'il faut retenir » (sans compétence), « عطيني تمرين آخر »
    ouvrait un exercice de cinétique chimique pendant un cours de SVT."""
    ds = ec.diapos_du_cours(DECK)
    sans = [d for d in ds if not ec.competence_de(d)]
    assert sans and sans[0]["rang"] == 0
    ailleurs = next(c for c in fiche_libre.competences() if c["deck_id"] == "phys_ch10_cinetique")
    for d in sans:
        assert ec.competence_du_cours(d)["deck_id"] == DECK
        assert ec.notion_de_l_exercice("عطيني تمرين آخر", ailleurs, d)["deck_id"] == DECK
        assert ec.notion_de_l_exercice("بغيت exercice ديال le bac", ailleurs, d)["deck_id"] == DECK
    d = ec.premiere_de_la_competence(_comp("C6"))
    assert ec.competence_du_cours(d) == ec.competence_de(d)


def test_revenir_a_un_cours_reprend_apres_la_diapositive_quittee():
    """09/12/2026 : « رجع ل la glycolyse » rouvrait la première diapositive de la notion, déjà expliquée."""
    assert ec.veut_revenir("رجع ل la glycolyse") and ec.veut_revenir("نرجعو ل les suites géométriques")
    assert ec.veut_revenir("on revient à la mitose") and not ec.veut_revenir("بغيت نراجع la mitose")
    assert not ec.veut_revenir("شنو هي la glycolyse")
    d = ec.premiere_de_la_competence(_comp("C6"))
    s = ec.suivante(d)
    assert ec.reprise_du_cours(d, {d["id"]})["id"] == s["id"]
    assert ec.reprise_du_cours(d, {d["id"], s["id"]})["rang"] == d["rang"] + 2
    dernier = ec.diapos_du_cours(DECK)[-1]
    assert ec.reprise_du_cours(dernier)["id"] == dernier["id"] and ec.reprise_du_cours(None) is None


# ── 09/12/2026 : test de conformité (ce qu'il dit / ce que la diapositive affiche / ce que le doigt montre) ──

_PKA = {"figure": "scene:x", "demarrer": "start", "gestes": [
    {"mot": "la définition: p K a", "commande": "play_until", "parametres": {"moment": "definition"}},
    {"mot": "la définition: p K a", "repere": "definition"},
    {"mot": "و بالعكس", "commande": "play_until", "parametres": {"moment": "inverse"}},
    {"mot": "و بالعكس", "repere": "inverse"},
    {"mot": "مثال اللول", "commande": "play_until", "parametres": {"moment": "ethanoique"}},
    {"mot": "مثال اللول", "repere": "ethanoique"},
    {"mot": "مثال الثاني", "commande": "play_until", "parametres": {"moment": "methanoique"}},
    {"mot": "مثال الثاني", "repere": "methanoique"},
    {"mot": "شوف السهم", "commande": "play_until", "parametres": {"moment": "sens"}},
    {"mot": "شوف السهم", "repere": "sens"},
]}
_DIT = ("شوف، دابا عندنا le pKa: pKa égale moins log de Ka. مثال ملموس: l'acide éthanoïque، Ka égale un virgule six. "
        "والمثال الثاني، l'acide méthanoïque، Ka égale un virgule huit.")


def test_le_doigt_se_pose_sur_le_nom_de_sa_cible_meme_sans_accent():
    """Phrase d'appui en darija : c'est le nom du repère (« ethanoique ») qui retrouve « éthanoïque » dans la réponse."""
    places = ec.places_des_gestes(_PKA, _DIT)
    assert places[4] is not None and places[4] == places[5]          # réglage et doigt au même mot
    assert places[6] is not None and places[6] > places[4]           # dans l'ordre de la réponse
    assert places[0] is None and places[8] is None                   # « définition » et « sens » ne sont pas dits


def test_le_doigt_ne_montre_pas_ce_dont_il_n_a_pas_parle():
    """Après le dernier geste retrouvé, les réglages partent (la scène finit dans son état), pas les pointages."""
    gestes = ec.gestes_du_tour(_PKA, _DIT)
    montres = [p["target"] for _, c, p in gestes if c == "highlight"]
    assert montres == ["definition", "inverse", "ethanoique", "methanoique"]      # « sens » n'est pas montré
    assert [p.get("moment") for _, c, p in gestes if c == "play_until"][-1] == "sens"
    assert gestes[0] == (0.0, "start", {})
    temps = [t for t, _, _ in gestes]
    assert temps == sorted(temps)
    # rien n'est retrouvé : on garde tout, réparti sur la réponse (aucune information pour trier)
    assert len([1 for _, c, _ in ec.gestes_du_tour(_PKA, "واخا، نكملو") if c == "highlight"]) == 5


def test_une_diapositive_sans_scene_a_quand_meme_un_ecran():
    """L'énoncé du national, une image ou le texte de la diapositive : jamais l'ancienne scène laissée à l'écran."""
    for deck in ("phys_ch12_etat_equilibre", "math_ch1_limites_continuite", DECK):
        for d in ec.diapos_du_cours(deck):
            assert bool(d["figure"]) != bool(d["ecran"]) or not (d["figure"] or d["ecran"]), d["id"]
            if d["ecran"]:
                assert d["ecran"].get("url") or d["ecran"]["lignes"][0]["type"] == "title"
    enonce = next(d for d in ec.diapos_du_cours("phys_ch12_etat_equilibre") if d["id"] == "ee_n4_enonce")
    assert "/shared/examen/" in enonce["ecran"]["url"] and enonce["ecran"]["type"] == "simulation"
    rappel = next(d for d in ec.diapos_du_cours("math_ch1_limites_continuite") if d["id"] == "lc_z8_trigo")
    assert rappel["ecran"]["lignes"][0]["content"] == rappel["titre"] and len(rappel["ecran"]["lignes"]) >= 2
