"""Le suivi des acquis, par compétence (skill `suivi-des-acquis`, 8 novembre 2026).

Chaque cours est découpé en COMPÉTENCES (`deck.competences`, et `competence_ids` sur chaque diapositive). Chaque
réponse de l'élève à une question du cours est notée avec la compétence visée et la MANIÈRE dont la notion lui a
été expliquée juste avant (simulation, image, tableau, formules écrites, le tuteur a montré, l'élève a manipulé,
la variante du tuteur, exercice ou question du cours). On en tire, par compétence :
  - un statut : acquis (juste du premier coup), partiel (juste au deuxième essai), non acquis (faux deux fois),
    non évalué ;
  - le trajet : ce qui a été essayé, dans l'ordre, et avec quelle méthode ;
  - les méthodes qui marchent avec CET élève (taux de réussite par méthode) et, pour chaque lacune, la méthode
    avec laquelle la reprendre (la mieux réussie chez lui, différente de celle qui a échoué).
Une question de PRÉDICTION (`type: "prediction"`, posée avant l'explication, 11 novembre 2026) est gardée dans le
trajet mais n'entre ni dans le score ni dans les méthodes : se tromper en prévoyant n'est pas une erreur de compétence.
Une question PASSÉE (bouton « Passer », `passee: true` et `correct: null`, 12 novembre 2026) est notée « passee » : ni
réussie ni une erreur, hors score et hors méthodes, jamais acquise, sans reprise ; la compétence compte ses `passees`.
Un RAPPEL de prérequis sauté (`type: "rappel_saute"`, `concentration.rappel`, 18 novembre 2026 : son diagnostic a été
réussi du premier coup) ou rouvert à la demande (`type: "rappel_revu"`, bouton « 🔁 Revoir le rappel ») n'est pas une
réponse : hors score et hors méthodes, il est gardé dans le trajet et dans `rappels` de la compétence.
Le bilan nourrit le mode libre (`bloc_prompt`) et la préparation du cours suivant (`lacunes`).

Stockage : un fichier JSONL par élève dans `data/suivi_acquis/` (aucune table avant la validation de
l'utilisateur ; la même fonction `enregistrer` pourra écrire dans Supabase ensuite).
"""
from __future__ import annotations

import json
import re
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Optional

DOSSIER = Path(__file__).resolve().parents[2] / "data" / "suivi_acquis"

SEUIL_ACQUIS, SEUIL_PARTIEL = 0.8, 0.4
#: les événements d'un rappel de prérequis (sauté car déjà su, ou revu à la demande) : ni une réponse, ni un score
TYPES_RAPPEL = ("rappel_saute", "rappel_revu")

#: Comment on nomme chaque méthode à l'élève et au tuteur.
NOMS_METHODES = {
    "simulation": "une simulation manipulée au tableau",
    "image": "une image commentée",
    "table": "un tableau comparatif",
    "schema": "un schéma ou un croquis légendé",
    "animation": "une animation pas à pas",
    "scene": "une scène du cours (expérience, document)",
    "scientific": "une figure scientifique",
    "tableau": "le tableau écrit du tuteur",
    "aucun": "l'explication orale seule",
    "formules": "les formules écrites au moment où elles sont dites",
    "tuteur_montre": "le tuteur qui montre du doigt au rythme de la voix",
    "eleve_manipule": "l'élève qui manipule lui-même la simulation",
    "variante": "la comparaison faite par le tuteur (variante)",
    "exercice": "un exercice d'application",
    "question_cours": "une question de cours",
    "vrai_faux": "un vrai/faux",
    "qcm": "un QCM",
    "directe": "une réponse rédigée",
}


def _nettoyer(s: Any) -> str:
    return re.sub(r"[^a-z0-9_]", "", str(s or "").lower())


