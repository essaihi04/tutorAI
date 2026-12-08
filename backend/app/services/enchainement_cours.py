"""Le mode libre suit l'enchaînement du mode cours, diapositive après diapositive (08/12/2026, l'utilisateur).

« Il doit toujours être lié au programme ; prendre la même structure de cours que le mode cours » ; « suivre, pour
chaque cours, l'enchaînement déjà présent dans le mode cours » ; « un correctif une fois pour toutes ».

En prod, le 08/12 : le tuteur du mode libre improvisait autour d'une compétence — il reposait une question déjà
réussie, parlait des purines (hors programme), ouvrait une figure qui ne collait pas à ce qu'il disait, et le doigt
ne trouvait rien à montrer. Le mode cours, lui, a déjà tout : l'ordre des séances, des blocs et des diapositives ;
pour chaque diapositive, sa figure, son texte parlé (avec le pointage réglé sur la voix), sa question et sa trace écrite.

Ce module lit cet enchaînement. Le tuteur du mode libre est placé sur UNE diapositive à la fois : il montre SA figure,
explique avec SON texte (en restant naturel), pose SA question ; une réponse juste ou un « واخا / كمل » fait passer à la
suivante ; une diapositive faite n'est plus reprise. À la fin du cours, le cours suivant du programme.
"""

from __future__ import annotations

import re
from functools import lru_cache
from typing import Iterable, Optional

from app.services import banque, fiche_libre


def _texte(v) -> str:
    if isinstance(v, dict):
        return str(v.get("mixed") or v.get("fr") or v.get("ar") or "")
    return str(v or "")


@lru_cache(maxsize=64)
def diapos_du_cours(deck_id: str) -> tuple:
    """Les diapositives du cours dans l'ordre du mode cours (séances → blocs → diapositives ; à défaut, activités)."""
    deck = next((d for d in fiche_libre._decks() if (d.get("stable_id") or d.get("id")) == deck_id), None)
    if not deck:
        return ()
    par_id = {s["id"]: s for a in deck.get("activities", []) for s in a.get("slides", []) if s.get("id")}
    ordre: list[str] = []
    for seance in deck.get("seances") or []:
        for bloc in seance.get("blocs") or []:
            for sid in bloc.get("slide_ids") or []:
                if sid in par_id and sid not in ordre:
                    ordre.append(sid)
    for sid in par_id:                       # une diapositive hors séance garde sa place d'activité, à la fin
        if sid not in ordre:
            ordre.append(sid)
    comp_de = {}
    for c in deck.get("competences") or []:
        for sid in c.get("slide_ids") or []:
            comp_de.setdefault(sid, c["id"])
    out = []
    for i, sid in enumerate(ordre):
        s = par_id[sid]
        sc = s.get("screen_content") or {}
        vis = s.get("visual") if isinstance(s.get("visual"), dict) else {}
        url = str(vis.get("url") or "")
        figure = ""
        if vis.get("kind") == "simulation" and url.startswith("/media/simulations/") and "/shared/" not in url:
            figure = banque.ident_de_scene(url)
        parle = _texte(s.get("speech_text"))
        questions = [q.strip() for q in re.split(r"(?<=[?؟])\s*", parle) if q.strip().endswith(("?", "؟"))]
        comp = comp_de.get(sid) or next(iter(s.get("competence_ids") or []), "")
        out.append({
            "deck_id": deck_id, "deck_titre": deck.get("title", ""), "rang": i, "total": len(ordre), "id": sid,
            "titre": str(s.get("title") or ""), "type": str(s.get("slide_type") or ""),
            "competence": comp, "figure": figure, "legende": str(vis.get("caption") or ""),
            "parle": parle[:900], "question": questions[-1] if questions else "",
            "trace": _texte(sc.get("student_trace"))[:400],
            "qcm": _lire_qcm(s.get("question")),
            "points": [str(b) for b in (sc.get("bullets") or [])][:4],
        })
    return tuple(out)


def premiere_de_la_competence(comp: Optional[dict], faites: Iterable[str] = ()) -> Optional[dict]:
    """La première diapositive pas encore faite de la compétence ; à défaut, la première pas faite du cours."""
    if not comp:
        return None
    faites = set(faites)
    diapos = diapos_du_cours(str(comp.get("deck_id") or ""))
    for d in diapos:
        if d["competence"] == comp.get("id") and d["id"] not in faites:
            return d
    return next((d for d in diapos if d["id"] not in faites), None)


