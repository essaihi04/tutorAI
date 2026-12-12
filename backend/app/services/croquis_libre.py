"""Mode libre : aucun croquis dessiné par le tuteur, seulement les figures de la banque (05/12/2026).

Constat de l'utilisateur (capture du 05/12, « Nature de l'onde sonore ») : le tuteur a tracé lui-même, dans son
script de tableau en direct, un cercle « Source » et un zigzag « son » — un croquis approximatif, hors banque.
Règle : en mode libre, tout ce qui se DESSINE à l'écran vient de la banque (services/banque.py) — schémas du
catalogue (schema_id), animations prêtes (moteur « preset »), modèles 3D (moteur « three »), scènes et médias.
Le tuteur garde le tableau pour ÉCRIRE : titres, phrases, formules, tableaux, QCM.

Un seul filtre, posé à la sortie vers l'écran : il couvre toutes les portes (<live>, <board>, <ui>, <draw>,
replis automatiques) sans avoir à les corriger une à une.
"""
from __future__ import annotations

from typing import Any, Optional

#: Moteurs de figures dont le contenu vient d'un catalogue validé (la normalisation refuse tout identifiant inconnu).
MOTEURS_BANQUE = frozenset({"preset", "catalog", "catalogue", "three", "threejs", "3d"})

#: Lignes ou blocs qui sont des dessins composés par le tuteur.
LIGNES_DESSIN = frozenset({"graph", "diagram", "illustration", "draw", "drawing", "sketch", "croquis", "svg"})

#: Étapes du tableau en direct qui dessinent.
ETAPES_DESSIN = frozenset({"draw", "dessiner", "sketch"})


def _schema_connu(schema_id: Any) -> bool:
    try:
        from app.services.schema_catalog import SCHEMA_IDS
    except Exception:  # noqa: BLE001
        return False
    return str(schema_id or "").strip() in SCHEMA_IDS


def figure_de_la_banque(scientific: Any) -> bool:
    """Une figure scientifique vient-elle d'un catalogue (et non d'un dessin composé par le tuteur) ?"""
    if not isinstance(scientific, dict):
        return False
    moteur = str(scientific.get("engine") or "").strip().lower()
    if moteur in MOTEURS_BANQUE:
        return True
    return bool(scientific.get("presetId")) and moteur in ("", "preset")


def _ligne_permise(ligne: Any) -> bool:
    if not isinstance(ligne, dict):
        return True
    t = str(ligne.get("type") or "").strip().lower()
    if t == "graph":
        # (12/12/2026, rejeu : la courbe de 1/x calculée par la séance était retirée ici.) Une courbe dont les points
        # sont calculés par le serveur (`dessin_du_tuteur.ligne_courbe`) n'est pas un dessin du modèle : elle passe.
        from app.services import dessin_du_tuteur
        return dessin_du_tuteur.calculee_ici(ligne)
    if t in LIGNES_DESSIN:
        return False
    if t == "scientific":
        return figure_de_la_banque(ligne.get("scientific"))
    if t == "schema":
        return _schema_connu(ligne.get("schema_id") or ligne.get("content"))
    return True


def _etape_permise(etape: Any) -> bool:
    if not isinstance(etape, dict):
        return True
    action = str(etape.get("action") or "").strip().lower()
    if action in ETAPES_DESSIN:
        return False
    if action == "figure":
        if etape.get("schema_id"):
            return _schema_connu(etape["schema_id"])
        return figure_de_la_banque(etape.get("scientific"))
    if action == "bloc":
        return _ligne_permise(etape.get("line"))
    if isinstance(etape.get("line"), dict):
        return _ligne_permise(etape["line"])
    return True


def filtrer(message: Any) -> tuple[Optional[dict], int]:
    """(message à envoyer ou None, nombre d'éléments retirés). Les messages sans dessin passent tels quels."""
    if not isinstance(message, dict):
        return message, 0
    t = message.get("type")
    if t == "whiteboard_draw":
        return None, 1
    if t == "whiteboard_schema":
        return (message, 0) if _schema_connu(message.get("schema_id")) else (None, 1)
    if t == "whiteboard_live":
        etapes = message.get("steps") or []
        gardees = [e for e in etapes if _etape_permise(e)]
        retire = len(etapes) - len(gardees)
        if not retire:
            return message, 0
        if not any(isinstance(e, dict) and str(e.get("action") or "").lower() not in ("pause", "erase", "narrate")
                   for e in gardees):
            return None, retire
        return {**message, "steps": gardees}, retire
    if t in ("whiteboard_board", "whiteboard"):
        porteur = message if t == "whiteboard_board" else message.get("payload")
        if not isinstance(porteur, dict) or not isinstance(porteur.get("lines"), list):
            return message, 0
        lignes = porteur["lines"]
        gardees = [ligne for ligne in lignes if _ligne_permise(ligne)]
        retire = len(lignes) - len(gardees)
        if not retire:
            return message, 0
        if not gardees:
            return None, retire
        if t == "whiteboard_board":
            return {**message, "lines": gardees}, retire
        return {**message, "payload": {**porteur, "lines": gardees}}, retire
    return message, 0


class PorteLibre:
    """Enveloppe du websocket : en mode libre, chaque envoi passe par ``filtrer``."""

    def __init__(self, websocket: Any, est_libre, journal=None):
        self._ws = websocket
        self._est_libre = est_libre
        self._journal = journal
        #: ce que la page a sous la main (07/12/2026, commandes d'écran) : un tableau, une figure à remontrer
        self.ecran = {"tableau": False, "figure": False}

    def _suivre(self, message: Any) -> None:
        t = message.get("type") if isinstance(message, dict) else None
        if t in ("whiteboard_live", "whiteboard_draw", "whiteboard_schema", "whiteboard_board"):
            self.ecran["tableau"] = True
        elif t == "clear_whiteboard":
            self.ecran["tableau"] = False
        elif t == "show_media":
            self.ecran["figure"] = True
        elif t == "hide_media" and message.get("oublier"):
            self.ecran["figure"] = False

    async def send_json(self, message: Any, *args, **kwargs):
        if self._est_libre():
            message, retire = filtrer(message)
            if retire and self._journal:
                self._journal(f"[Croquis libre] {retire} dessin(s) du tuteur retiré(s) — seule la banque dessine")
            if message is None:
                return None
        self._suivre(message)
        return await self._ws.send_json(message, *args, **kwargs)

    def __getattr__(self, nom):
        return getattr(self._ws, nom)
