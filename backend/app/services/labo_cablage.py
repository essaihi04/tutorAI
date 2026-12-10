"""Le câblage du labo virtuel : quelle manip travaille quelle compétence de quel cours (10 décembre 2026).

Demande de l'utilisateur : « câbler tous les éléments : cours, exercices, mode libre, labo ; intégrer comme lien quand on
arrive à une notion qui se traite par une manip dans le labo ; la révision aussi ». Avant, le labo était une île : son
catalogue (`frontend/public/labo/manips.json`) ne dit que le titre et la matière de chaque manip.

La source est `data/labo_cablage.json` (une ligne par manip et par cours). Elle sert :
  - au lecteur de cours (complet et révision) : la manip est proposée sur UNE seule diapositive (`diapo`), celle où
    l'explication se termine ; le tuteur l'annonce quand la voix de la diapositive est finie ;
  - au profil de l'élève : une notion à reprendre porte sa manip (accueil, mode libre, révision d'un contrôle) ;
  - à la page du labo : chaque manip dit à quel cours elle sert.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Optional

FICHIER = Path(__file__).resolve().parents[2] / "data" / "labo_cablage.json"
_garde: tuple[float, list[dict]] = (0.0, [])


def identifiant(lien: dict) -> str:
    """L'identifiant d'un lien (aussi celui de sa piste de voix) : « physique-rc__phys_ch6_dipole_RC »."""
    return f"{str(lien.get('manip') or '').removesuffix('.html')}__{lien.get('cours') or ''}"


def liens() -> list[dict]:
    global _garde
    try:
        mtime = FICHIER.stat().st_mtime
    except OSError:
        return []
    if _garde[0] != mtime:
        try:
            brut = json.loads(FICHIER.read_text(encoding="utf-8")).get("liens") or []
        except (OSError, ValueError):
            brut = []
        _garde = (mtime, [x for x in brut if isinstance(x, dict) and x.get("manip") and x.get("cours")])
    return _garde[1]


def public(lien: dict) -> dict:
    """Ce que le site reçoit : la manip, son cours, ses compétences, la phrase écrite et la voix si elle est posée."""
    inv = lien.get("invitation") or {}
    try:
        from app.services import stats_cours
        cours_titre = (stats_cours.cours_alleges().get(lien["cours"]) or {}).get("title") or ""
    except Exception:  # noqa: BLE001 — sans les cours : le lien reste utilisable, sans titre
        cours_titre = ""
    return {"id": identifiant(lien), "manip": lien["manip"], "titre": lien.get("titre") or "", "cours": lien["cours"],
            "cours_titre": cours_titre,
            "competences": list(lien.get("competences") or []), "diapo": lien.get("diapo") or "", "ecrit": inv.get("ecrit") or "",
            "audio": inv.get("audio") or None}


def pour_competence(cours: str, competence: str) -> Optional[dict]:
    """La manip qui travaille cette compétence de ce cours, ou None."""
    for lien in liens():
        if lien["cours"] == cours and competence in (lien.get("competences") or []):
            return public(lien)
    return None
