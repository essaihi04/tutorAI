"""Contrôle des explications préparées des examens nationaux de mathématiques.

Vérifie, pour chaque exercice de maths câblé sur un cours du 1er semestre (``cours`` non null dans
``data/examens_cablage.json``) :
  - qu'un fichier ``data/explications_examens/maths/<exam_id>.json`` existe et a le bon format ;
  - que CHAQUE question de l'exercice a son entrée (clé ``<exercise_name>|<part_name>|<index>``, index 0-based
    dans la liste ``questions`` de ``exam.json``), et qu'il n'y a pas de clé en trop ;
  - que ``enonce_debut`` correspond aux 80 premiers caractères de l'énoncé ;
  - que la compétence existe (« deck_id/Kx ») et que la figure existe dans la banque (si la banque se charge) ;
  - que deux questions n'ont jamais la même explication (idée, méthode ou tableau identiques) ;
  - quelques règles de langue : idée en darija (écriture arabe), pas de nombre darija collé à un mot français.

Usage : ``python scripts/explications_examens/verifier_maths.py`` depuis ``backend/``. Code de sortie 1 s'il y a
une erreur.
"""
from __future__ import annotations

import json
import re
import sys
from collections import defaultdict
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
DATA = BACKEND / "data"
SORTIE = DATA / "explications_examens" / "maths"

CHAMPS = {"enonce_debut", "competence", "notions", "idee", "methode", "tableau", "figure_banque", "piege"}
ARABE = re.compile(r"[؀-ۿ]")
LATIN = re.compile(r"[A-Za-zÀ-ÿ]")
COMPETENCE = re.compile(r"^math_ch\d+_[a-z0-9_]+/[KC]\d+$")
# Nombres darija (« واحد » article exclu) : jamais à côté d'un mot français (skill voix-du-cours).
NOMBRES_DARIJA = r"(?:جوج|زوج|تلاتة|ثلاثة|ربعة|أربعة|خمسة|ستة|سبعة|تمنية|ثمانية|تسعة|عشرة)"
NOMBRE_COLLE = re.compile(rf"(?:^|\s){NOMBRES_DARIJA}\s+[A-Za-zÀ-ÿ]|[A-Za-zÀ-ÿ]\s+{NOMBRES_DARIJA}(?:\s|$)")


