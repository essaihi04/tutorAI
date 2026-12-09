import re
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.services.voix_d_avance import VoixDAvance
from app.dependencies import get_current_student
from app.schemas.course_player import (
    CourseIntentResolveRequest,
    CourseProgressUpdate,
    SlideAttemptCreate,
    SlideAttemptFeedback,
)
from app.services.course_player_service import course_player_service
from app.services.subject_access_service import subject_access_service


router = APIRouter(prefix="/course-player", tags=["course-player"])


def _deck_ids(deck: dict) -> tuple[set[str], set[str]]:
    activity_ids: set[str] = set()
    slide_ids: set[str] = set()
    for activity in deck.get("activities") or []:
        activity_ids.add(str(activity.get("id") or ""))
        for slide in activity.get("slides") or []:
            slide_ids.add(str(slide.get("id") or ""))
    return activity_ids, slide_ids


async def _authorised_deck(student: dict, lesson_id: str, deck_id: str) -> dict:
    if not subject_access_service.is_lesson_allowed(student, lesson_id):
        raise HTTPException(status_code=403, detail="Cette leçon n'est pas incluse dans votre accès")
    deck = await course_player_service.get_deck(lesson_id)
    if not deck or str(deck.get("id")) != str(deck_id):
        raise HTTPException(status_code=404, detail="Cours introuvable pour cette leçon")
    return deck


@router.post("/resolve")
async def resolve_course_intent(
    body: CourseIntentResolveRequest,
    student: dict = Depends(get_current_student),
):
    """Transforme une demande explicite de cours en route chapitre/leçon."""
    return await course_player_service.resolve_course_intent(body.text, student)


@router.get("/catalog")
async def get_course_catalog(student: dict = Depends(get_current_student)):
    """Matières accessibles et cours scénarisés ouvrables avec Moalim."""
    return await course_player_service.get_catalog(student)


@router.get("/lessons/{lesson_id}")
async def get_lesson_deck(lesson_id: str, student: dict = Depends(get_current_student)):
    if not subject_access_service.is_lesson_allowed(student, lesson_id):
        raise HTTPException(status_code=403, detail="Cette leçon n'est pas incluse dans votre accès")
    deck = await course_player_service.get_deck(lesson_id)
    if not deck:
        raise HTTPException(status_code=404, detail="Aucun cours publié pour cette leçon")
    progress = await course_player_service.get_progress(student["id"], str(deck.get("id") or ""))
    return {"deck": deck, "progress": progress}


@router.post("/progress")
async def save_course_progress(
    body: CourseProgressUpdate,
    student: dict = Depends(get_current_student),
):
    deck = await _authorised_deck(student, body.lesson_id, body.deck_id)
    activity_ids, slide_ids = _deck_ids(deck)
    if body.activity_id and body.activity_id not in activity_ids:
        raise HTTPException(status_code=400, detail="Activité étrangère à ce cours")
    if body.slide_id and body.slide_id not in slide_ids:
        raise HTTPException(status_code=400, detail="Diapositive étrangère à ce cours")
    persisted = await course_player_service.save_progress(student["id"], body.model_dump())
    if body.status == "completed":
        await course_player_service.mark_lesson_complete(student["id"], body.lesson_id)
    return {"saved": True, "persisted": persisted}


@router.post("/attempts", response_model=SlideAttemptFeedback)
async def save_slide_attempt(
    body: SlideAttemptCreate,
    student: dict = Depends(get_current_student),
):
    payload = body.model_dump()
    deck = await _authorised_deck(student, body.lesson_id, body.deck_id)
    _, slide_ids = _deck_ids(deck)
    if body.slide_id not in slide_ids:
        raise HTTPException(status_code=400, detail="Diapositive étrangère à ce cours")
    is_correct, feedback, should_requeue = await course_player_service.evaluate_attempt(payload)
    await course_player_service.save_attempt(student["id"], payload, is_correct, feedback)
    return SlideAttemptFeedback(
        is_correct=is_correct,
        feedback=feedback,
        should_requeue=should_requeue,
    )


def _compte(student: dict) -> Optional[str]:
    """L'identifiant à donner au suivi des tokens : aucun pour un visiteur de la page publique (pas de compte)."""
    sid = str(student.get("id") or "")
    return None if not sid or sid.startswith("public-") else sid


class SimReactionRequest(BaseModel):
    """L'élève a manipulé lui-même la simulation de la diapositive (mode concentration)."""
    mode: Literal["interpreter", "corriger"] = "interpreter"
    diapo: dict = Field(default_factory=dict)          # {title, speech}
    avant: dict = Field(default_factory=dict)          # état de la simulation avant son geste
    apres: dict = Field(default_factory=dict)          # état après (nouveau résultat)
    historique: list[dict] = Field(default_factory=list)   # [{type, correct}] des questions de cette diapositive
    question: dict = Field(default_factory=dict)       # mode « corriger » : la question directe posée
    reponse: str = Field(default="", max_length=600)


@router.post("/sim-reaction")
async def simulation_reaction(body: SimReactionRequest, student: dict = Depends(get_current_student)):
    """Interprète le nouveau résultat de l'élève et pose une question, ou corrige une réponse directe.

    Le texte dit (`parole`) part ensuite à la voix (`/tts/speak`) : l'élève reste sur la même diapositive.
    """
    from app.services import simulation_reaction as sr
    from app.services.llm_service import llm_service

    systeme = "Tu es un professeur de physique bienveillant et exigeant. Tu réponds uniquement en JSON valide."
    if body.mode == "corriger":
        prompt = sr.prompt_correction(body.diapo, body.question, body.reponse)
        genre = None
    else:
        prompt, genre = sr.prompt_interpretation(body.diapo, body.avant, body.apres, body.historique[-6:])
    for _ in range(2):                                  # une seconde chance si le JSON est inutilisable
        try:
            texte = await llm_service.chat(messages=[{"role": "user", "content": prompt}], system_prompt=systeme,
                                           temperature=0.5, max_tokens=700 if genre is None else 1800, student_id=_compte(student),
                                           session_type="course_player")
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM indisponible : {e}") from e
        resultat = sr.correction_depuis(texte) if genre is None else sr.reaction_depuis(texte, genre)
        if resultat:
            return resultat
    raise HTTPException(status_code=502, detail="Réponse du LLM inutilisable")