def suivante(diapo: Optional[dict], faites: Iterable[str] = ()) -> Optional[dict]:
    """La diapositive qui suit dans le cours et n'est pas faite ; None à la fin du cours."""
    if not diapo:
        return None
    faites = set(faites) | {diapo["id"]}
    for d in diapos_du_cours(diapo["deck_id"])[diapo["rang"] + 1:]:
        if d["id"] not in faites:
            return d
    return None

def competence_de(diapo: Optional[dict]) -> Optional[dict]:
    if not diapo:
        return None
    return next((c for c in fiche_libre.competences()
                 if c.get("deck_id") == diapo["deck_id"] and c.get("id") == diapo["competence"]), None)


# ── Le cours particulier (08/12/2026, l'utilisateur) ────────────────────────────────────────────────────────────
# « Un prof particulier qui vient à la maison : l'élève commence par une question ; le prof fait un rappel ou une
# petite intro (première fois ou non), ouvre la diapositive selon la question, puis propose de passer à la suivante
# selon le plan du cours ; avant de finir, il propose un exercice du bac ou de la banque sur la notion expliquée,
# jamais ouvert par cet élève. » « S'il y a des questions : seulement sous forme de QCM, à la fin de l'explication
# d'une diapositive. »

#: Mots qui acceptent la suite ; s'il reste plus d'un autre mot, c'est une réponse ou une question, pas un « oui »
#: (prod, 08/12 : « oui il augmente » faisait avancer d'une diapositive).
_MOTS_SUITE = set("""آه اه إيه ايه اييه واخا اوكي ok okay oui ouais d'accord daccord صافي مزيان يلاه يالاه يلا نكملو كمل
كملي زيد نزيدو فهمت فهمتها continue continuer continuez suivant suivante la suite vas y vas-y go on passe passer
الدرس دابا j'ai jai ai compris فهمتي واضح واضحة clair c'est est نعم بلى نمشيو سير a à من بعد التالية التالي لي موراها""".split())


def accepte_la_suite(demande: str) -> bool:
    """« واخا », « كمل », « oui vas-y », « نكملو الدرس » : il accepte la suite, sans rien demander d'autre."""
    mots = re.findall(r"[\w'’-]+", (demande or "").lower().replace("✅", " "))
    if not mots or len(mots) > 6:
        return False
    if not any(m in _MOTS_SUITE for m in mots):
        return False
    return sum(1 for m in mots if m not in _MOTS_SUITE) <= 1 and "?" not in demande and "؟" not in demande


#: Une diapositive d'évaluation ne « répond » pas à une question de l'élève : on lui préfère celle qui explique.
_TYPES_QUIZ = {"evaluation", "exercise", "diagnostic"}


def _note(diapo: dict, mots_demande: set) -> float:
    if not mots_demande:
        return 0.0
    titre = banque.mots(diapo["titre"])
    reste = banque.mots(" ".join([diapo["legende"], " ".join(diapo["points"]), diapo["trace"]]))
    n = 2.0 * len(mots_demande & titre) + len(mots_demande & (reste - titre))
    return n * (0.5 if diapo["type"] in _TYPES_QUIZ else 0.75 if diapo["type"] == "application" else 1.0)


def pour_la_demande(comp: Optional[dict], demande: str, actuelle: Optional[dict] = None) -> Optional[dict]:
    """La diapositive du cours qui répond à la question de l'élève (titre, points, trace) : celle de SA notion
    d'abord, sinon une autre du même cours. Sans mot commun : None (l'appelant garde la sienne ou prend la première)."""
    if not comp:
        return None
    diapos = diapos_du_cours(str(comp.get("deck_id") or ""))
    # les mots du titre du cours (« dipôle RC ») sont partout : ils ne désignent aucune diapositive
    m = banque.mots(demande or "") - banque.mots(str(comp.get("deck_titre") or ""))
    notees = sorted(((_note(d, m) + (1.0 if _note(d, m) and d["competence"] == comp.get("id") else 0.0), -d["rang"], d)
                     for d in diapos), key=lambda x: (x[0], x[1]), reverse=True)
    if not notees or notees[0][0] < 2.0:
        return None
    meilleure = notees[0][2]
    if actuelle and actuelle["deck_id"] == meilleure["deck_id"] and _note(actuelle, m) + 0.5 >= notees[0][0]:
        return actuelle                        # la diapositive ouverte répond déjà aussi bien : on y reste
    return meilleure


