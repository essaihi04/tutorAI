"""L'élève demande un sujet du national (16/12/2026, l'utilisateur : « ce qu'il dit, comme s'il ne sait pas où est
l'examen »).

Prod, 16/12 à 22:03 : « داكشي exam ديال الوطني ديال SVT ألفين وستة وعشرين » pendant un cours de chimie. Le modèle parlait
d'abord, avec la carte du chapitre de chimie (« هادي هي l'exam ديال SVT… Justifier que la réaction de l'acide
butanoïque… »), et le sujet de SVT n'était cherché qu'après sa réponse. Ici l'ordre est renversé : le sujet est trouvé et
ouvert d'abord, puis le tuteur dit ce qui est affiché (matière, année, session, exercice, nombre de questions), avec des
mots écrits d'après le sujet lui-même. Le modèle n'a plus rien à deviner.
"""
from __future__ import annotations

import re
from typing import Optional

from app.services import sujets_national

#: Il parle DE l'examen (fréquence, date, méthode, correction) : le tuteur répond, aucun sujet ne s'ouvre d'office.
_SUR_L_EXAMEN = re.compile(
    r"شحال|كيفاش|علاش|فوقاش|امتى|إمتى|شنو (?:كيطيح|طاح|غادي)|كيطيح|كتطيح|طاح|غدا|نوجد|راجع|صحح|شرح|"
    r"\b(?:ch7al|chhal|kifach|3lach|combien|comment|pourquoi|quand|fois|tomb\w*|demain|pr[ée]par\w*|r[ée]vis\w*|"
    r"corrig\w*|correction|expliqu\w*|c'est quoi|conseils?|bar[èe]me|dur[ée]e|peur|stress\w*)\b", re.IGNORECASE)
#: Il demande qu'on le lui donne.
_DONNE = re.compile(
    r"بغي|عطي|جيب|حل ليا|حل لي|ورين|وري |نديرو|ندير|نخدم|دوز|نبداو|يالاه|داكشي|داك |هات|"
    r"\b(?:bghit|3tini|jib|donne\w*|ouvr\w*|montre\w*|veux|voudrais|faire|fais|passe\w*|commen[cç]\w*|affiche\w*)\b",
    re.IGNORECASE)
_EXERCICE_N = re.compile(r"(?:exercices?|التمرين|تمرين|exo)\s*(?:n°|num[ée]ro|رقم)?\s*([\w؀-ۿ]+)", re.IGNORECASE)
_N_EXERCICE = re.compile(r"\b(premier|deuxi[èe]me|troisi[èe]me|quatri[èe]me)\s+exercice", re.IGNORECASE)
_ANNEE_INCONNUE = re.compile(r"(?<!\d)(?:19|20)\d\d(?!\d)")
_NUM = re.compile(r"exercice\s*(\d+)", re.IGNORECASE)
#: Devant l'examen ouvert : « هاد السؤال », « ما فهمتش », « شرح ليا », « le document » visent la question affichée.
_LA_QUESTION_AFFICHEE = re.compile(
    r"(?:هاد|هذا|هادا|ف|فهاد)\s*(?:السؤال|سؤال)|\b(?:cette|la|had)\s+question\b|الوثيقة|وثيقة|\bdocuments?\b|"
    r"ما\s?فهمت|مافهمت|ما\s?عرفت|ماعرفت|شرح ليا|شرحها|شرحو|عاون|كيفاش نجاوب|كيفاش ن(?:دير|حل)|"
    r"\b(?:aide[- ]moi|je ne comprends pas|j'ai pas compris|pas compris|explique[- ]moi|je suis bloqu\w*)\b",
    re.IGNORECASE)
_NOMME_LA_QUESTION = re.compile(r"سؤال|وثيقة|\bquestions?\b|\bdocuments?\b|\bexercices?\b|\bénoncé\b", re.IGNORECASE)
_AUTRE_CHOSE = re.compile(r"آخر|اخر|أخرى|\bautres?\b|\bcours\b|الدرس|درس", re.IGNORECASE)

_NOM = {"SVT": "SVT", "Physique-Chimie": "physique-chimie", "Mathematiques": "maths", "Physique": "physique",
        "Chimie": "chimie"}
_SUJET = {"svt": "SVT", "pc": "Physique-Chimie", "maths": "Mathematiques"}


def _nomme_une_notion(texte: str) -> bool:
    from app.services import fiche_libre, notions_directes
    noyau = notions_directes._noyau(texte)
    return bool(re.search(r"[a-z]{2}", noyau) and (notions_directes.diapo_directe(texte) or fiche_libre.trouver(noyau)))


