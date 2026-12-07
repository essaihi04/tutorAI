"""La porte des matières du mode libre (audit du 07/12/2026).

L'ancienne porte comptait des sous-chaînes : un élève sans l'accès Maths se voyait refuser le bouton jaune
« Suite : Le dipôle RC », « la décroissance radioactive en fonction du temps » ou « la fonction de la
mitochondrie ». On ne refuse plus que ce qui parle clairement d'une matière hors de l'accès, et d'aucune autre.
"""
import asyncio

import pytest

from app.services.session_mode import ModeSession
from app.services.subject_access_service import matiere_hors_acces, message_hors_acces
from app.websockets.session_handler import SessionHandler

SANS_MATHS = {"physique", "chimie", "svt"}


@pytest.mark.parametrize("texte", [
    "Suite : Le dipôle RC",
    "Explique la décroissance radioactive en fonction du temps",
    "quelle est la fonction de la mitochondrie",
    "Donne-moi la limite de la vitesse",
    "la base de données du cours de dipôle RL",
    "C'est quoi la seconde ? une onde mécanique",
    "la dérivée de la vitesse par rapport au temps",
    "شرح ليا الموجات",
    "عاود شرح ليا السفيت",
    "bonjour",
    "",
])
def test_une_question_de_physique_chimie_ou_svt_passe_sans_les_maths(texte):
    assert matiere_hors_acces(texte, SANS_MATHS) is None


@pytest.mark.parametrize("texte,matiere", [
    ("explique-moi les nombres complexes", "Mathématiques"),
    ("comment calculer une primitive de ln x", "Mathématiques"),
    ("شرح ليا الرياضيات", "Mathématiques"),
    ("aide-moi pour ma dissertation de philosophie", "Philosophie"),
])
def test_une_demande_claire_hors_acces_est_refusee(texte, matiere):
    assert matiere_hors_acces(texte, SANS_MATHS) == matiere


def test_une_demande_qui_touche_aussi_une_matiere_permise_passe():
    # la dérivée sert aussi en physique : dans le doute, on laisse passer
    assert matiere_hors_acces("la dérivée de la charge du condensateur", SANS_MATHS) is None


def test_l_acces_physique_chimie_ouvre_les_deux_matieres():
    assert matiere_hors_acces("le titrage acide base", {"physique-chimie"}) is None
    assert matiere_hors_acces("le dipôle RC", {"physique-chimie"}) is None
    assert matiere_hors_acces("la mitose", {"physique-chimie"}) == "SVT"


def test_sans_liste_d_acces_rien_n_est_refuse():
    assert matiere_hors_acces("les nombres complexes", set()) is None


def test_le_refus_parle_darija_par_defaut_et_francais_sur_demande():
    darija = message_hors_acces("Mathématiques", ["Physique", "SVT"], "mixed")
    assert "Mathématiques" in darija and "Physique" in darija and "ماشي داخلة" in darija
    fr = message_hors_acces("Mathématiques", ["Physique", "SVT"], "fr")
    assert fr.startswith("La matière Mathématiques n'est pas incluse")


# ── Branchée sur le handler ───────────────────────────────────────

class FauxWebSocket:
    def __init__(self):
        self.envoyes: list[dict] = []

    async def send_json(self, message: dict):
        self.envoyes.append(message)


def _handler(**attrs) -> SessionHandler:
    handler = SessionHandler.__new__(SessionHandler)
    handler.websocket = FauxWebSocket()
    handler._mode = ModeSession("question")
    handler.allowed_subject_keys = set(SANS_MATHS)
    handler.allowed_subject_names = ["Physique", "Chimie", "SVT"]
    handler.language = "mixed"
    handler.conversation_history = []
    handler._bouton_suite = False
    handler._competence_forcee = ""
    for cle, valeur in attrs.items():
        setattr(handler, cle, valeur)
    return handler


def test_le_handler_refuse_et_garde_le_refus_dans_l_historique():
    handler = _handler()
    arrete = asyncio.run(handler._porte_des_matieres("explique-moi les nombres complexes"))
    assert arrete is True
    assert handler.websocket.envoyes[-1]["type"] == "ai_response"
    assert "Mathématiques" in handler.websocket.envoyes[-1]["text"]
    assert [m["role"] for m in handler.conversation_history] == ["user", "assistant"]


def test_le_bouton_suite_et_le_clic_d_une_competence_ne_sont_jamais_filtres():
    for attrs in ({"_bouton_suite": True}, {"_competence_forcee": "deck:comp"}):
        handler = _handler(**attrs)
        assert asyncio.run(handler._porte_des_matieres("les nombres complexes")) is False
        assert handler.websocket.envoyes == []


def test_hors_mode_libre_ou_dans_l_examen_la_porte_ne_s_applique_pas():
    assert asyncio.run(_handler(_mode=ModeSession("cours"))._porte_des_matieres("les nombres complexes")) is False
    assert asyncio.run(_handler()._porte_des_matieres("les nombres complexes", exam_context=True)) is False
