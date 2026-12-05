"""05/12/2026 : recherche câblée des exercices du national (data/examens_cablage.json).

La notion annoncée par le tuteur ouvre un exercice câblé sur la bonne compétence, et chaque exercice câblé
peut être ouvert par une demande faite de ses propres notions.
"""
from collections import Counter

import pytest

from app.services import examens_cablage as ec
from app.services.exam_bank_service import exam_bank

CAB = ec.cablage()


def _unite(ex: dict) -> dict:
    cle = ec.cle_unite(ex["exam_id"], ex["exercise_name"], ex["part_name"], ex["questions"][0]["question_index"])
    return CAB.entrees[cle]


def _ouvre(requete: str, matiere: str | None = None, **kw) -> dict:
    r = exam_bank.search_full_exercises(query=requete, subject=matiere, count=1, **kw)
    assert r, f"aucun exercice pour « {requete} »"
    return _unite(r[0])


# (demande du tuteur, matière, compétence attendue parmi celles de l'exercice ouvert — ou chapitre sans cours)
PHARES = [
    ("myogramme sommation tétanos", "SVT", "svt_ch2_role_muscle_strie_squelettique/C2"),
    ("régénération de l'ATP phosphocréatine", "SVT", "svt_ch2_role_muscle_strie_squelettique/C7"),
    ("glycolyse cycle de Krebs chaîne respiratoire", "SVT", "svt_ch1_reactions_responsables_liberation_energie/C5"),
    ("fermentation lactique", "SVT", "svt_ch1_reactions_responsables_liberation_energie/C7"),
    ("réplication de l'ADN semi-conservative", "SVT", "svt_ch3_notion_information_genetique/C7"),
    ("mitose phases chromosomes", "SVT", "svt_ch3_notion_information_genetique/C4"),
    ("traduction ARNm ribosome code génétique", "SVT", "svt_ch4_relation_gene_proteine/C5"),
    ("méiose brassage interchromosomique", "SVT", "svt_prog_meiose_fecondation"),
    ("subduction métamorphisme", "SVT", "svt_prog_chaines_montagnes"),
    ("onde sonore célérité retard", "Physique", "phys_ch1_waves_exemple/C7"),
    ("onde périodique longueur d'onde", "Physique", "phys_ch2_ondes_periodiques/C6"),
    ("diffraction de la lumière", "Physique", "phys_ch3_ondes_lumineuses/C1"),
    ("radioactivité loi de décroissance demi-vie", "Physique", "phys_ch4_radioactivite/C6"),
    ("énergie de liaison défaut de masse", "Physique", "phys_ch5_energie_nucleaire/C3"),
    ("dipôle RC charge du condensateur constante de temps", "Physique", "phys_ch6_dipole_RC/C3"),
    ("dipôle RL établissement du courant", "Physique", "phys_ch7_dipole_RL/C1"),
    ("oscillations libres circuit RLC énergie totale", "Physique", "phys_ch8_circuit_RLC"),
    ("facteurs cinétiques température", "Chimie", "phys_ch9_transformations_lentes_rapides/C5"),
    ("cinétique vitesse volumique temps de demi-réaction", "Chimie", "phys_ch10_cinetique/C1"),
    ("taux d'avancement final quotient de réaction", "Chimie", "phys_ch11_transformations_deux_sens/C3"),
    ("constante d'équilibre", "Chimie", "phys_ch12_etat_equilibre/C4"),
    ("dosage acide-base équivalence", "Chimie", "phys_ch13_acides_bases/C7"),
    ("limite forme indéterminée continuité", "Mathématiques", "math_ch1_limites_continuite/K1"),
    ("dérivabilité tableau de variations", "Mathématiques", "math_ch2_derivation_etude_fonctions/K4"),
    ("suite récurrence convergente", "Mathématiques", "math_ch3_suites_numeriques/K7"),
    ("primitive intégration par parties", "Mathématiques", "math_ch4_primitives/K3"),
    ("logarithme népérien", "Mathématiques", "math_ch5_fonctions_ln/K1"),
    ("nombres complexes forme trigonométrique module argument", "Mathématiques", "math_ch6_nombres_complexes/K6"),
]


@pytest.mark.parametrize("requete,matiere,attendu", PHARES, ids=[p[0] for p in PHARES])
def test_notion_phare_ouvre_un_exercice_cable_sur_la_bonne_competence(requete, matiere, attendu):
    u = _ouvre(requete, matiere)
    if "/" in attendu:
        assert attendu in u["competences"], (u["cle"], u["competences"])
    else:
        assert attendu in u["chapitres"], (u["cle"], u["chapitres"])


def test_les_phares_couvrent_les_23_cours():
    cours = {c for c, v in CAB.chapitres.items() if v.get("cours")}
    vises = {a.split("/")[0] for _, _, a in PHARES}
    assert len(cours) == 23
    assert cours <= vises


