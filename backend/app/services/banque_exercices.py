"""La banque d'exercices du mode libre (06/12/2026, demande de l'utilisateur).

« Ne pas inventer des exercices par DeepSeek : mettre une banque des exercices comme la banque des animations ; le mode
libre la ramène et la câble ; une fois faite, l'exercice est marqué dans le mode Exercices comme fait, et câblé avec le
tableau de bord et les compétences acquises. »

Deux sources, jamais un exercice écrit par le modèle :
  - « exercice comme le bac », « un exercice », « entraîne-moi » → un exercice de la partie Exercices
    (`frontend/public/media/exercices`, relu, avec aides, explication animée, correction, semblable). Le tuteur le
    choisit dans la liste de ce tour : <exercice>ID</exercice>. Il s'ouvre dans la séance (même page que la partie
    Exercices) : les réponses partent dans les mêmes résultats, donc il est marqué fait là-bas aussi ;
  - « exercice du bac », « type bac », « sujet national » → un vrai exercice du national câblé sur la compétence
    (<exam_exercise>, services/examens_cablage.py), comme avant.

Câblage : `backend/data/banque_exercices/cablage.json` range chaque exercice et chaque question sous les compétences de
son cours (« C3 », les mêmes que `competence_ids` des diapositives) ; il porte aussi l'audit (un exercice « bloquant »
n'est jamais servi). Les réponses notées entrent dans le suivi des acquis (`evenements_acquis`), d'où le profil de
l'élève, les lacunes, le tableau de bord.
"""
from __future__ import annotations

import json
import re
import time
from pathlib import Path
from typing import Any, Iterable, Optional

from app.services import resultats_exercices

CABLAGE = Path(__file__).resolve().parents[2] / "data" / "banque_exercices" / "cablage.json"
MANQUES = Path(__file__).resolve().parents[2] / "data" / "banque_exercices_manques.jsonl"
BALISE_EXERCICE = re.compile(r"<exercice>\s*([^<\s]+)\s*</exercice>", re.IGNORECASE)
NIVEAUX = ("facile", "moyen", "difficile")
#: ordre de service selon l'état de l'élève sur l'exercice : commencé d'abord, jamais fait, à revoir, réussi en dernier
RANG_STATUT = {"en_cours": 0, "a_faire": 1, "a_revoir": 2, "moyen": 3, "reussi": 4}
#: le niveau à donner selon l'état de la compétence (suivi des acquis)
NIVEAU_POUR = {"non_acquis": ("facile", "moyen", "difficile"), "partiel": ("moyen", "facile", "difficile"),
               "acquis": ("difficile", "moyen", "facile"), "non_evalue": ("facile", "moyen", "difficile")}

_cache: dict[str, Any] = {"cle": None, "items": {}}


def _mtime(p: Path) -> float:
    try:
        return p.stat().st_mtime
    except OSError:
        return 0.0


def cablage() -> dict:
    try:
        return json.loads(CABLAGE.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}


def items() -> dict[str, dict]:
    """Toute la banque, par identifiant : la fiche de l'index + son câblage (compétences, type bac, audit)."""
    cle = (_mtime(resultats_exercices.INDEX), _mtime(CABLAGE))
    if _cache["cle"] == cle:
        return _cache["items"]
    cab = (cablage().get("exercices") or {})
    out = {}
    for f in resultats_exercices.catalogue():
        c = cab.get(f["id"]) or {}
        cours = f.get("cours") or c.get("cours") or ""
        audit = c.get("audit") or {}
        out[f["id"]] = {
            "id": f["id"], "titre": f.get("titre", f["id"]), "cours": cours, "cours_titre": f.get("cours_titre", ""),
            "matiere": f.get("matiere", ""), "chapitre": f.get("chapitre", ""), "niveau": f.get("niveau", "moyen"),
            "duree_min": f.get("duree_min"), "questions": f.get("questions"), "bareme": f.get("bareme"),
            "competences": [f"{cours}/{x}" for x in (c.get("competences") or [])],
            "par_question": {q: [f"{cours}/{x}" for x in v] for q, v in (c.get("questions") or {}).items()},
            "par_question_similaire": {q: [f"{cours}/{x}" for x in v] for q, v in (c.get("similaire") or {}).items()},
            "type_bac": c.get("type_bac", ""),
            "gravite": audit.get("gravite", "aucun" if c else "non_audite"),
            # un exercice dont l'audit a trouvé une réponse fausse ou un énoncé hors programme n'est jamais servi
            "servable": audit.get("gravite") != "bloquant",
            "_mots": _mots(f"{f.get('titre', '')} {c.get('type_bac', '')} {f.get('cours_titre', '')} {f.get('chapitre', '')}"),
        }
    _cache.update(cle=cle, items=out)
    return out