def methodes_de(evenement: dict) -> list[str]:
    """Les méthodes employées sur la diapositive avant la question, en étiquettes."""
    m = evenement.get("methodes") or {}
    out = [_nettoyer(m.get("visuel") or "aucun") or "aucun"]
    if (m.get("formules_au_centre") or 0) > 0:
        out.append("formules")
    if (m.get("tuteur_a_montre") or 0) > 0:
        out.append("tuteur_montre")
    if m.get("eleve_a_manipule"):
        out.append("eleve_manipule")
    if m.get("variante_du_tuteur"):
        out.append("variante")
    out.append("exercice" if m.get("exercice") else "question_cours")
    t = _nettoyer(evenement.get("type"))
    if t in ("qcm", "vrai_faux", "directe"):
        out.append(t)
    return out


def score_question(tentatives: list[dict]) -> Optional[float]:
    """1 : juste du premier coup ; 0,5 : juste au 2e essai ; 0 : jamais juste ; None : rien de jugeable.
    Une question PASSÉE (`passee: true`, bouton « Passer ») n'est pas jugée : ni réussie, ni une erreur."""
    juges = [t for t in tentatives if t.get("correct") is not None and not t.get("passee")]
    if not juges:
        return None
    for t in sorted(juges, key=lambda x: x.get("tentative", 1)):
        if t["correct"]:
            return 1.0 if t.get("tentative", 1) <= 1 else 0.5
    return 0.0


def statut(score: Optional[float]) -> str:
    if score is None:
        return "non_evalue"
    return "acquis" if score >= SEUIL_ACQUIS else "partiel" if score >= SEUIL_PARTIEL else "non_acquis"


def competences_du_cours(deck: dict) -> tuple[list[dict], dict[str, list[str]]]:
    """(compétences déclarées, diapositive → compétences). Sans déclaration : une compétence par activité."""
    comps = list(deck.get("competences") or [])
    par_diapo: dict[str, list[str]] = {}
    if comps:
        ids = {c["id"] for c in comps}
        for a in deck.get("activities", []):
            for s in a.get("slides", []):
                par_diapo[s["id"]] = [c for c in (s.get("competence_ids") or []) if c in ids]
        return comps, par_diapo
    for a in deck.get("activities", []):
        comps.append({"id": a["id"], "label": a.get("title", a["id"])})
        for s in a.get("slides", []):
            par_diapo[s["id"]] = [a["id"]]
    return comps, par_diapo


