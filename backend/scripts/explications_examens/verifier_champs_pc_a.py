"""Contrôle des champs « animation » et « elements_reponse » des explications PC 2016 à 2020.

Périmètre : ``data/explications_examens/pc/physique_2016_*.json`` à ``physique_2020_*.json`` (les années 2021 à
2026 sont contrôlées ailleurs).

Chaque question doit porter :

    "animation": {"banque_id": <id de la banque> | null,
                  "moment": "ce que la scène montre pour CETTE question",
                  "a_creer": "la scène réaliste à créer" | null},
    "elements_reponse": ["éléments attendus par la correction officielle", ...]

Vérifie :
  - les deux champs sont présents et bien formés ;
  - ``banque_id`` (s'il n'est pas null) existe dans la banque (``app.services.banque.banque_fixe``, hors écartés) ;
  - exactement un des deux, ``banque_id`` ou ``a_creer``, est renseigné ; ``moment`` n'est jamais vide ;
  - ``elements_reponse`` est une liste non vide de textes, en notation (pas d'écriture arabe) ;
  - deux questions n'ont jamais le même ``moment`` ni les mêmes ``elements_reponse`` ;
  - ``elements_reponse`` ne recopie pas le résultat encadré de la correction (``\\boxed{...}``) ;
  - les clés du fichier correspondent à des questions de l'examen (``data/exams/physique/<annee-session>``),
    retrouvées par le début de l'énoncé.

    python -X utf8 scripts/explications_examens/verifier_champs_pc_a.py [--resume]

``--resume`` affiche en plus le nombre de questions servies par une scène existante et la liste des scènes à créer.
Code de sortie 0 si tout passe, 1 sinon.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
DATA = BACKEND / "data"
DOSSIER = DATA / "explications_examens" / "pc"
ANNEES = range(2016, 2021)
ARABE = re.compile(r"[؀-ۿ]")
BOXED = re.compile(r"\\boxed\{((?:[^{}]|\{[^{}]*\})*)\}")


def fichiers() -> list[Path]:
    return [p for a in ANNEES for p in sorted(DOSSIER.glob(f"physique_{a}_*.json"))]


def ids_banque() -> set[str]:
    sys.path.insert(0, str(BACKEND))
    from app.services import banque  # noqa: WPS433

    return {it["id"] for it in banque.banque_fixe()} - set(banque.ecartes())


def questions_examen(exam_id: str) -> list[dict]:
    """Toutes les questions de l'examen, dans l'ordre, avec le nom de leur exercice."""
    _, annee, session = exam_id.split("_")
    exam = json.loads((DATA / "exams" / "physique" / f"{annee}-{session}" / "exam.json").read_text(encoding="utf-8"))
    out = []
    for part in exam["parts"]:
        for ex in part["exercises"]:
            for q in ex["questions"]:
                out.append({**q, "_exercice": ex["name"], "_partie": part["name"]})
    return out


def retrouver(cle: str, enonce_debut: str, qs: list[dict]) -> dict | None:
    exercice, partie, index = cle.rsplit("|", 2)
    debut = (enonce_debut or "").strip()
    # l'index (global dans l'examen) d'abord : plusieurs QCM commencent par la même consigne
    if index.isdigit() and int(index) < len(qs):
        q = qs[int(index)]
        if q["_exercice"] == exercice and (q.get("content") or "").startswith(debut):
            return q
    candidats = [q for q in qs if q["_exercice"] == exercice and q["_partie"] == partie]
    for q in candidats:
        if debut and (q.get("content") or "").startswith(debut):
            return q
    if index.isdigit() and int(index) < len(qs) and qs[int(index)]["_exercice"] == exercice:
        return qs[int(index)]
    return None


def norm(t: str) -> str:
    return re.sub(r"[\s{}\\]+", "", t).lower()


def resultats_encadres(correction: str) -> list[str]:
    """Les résultats encadrés qui contiennent une valeur numérique (« = 6 mL » …), normalisés."""
    out = []
    for b in BOXED.findall(correction or ""):
        if "=" in b and re.search(r"=\s*-?\d", b):
            valeur = b.split("=")[-1]
            if re.search(r"\d", valeur) and len(norm(valeur)) >= 2:
                out.append(norm(valeur))
    return out


def main() -> int:
    resume = "--resume" in sys.argv
    banque_ids = ids_banque()
    err: list[str] = []
    vus_moment: dict[str, str] = {}
    vus_elements: dict[str, str] = {}
    n_q = n_existant = 0
    a_creer: list[tuple[str, str]] = []
    scenes: dict[str, int] = {}
    for f in fichiers():
        doc = json.loads(f.read_text(encoding="utf-8"))
        exam_id = doc.get("exam_id") or f.stem
        qs_exam = questions_examen(exam_id)
        for cle, e in doc["questions"].items():
            n_q += 1
            ref = f"{exam_id} | {cle}"
            q = retrouver(cle, e.get("enonce_debut", ""), qs_exam)
            if q is None:
                err.append(f"{ref} : question introuvable dans l'examen")
            anim = e.get("animation")
            if not isinstance(anim, dict) or set(anim) != {"banque_id", "moment", "a_creer"}:
                err.append(f"{ref} : animation absente ou mal formée (banque_id, moment, a_creer)")
            else:
                bid, moment, creer = anim["banque_id"], anim["moment"], anim["a_creer"]
                if bid is not None and (not isinstance(bid, str) or bid not in banque_ids):
                    err.append(f"{ref} : banque_id inconnu dans la banque {bid!r}")
                if not isinstance(moment, str) or len(moment.strip()) < 15:
                    err.append(f"{ref} : moment vide ou trop court")
                elif norm(moment) in vus_moment:
                    err.append(f"{ref} : même moment que {vus_moment[norm(moment)]}")
                else:
                    vus_moment[norm(moment)] = ref
                if creer is not None and (not isinstance(creer, str) or len(creer.strip()) < 40):
                    err.append(f"{ref} : a_creer doit être une description précise ou null")
                if (bid is None) == (creer is None):
                    err.append(f"{ref} : renseigner soit banque_id, soit a_creer (un seul des deux)")
                if bid is not None:
                    n_existant += 1
                    scenes[bid] = scenes.get(bid, 0) + 1
                elif isinstance(creer, str):
                    a_creer.append((ref, creer))
            el = e.get("elements_reponse")
            if not isinstance(el, list) or not el or not all(isinstance(x, str) and x.strip() for x in el):
                err.append(f"{ref} : elements_reponse doit être une liste non vide de textes")
                continue
            for x in el:
                if ARABE.search(x):
                    err.append(f"{ref} : elements_reponse en notation, sans écriture arabe : {x!r}")
            k = norm(" / ".join(el))
            if k in vus_elements:
                err.append(f"{ref} : mêmes elements_reponse que {vus_elements[k]}")
            else:
                vus_elements[k] = ref
            if q is not None:
                corr = (q.get("correction") or {}).get("content", "")
                joint = norm(" ".join(el))
                for r in resultats_encadres(corr):
                    if "=" + r in joint:
                        err.append(f"{ref} : elements_reponse donne le résultat final (= {r})")

    print(f"{len(fichiers())} fichiers, {n_q} questions, {n_existant} avec une scène existante, "
          f"{len(a_creer)} scènes à créer")
    if resume:
        print("\nScènes existantes utilisées :")
        for bid, n in sorted(scenes.items(), key=lambda x: -x[1]):
            print(f"  {n:3d}  {bid}")
        print("\nScènes à créer :")
        for ref, creer in a_creer:
            print(f"  - {ref} : {creer}")
    for m in err:
        print("ERREUR", m)
    print("OK" if not err else f"{len(err)} erreur(s)")
    return 0 if not err else 1


if __name__ == "__main__":
    sys.exit(main())