def test_competence_visee_par_le_tuteur():
    u = _ouvre("svt_ch2_role_muscle_strie_squelettique:C2 myogramme sommation")
    assert u["competence_principale"] == "svt_ch2_role_muscle_strie_squelettique/C2"
    # Mauvaise lettre (K au lieu de C) ou mauvais numéro : on reste dans le chapitre, sur la notion demandée.
    u = _ouvre("svt_ch2_role_muscle_strie_squelettique:K3 myogramme sommation")
    assert u["chapitre"] == "svt_ch2_role_muscle_strie_squelettique"
    assert any("myogramme" in n for n in u["notions"])
    # La compétence fixe la matière, même si l'appelant en donnait une autre.
    u = _ouvre("phys_ch13_acides_bases/C7 dosage", "SVT")
    assert "phys_ch13_acides_bases/C7" in u["competences"]
    # Une compétence sans mots : son exercice principal.
    u = _ouvre("math_ch3_suites_numeriques:K7")
    assert u["competence_principale"] == "math_ch3_suites_numeriques/K7"


def test_extraire_competence():
    assert ec.extraire_competence("svt_ch2_role_muscle_strie_squelettique:K3 myogramme sommation") == \
        ("svt_ch2_role_muscle_strie_squelettique/K3", "myogramme sommation")
    assert ec.extraire_competence("phys_ch6_dipole_RC/C3 charge") == ("phys_ch6_dipole_RC/C3", "charge")
    assert ec.extraire_competence("myogramme sommation") == (None, "myogramme sommation")


def test_exercice_avant_restitution_a_recouvrement_egal():
    r = CAB.classer("pollution", CAB.entrees)
    assert r[0][1]["type"] == "exercice"
    meilleur = round(r[0][0], 2)
    egaux = [e for s, e in r if round(s, 2) == meilleur]
    types = [e["type"] for e in egaux]
    assert types == sorted(types, key=lambda t: t != "exercice")


def test_mots_cles_en_secours_quand_aucune_notion_ne_correspond():
    # « bac » seul ne touche aucune notion : la recherche historique répond (demande générique).
    assert exam_bank.search_full_exercises(query="exercice bac", subject="SVT", count=1)


def test_raisonnement_par_recurrence_ne_ferme_plus_les_maths():
    u = _ouvre("raisonnement par récurrence suite", "Mathématiques")
    assert u["chapitre"] == "math_ch3_suites_numeriques"


def test_documents_de_la_partie_rattaches_aux_questions_qui_les_citent():
    qs = [q for q in exam_bank._questions if q["exam_id"] == "svt_2020_rattrapage" and not q["exercise_name"]]
    myo = [q for q in qs if "myogramme" in q["content"].lower()]
    assert myo and myo[0]["documents"], "les myogrammes de la restitution doivent s'afficher"
    autres = [q for q in qs if "myogramme" not in q["content"].lower()]
    assert all(not q["documents"] for q in autres)
    oph = [q for q in exam_bank._questions if q["exam_id"] == "svt_2022_rattrapage" and not q["exercise_name"]
           and "ophiolitique" in q["content"].lower()]
    assert oph and oph[0]["documents"]


def test_chaque_unite_cablee_est_atteignable_par_ses_notions():
    """La demande faite des notions d'une unité l'ouvre. Des unités aux notions identiques (la même question
    posée deux années) sont interchangeables : l'unité doit figurer parmi les k premières, k = taille du groupe.
    Les unités dont aucune question n'a de correction ne sont jamais proposées (relevées dans le rapport)."""
    exam_bank._ensure_loaded()
    avec_correction = {ec.cle_unite(q["exam_id"], q["exercise_name"], q["part_name"], q["question_index"])
                       for q in exam_bank._questions if q.get("correction")}
    groupes = Counter(frozenset(e["notions"]) for e in CAB.entrees.values())
    manquees = []
    for cle, e in CAB.entrees.items():
        if cle not in avec_correction:
            continue
        k = groupes[frozenset(e["notions"])]
        r = exam_bank.search_full_exercises(" ".join(e["notions"]), subject=CAB.sujet_du_chapitre(e["chapitre"]),
                                            count=k)
        obtenues = [ec.cle_unite(x["exam_id"], x["exercise_name"], x["part_name"], x["questions"][0]["question_index"])
                    for x in r]
        if cle not in obtenues:
            manquees.append(cle)
    assert not manquees, manquees


def test_cablage_complet_et_coherent():
    exam_bank._ensure_loaded()
    unites = {ec.cle_unite(q["exam_id"], q["exercise_name"], q["part_name"], q["question_index"])
              for q in exam_bank._questions}
    assert unites == set(CAB.entrees), "chaque unité de la banque a une entrée de câblage, et réciproquement"
    for e in CAB.entrees.values():
        assert 3 <= len(e["notions"]) <= 8, e["cle"]
        assert e["chapitre"], e["cle"]
        if e["cours"]:
            assert e["competence_principale"] == e["competences"][0]
            assert all(c in CAB.libelles for c in e["competences"]), e["cle"]
        else:
            assert e["sans_cours"], e["cle"]
