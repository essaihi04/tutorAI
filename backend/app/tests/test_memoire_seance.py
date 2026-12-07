"""06/12/2026 — mémoire de la séance du mode libre (demandes de l'utilisateur, séance de 17:22) :
- « retourner sur l'examen » ouvrait un NOUVEL examen : le même revient, à la question où l'élève en était ;
- le bouton jaune « Suite : … » passait pour les suites numériques et fermait l'examen ;
- un exercice de la banque ET un sujet du national s'ouvraient au même tour."""
import asyncio

import pytest

from app.services import memoire_seance as ms
from app.websockets.session_handler import SessionHandler


def _exo(exam_id="mathematiques_2026_normale", nom="Problème — Partie II", n=12, depart=0, session="Normale"):
    return {"exam_id": exam_id, "exercise_name": nom, "part_name": "Examen", "subject": "Mathematiques",
            "year": 2026, "session": session, "question_depart": depart,
            "questions": [{"question_index": i, "content": f"Q{i}"} for i in range(n)]}


@pytest.mark.parametrize("texte", ["retourner sur examen", "bghit nrja3 l'examen", "revenir à l'exercice",
                                   "on reprend l'examen", "نرجعو للامتحان", "rja3 lexamen"])
def test_retour_a_l_examen_reconnu(texte):
    assert ms.est_retour_examen(texte)


@pytest.mark.parametrize("texte", ["exercice de type bac de limites", "explique la suite", "c'est quoi un ester"])
def test_pas_un_retour(texte):
    assert not ms.est_retour_examen(texte)


def test_bouton_suite():
    assert ms.est_bouton_suite("Suite : la dérivée de f")
    assert not ms.est_bouton_suite("la suite (u_n) est croissante")


def test_rouvre_le_meme_examen_a_la_meme_question():
    m = ms.MemoireSeance()
    m.examen_ouvert([_exo()], "limites")
    m.vue({"exam_id": "mathematiques_2026_normale", "exercise_name": "Problème — Partie II", "question_number": 4})
    msg = m.message_reouverture()
    assert msg["exercises"][0]["exam_id"] == "mathematiques_2026_normale"
    assert msg["exercises"][0]["question_depart"] == 3
    # un autre examen ouvert ensuite : c'est lui le dernier
    m.examen_ouvert([_exo("mathematiques_2026_rattrapage", "Problème — Partie III", 3, session="Rattrapage")], "ln")
    assert m.message_reouverture()["exercises"][0]["exam_id"] == "mathematiques_2026_rattrapage"
    bloc = m.bloc_prompt()
    assert "2026 Normale" in bloc and "question 4/12" in bloc and "Rattrapage" in bloc


def test_bloc_quand_l_examen_est_rouvert_interdit_une_nouvelle_balise():
    m = ms.MemoireSeance()
    m.examen_ouvert([_exo()], "limites")
    m.exercice_ouvert("math_ex_ch5_ln_3", "Étude de f(x) = (1 + ln x)/x")
    m.question_expliquee({"exam_id": "x", "subject": "Mathematiques", "year": 2026, "session": "Normale",
                          "exercise_name": "Problème — Partie II", "question_number": 1})
    bloc = m.bloc_prompt(rouvert=True)
    assert "ROUVERT" in bloc and "<exam_exercise>" in bloc and "math_ex_ch5_ln_3" in bloc and "Déjà expliqué" in bloc


class _Socket:
    def __init__(self):
        self.envois = []

    async def send_json(self, m):
        self.envois.append(m)


def _handler():
    h = SessionHandler.__new__(SessionHandler)
    h.websocket = _Socket()
    h._mode = "libre"
    return h


def test_la_seance_rouvre_l_examen_sans_nouvelle_recherche():
    h = _handler()
    asyncio.run(h._envoyer_examen({"type": "exam_exercise", "exercises": [_exo()], "query": "limites"}))
    h._memoire().vue({"exam_id": "mathematiques_2026_normale", "exercise_name": "Problème — Partie II",
                      "question_number": 2})
    h.websocket.envois.clear()
    asyncio.run(h._rouvrir_examen_si_demande("retourner sur examen"))
    assert h._examen_rouvert_ce_tour
    ex = [m for m in h.websocket.envois if m.get("type") == "exam_exercise"]
    assert ex and ex[0]["exercises"][0]["exam_id"] == "mathematiques_2026_normale"
    assert ex[0]["exercises"][0]["question_depart"] == 1
    assert "ROUVERT" in h._bloc_memoire()


def test_sans_examen_en_memoire_rien_ne_se_rouvre():
    h = _handler()
    asyncio.run(h._rouvrir_examen_si_demande("retourner sur examen"))
    assert not h._examen_rouvert_ce_tour and not h.websocket.envois


def test_la_banque_ne_montre_jamais_la_feuille_d_un_sujet():
    """Aide sur la question 5 de SVT 2019 rattrapage : la banque montrait « National 2016, session normale : la
    feuille du sujet » — un autre examen."""
    from app.services import banque
    b = banque.banque_fixe()
    assert not [i["id"] for i in b if banque.feuille_d_examen(i)]
    assert "scene:597dd5ef48" not in {i["id"] for i in b}
    assert banque.feuille_d_examen({"titre": "National 2024, session normale, exercice 2 : la feuille de l’examen"})
    assert not banque.feuille_d_examen({"titre": "La suite coincée entre 0 et une borne", "ouvrir": {"url": "/x.html"}})


# ── 07/12/2026 : questions d'examen faites, cette séance et les séances d'avant ──
def _vue26(n):
    return {"exam_id": "physique_2026_normale", "subject": "Physique-Chimie", "year": 2026, "session": "Normale",
            "exercise_name": "Exercice 1 — Chimie", "part_name": "Examen", "question_number": n, "question_total": 11}


def _exo26():
    return [{"exam_id": "physique_2026_normale", "subject": "Physique-Chimie", "year": 2026, "session": "Normale",
             "exercise_name": "Exercice 1 — Chimie", "part_name": "Examen", "questions": [{}] * 11}]


def test_question_faite_puis_retour_a_l_examen_a_la_suivante():
    from app.services.memoire_seance import MemoireSeance
    m = MemoireSeance()
    m.examen_ouvert(_exo26(), "acide butanoïque")
    m.vue(_vue26(1))
    ev = m.question_faite(_vue26(1), "correct")
    assert ev["question"] == 1 and ev["evenement"] == "examen_question"
    msg = m.message_reouverture()
    assert msg["exercises"][0]["question_depart"] == 1          # la question deux
    b = m.bloc_prompt(rouvert=True)
    assert "DÉJÀ répondues" in b and "1 (juste)" in b


def test_seance_suivante_reprend_apres_les_questions_faites():
    from app.services.memoire_seance import MemoireSeance
    a = MemoireSeance()
    evs = [a.question_faite(_vue26(1), "correct"), a.question_faite(_vue26(2), "faux")]
    b = MemoireSeance()
    assert b.charger_passe(evs + [{"evenement": "autre"}]) == 2
    assert "séance précédente" in b.bloc_prompt()
    b.examen_ouvert(_exo26(), "")
    assert b.dernier_examen()["question"] == 2                  # la question trois
