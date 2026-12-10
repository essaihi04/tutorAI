"""Le bilan de la semaine et l'alerte d'absence, pour les parents (10 décembre 2026).

Demande de l'utilisateur : impliquer les parents. « Commence par le bilan du dimanche et l'alerte d'absence. »
Le parent veut savoir trois choses : mon enfant travaille-t-il, progresse-t-il, où en est-il. Ici :
  - le travail des 7 derniers jours : jours travaillés, temps passé ;
  - ce qui est NOUVEAU : les compétences acquises cette semaine (acquises aujourd'hui, pas encore il y a 7 jours) ;
  - une ou deux compétences à revoir ;
  - l'absence : nombre de jours depuis le dernier jour de travail (alerte à partir de `SEUIL_ABSENCE`).
Jamais le détail : ni les questions posées au tuteur, ni les erreurs une par une (l'élève ne doit pas se sentir épié).

Les messages sont prêts à envoyer par WhatsApp, en français et en darija ; l'envoi se fait à la main depuis l'admin
(un lien wa.me), et chaque envoi est noté dans `data/messages_parents/journal.jsonl` pour ne pas écrire deux fois.
"""
from __future__ import annotations

import json
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from typing import Any, Optional

from app.services import memoire_longue as ml, planning_eleve as pl, stats_cours, suivi_acquis

JOURS_SEMAINE = 7
SEUIL_ABSENCE = 5            # jours sans travail avant de prévenir le parent
MAX_NOUVEAUX = 3
MAX_A_REVOIR = 2
DUREE_MAX_SEANCE_S = 3 * 3600
TYPES_MESSAGE = ("bilan", "absence")
JOURNAL = Path(__file__).resolve().parents[2] / "data" / "messages_parents" / "journal.jsonl"


def debut_annee(jour: date) -> date:
    """Le 1er juillet qui précède : une fois le bac passé (juin), demandes et comptes sont ceux de la promotion
    suivante. Les comptes d'avant, sans travail depuis, sont d'anciens élèves."""
    return date(jour.year if jour.month >= 7 else jour.year - 1, 7, 1)


def est_ancien(cree_le: Optional[str], dernier_jour: Optional[str], jour: date) -> bool:
    """Ancien élève : compte créé avant le début de l'année ET aucun jour de travail depuis."""
    debut = debut_annee(jour).isoformat()
    if not cree_le or str(cree_le)[:10] >= debut:
        return False
    return not (dernier_jour and dernier_jour >= debut)


def _duree(minutes: int) -> str:
    if minutes < 60:
        return f"{minutes} min"
    h, m = divmod(minutes, 60)
    return f"{h} h {m:02d}" if m else f"{h} h"


def _minutes(stats: list[dict], acquis: list[dict], debut: datetime) -> int:
    """Le temps de la semaine : les battements du lecteur de cours + la durée des séances en mode libre."""
    total = 0
    for e in stats:
        t = ml._instant(e)
        if t and t >= debut and e.get("type") == "temps":
            total += int(e.get("secondes") or 0)
    for e in acquis:
        t = ml._instant(e)
        if t and t >= debut and e.get("evenement") == "seance_bilan":
            total += max(0, min(DUREE_MAX_SEANCE_S, int(e.get("duree_s") or 0)))
    return round(total / 60)


def _competences(acquis: list[dict], debut: datetime, decks: Optional[dict[str, dict]] = None) -> tuple[list[str], list[str]]:
    """(nouvelles compétences acquises depuis `debut`, compétences à revoir) sur les cours travaillés cette semaine."""
    decks = stats_cours.cours_alleges() if decks is None else decks
    reponses: dict[str, list[dict]] = {}
    for e in acquis:
        if not e.get("evenement"):                       # séances, cahier, pauses : pas des réponses
            reponses.setdefault(str(e.get("deck_id") or ""), []).append(e)
    nouveaux: list[str] = []
    a_revoir: list[str] = []
    vus: set[int] = set()
    for deck in decks.values():
        if id(deck) in vus:
            continue
        vus.add(id(deck))
        evs = [e for k in (deck.get("stable_id"), deck.get("id")) if k for e in reponses.get(str(k), [])]
        recents = [e for e in evs if (t := ml._instant(e)) and t >= debut]
        if not recents:
            continue
        avant = {c["id"]: c["statut"] for c in suivi_acquis.bilan([e for e in evs if e not in recents], deck)["competences"]}
        for c in suivi_acquis.bilan(evs, deck)["competences"]:
            if c["statut"] == "acquis" and avant.get(c["id"]) != "acquis":
                nouveaux.append(c["label"])
            elif c["statut"] == "non_acquis":
                a_revoir.append(c["label"])
    return nouveaux, a_revoir


