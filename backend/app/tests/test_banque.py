from app.services import banque, tag_decoder
from app.services.tts_service import clean_for_tts


def test_la_banque_rassemble_toutes_les_sources():
    types = {it["type"] for it in banque.banque_fixe()}
    assert {"schema", "croquis", "animation", "scene"} <= types
    ids = [it["id"] for it in banque.banque_fixe()]
    assert len(ids) == len(set(ids))          # un identifiant = une figure


def test_les_candidats_suivent_la_question():
    c = banque.candidats("explique moi le tétanos et le myogramme", banque.banque_fixe(), matiere="svt")
    assert c and any("myogramme" in it["titre"].lower() or "tétanos" in it["titre"].lower() for it in c[:3])
    assert all(it["matiere"] in ("svt", "") for it in c[:3])


def test_la_darija_en_lettres_arabes_trouve_la_notion():
    c = banque.candidats("شرح ليا الدوال والنهايات", banque.banque_fixe())
    assert c and c[0]["matiere"] == "maths"


def test_pas_plus_de_trois_du_meme_type():
    c = banque.candidats("circuit RLC oscillations période propre condensateur bobine", banque.banque_fixe(), n=8)
    for genre in {it["type"] for it in c}:
        assert sum(1 for it in c if it["type"] == genre) <= 3


def test_rien_de_proche_rien_propose():
    assert banque.candidats("bonjour merci", banque.banque_fixe()) == []
    assert "Rien de prêt" in banque.bloc_prompt([])


def test_la_balise_montrer_se_lit_et_ne_se_dit_jamais():
    reponse = "شوف هاد la carte. <montrer>scene:abc123</montrer> واش واضح ؟"
    assert banque.lire_choix(reponse) == "scene:abc123"
    assert "montrer" not in tag_decoder.retirer_balises(reponse)
    assert "scene:abc123" not in clean_for_tts(reponse)


def test_les_ressources_de_la_seance_entrent_dans_la_banque():
    items = banque.items_des_ressources(
        [{"id": "u1", "resource_type": "image", "title": "Mitochondrie", "lesson_id": "L1", "concepts": ["ATP"]},
         {"id": "u2", "resource_type": "exam", "title": "Sujet"}],
        {"L1": "SVT"})
    assert [it["id"] for it in items] == ["resource:u1"]
    assert items[0]["matiere"] == "svt"


def test_un_identifiant_sans_prefixe_retrouve_sa_figure():
    # essai réel du 04/12 : « svt_croquis_glycolyse » écrit sans « schema: » n'ouvrait rien
    items = {it["id"]: it for it in banque.banque_fixe()}
    croquis = next(i for i in items if i.startswith("schema:") and "croquis" in i)
    assert banque.retrouver(croquis.split(":", 1)[1], items)["id"] == croquis
    assert banque.retrouver(croquis.upper(), items)["id"] == croquis
    assert banque.retrouver("rien_de_tel", items) is None


def test_la_banque_passe_avant_les_autres_consignes_d_ecran():
    bloc = banque.bloc_prompt(banque.candidats("explique le cycle de Krebs", banque.banque_fixe(), matiere="svt"))
    assert "AVANT toute autre consigne" in bloc and "ID complet" in bloc


def test_la_banque_suit_le_cours_de_la_competence_du_tour():
    # 04/12/2026 : pour la secousse, trois feuilles du national sur la respiration remontaient par « sujet », « examen ».
    from app.services import fiche_libre
    comp = next(c for c in fiche_libre.competences()
                if c["deck_id"] == "svt_ch2_role_muscle_strie_squelettique")
    choisis = banque.candidats("donne-moi un exercice du bac sur la secousse", list(banque.banque_fixe()),
                               matiere="svt", chapitre_vise=comp["deck_titre"])
    assert choisis
    assert not any("respiratoire" in " ".join(sorted(c["_mots"])) for c in choisis[:3])
    assert banque.candidats("montre moi le sujet du national", list(banque.banque_fixe())) == []


def test_l_exercice_n_affiche_que_le_document_cite():
    # 04/12/2026 : « doc_e1_2 » est le document 2 de l'exercice 1 ; on lisait le premier nombre (1).
    from app.services.exam_bank_service import exam_bank
    docs = [{"id": "doc_e1_1", "title": "Document 1"}, {"id": "doc_e1_2", "title": "Document 2"},
            {"id": "doc_e1_3", "title": "Document 3"}]
    garde = exam_bank._extract_referenced_docs("En exploitant les données du document 2, dégager…", docs)
    assert [d["id"] for d in garde] == ["doc_e1_2"]
    figs = [{"id": "doc_ex3_fig1_x", "title": "Figure 1 — Montage"}, {"id": "doc_ex3_fig2_q", "title": "Figure 2 — q"}]
    assert [d["id"] for d in exam_bank._extract_referenced_docs("D'après la figure 2", figs)] == ["doc_ex3_fig2_q"]
    assert len(exam_bank._extract_referenced_docs("Justifier votre réponse", docs)) == 3