def charger_deck(deck_id: str) -> Optional[dict]:
    """Le cours (manifeste local `data/courses/*.json`) dont l'id ou le stable_id est `deck_id`."""
    if not deck_id:
        return None
    dossier = Path(__file__).resolve().parents[2] / "data" / "courses"
    # en_attente/ ensuite : le mode libre note aussi les compétences des cours refaits (04/12/2026)
    for p in sorted(dossier.glob("*.json")) + sorted(dossier.glob("en_attente/*.json")):
        try:
            m = json.loads(p.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if isinstance(m, dict) and deck_id in (m.get("id"), m.get("stable_id")):
            return m
    return None


# ── Enregistrement ──────────────────────────────────────────────────────────

def _fichier(student_id: str) -> Path:
    DOSSIER.mkdir(parents=True, exist_ok=True)
    return DOSSIER / f"{_nettoyer(student_id) or 'inconnu'}.jsonl"


def enregistrer(student_id: str, evenement: dict) -> dict:
    e = {**evenement, "student_id": student_id, "quand": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    with _fichier(student_id).open("a", encoding="utf-8") as f:
        f.write(json.dumps(e, ensure_ascii=False) + "\n")
    return e


def lire(student_id: str, deck_id: Optional[str] = None) -> list[dict]:
    p = _fichier(student_id)
    if not p.exists():
        return []
    out = []
    for ligne in p.read_text(encoding="utf-8").splitlines():
        try:
            e = json.loads(ligne)
        except json.JSONDecodeError:
            continue
        if deck_id is None or e.get("deck_id") == deck_id:
            out.append(e)
    return out


# ── Bilan ───────────────────────────────────────────────────────────────────

def bilan(evenements: Iterable[dict], deck: dict) -> dict:
    """Le bilan d'un élève sur un cours : statut, trajet et méthodes par compétence ; méthodes qui marchent."""
    comps, par_diapo = competences_du_cours(deck)
    labels = {c["id"]: c.get("label", c["id"]) for c in comps}
    # question → tentatives
    questions: dict[tuple[str, str], list[dict]] = defaultdict(list)
    predictions: dict[tuple[str, str], list[dict]] = defaultdict(list)
    rappels: dict[str, dict] = {}
    for e in evenements:
        if e.get("type") in TYPES_RAPPEL:
            r = rappels.setdefault(e.get("slide_id", ""), {"slide_id": e.get("slide_id", ""), "slide_title": e.get("slide_title", ""),
                                                          "saute": False, "revu": False, "competence_ids": e.get("competence_ids") or []})
            r["saute" if e["type"] == "rappel_saute" else "revu"] = True
            continue
        cible = predictions if e.get("type") == "prediction" else questions
        cible[(e.get("slide_id", ""), e.get("cle", "q"))].append(e)
    # `dit` : le nom de la compétence tel que la voix le dit (sans symbole), pour que le tuteur nomme les lacunes à voix haute
    par_comp: dict[str, dict] = {c["id"]: {"id": c["id"], "label": labels[c["id"]], "dit": c.get("dit") or "", "questions": [], "predictions": [], "rappels": [], "trajet": []} for c in comps}
    reussites: dict[str, list[float]] = defaultdict(list)
    for (slide_id, cle), tent in questions.items():
        sc = score_question(tent)
        premier = min(tent, key=lambda t: t.get("tentative", 1))
        meths = methodes_de(premier)
        cibles = (premier.get("competence_ids") or par_diapo.get(slide_id) or [])
        # passée sans réponse jugée : statut à part (pas une erreur, pas acquise, pas de reprise, hors score)
        passee = sc is None and any(t.get("passee") for t in tent)
        q = {"slide_id": slide_id, "slide_title": premier.get("slide_title", ""), "cle": cle, "enonce": premier.get("enonce", ""),
             "score": sc, "statut": "passee" if passee else statut(sc), "methodes": meths, "passee": passee,
             "essais": [{"tentative": t.get("tentative", 1), "reponse": t.get("reponse", ""), "correct": t.get("correct"), "passee": bool(t.get("passee"))} for t in sorted(tent, key=lambda t: t.get("tentative", 1))]}
        if sc is not None:
            for mth in meths:
                reussites[mth].append(sc)
        for cid in cibles:
            if cid in par_comp:
                par_comp[cid]["questions"].append(q)
                par_comp[cid]["trajet"].append(f"{q['slide_title'] or slide_id} : {q['statut']} ({', '.join(NOMS_METHODES.get(m, m) for m in meths[:3])})")
    # Les prédictions : notées pour le trajet (ce que l'élève pensait avant l'explication), jamais dans le score.
    for (slide_id, cle), tent in predictions.items():
        premier = min(tent, key=lambda t: t.get("tentative", 1))
        juste = premier.get("correct")
        p = {"slide_id": slide_id, "slide_title": premier.get("slide_title", ""), "cle": cle, "enonce": premier.get("enonce", ""),
             "reponse": premier.get("reponse", ""), "juste_du_premier_coup": juste}
        for cid in (premier.get("competence_ids") or par_diapo.get(slide_id) or []):
            if cid in par_comp:
                par_comp[cid]["predictions"].append(p)
                verdict = "juste" if juste else "fausse" if juste is False else "non jugée"
                par_comp[cid]["trajet"].append(f"{p['slide_title'] or slide_id} : prédiction {verdict} (avant l'explication, non notée)")
    # Les rappels de prérequis sautés ou revus : dans le trajet, jamais dans le score.
    for slide_id, r in rappels.items():
        etat = "sauté puis revu à la demande" if r["saute"] and r["revu"] else "sauté (diagnostic réussi du premier coup)" if r["saute"] else "revu à la demande"
        for cid in (r["competence_ids"] or par_diapo.get(slide_id) or []):
            if cid in par_comp:
                par_comp[cid]["rappels"].append({k: r[k] for k in ("slide_id", "slide_title", "saute", "revu")})
                par_comp[cid]["trajet"].append(f"Rappel {r['slide_title'] or slide_id} : {etat} (non noté)")
    taux = {m: round(sum(v) / len(v), 2) for m, v in reussites.items() if v}
    marchent = [m for m, _ in sorted(taux.items(), key=lambda kv: -kv[1]) if taux[m] >= SEUIL_ACQUIS]
    for c in par_comp.values():
        scores = [q["score"] for q in c["questions"] if q["score"] is not None]
        c["score"] = round(sum(scores) / len(scores), 2) if scores else None
        c["statut"] = statut(c["score"])
        # Une question réussie seulement au 2e essai (ou ratée) laisse la compétence au mieux « partielle », même si la
        # moyenne atteint le seuil : elle reviendra en reprise (règle de l'utilisateur, 15 novembre 2026).
        if c["statut"] == "acquis" and any(s < 1.0 for s in scores):
            c["statut"] = "partiel"
        c["passees"] = sum(1 for q in c["questions"] if q.get("passee"))
        if c["statut"] in ("non_acquis", "partiel"):
            ratees = {m for q in c["questions"] if q["score"] is not None and q["score"] < SEUIL_ACQUIS for m in q["methodes"]}
            c["methodes_qui_ont_echoue"] = sorted(ratees)
            # la méthode avec laquelle reprendre : la mieux réussie chez lui, autre que celles qui ont échoué ;
            # à défaut, la simulation manipulée par l'élève puis l'exercice, qui marchent le plus souvent.
            candidates = [m for m in marchent if m not in ratees] or [m for m in ("eleve_manipule", "simulation", "exercice", "vrai_faux") if m not in ratees] or ["simulation"]
            c["a_reprendre_avec"] = candidates[:2]
    return {"competences": list(par_comp.values()), "taux_par_methode": taux, "methodes_qui_marchent": marchent,
            "resume": {s: [c["label"] for c in par_comp.values() if c["statut"] == s] for s in ("acquis", "partiel", "non_acquis", "non_evalue")}}


# ── La méthode de l'élève, par matière et récente (04/12/2026) ───────────────
# Demande de l'utilisateur : la méthode qui marche avec un élève n'est pas la même en maths et en SVT, et elle
# change avec le temps. On la calcule donc PAR MATIÈRE, sur les réponses jugées, en donnant plus de poids aux
# essais récents : le poids d'un essai est divisé par deux chaque fois que DEMI_VIE_ESSAIS essais plus récents
# de la même matière sont venus après lui.

DEMI_VIE_ESSAIS = 5
#: ce qui dit la forme de la question, pas la manière d'expliquer : hors du choix de la méthode
FORMES_DE_QUESTION = ("question_cours", "exercice", "qcm", "vrai_faux", "directe")
#: assez d'essais récents pour parler de « ce qui marche » (≈ deux essais tout récents)
POIDS_MINIMUM = 1.5


def matiere_du_cours(deck_id: str) -> str:
    """maths, pc (physique et chimie) ou svt, d'après l'identifiant du cours."""
    t = str(deck_id or "").lower()
    if t.startswith("svt") or "biolog" in t:
        return "svt"
    if t.startswith("math"):
        return "maths"
    if t.startswith(("phys", "chem", "chim")):
        return "pc"
    return ""


def _essais_juges(evenements: Iterable[dict]) -> list[tuple[dict, float]]:
    """(premier essai, score) de chaque question jugée, dans l'ordre du temps (hors prédictions, rappels, passées)."""
    questions: dict[tuple, list[dict]] = defaultdict(list)
    ordre: dict[tuple, int] = {}
    for i, e in enumerate(evenements):
        if e.get("type") in TYPES_RAPPEL or e.get("type") == "prediction":
            continue
        cle = (e.get("deck_id", ""), e.get("slide_id", ""), e.get("cle", "q"))
        questions[cle].append(e)
        ordre.setdefault(cle, i)
    sortie = []
    for cle, tent in questions.items():
        sc = score_question(tent)
        if sc is None:
            continue
        premier = min(tent, key=lambda t: t.get("tentative", 1))
        sortie.append((ordre[cle], str(premier.get("quand") or ""), premier, sc))
    sortie.sort(key=lambda x: (x[1], x[0]))   # l'heure d'abord ; à défaut, l'ordre du fichier
    return [(p, sc) for _, _, p, sc in sortie]


def methodes_par_matiere(evenements: Iterable[dict], matiere: str) -> dict:
    """Ce qui marche avec l'élève dans CETTE matière, les essais récents pesant plus que les anciens.

    Rend {"taux": {méthode: réussite pondérée}, "poids": {méthode: poids des essais}, "ordre": [méthodes, la
    meilleure d'abord], "d_abord": la méthode à essayer d'abord ("" si on ne sait pas encore)}.
    """
    essais = [(p, sc) for p, sc in _essais_juges(evenements) if matiere_du_cours(p.get("deck_id")) == matiere]
    somme: dict[str, float] = defaultdict(float)
    poids: dict[str, float] = defaultdict(float)
    n = len(essais)
    for rang, (premier, sc) in enumerate(essais):
        w = 0.5 ** ((n - 1 - rang) / DEMI_VIE_ESSAIS)
        for m in set(methodes_de(premier)):
            if m in FORMES_DE_QUESTION:
                continue
            somme[m] += w * sc
            poids[m] += w
    taux = {m: round(somme[m] / poids[m], 2) for m in poids if poids[m] > 0}
    solides = [m for m in taux if poids[m] >= POIDS_MINIMUM]
    ordre = sorted(solides, key=lambda m: (-taux[m], -poids[m]))
    d_abord = next((m for m in ordre if taux[m] >= SEUIL_PARTIEL and m != "aucun"), "")
    return {"taux": taux, "poids": {m: round(v, 2) for m, v in poids.items()}, "ordre": ordre, "d_abord": d_abord}


def methodes_ratees_sur(evenements: Iterable[dict], deck_id: str, competence_id: str) -> list[str]:
    """Les méthodes dont le DERNIER essai sur cette compétence a échoué (une réussite plus récente les relève)."""
    dernier: dict[str, float] = {}
    for premier, sc in _essais_juges(evenements):
        if premier.get("deck_id") != deck_id or competence_id not in (premier.get("competence_ids") or []):
            continue
        for m in set(methodes_de(premier)):
            if m not in FORMES_DE_QUESTION:
                dernier[m] = sc
    return sorted(m for m, sc in dernier.items() if sc < SEUIL_ACQUIS)


def lacunes(b: dict) -> list[dict]:
    """Les compétences à retravailler, avec la méthode conseillée : pour le mode libre et le cours suivant."""
    return [{"id": c["id"], "label": c["label"], "dit": c.get("dit") or "", "statut": c["statut"], "score": c["score"],
             "echoue_avec": [NOMS_METHODES.get(m, m) for m in c.get("methodes_qui_ont_echoue", [])],
             "reprendre_avec": [NOMS_METHODES.get(m, m) for m in c.get("a_reprendre_avec", [])],
             "trajet": c["trajet"]}
            for c in b["competences"] if c["statut"] in ("non_acquis", "partiel")]


def bloc_prompt(b: dict, titre_cours: str = "") -> str:
    """Ce que le tuteur du mode libre sait de l'élève : ses lacunes, et comment lui expliquer."""
    lac = lacunes(b)
    if not lac and not b["resume"]["acquis"]:
        return ""
    lignes = [f"[ACQUIS DE L'ÉLÈVE{' — ' + titre_cours if titre_cours else ''}]"]
    if b["resume"]["acquis"]:
        lignes.append("Acquis (ne pas réexpliquer, s'appuyer dessus) : " + " ; ".join(b["resume"]["acquis"]) + ".")
    for c in lac:
        lignes.append(f"- {'NON ACQUIS' if c['statut'] == 'non_acquis' else 'PARTIEL'} : {c['label']}. "
                      f"Expliqué avec {', '.join(c['echoue_avec']) or 'le cours'} sans succès → reprends-le avec "
                      f"{' puis '.join(c['reprendre_avec'])}. Pose UNE question dessus dès que l'occasion vient, et "
                      f"ne considère la notion reconquise qu'après une réussite sur une nouvelle question.")
    if b["methodes_qui_marchent"]:
        lignes.append("Ce qui marche avec cet élève : " + ", ".join(NOMS_METHODES.get(m, m) for m in b["methodes_qui_marchent"][:4]) + ".")
    return "\n".join(lignes)
