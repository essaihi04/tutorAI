"""Recale les clés des explications préparées sur les index de la banque d'examens (06/12/2026).

Les sessions qui ont rédigé maths et PC ont numéroté les questions à partir de 0 DANS chaque exercice ; la banque
(exam_bank_service) numérote sur tout l'examen. Sans recalage, « Exercice 2|Examen|8 » (9e question de l'exercice 2
dans le fichier) tombait sur la 1re question de l'exercice 2 dans la banque : une autre question.

Pour chaque exercice : la k-ième entrée du fichier ↔ la k-ième question de la banque (ordre des index), contrôlée par
le début de l'énoncé. Une entrée dont l'énoncé ne colle pas est cherchée par l'énoncé dans tout l'exercice ; sinon,
elle est laissée de côté (comptée). Usage : python scripts/explications_examens/recaler_index.py [--ecrire]
"""
from __future__ import annotations

import json
import re
import sys
from collections import defaultdict
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE))

from app.services import aide_question as aq  # noqa: E402
from app.services.exam_bank_service import exam_bank  # noqa: E402


def norm(s) -> str:
    return aq._norm_enonce(s)


def colle(a, b) -> bool:
    a, b = norm(a), norm(b)
    if len(a) < 12 or len(b) < 12:
        return False
    n = min(len(a), len(b), 60)
    return a[:n] == b[:n]


def main(ecrire: bool) -> None:
    exam_bank.search_full_exercises("ATP", "SVT", 1)      # charge la banque
    banque = defaultdict(list)
    for q in exam_bank._questions:
        banque[(q["exam_id"], q.get("exercise_name") or "", q.get("part_name") or "")].append(q)
    for v in banque.values():
        v.sort(key=lambda q: q.get("question_index") or 0)

    bilan = defaultdict(lambda: [0, 0, 0, 0])   # recalées, déjà justes, retrouvées par énoncé, laissées
    for f in sorted((aq.DOSSIER).glob("*/*.json")):
        brut = json.loads(f.read_text(encoding="utf-8"))
        exam_id = brut.get("exam_id") or f.name.split(".")[0]
        qs = brut.get("questions") or {}
        par_exo = defaultdict(list)
        for k, e in qs.items():
            exo, partie, idx = k.rsplit("|", 2) if k.count("|") >= 2 else (k, "", "")
            par_exo[(exo, partie)].append((int(idx) if str(idx).isdigit() else None, k, e))
        nouveau = {}
        b = bilan[f.parent.name]
        for (exo, partie), entrees in par_exo.items():
            bq = banque.get((exam_id, exo, partie), [])
            entrees.sort(key=lambda t: (t[0] is None, t[0] or 0))
            for rang, (idx, k, e) in enumerate(entrees):
                cible = None
                # 1) la clé pointe déjà sur la bonne question de la banque
                direct = next((q for q in bq if q.get("question_index") == idx), None)
                if direct is not None and colle(e.get("enonce_debut"), direct.get("content")):
                    cible, sorte = direct, 1
                # 2) rang dans l'exercice
                elif idx is not None and idx < len(bq) and colle(e.get("enonce_debut"), bq[idx].get("content")):
                    cible, sorte = bq[idx], 0
                else:
                    # 3) par l'énoncé, dans l'exercice
                    c = [q for q in bq if colle(e.get("enonce_debut"), q.get("content"))]
                    if len(c) == 1:
                        cible, sorte = c[0], 2
                if cible is None:
                    b[3] += 1
                    nouveau.setdefault(k, e)     # gardée telle quelle (le repli par énoncé du chargeur reste possible)
                    continue
                b[sorte] += 1
                nk = aq.cle_question(exo, partie, cible.get("question_index"))
                nouveau.setdefault(nk, e)
        if ecrire and nouveau != qs:
            brut["questions"] = nouveau
            f.write_text(json.dumps(brut, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for m, (rec, juste, enon, laisse) in bilan.items():
        print(f"{m:6} recalées {rec:4}  déjà justes {juste:4}  par énoncé {enon:4}  laissées {laisse:4}")


if __name__ == "__main__":
    main("--ecrire" in sys.argv)
