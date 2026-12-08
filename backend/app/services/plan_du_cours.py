"""Le tuteur du mode libre a le plan du cours en tête (08/12/2026, l'utilisateur, essai en prod).

« Il doit avoir une continuité de cours : il tourne sur la même activité. Il doit avoir un plan en tête pour le finir,
jusqu'à ce que l'élève demande autre chose. » Et : « avant tout passage d'un sujet à l'autre, une petite intro ; ne pas
entrer sans ces intros. »

En prod, le 08/12 au matin : la sommation musculaire revenait tour après tour (même scène, mêmes questions) ; « passe à
autre chose » ouvrait une animation de maths sans un mot pour la présenter.

Le plan, ce sont les compétences du cours dans leur ordre. Une compétence réussie (<eval>correct</eval>) est fermée ;
la suivante du plan devient le sujet dès que l'élève accepte d'avancer (« آه », « واخا », « كمل », « autre chose »).
Chaque passage d'une compétence à une autre commence par une transition dite : ce qu'on vient de finir, ce qui vient,
à quoi ça sert.
"""

from __future__ import annotations

import re
from typing import Iterable, Optional

from app.services import fiche_libre


def cle(comp: Optional[dict]) -> str:
    return f"{comp.get('deck_id')}/{comp.get('id')}" if comp and comp.get("deck_id") and comp.get("id") else ""


def competences_du_cours(deck_id: str) -> list[dict]:
    """Les compétences du cours, dans l'ordre du cours."""
    return [c for c in fiche_libre.competences() if c.get("deck_id") == deck_id]


def suivante(comp: Optional[dict], fermees: Iterable[str] = ()) -> Optional[dict]:
    """La compétence qui suit `comp` dans le plan et n'est pas encore fermée ; None à la fin du cours."""
    if not comp:
        return None
    plan = competences_du_cours(str(comp.get("deck_id") or ""))
    fermees = set(fermees) | {cle(comp)}
    rang = next((i for i, c in enumerate(plan) if c.get("id") == comp.get("id")), -1)
    for c in plan[rang + 1:]:
        if cle(c) not in fermees:
            return c
    return None


def _famille(deck_id: str) -> tuple[str, int]:
    """(matière du programme, numéro du chapitre) : « phys_ch11_… » → (chimie, 11) ; « svt_ch3_… » → (svt, 3)."""
    m = re.match(r"([a-z]+)_ch(\d+)_", deck_id or "")
    if not m:
        return ("", 0)
    pre, n = m.group(1), int(m.group(2))
    if pre == "phys":
        return ("chimie" if n >= 9 else "physique", n)
    return (pre, n)


def cours_suivant(comp: Optional[dict], fermees: Iterable[str] = ()) -> Optional[dict]:
    """(08/12/2026, l'utilisateur : « toujours lié au programme, la même structure que le mode cours ») À la fin d'un
    cours, la première notion pas encore faite du cours SUIVANT du programme, dans l'ordre du mode cours."""
    if not comp:
        return None
    fam, n = _famille(str(comp.get("deck_id") or ""))
    if not fam:
        return None
    decks: dict[str, int] = {}
    for c in fiche_libre.competences():
        d = str(c.get("deck_id") or "")
        f, k = _famille(d)
        if f == fam and k > n and "reference" not in d:
            decks.setdefault(d, k)
    fermees = set(fermees)
    for d in sorted(decks, key=lambda x: decks[x]):
        for c in competences_du_cours(d):
            if cle(c) not in fermees:
                return c
    return None


#: L'élève accepte d'avancer, ou demande lui-même la suite sans nommer de notion.
_AVANCER = re.compile(
    r"^\W*(?:آه|اه|إيه|ايه|اييه|واخا|اوكي|ok|okay|oui|ouais|d'accord|صافي|مزيان|يلاه|يالاه|نكملو|كمل|زيد|نزيدو|"
    r"فهمت|فهمتها|continue[rz]?|suivant|la suite|vas-y|go)\b", re.IGNORECASE)


def veut_avancer(demande: str) -> bool:
    """« آه », « واخا نكملو », « passe à autre chose » : une réponse courte qui accepte la suite, sans nouvelle notion."""
    d = (demande or "").strip()
    if not d or fiche_libre.nouvelle_question(d):
        return False
    if fiche_libre._CHANGEMENT_DE_SUJET.search(d):
        return True
    return len(d.split()) <= 6 and bool(_AVANCER.search(d))


