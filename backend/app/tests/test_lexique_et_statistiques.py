"""Le lexique de l'IA, les chiffres du bac et la règle du prof (16/12/2026)."""
import asyncio

import pytest

from app.services import enchainement_cours as ec, fiche_libre, lexique_ia, notions_directes, statistiques_bac as sb


def test_chaque_page_du_lexique_existe():
    for e in lexique_ia.lire()["notions"]:
        assert e["page"] in {d["id"] for d in ec.diapos_du_cours(e["cours"])}, e["notion"]


@pytest.mark.parametrize("demande, page", [
    ("شنو هي l'ADN ؟", "ig_s1_nucleotide"), ("شنو هي la période ديال une onde ؟", "op_t1_periode"),
    ("شنو هي une asymptote ؟", "lc_l11_interpreter"), ("l'expérience de Griffith", "ig_t1_griffith"),
    ("شنو هو l'indice de réfraction ؟", "ol_n4_indice"), ("explique-moi la contraction musculaire", "ms_g3_glissement")])
def test_la_notion_seule_ouvre_la_page_qui_la_definit(demande, page):
    comp = fiche_libre.trouver(demande)
    assert ec.pour_la_demande(comp, demande)["id"] == page


def test_une_question_plus_precise_ne_passe_pas_par_le_lexique():
    assert notions_directes.diapo_directe("شنو هي la quantité d'ADN ف la phase S ؟") is None


def test_les_fautes_connues_sont_corrigees_au_fil_du_flux():
    async def flux():
        for j in ["[LAN", "GUE] ٱلْفِيز", "ياء مزيان. إذن الدر", "جة هي ", "f'(x) = 2x", " و الدرجة الحرارة"]:
            yield j

    async def lire():
        return "".join([j async for j in ec.flux_retouche(flux())])
    assert asyncio.run(lire()) == "la physique مزيان. إذن la dérivée هي f'(x) = 2x و الدرجة الحرارة"


def test_les_66_examens_ont_leur_bareme():
    from collections import Counter
    from app.services.exam_bank_service import exam_bank
    exam_bank._ensure_loaded()
    total = Counter()
    for q in exam_bank._questions:
        assert q["points"], q["content"][:60]
        total[q["exam_id"]] += q["points"]
    # SVT 2020 : l'élève choisissait entre deux parties
    assert {k: v for k, v in total.items() if abs(v - 20) > 0.01} == {"svt_2020_normale": 25, "svt_2020_rattrapage": 24}


def test_statistiques_comptees():
    r = sb.repondre("شحال من مرة طاحت la génétique ف الوطني ؟")
    assert "22 examens من 22" in r["texte"] and r["lignes"]
    assert "16 examens" in sb.repondre("واش طاح le muscle ف 2023 ؟")["texte"]
    assert "« Décroissance radioactive » (17)" in sb.repondre("شنو كيطيح بزاف ف la physique ؟")["texte"]
    assert "66" in sb.repondre("شحال من examen عندك ؟", "phys_ch4_radioactivite")["texte"]
    assert sb.repondre("شحال من مرة طاح la topologie ف الوطني")["inconnu"]


@pytest.mark.parametrize("phrase", ["علاش كيطيح le solide ؟", "شحال ديال الوقت ف l'examen ؟", "عطيني national SVT 2024",
                                    "عطيني l'examen اللي طاح ف 2024", "شرح ليا la mitose"])
def test_ce_n_est_pas_une_statistique(phrase):
    assert sb.repondre(phrase) is None


def test_la_regle_ne_montre_que_ce_qui_est_dit():
    diapo = {"gestes": [{"mot": "noyau", "repere": "noyau"}, {"mot": "glucose", "repere": "glucose"},
                        {"mot": "glucose", "repere": "glucose"}, {"mot": "ATP", "commande": "play_until", "parametres": {"moment": "fin"}},
                        {"mot": "pyruvique", "repere": "acide_pyruvique"}]}
    gestes = ec.gestes_du_tour(diapo, "شوف le glucose كيعطي deux acides pyruviques")
    doigts = [(t, p["target"]) for t, c, p in gestes if c == "highlight"]
    assert [x for _, x in doigts] == ["glucose", "acide_pyruvique"]
    assert doigts[1][0] - doigts[0][0] >= ec.ECART_DU_DOIGT


