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


#: (08/12/2026, l'utilisateur : « il ne doit pas poser une question à chaque explication ; deux à trois diapos, il
#: continue de parler avant de poser une question ») : un tour couvre jusqu'à ce nombre de diapositives.
DIAPOS_PAR_QUESTION = 3


def groupe(diapo: Optional[dict], faites: Iterable[str] = (), n: int = DIAPOS_PAR_QUESTION) -> list:
    """La diapositive et les suivantes pas faites du même cours (n au plus), expliquées d'affilée avant UNE question.
    Le groupe s'arrête à deux diapositives quand la troisième change de figure (une seule figure ouverte à la fois)."""
    if not diapo:
        return []
    out = [diapo]
    faites = set(faites)
    for d in diapos_du_cours(diapo["deck_id"])[diapo["rang"] + 1:]:
        if len(out) >= n:
            break
        if d["id"] in faites:
            continue
        if len(out) >= 2 and d["figure"] and d["figure"] not in {x["figure"] for x in out}:
            break
        out.append(d)
    return out


def competence_de(diapo: Optional[dict]) -> Optional[dict]:
    if not diapo:
        return None
    return next((c for c in fiche_libre.competences()
                 if c.get("deck_id") == diapo["deck_id"] and c.get("id") == diapo["competence"]), None)


def bloc_prompt(diapo, apres: Optional[dict] = None) -> str:
    """Ce que le tuteur suit ce tour : la diapositive du mode cours (ou un groupe de 2 à 3), et la suivante."""
    if isinstance(diapo, (list, tuple)):
        return _bloc_groupe(list(diapo), apres)
    if not diapo:
        return ""
    lignes = [
        f"## ÉTAPE DU COURS (enchaînement du mode cours) — « {diapo['deck_titre']} », diapositive {diapo['rang'] + 1}/"
        f"{diapo['total']} : « {diapo['titre']} »",
        "Tu suis CETTE étape, comme le prof du mode cours : même idée, même ordre, même figure, même question. "
        "Reformule à ta façon (3 phrases au plus), sans rien ajouter hors du programme.",
    ]
    if diapo["figure"]:
        lignes.append(f"Figure de l'étape (déjà ouverte à l'écran, pilote-la et nomme ce que tu montres) : "
                      f"{diapo['figure']} « {diapo['legende']} ».")
    if diapo["points"]:
        lignes.append("Ce que l'étape fait voir : " + " ; ".join(diapo["points"]) + ".")
    if diapo["parle"]:
        lignes.append(f"Ce que dit le prof du mode cours : « {diapo['parle']} »")
    if diapo["question"]:
        lignes.append(f"Question de l'étape (pose-la, une seule fois) : « {diapo['question']} »")
    if diapo["trace"]:
        lignes.append(f"Trace écrite de l'étape : « {diapo['trace']} »")
    if apres:
        lignes.append(f"Étape suivante (quand il a répondu juste ou dit « واخا ») : « {apres['titre']} ». "
                      "Ne la commence pas avant.")
    else:
        lignes.append("C'est la dernière étape du cours : après elle, bilan en une phrase, puis le cours suivant du "
                      "programme ou un exercice du bac.")
    lignes.append("Une étape déjà faite n'est JAMAIS reprise ; une question déjà réussie n'est JAMAIS reposée.")
    return "\n".join(lignes)


def _bloc_groupe(diapos: list, apres: Optional[dict]) -> str:
    if not diapos:
        return ""
    if len(diapos) == 1:
        return bloc_prompt(diapos[0], apres)
    d0, k = diapos[0], len(diapos)
    question = next((d["question"] for d in reversed(diapos) if d["question"]), "")
    lignes = [
        f"## ÉTAPE DU COURS (enchaînement du mode cours) — « {d0['deck_titre']} », diapositives {d0['rang'] + 1} à "
        f"{diapos[-1]['rang'] + 1}/{d0['total']}",
        f"Ce tour, tu EXPLIQUES {k} diapositives D'AFFILÉE, dans cet ordre, comme le prof du mode cours qui continue "
        "de parler : deux phrases par diapositive au plus, une transition courte entre elles (« دابا… », « من بعد… »), "
        "AUCUNE question entre elles (ni « واضح؟ », ni « مفهوم؟ »). UNE seule question, à la toute fin. Rien hors du "
        "programme.",
    ]
    for i, d in enumerate(diapos, 1):
        fig = ""
        if d["figure"]:
            fig = f" — figure {d['figure']} « {d['legende']} »" + (" (déjà ouverte)" if i == 1 else "")
        lignes.append(f"{i}. « {d['titre']} »{fig}")
        if d["points"]:
            lignes.append("   Ce qu'elle fait voir : " + " ; ".join(d["points"]) + ".")
        if d["parle"]:
            lignes.append(f"   Ce que dit le prof : « {d['parle'][:450]} »")
    if question:
        lignes.append(f"Question de la fin (une seule fois) : « {question} »")
    trace = " ".join(d["trace"] for d in diapos if d["trace"])[:500]
    if trace:
        lignes.append(f"Trace écrite de ces diapositives : « {trace} »")
    if apres:
        lignes.append(f"Étape suivante (après sa réponse ou « واخا ») : « {apres['titre']} ». Ne la commence pas avant.")
    else:
        lignes.append("C'est la fin du cours : après la réponse, bilan en une phrase, puis le cours suivant du "
                      "programme ou un exercice du bac.")
    lignes.append("Une étape déjà faite n'est JAMAIS reprise ; une question déjà posée n'est JAMAIS reposée.")
    return "\n".join(lignes)


def rappel_final(k: int) -> str:
    """La dernière ligne de la consigne quand un tour enchaîne k diapositives (à la place de « figure, idée, question »)."""
    return (f"RAPPEL FINAL : tu enchaînes les {k} diapositives de l'ÉTAPE DU COURS, deux phrases chacune, SANS "
            "question entre elles ; UNE seule question à la toute fin. Phrases ordinaires tout en darija ; français "
            "seulement pour les mots techniques, les nombres et la réponse à écrire.")
