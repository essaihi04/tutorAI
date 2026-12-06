"""Contrôle des champs « animation » et « elements_reponse » des explications de maths 2021 à 2026.

Fichiers contrôlés : ``data/explications_examens/maths/mathematiques_2021_*.json`` à ``mathematiques_2026_*.json``
(2016 à 2020 sont vérifiés ailleurs). Pour CHAQUE question :
  - ``animation`` est présent et vaut ``{"banque_id", "moment", "a_creer"}`` ;
  - ``banque_id`` est null ou l'identifiant d'un élément de la banque (``app.services.banque.banque_fixe``) ;
  - ``moment`` est un texte non vide ;
  - ``a_creer`` est un texte non vide quand ``banque_id`` est null, sinon null ;
  - ``elements_reponse`` est une liste non vide de textes non vides ;
  - deux questions n'ont jamais les mêmes ``elements_reponse`` ni le même ``moment``.

Usage : ``python scripts/explications_examens/verifier_champs_maths_b.py`` depuis ``backend/``.
Option ``--resume`` : affiche le nombre de questions avec une animation existante et les animations à créer.
Code de sortie 1 s'il y a une erreur.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
SORTIE = BACKEND / "data" / "explications_examens" / "maths"
ANNEES = range(2021, 2027)
CLES_ANIMATION = {"banque_id", "moment", "a_creer"}


def fichiers() -> list[Path]:
    return sorted(f for a in ANNEES for f in SORTIE.glob(f"mathematiques_{a}_*.json"))


def ids_banque() -> set[str]:
    sys.path.insert(0, str(BACKEND))
    from app.services import banque  # noqa: WPS433
    return {it["id"] for it in banque.banque_fixe()}


def _texte(v) -> bool:
    return isinstance(v, str) and bool(v.strip())


def _empreinte(v) -> str:
    return re.sub(r"\s+", " ", json.dumps(v, ensure_ascii=False)).strip().lower()


def verifier() -> tuple[list[str], dict]:
    erreurs: list[str] = []
    banque_ids = ids_banque()
    vus = {"elements_reponse": {}, "moment": {}}
    resume = {"total": 0, "existantes": 0, "a_creer": []}
    chemins = fichiers()
    if not chemins:
        erreurs.append("aucun fichier mathematiques_2021…2026 trouvé")
    for chemin in chemins:
        try:
            doc = json.loads(chemin.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            erreurs.append(f"{chemin.name} : JSON invalide ({exc})")
            continue
        for cle, q in (doc.get("questions") or {}).items():
            resume["total"] += 1
            ou = f"{chemin.stem} « {cle} »"
            anim = q.get("animation")
            if not isinstance(anim, dict) or set(anim) != CLES_ANIMATION:
                erreurs.append(f"{ou} : animation absente ou mal formée")
            else:
                bid = anim["banque_id"]
                if bid is not None and (not isinstance(bid, str) or bid not in banque_ids):
                    erreurs.append(f"{ou} : banque_id inconnu {bid!r}")
                if not _texte(anim["moment"]):
                    erreurs.append(f"{ou} : animation.moment vide")
                if bid is None and not _texte(anim["a_creer"]):
                    erreurs.append(f"{ou} : banque_id null sans a_creer")
                if bid is not None and anim["a_creer"] is not None:
                    erreurs.append(f"{ou} : a_creer doit être null quand banque_id existe")
                if bid is not None:
                    resume["existantes"] += 1
                elif _texte(anim["a_creer"]):
                    resume["a_creer"].append((chemin.stem, cle, anim["a_creer"]))
                if _texte(anim["moment"]):
                    e = _empreinte(anim["moment"])
                    if e in vus["moment"]:
                        erreurs.append(f"{ou} : même animation.moment que {vus['moment'][e]}")
                    vus["moment"].setdefault(e, ou)
            er = q.get("elements_reponse")
            if not isinstance(er, list) or not er or not all(_texte(s) for s in er):
                erreurs.append(f"{ou} : elements_reponse absent, vide ou mal formé")
            else:
                e = _empreinte(er)
                if e in vus["elements_reponse"]:
                    erreurs.append(f"{ou} : mêmes elements_reponse que {vus['elements_reponse'][e]}")
                vus["elements_reponse"].setdefault(e, ou)
    print(f"{len(chemins)} fichiers, {resume['total']} questions, {resume['existantes']} avec une animation "
          f"existante, {len(resume['a_creer'])} à créer, {len(erreurs)} erreur(s).")
    return erreurs, resume


if __name__ == "__main__":
    errs, res = verifier()
    for e in errs[:200]:
        print(" -", e)
    if len(errs) > 200:
        print(f" … et {len(errs) - 200} autres")
    if "--resume" in sys.argv:
        for exam, cle, desc in res["a_creer"]:
            print(f"{exam} | {cle} | {desc}")
    sys.exit(1 if errs else 0)