_VIDES = {"le", "la", "les", "de", "des", "du", "un", "une", "et", "en", "au", "aux", "a", "d", "l", "par", "pour", "sur",
          "dans", "avec", "son", "sa", "ses", "est", "exercice", "exercices", "bac", "comme", "moi", "donne"}


def _mots(t: str) -> set[str]:
    return {m for m in re.findall(r"[a-zà-ÿ0-9]{3,}", str(t or "").lower()) if m not in _VIDES}


def statuts(student_id: str) -> dict[str, dict]:
    """exercice → {statut, acquis, note, sur} d'après les résultats de la partie Exercices."""
    try:
        par = resultats_exercices.par_exercice(resultats_exercices.lire(student_id), resultats_exercices.catalogue())
    except Exception:  # noqa: BLE001
        return {}
    return {k: {"statut": v["statut"], "acquis": v["acquis"], "note": v["exercice"]["note"], "sur": v["exercice"]["sur"],
                "faites": v["exercice"]["faites"], "questions": v["questions"], "pertes": v["exercice"]["pertes"][:4]}
            for k, v in par.items()}


def candidats(competence: str = "", cours: str = "", matiere: str = "", demande: str = "",
              etat_competence: str = "", deja_faits: Optional[dict] = None, n: int = 4,
              deja_ouverts: Iterable[str] = ()) -> list[dict]:
    """Les exercices à proposer ce tour : ceux de la compétence (« deck/C3 ») d'abord, puis ceux du cours, puis ceux
    dont le titre ou le type bac recoupe la demande. Parmi eux : pas encore réussis d'abord, au niveau qui convient à
    l'état de la compétence (non acquise → facile ; partielle → moyen ; acquise → supérieur)."""
    tous = [it for it in items().values() if it["servable"]]
    st = deja_faits or {}
    ordre_niv = NIVEAU_POUR.get(etat_competence or "non_evalue", NIVEAUX)
    m_dem = _mots(demande)
    # 07/12/2026 (campagne) : « donne-moi un autre exercice » rouvrait le même ; ceux déjà ouverts dans la séance
    # passent après tous les autres
    ouverts = set(deja_ouverts or ())

    def note(it: dict) -> tuple:
        if competence and competence in it["competences"]:
            lien = 0 if it["competences"][0] == competence else 1
        elif cours and it["cours"] == cours:
            lien = 2
        elif m_dem and len(m_dem & it["_mots"]) >= 2 and (not matiere or it["matiere"] == matiere):
            lien = 3
        else:
            return ()
        s = (st.get(it["id"]) or {}).get("statut", "a_faire")
        niv = ordre_niv.index(it["niveau"]) if it["niveau"] in ordre_niv else 3
        return (it["id"] in ouverts, lien, RANG_STATUT.get(s, 1), niv, -len(m_dem & it["_mots"]), it["id"])

    notes = [(k, it) for it in tous if (k := note(it))]
    notes.sort(key=lambda x: x[0])
    return [it for _, it in notes[:n]]


def pour_competence(student_id: str, competence: str, etat: str = "", statuts_eleve: Optional[dict] = None) -> Optional[dict]:
    """Le meilleur exercice de la banque pour une compétence (profil de l'élève : « exercice à faire »)."""
    cours = competence.split("/", 1)[0]
    st = statuts_eleve if statuts_eleve is not None else statuts(student_id)
    c = [it for it in candidats(competence=competence, cours=cours, etat_competence=etat, deja_faits=st, n=3)
         if competence in it["competences"]]
    return c[0] if c else None


_NOMS_STATUT = {"a_faire": "jamais fait", "en_cours": "commencé", "reussi": "déjà réussi", "moyen": "fait, moyen",
                "a_revoir": "fait, à revoir"}