class AnswerReactionRequest(BaseModel):
    """Une réponse de l'élève à une question ou un exercice de la diapositive (mode concentration)."""
    diapo: dict = Field(default_factory=dict)          # {title, speech}
    question: dict = Field(default_factory=dict)       # {type, enonce, choix?, bonne?, attendu?}
    reponse: str = Field(default="", max_length=4000)
    tentative: int = Field(default=1, ge=1, le=5)
    verdict: Optional[bool] = None                     # connu quand la clé est dans l'exercice


@router.post("/answer-reaction")
async def answer_reaction(body: AnswerReactionRequest, student: dict = Depends(get_current_student)):
    """Juge (si la clé n'est pas connue) et réagit à la réponse, comme un prof : indice d'abord, réponse au 2e essai."""
    from app.services import reponse_eleve
    from app.services.llm_service import llm_service

    prompt = reponse_eleve.prompt_reponse(body.diapo, body.question, body.reponse, body.tentative, body.verdict)
    for _ in range(2):
        try:
            texte = await llm_service.chat(messages=[{"role": "user", "content": prompt}],
                                           system_prompt="Tu es un professeur bienveillant et exigeant. Tu réponds uniquement en JSON valide.",
                                           temperature=0.4, max_tokens=900, student_id=_compte(student),
                                           session_type="course_player",
                                           model=reponse_eleve.MODELE_NOTATION if body.question.get("bareme") else None)
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM indisponible : {e}") from e
        resultat = reponse_eleve.reaction_reponse(texte, body.verdict, body.question, body.reponse)
        if resultat:
            return resultat
    raise HTTPException(status_code=502, detail="Réponse du LLM inutilisable")


class AcquisEvent(BaseModel):
    """Une réponse de l'élève à une question du cours, avec la méthode d'explication (skill `suivi-des-acquis`)."""
    deck_id: Optional[str] = None
    slide_id: str
    slide_title: str = ""
    cle: str = "q"
    type: str = "qcm"
    enonce: str = Field(default="", max_length=500)
    reponse: str = Field(default="", max_length=500)
    tentative: int = Field(default=1, ge=1, le=5)
    correct: Optional[bool] = None
    #: l'élève a passé la question (bouton « Passer », avec `correct: null`) : ni réussie ni une erreur, pas acquise
    passee: bool = False
    reaction_preparee: bool = False
    competence_ids: list[str] = Field(default_factory=list)
    methodes: dict = Field(default_factory=dict)


@router.post("/acquis")
async def enregistrer_acquis(body: AcquisEvent, student: dict = Depends(get_current_student)):
    from app.services import suivi_acquis
    e = body.model_dump()
    if not e["competence_ids"] and e.get("deck_id"):
        deck = suivi_acquis.charger_deck(e["deck_id"])
        if deck:
            e["competence_ids"] = suivi_acquis.competences_du_cours(deck)[1].get(e["slide_id"], [])
    suivi_acquis.enregistrer(str(student["id"]), e)
    return {"ok": True}


@router.get("/acquis/{deck_id}")
async def bilan_acquis(deck_id: str, student: dict = Depends(get_current_student)):
    """Le bilan de l'élève sur ce cours : statut, trajet et méthodes par compétence, lacunes à reprendre."""
    from app.services import suivi_acquis
    deck = suivi_acquis.charger_deck(deck_id) or {}
    b = suivi_acquis.bilan(suivi_acquis.lire(str(student["id"]), deck_id), deck)
    return {**b, "lacunes": suivi_acquis.lacunes(b), "bloc_prompt": suivi_acquis.bloc_prompt(b, deck.get("title", ""))}


class StatsEvent(BaseModel):
    """Lecture d'un cours : ouverture, temps passé (par diapositive) ou lecture terminée (services/stats_cours.py)."""
    deck_id: str = Field(min_length=1, max_length=120)
    type: Literal["ouverture", "temps", "terminaison"]
    slide_id: str = Field(default="", max_length=160)
    secondes: int = Field(default=0, ge=0, le=600)


@router.post("/stats")
async def enregistrer_stats(body: StatsEvent, student: dict = Depends(get_current_student)):
    from app.services import stats_cours
    if _compte(student):
        stats_cours.noter(str(student["id"]), body.deck_id, body.type, body.slide_id, body.secondes)
    return {"ok": True}


@router.get("/tableau-de-bord")
async def tableau_de_bord(student: dict = Depends(get_current_student)):
    """Par cours : lectures, temps, diapositives vues et compétences (acquises, partielles, à revoir, restantes)."""
    from app.services import stats_cours
    return {"cours": stats_cours.tableau(str(student["id"]))}


@router.get("/profil")
async def profil_eleve(student: dict = Depends(get_current_student)):
    """Le profil d'apprentissage de l'élève pour toute la plateforme : global, par cours, et `a_faire` (exercices,
    cours à entendre, éléments à apprendre, dans l'ordre) ; `bloc_prompt` : le même en texte pour un tuteur."""
    from app.services import profil_eleve as pe
    p = pe.profil(str(student["id"]))
    return {**p, "bloc_prompt": pe.bloc_prompt(p)}