def bloc_prompt(comp: Optional[dict], fermees: Iterable[str] = (), precedente: Optional[dict] = None) -> str:
    """Le plan du cours, et la transition obligatoire quand le sujet change."""
    if not comp:
        return ""
    plan = competences_du_cours(str(comp.get("deck_id") or ""))
    if len(plan) < 2:
        plan = plan or [comp]
    fermees = set(fermees)
    ici = cle(comp)
    apres = suivante(comp, fermees)
    autre_cours = None if apres else cours_suivant(comp, fermees)
    morceaux = []
    for i, c in enumerate(plan, 1):
        k = cle(c)
        marque = " ✓ faite" if k in fermees and k != ici else (" ◀ EN COURS" if k == ici else "")
        if apres and k == cle(apres):
            marque = " (la suivante)"
        morceaux.append(f"{i}. {c.get('label', c.get('id'))}{marque}")
    lignes = [f"PLAN DU COURS « {comp.get('deck_titre', '')} » (tu l'as en tête, tu le mènes jusqu'au bout) : "
              + " ; ".join(morceaux) + ".",
              "CONTINUITÉ : reste sur la compétence EN COURS jusqu'à ce que l'élève réponde juste à sa question ; "
              "ne refais pas la même figure ni la même question deux fois. Dès qu'il a réussi, dis-le, puis annonce la "
              "suivante du plan (« دابا غادي ندوزو لـ … ») et demande s'il est prêt : c'est toi qui fais avancer le cours, "
              "sauf s'il demande autre chose."
              + ("" if apres else " C'est la dernière compétence du cours : après elle, fais le bilan du cours en une "
                                 "phrase et propose le cours suivant du programme"
                                 + (f" « {autre_cours.get('deck_titre', '')} » (première notion : "
                                    f"« {autre_cours.get('label', '')} »)" if autre_cours else "")
                                 + " ou un exercice du bac.")]
    if ici in fermees:
        # 08/12/2026 (prod, l'utilisateur : « il retourne et répète la même chose ; il doit vérifier la notion UNE
        # fois et passer à autre chose ») : C6 réussie quatre fois, le brin complémentaire redemandé.
        suite = apres or autre_cours
        lignes.append(
            f"⛔ « {comp.get('label', '')} » est DÉJÀ VÉRIFIÉE cette séance : ne pose AUCUNE nouvelle question dessus (ni la "
            "même, ni une variante), ne la réexplique pas. Dis-lui qu'il l'a, puis "
            + (f"annonce « {suite.get('label', '')} »"
               + ("" if suite.get("deck_id") == comp.get("deck_id") else f" (cours « {suite.get('deck_titre', '')} »)")
               if suite else "propose un exercice du bac sur ce cours")
            + " et demande s'il est prêt.")
    change = bool(precedente and cle(precedente) and cle(precedente) != ici)
    if change:
        meme_cours = precedente.get("deck_id") == comp.get("deck_id")
        lignes.append(
            "TRANSITION OBLIGATOIRE (le sujet change ce tour) : AVANT toute figure et toute explication, ta première "
            f"phrase ferme « {precedente.get('label', '')} »"
            + ("" if meme_cours else f" (cours « {precedente.get('deck_titre', '')} »)")
            + f" et présente « {comp.get('label', '')} »"
            + ("" if meme_cours else f", du cours « {comp.get('deck_titre', '')} »")
            + " : ce qu'on va voir et à quoi ça sert, en une phrase (« مزيان، سالينا … دابا غادي نشوفو … باش … »). "
              "Cette phrase s'AJOUTE aux 3 phrases de la FORME : c'est la seule introduction permise, et elle est "
              "obligatoire. Jamais d'entrée directe dans la nouvelle notion ; la figure montrée est celle du NOUVEAU "
              "sujet.")
    return "\n".join(lignes)


_TRANSITION = re.compile(r"دابا|غادي ن|ندوزو|نمشيو|سالينا|نبداو|نشوفو|ننتقلو|maintenant|passons|on passe|نتقلو",
                         re.IGNORECASE)


def transition_dite(reponse: str) -> bool:
    """La première ou la deuxième phrase de la réponse annonce-t-elle le nouveau sujet ? (contrôle du journal)"""
    texte = re.sub(r"<[^>]+>", " ", reponse or "").strip()
    debut = " ".join(re.split(r"(?<=[.!?؟…])\s+", texte)[:2])
    return bool(_TRANSITION.search(debut))


def etat(comp: Optional[dict], fermees: Iterable[str] = ()) -> Optional[dict]:
    """Le plan pour la page : chaque notion faite, en cours ou à venir (« le suivi du plan comme le cours »)."""
    if not comp:
        return None
    plan = competences_du_cours(str(comp.get("deck_id") or "")) or [comp]
    fermees, ici = set(fermees), cle(comp)
    notions = [{"id": c.get("id"), "label": c.get("label", c.get("id")),
                "etat": "en_cours" if cle(c) == ici else ("faite" if cle(c) in fermees else "a_venir")}
               for c in plan]
    return {"deck_id": comp.get("deck_id"), "cours_titre": comp.get("deck_titre", ""), "notions": notions,
            "faites": sum(n["etat"] == "faite" for n in notions), "total": len(notions)}