def _lire_qcm(q) -> Optional[dict]:
    """Le QCM de la diapositive (mode cours), s'il est complet : énoncé dit, choix, indice du bon choix."""
    if not isinstance(q, dict) or q.get("type") != "qcm":
        return None
    options = [str(o) for o in (q.get("options") or []) if str(o).strip()]
    bon = q.get("correct")
    if len(options) < 2 or not isinstance(bon, int) or not 0 <= bon < len(options):
        return None
    return {"enonce": str(q.get("enonce_dit") or q.get("prompt") or "").strip(), "ecrit": str(q.get("prompt") or ""),
            "options": options, "correct": bon}


def _plat(t: str) -> str:
    return re.sub(r"[\s$\\{}.,;:!?؟،«»\"'’()]+", "", (t or "").lower())


def verdict_qcm(qcm: dict, reponse: str) -> Optional[bool]:
    """True / False quand la réponse de l'élève est l'un des choix (ou sa lettre) ; None sinon (le tuteur juge)."""
    r = _plat(reponse)
    r = re.sub(r"^(?:maréponse|réponse|جوابي|الجواب)(?:est|هو)?", "", r)
    if not r:
        return None
    plats = [_plat(o) for o in qcm["options"]]
    if r in plats:
        return plats.index(r) == qcm["correct"]
    if len(r) == 1 and r in "abcde"[:len(plats)]:
        return "abcde".index(r) == qcm["correct"]
    dedans = [i for i, o in enumerate(plats) if o and (o in r or (len(r) >= 4 and r in o))]
    if len(dedans) == 1:
        return dedans[0] == qcm["correct"]
    return None


def bloc_explication(diapo: dict, apres: Optional[dict], entree: str = "", qcm: bool = False) -> str:
    """Le tour où le tuteur explique UNE diapositive : sa figure est ouverte, aucune question orale, puis le QCM de la
    diapositive (si elle en a un) ou la proposition de passer à la suivante."""
    lignes = [
        f"## ÉTAPE DU COURS — « {diapo['deck_titre']} », diapositive {diapo['rang'] + 1}/{diapo['total']} : "
        f"« {diapo['titre']} »",
        "Tu es le prof particulier : tu EXPLIQUES cette diapositive du mode cours, en trois à cinq phrases, avec ses "
        "mots et dans son ordre, sans rien ajouter hors du programme. Tu ne poses AUCUNE question de vérification "
        "(ni « شنو… ؟ », ni « علاش… ؟ », ni « واش فهمتي؟ ») : cette règle remplace toute consigne « finir par une "
        "question ».",
    ]
    if entree:
        lignes.append(entree)
    if diapo["figure"]:
        lignes.append(f"Figure (déjà à l'écran, c'est la SEULE figure de ce tour : pas de <montrer>, pas de tableau "
                      f"<ui>) : « {diapo['legende']} ». Nomme ce que tu montres dessus.")
    if diapo["points"]:
        lignes.append("Ce que la diapositive fait voir : " + " ; ".join(diapo["points"]) + ".")
    if diapo["parle"]:
        lignes.append(f"Ce que dit le prof du mode cours (ses questions à lui ne se reprennent pas) : « {diapo['parle']} »")
    if diapo["trace"]:
        lignes.append(f"À retenir : « {diapo['trace']} »")
    q = diapo.get("qcm") if qcm else None
    if q:
        choix = ", ".join('"' + o.replace('"', "'") + '"' for o in q["options"])
        lignes.append(
            "FIN DU TOUR — le QCM de cette diapositive, tel quel, et rien après : dis « " + q["enonce"] + " », puis "
            '<reponse_tableau>{"forme":"qcm","choix":[' + choix + "]}</reponse_tableau>. Ne dis pas la bonne réponse.")
    elif apres:
        lignes.append(f"FIN DU TOUR — une seule phrase qui propose la suite du plan : « نكملو ل {apres['titre']}؟ » "
                      "(ou ta façon de le dire). Pas de <reponse_tableau>, pas d'autre question.")
    else:
        lignes.append("FIN DU TOUR — c'est la dernière diapositive du cours : dis-le en une phrase, sans question.")
    return "\n".join(lignes)


