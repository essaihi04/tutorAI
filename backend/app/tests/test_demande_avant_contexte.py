"""05/12/2026 : la demande de l'élève passe avant le sujet d'avant (essais réels en prod).

- « La radioactivité : c'est quoi ? » juste après une explication sur les ondes restait sur les ondes ;
- « la génétique mendélienne » après un exercice sur les myogrammes recevait le muscle, puis l'ARNm.
"""
from app.services import fiche_libre

ONDES = ("Un éclair par période : la surface paraît immobile. Le stroboscope éclaire l'onde à la même fréquence, "
         "la longueur d'onde λ se mesure sur la règle ; période, fréquence, célérité, ondes périodiques, cuve à onde.")
MUSCLE = "la secousse musculaire, la fusion des secousses, le tétanos, le myogramme, l'excitation du muscle"


def test_radioactivite_apres_les_ondes():
    comp = fiche_libre.trouver("Suite : La radioactivité : c'est quoi exactement ?", ONDES, "pc")
    assert comp is not None and comp["deck_id"] == "phys_ch4_radioactivite"


def test_genetique_mendelienne_n_est_ni_le_muscle_ni_l_information_genetique():
    for demande in ("bghit la génétique mendélienne", "شرح ليا croisement monohybridisme", "c'est quoi un homozygote"):
        assert fiche_libre.notion_sans_cours(demande)
        assert fiche_libre.trouver(demande, MUSCLE, "svt") is None


def test_le_contexte_sert_encore_quand_la_demande_est_vague():
    comp = fiche_libre.trouver("علاش ؟", MUSCLE + " " + MUSCLE, "svt")
    assert comp is None or comp["deck_id"] == "svt_ch2_role_muscle_strie_squelettique"


def test_consigne_de_la_notion_sans_cours():
    bloc = fiche_libre.bloc_prompt("la génétique mendélienne", None)
    assert "échiquier" in bloc and "AUCUNE figure d'un autre chapitre" in bloc


def test_l_eleve_qui_parle_de_l_exercice_garde_l_examen():
    from app.websockets.session_handler import _PARLE_DE_L_EXAMEN
    for t in ("ma fhamtch la question 2", "شنو كيقصد ب السؤال الثاني", "le document 3 montre quoi ?", "q2 صعيبة",
              "شرح ليا التمرين", "la correction de l'exercice"):
        assert _PARLE_DE_L_EXAMEN.search(t), t
    for t in ("la radioactivité c'est quoi ?", "bghit la génétique mendélienne", "شنو هي la demi-vie"):
        assert not _PARLE_DE_L_EXAMEN.search(t), t


def test_notion_du_national_dite_au_tuteur():
    """05/12/2026 : pergélisol et Konzo (national 2026) ne sont jamais « hors programme »."""
    from app.services import examens_cablage
    from app.websockets.session_handler import SessionHandler
    e = examens_cablage.au_national("exercice du bac sur le pergélisol et le réchauffement climatique")
    assert e and e["exam_id"] == "svt_2026_normale" and e["exercise_name"].startswith("Exercice 3")
    e = examens_cablage.au_national("عطيني exercice على la maladie Konzo و le manioc")
    assert e and e["exam_id"] == "svt_2026_normale" and e["exercise_name"].startswith("Exercice 1")
    ligne = SessionHandler._ligne_national("le pergélisol")
    assert "DANS le" in ligne and "2026" in ligne and "<exam_exercise>" in ligne
    assert examens_cablage.au_national("exercice bac") is None
    assert SessionHandler._ligne_national("c'est quoi une asymptote") == ""


def test_competence_du_tour_ne_cache_pas_le_national():
    """05/12/2026 (prod) : la balise portait la compétence du muscle ; le pergélisol doit ouvrir 2026 N ex. 3,
    et une notion du muscle garde la compétence."""
    from app.services import examens_cablage
    from app.services.exam_bank_service import exam_bank
    m = "svt_ch2_role_muscle_strie_squelettique"
    r = exam_bank.search_full_exercises(f"{m}:C6 pergélisol réchauffement climatique méthane", "SVT", 1)
    assert r and r[0]["exam_id"] == "svt_2026_normale" and r[0]["exercise_name"].startswith("Exercice 3")
    assert examens_cablage.competence_nomme(f"{m}/C6", "ATP phosphocréatine")
    assert not examens_cablage.competence_nomme(f"{m}/C6", "pergélisol méthane")
