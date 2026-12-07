"""07/12/2026 (prod) : « le national 2026 session normale, il n'a pas pu le ramener » ; « le national n'a pas de QCM »."""
from app.services import sujets_national as sn


def test_annee_session_partie_dites_en_francais_et_en_darija():
    d = sn.annee_session_partie("واش عطيني ف deux mille vingt-six فالباك ف session normale شنو هو التمرين")
    assert d == {"annee": 2026, "session": "Normale", "partie": None}
    assert sn.annee_session_partie("بغيت نخدمو QCM ف la partie اللولة")["partie"] == "part1"
    assert sn.annee_session_partie("bac 2019 rattrapage partie 2") == {"annee": 2019, "session": "Rattrapage",
                                                                         "partie": "part2"}
    assert sn.annee_session_partie("deux mille dix-sept")["annee"] == 2017
    assert sn.annee_session_partie("le pH de la solution")["annee"] is None


def test_toutes_les_sessions_de_toutes_les_matieres():
    f = sn.fiche()
    for m in ("svt", "pc", "maths"):
        cles = {(s["annee"], s["session"]) for s in f[m]}
        assert (2026, "Normale") in cles and (2026, "Rattrapage") in cles and (2016, "Normale") in cles
    s = sn.session("svt", 2026, "Normale")
    assert "QCM" in s["types_restitution"] and len(s["exercices"]) == 3


def test_bloc_dit_combien_de_fois_et_ou():
    b = sn.bloc_prompt("pc", "phys_ch6_dipole_RC")
    assert "Dipôle RC ◀" in b and "/22" in b and "2026 N" in b
    b = sn.bloc_prompt("svt", "svt_ch3_notion_information_genetique", "national 2026 normale")
    assert "QCM" in b and "ne dis jamais que le national n'a pas de QCM" in b
    assert "PAS dans la banque" in sn.bloc_prompt("svt", "", "bac 2012")


def test_recherche_par_annee_session_partie():
    from app.services.exam_bank_service import exam_bank
    r = exam_bank.search_full_exercises("information génétique", subject="SVT", annee=2026, session="Normale")
    assert r and r[0]["exam_id"] == "svt_2026_normale"
    r = exam_bank.search_full_exercises("svt_ch3_notion_information_genetique:C1 noyau", subject="SVT", annee=2026,
                                        session="Normale", part_filter="part1")
    assert r and r[0]["exam_id"] == "svt_2026_normale" and "restitution" in r[0]["part_name"].lower()
    r = exam_bank.search_full_exercises("", subject="Mathematiques", annee=2026, session="Rattrapage")
    assert r and r[0]["exam_id"] == "mathematiques_2026_rattrapage"
