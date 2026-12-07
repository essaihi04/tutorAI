"""Le plan de la matière au tableau quand l'élève change de matière (services/plan_matiere.py)."""
from app.services import plan_matiere as pm


def test_matiere_nommee():
    assert pm.matiere_nommee("دوز ليا ال SVT") == ("svt", "")
    assert pm.matiere_nommee("نبداو الفيزياء") == ("pc", "physique")
    assert pm.matiere_nommee("yallah n9raw chimie") == ("pc", "chimie")
    assert pm.matiere_nommee("دابا الرياضيات") == ("maths", "")
    assert pm.matiere_nommee("بغيت نقرا les maths") == ("maths", "")
    assert pm.matiere_nommee("شرح ليا la glycolyse") == ("", "")


def _tab(deck, vu, etats, derniere="2026-12-07T10:00:00"):
    return {deck: {"vu_pourcent": vu, "stats": {"derniere": derniere},
                   "competences": {"liste": [{"id": i, "statut": s} for i, s in etats.items()]}}}


def test_jamais_commence():
    p = pm.plan("x", "svt", tableau={})
    assert p["ou"] is None and p["cours"][0]["deck_id"].startswith("svt_ch1")
    assert p["conseil"]["raison"] == "début du cours"
    assert "AUCUN cours" in pm.bloc_prompt(p)
    # ordre du programme : ch1 avant ch2 avant ch4
    chap = [d["chapitre"] for d in p["cours"]]
    assert chap == sorted(chap)


def test_lacune_d_abord():
    p0 = pm.plan("x", "maths", tableau={})
    suites = next(d for d in p0["cours"] if d["deck_id"].startswith("math_ch3"))
    c1, c2 = suites["competences"][0]["id"], suites["competences"][1]["id"]
    p = pm.plan("x", "maths", tableau=_tab(suites["deck_id"], 40, {c1: "acquis", c2: "non_acquis"}))
    assert p["ou"]["deck_id"] == suites["deck_id"]
    assert p["conseil"]["competence"] == c2 and p["conseil"]["raison"] == "lacune"
    texte = pm.bloc_prompt(p)
    assert "lacunes" in texte and "Suites" in texte
    page = pm.pour_la_page(p)
    assert page["type"] == "plan_matiere" and page["cours"][0]["competences"][0]["statut"] in pm.ETATS


def test_suite_du_cours_commence():
    p0 = pm.plan("x", "pc", tableau={})
    rc = next(d for d in p0["cours"] if "RC" in d["deck_id"])
    c1 = rc["competences"][0]["id"]
    p = pm.plan("x", "pc", tableau=_tab(rc["deck_id"], 30, {c1: "acquis"}))
    assert p["conseil"]["deck_id"] == rc["deck_id"] and p["conseil"]["competence"] != c1


def test_chimie_en_tete():
    p = pm.plan("x", "pc", "chimie", tableau={})
    assert p["nom"] == "la chimie" and p["cours"][0]["partie"] == "chimie"
