"""Exercices « type bac » créés à partir de la carte du national (06/12/2026).

Pour l'équipe : un exercice nouveau sur une compétence (ou un chapitre), construit sur un vrai exercice du national
(structure, consignes, barème), avec son corrigé ; une deuxième passe refait chaque calcul et signale ce qui ne tombe
pas juste. Écrit dans ``backend/data/exercices_type_bac/<chapitre>.json`` (à relire avant de servir aux élèves).

Depuis ``backend/`` :
  python -X utf8 scripts/carte_national/exercice_type_bac.py phys_ch6_dipole_RC/C7
  python -X utf8 scripts/carte_national/exercice_type_bac.py phys_ch6_dipole_RC --nombre 2
"""
from __future__ import annotations

import argparse
import asyncio
import datetime
import json
import re
import sys
from pathlib import Path
from typing import Optional

BACKEND = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BACKEND))

from app.services import carte_national as cn  # noqa: E402

SORTIE = BACKEND / "data" / "exercices_type_bac"

SYSTEME = ("Tu es un concepteur des sujets du baccalauréat national marocain (2e Bac PC BIOF), physique-chimie, SVT et "
           "mathématiques. Tu écris en français, comme les sujets officiels. Tu réponds uniquement par du JSON valide.")

FORMAT = """Réponds UNIQUEMENT par ce JSON. Remplis « valeurs » EN PREMIER : chaque grandeur de l'exercice avec UNE
seule valeur et la relation qui la relie aux autres (choisis d'abord les résultats, déduis les données) ; les questions
et le corrigé n'utilisent que ces valeurs.
{"valeurs": [{"grandeur": "τ", "valeur": "5,0 ms", "relation": "τ = R·C"}],
 "titre": "Exercice … (… points)", "situation": "le texte de la situation, avec les données",
 "donnees": ["donnée 1 avec unité", "…"],
 "questions": [{"numero": "1", "texte": "consigne comme au sujet", "points": 0.5,
                "reponse": "réponse attendue rédigée comme la correction officielle, avec calcul et unité",
                "bareme": "comment les points se répartissent"}],
 "total": 5, "competences": ["…"]}
La somme des « points » des questions doit être égale à « total »."""

REPARER = """Cet exercice « type bac » a des défauts relevés par un relecteur. Corrige-les : reprends « valeurs » (une
valeur par grandeur, cohérente avec les relations), puis l'énoncé, les questions, les points et le corrigé. Garde la
structure et les consignes du national. Même format JSON, exercice COMPLET.

DÉFAUTS :
{problemes}

EXERCICE :
{exercice}"""

RESOUDRE = """Résous cet exercice du baccalauréat comme un excellent élève, question par question, à partir des SEULES
données de l'énoncé : calculs détaillés, valeurs numériques avec unité. Si une donnée manque ou contredit une autre,
dis-le pour la question concernée.
Réponds UNIQUEMENT par ce JSON : {"reponses": [{"numero": "1", "reponse": "…", "valeur": "τ = 3,0 ms"}]}

ÉNONCÉ :
"""

COMPARER = """Deux solutions du même exercice : celle du concepteur (corrigé) et celle d'un élève qui l'a résolu seul.
Compare-les question par question. Une question est fausse si les valeurs numériques diffèrent (au-delà de l'arrondi),
si le corrigé se contredit (une même grandeur avec deux valeurs), si une donnée manque, ou si la question sort du
programme du 2e Bac PC BIOF.
Réponds UNIQUEMENT par ce JSON : {"juste": true, "problemes": [{"numero": "2.a", "probleme": "…"}]}

"""


async def _appel(contenu: str, max_tokens: int, temperature: float) -> str:
    """Claude Opus d'abord (bien meilleur pour construire des données cohérentes), le DeepSeek fort en secours."""
    from app.services.llm_service import llm_service
    msg = [{"role": "user", "content": contenu}]
    try:
        r = await llm_service._chat_claude(msg, SYSTEME, max_tokens, None, None, "carte_national",  # noqa: SLF001
                                           model="claude-opus-5-5")
        if r and r.strip():
            return r
    except Exception:  # noqa: BLE001
        pass
    return await llm_service.chat(messages=msg, system_prompt=SYSTEME, temperature=temperature, max_tokens=max_tokens,
                                  session_type="carte_national", model="claude-opus")


def _json(texte: str) -> dict:
    t = re.sub(r"^```(json)?|```$", "", texte.strip(), flags=re.MULTILINE)
    return json.loads(t[t.index("{"):t.rindex("}") + 1])