def bloc_retour_qcm(diapo: dict, qcm: dict, reponse: str, juste: Optional[bool], apres: Optional[dict]) -> str:
    """Le tour d'après un QCM : le verdict, la raison, puis la proposition de continuer. Rien de nouveau à l'écran."""
    bonne = qcm["options"][qcm["correct"]]
    if juste is True:
        verdict = f"Sa réponse « {reponse[:80]} » est JUSTE. Dis-le en une phrase (« مزيان، صحيح » + la raison)."
    elif juste is False:
        verdict = (f"Sa réponse « {reponse[:80]} » est FAUSSE ; la bonne est « {bonne} ». Corrige en deux phrases : "
                   "« لا » court, puis la raison avec « حيت ».")
    else:
        verdict = (f"Il a répondu « {reponse[:80]} » au QCM « {qcm['ecrit'] or qcm['enonce']} » ; la bonne réponse est "
                   f"« {bonne} ». Juge sa réponse en une ou deux phrases.")
    fin = (f"Puis UNE phrase qui propose la suite du plan : « نكملو ل {apres['titre']}؟ »." if apres
           else "Puis dis que le cours est fini, en une phrase.")
    return "\n".join([
        f"## RETOUR SUR LE QCM — « {diapo['titre']} »", verdict, fin,
        "Ne repose PAS ce QCM ni aucune autre question ; pas de <reponse_tableau>, pas de <montrer>, pas de tableau "
        "<ui> : la figure reste à l'écran."])


CHOIX_EXERCICE = ("نديرو exercice", "نكملو الدرس")


def bloc_proposer_exercice(notion: dict, exercice: dict, apres: Optional[dict]) -> str:
    """La notion est finie : le tuteur propose l'exercice (jamais ouvert par cet élève), ou de continuer."""
    quoi = (f"un exercice du bac ({exercice['titre']})" if exercice.get("national")
            else f"l'exercice « {exercice['titre']} »")
    lignes = [
        f"## NOTION TERMINÉE — « {notion.get('label', '')} »",
        f"Ce tour, tu n'expliques RIEN de nouveau. En deux phrases : dis qu'on a fini cette notion, puis propose {quoi} "
        "pour vérifier qu'il sait l'appliquer" + (f", ou de continuer vers « {apres['titre']} »" if apres else "") + ".",
        'Termine par : <reponse_tableau>{"forme":"qcm","choix":["' + CHOIX_EXERCICE[0] + '","' + CHOIX_EXERCICE[1]
        + '"]}</reponse_tableau>',
        "N'ouvre rien ce tour : pas de <exercice>, pas de <exam_exercise>, pas de <montrer>, pas de tableau <ui>.",
    ]
    return "\n".join(lignes)


def bloc_ouvrir_exercice(exercice: dict) -> str:
    if exercice.get("national"):
        return ("## EXERCICE ACCEPTÉ — une phrase courte qui l'annonce (« ها هو exercice ديال le bac، خدمو ف le cahier »), "
                f"puis <exam_exercise>{exercice['requete']}</exam_exercise>. Rien d'autre : ni explication, ni question.")
    return ("## EXERCICE ACCEPTÉ — une phrase courte qui l'annonce (« ها هو l'exercice، خدمو ف le cahier »), puis "
            f"<exercice>{exercice['id']}</exercice>. Il s'ouvre en grand : ne lis pas l'énoncé, ne donne aucune "
            "réponse, pas de <montrer> ni de tableau <ui>, pas de question.")


def bloc_reprise_exercice(resultat: str, pertes: list, i: int, essais: int) -> str:
    """Après l'exercice : le point perdu n° i est corrigé (essais = 0) ou réexpliqué autrement (essais ≥ 1)."""
    comment = ("Donne la CORRECTION de ce point, pas à pas (trois à cinq phrases), puis la règle à retenir."
               if essais == 0 else
               f"Il n'a pas encore compris (essai {essais + 1}) : réexplique ce point AUTREMENT — un autre exemple, plus "
               "simple, plus concret — sans répéter tes phrases d'avant.")
    return "@".join([
        f"## APRÈS L'EXERCICE — {resultat}.",
        f"Point à reprendre {i + 1}/{len(pertes)} : « {pertes[i]} ».",
        comment,
        "Termine par « واضح دابا؟ » : c'est la seule question. S'il dit oui, on passe au point suivant ; sinon tu "
        "réexpliqueras autrement. Pas de nouvel exercice, pas de <exercice>, pas de <montrer>, pas de QCM.",
    ]).replace("@", "\n")


