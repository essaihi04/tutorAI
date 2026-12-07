"""La mémoire des questions déjà répondues par l'élève (07/12/2026).

Demande de l'utilisateur : « il doit enregistrer les réponses des élèves ; à chaque fois il redemande la même question
que j'ai déjà bien répondu ». Avant, une réponse jugée n'était gardée que si la compétence du tour était reconnue
(suivi des acquis), et le tuteur ne relisait que les six derniers échanges : une question réussie il y a dix tours, ou
à la séance d'hier, revenait telle quelle.

Ici, CHAQUE question jugée (<eval> correct / partiel / faux) est gardée avec la réponse de l'élève, par élève, d'une
séance à l'autre. Le tuteur reçoit la liste des questions déjà réussies (à ne pas reposer) et de celles qui ont été
ratées (à reprendre autrement, pas mot pour mot). Une question reposée malgré tout est repérée (`deja_reussie`).
"""
from __future__ import annotations

import json
import os
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable, Optional

DOSSIER = Path(os.environ.get("QUESTIONS_REPONDUES_DIR")
               or Path(__file__).resolve().parents[2] / "data" / "questions_repondues")

#: au-delà, la plus ancienne mémoire d'une question n'aide plus (et alourdit la consigne)
MAX_LUES = 400
MAX_REUSSIES, MAX_RATEES = 15, 6
#: deux questions sont « la même » à partir de ce recouvrement de mots pleins
SEUIL_MEME = 0.6

_VIDES = frozenset("""le la les un une des du de d l et ou est sont c ce cet cette ces que qui quoi quel quelle quels
quelles comment pourquoi combien est-ce tu te ton ta tes vous on il elle a au aux en dans sur par pour avec se sa son
ses moi toi me peux peut donne donner dis dire explique quand ça ca y ne pas si alors bien très tres ok
شنو اشنو علاش كيفاش واش شحال فين اش هاد هادي هاذ هذا هذه في على من مع و او ولا لي اللي ديال ديال ال كاين كاينة
عطيني قولي ليا لك تقدر نتا انت""".split())


def _plain(texte: str) -> str:
    t = unicodedata.normalize("NFKD", texte or "")
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return t.lower()


def signature(question: str) -> frozenset:
    mots = re.findall(r"[\w']+", _plain(question))
    return frozenset(m.strip("'") for m in mots if m.strip("'") not in _VIDES and (len(m) >= 3 or m.isdigit()))


def meme_question(a: str, b: str) -> bool:
    sa, sb = signature(a), signature(b)
    if not sa or not sb:
        return False
    return len(sa & sb) / max(1, min(len(sa), len(sb))) >= SEUIL_MEME and len(sa & sb) >= 2


def _nettoyer(s: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]", "", str(s or ""))[:80]


def _fichier(student_id: str) -> Path:
    DOSSIER.mkdir(parents=True, exist_ok=True)
    return DOSSIER / f"{_nettoyer(student_id) or 'inconnu'}.jsonl"


def enregistrer(student_id: str, question: str, reponse: str, resultat: str, *, matiere: str = "",
                deck_id: str = "", competence_id: str = "") -> Optional[dict]:
    """Une question jugée. Rien n'est gardé sans question ni résultat connu."""
    question = re.sub(r"\s+", " ", question or "").strip()
    if not question or resultat not in ("correct", "partiel", "faux"):
        return None
    e = {"quand": datetime.now(timezone.utc).isoformat(timespec="seconds"), "question": question[:300],
         "reponse": re.sub(r"\s+", " ", reponse or "").strip()[:300], "resultat": resultat,
         "matiere": matiere or "", "deck_id": deck_id or "", "competence_id": competence_id or ""}
    with _fichier(student_id).open("a", encoding="utf-8") as f:
        f.write(json.dumps(e, ensure_ascii=False) + "\n")
    return e


def lire(student_id: str) -> list[dict]:
    p = _fichier(student_id)
    if not p.exists():
        return []
    out = []
    for ligne in p.read_text(encoding="utf-8").splitlines()[-MAX_LUES:]:
        try:
            out.append(json.loads(ligne))
        except json.JSONDecodeError:
            continue
    return out


def etat(evenements: Iterable[dict]) -> list[dict]:
    """Une ligne par question (les reformulations se regroupent) ; son dernier résultat fait foi, mais une question
    réussie une fois reste « réussie » tant qu'elle n'a pas été ratée APRÈS."""
    questions: list[dict] = []
    for e in evenements:
        q = str(e.get("question") or "")
        if not q:
            continue
        deja = next((x for x in questions if meme_question(x["question"], q)), None)
        if deja is None:
            deja = {"question": q, "reponse": "", "resultat": "", "matiere": "", "deck_id": "", "competence_id": "",
                    "fois": 0}
            questions.append(deja)
        deja.update({k: e.get(k) or deja.get(k) for k in ("reponse", "matiere", "deck_id", "competence_id")})
        deja.update({"resultat": e.get("resultat"), "quand": e.get("quand"), "fois": deja["fois"] + 1})
        questions.remove(deja)
        questions.append(deja)             # la plus récente en dernier
    return questions


def _pertinence(q: dict, matiere: str, deck_id: str) -> int:
    return (2 if deck_id and q.get("deck_id") == deck_id else 0) + (1 if matiere and q.get("matiere") == matiere else 0)


def bloc_prompt(evenements: Iterable[dict], *, matiere: str = "", deck_id: str = "") -> str:
    qs = etat(evenements)
    if not qs:
        return ""
    ordre = sorted(range(len(qs)), key=lambda i: (_pertinence(qs[i], matiere, deck_id), i), reverse=True)
    reussies = [qs[i] for i in ordre if qs[i]["resultat"] == "correct"][:MAX_REUSSIES]
    ratees = [qs[i] for i in ordre if qs[i]["resultat"] in ("faux", "partiel")][:MAX_RATEES]
    if not reussies and not ratees:
        return ""
    lignes = ["[QUESTIONS DÉJÀ RÉPONDUES PAR L'ÉLÈVE — sa mémoire, d'une séance à l'autre]"]
    if reussies:
        lignes.append("Déjà BIEN répondues : NE LES REPOSE PAS, ni mot pour mot ni reformulées. Pour vérifier la même "
                      "notion, pose une question NOUVELLE (autre cas, autre valeur, étape suivante), ou avance.")
        lignes += [f"  ✓ « {q['question'][:160]} » — il a répondu : « {q['reponse'][:80]} »" for q in reussies]
    if ratees:
        lignes.append("Ratées ou incomplètes : reprends la notion autrement, puis vérifie avec une question proche "
                      "mais pas identique.")
        lignes += [f"  ✗ « {q['question'][:160]} »" for q in ratees]
    lignes.append("Si l'élève dit qu'il a déjà répondu, crois-le : félicite-le brièvement et passe à la suite.")
    return "\n".join(lignes)


def deja_reussie(question: str, evenements: Iterable[dict]) -> Optional[dict]:
    """La question que le tuteur vient de poser a-t-elle déjà été bien répondue ?"""
    if not question:
        return None
    return next((q for q in etat(evenements) if q["resultat"] == "correct" and meme_question(q["question"], question)),
                None)