class ReglagesPlanning(BaseModel):
    """Le rendez-vous de l'élève : jours (0 = lundi), heure, durée, poids par matière, où en est sa classe."""
    jours: Optional[list[int]] = None
    heure: Optional[int] = Field(default=None, ge=5, le=23)
    minutes: Optional[int] = Field(default=None, ge=15, le=90)
    poids: dict[str, float] = Field(default_factory=dict)
    classe: dict[str, str] = Field(default_factory=dict)
    coupe: Optional[bool] = None
    #: la liste complète des contrôles à venir : [{matiere, date, cours: [...]}] ([] = plus aucun)
    controles: Optional[list[dict]] = None


class DemandePlanning(BaseModel):
    demande: str = Field(min_length=2, max_length=500)


@router.get("/planning")
async def planning_eleve_lire(mois: str = "", student: dict = Depends(get_current_student)):
    """Le cours du soir : réglages, matières et position de la classe, séance du jour, sept prochains jours, et le
    calendrier du mois demandé (`?mois=2026-12`, le mois en cours par défaut)."""
    from app.services import planning_eleve as pl
    return pl.planning(str(student["id"]), mois=mois[:7])


@router.post("/planning")
async def planning_eleve_regler(body: ReglagesPlanning, student: dict = Depends(get_current_student)):
    from app.services import planning_eleve as pl
    pl.enregistrer(str(student["id"]), {k: v for k, v in body.model_dump().items()
                                        if v is not None and (k == "controles" or v not in ({}, []))})
    return pl.planning(str(student["id"]))


@router.post("/planning/ia")
async def planning_eleve_ia(body: DemandePlanning, student: dict = Depends(get_current_student)):
    """L'élève dit ce qu'il veut avec ses mots ; l'IA règle le planning (réglages bornés et vérifiés, rien d'autre)."""
    from app.services import planning_eleve as pl, profil_eleve
    from app.services.llm_service import llm_service
    sid = str(student["id"])
    profil = profil_eleve.profil(sid)
    p = pl.planning(sid, profil=profil)
    prompt = pl.prompt_ajustement(p, body.demande, profil.get("resume"))
    resultat = None
    for _ in range(2):
        try:
            texte = await llm_service.chat(messages=[{"role": "user", "content": prompt}],
                                           system_prompt="Tu règles un planning d'études. Tu réponds uniquement en JSON valide.",
                                           temperature=0.2, max_tokens=400, student_id=_compte(student),
                                           session_type="course_player")
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM indisponible : {e}") from e
        resultat = pl.reglages_depuis_ia(texte)
        if resultat:
            break
    if not resultat:
        raise HTTPException(status_code=502, detail="Réglage illisible")
    if resultat["changements"]:
        pl.enregistrer(sid, resultat["changements"], source="ia", explication=resultat["explication"])
    return {**pl.planning(sid), "explication": resultat["explication"], "change": bool(resultat["changements"])}


@router.get("/accueil-libre")
async def accueil_libre(student: dict = Depends(get_current_student)):
    """Les questions de l'accueil du mode libre, tirées des lacunes de l'élève (examen, exercice, cours, autre)."""
    from app.services import accueil_libre as al
    suggestions = al.suggestions(str(student["id"]))
    try:
        c = al.continuite(str(student["id"]))
    except Exception:  # noqa: BLE001
        c = {"suite": None, "seances": []}
    if c["suite"]:
        suggestions = [c["suite"], *[s for s in suggestions if s.get("source") != "autre"]][:4] or [c["suite"]]
    return {"suggestions": suggestions, "seances": c["seances"]}


@router.get("/seances-libres")
async def seances_libres(student: dict = Depends(get_current_student)):
    """(08/12/2026) Les séances du mode libre gardées dans la mémoire de l'élève : date, notions, bilan."""
    from app.services import seances_libres as sl, suivi_acquis
    return {"seances": sl.seances(suivi_acquis.lire(str(student["id"])))}


class ReexplicationRequest(BaseModel):
    """Une réponse fausse : le tuteur réexplique autrement et pose une question jumelle (cycle 1 à 3)."""
    deck_id: Optional[str] = None
    slide_id: str = ""
    title: str = ""
    speech: str = Field(default="", max_length=3000)
    question: dict = Field(default_factory=dict)
    reponses_fausses: str = Field(default="", max_length=600)
    cycle: int = Field(default=1, ge=1, le=3)
    methodes_essayees: list[str] = Field(default_factory=list)
    moments: dict = Field(default_factory=dict)
    reperes: dict = Field(default_factory=dict)


@router.post("/reexplication")
async def reexplication(body: ReexplicationRequest, student: dict = Depends(get_current_student)):
    from app.services import reexplication as rx, suivi_acquis
    from app.services.llm_service import llm_service

    ctx = body.model_dump()
    try:   # ce qui marche avec cet élève, d'après son suivi
        evs = suivi_acquis.lire(str(student["id"]), body.deck_id) if body.deck_id else []
        deck = suivi_acquis.charger_deck(body.deck_id or "") or {}
        ctx["methodes_qui_marchent"] = [suivi_acquis.NOMS_METHODES.get(m, m) for m in suivi_acquis.bilan(evs, deck)["methodes_qui_marchent"][:4]] if evs else []
    except Exception:  # noqa: BLE001
        ctx["methodes_qui_marchent"] = []
    prompt, n = rx.prompt_reexplication(ctx)
    for _ in range(2):
        try:
            texte = await llm_service.chat(messages=[{"role": "user", "content": prompt}],
                                           system_prompt="Tu es un professeur de physique bienveillant et exigeant. Tu réponds uniquement en JSON valide.",
                                           temperature=0.6, max_tokens=900, student_id=_compte(student), session_type="course_player")
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM indisponible : {e}") from e
        r = rx.reexplication_depuis(texte, ctx, n)
        if r:
            return r
    raise HTTPException(status_code=502, detail="Réponse du LLM inutilisable")