def bloc_prompt(choisis: list[dict], statuts_eleve: dict, demande_exercice: bool, exercice_fini: Optional[dict] = None) -> str:
    """Placé à la fin de la consigne, après la banque des figures. Le tuteur choisit, il n'invente jamais."""
    lignes = ["── EXERCICES : la banque d'exercices (c'est TOI qui choisis, tu n'en inventes JAMAIS) ──"]
    if exercice_fini:
        lignes.append(exercice_fini["texte"])
    if choisis:
        for it in choisis:
            s = (statuts_eleve.get(it["id"]) or {}).get("statut", "a_faire")
            lignes.append(f"- {it['id']} | {it['niveau']} | {it['titre']}"
                          + (f" — type bac : {it['type_bac']}" if it["type_bac"] else "")
                          + f" ({_NOMS_STATUT.get(s, s)})")
    else:
        lignes.append("(aucun exercice de la banque pour cette notion)")
    lignes.append(
        "Règles (elles passent AVANT toute autre consigne sur les exercices) :\n"
        "- Tu n'écris JAMAIS toi-même un exercice, un énoncé avec des données, une série de questions numérotées, "
        "ni un QCM ou un vrai/faux « pour t'entraîner » : les exercices viennent de la banque, relus et corrigés. "
        "Ta question de vérification après une explication reste permise (une seule, courte, sur ce que tu viens de dire).\n"
        "- L'élève demande « un exercice », « un exercice comme le bac », « entraîne-moi », « teste-moi », ou tu "
        "veux qu'il s'entraîne : une phrase courte qui l'annonce, puis <exercice>ID</exercice> avec l'ID complet "
        "d'une ligne ci-dessus (le premier convient le mieux à son niveau). Il s'ouvre en grand : ne lis pas "
        "l'énoncé, ne donne aucune réponse, pas de tableau <ui> ni de <montrer> ce tour. Il le fait avec ses aides ; "
        "il sera marqué fait dans la partie Exercices.\n"
        "- L'élève demande « un exercice DU bac », « type bac », « un sujet national », « un vrai examen » : c'est un "
        "vrai exercice du national câblé sur la compétence, avec <exam_exercise> (voir la banque des figures), "
        "jamais <exercice>.\n"
        "- Aucune ligne ci-dessus et il veut s'entraîner : ouvre un vrai exercice du national (<exam_exercise>) ; "
        "s'il n'y en a pas non plus, dis-lui simplement qu'il n'y a pas encore d'exercice prêt sur ce point et "
        "propose la partie Exercices ou une autre notion. N'invente rien.")
    if demande_exercice and choisis:
        lignes.append("CE TOUR : il demande un exercice d'entraînement → <exercice>" + choisis[0]["id"]
                      + "</exercice> (ou une autre ligne si elle colle mieux à sa demande).")
    return "\n".join(lignes)


def lire_choix(reponse: str) -> Optional[str]:
    m = BALISE_EXERCICE.search(reponse or "")
    return m.group(1).strip() if m else None


def retrouver(ident: str, proposes: Iterable[str] = ()) -> Optional[dict]:
    """L'exercice voulu, même mal recopié (sans suffixe, majuscules, guillemets)."""
    if not ident:
        return None
    tous = items()
    cle = ident.strip().strip("«»\"'`").lower()
    if cle in tous:
        return tous[cle]
    for groupe in (list(proposes), list(tous.keys())):
        for i in groupe:
            if i.lower() == cle or i.lower().endswith(cle) or cle.endswith(i.lower()):
                return tous.get(i)
    return None


#: « un exercice », « entraîne-moi », « teste-moi », « تمرين » … — demande d'entraînement (pas un vrai sujet du bac)
_DEMANDE = re.compile(r"\bexercices?\b|\bexo\b|entra[iî]ne|\bteste[- ]?moi|\bteste moi|تمرين|تمارين|تمرن|اختبرني|جربني",
                      re.IGNORECASE)
#: « du bac », « type bac », « national », « examen », une année : un VRAI sujet (le mode libre ouvre <exam_exercise>)
_SUJET_REEL = re.compile(r"\b(du|de|au|d'un|des)\s+(bac|national|examen)|\btype\s+bac|\bnational|\bexamen|\b20[12]\d\b"
                         r"|من (ال)?(باك|امتحان)|ديال (ال)?(باك|امتحان)|وطني", re.IGNORECASE)
_COMME_LE_BAC = re.compile(r"comme (le|au) bac|bhal (l|el)?bac|بحال (ال)?باك|كيف (ال)?باك|façon bac|style bac", re.IGNORECASE)


def demande_d_entrainement(texte: str) -> bool:
    """Vrai si l'élève veut un exercice d'entraînement de la banque (« exercice comme le bac » compris), faux pour un
    vrai sujet du bac (« exercice du bac », « type bac »)."""
    t = str(texte or "")
    if not _DEMANDE.search(t):
        return False
    return bool(_COMME_LE_BAC.search(t)) or not _SUJET_REEL.search(t)


