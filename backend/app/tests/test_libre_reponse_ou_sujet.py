"""06/12/2026 (prod) : « les ondes mécaniques » juste après une question du tuteur sur le muscle restait sur le muscle
(un seul mot commun, « mécanique ») et la scène des fibres glycérinées s'ouvrait pendant que le tuteur parlait des ondes."""
from app.services import fiche_libre
from app.websockets.session_handler import SessionHandler


def _muscle():
    comp = fiche_libre.trouver("contraction du muscle strié squelettique ATP calcium", "", "")
    assert comp and comp["deck_id"].startswith("svt_ch2"), comp
    return comp


def test_une_autre_notion_quitte_le_cours_de_la_question():
    ondes = fiche_libre.trouver("les ondes mécaniques", "", "")
    assert ondes and ondes["deck_id"].startswith("phys_ch1"), ondes
    assert not SessionHandler._reste_sur_la_question("les ondes mécaniques", ondes, _muscle())


def test_une_reponse_a_la_question_reste_sur_son_cours():
    atp = fiche_libre.trouver("l'ATP", "", "")
    muscle = _muscle()
    if atp and atp["deck_id"] != muscle["deck_id"]:
        assert SessionHandler._reste_sur_la_question("l'ATP", atp, muscle)


class _Faux:
    _figure_la_plus_proche = SessionHandler._figure_la_plus_proche

    def __init__(self, items):
        self._items = items

    def _items_de_la_banque(self):
        return self._items


def test_le_repli_ouvre_la_figure_dont_parle_le_tuteur():
    from app.services import banque
    items = {
        "scene:muscle": {"_mots": banque.mots("fibres glycérinées muscle calcium ATP contraction")},
        "resource:x": {"_mots": banque.mots("onde mécanique corde")},
        "schema:phys_ondes_mecaniques": {"_mots": banque.mots("onde mécanique progressive corde ressort")},
    }
    h = _Faux(items)
    texte = "شوف هاد l'onde mécanique progressive على la corde | les ondes mécaniques"
    assert h._figure_la_plus_proche(list(items), texte) == "schema:phys_ondes_mecaniques"
    # rien en commun : l'ordre proposé est gardé, une ressource passe après les figures
    assert h._figure_la_plus_proche(["resource:x", "scene:muscle"], "bonjour") == "scene:muscle"
    assert h._figure_la_plus_proche([], "x") is None
