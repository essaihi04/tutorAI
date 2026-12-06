"""Compétences de maths des examens nationaux (06/12/2026).

Demande de l'utilisateur : « ajoute les compétences de math ». Avant, seules les questions des 6 chapitres du 1er
semestre (avec cours) avaient une compétence ; 390 questions de maths n'entraient pas dans la carte du national
(géométrie dans l'espace, probabilités, intégrales, équations différentielles, exponentielle, complexes 2e partie, et
des questions de problèmes).

1. Les compétences des chapitres sans cours viennent du cadre de référence officiel de l'examen (CNEEO, octobre 2015,
   « backend/cours 2bac pc/cadres de references 2BAC PC/cadre-de-reference-de-l-examen-national-maths-sciences-
   experimentales.json ») : un objectif officiel = une compétence, id « <chapitre>/O<numéro> ».
2. Chaque question de maths sans compétence est classée par Claude parmi les compétences des chapitres de SON exercice
   (câblage des examens), réponse contrôlée : un id de la liste ou rien.

Écrit ``backend/data/competences_maths_examens.json`` (lu par ``construire.py``). Reprend là où il s'est arrêté.
Depuis ``backend/`` :  python -X utf8 scripts/carte_national/competences_maths.py
"""
from __future__ import annotations

import asyncio
import json
import re
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BACKEND))

from app.services import aide_question  # noqa: E402
from app.services.exam_bank_service import ExamBankService  # noqa: E402

DATA = BACKEND / "data"
SORTIE = DATA / "competences_maths_examens.json"
CADRE = BACKEND / "cours 2bac pc" / "cadres de references 2BAC PC" / \
    "cadre-de-reference-de-l-examen-national-maths-sciences-experimentales.json"

#: chapitre sans cours (câblage) → numéros des objectifs officiels qui le composent
CHAPITRES_S2 = {
    "math_prog_exponentielle": ["1.2.20", "1.2.21"],
    "math_prog_equations_differentielles": ["1.2.23", "1.2.24"],
    "math_prog_integrales": ["1.3.1", "1.3.2", "1.3.3", "1.3.4"],
    "math_prog_geometrie_espace": ["2.1.1", "2.1.2", "2.1.3", "2.2.1", "2.2.2", "2.2.3", "2.2.4", "2.2.5", "2.2.6",
                                   "2.3.1", "2.3.2", "2.3.3", "2.3.4"],
    "math_prog_complexes_2": ["2.4.1", "2.4.3", "2.4.5", "2.4.6", "2.4.7", "2.4.8", "2.4.9"],
    "math_prog_probabilites": ["2.5.1", "2.5.2", "2.5.3", "2.5.4", "2.5.5", "2.5.6"],
}
#: libellés précisés pour le chapitre (le texte officiel de 2.4.1 vaut pour les deux parties des complexes)
PRECISIONS = {"math_prog_complexes_2/O2.4.1": "Calculer avec l'écriture exponentielle d'un nombre complexe (formules de Moivre et d'Euler)"}


def objectifs_officiels() -> dict[str, str]:
    d = json.loads(CADRE.read_text(encoding="utf-8"))
    out = {}
    for page in d if isinstance(d, list) else d.get("pages", []):
        for sd in ((page.get("content") or {}).get("sub_domains") or []):
            for o in sd.get("objectives") or []:
                m = re.match(r"(\d+\.\d+\.\d+)\.\s*(.+)", o.strip())
                if m:
                    out[m.group(1)] = m.group(2).strip()
    return out


def competences_s2() -> dict[str, str]:
    obj = objectifs_officiels()
    out = {}
    for ch, nums in CHAPITRES_S2.items():
        for n in nums:
            cid = f"{ch}/O{n}"
            out[cid] = PRECISIONS.get(cid) or obj[n]
    return out


CONSIGNE = """Tu classes les questions d'un exercice du baccalauréat marocain de mathématiques (2e Bac PC/SVT) dans les
compétences du programme. Pour CHAQUE question, choisis l'id de LA compétence principale qu'elle évalue, UNIQUEMENT
dans la liste ; null si aucune ne convient. Une question d'étude de fonction avec exp relève des compétences
d'exponentielle si c'est l'exponentielle qui est évaluée (limite, équation), sinon de la dérivation/étude de fonction.

COMPÉTENCES :
{liste}

EXERCICE ({exercice}) :
{questions}

Réponds UNIQUEMENT par ce JSON : {{"1": "id ou null", "2": "…"}} (les numéros de la liste ci-dessus)."""


