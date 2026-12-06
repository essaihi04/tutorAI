"""Carte du national (06/12/2026) : la fiche donnée au tuteur et le contrôle des années citées."""
import json

import pytest

from app.services import carte_national as cn

CARTE = {
    "sujets": 65, "annees": [2016, 2026],
    "chapitres": {"phys_ch6_dipole_RC": {"titre": "Dipôle RC", "matiere": "pc", "exercices": 15,
                                          "annees": ["2019 N", "2024 R"],
                                          "competences": ["phys_ch6_dipole_RC/C7", "phys_ch6_dipole_RC/C2"]}},
    "competences": {
        "phys_ch6_dipole_RC/C7": {"nom": "Déterminer τ graphiquement et exploiter les courbes", "chapitre": "phys_ch6_dipole_RC",
                                  "questions": 15, "exercices": 0, "annees": ["2019 N", "2024 R"], "points_moyen": 0.45,
                                  "verbes": ["déterminer", "vérifier"],
                                  "formulations": [{"texte": "En s'aidant du graphe, déterminer la valeur de E.", "ou": "2024 R"}],
                                  "pieges": [{"texte": "l'axe du temps est en 10⁻⁵ s", "ou": "2024 R"}],
                                  "attendus": {"ou": "2024 R", "lignes": ["τ à 63 % de E"]}},
        "phys_ch6_dipole_RC/C2": {"nom": "Établir l'équation différentielle de la charge du condensateur",
                                  "chapitre": "phys_ch6_dipole_RC", "questions": 9, "exercices": 0, "annees": ["2019 N"],
                                  "points_moyen": 0.5, "verbes": ["établir"], "formulations": [], "pieges": [], "attendus": None},
    },
}


@pytest.fixture(autouse=True)
def carte(tmp_path, monkeypatch):
    f = tmp_path / "carte_national.json"
    f.write_text(json.dumps(CARTE, ensure_ascii=False), encoding="utf-8")
    monkeypatch.setattr(cn, "FICHIER", f)
    cn._cache.update(mtime=None, carte=None)


def test_fiche_de_la_competence_donnee():
    b = cn.bloc_prompt("phys_ch6_dipole_RC", "", ["phys_ch6_dipole_RC/C7"])
    assert "65 sujets nationaux 2016-2026" in b
    assert "Déterminer τ graphiquement" in b and "2019 N, 2024 R" in b
    assert "0,45 pt" in b and "10⁻⁵ s" in b and "τ à 63 % de E" in b
    assert "QUE s'il est écrit" in b
    assert "équation différentielle" not in b


def test_competence_choisie_par_les_mots():
    assert cn.choisir("phys_ch6_dipole_RC", "comment établir l'équation différentielle du condensateur") == ["phys_ch6_dipole_RC/C2"]
    # compétence inconnue de la carte : on retombe sur les mots
    b = cn.bloc_prompt("phys_ch6_dipole_RC", "établir l'équation différentielle", ["phys_ch6_dipole_RC/C99"])
    assert "équation différentielle" in b


def test_chapitre_inconnu_ou_carte_absente(monkeypatch, tmp_path):
    assert cn.bloc_prompt("svt_ch9_inconnu", "x") == ""
    monkeypatch.setattr(cn, "FICHIER", tmp_path / "absent.json")
    cn._cache.update(mtime=None, carte=None)
    assert cn.bloc_prompt("phys_ch6_dipole_RC", "τ") == ""


def test_sans_competence_choisie_les_plus_demandees():
    b = cn.bloc_prompt("phys_ch6_dipole_RC", "bonjour")
    assert "Les plus demandées" in b and "15 exercices" in b


def test_annees_hors_carte():
    assert cn.annees_hors_carte("Ça tombe au bac : en 2024 rattrapage on demandait τ.", "phys_ch6_dipole_RC") == []
    assert cn.annees_hors_carte("C'est tombé au national 2021 normale.", "phys_ch6_dipole_RC") == [2021]
    # une année qui n'est pas une session d'examen n'est pas contrôlée
    assert cn.annees_hors_carte("Né en 2021, il a 5 ans.", "phys_ch6_dipole_RC") == []


@pytest.mark.parametrize("texte,attendu", [
    ("donne-moi un exercice comme le bac sur le dipôle RC", True),
    ("invente-moi une question type bac sur tau", True),
    ("عطيني تمرين بحال الباك على RC", True),
    ("crée un exercice", True),
    ("un nouvel exercice sur la charge", True),
    ("un exercice du bac sur le dipôle RC", False),          # un VRAI sujet : <exam_exercise>
    ("un nouvel exercice du bac 2019", False),
    ("explique-moi la constante de temps", False),
    ("comme au bac, on mesure tau ?", False),                # pas d'exercice demandé
])
def test_demande_de_creation(texte, attendu):
    assert cn.demande_de_creation(texte) is attendu


def test_bloc_creation_avec_modele(monkeypatch):
    carte = json.loads(json.dumps(CARTE))
    carte["competences"]["phys_ch6_dipole_RC/C7"]["exemples"] = [
        {"exam_id": "physique_2024_rattrapage", "exercice": "Exercice 4", "annee": 2024, "session": "R", "question_index": 1}]
    monkeypatch.setattr(cn, "charger", lambda: carte)
    monkeypatch.setattr(cn, "_questions_de", lambda e, x: [
        {"exercise_context": "On charge un condensateur de capacité C sous E = 6 V.", "content": "1. Déterminer τ.", "points": 0.5},
        {"content": "2. Vérifier que C = 0,10 µF.", "points": 0.75}])
    b = cn.bloc_creation("phys_ch6_dipole_RC", "", ["phys_ch6_dipole_RC/C7"])
    assert "n'ouvre PAS un vrai sujet" in b and "jamais les données ni le texte du modèle" in b
    assert "MODÈLE RÉEL — national 2024 rattrapage, Exercice 4 (1,25 pt, 2 questions)" in b
    assert "2. Vérifier que C = 0,10 µF. (0,75 pt)" in b and "E = 6 V" in b
