"""Tuteur du labo virtuel 3D : la réponse du LLM ne garde que les actions que la page peut faire."""
from app.api.v1.endpoints.labo import Objet, QuestionLabo, prompt_labo, reponse_depuis


def _body():
    return QuestionLabo(manip="solution-naoh", titre="NaOH", etapes=["Balance", "Pesée"],
                        objets=[Objet(nom="balance", libelle="Balance", actions=["Tarer"])])


def test_reponse_filtre_les_actions():
    texte = 'blabla {"parole": "دابا كنشوفو la tare", "ecrit": "On tare.", "actions": [{"type": "etape", "n": 2}, {"type": "etape", "n": 9}, {"type": "objet", "nom": "balance", "action": 0}, {"type": "objet", "nom": "fusée"}, {"type": "pirater"}, {"type": "evaluation"}]}'
    r = reponse_depuis(texte, _body())
    assert r["actions"] == [{"type": "etape", "n": 2}, {"type": "objet", "nom": "balance", "action": 0}, {"type": "evaluation"}]
    assert r["ecrit"] == "On tare."


def test_reponse_illisible():
    assert reponse_depuis("pas de json", _body()) is None
    assert reponse_depuis('{"actions": []}', _body()) is None


def test_prompt_contient_le_contexte():
    p = prompt_labo(_body(), "C'est quoi la tare ?")
    assert "1. Balance" in p and "balance (Balance) : 0: Tarer" in p and "C'est quoi la tare ?" in p