def test_la_regle_suit_la_vraie_duree_de_la_voix():
    assert ec.facteur_de_la_voix([("x" * 130, 20.0, True)]) == pytest.approx(2.0)
    assert ec.facteur_de_la_voix([("x" * 130, 20.0, False)]) == 1.0


def test_devant_un_examen_hadchi_est_son_exercice():
    ch = sb.chapitre_de({"exam_id": "mathematiques_2025_normale", "exercise_name": "Exercice 1 — Géométrie dans l'espace"})
    assert ch == "math_prog_geometrie_espace"
    assert "Géométrie" in sb.repondre("واش هادشي كيطيح بزاف ف الباك ؟", ch)["texte"]


def test_restes_de_l_essai_du_17_12():
    from app.services import demande_examen, sujets_national
    assert "« laser »" in sb.repondre("شحال من مرة طاح le laser ف الوطني ؟")["texte"]
    t = "عطيني exercice 2 ديال PC 2030"                # pas encore passé : dit absent, jamais promis
    assert sujets_national.annee_session_partie(t)["annee"] == 2030 and demande_examen.est_directe(t)
    assert lexique_ia.retoucher("الكود الجيني هو القاعدة") == "le code génétique هو القاعدة"


@pytest.mark.parametrize("phrase, question", [
    ("شرح ليا les acides", False), ("شرح ليا le pH", False), ("ما فهمتش la glycolyse", False),
    ("شرح ليا هاد السؤال", True), ("ما فهمتش la question 1", True), ("شرح ليا", True), ("ما فهمتش", True),
    ("كيفاش نجاوب", True), ("شرح ليا le document 2", True), ("je ne comprends pas", True), ("aide-moi", True)])
def test_devant_un_examen_une_notion_nommee_n_est_pas_la_question(phrase, question):
    from app.services import demande_examen
    assert demande_examen.vise_la_question_affichee(phrase) is question


@pytest.mark.parametrize("phrase, oui", [
    ("واش نقدر ننجح ف الباك ؟", True), ("أنا خايف من الوطني", True), ("je suis stressé", True), ("j'ai peur du bac", True),
    ("شرح ليا le muscle", False), ("عطيني exercice du bac", False), ("واخا", False)])
def test_un_eleve_inquiet_n_entend_pas_la_page_ouverte(phrase, oui):
    assert ec.est_inquiet(phrase) is oui


def test_phrase_a_completer_et_termes_en_francais():
    assert lexique_ia.retoucher("un ARN t porte, trois petits points؟") == "un ARNt porte…؟"
    assert lexique_ia.retoucher("الترجمة هي المرحلة") == "la traduction هي المرحلة"
    assert lexique_ia.retoucher("l'ARN messager") == "l'ARN messager"


@pytest.mark.parametrize("phrase, oui", [("la physique", False), ("la glycolyse", False), ("les suites", False), ("واخا", True),
                                         ("oui vas-y", True), ("نكملو الدرس", True), ("la suite", True), ("كمل", True)])
def test_un_article_n_est_pas_un_oui(phrase, oui):
    assert ec.accepte_la_suite(phrase) is oui


def test_la_darija_latine_revient_en_lettres_arabes():
    async def flux():
        for j in ["Da", "bā l'acétyl-CoA كيتلصق. M", "n بعد", "، Sh", "ouf ف la figure. كتتنشر", " f", " le milieu. La fonction f", " la plus"]:
            yield j

    async def lire():
        return "".join([j async for j in ec.flux_retouche(flux())])
    assert asyncio.run(lire()) == ("دابا l'acétyl-CoA كيتلصق. من بعد، شوف ف la figure. كتتنشر ف le milieu. "
                                   "La fonction f la plus")


@pytest.mark.parametrize("phrase", ["علاش le muscle كيعيا ؟", "شنو هي la fatigue musculaire ؟"])
def test_la_fatigue_ouvre_sa_page(phrase):
    from app.services import notions_directes
    assert notions_directes.diapo_directe(phrase) == ("svt_ch2_role_muscle_strie_squelettique", "ms_f7_fatigue")


def test_enonce_sans_virgule_en_tete():
    q = {"type": "qcm", "enonce_dit": "شوف هاد السؤال: , seconde excitation", "options": ["a", "b"], "correct": 0}
    assert ec._lire_qcm(q)["enonce"] == "شوف هاد السؤال: seconde excitation"
