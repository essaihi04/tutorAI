"""« Aide au tableau » sur LA question affichée du panneau d'examen (mode libre, 05/12/2026).

Retour de l'utilisateur : plusieurs questions d'un même exercice recevaient la même explication, et l'aide parlait de
questions que l'élève n'avait pas encore vues. Causes :
  - la compétence venait du câblage au niveau de l'EXERCICE (``cle_unite(..., question_index=None)``) : la même pour
    toutes ses questions, donc la même fiche et la même figure ;
  - la consigne du tour était celle de la correction d'une réponse soumise (« compare à la correction officielle…
    passe à la question suivante »), alors que l'élève n'a encore rien répondu.

Ce module donne au tuteur :
  - la compétence de la question elle-même (explication préparée, sinon celle des compétences de l'exercice qui
    colle le mieux à l'énoncé) ;
  - l'explication préparée de la question, si elle existe
    (``backend/data/explications_examens/<matiere>/<exam_id>.json``, produite à part) ;
  - un bloc de prompt qui ne contient que l'introduction de l'exercice, les documents de la question, les questions
    précédentes en résumé et la question affichée. Jamais les suivantes.
"""
from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from typing import Optional

_log = logging.getLogger(__name__)

DOSSIER = Path(__file__).resolve().parent.parent.parent / "data" / "explications_examens"
_MATIERES = ("svt", "pc", "maths", "physique", "mathematiques")  # dossiers produits : svt, pc, maths

_cache: dict[tuple[str, str], tuple[float, Optional[dict]]] = {}


# ── Explications préparées ────────────────────────────────────────────────────────────────────────────────────

def cle_question(exercise_name: Optional[str], part_name: Optional[str], question_index) -> str:
    """Clé d'une question dans un fichier d'explications : « <exercise_name>|<part_name>|<question_index> »."""
    return f"{exercise_name or ''}|{part_name or ''}|{question_index if question_index is not None else ''}"


def matiere_de_l_examen(exam_id: str) -> str:
    """« svt_2019_normale » → « svt » ; « mathematiques_2025_normale » → « mathematiques »."""
    return str(exam_id or "").split("_", 1)[0].lower()


#: Dossiers où les sessions de rédaction ont rangé chaque matière (06/12/2026 : « pc » et « maths » à l'intégration).
_DOSSIERS = {"svt": ("svt",), "physique": ("physique", "pc"), "mathematiques": ("mathematiques", "maths")}


def _fichiers(matiere: str, exam_id: str) -> list[Path]:
    """Les fichiers d'explications d'un examen : le principal, plus les compléments « <exam_id>.<partie>.json »
    (SVT : « .ch34 », les chapitres 3-4 rédigés par une autre session)."""
    exam_id = str(exam_id or "")
    if not exam_id or "/" in exam_id or "\\" in exam_id or ".." in exam_id:
        return []
    for m in [matiere] + [x for x in _MATIERES if x != matiere]:
        if not m or "/" in m or ".." in m:
            continue
        for dossier in _DOSSIERS.get(m, (m,)):
            d = DOSSIER / dossier
            principal = d / f"{exam_id}.json"
            complements = sorted(d.glob(f"{exam_id}.*.json")) if d.is_dir() else []
            trouves = ([principal] if principal.is_file() else []) + complements
            if trouves:
                return trouves
    return []


def _lire(p: Path, exam_id: str) -> dict:
    brut = json.loads(p.read_text(encoding="utf-8"))
    questions = brut.get("questions") if isinstance(brut, dict) else None
    if not isinstance(questions, dict):
        _log.warning("[Aide question] %s : pas de « questions »", p)
        return {}
    propres = {}
    for k, v in questions.items():
        if not isinstance(k, str) or not isinstance(v, dict):
            continue
        e = _nettoyer(v)
        if (e.get("idee") or e.get("methode") or e.get("tableau") or e.get("elements_reponse")
                or (e.get("animation") or {}).get("banque_id")):
            propres[k] = e
    return propres


