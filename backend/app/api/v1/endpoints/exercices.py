"""Partie « Exercices » (22 novembre 2026) : résultats de l'élève et progression croisée cours + exercices."""
from typing import Literal, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.dependencies import get_current_student

router = APIRouter(prefix="/exercices", tags=["exercices"])


class ResultatQuestion(BaseModel):
    """Une réponse notée d'un exercice (dernier essai d'une question)."""
    exercice_id: str = Field(min_length=1, max_length=120)
    cours: str = Field(default="", max_length=120)
    matiere: str = Field(default="", max_length=40)
    niveau: Optional[str] = Field(default=None, max_length=20)
    mode: Literal["exercice", "similaire"] = "exercice"
    question_id: str = Field(min_length=1, max_length=20)
    tentative: int = Field(default=1, ge=1, le=5)
    note: float = Field(default=0, ge=0, le=20)
    sur: float = Field(default=0, ge=0, le=20)
    juste: Optional[bool] = None
    partiel: bool = False
    aides: int = Field(default=0, ge=0, le=10)
    explication: bool = False
    facile: bool = False
    pertes: list[str] = Field(default_factory=list, max_length=8)
    # 08/12/2026 (l'utilisateur : « l'exercice est marqué déjà fait, avec ses réponses qui restent ») : ce que
    # l'élève a écrit et le retour du tuteur sont gardés, et rendus quand il rouvre l'exercice
    reponse: str = Field(default="", max_length=4000)
    retour: str = Field(default="", max_length=2000)


@router.post("/resultat")
async def enregistrer_resultat(body: ResultatQuestion, student: dict = Depends(get_current_student)):
    from app.services import resultats_exercices as rx
    e = body.model_dump()
    # coupée au mot, jamais au milieu (l'élève relit ces lignes dans « Où je perds des points »)
    e["pertes"] = [(t if len(t) <= 200 else t[:199].rsplit(" ", 1)[0] + "…") for t in (str(p).strip() for p in e["pertes"])]
    e["note"] = min(e["note"], e["sur"]) if e["sur"] else e["note"]
    rx.enregistrer(str(student["id"]), e)
    # 06/12/2026 : la réponse entre aussi dans le suivi des acquis, sous les compétences du cours que la question
    # entraîne (câblage de la banque d'exercices) : profil de l'élève, lacunes, tableau de bord, mode libre.
    acquis = 0
    try:
        from app.services import banque_exercices, suivi_acquis
        for ev in banque_exercices.evenements_acquis(e):
            suivi_acquis.enregistrer(str(student["id"]), ev)
            acquis += 1
    except Exception:  # noqa: BLE001 — le résultat de l'exercice est gardé même si le suivi échoue
        pass
    return {"ok": True, "acquis": acquis}


@router.get("/reponses/{exercice_id}")
async def reponses_de_l_exercice(exercice_id: str, student: dict = Depends(get_current_student)):
    """Ce que l'élève a déjà répondu à cet exercice (dernier essai de chaque question) : la page le réaffiche."""
    from app.services import resultats_exercices as rx
    dernier: dict[str, dict] = {}
    for e in rx.lire(str(student["id"])):
        if str(e.get("exercice_id") or "") == exercice_id and e.get("question_id"):
            dernier[f"{e.get('mode') or 'exercice'}:{e['question_id']}"] = e
    champs = ("mode", "question_id", "tentative", "note", "sur", "juste", "partiel", "pertes", "reponse", "retour", "quand")
    return {"exercice_id": exercice_id, "reponses": {k: {c: e.get(c) for c in champs} for k, e in dernier.items()}}


@router.get("/progression")
async def progression(student: dict = Depends(get_current_student)):
    """Notes par exercice, par cours et par matière (cours + exercices), points forts, lacunes, points perdus."""
    from app.services import resultats_exercices as rx
    return rx.progression(str(student["id"]))
