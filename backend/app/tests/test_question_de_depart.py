"""06/12/2026 — l'exercice du national s'ouvre sur la première question du chapitre demandé.

L'utilisateur : « exercice de type bac de limites » ouvrait une partie de problème qui commence par une récurrence sur
une suite ; « acide-base » ouvrait un exercice qui commence par une pile."""
import pytest

from app.services import chapitres_s2, examens_cablage, questions_du_chapitre as qc
from app.services.exam_bank_service import exam_bank


def _depart(r):
    return r["questions"][r.get("question_depart", 0)]["content"]


@pytest.mark.parametrize("demande,sujet", [
    ("math_ch1_limites_continuite: exercice de type bac de limites", "Mathématiques"),
    ("exercice de type bac de limites", "Mathématiques"),
])
def test_limites_commence_par_une_limite(demande, sujet):
    r = exam_bank.search_full_exercises(demande, sujet, 1)[0]
    assert qc.touche(_depart(r), "math_ch1_limites_continuite"), _depart(r)
    assert "récurrence" not in _depart(r)
    # une partie qui n'a qu'une question de limite (la dernière d'une suite) ne passe plus devant
    assert len(qc.indices(r["questions"], "math_ch1_limites_continuite")) >= 2


@pytest.mark.parametrize("demande,indice", [
    ("phys_ch13_acides_bases: exercice bac acide base pH", None),
    ("exercice bac acide base pH", None),
    ("acide base pH", "phys_ch13_acides_bases/C1"),
])
def test_acide_base_commence_par_l_acide_base(demande, indice):
    r = exam_bank.search_full_exercises(demande, "Chimie", 1, competence_indice=indice)[0]
    assert qc.touche(_depart(r), "phys_ch13_acides_bases"), _depart(r)
    assert "pile" not in _depart(r).lower()


def test_marqueurs_latex_et_expressions():
    assert qc.touche(r"Calculer $\lim_{x\to+\infty} f(x)$", "math_ch1_limites_continuite")
    assert qc.touche("Déterminer le pH de la solution", "phys_ch13_acides_bases")
    # « équation » seul n'est pas le chapitre des équations différentielles
    assert not qc.touche("Résoudre dans C l'équation z² - 2z + 4 = 0", "math_prog_equations_differentielles")
    assert qc.chapitre_nomme("exercice de type bac de limites") == "math_ch1_limites_continuite"
    assert qc.chapitre_nomme("bghit exercice 3la la pile") == "pc_prog_piles"


def test_chaque_chapitre_s_ouvre_sur_une_de_ses_questions():
    cab = examens_cablage.cablage()
    decks = list(qc._MARQUEURS) + [ch["id"] for ch in chapitres_s2.chapitres()]
    fautes = []
    for d in decks:
        titre = (cab.chapitres.get(d) or {}).get("titre") or d
        r = exam_bank.search_full_exercises(f"{d}: {titre}", cab.sujet_du_chapitre(d), 1)
        if not r or not qc.indices(r[0]["questions"], d):
            continue
        if not qc.touche(_depart(r[0]), d):
            fautes.append((d, r[0]["exam_id"], _depart(r[0])[:60]))
    assert not fautes, fautes


def test_limites_du_logarithme_sans_partie_de_suites():
    """Prod, 06/12/2026 : balise « limites ln croissances comparées », compétence du tour ln/K5 — une partie de
    suites sans aucune question de ln (2026 rattrapage, partie III) passait devant."""
    r = exam_bank.search_full_exercises("limites ln croissances comparées interprétation", "Mathématiques", 1,
                                        competence_indice="math_ch5_fonctions_ln/K5")[0]
    assert qc.indices(r["questions"], "math_ch5_fonctions_ln"), r["exercise_name"]
    assert "récurrence" not in _depart(r)
