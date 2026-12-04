import json

from app.websockets.session_handler import _json_cleanup_variants, _reparer_fermetures


def _premier_valide(s):
    for v in _json_cleanup_variants(s):
        try:
            return json.loads(v)
        except json.JSONDecodeError:
            continue
    return None


def test_accolade_oubliee_au_milieu():
    # cas vu en prod le 04/12 (DeepSeek) : l'objet de l'action n'est pas fermé avant « ] »
    brut = ('{"actions":[{"type":"whiteboard","action":"show_board","payload":{"title":"Programme",'
            '"lines":[{"type":"text","content":"c\'est là que se gagnent les points."}]}]}')
    d = _premier_valide(brut)
    assert d["actions"][0]["payload"]["lines"][0]["content"].endswith("points.")


def test_tronque_a_la_fin():
    assert json.loads(_reparer_fermetures('{"a":[{"b":"x')) == {"a": [{"b": "x"}]}


def test_crochets_dans_les_chaines_ignores():
    s = '{"t":"f(x) = [0 ; 1] et {a}","l":[1,2]}'
    assert _reparer_fermetures(s) == s


def test_fermeture_en_trop_ignoree():
    assert json.loads(_reparer_fermetures('{"a":[1]]}')) == {"a": [1]}