class TranscrireRequest(BaseModel):
    """L'élève vient de parler au micro : on lui montre tout de suite ce qui a été compris, avant d'envoyer."""
    audio_b64: str = Field(..., min_length=10, max_length=6_000_000)


@router.post("/transcrire")
async def transcrire(body: TranscrireRequest, student: dict = Depends(get_current_student)):
    """MoulSot v4 (kernel de la voix), Gemini en secours. Le texte revient dans le champ de la question : l'élève
    voit si la transcription est juste, la corrige s'il le faut, puis l'envoie (9 novembre 2026)."""
    from app.services import question_eleve as qe

    compris = await qe.comprendre("", body.audio_b64, None, "image/png")
    if not compris["transcription"]:
        from app.services.kaggle_tts import pilote
        pilote.besoin_de_voix("stt")
        # 409 et pas 503 : main.py remplace le texte de toute réponse 5xx par « Erreur interne du service ».
        raise HTTPException(status_code=409, detail="Le micro se prépare (la reconnaissance vocale démarre, une à trois minutes). Réessaie dans un instant, ou écris ta question.")
    return {"texte": compris["transcription"]}


class OcrReponseRequest(BaseModel):
    """La photo de la feuille de l'élève (sa réponse ou sa question) : lue, puis montrée dans le champ AVANT tout envoi."""
    image_b64: str = Field(..., min_length=10, max_length=8_000_000)
    image_mime: str = "image/jpeg"
    deck_id: Optional[str] = None
    title: str = Field(default="", max_length=300)
    lead: str = Field(default="", max_length=500)
    matiere: str = Field(default="", max_length=60)
    chapitre: str = Field(default="", max_length=300)
    # la question à laquelle il répond ; 1500 : toutes les questions d'un exercice photographié en une fois (27/11/2026)
    enonce: str = Field(default="", max_length=1500)
    #: les mots, symboles et grandeurs du sujet (comme le mode classe), quand la question n'est pas dans un cours
    vocabulaire: str = Field(default="", max_length=2000)


def matiere_du_cours(deck_id: str, deck: Optional[dict]) -> str:
    """physique / chimie / math / svt, d'après le cours (son champ `subject`, sinon le préfixe de son id)."""
    sujet = str((deck or {}).get("subject") or (deck or {}).get("matiere") or "").lower()
    cle = f"{sujet} {deck_id or ''}".lower()
    if "chim" in cle or cle.startswith("chem"):
        return "chimie"
    if "math" in cle:
        return "math"
    if "svt" in cle or "bio" in cle:
        return "svt"
    return "physique"


def contexte_ocr(body: OcrReponseRequest, deck: Optional[dict]) -> tuple[str, str]:
    """(matière, contexte) donnés à la correction de l'OCR : la diapositive, le chapitre, la notation à rendre."""
    matiere = body.matiere.strip() or matiere_du_cours(body.deck_id or "", deck)
    chapitre = body.chapitre.strip() or str((deck or {}).get("title") or "")
    lignes = [
        "C'est la photo de la feuille d'un élève de 2e Bac PC BIOF (Maroc) : sa réponse ou sa question, écrite à la main.",
        f"Matière : {matiere}." + (f" Chapitre : {chapitre}." if chapitre else ""),
        f"Diapositive : « {body.title} »" + (f" — {body.lead}" if body.lead else "") + "." if body.title else "",
        f"Question posée : {body.enonce}" if body.enonce else "",
        "Normalise les symboles, les unités et la notation comme ce chapitre les écrit : lettres grecques en Unicode (λ, τ, θ, ω, Δ, µ),"
        " exposants et indices en Unicode (m·s⁻¹, 10⁻³, x², y_M devient yM), flèches de réaction (→, ⇌), unités du SI (Hz, m, s, Ω, °C).",
        "Jamais de LaTeX ni de signe $. Garde les mots de l'élève, sa langue (français ou darija) et son raisonnement :"
        " ne corrige NI ses erreurs de physique NI ses résultats, ne complète rien, n'ajoute aucune explication.",
        "Pour un QCM ou un vrai/faux, garde le repère de chaque proposition (a, b, c…) et la lettre ou le mot choisi (A, B, vrai, faux).",
        (f"Mots, symboles et grandeurs de ce sujet : {vocabulaire}" if (vocabulaire := mots_du_sujet(body, deck)) else ""),
        # 27/11/2026 : mêmes règles de lecture que l'évaluation du prof en classe (`public_classe.contexte_lecture`)
        "Écriture difficile : l'élève écrit avec ces mots-là. Quand des lettres se ressemblent (P/Q/D, B/8/b/6, l/1/I, O/0, "
        "u/v, n/r/h, a/o, S/5, Z/2, g/9, t/+, x/×), choisis la lecture qui a un sens dans ce sujet. "
        "Mais un mot nettement écrit reste tel quel, même faux : tu lis, tu ne corriges pas.",
        "Rends le texte lu, prêt à être relu par l'élève, et pour chaque dessin (courbe, histogramme, schéma, tableau…) son bloc [Dessin de l'élève : …].",
    ]
    return matiere, "\n".join(x for x in lignes if x)


_CLES_IGNOREES = {"type", "audio", "speech_text", "enonce_dit", "url", "id", "image", "simulation", "pointage", "concentration"}


def _textes(x, sortie: list[str]) -> None:
    if isinstance(x, str):
        sortie.append(x)
    elif isinstance(x, dict):
        for k, v in x.items():
            if k not in _CLES_IGNOREES:
                _textes(v, sortie)
    elif isinstance(x, list):
        for v in x:
            _textes(v, sortie)


