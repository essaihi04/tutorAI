"""06/12/2026 — « exercice de type bac de limites » ouvrait un exercice de SUITES (prod). Banc sur tous les cours :
l'exercice du bac ouvert doit être câblé sur le chapitre de la compétence demandée."""
from collections import defaultdict

import pytest

from app.services import examens_cablage, fiche_libre
from app.services.exam_bank_service import exam_bank

ALIAS = {"svt_ch1_reference_consommation_mo": "svt_ch1_reactions_responsables_liberation_energie"}


@pytest.fixture(scope="module")
def chapitres_de():
    cab = examens_cablage.cablage()
    par_exo = defaultdict(set)
    for e in cab.entrees.values():
        cle = (e["exam_id"], e.get("exercise_name") or "")
        par_exo[cle].update(e.get("chapitres") or [])
        par_exo[cle].update(str(c).split("/")[0] for c in e.get("competences") or [])
    return lambda ex: par_exo.get((ex.get("exam_id"), ex.get("exercise_name") or ""), set())


def _premier(q, subject, indice=None):
    r = exam_bank.search_full_exercises(q, subject, 1, competence_indice=indice)
    assert r, q
    return r[0]


def test_limites_du_logarithme_ouvre_un_exercice_du_chapitre_ln(chapitres_de):
    ex = _premier("math_ch5_fonctions_ln:K5 limites logarithme croissances comparées", "Mathématiques")
    assert "math_ch5_fonctions_ln" in chapitres_de(ex), ex["exercise_name"]
    assert "Suites" not in ex["exercise_name"]


def test_une_competence_de_chimie_ouvre_un_exercice_de_chimie(chapitres_de):
    ex = _premier("phys_ch12_etat_equilibre:C2 Calculer Qr dans un état donné, Qr,i dans l'état initial", "Chimie")
    assert "phys_ch12_etat_equilibre" in chapitres_de(ex), ex["exercise_name"]


def test_sans_competence_dans_la_balise_la_competence_du_tour_donne_le_chapitre(chapitres_de):
    ex = _premier("Transformations lentes et transformations rapides", None,
                  "phys_ch9_transformations_lentes_rapides/C1")
    assert "Chimie" in ex["exercise_name"]
    ex = _premier("Décrire la glycolyse : lieu, bilan, réaction globale", "Chimie",
                  "svt_ch1_reactions_responsables_liberation_energie/C3")
    assert ex["exam_id"].startswith("svt"), ex


def test_premiere_partie_ne_ferme_pas_les_maths():
    ex = _premier("Nombres complexes (première partie)", "Mathématiques")
    assert "complexe" in ex["exercise_name"].lower()


def test_toutes_les_competences_par_la_balise_du_tuteur(chapitres_de):
    cab = examens_cablage.cablage()
    fautes = []
    for comp in fiche_libre.competences():
        deck = ALIAS.get(comp["deck_id"], comp["deck_id"])
        q = f"{comp['deck_id']}:{comp['id']} {comp['label']}"
        r = exam_bank.search_full_exercises(q, cab.sujet_du_chapitre(comp["deck_id"].split('/')[0]), 1)
        if not r or deck not in chapitres_de(r[0]):
            fautes.append((comp["deck_id"], comp["id"], r[0]["exercise_name"] if r else "rien"))
    # le cours de référence svt_ch1_reference_consommation_mo n'est pas câblé : une compétence au plus s'égare
    assert len(fautes) <= 1, fautes
