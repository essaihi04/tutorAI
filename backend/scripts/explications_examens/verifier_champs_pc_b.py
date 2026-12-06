"""Contrôle des champs « animation » et « elements_reponse » des explications PC, examens 2021 à 2026.

Fichiers visés : ``data/explications_examens/pc/physique_2021_*.json`` à ``physique_2026_*.json`` (les années
2016 à 2020 sont contrôlées à part). Pour chaque question, vérifie :

- ``animation`` est un objet {banque_id, moment, a_creer} ;
  ``banque_id`` est null ou l'id d'un élément de la banque (``app.services.banque.banque_fixe``, hors écartés) ;
  ``moment`` est un texte non vide ; ``a_creer`` est null ou un texte non vide ; exactement un de ``banque_id`` et
  ``a_creer`` est rempli ; deux questions n'ont jamais le même ``moment`` ;
- ``elements_reponse`` est une liste non vide de textes non vides, différente de celle de toute autre question ;
- les nouveaux champs sont écrits en notation, sans écriture arabe.

À la fin, affiche le nombre de questions avec une scène existante et les scènes à créer regroupées par titre court
(le texte de ``a_creer`` avant le premier « : »).

    python -X utf8 scripts/explications_examens/verifier_champs_pc_b.py

Code de sortie 0 si tout passe, 1 sinon.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
DOSSIER = BACKEND / "data" / "explications_examens" / "pc"
ANNEES = range(2021, 2027)
ARABE = re.compile(r"[؀-ۿ]")


def fichiers() -> list[Path]:
    return sorted(f for a in ANNEES for f in DOSSIER.glob(f"physique_{a}_*.json"))


def ids_banque() -> set[str]:
    sys.path.insert(0, str(BACKEND))
    from app.services import banque  # noqa: WPS433

    return {it["id"] for it in banque.banque_fixe()} - set(banque.ecartes())


def texte(v) -> bool:
    return isinstance(v, str) and bool(v.strip())


def main() -> int:
    banque = ids_banque()
    err: list[str] = []
    moments: dict[str, str] = {}
    elements: dict[str, str] = {}
    n = n_banque = 0
    a_creer: Counter[str] = Counter()
    fs = fichiers()
    if not fs:
        err.append("aucun fichier physique_2021 à physique_2026")
    for f in fs:
        try:
            doc = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            err.append(f"{f.name} : JSON invalide ({exc})")
            continue
        qs = doc.get("questions")
        if not isinstance(qs, dict) or not qs:
            err.append(f"{f.name} : pas de questions")
            continue
        for cle, e in qs.items():
            n += 1
            ref = f"{f.stem} | {cle}"
            if not isinstance(e, dict):
                err.append(f"{ref} : entrée mal formée")
                continue
            anim = e.get("animation")
            if "animation" not in e:
                err.append(f"{ref} : champ animation absent")
            elif not isinstance(anim, dict) or set(anim) != {"banque_id", "moment", "a_creer"}:
                err.append(f"{ref} : animation doit être {{banque_id, moment, a_creer}}")
            else:
                bid, moment, cree = anim["banque_id"], anim["moment"], anim["a_creer"]
                if bid is not None and (not isinstance(bid, str) or bid not in banque):
                    err.append(f"{ref} : banque_id inconnu dans la banque {bid!r}")
                if not texte(moment):
                    err.append(f"{ref} : animation.moment vide")
                elif moment.strip().lower() in moments:
                    err.append(f"{ref} : même moment que {moments[moment.strip().lower()]}")
                else:
                    moments[moment.strip().lower()] = ref
                if cree is not None and not texte(cree):
                    err.append(f"{ref} : a_creer doit être un texte ou null")
                if (bid is None) == (cree is None):
                    err.append(f"{ref} : il faut soit un banque_id, soit un a_creer (exactement un des deux)")
                if bid is not None:
                    n_banque += 1
                if texte(cree):
                    a_creer[cree.split(":", 1)[0].strip()] += 1
                for champ, v in (("moment", moment), ("a_creer", cree)):
                    if isinstance(v, str) and ARABE.search(v):
                        err.append(f"{ref} : animation.{champ} contient de l'écriture arabe")
            el = e.get("elements_reponse")
            if "elements_reponse" not in e:
                err.append(f"{ref} : champ elements_reponse absent")
            elif not isinstance(el, list) or not el or not all(texte(x) for x in el):
                err.append(f"{ref} : elements_reponse doit être une liste non vide de textes")
            else:
                if any(ARABE.search(x) for x in el):
                    err.append(f"{ref} : elements_reponse contient de l'écriture arabe")
                k = " / ".join(x.strip().lower() for x in el)
                if k in elements:
                    err.append(f"{ref} : mêmes elements_reponse que {elements[k]}")
                else:
                    elements[k] = ref

    print(f"{len(fs)} fichiers, {n} questions, {n_banque} avec une scène existante, "
          f"{sum(a_creer.values())} avec une scène à créer ({len(a_creer)} scènes distinctes)")
    for titre, c in sorted(a_creer.items(), key=lambda x: (-x[1], x[0])):
        print(f"  à créer ({c}) : {titre}")
    for m in err:
        print("ERREUR", m)
    print("OK" if not err else f"{len(err)} erreur(s)")
    return 0 if not err else 1


if __name__ == "__main__":
    sys.exit(main())
