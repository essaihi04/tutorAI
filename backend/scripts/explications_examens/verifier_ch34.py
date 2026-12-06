"""Contrôle des explications préparées des questions d'examen, SVT chapitres 3 et 4.

Fichiers contrôlés : ``backend/data/explications_examens/svt/<exam_id>.ch34.json``, un par examen, pour les
exercices du câblage (``backend/data/examens_cablage.json``) dont le champ ``chapitre`` est
``svt_ch3_notion_information_genetique`` ou ``svt_ch4_relation_gene_proteine``.

Vérifie :
  1. le format (champs, types, au plus 6 lignes de craie, compétence connue, figure présente dans la banque) ;
  2. la couverture : chaque question de ces exercices a son explication, et rien d'autre
     (clé « <exercise_name>|<part_name>|<question_index> », question_index = numérotation du câblage) ;
  3. ``enonce_debut`` = les 80 premiers caractères de l'énoncé de la question ;
  4. aucune explication en double (même idée, même méthode, ou même explication entière) ;
  5. les règles de langue (skills voix-du-cours, prononciation) : darija en lettres arabes dans ``idee``, pas de
     chiffres dans ``idee`` / ``methode`` / ``piege``, pas de mot mi-arabe mi-latin, pas de « جوج » collé à un
     mot français, pas de mot darija juste avant un nombre français.

Usage : ``python -X utf8 backend/scripts/explications_examens/verifier_ch34.py`` (code de sortie 1 en cas d'erreur).
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
DATA = BACKEND / "data"
DOSSIER = DATA / "explications_examens" / "svt"
CHAPITRES = ("svt_ch3_notion_information_genetique", "svt_ch4_relation_gene_proteine")
CHAMPS = {"enonce_debut", "competence", "notions", "idee", "methode", "tableau", "figure_banque", "piege"}

sys.path.insert(0, str(BACKEND / "scripts" / "cablage_examens"))
import construire as cablage_examens  # noqa: E402  (même parcours et même numérotation que le câblage)

ARABE = re.compile(r"[؀-ۿ]")
LATIN = re.compile(r"[A-Za-zÀ-ÿ]")
# Un nombre isolé (« 2 », « 13,4 », « 2/3 ») ; pas un chiffre dans un nom (F1, IL2, BRCA1, Mody-2, FIB-1).
CHIFFRE = re.compile(r"(?<![A-Za-z0-9\-])\d+(?:[.,/]\d+)?(?![A-Za-z0-9])")
COMPETENCE = re.compile(r"^[a-z0-9_]+/C\d+$")
JOUJ_FR = re.compile(r"(?:^|\s)[وب]?جوج\s+(?:les?|la|l'|des?|du)?\s*[A-Za-zÀ-ÿ]")
# Un mot darija juste avant un nombre français (« كتعطي quatre types ») : la voix avale ou déforme le nombre.
NOMBRE_FR = re.compile(r"[؀-ۿ]\s+(?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|"
                       r"treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent|mille)\b")


def _ids_banque() -> set[str] | None:
    sys.path.insert(0, str(BACKEND))
    try:
        from app.services import banque  # noqa: PLC0415
        return {x["id"] for x in banque.banque_fixe()}
    except Exception as e:  # noqa: BLE001
        print(f"[avertissement] banque non chargée ({e}) : figures non vérifiées")
        return None


def _mots_mixtes(texte: str) -> list[str]:
    return [m for m in re.findall(r"[^\s،؟,.;:!?()«»\"/]+", texte)
            if ARABE.search(m) and LATIN.search(m)]


def attendu() -> dict[str, dict[str, str]]:
    """exam_id → {clé de question → énoncé}."""
    cab = json.loads((DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    unites = {u["cle"]: u for u in cablage_examens.charger_unites()}
    sortie: dict[str, dict[str, str]] = {}
    for e in cab["exercices"]:
        if e.get("chapitre") not in CHAPITRES:
            continue
        u = unites[e["cle"]]
        for q in u["questions"]:
            cle = f"{e['exercise_name']}|{e['part_name']}|{q['qi']}"
            sortie.setdefault(e["exam_id"], {})[cle] = q.get("content") or ""
    return sortie


def main() -> int:
    erreurs: list[str] = []
    cab = json.loads((DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    competences = set(cab.get("competences") or {})
    banque = _ids_banque()
    prevu = attendu()

    fichiers = {f.name[: -len(".ch34.json")]: f for f in DOSSIER.glob("*.ch34.json")}
    for exam_id in sorted(set(prevu) - set(fichiers)):
        erreurs.append(f"{exam_id} : fichier manquant")
    for exam_id in sorted(set(fichiers) - set(prevu)):
        erreurs.append(f"{exam_id} : fichier en trop (aucun exercice ch3/ch4 câblé)")

    vus_idee: dict[str, str] = {}
    vus_methode: dict[str, str] = {}
    vus_tout: dict[str, str] = {}
    n_questions = n_audit = 0
    for exam_id, f in sorted(fichiers.items()):
        try:
            doc = json.loads(f.read_text(encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            erreurs.append(f"{f.name} : JSON illisible ({e})")
            continue
        if set(doc) != {"exam_id", "questions", "audit"}:
            erreurs.append(f"{f.name} : clés de premier niveau {sorted(doc)}")
        if doc.get("exam_id") != exam_id:
            erreurs.append(f"{f.name} : exam_id {doc.get('exam_id')!r} ≠ nom du fichier")
        questions = doc.get("questions") or {}
        cles_prevues = prevu.get(exam_id, {})
        for cle in sorted(set(cles_prevues) - set(questions)):
            erreurs.append(f"{exam_id} : question non couverte « {cle} »")
        for cle in sorted(set(questions) - set(cles_prevues)):
            erreurs.append(f"{exam_id} : clé inconnue « {cle} »")

        for cle, x in questions.items():
            n_questions += 1
            ou = f"{exam_id} « {cle} »"
            if not isinstance(x, dict) or set(x) != CHAMPS:
                erreurs.append(f"{ou} : champs {sorted(x) if isinstance(x, dict) else type(x).__name__}")
                continue
            if cle in cles_prevues and x["enonce_debut"] != cles_prevues[cle][:80]:
                erreurs.append(f"{ou} : enonce_debut ≠ 80 premiers caractères de l'énoncé")
            c = x["competence"]
            if c is not None and (not isinstance(c, str) or not COMPETENCE.match(c) or c not in competences):
                erreurs.append(f"{ou} : compétence inconnue {c!r}")
            if not isinstance(x["notions"], list) or not x["notions"] or not all(isinstance(n, str) and n for n in x["notions"]):
                erreurs.append(f"{ou} : notions vides ou mal formées")
            if not isinstance(x["idee"], str) or not ARABE.search(x["idee"]):
                erreurs.append(f"{ou} : idee vide ou sans darija")
            m = x["methode"]
            if not isinstance(m, list) or not m or not all(isinstance(s, str) and s.strip() for s in m):
                erreurs.append(f"{ou} : methode vide ou mal formée")
                m = []
            t = x["tableau"]
            if not isinstance(t, list) or not t or len(t) > 6 or not all(isinstance(s, str) and s.strip() for s in t):
                erreurs.append(f"{ou} : tableau vide, mal formé ou de plus de 6 lignes")
            fig = x["figure_banque"]
            if fig is not None and (not isinstance(fig, str) or (banque is not None and fig not in banque)):
                erreurs.append(f"{ou} : figure_banque absente de la banque {fig!r}")
            p = x["piege"]
            if p is not None and (not isinstance(p, str) or not p.strip()):
                erreurs.append(f"{ou} : piege vide")

            parle = [x["idee"]] + m + ([p] if isinstance(p, str) else [])
            for s in parle:
                if not isinstance(s, str):
                    continue
                if CHIFFRE.search(s):
                    erreurs.append(f"{ou} : chiffre dans le texte parlé : {s[:60]}…")
                for mot in _mots_mixtes(s):
                    erreurs.append(f"{ou} : mot mi-arabe mi-latin « {mot} »")
                if JOUJ_FR.search(s):
                    erreurs.append(f"{ou} : « جوج » devant un mot français : {s[:60]}…")
                if NOMBRE_FR.search(s):
                    erreurs.append(f"{ou} : mot darija collé devant un nombre français : {s[:60]}…")

            idee = " ".join(str(x["idee"]).split())
            meth = " | ".join(" ".join(str(s).split()) for s in m)
            tout = json.dumps({k: x[k] for k in ("idee", "methode", "tableau", "piege")}, ensure_ascii=False)
            for valeur, vus, nom in ((idee, vus_idee, "idée"), (meth, vus_methode, "méthode"), (tout, vus_tout, "explication")):
                if valeur in vus:
                    erreurs.append(f"{ou} : même {nom} que {vus[valeur]}")
                else:
                    vus[valeur] = ou

        audit = doc.get("audit")
        if not isinstance(audit, list):
            erreurs.append(f"{f.name} : audit n'est pas une liste")
            continue
        prefixes = {k.rsplit("|", 1)[0] for k in cles_prevues}
        for a in audit:
            n_audit += 1
            if not isinstance(a, dict) or set(a) != {"cle", "probleme"} or not str(a.get("probleme", "")).strip():
                erreurs.append(f"{f.name} : entrée d'audit mal formée {a!r}")
            elif a["cle"] not in cles_prevues and a["cle"] not in prefixes:
                erreurs.append(f"{f.name} : audit sur une clé inconnue « {a['cle']} »")

    attendues = sum(len(v) for v in prevu.values())
    print(f"{len(fichiers)} fichiers, {n_questions} explications pour {attendues} questions attendues, {n_audit} points d'audit")
    for e in erreurs:
        print("ERREUR", e)
    print("OK" if not erreurs else f"{len(erreurs)} erreur(s)")
    return 1 if erreurs else 0


if __name__ == "__main__":
    sys.exit(main())