async def classer(llm, exercice: str, questions: list[dict], candidates: dict[str, str]) -> dict[int, str | None]:
    liste = "\n".join(f"- {c} : {n}" for c, n in candidates.items())
    qs = "\n".join(f"{i}. {re.sub(r'\s+', ' ', str(q.get('content') or ''))[:400]}" for i, q in enumerate(questions, 1))
    msg = [{"role": "user", "content": CONSIGNE.format(liste=liste, exercice=exercice, questions=qs)}]
    texte = await llm._chat_claude(msg, "Tu réponds uniquement par du JSON valide.", 1500, None, None,  # noqa: SLF001
                                   "carte_national", model="claude-opus-5-5")
    if not texte:
        texte = await llm.chat(messages=msg, system_prompt="Tu réponds uniquement par du JSON valide.", temperature=0,
                               max_tokens=1500, session_type="carte_national", model="claude-opus")
    brut = json.loads(texte[texte.index("{"):texte.rindex("}") + 1])
    return {int(k): (v if v in candidates else None) for k, v in brut.items() if str(k).isdigit()}


async def main() -> None:
    from app.services.llm_service import llm_service
    cab = json.loads((DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    noms = {k: v for k, v in cab["competences"].items() if k.startswith("math")}
    nouvelles = competences_s2()
    tout = {**noms, **nouvelles}
    par_chap: dict[str, dict[str, str]] = {}
    for c, n in tout.items():
        par_chap.setdefault(c.split("/")[0], {})[c] = n
    par_exo = {(e["exam_id"], e.get("exercise_name") or "", e.get("part_name") or ""): e for e in cab["exercices"]}

    res = json.loads(SORTIE.read_text(encoding="utf-8")) if SORTIE.is_file() else {}
    res.update({"note": "Généré par scripts/carte_national/competences_maths.py (cadre officiel CNEEO 2015 + classement "
                        "Claude parmi les compétences des chapitres de l'exercice).",
                "competences": nouvelles})
    res.setdefault("questions", {})

    banque = ExamBankService()
    banque._ensure_loaded()  # noqa: SLF001
    groupes: dict[tuple, list] = {}
    for q in banque._questions:  # noqa: SLF001
        if not q["exam_id"].startswith("math"):
            continue
        cle = aide_question.cle_question(q.get("exercise_name"), q.get("part_name"), q.get("question_index"))
        prep = aide_question.charger_explications(q["exam_id"]) or {}
        e = (prep.get("questions") or {}).get(cle) or {}
        deja = res["questions"].get(f"{q['exam_id']}|{cle}", "absente")
        # « --repasser » : les questions restées sans compétence, avec TOUTES les compétences de maths en choix
        if e.get("competence") in noms or (deja != "absente" and (deja or "--repasser" not in sys.argv)):
            continue
        groupes.setdefault((q["exam_id"], q.get("exercise_name") or "", q.get("part_name") or ""), []).append(q)

    print(f"{sum(map(len, groupes.values()))} questions à classer dans {len(groupes)} exercices")
    for n, (k, qs) in enumerate(sorted(groupes.items()), 1):
        ex = par_exo.get(k) or {}
        chs = [c for c in ([ex.get("chapitre")] + list(ex.get("chapitres") or [])) if c in par_chap] or list(par_chap)
        if "--repasser" in sys.argv:
            chs = list(par_chap)
        cand = {c: nm for ch in dict.fromkeys(chs) for c, nm in par_chap[ch].items()}
        qs = sorted(qs, key=lambda q: q.get("question_index") or 0)
        try:
            choix = await classer(llm_service, f"{k[0]} — {k[1] or k[2]}", qs, cand)
        except Exception as err:  # noqa: BLE001
            print(f"  {k} : échec ({err}), on reprendra")
            continue
        for i, q in enumerate(qs, 1):
            cle = aide_question.cle_question(q.get("exercise_name"), q.get("part_name"), q.get("question_index"))
            res["questions"][f"{q['exam_id']}|{cle}"] = choix.get(i)
        SORTIE.write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
        print(f"  [{n}/{len(groupes)}] {k[0]} {k[1] or k[2]} : {sum(1 for i in range(1, len(qs) + 1) if choix.get(i))}/{len(qs)}")
    classees = sum(1 for v in res["questions"].values() if v)
    print(f"fini : {classees} questions classées sur {len(res['questions'])}")


if __name__ == "__main__":
    asyncio.run(main())