def bilan(student_id: str, maintenant: Optional[datetime] = None, decks: Optional[dict[str, dict]] = None,
          acquis: Optional[list[dict]] = None, stats: Optional[list[dict]] = None) -> dict[str, Any]:
    """La semaine d'un élève (les 7 derniers jours, aujourd'hui compris) et son absence."""
    maintenant = maintenant or ml.maintenant_utc()
    acquis = suivi_acquis.lire(student_id) if acquis is None else acquis
    stats = stats_cours.lire(student_id) if stats is None else stats
    aujourdhui: date = ml.jour_local(maintenant)
    premier = aujourdhui - timedelta(days=JOURS_SEMAINE - 1)
    debut = datetime.combine(premier, time.min, tzinfo=ml.FUSEAU).astimezone(timezone.utc)

    travailles = sorted(pl.jours_travailles(list(acquis) + list(stats)))
    cette_semaine = [j for j in travailles if premier.isoformat() <= j <= aujourdhui.isoformat()]
    dernier = travailles[-1] if travailles else None
    absence = (aujourdhui - date.fromisoformat(dernier)).days if dernier else None
    nouveaux, a_revoir = _competences(acquis, debut, decks)
    return {
        "du": premier.isoformat(), "au": aujourdhui.isoformat(),
        "jours": len(cette_semaine), "minutes": _minutes(stats, acquis, debut),
        "nouveaux": nouveaux[:MAX_NOUVEAUX], "nouveaux_total": len(nouveaux),
        "a_revoir": a_revoir[:MAX_A_REVOIR],
        "dernier_jour": dernier, "absence_jours": absence,
        "a_commence": bool(travailles),
        "alerte": bool(travailles) and absence is not None and absence >= SEUIL_ABSENCE,
    }


# ── Les messages ──────────────────────────────────────────────────────────────

def _jour_fr(iso: str) -> str:
    d = date.fromisoformat(iso)
    mois = ("janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre")
    return f"{d.day} {mois[d.month - 1]}"


def message_bilan(prenom: str, b: dict, langue: str = "fr") -> str:
    prenom = prenom.strip() or "votre enfant"
    plus = b["nouveaux_total"] - len(b["nouveaux"])
    nouveaux = ", ".join(b["nouveaux"]) + (f" (+{plus})" if plus > 0 else "")
    a_revoir = ", ".join(b["a_revoir"])
    if langue == "ar":
        if not b["jours"]:
            return (f"السلام عليكم، معاكم Moalim.\nهاد السيمانة {prenom} ما خدمش فـ Moalim. "
                    "كلمة تشجيع منكم غادي تعاونو يرجع للخدمة.")
        lignes = [f"السلام عليكم، معاكم Moalim. هادي حصيلة {prenom} هاد السيمانة:",
                  f"• أيام الخدمة: {b['jours']} من 7 · الوقت: {_duree(b['minutes'])}"]
        if nouveaux:
            lignes.append(f"• الجديد اللي تفهم مزيان: {nouveaux}")
        if a_revoir:
            lignes.append(f"• خاص المراجعة ديال: {a_revoir}")
        return "\n".join(lignes + ["سيمانة مباركة!"])
    if not b["jours"]:
        return (f"Bonjour, ici Moalim.\nCette semaine, {prenom} n'a pas travaillé sur Moalim. "
                "Un mot d'encouragement de votre part l'aidera à reprendre.")
    lignes = [f"Bonjour, ici Moalim. Le bilan de {prenom} cette semaine :",
              f"• Jours de travail : {b['jours']} sur 7 · Temps : {_duree(b['minutes'])}"]
    if nouveaux:
        lignes.append(f"• Nouveau, bien compris : {nouveaux}")
    if a_revoir:
        lignes.append(f"• À revoir : {a_revoir}")
    return "\n".join(lignes + ["Bonne semaine !"])


def message_absence(prenom: str, b: dict, langue: str = "fr") -> str:
    prenom = prenom.strip() or "votre enfant"
    n = b.get("absence_jours")
    if langue == "ar":
        if n is None:
            return (f"السلام عليكم، معاكم Moalim.\n{prenom} مازال ما بدا الخدمة فـ Moalim. "
                    "شي دقايق كل نهار كافيين. عافاكم شجعوه(ا) يبدا.")
        return (f"السلام عليكم، معاكم Moalim.\n{prenom} ما خدمش فـ Moalim هادي {n} أيام. "
                "شي دقايق كل نهار كافيين باش يبقى الإيقاع. عافاكم شجعوه(ا) يرجع.")
    if n is None:
        return (f"Bonjour, ici Moalim.\n{prenom} n'a pas encore commencé à travailler sur Moalim. "
                "Quelques minutes par jour suffisent. Pouvez-vous l'encourager à commencer ?")
    return (f"Bonjour, ici Moalim.\n{prenom} n'a pas travaillé sur Moalim depuis {n} jours "
            f"(dernière séance : le {_jour_fr(b['dernier_jour'])}). Quelques minutes par jour suffisent pour garder le rythme. "
            "Pouvez-vous l'encourager à reprendre ?")


# ── Le journal des envois ─────────────────────────────────────────────────────

def noter_envoi(student_id: str, type_: str, maintenant: Optional[datetime] = None) -> dict:
    if type_ not in TYPES_MESSAGE:
        raise ValueError("type de message inconnu")
    e = {"student_id": str(student_id), "type": type_,
         "quand": (maintenant or ml.maintenant_utc()).isoformat(timespec="seconds")}
    JOURNAL.parent.mkdir(parents=True, exist_ok=True)
    with JOURNAL.open("a", encoding="utf-8") as f:
        f.write(json.dumps(e, ensure_ascii=False) + "\n")
    return e


def derniers_envois() -> dict[str, dict[str, str]]:
    """Identifiant de l'élève (ou de sa demande, pour les envois d'avant le 10/12/2026) → {type: dernier envoi}."""
    out: dict[str, dict[str, str]] = {}
    if not JOURNAL.exists():
        return out
    for ligne in JOURNAL.read_text(encoding="utf-8").splitlines():
        try:
            e = json.loads(ligne)
        except json.JSONDecodeError:
            continue
        cle = e.get("student_id") or e.get("request_id")
        if e.get("type") in TYPES_MESSAGE and cle:
            out.setdefault(str(cle), {})[e["type"]] = str(e.get("quand") or "")
    return out
