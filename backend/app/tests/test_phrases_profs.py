"""Les phrases modèles de nos profs (07/12/2026) : le fichier respecte nos règles, et le choix suit le moment."""
import re

from app.services import phrases_profs as pp
from app.services.une_langue import _UNITES, une_langue


def test_le_fichier_couvre_les_quatre_matieres_et_respecte_nos_regles():
    toutes = pp._toutes()
    assert set(toutes) == {"maths", "physique", "chimie", "svt"}
    for matiere, phrases in toutes.items():
        assert len(phrases) >= 20, matiere
        for p in phrases:
            t = p["texte"]
            assert une_langue(t, ecrit=True) == t, t                           # une langue par groupe
            assert not (set(re.findall(r"[\w']+", t)) & set(_UNITES)) - {"واحد"}, t   # pas de nombre en darija
            assert not {"ليكم", "عليكم", "قارنو", "كتبو"} & set(t.split()), t     # un seul élève


def test_choix_selon_le_moment_et_sans_se_repeter():
    a = pp.choisir("svt", "expliquer")
    assert len(a) == 4 and len({p["geste"] for p in a}) == 4 and a[0]["geste"] == "annonce"
    r = pp.choisir("svt", "reagir")
    assert r[0]["geste"] == "encouragement"
    b = pp.choisir("svt", "expliquer", deja={p["texte"] for p in a})
    assert not {p["texte"] for p in a} & {p["texte"] for p in b}
    assert pp.choisir("inconnue") == []


def test_matiere_de_style():
    assert pp.matiere_de_style("Chimie") == "chimie" and pp.matiere_de_style("SVT") == "svt"
    assert pp.matiere_de_style("Mathématiques") == "maths" and pp.matiere_de_style("Physique") == "physique"
    assert pp.matiere_de_style("Mes matières") == ""