def parle_sur_l_examen(texte: str) -> bool:
    """« شحال من مرة طاح فالوطني ؟ », « عندي examen غدا » : une question SUR l'examen, pas une demande de sujet."""
    return bool(_SUR_L_EXAMEN.search(texte or ""))


def numero_exercice(texte: str) -> Optional[int]:
    from app.services.memoire_seance import _NUMEROS
    m = _N_EXERCICE.search(texte or "")
    if m:
        return {"p": 1, "d": 2, "t": 3, "q": 4}[m.group(1)[0].lower()]
    for m in _EXERCICE_N.finditer(texte or ""):
        n = _NUMEROS.get(m.group(1).lower())
        if n:
            return n
    return None


def matiere(texte: str) -> str:
    """La matière NOMMÉE, au nom de la banque d'examens ; "" sinon."""
    from app.services import fiche_libre
    t = texte or ""
    if re.search(r"\bchimie\b|الكيمياء|كيمياء", t, re.IGNORECASE) and not re.search(
            r"physique|فيزياء|فيزيك", t, re.IGNORECASE):
        return "Chimie"
    return _SUJET.get(fiche_libre.matiere_nommee(t), "")


def est_directe(texte: str) -> bool:
    """La phrase suffit pour ouvrir le sujet sans le modèle : une année ou une session, ou une matière nommée."""
    t = texte or ""
    if not sujets_national.demande_de_sujet(t) or parle_sur_l_examen(t):
        return False
    v = sujets_national.annee_session_partie(t)
    if v["annee"] or v["session"]:
        return True
    from app.services import fiche_libre
    if not matiere(t) or not (_DONNE.search(t) or len(t.split()) <= 6):
        return False
    return fiche_libre.trouver(t) is None        # « un national sur la génétique » : la notion choisit, avec le modèle


def vise_la_question_affichee(texte: str) -> bool:
    t = (texte or "").strip()
    if not (t and len(t) < 160 and _LA_QUESTION_AFFICHEE.search(t) and not _AUTRE_CHOSE.search(t)
            and not sujets_national.demande_de_sujet(t)):
        return False
    # (17/12/2026) « شرح ليا les acides » devant SVT 2024 : il nomme une notion, pas la question affichée (le schéma de la
    # souris s'ouvrait). « شرح ليا هاد السؤال », « ما فهمتش la question 1 » restent sur la question.
    return bool(_NOMME_LA_QUESTION.search(t)) or not _nomme_une_notion(t)


def demande_d_aide(texte: str) -> bool:
    """« شرح ليا هاد السؤال », « ما فهمتش », « explique la question 2 » : une aide, pas une réponse à corriger."""
    return bool(re.search(r"شرح|فهمت|عرفت|عاون|كيفاش|\b(?:expliqu\w*|aide\w*|compr\w*|bloqu\w*|m[ée]thode)\b",
                          texte or "", re.IGNORECASE))


def annees(banque, sujet: str) -> list[int]:
    from app.services.exam_bank_service import _question_matches_subject
    banque._ensure_loaded()
    return sorted({int(q["year"]) for q in banque._questions if q.get("year") and _question_matches_subject(q, sujet)})


def choisir(banque, texte: str, sujet: str, exam_ouvert: str = "", exam_id: str = "") -> Optional[dict]:
    """L'exercice à ouvrir : l'année, la session, la partie et le numéro dits ; sinon un autre sujet que l'ouvert."""
    v = sujets_national.annee_session_partie(texte or "")
    n = numero_exercice(texte or "")
    if not v["annee"] and _ANNEE_INCONNUE.search(texte or ""):
        return None                     # « examen SVT 2031 » : pas une autre année à la place
    cible = {k: x for k, x in (("annee", v["annee"]), ("session", v["session"]), ("part_filter", v["partie"])) if x}

    def chercher(**plus) -> list[dict]:
        return banque.search_full_exercises(query=texte or "examen", subject=sujet, count=80, **{**cible, **plus}) or []

    trouves = [] if cible.get("annee") or not exam_ouvert else chercher(exclude_exam_id=exam_ouvert)
    trouves = trouves or chercher()
    if exam_id:
        trouves = [e for e in trouves if e.get("exam_id") == exam_id]
    if not cible.get("session") and trouves:
        # l'année seule : la session normale d'abord (c'est elle qu'on nomme « le national 2026 »)
        trouves.sort(key=lambda e: str(e.get("session") or "").lower() != "normale")
    if n:
        du_numero = [e for e in trouves if (m := _NUM.search(e.get("exercise_name") or "")) and int(m.group(1)) == n]
        return du_numero[0] if du_numero else None
    if cible.get("annee") and not v["partie"]:
        # un sujet entier demandé : son premier exercice, pas celui que les mots de la phrase préfèrent
        s0 = trouves[0].get("session") if trouves else None
        nommes = [e for e in trouves if e.get("session") == s0 and _NUM.search(e.get("exercise_name") or "")]
        if nommes:
            return min(nommes, key=lambda e: int(_NUM.search(e["exercise_name"]).group(1)))
    return trouves[0] if trouves else None