def mots_du_sujet(body: OcrReponseRequest, deck: Optional[dict]) -> str:
    """Les mots de la question (énoncé, choix, réponse attendue), comme `motsDuSujet` du mode classe : pour lire une
    écriture difficile. La question est retrouvée dans le cours par son énoncé, sinon par le titre de sa diapositive."""
    sources = [body.title, body.lead, body.enonce, body.vocabulaire]
    cible = " ".join(body.enonce.split())
    titre = " ".join(body.title.split())

    def chercher(x) -> None:
        if isinstance(x, dict):
            textes = {" ".join(v.split()) for v in x.values() if isinstance(v, str)}
            if cible and cible in textes:            # l'objet question / exercice lui-même
                _textes(x, sources)
                return
            if titre and " ".join(str(x.get("title") or "").split()) == titre and x.get("question"):
                _textes(x.get("question"), sources)  # la diapositive : seulement sa question
            for v in x.values():
                chercher(v)
        elif isinstance(x, list):
            for v in x:
                chercher(v)

    if deck and (cible or titre):
        chercher(deck)
    vus: set[str] = set()
    mots: list[str] = []
    for m in re.split(r"[\s,;:.!?«»\"“”()\[\]]+", " ".join(sources)):
        t = m.strip("'’")
        if len(t) < 2 or re.fullmatch(r"\d+([.,]\d+)?", t) or t.lower() in vus:
            continue
        vus.add(t.lower())
        mots.append(t)
    return " ".join(mots)[:1900]


@router.post("/ocr-reponse")
async def ocr_reponse(body: OcrReponseRequest, student: dict = Depends(get_current_student)):
    """« 📷 Photo » : Claude lit la photo (Mistral OCR + DeepSeek en secours, `ocr_service`) avec le contexte de la
    diapositive et les règles de lecture de l'évaluation du prof en classe. Le texte revient dans
    le champ ; l'élève le corrige à la main avant d'envoyer (10 novembre 2026) — jamais d'envoi automatique."""
    from app.services import suivi_acquis
    from app.services.ocr_service import extract_text_from_image

    deck = suivi_acquis.charger_deck(body.deck_id) if body.deck_id else None
    matiere, contexte = contexte_ocr(body, deck)
    try:
        r = await extract_text_from_image(body.image_b64, body.image_mime or "image/jpeg", correct_math=True,
                                          subject=matiere, contexte=contexte)
    except Exception:  # noqa: BLE001
        r = {}
    texte = str(r.get("text") or r.get("markdown") or "").strip()
    texte = re.sub(r"\$+", "", texte)[:4000]
    if not texte:
        # 422 et pas 5xx : main.py remplace le texte de toute réponse 5xx par « Erreur interne du service ».
        raise HTTPException(status_code=422, detail="Je n’ai pas pu lire la photo : prends-la de plus près, bien éclairée, ou écris ta réponse.")
    return {"texte": texte}


class ClavierSuggestionsRequest(BaseModel):
    """La question à réponse libre (ou le « retrouver » d'un bloc) qui vient de s'ouvrir : le clavier veut ses suggestions.
    La réponse attendue est lue dans le cours, jamais reçue d'ici ; `enonce` sert seulement si la question est introuvable."""
    deck_id: str = Field(default="", max_length=120)
    slide_id: str = Field(default="", max_length=120)
    cle: str = Field(default="q", max_length=80)
    enonce: str = Field(default="", max_length=800)
    matiere: str = Field(default="", max_length=40)


async def suggestions_du_clavier(body: ClavierSuggestionsRequest, student_id: Optional[str] = None, avant_llm=None) -> dict:
    """Celles du cours, sinon du cache, sinon du LLM (`avant_llm()` est appelé juste avant : le plafond du lien libre).
    Jamais bloquant : sans suggestion, `{aides: [], pieges: [], source: "aucune"}`."""
    from app.services import clavier_suggestions as cs, suivi_acquis

    deck = suivi_acquis.charger_deck(body.deck_id) if body.deck_id else None
    matiere = matiere_du_cours(body.deck_id, deck) if deck else (body.matiere.strip().lower() or matiere_du_cours(body.deck_id, None))
    d = cs.preparer(deck, body.deck_id, body.slide_id, body.cle or "q", body.enonce, matiere)
    if d is None:
        return {"aides": [], "pieges": [], "source": "aucune"}
    pretes = cs.deja_pretes(d)
    if pretes is not None:
        return pretes
    if avant_llm is not None:
        avant_llm()
    return await cs.generer(d, student_id)


@router.post("/clavier-suggestions")
async def clavier_suggestions(body: ClavierSuggestionsRequest, student: dict = Depends(get_current_student)):
    """Les touches proposées en haut du clavier scientifique pour CET exercice : des aides justes et des pièges
    plausibles, jamais la réponse attendue ni une relation complète (12 novembre 2026)."""
    return await suggestions_du_clavier(body, _compte(student))


class QuestionEleveRequest(BaseModel):
    """L'élève lève la main pendant le cours : question écrite, dite au micro (audio en base64) ou image (base64)."""
    deck_id: Optional[str] = None
    slide_id: str = ""
    title: str = ""
    speech: str = Field(default="", max_length=3000)
    ce_qui_se_voit: str = Field(default="", max_length=1500)
    texte: str = Field(default="", max_length=1500)
    audio_b64: Optional[str] = Field(default=None, max_length=6_000_000)
    image_b64: Optional[str] = Field(default=None, max_length=8_000_000)
    image_mime: str = "image/png"
    moments: dict = Field(default_factory=dict)
    reperes: dict = Field(default_factory=dict)
    reglages: dict = Field(default_factory=dict)       # command_schema.set_parameters de la simulation affichée
    # 09/12/2026 : les derniers échanges de cette diapositive ({eleve, tuteur}), pour ne pas redire la même chose
    historique: list[dict] = Field(default_factory=list, max_length=8)


