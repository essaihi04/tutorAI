"""05/12/2026 : en mode libre, aucun croquis du tuteur n'arrive à l'écran ; seule la banque dessine."""
import asyncio

from app.services import croquis_libre as cl
from app.services.schema_catalog import SCHEMA_IDS


def test_live_sans_etape_draw():
    # la capture de l'utilisateur : « Nature de l'onde sonore », cercle Source + zigzag dessinés par le tuteur
    m = {"type": "whiteboard_live", "title": "Nature de l'onde sonore", "steps": [
        {"action": "write", "line": {"type": "title", "content": "Nature de l'onde sonore"}},
        {"action": "draw", "elements": [{"type": "circle", "x": 10, "y": 10, "r": 5}, {"type": "path"}]},
        {"action": "figure", "scientific": {"engine": "roughsvg", "elements": []}},
        {"action": "bloc", "line": {"type": "graph", "content": ""}},
        {"action": "bloc", "line": {"type": "table", "content": ""}},
    ]}
    sortie, retire = cl.filtrer(m)
    assert retire == 3
    assert [e["action"] for e in sortie["steps"]] == ["write", "bloc"]


def test_figures_de_la_banque_gardees():
    sid = next(iter(SCHEMA_IDS))
    m = {"type": "whiteboard_live", "title": "t", "steps": [
        {"action": "figure", "schema_id": sid},
        {"action": "figure", "scientific": {"engine": "preset", "presetId": "svt_ch1_cycle_atp"}},
        {"action": "figure", "scientific": {"engine": "three", "model": "x"}},
    ]}
    assert cl.filtrer(m) == (m, 0)
    assert cl.filtrer({"type": "whiteboard_schema", "schema_id": sid})[1] == 0
    assert cl.filtrer({"type": "whiteboard_schema", "schema_id": "invente_par_le_tuteur"}) == (None, 1)


def test_tableau_statique_et_draw():
    m = {"type": "whiteboard_board", "title": "t", "lines": [
        {"type": "title", "content": "Onde"}, {"type": "scientific", "scientific": {"engine": "jsxgraph"}},
        {"type": "illustration", "content": ""}]}
    sortie, retire = cl.filtrer(m)
    assert retire == 2 and sortie["lines"] == [{"type": "title", "content": "Onde"}]
    w = {"type": "whiteboard", "payload": {"title": "t", "lines": [{"type": "diagram", "nodes": []}]}}
    assert cl.filtrer(w) == (None, 1)
    assert cl.filtrer({"type": "whiteboard_draw", "steps": []}) == (None, 1)
    assert cl.filtrer({"type": "ai_response_chunk", "content": "x"})[1] == 0


def test_porte_seulement_en_mode_libre():
    class Faux:
        def __init__(self):
            self.envois = []

        async def send_json(self, m):
            self.envois.append(m)

    mode = {"v": "libre"}
    ws = Faux()
    porte = cl.PorteLibre(ws, lambda: mode["v"] == "libre")
    asyncio.run(porte.send_json({"type": "whiteboard_draw", "steps": []}))
    assert ws.envois == []
    mode["v"] = "coaching"
    asyncio.run(porte.send_json({"type": "whiteboard_draw", "steps": []}))
    assert len(ws.envois) == 1
    assert porte.envois is ws.envois  # le reste passe au vrai websocket
