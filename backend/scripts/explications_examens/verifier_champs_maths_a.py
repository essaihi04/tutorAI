"""Contrôle des champs « animation » et « elements_reponse » des explications de maths 2016 à 2020 (06/12/2026).

Porte SEULEMENT sur ``data/explications_examens/maths/mathematiques_2016_*.json`` à ``mathematiques_2020_*.json``
(2021 à 2026 sont contrôlés par une autre session). Pour chaque question :
  - la clé désigne bien une question de l'examen (index global de la banque d'examens, énoncé qui colle) ;
  - ``animation`` est présent : ``{"banque_id", "moment", "a_creer"}`` ;
      * ``banque_id`` est l'identifiant d'un élément de la banque (``app.services.banque.banque_fixe``) qui s'anime
        (approche « animation pas à pas » ou « simulation à manipuler »), et alors ``a_creer`` est null ;
      * sinon ``banque_id`` est null et ``a_creer`` décrit l'animation à créer (texte d'au moins 60 caractères) ;
      * ``moment`` dit ce que l'animation montre pour CETTE question (texte non vide) ;
  - ``elements_reponse`` est une liste non vide de textes non vides, sans doublon ;
  - deux questions n'ont jamais la même explication (idée, méthode, tableau ou moment identiques) ;
  - les champs de l'explication sont tous là, le tableau a de 1 à 6 lignes, l'idée est en darija.

Usage : ``python scripts/explications_examens/verifier_champs_maths_a.py`` depuis ``backend/``. Option ``--bilan`` :
affiche le nombre de questions servies par une animation existante et les animations à créer. Code de sortie 1 s'il y
a une erreur.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
DATA = BACKEND / "data"
SORTIE = DATA / "explications_examens" / "maths"
EXAMS = DATA / "exams" / "mathematiques"
ANNEES = range(2016, 2021)

CHAMPS = {"enonce_debut", "competence", "notions", "idee", "methode", "tableau", "figure_banque", "piege",
          "animation", "elements_reponse"}
CHAMPS_ANIMATION = {"banque_id", "moment", "a_creer"}
#: Les approches qui s'animent : on n'accepte pas un croquis fixe comme « animation ».
METHODES_ANIMEES = {"animation", "manipulable"}
ARABE = re.compile(r"[؀-ۿ]")


def fichiers() -> list[Path]:
    return sorted(f for f in SORTIE.glob("mathematiques_*.json")
                  if f.stem.split("_")[1].isdigit() and int(f.stem.split("_")[1]) in ANNEES)


def questions_examen(exam_id: str) -> dict[str, str]:
    """{clé « exercice|partie|index global » : énoncé} d'après ``exam.json`` (numérotation de la banque d'examens)."""
    _, annee, session = exam_id.split("_")
    exam = json.loads((EXAMS / f"{annee}-{session}" / "exam.json").read_text(encoding="utf-8"))
    cles, i = {}, 0
    for partie in exam["parts"]:
        for ex in partie["exercises"]:
            for q in ex["questions"]:
                cles[f"{ex['name']}|{partie['name']}|{i}"] = q["content"]
                i += 1
    return cles


def banque_animee() -> dict[str, dict]:
    sys.path.insert(0, str(BACKEND))
    from app.services import banque  # noqa: WPS433

    return {it["id"]: it for it in banque.banque_fixe()}


def _texte(v, mini: int = 1) -> bool:
    return isinstance(v, str) and len(v.strip()) >= mini


def verifier() -> tuple[list[str], dict]:
    erreurs: list[str] = []
    items = banque_animee()
    vus: dict[str, dict[str, str]] = {c: {} for c in ("idee", "methode", "tableau", "moment")}
    bilan = {"questions": 0, "existantes": Counter(), "a_creer": []}
    liste = fichiers()
    if len(liste) != 10:
        erreurs.append(f"{len(liste)} fichiers 2016-2020 trouvés au lieu de 10")
    for chemin in liste:
        exam_id = chemin.stem
        try:
            doc = json.loads(chemin.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            erreurs.append(f"{exam_id} : JSON invalide ({exc})")
            continue
        attendues = questions_examen(exam_id)
        for cle, q in (doc.get("questions") or {}).items():
            ou = f"{exam_id} « {cle} »"
            bilan["questions"] += 1
            if cle not in attendues:
                erreurs.append(f"{ou} : clé absente de l'examen")
            elif isinstance(q, dict) and q.get("enonce_debut", "")[:40] != attendues[cle][:40]:
                erreurs.append(f"{ou} : enonce_debut ne colle pas à l'énoncé de la clé")
            if not isinstance(q, dict):
                erreurs.append(f"{ou} : entrée qui n'est pas un objet")
                continue
            if set(q) != CHAMPS:
                manque, trop = CHAMPS - set(q), set(q) - CHAMPS
                erreurs.append(f"{ou} : champs manquants {sorted(manque)} / en trop {sorted(trop)}")
                if manque & {"animation", "elements_reponse"}:
                    continue

            # --- animation
            anim = q["animation"]
            if not isinstance(anim, dict) or set(anim) != CHAMPS_ANIMATION:
                erreurs.append(f"{ou} : animation doit avoir exactement {sorted(CHAMPS_ANIMATION)}")
            else:
                bid, a_creer = anim["banque_id"], anim["a_creer"]
                if not _texte(anim["moment"], 20):
                    erreurs.append(f"{ou} : animation.moment vide ou trop court")
                if bid is not None:
                    it = items.get(bid) if isinstance(bid, str) else None
                    if it is None:
                        erreurs.append(f"{ou} : banque_id inconnu dans la banque {bid!r}")
                    elif it.get("methode") not in METHODES_ANIMEES:
                        erreurs.append(f"{ou} : banque_id {bid!r} ne s'anime pas (approche {it.get('methode')!r})")
                    elif it.get("matiere") != "maths":
                        erreurs.append(f"{ou} : banque_id {bid!r} n'est pas une figure de maths")
                    if a_creer is not None:
                        erreurs.append(f"{ou} : a_creer doit être null quand banque_id est donné")
                    bilan["existantes"][bid] += 1
                else:
                    if not _texte(a_creer, 60):
                        erreurs.append(f"{ou} : ni banque_id ni a_creer (au moins 60 caractères)")
                    else:
                        bilan["a_creer"].append((exam_id, cle, a_creer))

            # --- éléments de réponse
            el = q["elements_reponse"]
            if not isinstance(el, list) or not el:
                erreurs.append(f"{ou} : elements_reponse vide")
            elif not all(_texte(e) for e in el):
                erreurs.append(f"{ou} : elements_reponse contient un élément vide ou non textuel")
            elif len(set(e.strip() for e in el)) != len(el):
                erreurs.append(f"{ou} : elements_reponse contient un doublon")

            # --- l'explication elle-même
            if not _texte(q.get("idee")) or not ARABE.search(q["idee"]):
                erreurs.append(f"{ou} : idee vide ou pas en darija")
            for champ in ("methode", "tableau"):
                v = q.get(champ)
                if not isinstance(v, list) or not v or not all(_texte(s) for s in v):
                    erreurs.append(f"{ou} : {champ} doit être une liste non vide de textes")
            if isinstance(q.get("tableau"), list) and len(q["tableau"]) > 6:
                erreurs.append(f"{ou} : tableau de plus de 6 lignes")

            # --- deux questions, deux explications
            valeurs = {"idee": q.get("idee"), "methode": q.get("methode"), "tableau": q.get("tableau"),
                       "moment": anim.get("moment") if isinstance(anim, dict) else None}
            for champ, v in valeurs.items():
                if v is None:
                    continue
                empreinte = re.sub(r"\s+", " ", json.dumps(v, ensure_ascii=False)).strip().lower()
                if empreinte in vus[champ]:
                    erreurs.append(f"{ou} : même {champ} que {vus[champ][empreinte]}")
                else:
                    vus[champ][empreinte] = ou
    return erreurs, bilan


def main() -> int:
    erreurs, bilan = verifier()
    n_exist = sum(bilan["existantes"].values())
    print(f"{bilan['questions']} questions contrôlées : {n_exist} avec une animation existante "
          f"({len(bilan['existantes'])} animations différentes), {len(bilan['a_creer'])} avec une animation à créer.")
    if "--bilan" in sys.argv:
        print("\nAnimations existantes utilisées :")
        for bid, n in bilan["existantes"].most_common():
            print(f"  {n:3}  {bid}")
        print("\nAnimations à créer :")
        for exam_id, cle, a in bilan["a_creer"]:
            print(f"  - {exam_id} « {cle} » : {a}")
    if erreurs:
        print(f"\n{len(erreurs)} erreur(s) :")
        for e in erreurs[:200]:
            print(" -", e)
        if len(erreurs) > 200:
            print(f" … et {len(erreurs) - 200} autres")
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
