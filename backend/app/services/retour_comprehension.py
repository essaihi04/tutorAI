"""Raccourcis « J'ai compris » / « Pas compris » du mode libre (06/12/2026, demande de l'utilisateur).

« Ajouter des raccourcis dans le mode libre pour savoir si l'élève a compris ou pas, pour brancher avec la méthode qui
marche bien. » Le bouton envoie une phrase fixe (le texte reste lisible dans la discussion) ; le serveur la reconnaît :

- le retour entre dans le suivi des acquis avec la MÉTHODE de la dernière figure montrée (croquis, animation, scène,
  manipulable…) et la compétence du tour : « compris » compte comme une réussite de cette méthode, « pas compris » comme
  un échec sur cette compétence. `suivi_acquis.methode_a_essayer` en tient compte dès le tour suivant (et les séances
  d'après) : la méthode qui a marché remonte, celle qui a échoué ici n'est plus proposée en premier ;
- le tour reste sur la MÊME compétence (la phrase du bouton ne parle d'aucune notion) ;
- une consigne dit au tuteur quoi faire : réexpliquer autrement, avec l'autre approche et une autre figure de la banque,
  ou vérifier d'une question courte puis avancer.
"""
from __future__ import annotations

import re
import time
from typing import Optional

COMPRIS = "✅ J'ai compris"
PAS_COMPRIS = "❓ Je n'ai pas compris"

_RE_PAS = re.compile(r"^\s*❓?\s*(?:je\s+n'?ai\s+pas\s+compris|pas\s+compris)\s*[.!]*\s*$", re.IGNORECASE)
_RE_OUI = re.compile(r"^\s*✅?\s*(?:j'?ai\s+compris|compris)\s*[.!]*\s*$", re.IGNORECASE)

NOMS = {"croquis": "le croquis", "schema": "le schéma", "animation": "l'animation", "scene": "la scène animée",
        "manipulable": "la simulation à manipuler", "modele3d": "le modèle 3D", "image": "l'image"}


def lire(texte: str) -> Optional[str]:
    """« pas_compris », « compris » ou None (une phrase ordinaire de l'élève)."""
    t = (texte or "").replace("’", "'").strip()
    if _RE_PAS.match(t):
        return "pas_compris"
    if _RE_OUI.match(t):
        return "compris"
    return None


def evenement(comp: dict, methode: str, compris: bool) -> dict:
    """Le retour, au format du suivi des acquis (même forme qu'une réponse jugée du mode libre)."""
    from app.services import fiche_libre
    return {**fiche_libre.evenement_libre(comp, methode, "Raccourci « " + (COMPRIS if compris else PAS_COMPRIS) + " »",
                                          "", compris, 1, f"retour-{time.time_ns()}"),
            "source": "raccourci"}


def consigne(retour: str, methode_montree: str = "", methode: Optional[dict] = None) -> str:
    """Ce que le tuteur fait de ce retour, ajouté à la préparation du tour."""
    vue = NOMS.get(methode_montree or "", "")
    if retour == "compris":
        return ("\n\nRETOUR DE L'ÉLÈVE (bouton) : il dit avoir COMPRIS" + (f" avec {vue}" if vue else "") + ". "
                "Ne réexplique pas. Une phrase courte pour l'encourager, puis UNE question courte qui vérifie "
                "vraiment (pas « tu as compris ? »), ou, s'il l'a déjà réussie, la notion suivante du cours.")
    autre = (methode or {}).get("d_abord") or (methode or {}).get("sinon") or ""
    if autre and autre == methode_montree:
        autre = (methode or {}).get("sinon") or ""
    return ("\n\nRETOUR DE L'ÉLÈVE (bouton) : il n'a PAS COMPRIS" + (f" l'explication avec {vue}" if vue else "")
            + ". Réexplique la MÊME notion AUTREMENT : une autre entrée, plus simple, un exemple concret de la vie, "
            + (f"avec {NOMS.get(autre, autre)} (choisis-la dans la banque ci-dessous)" if autre
               else "avec une AUTRE figure de la banque ci-dessous")
            + (", pas de nouveau " + vue if vue else "") + ". Ne répète pas tes phrases d'avant ; "
            "une idée à la fois, puis une question très simple pour voir si ça passe.")
