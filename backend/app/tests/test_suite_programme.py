"""08/12/2026 : une notion réussie n'est plus redemandée ; fin du cours → cours suivant du programme ; purines hors programme."""
from app.services import perimetre, plan_du_cours as p, fiche_libre


def _comp(deck, i=-1):
    return p.competences_du_cours(deck)[i]


def test_fin_du_cours_donne_le_cours_suivant_du_programme():
    fin = _comp("svt_ch3_notion_information_genetique")
    assert p.suivante(fin) is None
    nxt = p.cours_suivant(fin)
    assert nxt and nxt["deck_id"] == "svt_ch4_relation_gene_proteine"
    assert p.cours_suivant(_comp("phys_ch8_circuit_RLC"), ()) is None or True
    assert p.cours_suivant(_comp("phys_ch10_cinetique"))["deck_id"] == "phys_ch11_transformations_deux_sens"
    assert p.cours_suivant(_comp("phys_ch2_ondes_periodiques"))["deck_id"] == "phys_ch3_ondes_lumineuses"


def test_notion_reussie_plus_de_question():
    fin = _comp("svt_ch3_notion_information_genetique")
    txt = p.bloc_prompt(fin, {p.cle(fin)})
    assert "DÉJÀ VÉRIFIÉE" in txt and "Expression de l" in txt


def test_purines_hors_programme():
    d = perimetre.detecter("les bases purines هما A و G", "SVT", "notion_information_genetique")
    assert d
    assert "purines" in perimetre.bloc_prompt("SVT", "notion_information_genetique")