def resume_resultat(student_id: str, exercice_id: str) -> Optional[dict]:
    """Ce que l'élève a fait sur l'exercice ouvert dans la séance (pour que le tuteur en parle au tour suivant)."""
    it = items().get(exercice_id)
    s = statuts(student_id).get(exercice_id)
    if not it or not s or not s.get("faites"):
        return None
    note = s.get("note")
    sur = s.get("sur")
    texte = (f"Exercice ouvert tout à l'heure : « {it['titre']} » — {s['faites']}/{s['questions']} questions faites"
             + (f", {format(note, 'g').replace('.', ',')}/{format(round(sur, 1), 'g').replace('.', ',')} pt" if note is not None and sur else "")
             + f", statut : {_NOMS_STATUT.get(s['statut'], s['statut'])}"
             + (f" ; il a perdu des points sur : {', '.join(s['pertes'])}" if s.get("pertes") else "")
             + ". Si c'est le moment, félicite-le ou reprends le point qui lui a coûté, sans refaire l'exercice.")
    return {"id": exercice_id, "texte": texte, "statut": s["statut"]}


def evenements_acquis(resultat: dict) -> list[dict]:
    """Une réponse notée d'un exercice → l'événement du suivi des acquis (même format que le cours et le mode libre).

    La compétence entre dans les acquis : juste au 1er essai = 1, au 2e = 0,5, faux = 0 (suivi_acquis.score_question).
    Une réponse en partie juste compte comme fausse pour l'acquisition (elle laisse la compétence « partielle »)."""
    it = items().get(str(resultat.get("exercice_id") or ""))
    if not it or not it["cours"]:
        return []
    mode = str(resultat.get("mode") or "exercice")
    q = str(resultat.get("question_id") or "")
    table = it["par_question_similaire"] if mode == "similaire" else it["par_question"]
    comps = table.get(q) or it["par_question"].get(q) or it["competences"][:1]
    ids = [c.split("/", 1)[1] for c in comps if c.startswith(it["cours"] + "/")]
    if not ids:
        return []
    if resultat.get("juste") is None:
        return []                 # réponse rédigée non jugée : ni réussie, ni une erreur
    juste = bool(resultat.get("juste")) and not resultat.get("partiel")
    # un passage par jour : refaire l'exercice un autre jour est une nouvelle preuve (mémoire longue)
    jour = time.strftime("%Y-%m-%d")
    return [{
        "deck_id": it["cours"], "slide_id": f"exercice-{it['id']}-{mode}-{jour}", "slide_title": f"Exercice — {it['titre'][:60]}",
        "cle": q, "type": "exercice", "competence_ids": ids,
        "methodes": {"visuel": "exercice", "exercice": True, "aides": int(resultat.get("aides") or 0),
                     "explication": bool(resultat.get("explication")), "facile": bool(resultat.get("facile"))},
        "enonce": f"{it['titre']} — question {q}"[:300], "reponse": "", "correct": juste,
        "tentative": int(resultat.get("tentative") or 1), "exercice_id": it["id"], "mode": mode,
    }]


def noter_manque(demande: str, competence: str, matiere: str) -> None:
    """Une demande d'exercice sans rien dans la banque : l'équipe sait quel exercice ajouter."""
    try:
        MANQUES.parent.mkdir(parents=True, exist_ok=True)
        with MANQUES.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"t": int(time.time()), "competence": competence, "matiere": matiere,
                                "demande": (demande or "")[:300]}, ensure_ascii=False) + "\n")
    except Exception:  # noqa: BLE001
        pass


# ── l'exercice refermé sans réponse (07/12/2026, point 4 de l'audit du mode libre) ─────────────────────────────────
# La page envoie l'une de ces deux phrases quand l'élève referme l'exercice sans y avoir répondu, ou quand il ne s'est
# pas chargé (LearningSession.tsx) ; avant, le tuteur n'en savait rien et attendait un résultat.
_RE_FERME = re.compile(r"^J'ai fermé l'exercice « .* » sans le faire\.$")
_RE_PAS_OUVERT = re.compile(r"^L'exercice « .* » ne s'est pas ouvert chez moi\.$")


def fermeture(texte: str) -> Optional[str]:
    """« ferme » (refermé sans réponse), « pas_ouvert » (chargement raté) ou None."""
    t = (texte or "").strip()
    if _RE_FERME.match(t):
        return "ferme"
    if _RE_PAS_OUVERT.match(t):
        return "pas_ouvert"
    return None


def consigne_fermeture(cas: str) -> str:
    if cas == "pas_ouvert":
        return ("\n\n[EXERCICE NON OUVERT] L'exercice que tu as proposé ne s'est pas chargé chez l'élève (souci de "
                "connexion). Excuse-toi en une phrase, puis propose un exercice court que tu poses toi-même ici, à "
                "l'écrit ; ne rouvre pas le même exercice tout de suite.")
    return ("\n\n[EXERCICE REFERMÉ] L'élève a refermé l'exercice sans y répondre. Sans reproche : demande en une phrase "
            "ce qui l'a bloqué (trop dur ? pas le moment ?) et propose deux choix — une version plus facile, faite "
            "ensemble pas à pas, ou une autre question de son choix.")
