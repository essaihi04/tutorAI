"""Contrôle des explications préparées des questions du national (05/12/2026).

    python backend/scripts/explications_examens/verifier.py [--matiere svt] [--chapitre DECK_ID ...]

Lit backend/data/explications_examens/<matiere>/<exam_id>.json et vérifie :

  1. le format de chaque fichier (exam_id, questions, audit) et de chaque explication (enonce_debut, competence,
     notions, idee, methode, tableau ≤ 6 lignes, figure_banque, piege) ;
  2. que chaque clé « exercise_name|part_name|question_index » existe dans l'examen, avec la même numérotation que
     exam_bank (question_index compté sur tout l'examen), et que enonce_debut = 80 premiers caractères de l'énoncé ;
  3. que la compétence est connue (examens_cablage.json) et que la figure de la banque existe ;
  4. la couverture : toutes les questions des unités câblées sur les chapitres demandés (--chapitre), ou, sans
     --chapitre, sur chaque chapitre dont au moins une question est déjà expliquée ;
  5. qu'aucune explication n'est en double (même idée, ou même méthode, pour deux questions différentes).

Code de sortie 1 au premier problème trouvé (tous sont listés).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

ICI = Path(__file__).resolve().parent
BACKEND = ICI.parents[1]
DATA = BACKEND / "data"
SORTIES = DATA / "explications_examens"
CABLAGE = DATA / "examens_cablage.json"

sys.path.insert(0, str(BACKEND / "scripts" / "cablage_examens"))
sys.path.insert(0, str(BACKEND))
from construire import charger_unites  # noqa: E402

CHAMPS = {"enonce_debut", "competence", "notions", "idee", "methode", "tableau", "figure_banque", "piege"}


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKC", s or "").lower()
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", s)).strip()


def ids_banque() -> set[str] | None:
    try:
        from app.services import banque
        return {it["id"] for it in banque.banque_fixe()}
    except Exception as e:  # la banque demande l'application ; sans elle, on saute ce contrôle
        print(f"(banque non chargée, figures non vérifiées : {e})")
        return None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--matiere", default="svt")
    ap.add_argument("--chapitre", action="append", default=[])
    a = ap.parse_args()

    cablage = json.loads(CABLAGE.read_text(encoding="utf-8"))
    competences = set(cablage["competences"])
    entrees = [e for e in cablage["exercices"] if e["matiere"] == a.matiere]

    # Clés attendues par unité câblée, et énoncés, avec la numérotation d'exam_bank.
    enonces: dict[str, dict[str, str]] = defaultdict(dict)
    cles_unite: dict[str, list[str]] = {}
    for u in charger_unites():
        for q in u["questions"]:
            k = f"{u['exercise_name']}|{u['part_name']}|{q['qi']}"
            enonces[u["exam_id"]][k] = q["content"] or ""
            cles_unite.setdefault(u["cle"], []).append(k)

    banque = ids_banque()
    erreurs: list[str] = []
    faites: dict[str, set[str]] = defaultdict(set)
    idees: dict[str, list[str]] = defaultdict(list)
    methodes: dict[str, list[str]] = defaultdict(list)

    dossier = SORTIES / a.matiere
    fichiers = sorted(dossier.glob("*.json")) if dossier.exists() else []
    if not fichiers:
        erreurs.append(f"aucun fichier dans {dossier}")
    for f in fichiers:
        ou = f.name
        try:
            doc = json.loads(f.read_text(encoding="utf-8"))
        except Exception as e:
            erreurs.append(f"{ou}: JSON illisible ({e})")
            continue
        exam_id = doc.get("exam_id")
        if exam_id != f.stem:
            erreurs.append(f"{ou}: exam_id {exam_id!r} ≠ nom du fichier")
        if exam_id not in enonces:
            erreurs.append(f"{ou}: examen inconnu")
            continue
        if not isinstance(doc.get("questions"), dict) or not doc["questions"]:
            erreurs.append(f"{ou}: « questions » doit être un objet non vide")
            continue
        if not isinstance(doc.get("audit"), list):
            erreurs.append(f"{ou}: « audit » doit être une liste")
        else:
            for i, p in enumerate(doc["audit"]):
                if not (isinstance(p, dict) and isinstance(p.get("cle"), str) and isinstance(p.get("probleme"), str)
                        and p["probleme"].strip()):
                    erreurs.append(f"{ou}: audit[{i}] doit être {{cle, probleme}}")
                elif p["cle"] not in enonces[exam_id] and not any(c.startswith(p["cle"] + "|") for c in enonces[exam_id]):
                    erreurs.append(f"{ou}: audit[{i}] cite une clé inconnue {p['cle']!r}")
        for k, x in doc["questions"].items():
            ici = f"{ou} [{k}]"
            if k not in enonces[exam_id]:
                erreurs.append(f"{ici}: clé absente de l'examen")
                continue
            faites[exam_id].add(k)
            if not isinstance(x, dict):
                erreurs.append(f"{ici}: doit être un objet")
                continue
            if set(x) != CHAMPS:
                erreurs.append(f"{ici}: champs {sorted(set(x) ^ CHAMPS)} en trop ou manquants")
                continue
            if x["enonce_debut"] != enonces[exam_id][k][:80]:
                erreurs.append(f"{ici}: enonce_debut ≠ 80 premiers caractères de l'énoncé")
            if x["competence"] is not None and x["competence"] not in competences:
                erreurs.append(f"{ici}: compétence inconnue {x['competence']!r}")
            if not (isinstance(x["notions"], list) and all(isinstance(n, str) and n for n in x["notions"])):
                erreurs.append(f"{ici}: notions doit être une liste de textes")
            if not (isinstance(x["idee"], str) and x["idee"].strip()):
                erreurs.append(f"{ici}: idee vide")
            elif not re.search(r"[؀-ۿ]", x["idee"]):
                erreurs.append(f"{ici}: idee sans darija (écriture arabe)")
            if not (isinstance(x["methode"], list) and x["methode"]
                    and all(isinstance(m, str) and m.strip() for m in x["methode"])):
                erreurs.append(f"{ici}: methode doit être une liste d'étapes non vides")
            if not (isinstance(x["tableau"], list) and 1 <= len(x["tableau"]) <= 6
                    and all(isinstance(t, str) and t.strip() for t in x["tableau"])):
                erreurs.append(f"{ici}: tableau doit avoir 1 à 6 lignes")
            fb = x["figure_banque"]
            if fb is not None and not isinstance(fb, str):
                erreurs.append(f"{ici}: figure_banque doit être un id ou null")
            elif fb and banque is not None and fb not in banque:
                erreurs.append(f"{ici}: figure_banque inconnue {fb!r}")
            if x["piege"] is not None and not (isinstance(x["piege"], str) and x["piege"].strip()):
                erreurs.append(f"{ici}: piege doit être un texte ou null")
            if isinstance(x["idee"], str):
                idees[norm(x["idee"])].append(f"{exam_id} [{k}]")
            if isinstance(x["methode"], list):
                methodes[norm(" ".join(map(str, x["methode"])))].append(f"{exam_id} [{k}]")

    for nom, table in (("idée", idees), ("méthode", methodes)):
        for _, ou in table.items():
            if len(ou) > 1:
                erreurs.append(f"{nom} en double : {', '.join(ou)}")

    chapitres = set(a.chapitre)
    if not chapitres:
        for e in entrees:
            if any(k in faites[e["exam_id"]] for k in cles_unite.get(e["cle"], [])):
                chapitres.add(e["chapitre"])
    total = manque = 0
    for e in entrees:
        if e.get("chapitre") not in chapitres:
            continue
        for k in cles_unite.get(e["cle"], []):
            total += 1
            if k not in faites[e["exam_id"]]:
                manque += 1
                erreurs.append(f"non couverte : {e['exam_id']} [{k}] ({e['chapitre']})")

    for err in erreurs:
        print("✗", err)
    print(f"{len(fichiers)} fichiers, {sum(map(len, faites.values()))} explications ; "
          f"chapitres {sorted(chapitres)} : {total - manque}/{total} questions couvertes ; {len(erreurs)} problème(s)")
    return 1 if erreurs else 0


if __name__ == "__main__":
    sys.exit(main())