def bloc_exercice_reussi(resultat: str) -> str:
    return "@".join([
        f"## APRÈS L'EXERCICE — {resultat}.",
        "Il n'a perdu aucun point. En deux phrases : félicite-le sur ce qu'il a réussi précisément, dis que c'est "
        "noté dans sa progression, puis propose la suite du cours (« نكملو؟ »). Aucune autre question.",
    ]).replace("@", "\n")


def veut_l_exercice(demande: str) -> bool:
    d = (demande or "").lower()
    return bool(re.search(r"exerci|تمرين|تمارين|exo\b|entra[iî]n", d)) or (
        accepte_la_suite(demande) and not re.search(r"نكملو|كمل|الدرس|suite|suivant|continu", d))


#: La dernière ligne de la consigne, à la place de « figure, idée, question ».
RAPPEL = {
    "explique": ("RAPPEL FINAL : tu expliques la diapositive de l'ÉTAPE DU COURS (trois à cinq phrases), SANS aucune "
                 "question de vérification ; tu finis exactement comme le dit « FIN DU TOUR ». "),
    "retour_qcm": "RAPPEL FINAL : le verdict du QCM, sa raison, puis la proposition de continuer ; rien d'autre. ",
    "propose_exercice": "RAPPEL FINAL : deux phrases, puis la balise <reponse_tableau> donnée ; rien d'ouvert. ",
    "ouvre_exercice": "RAPPEL FINAL : une phrase, puis la balise de l'exercice ; rien d'autre. ",
    "retour_exercice": ("RAPPEL FINAL : tu reprends le point de l'exercice donné dans « APRÈS L'EXERCICE », et lui "
                        "seul ; la seule question permise est « واضح دابا؟ ». "),
}
#: (08/12/2026, l'utilisateur : « simplifier ce mode au maximum : une langue et des phrases simples, comme celles de
#: l'entraînement de la voix et des profs dans leurs cours YouTube ; darija, et français pour les mots techniques ou
#: pour la réponse comme le bac l'exige »)
_LANGUE = ("LANGUE — parle comme nos profs dans leurs vidéos : phrases COURTES (douze mots au plus), une idée par "
           "phrase, darija marocaine de tous les jours (« شوف », « دابا », « يعني », « حيت », « ملي », « باش », « من بعد », "
           "« رد البال »), jamais d'arabe classique ni de mot rare. En français seulement : les mots techniques avec leur "
           "article (« la mitose », « le condensateur »), les nombres, et la phrase à écrire sur la copie, dite telle que "
           "le bac l'exige (« فالورقة كتب : … »). Phrases ordinaires tout en darija ; français seulement pour les mots "
           "techniques, les nombres et la réponse à écrire.")


def rappel_final(tour: str) -> str:
    return RAPPEL.get(tour, "") + _LANGUE if tour in RAPPEL else ""


def geste_du_tour(tour: str) -> str:
    """La toute dernière consigne du tour (à la place du « geste de prof » qui demande de finir par une question)."""
    return (
        "\n\n[GESTE DE PROF — ce tour : le cours particulier]\n"
        "Commence ta réponse par la balise <eval>…</eval> : « correct », « partiel » ou « faux » si l'élève vient de "
        "répondre au QCM, « aucune » sinon. Elle est retirée avant l'affichage ; ne la commente jamais.\n"
        "- Tu suis le bloc « ÉTAPE DU COURS », « RETOUR SUR LE QCM », « NOTION TERMINÉE » ou « EXERCICE ACCEPTÉ » "
        "donné plus haut, et lui seul.\n"
        "- Tu ne poses AUCUNE question de vérification, de reformulation ni d'accroche. La seule phrase interrogative "
        "permise est celle que « FIN DU TOUR » te donne (le QCM de la diapositive, ou la proposition de continuer).\n"
        "- Style : chaleureux et simple, comme un prof assis à côté de lui ; pas de flatterie.\n"
        f"- {rappel_final(tour)}\n")