def _questions_attendues() -> tuple[dict, set]:
    """{exam_id: {clé: énoncé}}, et l'ensemble des compétences connues."""
    cablage = json.loads((DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    index = {e["id"]: e for e in json.loads((DATA / "exams" / "index.json").read_text(encoding="utf-8"))}
    attendu: dict[str, dict[str, str]] = defaultdict(dict)
    for ex in cablage["exercices"]:
        if ex.get("matiere") != "maths" or not ex.get("cours"):
            continue
        exam = json.loads((DATA / "exams" / index[ex["exam_id"]]["path"] / "exam.json").read_text(encoding="utf-8"))
        partie = next(p for p in exam["parts"] if p["name"] == ex["part_name"])
        exercice = next(e for e in partie["exercises"] if e["name"] == ex["exercise_name"])
        for i, q in enumerate(exercice["questions"]):
            attendu[ex["exam_id"]][f"{ex['exercise_name']}|{ex['part_name']}|{i}"] = q["content"]
    competences = {k for k in cablage.get("competences", {}) if k.startswith("math_ch")}
    for f in (DATA / "courses").glob("math_ch*.json"):
        try:
            deck = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        deck_id = deck.get("stable_id") or deck.get("id")
        for c in deck.get("competences") or []:
            competences.add(f"{deck_id}/{c['id']}")
    return attendu, competences


def _ids_banque() -> set | None:
    sys.path.insert(0, str(BACKEND))
    try:
        from app.services import banque  # noqa: WPS433
        return {it["id"] for it in banque.banque_fixe()}
    except Exception as exc:  # la banque dépend de l'app : on saute ce contrôle si elle ne se charge pas
        print(f"(banque non chargée, figures non vérifiées : {exc})")
        return None


def _liste_de_textes(v) -> bool:
    return isinstance(v, list) and v and all(isinstance(s, str) and s.strip() for s in v)


def verifier() -> list[str]:
    erreurs: list[str] = []
    attendu, competences = _questions_attendues()
    banque_ids = _ids_banque()
    vus: dict[str, dict[str, str]] = {"idee": {}, "methode": {}, "tableau": {}}
    total = 0

    fichiers = {f.stem for f in SORTIE.glob("*.json")}
    for en_trop in sorted(fichiers - set(attendu)):
        erreurs.append(f"{en_trop}.json : examen sans exercice câblé sur un cours")

    for exam_id, questions in sorted(attendu.items()):
        chemin = SORTIE / f"{exam_id}.json"
        if not chemin.exists():
            erreurs.append(f"{exam_id} : fichier manquant ({len(questions)} questions)")
            continue
        try:
            doc = json.loads(chemin.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            erreurs.append(f"{exam_id} : JSON invalide ({exc})")
            continue
        if set(doc) != {"exam_id", "questions", "audit"}:
            erreurs.append(f"{exam_id} : champs de premier niveau {sorted(doc)}")
        if doc.get("exam_id") != exam_id:
            erreurs.append(f"{exam_id} : exam_id = {doc.get('exam_id')!r}")
        qs = doc.get("questions") or {}
        for cle in sorted(set(questions) - set(qs)):
            erreurs.append(f"{exam_id} : question non couverte « {cle} »")
        for cle in sorted(set(qs) - set(questions)):
            erreurs.append(f"{exam_id} : clé inconnue « {cle} »")
        for cle, q in qs.items():
            if cle not in questions:
                continue
            total += 1
            ou = f"{exam_id} « {cle} »"
            if not isinstance(q, dict) or set(q) != CHAMPS:
                erreurs.append(f"{ou} : champs {sorted(q) if isinstance(q, dict) else type(q).__name__}")
                continue
            if q["enonce_debut"] != questions[cle][:80]:
                erreurs.append(f"{ou} : enonce_debut ne correspond pas à l'énoncé")
            comp = q["competence"]
            if comp is not None and (not isinstance(comp, str) or not COMPETENCE.match(comp) or comp not in competences):
                erreurs.append(f"{ou} : compétence inconnue {comp!r}")
            if not isinstance(q["notions"], list) or not all(isinstance(n, str) and n for n in q["notions"]):
                erreurs.append(f"{ou} : notions doit être une liste de textes")
            idee = q["idee"]
            if not isinstance(idee, str) or not ARABE.search(idee):
                erreurs.append(f"{ou} : idee vide ou pas en darija")
            elif NOMBRE_COLLE.search(idee):
                erreurs.append(f"{ou} : nombre darija collé à un mot français dans idee")
            if not _liste_de_textes(q["methode"]):
                erreurs.append(f"{ou} : methode doit être une liste non vide de textes")
            if not _liste_de_textes(q["tableau"]) or len(q["tableau"]) > 6:
                erreurs.append(f"{ou} : tableau doit avoir de 1 à 6 lignes")
            fig = q["figure_banque"]
            if fig is not None and (not isinstance(fig, str) or (banque_ids is not None and fig not in banque_ids)):
                erreurs.append(f"{ou} : figure_banque inconnue {fig!r}")
            piege = q["piege"]
            if piege is not None and (not isinstance(piege, str) or not piege.strip()):
                erreurs.append(f"{ou} : piege doit être un texte ou null")
            elif isinstance(piege, str) and NOMBRE_COLLE.search(piege):
                erreurs.append(f"{ou} : nombre darija collé à un mot français dans piege")
            for champ in ("idee", "methode", "tableau"):
                v = q[champ]
                empreinte = re.sub(r"\s+", " ", json.dumps(v, ensure_ascii=False)).strip().lower()
                if empreinte in vus[champ]:
                    erreurs.append(f"{ou} : même {champ} que {vus[champ][empreinte]}")
                else:
                    vus[champ][empreinte] = ou
        audit = doc.get("audit")
        if not isinstance(audit, list):
            erreurs.append(f"{exam_id} : audit doit être une liste")
        else:
            for a in audit:
                if not isinstance(a, dict) or set(a) != {"cle", "probleme"} or not str(a.get("probleme", "")).strip():
                    erreurs.append(f"{exam_id} : entrée d'audit mal formée {a!r}")
                elif a["cle"] not in questions and not any(k.startswith(f"{a['cle']}|") for k in questions):
                    erreurs.append(f"{exam_id} : audit sur une clé inconnue « {a['cle']} »")

    attendues = sum(len(q) for q in attendu.values())
    print(f"{len(attendu)} examens, {total}/{attendues} questions couvertes, {len(erreurs)} erreur(s).")
    return erreurs


if __name__ == "__main__":
    errs = verifier()
    for e in errs[:200]:
        print(" -", e)
    if len(errs) > 200:
        print(f" … et {len(errs) - 200} autres")
    sys.exit(1 if errs else 0)
