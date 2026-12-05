"""Le tuteur du labo virtuel 3D (décembre 2026) : l'élève pose une question écrite ou orale pendant une manip.

La page de la manip (frontend/public/labo/<manip>.html, kit labo-2bac/labo-voix-tuteur.js) envoie la question, la fiche
de la manip (principe, compétence visée, à quoi elle sert, l'essentiel à retenir), l'état de la paillasse, les étapes de
la démonstration et les objets avec leurs actions possibles. Le tuteur répond en JSON :
  - `parole` : ce que dit la voix du prof (darija, mots techniques, nombres et formules en français) ;
  - `ecrit`  : la même réponse, en français simple, affichée sous le professeur ;
  - `actions`: ce qu'il fait sur la paillasse pour montrer (rejouer la démo, montrer une étape, utiliser un objet,
               cadrer, lancer l'évaluation finale, remettre à zéro). La page n'exécute que des actions de cette liste,
               avec les étapes et les objets qu'elle a envoyés.
Le micro passe par la même compréhension que le lecteur de cours (`question_eleve.comprendre` : MoulSot, Gemini en secours).
"""
from __future__ import annotations

import json
import re
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.dependencies import get_current_student

router = APIRouter(prefix="/labo", tags=["labo"])

ACTIONS = ("demo", "etape", "objet", "vue", "evaluation", "reset", "aucune")


class Objet(BaseModel):
    nom: str = Field(..., max_length=40)
    libelle: str = Field("", max_length=80)
    actions: list[str] = Field(default_factory=list, max_length=12)


class QuestionLabo(BaseModel):
    manip: str = Field(..., max_length=60)
    titre: str = Field("", max_length=200)
    question: str = Field("", max_length=1500)
    audio_b64: Optional[str] = None
    fiche: dict[str, Any] = Field(default_factory=dict)
    etat: str = Field("", max_length=6000)
    etapes: list[str] = Field(default_factory=list, max_length=40)
    objets: list[Objet] = Field(default_factory=list, max_length=40)
    historique: list[dict[str, str]] = Field(default_factory=list, max_length=8)


_SYSTEME = ("Tu es le professeur de physique-chimie et de SVT de Moalim, dans un labo virtuel 3D du 2e Bac PC BIOF (Maroc). "
            "Tu réponds uniquement en JSON valide.")


def _court(o: Any, n: int) -> str:
    s = o if isinstance(o, str) else json.dumps(o, ensure_ascii=False)
    return s[:n]


def prompt_labo(body: QuestionLabo, question: str) -> str:
    etapes = "\n".join(f"  {i + 1}. {k}" for i, k in enumerate(body.etapes[:40]))
    objets = "\n".join(f"  - {o.nom} ({o.libelle}) : " + " | ".join(f"{j}: {a}" for j, a in enumerate(o.actions[:12]))
                       for o in body.objets[:40])
    hist = "\n".join(f"  {h.get('qui', '?')}: {_court(h.get('texte', ''), 300)}" for h in body.historique[-6:])
    return f"""Manip : {body.titre or body.manip}
Fiche de la manip (programme officiel, rien hors de ce cadre) :
{_court(body.fiche, 6000)}

État actuel de la paillasse, lu au moment de la question (étape du guide, tableau de l'élève avec ses valeurs, derniers gestes et lectures, grandeurs) :
{body.etat or "inconnu"}
Étapes de la démonstration :
{etapes or "  (aucune)"}
Objets de la paillasse et leurs actions possibles maintenant (numéro: action) :
{objets or "  (aucun)"}
Échanges précédents :
{hist or "  (aucun)"}

Question de l'élève : « {question} »

Réponds comme un bon professeur : court (3 phrases au plus), juste, en t'appuyant sur les valeurs réellement lues sur la paillasse et notées par l'élève quand la question les concerne (cite-les, dis si elles sont cohérentes ; ne donne pas la réponse d'un calcul que l'élève doit faire, guide-le ; les « grandeurs de la paillasse » contiennent aussi des valeurs vraies cachées que l'élève doit trouver lui-même (seuil, durées, concentration…) : ne les révèle jamais, sers-t'en seulement pour juger ses mesures), dans le cadre du programme de 2e Bac PC BIOF et de cette
manip. Si la question sort de la manip ou du programme, dis-le gentiment en une phrase et ramène à l'expérience. Pour faire
comprendre, MONTRE sur la paillasse quand c'est utile : rejoue la démonstration, montre une étape, utilise un objet, cadre
une vue ; propose l'évaluation finale si l'élève dit avoir compris ou le demande.

Réponds UNIQUEMENT avec ce JSON :
{{"parole": "<ta réponse dite par la voix : darija marocaine simple en lettres arabes ; mots techniques du programme, nombres (en toutes lettres), unités et formules en français en lettres latines ; jamais un nombre en darija à côté d'un mot français ; pas de chiffres ni de symboles>",
 "ecrit": "<la même réponse en français simple, avec les formules écrites normalement (chiffres et symboles permis)>",
 "actions": [<0 à 3 actions, dans l'ordre, parmi :
   {{"type": "demo"}} (rejouer toute la démonstration),
   {{"type": "etape", "n": <numéro d'étape de la liste>}} (montrer cette étape de la démonstration),
   {{"type": "objet", "nom": "<nom d'objet de la liste>", "action": <numéro d'action de cet objet>}} (faire ce geste),
   {{"type": "objet", "nom": "<nom d'objet>"}} (montrer l'objet et ses usages),
   {{"type": "evaluation"}} (lancer l'évaluation finale),
   {{"type": "reset"}} (remettre la paillasse à zéro)>]}}"""