_SYSTEME_QUESTION = "Tu es un professeur bienveillant et exigeant. Tu réponds uniquement en JSON valide."
_AUTRES_COURS: dict = {"quand": -1e9, "liste": []}


def autres_cours(deck_id: str, deck: Optional[dict]) -> list[str]:
    """Les titres (et alias) des AUTRES cours : pour refuser « شرح ليا Limites et continuité » pendant les suites.
    Relus au plus toutes les 60 s ; jamais bloquant."""
    import time
    from app.services import suivi_acquis
    try:
        if time.monotonic() - _AUTRES_COURS["quand"] > 60:
            liste = []
            for p in suivi_acquis._fichiers_des_cours():
                m = suivi_acquis._cours_du_fichier(p)
                if isinstance(m, dict) and m.get("id") and m.get("title"):
                    liste.append((str(m.get("id")), str(m.get("stable_id") or ""), str(m["title"]),
                                  [str(a) for a in (m.get("intent_aliases") or []) if isinstance(a, str)]))
            _AUTRES_COURS.update(quand=time.monotonic(), liste=liste)
    except Exception:  # noqa: BLE001
        return []
    moi = {str((deck or {}).get("id") or ""), str((deck or {}).get("stable_id") or ""), str(deck_id or "")} - {""}
    mon_titre = str((deck or {}).get("title") or "")
    vus, out = set(), []
    for cid, stable, titre, alias in _AUTRES_COURS["liste"]:
        if cid in moi or stable in moi or titre == mon_titre or titre in vus:
            continue
        vus.add(titre)
        out.append(titre)
    return out


_TERMES_DES_COURS: dict = {"quand": -1e9, "par_cours": {}}
_TERME = re.compile(r"[A-Za-zÀ-ÿœŒ]{6,}")


#: les mots de la classe, qui ne nomment aucune notion (six premières lettres)
_GENERIQUES = {m[:6] for m in (
    "schéma schema figure tableau courbe graphe graphique exercice exercices exemple exemples question questions "
    "national nationale examen formule formules relation définition definition méthode methode calcul calculer "
    "résultat resultat correction corrigé simulation diapositive rappel rappels résumé resume cahier chapitre "
    "leçon partie notion réponse reponse expliquer explique réexpliquer simplement comprendre compris pourquoi "
    "comment montrer montre donner donne valeur valeurs unité unites mesure mesures étape etapes application "
    "conclusion introduction activité activite document documents professeur physique chimie mathématiques maths").split()}


def _termes(texte: str) -> set:
    return {m.lower()[:6] for m in _TERME.findall(texte or "")} - _GENERIQUES


def terme_d_un_autre_cours(demande: str, deck_id: str, deck: Optional[dict]) -> str:
    """Un terme de la demande qui est dans les TITRES d'un autre cours et nulle part dans celui-ci (« la mitose »
    pendant les suites, « le dipôle RC » pendant la glycolyse) : la question est hors de ce cours. "" sinon.
    Audit du 09/12/2026 : avec la consigne longue, le modèle expliquait une autre matière 3 fois sur 8."""
    import json as _json
    import time
    from app.services import suivi_acquis
    try:
        if time.monotonic() - _TERMES_DES_COURS["quand"] > 60:
            par = {}
            for p in suivi_acquis._fichiers_des_cours():
                m = suivi_acquis._cours_du_fichier(p)
                if not isinstance(m, dict) or not m.get("id"):
                    continue
                slides = [s for a in m.get("activities", []) or [] for s in a.get("slides", []) or []]
                titres = _termes(str(m.get("title") or "") + " " + " ".join(str(s.get("title") or "") for s in slides))
                tout = _termes(_json.dumps([[s.get("title"), s.get("screen_content"), s.get("speech_text")] for s in slides], ensure_ascii=False))
                par[str(m["id"])] = (str(m.get("stable_id") or ""), titres, tout)
            _TERMES_DES_COURS.update(quand=time.monotonic(), par_cours=par)
    except Exception:  # noqa: BLE001
        return ""
    moi = {str((deck or {}).get("id") or ""), str((deck or {}).get("stable_id") or ""), str(deck_id or "")} - {""}
    miens, autres = set(), set()
    for cid, (stable, titres, tout) in _TERMES_DES_COURS["par_cours"].items():
        if cid in moi or stable in moi:
            miens |= tout
        else:
            autres |= titres
    dits = _termes(demande)
    if not miens or dits & miens:          # il nomme aussi un terme de CE cours : au modèle de juger
        return ""
    return next(iter(sorted(dits & autres)), "")


async def relire_le_fond(r: dict, ecrit_diapo: str, demande: str, matiere: str, question_diapo: str, student: dict) -> dict:
    """La relecture de fond par un modèle plus fort (celui de la notation au barème), avant que la réponse parte.
    Coupée par COURS_RELECTURE=0. Jamais bloquante : une erreur ou une relecture illisible laisse la réponse telle quelle."""
    import os
    from app.services import question_eleve as qe, reponse_eleve
    from app.services.llm_service import llm_service
    if os.getenv("COURS_RELECTURE", "1") == "0" or not r.get("parole"):
        return r
    try:
        texte = await llm_service.chat(
            messages=[{"role": "user", "content": qe.prompt_relecture(ecrit_diapo, demande, r, matiere, question_diapo)}],
            system_prompt=qe.RELECTEUR, temperature=0.0, max_tokens=1500, student_id=_compte(student),
            session_type="course_player", model=reponse_eleve.MODELE_NOTATION)
        corrige, erreurs = qe.appliquer_relecture(r, texte)
    except Exception as e:  # noqa: BLE001
        print(f"[Cours][relecture] indisponible : {repr(e)[:160]}")
        return r
    if erreurs:
        print(f"[Cours][relecture] {len(erreurs)} erreur(s) corrigée(s) : {' | '.join(erreurs)[:400]}")
        corrige["relu"] = erreurs
        if corrige.get("gestes"):       # la parole a changé : les instants des gestes aussi
            corrige["gestes"] = qe.avec_instants([{k: v for k, v in g.items() if k != "a_s"} for g in corrige["gestes"]], None, corrige["parole"])
    return corrige