def charger_explications(exam_id: str, matiere: Optional[str] = None) -> Optional[dict]:
    """Les explications préparées d'un examen, ou None (fichier absent, illisible ou mal formé).

    Ne garde que les entrées utilisables : un dict avec au moins une idée, une méthode ou un tableau. Le fichier
    principal passe en premier ; un complément ne remplace pas une question déjà expliquée."""
    fichiers = _fichiers(matiere or matiere_de_l_examen(exam_id), exam_id)
    if not fichiers:
        return None
    try:
        mtimes = tuple(p.stat().st_mtime for p in fichiers)
    except OSError:
        return None
    cle = (tuple(str(p) for p in fichiers), str(exam_id))
    if cle in _cache and _cache[cle][0] == mtimes:
        return _cache[cle][1]
    questions: dict = {}
    for p in fichiers:
        try:
            for k, e in _lire(p, exam_id).items():
                questions.setdefault(k, e)
        except Exception as e:  # noqa: BLE001
            _log.warning("[Aide question] %s illisible : %s", p, e)
    data: Optional[dict] = {"exam_id": str(exam_id), "questions": questions} if questions else None
    _cache[cle] = (mtimes, data)
    return data


def _liste(v) -> list[str]:
    if isinstance(v, str):
        v = [v]
    if not isinstance(v, list):
        return []
    return [str(x).strip() for x in v if isinstance(x, (str, int, float)) and str(x).strip()]


def _texte(v) -> Optional[str]:
    return str(v).strip() if isinstance(v, (str, int, float)) and str(v).strip() else None


def _animation(v) -> Optional[dict]:
    """Le champ « animation » (06/12/2026, ajouté en parallèle par d'autres sessions) : absent, null ou mal formé →
    None ; sinon {banque_id, moment, a_creer}, chaque valeur un texte ou None."""
    if not isinstance(v, dict):
        return None
    a = {"banque_id": _texte(v.get("banque_id")), "moment": _texte(v.get("moment")), "a_creer": _texte(v.get("a_creer"))}
    if a["moment"] and len(a["moment"]) > 600:
        a["moment"] = _court(a["moment"], 600)
    return a if any(a.values()) else None


def _nettoyer(v: dict) -> dict:
    comp = _texte(v.get("competence"))
    return {
        "enonce_debut": _texte(v.get("enonce_debut")) or "",
        "competence": comp if comp and "/" in comp else None,
        "notions": _liste(v.get("notions"))[:8],
        "idee": _texte(v.get("idee")) or "",
        "methode": _liste(v.get("methode"))[:8],
        "tableau": _liste(v.get("tableau"))[:6],
        "figure_banque": _texte(v.get("figure_banque")),
        "piege": _texte(v.get("piege")),
        # 06/12/2026 : la scène réaliste à faire jouer d'abord, et ce que la correction officielle attend
        # (champs absents des fichiers pas encore mis à jour : None et [])
        "animation": _animation(v.get("animation")),
        "elements_reponse": _liste(v.get("elements_reponse"))[:10],
    }