def reponse_depuis(texte: str, body: QuestionLabo) -> Optional[dict]:
    m = re.search(r"\{.*\}", texte or "", re.S)
    if not m:
        return None
    try:
        d = json.loads(m.group(0))
    except json.JSONDecodeError:
        return None
    parole, ecrit = str(d.get("parole") or "").strip(), str(d.get("ecrit") or "").strip()
    if not parole and not ecrit:
        return None
    noms = {o.nom: o for o in body.objets}
    actions = []
    for a in d.get("actions") or []:
        if not isinstance(a, dict) or a.get("type") not in ACTIONS or a.get("type") == "aucune":
            continue
        t = a["type"]
        if t == "etape":
            try:
                n = int(a.get("n"))
            except (TypeError, ValueError):
                continue
            if 1 <= n <= len(body.etapes):
                actions.append({"type": "etape", "n": n})
        elif t == "objet":
            o = noms.get(str(a.get("nom")))
            if not o:
                continue
            act = a.get("action")
            if isinstance(act, int) and 0 <= act < len(o.actions):
                actions.append({"type": "objet", "nom": o.nom, "action": act})
            else:
                actions.append({"type": "objet", "nom": o.nom})
        else:
            actions.append({"type": t})
    return {"parole": parole or ecrit, "ecrit": ecrit or parole, "actions": actions[:3]}


@router.post("/question")
async def question(body: QuestionLabo, student: dict = Depends(get_current_student)):
    from app.services import question_eleve as qe
    from app.services.llm_service import llm_service

    if body.audio_b64 and len(body.audio_b64) > 3_000_000:
        raise HTTPException(413, "Enregistrement trop long : une minute au plus.")
    compris = await qe.comprendre(body.question, body.audio_b64, None, "")
    q = (compris.get("texte") or compris.get("transcription") or "").strip()
    if not q:
        raise HTTPException(409, "Je n'ai rien entendu : réessaie ou écris ta question.")
    sid = str(student.get("id") or "")
    for _ in range(2):
        try:
            texte = await llm_service.chat(messages=[{"role": "user", "content": prompt_labo(body, q)}], system_prompt=_SYSTEME,
                                           temperature=0.4, max_tokens=900, student_id=None if sid.startswith("public-") else sid or None,
                                           session_type="labo")
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM indisponible : {e}") from e
        r = reponse_depuis(texte, body)
        if r:
            return {**r, "question_comprise": q}
    raise HTTPException(status_code=502, detail="Réponse du tuteur inutilisable")