_DEMANDE_EXERCICE = re.compile(r"exercice|exercise|تمرين|تمارين|tmrin|tamrin", re.I)


async def _ecrire_en_flux(llm_service, prompt: str, student: dict, voix: "VoixDAvance") -> str:
    """La réponse JSON du LLM, lue en flux : la voix de « parole » part morceau par morceau pendant l'écriture."""
    texte = ""
    async for morceau in llm_service.chat_stream(messages=[{"role": "user", "content": prompt}], system_prompt=_SYSTEME_QUESTION,
                                                 temperature=0.5, max_tokens=1400, student_id=_compte(student),
                                                 session_type="course_player"):
        texte += morceau
        try:
            voix.nourrir(texte)
        except Exception:  # noqa: BLE001 — la voix d'avance n'est qu'un gain de temps
            voix.coupe = True
    return texte


@router.post("/question-eleve")
async def question_eleve(body: QuestionEleveRequest, student: dict = Depends(get_current_student)):
    """Comprend la question (texte, micro, image), puis le tuteur répond avec le contexte de la diapositive."""
    from app.services import question_eleve as qe
    from app.services.llm_service import llm_service

    # Le micro passe par MoulSot v4 (dans le kernel de la voix), Gemini seulement en secours (9 novembre 2026).
    from app.services import suivi_acquis
    deck = suivi_acquis.charger_deck(body.deck_id or "") if body.deck_id else None
    matiere = matiere_du_cours(body.deck_id or "", deck)
    compris = await qe.comprendre(body.texte, body.audio_b64, body.image_b64, body.image_mime, matiere=matiere)
    if body.audio_b64 and not (compris["texte"] or compris["transcription"] or compris["image_texte"]):
        # Rien d'audible ou reconnaissance pas encore prête (le GPU démarre ~3 min) : on le dit, sans faire parler le LLM.
        from app.services.kaggle_tts import pilote
        pilote.besoin_de_voix("stt")
        # 409 et pas 503 : main.py remplace le texte de toute réponse 5xx par « Erreur interne du service ».
        raise HTTPException(status_code=409, detail="Le micro se prépare (la reconnaissance vocale démarre, une à trois minutes). Réessaie dans un instant, ou écris ta question.")
    ctx = body.model_dump(exclude={"audio_b64", "image_b64"})
    demande = compris["texte"] or compris["transcription"]
    # 09/12/2026 (audit du mode cours) — la sécurité de l'élève d'abord, comme en mode libre : danger = message fixe,
    # humain, sans le modèle ; détresse, insulte, triche, contenu déplacé = une consigne pour ce tour, jamais un cours.
    from app.services import securite_eleve as sec
    signal = sec.evaluer(demande) if demande else None
    securite = ""
    if signal is not None:
        sec.journaliser(str(student.get("id") or ""), signal, "cours")
        if signal.urgent:
            return {**qe.reponse_navigation("lentement"), "action": "", "parole": sec.reponse_urgente("mixed"),
                    "question_comprise": demande, "securite": signal.categorie}
        # Détresse, insulte, triche, contenu déplacé : sa propre consigne, courte — jamais la consigne du cours.
        texte_secu = ""
        try:
            texte_secu = await llm_service.chat(messages=[{"role": "user", "content": qe.prompt_securite(sec.consigne(signal), demande)}],
                                                system_prompt=_SYSTEME_QUESTION, temperature=0.4, max_tokens=300,
                                                student_id=_compte(student), session_type="course_player")
        except Exception as e:  # noqa: BLE001 — la phrase fixe prend le relais
            print(f"[Cours][sécurité] modèle indisponible : {repr(e)[:120]}")
        return {**qe.reponse_securite(texte_secu, signal.categorie), "question_comprise": demande}
    # La conduite du cours (avancer, revenir, rejouer, moins vite) : la page le fait, sans attendre le modèle.
    action = qe.navigation_demandee(demande) if not (body.image_b64 or signal) else None
    if action:
        return {**qe.reponse_navigation(action), "question_comprise": demande}
    ctx["exercice_demande"] = bool(_DEMANDE_EXERCICE.search(demande or ""))
    ctx["demande"] = demande or ""
    # Le plan du cours : pour savoir si la notion vient dans une diapositive suivante (9 novembre 2026).
    plan, idx = qe.plan_du_cours(deck, body.slide_id)
    vide = {"categorie": "hors_cours", "notion": "", "diapo_suivante": None, "parole": "", "ecrit": "", "tableau": [],
            "gestes": [], "exercice": None, "question_comprise": demande}
    if signal is None and not body.image_b64 and demande:
        # « شحال باقي ؟ » : la séance le sait, sans le modèle.
        if qe.duree_demandee(demande):
            duree = qe.reponse_duree(plan, idx)
            if duree:
                return {**duree, "question_comprise": demande}
        # Il cite le titre d'une diapositive qui vient : annoncée, pas expliquée ici.
        nommee = qe.diapo_nommee(demande, plan, idx) if idx >= 0 else -1
        if nommee > idx:
            return {**vide, "categorie": "suivante", "notion": plan[nommee]["title"][:120],
                    "diapo_suivante": {"id": plan[nommee]["id"], "title": plan[nommee]["title"]}}
        # Il demande un AUTRE cours par son titre : hors de ce cours, même dans la même matière.
        autre = qe.autre_cours_nomme(demande, autres_cours(body.deck_id or "", deck), plan) if deck else ""
        if autre:
            return {**vide, "notion": autre[:120]}
        # Un terme d'un AUTRE cours, absent de celui-ci (« la mitose » pendant les suites) : hors de ce cours.
        if deck and terme_d_un_autre_cours(demande, body.deck_id or "", deck):
            return {**vide, "notion": demande[:120]}
        # Une consigne pour le sortir de son rôle : hors du cours, sans le modèle.
        if qe.detournement(demande):
            return {**vide, "notion": "hors du cours"}
        # La télé, quelqu'un qui parle dans la pièce : une phrase fixe, sans le modèle.
        if deck and qe.ressemble_a_du_bruit(demande, qe.vocabulaire_du_cours(deck)):
            return {**vide, "categorie": "conversation", "parole": qe.PAROLE_BRUIT, "bruit": True}
    # 06/12/2026 : ce que le national demande sur les compétences de la diapositive (faits vérifiés, sans invention).
    national, carte = "", None
    try:
        from app.services import carte_national
        if deck:
            cours = str(deck.get("id") or body.deck_id or "")
            cids = [f"{cours}/{c}" for c in suivi_acquis.competences_du_cours(deck)[1].get(body.slide_id or "", [])]
            texte = f"{ctx.get('title') or ''} {compris.get('texte') or compris.get('transcription') or ''}"
            national = carte_national.bloc_prompt(cours, texte, cids)
            carte = (cours, cids) if national else None
            if national and carte_national.demande_de_creation(compris.get("texte") or compris.get("transcription") or ""):
                national += carte_national.bloc_creation(cours, texte, cids)
    except Exception:  # noqa: BLE001
        national = ""
    # Ce qui est ÉCRIT sur la diapositive (et sur celle d'avant qu'il nomme) : la source exacte des valeurs.
    ecrit_diapo = qe.ecrit_de_la_diapo(deck, body.slide_id)
    avant = qe.diapo_nommee(demande or "", plan, idx) if idx >= 0 else -1
    ecrit_avant = qe.ecrit_de_la_diapo(deck, plan[avant]["id"], 1400) if 0 <= avant < idx else ""
    question_diapo = qe.question_de_la_diapo(deck, body.slide_id)
    prompt = qe.prompt_question(ctx, compris, plan, idx, (deck or {}).get("title", ""), national, matiere=matiere,
                                question_diapo=question_diapo, securite=securite,
                                autres_cours=autres_cours(body.deck_id or "", deck) if deck else None,
                                ecrit_diapo=ecrit_diapo, ecrit_avant=ecrit_avant)
    for _ in range(2):
        try:
            # 03/12/2026 : en flux, pour lancer la voix des premières phrases pendant que le reste s'écrit.
            import os
            relue = os.getenv("COURS_RELECTURE", "1") != "0"
            texte = await _ecrire_en_flux(llm_service, prompt, student, VoixDAvance("mixed", ("aucune",) if relue else ("diapo",)))
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM indisponible : {e}") from e
        r = qe.reponse_depuis(texte, ctx, plan, idx)
        if r and carte:
            hors = carte_national.annees_hors_carte(texte, *carte)
            if hors:
                print(f"[Carte national][ALERTE] cours {carte[0]} : années citées hors carte {hors}")
        if r and signal is not None and r["categorie"] != "conversation":
            # un signal de sécurité ne reçoit jamais un cours : sa parole seule, comme une conversation
            r = {**r, "categorie": "conversation", "tableau": [], "gestes": [], "exercice": None, "ecrit": "", "diapo_suivante": None}
            if not r.get("parole"):
                r = None
        if r and r["categorie"] == "diapo":
            r = await relire_le_fond(r, (ecrit_diapo + ("\n" + ecrit_avant if ecrit_avant else "") + national)[:4000],
                                     demande or compris["image_texte"][:300], matiere, question_diapo, student)
        if r:
            if signal is not None:
                r["securite"] = signal.categorie
            return {**r, "question_comprise": compris["texte"] or compris["transcription"] or compris["image_texte"][:300]}
    raise HTTPException(status_code=502, detail="Réponse du LLM inutilisable")