def _titre(ex: dict) -> str:
    nom = str(ex.get("exercise_name") or "").strip()
    if not nom:
        return ""
    return re.sub(r"\s*—\s*", " : ", nom, count=1)


def annonce(ex: dict, question: int, langue: str) -> str:
    """Ce que le tuteur dit, d'après le sujet OUVERT (jamais deviné)."""
    sujet = _NOM.get(str(ex.get("subject") or ""), str(ex.get("subject") or ""))
    session = str(ex.get("session") or "").lower()
    annee = ex.get("year")
    total = len(ex.get("questions") or [])
    titre = _titre(ex)
    if langue == "fr":
        ou = titre or "Une question de la première partie, la restitution des connaissances"
        suite = f", avec {total} questions" if titre and total > 1 else ""
        return (f"Voilà, je t'ai ouvert l'examen national de {sujet} {annee}, session {session}. {ou}{suite}. "
                f"Lis bien l'énoncé et les documents, puis réponds à la question {question}. "
                "Si tu bloques, dis-moi : explique-moi cette question.")
    if langue == "ar":
        ou = titre or "سؤال من الجزء الأول، restitution des connaissances"
        suite = f"، وفيه {total} questions" if titre and total > 1 else ""
        return (f"تفضل، فتحت لك l'examen national في {sujet} {annee}، session {session}. {ou}{suite}. "
                f"اقرأ l'énoncé والوثائق جيدا، ثم أجب عن la question {question}. إذا توقفت، قل لي: اشرح لي هذا السؤال.")
    ou = f"هادا هو {titre}" if titre else "هادا سؤال من la première partie، restitution des connaissances"
    suite = f"، وفيه {total} questions" if titre and total > 1 else ""
    return (f"ها هو، حليت ليك l'examen national ديال {sujet} {annee}، session {session}. {ou}{suite}. "
            f"قرا l'énoncé والوثائق مزيان، ومن بعد جاوب على la question {question}. "
            "إلا حبستي، قول ليا: شرح ليا هاد السؤال.")


def absent(texte: str, sujet: str, dispo: list[int], langue: str) -> str:
    """Le sujet demandé n'est pas dans la banque : on le dit, avec les années qui y sont."""
    v = sujets_national.annee_session_partie(texte or "")
    nom = _NOM.get(sujet, sujet)
    n = numero_exercice(texte or "")
    dite = _ANNEE_INCONNUE.search(texte or "")
    quoi = " ".join(x for x in (nom, str(v["annee"] or (dite.group(0) if dite else "")), f"session {v['session'].lower()}" if v["session"] else "",
                                f"exercice {n}" if n else "") if x)
    bornes = (min(dispo), max(dispo)) if dispo else None
    if langue == "fr":
        return f"Je n'ai pas ce sujet : {quoi}." + (
            f" En {nom}, j'ai les sujets de {bornes[0]} à {bornes[1]}. Quelle année veux-tu ?" if bornes else "")
    if langue == "ar":
        return f"ليس عندي هذا الموضوع: {quoi}." + (
            f" عندي مواضيع {nom} من {bornes[0]} إلى {bornes[1]}. أي سنة تريد؟" if bornes else "")
    return f"هاد le sujet ما عنديش: {quoi}." + (
        f" ف {nom} عندي من {bornes[0]} حتى ل {bornes[1]}. شمن عام بغيتي؟" if bornes else "")


#: Demande de sujet que le modèle doit encore traduire en mots-clés (une notion nommée) : il n'a pas vu le sujet.
CONSIGNE = (
    "\n\n[DEMANDE D'UN SUJET DU NATIONAL] L'élève demande un exercice du national. Le sujet s'ouvrira APRÈS ta réponse : "
    "tu ne l'as pas sous les yeux. Réponds par UNE phrase courte (« واخا، غادي نحل ليك exercice ديال الوطني على … ») et "
    "la balise <exam_exercise>mots-clés de SA demande</exam_exercise>. Ne cite aucune question, aucune année ni aucun "
    "énoncé, n'explique rien, et ne parle pas de la notion d'avant.\n")
