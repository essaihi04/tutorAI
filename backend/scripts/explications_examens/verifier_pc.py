"""Contrôle des explications préparées des questions du national, physique-chimie, 1er semestre.

Les exercices visés sont ceux de ``data/examens_cablage.json`` câblés sur un cours écrit de physique-chimie
(chapitres ``phys_ch1_waves_exemple`` à ``phys_ch13_acides_bases`` dont le champ ``cours`` n'est pas null).
Pour chacun, chaque question de ``data/exams/<chemin>/exam.json`` doit avoir son explication dans
``data/explications_examens/pc/<exam_id>.json``, sous la clé ``<exercise_name>|<part_name>|<index>`` (index à
partir de 0 compté sur TOUT l'examen, comme exam_bank et ``verifier.py`` ; recalage du 06/12/2026).

Vérifie : le format de chaque entrée, la couverture de toutes les questions (ni manque ni clé en trop),
l'absence de doublons (deux questions n'ont jamais la même idée, la même méthode ou le même tableau), les
compétences et figures citées, et quelques règles de langue (skills voix-du-cours et prononciation) :
darija en écriture arabe sans tashkil, jamais un chiffre collé à un mot arabe, jamais un nombre darija collé
à un mot français, méthode et tableau en notation (sans écriture arabe).

    python -X utf8 scripts/explications_examens/verifier_pc.py [--sans-banque]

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

CHAMPS = {"enonce_debut", "competence", "notions", "idee", "methode", "tableau", "figure_banque", "piege"}
ARABE = re.compile(r"[؀-ۿ]")
TASHKIL = re.compile(r"[ً-ْٰ]")
CHIFFRE_COLLE = re.compile(r"[ء-ي][0-9]|[0-9][ء-ي]")
NOMBRES_DARIJA = r"(?:جوج|زوج|تلاتة|ثلاثة|ربعة|خمسة|ستة|سبعة|تمنية|تسعة|عشرة|عشرين|مية|ميات|نص|ربع)"
DARIJA_PUIS_FR = re.compile(NOMBRES_DARIJA + r"\s+[A-Za-zÀ-ÿ]")
FR_PUIS_DARIJA = re.compile(r"\b(?:fois|égale|plus|moins|sur|puissance|virgule)\s+" + NOMBRES_DARIJA)
OPERATEURS_DARIJA = re.compile(r"[A-Za-z0-9)]\s+(?:زائد|ناقص|يساوي|كيساوي|ضرب|على)\s+[A-Za-z0-9(]")


def perimetre() -> dict[str, list[tuple[str, str]]]:
    """exam_id -> [(cle, enonce)] de toutes les questions des exercices câblés sur un cours PC du 1er semestre."""
    cablage = json.loads((DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    chapitres = {k for k, v in cablage["chapitres"].items()
                 if k.startswith("phys_ch") and v.get("matiere") == "pc" and v.get("cours")}
    index = {e["id"]: e for e in json.loads((DATA / "exams" / "index.json").read_text(encoding="utf-8"))}
    res: dict[str, list[tuple[str, str]]] = {}
    for e in cablage["exercices"]:
        if e.get("cours") not in chapitres:
            continue
        exam = json.loads((DATA / "exams" / index[e["exam_id"]]["path"] / "exam.json").read_text(encoding="utf-8"))
        trouve = False
        n = 0  # index compté sur tout l'examen
        for part in exam["parts"]:
            for ex in part["exercises"]:
                if part["name"] == e["part_name"] and ex["name"] == e["exercise_name"]:
                    trouve = True
                    for i, q in enumerate(ex["questions"]):
                        res.setdefault(e["exam_id"], []).append(
                            (f"{ex['name']}|{part['name']}|{n + i}", q.get("content", "")))
                n += len(ex["questions"])
        if not trouve:
            raise SystemExit(f"exercice introuvable dans l'examen : {e['cle']}")
    return res


def ids_banque() -> set[str] | None:
    sys.path.insert(0, str(BACKEND))
    try:
        from app.services import banque  # noqa: WPS433
        return {it["id"] for it in banque.banque_fixe()} - set(banque.ecartes())
    except Exception as exc:  # la banque dépend de fichiers lourds : le contrôle reste possible sans elle
        print(f"(banque non chargée : {exc!r} — figures non vérifiées)")
        return None


def norm(t: str) -> str:
    return re.sub(r"\s+", " ", t).strip().lower()


def langue(cle: str, champ: str, texte: str, darija: bool, err: list[str]) -> None:
    if TASHKIL.search(texte):
        err.append(f"{cle} : {champ} contient du tashkil")
    if CHIFFRE_COLLE.search(texte):
        err.append(f"{cle} : {champ} colle un chiffre à un mot arabe")
    if DARIJA_PUIS_FR.search(texte) or FR_PUIS_DARIJA.search(texte):
        err.append(f"{cle} : {champ} met un nombre en darija à côté d'un mot français")
    if OPERATEURS_DARIJA.search(texte):
        err.append(f"{cle} : {champ} écrit un opérateur en darija dans une formule")
    if darija and not ARABE.search(texte):
        err.append(f"{cle} : {champ} n'est pas en darija (écriture arabe)")
    if not darija and ARABE.search(texte):
        err.append(f"{cle} : {champ} doit être en notation, sans écriture arabe")


def main() -> int:
    sans_banque = "--sans-banque" in sys.argv
    cablage = json.loads((DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    competences = set(cablage["competences"])
    banque_ids = None if sans_banque else ids_banque()
    attendu = perimetre()
    err: list[str] = []
    vus: dict[str, dict[str, str]] = {"idee": {}, "methode": {}, "tableau": {}}
    n_questions = n_audit = 0

    fichiers = {f.stem for f in DOSSIER.glob("*.json")}
    for en_trop in sorted(fichiers - set(attendu)):
        err.append(f"{en_trop}.json : examen hors périmètre")

    for exam_id, questions in sorted(attendu.items()):
        f = DOSSIER / f"{exam_id}.json"
        if not f.exists():
            err.append(f"{exam_id} : fichier manquant ({len(questions)} questions)")
            continue
        try:
            doc = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            err.append(f"{exam_id} : JSON invalide ({exc})")
            continue
        if set(doc) != {"exam_id", "questions", "audit"}:
            err.append(f"{exam_id} : clés de premier niveau {sorted(doc)} ≠ exam_id, questions, audit")
        if doc.get("exam_id") != exam_id:
            err.append(f"{exam_id} : exam_id = {doc.get('exam_id')!r}")
        qs = doc.get("questions") or {}
        cles = {c for c, _ in questions}
        for c in sorted(cles - set(qs)):
            err.append(f"{exam_id} : question non couverte {c}")
        for c in sorted(set(qs) - cles):
            err.append(f"{exam_id} : clé inconnue {c}")
        for cle, enonce in questions:
            e = qs.get(cle)
            if not isinstance(e, dict):
                continue
            n_questions += 1
            ref = f"{exam_id} | {cle}"
            if set(e) != CHAMPS:
                err.append(f"{ref} : champs {sorted(set(e) ^ CHAMPS)} manquants ou en trop")
            if e.get("enonce_debut") != enonce[:80]:
                err.append(f"{ref} : enonce_debut ≠ 80 premiers caractères de l'énoncé")
            comp = e.get("competence")
            if comp is not None and comp not in competences:
                err.append(f"{ref} : compétence inconnue {comp!r}")
            if comp is not None and not comp.startswith("phys_ch"):
                err.append(f"{ref} : compétence hors physique-chimie du 1er semestre {comp!r}")
            notions = e.get("notions")
            if not isinstance(notions, list) or not notions or not all(isinstance(n, str) and n.strip() for n in notions):
                err.append(f"{ref} : notions doit être une liste non vide de textes")
            idee = e.get("idee")
            if not isinstance(idee, str) or not idee.strip():
                err.append(f"{ref} : idee vide")
            else:
                langue(ref, "idee", idee, True, err)
                if idee.count(".") + idee.count("؟") + idee.count("!") > 3:
                    err.append(f"{ref} : idee dépasse 2 phrases")
            for champ, maxi in (("methode", 8), ("tableau", 6)):
                v = e.get(champ)
                if not isinstance(v, list) or not v or not all(isinstance(x, str) and x.strip() for x in v):
                    err.append(f"{ref} : {champ} doit être une liste non vide de lignes")
                    continue
                if len(v) > maxi:
                    err.append(f"{ref} : {champ} a {len(v)} lignes (max {maxi})")
                for ligne in v:
                    langue(ref, champ, ligne, False, err)
            fig = e.get("figure_banque")
            if fig is not None and (not isinstance(fig, str) or (banque_ids is not None and fig not in banque_ids)):
                err.append(f"{ref} : figure_banque inconnue {fig!r}")
            piege = e.get("piege")
            if piege is not None and (not isinstance(piege, str) or not piege.strip()):
                err.append(f"{ref} : piege doit être un texte ou null")
            elif piege is not None:
                langue(ref, "piege", piege, True, err)
            for champ in vus:
                v = e.get(champ)
                if not v:
                    continue
                k = norm(v if isinstance(v, str) else " / ".join(v))
                if k in vus[champ]:
                    err.append(f"{ref} : même {champ} que {vus[champ][k]}")
                else:
                    vus[champ][k] = ref
        audit = doc.get("audit")
        if not isinstance(audit, list):
            err.append(f"{exam_id} : audit doit être une liste")
            continue
        exercices = {c.rsplit("|", 1)[0] for c in cles}
        for a in audit:
            n_audit += 1
            if not isinstance(a, dict) or set(a) != {"cle", "probleme"}:
                err.append(f"{exam_id} : entrée d'audit mal formée {a!r}")
                continue
            if a["cle"] not in cles and a["cle"] not in exercices:
                err.append(f"{exam_id} : audit sur une clé inconnue {a['cle']!r}")
            if not isinstance(a["probleme"], str) or not a["probleme"].strip():
                err.append(f"{exam_id} : audit sans problème décrit ({a['cle']})")

    total = sum(len(v) for v in attendu.values())
    print(f"{len(attendu)} examens, {total} questions attendues, {n_questions} couvertes, {n_audit} remarques d'audit")
    for m in err:
        print("ERREUR", m)
    print("OK" if not err else f"{len(err)} erreur(s)")
    return 0 if not err else 1


if __name__ == "__main__":
    sys.exit(main())