def _norm_enonce(s: Optional[str]) -> str:
    s = re.sub(r"\*\*Partie\s+\d[\s\S]*?\n\s*---\s*\n", "", str(s or ""))   # préambule de partie
    s = re.sub(r"[*_`#>]", "", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def explication_preparee(exam_id: str, exercise_name: Optional[str], part_name: Optional[str],
                         question_index, enonce: Optional[str] = None,
                         matiere: Optional[str] = None) -> Optional[dict]:
    """L'explication préparée de la question : d'abord par sa clé (index), sinon par le début de l'énoncé.

    Par l'énoncé, on cherche d'abord dans le même exercice et la même partie, puis dans tout l'examen (questions de
    restitution prises seules, dont l'index peut différer)."""
    data = charger_explications(exam_id, matiere)
    if not data:
        return None
    qs = data["questions"]
    if question_index is not None:
        e = qs.get(cle_question(exercise_name, part_name, question_index))
        if e:
            return e
    debut = _norm_enonce(enonce)
    if len(debut) < 12:
        return None

    def colle(e: dict) -> bool:
        d = _norm_enonce(e.get("enonce_debut"))
        if len(d) < 12:
            return False
        n = min(len(d), len(debut), 80)
        return d[:n] == debut[:n]

    prefixe = f"{exercise_name or ''}|{part_name or ''}|"
    meme_exo = [e for k, e in qs.items() if k.startswith(prefixe) and colle(e)]
    if len(meme_exo) == 1:
        return meme_exo[0]
    if meme_exo:
        return None                      # ambigu : mieux vaut rien qu'une autre question
    ailleurs = [e for e in qs.values() if colle(e)]
    return ailleurs[0] if len(ailleurs) == 1 else None


# ── Compétence de la question ─────────────────────────────────────────────────────────────────────────────────

def _competence(cle: Optional[str]) -> Optional[dict]:
    if not cle or "/" not in cle:
        return None
    from app.services import fiche_libre
    deck_id, comp_id = cle.split("/", 1)
    comps = fiche_libre.competences()
    c = next((c for c in comps if c["deck_id"] == deck_id and c["id"] == comp_id), None)
    if c is None and comp_id[:1] in "CK":
        # les cours de maths numérotent en K, les autres en C
        autre = ("K" if comp_id[0] == "C" else "C") + comp_id[1:]
        c = next((c for c in comps if c["deck_id"] == deck_id and c["id"] == autre), None)
    return c


def choisir_parmi(cles: list[str], enonce: Optional[str]) -> Optional[str]:
    """Parmi les compétences d'un exercice, celle dont le cours partage le plus de mots avec l'énoncé de la
    question ; la principale (la première) en cas d'égalité ou si rien ne colle."""
    if not cles:
        return None
    from app.services import banque
    mots_q = set(banque.mots(_norm_enonce(enonce)))
    if not mots_q:
        return cles[0]
    meilleure, score_max = cles[0], 0.0
    for i, cle in enumerate(cles):
        c = _competence(cle)
        if not c:
            continue
        score = 2 * len(mots_q & set(c.get("_mots_label") or [])) + len(mots_q & set(c.get("_mots") or []))
        if score > score_max:
            meilleure, score_max = cle, score
    return meilleure


def competence_de_la_question(view: dict) -> tuple[Optional[dict], Optional[dict]]:
    """(compétence, explication préparée) de la question affichée dans le panneau d'examen."""
    exam_id = str(view.get("exam_id") or "")
    if not exam_id:
        return None, None
    ex_name = view.get("exercise_name") or None
    part = view.get("part_name") or None
    q_index = view.get("question_index")
    enonce = str(view.get("question_content") or "")
    prep = explication_preparee(exam_id, ex_name, part, q_index, enonce)
    comp = _competence((prep or {}).get("competence"))
    if comp:
        return comp, prep
    try:
        from app.services import examens_cablage as ec
        cab = ec.cablage()
    except Exception:  # noqa: BLE001
        cab = None
    if cab is None:
        return None, prep
    entree = cab.entrees.get(ec.cle_unite(exam_id, ex_name, part, q_index))
    if entree is None and not ex_name:
        # question de restitution prise seule sans index fiable : on le retrouve dans la banque par son énoncé
        try:
            from app.services.exam_bank_service import exam_bank
            debut = _norm_enonce(enonce)[:80]
            q = next((q for q in getattr(exam_bank, "_questions", []) if q.get("exam_id") == exam_id
                      and debut and _norm_enonce(q.get("content")).startswith(debut)), None)
            if q:
                entree = cab.entrees.get(ec.cle_unite(exam_id, None, q.get("part_name") or None,
                                                      q.get("question_index")))
        except Exception:  # noqa: BLE001
            pass
    cles = [c for c in (entree or {}).get("competences") or [] if isinstance(c, str)]
    return _competence(choisir_parmi(cles, enonce)), prep


# ── Ce que le tuteur lit ──────────────────────────────────────────────────────────────────────────────────────

def _court(s: Optional[str], n: int) -> str:
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + " …"


def banque_id_de(prep: Optional[dict]) -> Optional[str]:
    """L'identifiant de la scène préparée pour la question (« animation.banque_id »), ou None."""
    return ((prep or {}).get("animation") or {}).get("banque_id") or None


def bloc_animation(item: dict, moment: Optional[str]) -> str:
    """La scène de la banque est DÉJÀ ouverte à l'écran (le serveur l'a ouverte avant la réponse) : le tuteur la
    pilote selon « moment », avec les commandes qui jouent, figent et pointent ; le tableau ne vient qu'après."""
    ident, titre = item.get("id", ""), item.get("titre", "")
    exemple_moment = ('<ui>{"actions":[{"type":"simulation","action":"control","payload":'
                      '{"command":"play_until","parameters":{"moment":"nom_de_l_instant"}}}]}</ui>')
    exemple_pointer = ('<ui>{"actions":[{"type":"simulation","action":"control","payload":'
                       '{"command":"highlight","parameters":{"target":"repere"}}}]}</ui>')
    lignes = [
        f"[ANIMATION DE LA QUESTION — DÉJÀ OUVERTE À L'ÉCRAN] {ident} — {titre}",
        "La vraie scène, en mouvement, est devant l'élève MAINTENANT. Ton explication passe D'ABORD par elle.",
    ]
    if moment:
        lignes.append(f"Ce qu'elle doit montrer pour cette question : {moment}")
    lignes += [
        "PILOTAGE : ce que tu dis, la scène le montre au même instant. Écris la phrase, puis juste après la commande "
        "qui la montre : play_until {moment} pour jouer jusqu'à l'instant dont tu parles (ou pause / set_time "
        "{time_s} quand la scène les a), set_parameters pour régler un paramètre, highlight {target} pour pointer "
        f"la zone que tu nommes. Exemples : « شوف هنا… » {exemple_moment} puis {exemple_pointer}. "
        "Au plus 4 commandes, dans l'ordre de ta parole. Une commande que la scène n'a pas : ne l'invente pas, "
        "décris ce qui est réellement à l'écran.",
        "N'émets PAS <montrer> (la scène est déjà là) et PAS de tableau <ui>/<board>/<live> dans cette réponse : il "
        "remplacerait la scène. LE TABLEAU VIENT APRÈS, en complément : termine par <suite>Le tableau de la "
        "méthode</suite> ; l'élève l'aura d'un clic, une fois la scène vue.",
    ]
    return "\n".join(lignes)


def bloc_question(view: dict, prep: Optional[dict] = None, apres_reponse: bool = False,
                  animation: Optional[dict] = None) -> str:
    """Le bloc du tour « Aide au tableau » : le contexte de l'exercice, les questions d'avant en résumé, la question
    affichée, l'explication préparée s'il y en a une, et la consigne. Les questions suivantes n'y sont jamais.

    ``animation`` : l'élément de la banque déjà ouvert pour cette question (``animation.banque_id`` valide)."""
    q_num = view.get("question_number")
    q_total = view.get("question_total")
    ref = f"question {q_num}" + (f"/{q_total}" if q_total else "") if q_num else "question affichée"
    exo = str(view.get("exercise_name") or view.get("part_name") or "").strip()
    lignes = [f"[AIDE AU TABLEAU — {ref.upper()}{' — ' + exo if exo else ''}]"]
    intro = _court(view.get("exercise_context"), 1200)
    if intro:
        lignes.append(f"Introduction de l'exercice : {intro}")
    docs = [d for d in view.get("question_documents") or [] if isinstance(d, dict)]
    if docs:
        noms = "; ".join(_court(" — ".join(filter(None, [str(d.get("title") or ""), str(d.get("description") or "")])),
                                160) for d in docs[:4])
        lignes.append(f"Documents de cette question : {noms}")
    precedentes = [p for p in view.get("previous_questions") or [] if isinstance(p, str) and p.strip()]
    if precedentes:
        base = (int(q_num) - len(precedentes)) if isinstance(q_num, int) else 1
        lignes.append("Questions précédentes (déjà vues, en résumé) : " + " | ".join(
            f"Q{base + i}. {_court(p, 110)}" for i, p in enumerate(precedentes[-6:])))
    lignes.append(f"QUESTION AFFICHÉE ({ref}) : {_court(view.get('question_content'), 1500) or '(non disponible)'}")
    correction = _court(view.get("question_correction"), 900)
    if correction:
        if apres_reponse:
            lignes.append(f"Correction officielle (l'élève a déjà répondu) : {correction}")
        else:
            lignes.append(f"Correction officielle, POUR TOI SEULEMENT (ne la lis pas, ne donne pas le résultat "
                          f"final) : {correction}")
    if prep:
        p = ["Explication préparée pour CETTE question (appuie-toi dessus, dis-la à ta manière, sans la lire) :"]
        if prep.get("idee"):
            p.append(f"- idée : {prep['idee']}")
        if prep.get("methode"):
            p.append("- méthode : " + " → ".join(prep["methode"]))
        if prep.get("tableau"):
            p.append("- lignes du tableau (craie, dans cet ordre) : " + " ‖ ".join(prep["tableau"]))
        if prep.get("figure_banque") and not animation:
            p.append(f"- figure de la banque à montrer : {prep['figure_banque']} (<montrer>{prep['figure_banque']}"
                     "</montrer>)")
        if prep.get("piege"):
            p.append(f"- piège à signaler : {prep['piege']}")
        lignes.append("\n".join(p))
    elements = (prep or {}).get("elements_reponse") or []
    if elements:
        lignes.append(
            "ÉLÉMENTS DE RÉPONSE DE LA CORRECTION OFFICIELLE (barème) — ta méthode suit CES étapes, dans cet ordre et "
            "avec CE vocabulaire ; dis à l'élève ce que le correcteur attend (relation, justification, unité, "
            "conclusion), sans donner le résultat final :\n"
            + "\n".join(f"- {e}" for e in elements))
    if animation:
        lignes.append(bloc_animation(animation, ((prep or {}).get("animation") or {}).get("moment")))
    lignes.append(
        "CONSIGNE : explique SEULEMENT cette question, en partant de ce que l'énoncé et ses documents donnent. "
        "Ne parle d'aucune autre question de l'exercice, surtout pas des suivantes : l'élève ne les a pas encore vues. "
        + ("Explique la correction pas à pas, en partant de sa réponse."
           if apres_reponse else
           "Donne l'idée et la méthode, fais faire le calcul ou la rédaction à l'élève : n'annonce PAS la réponse "
           "finale (il a déjà le bouton de la correction officielle). Termine par une petite question qui le fait "
           "avancer sur cette question-ci.")
        + (" D'abord la scène ouverte, pilotée pendant que tu parles ; le tableau ensuite, en complément (<suite>)."
           if animation else
           " Au tableau : quelques lignes courtes en notation, ou la figure de la banque si elle aide."))
    return "\n".join(lignes)


def demande_de_la_question(view: dict, prep: Optional[dict] = None) -> str:
    """Le texte qui sert à rapprocher le tour (banque, préparation) : la question affichée seule, pas le thème de
    tout l'exercice."""
    bits = [_court(view.get("question_content"), 500)]
    if prep and prep.get("notions"):
        bits.append(" ".join(prep["notions"]))
    return " ".join(b for b in bits if b).strip()