async def _verifier(exo: dict) -> tuple[Optional[dict], dict]:
    """Une résolution SANS le corrigé, puis la comparaison des deux ; plus le contrôle exact de la somme des points."""
    enonce = {"titre": exo.get("titre"), "situation": exo.get("situation"), "donnees": exo.get("donnees"),
              "questions": [{"numero": q.get("numero"), "texte": q.get("texte"), "points": q.get("points")}
                            for q in exo.get("questions") or []]}
    try:
        solution = _json(await _appel(RESOUDRE + json.dumps(enonce, ensure_ascii=False, indent=1), 3000, 0.1))
        corrige = [{"numero": q.get("numero"), "reponse": q.get("reponse")} for q in exo.get("questions") or []]
        verif = _json(await _appel(COMPARER + "ÉNONCÉ :\n" + json.dumps(enonce, ensure_ascii=False)
                                   + "\n\nCORRIGÉ DU CONCEPTEUR :\n" + json.dumps(corrige, ensure_ascii=False)
                                   + "\n\nSOLUTION DE L'ÉLÈVE :\n" + json.dumps(solution, ensure_ascii=False), 2000, 0.1))
    except Exception as e:  # noqa: BLE001
        solution, verif = None, {"juste": None, "problemes": [{"probleme": f"vérification impossible : {e}"}]}
    verif.setdefault("problemes", [])
    total = sum(float(q.get("points") or 0) for q in exo.get("questions") or [])
    annonce = exo.get("total")
    if isinstance(annonce, (int, float)) and abs(total - annonce) > 1e-6:
        verif["problemes"].append({"numero": "total", "probleme": f"somme des points {total:g} ≠ total annoncé {annonce:g}"})
    verif["juste"] = bool(verif.get("juste")) and not verif["problemes"]
    return solution, verif


async def creer(cible: str, tours: int = 2) -> dict:
    carte = cn.charger() or {}
    if "/" in cible:
        chapitre, cids = cn.chapitre_de(cible), [cible]
    else:
        chapitre = cible
        cids = (((carte.get("chapitres") or {}).get(chapitre) or {}).get("competences") or [])[:1]
    if not (carte.get("chapitres") or {}).get(chapitre):
        raise SystemExit(f"chapitre inconnu de la carte : {chapitre}")
    consigne = (cn.bloc_prompt(chapitre, "", cids) + cn.bloc_creation(chapitre, "", cids)
                + "\n\nIci, c'est pour l'équipe : écris l'exercice COMPLET (4 à 6 questions) AVEC le corrigé de chaque "
                  "question, rédigé comme la correction officielle.\n\n" + FORMAT)
    exo = _json(await _appel(consigne, 4000, 0.7))
    solution, verif = await _verifier(exo)
    historique = [verif]
    for _ in range(tours):
        if verif["juste"]:
            break
        exo = _json(await _appel(REPARER.format(problemes=json.dumps(verif["problemes"], ensure_ascii=False, indent=1),
                                                exercice=json.dumps(exo, ensure_ascii=False, indent=1)), 4000, 0.3))
        solution, verif = await _verifier(exo)
        historique.append(verif)
    total = sum(float(q.get("points") or 0) for q in exo.get("questions") or [])
    return {"cree_le": datetime.datetime.now().isoformat(timespec="seconds"), "chapitre": chapitre, "competences": cids,
            "modele": (cn.modele_exercice(cids[0]).split("\n", 1)[0] if cids else ""), "exercice": exo,
            "somme_points": total, "solution_independante": solution, "verification": verif,
            "tours_de_reparation": len(historique) - 1, "relu": False}


async def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("cible", help="compétence (chapitre/Cn) ou chapitre")
    ap.add_argument("--nombre", type=int, default=1)
    a = ap.parse_args()
    SORTIE.mkdir(parents=True, exist_ok=True)
    for _ in range(a.nombre):
        e = await creer(a.cible)
        f = SORTIE / f"{e['chapitre']}.json"
        liste = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else []
        liste.append(e)
        f.write_text(json.dumps(liste, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
        v = e["verification"]
        print(f"{e['exercice'].get('titre')} — {len(e['exercice'].get('questions') or [])} questions, "
              f"{e['tours_de_reparation']} réparation(s), "
              f"{e['somme_points']:g} pt ; vérification : {'juste' if v.get('juste') else 'À REVOIR'} "
              f"({len(v.get('problemes') or [])} problème(s)) → {f}")


if __name__ == "__main__":
    asyncio.run(main())