class ExplicationRequest(BaseModel):
    """Une notion de base demandée : le tableau s'efface à la brosse pendant que cette explication se prépare."""
    deck_id: Optional[str] = None
    slide_id: str = ""
    title: str = ""
    speech: str = Field(default="", max_length=3000)
    question: str = Field(default="", max_length=1500)
    notion: str = Field(default="", max_length=200)


@router.post("/question-eleve/explication")
async def question_eleve_explication(body: ExplicationRequest, student: dict = Depends(get_current_student)):
    from app.services import question_eleve as qe
    from app.services.llm_service import llm_service

    from app.services import suivi_acquis
    matiere = matiere_du_cours(body.deck_id or "", suivi_acquis.charger_deck(body.deck_id) if body.deck_id else None)
    prompt = qe.prompt_prerequis(body.model_dump(), body.question or body.notion, body.notion or body.question, matiere)
    for _ in range(2):
        try:
            import os
            texte = await _ecrire_en_flux(llm_service, prompt, student,
                                          VoixDAvance("mixed", ("aucune",) if os.getenv("COURS_RELECTURE", "1") != "0" else None))
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM indisponible : {e}") from e
        r = qe.explication_depuis(texte)
        if r:
            from app.services import suivi_acquis as _sa
            _deck = _sa.charger_deck(body.deck_id) if body.deck_id else None
            return await relire_le_fond(r, qe.ecrit_de_la_diapo(_deck, body.slide_id), body.question or body.notion, matiere,
                                        qe.question_de_la_diapo(_deck, body.slide_id), student)
    raise HTTPException(status_code=502, detail="Réponse du LLM inutilisable")
