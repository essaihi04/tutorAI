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
import time
import re
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Optional

DOSSIER = Path(__file__).resolve().parents[2] / "data" / "suivi_acquis"

SEUIL_ACQUIS, SEUIL_PARTIEL = 0.8, 0.4
#: les événements d'un rappel de prérequis (sauté car déjà su, ou revu à la demande) : ni une réponse, ni un score
TYPES_RAPPEL = ("rappel_saute", "rappel_revu")
#: (09/12/2026) Une compétence ratée se regagne : tant de questions NOUVELLES justes du premier coup, un AUTRE JOUR que
#: la dernière erreur, la rendent acquise (une seule : elle remonte à « partiel »). Le même jour, la règle du
#: 15 novembre tient : une question ratée ou réussie au 2e essai laisse la compétence au mieux partielle.
REUSSITES_POUR_REGAGNER = 2

#: Comment on nomme chaque méthode à l'élève et au tuteur.
NOMS_METHODES = {
    "simulation": "une simulation manipulée au tableau",
    "image": "une image commentée",
    "table": "un tableau comparatif",
    "schema": "un schéma",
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


#: (07/12/2026, latence du mode appel) Les cours lus, gardés tant que leur fichier ne change pas : chaque tour du mode
#: libre appelait `charger_deck` 28 fois, et chaque appel relisait et décodait tous les cours jusqu'au bon (864 fichiers,
#: 3 776 décodages JSON, 3,1 s sur les 3,3 s avant le LLM, boucle du serveur bloquée pour tous les élèves).
_COURS_LUS: dict[str, tuple[float, Optional[dict]]] = {}
_INDEX_DES_COURS: dict = {"signature": None, "par_id": {}}


def _cours_du_fichier(p: Path) -> Optional[dict]:
    """Le cours d'un fichier, relu seulement si le fichier a changé. Partagé : les appelants le lisent sans le modifier."""
    try:
        mtime = p.stat().st_mtime
    except OSError:
        return None
    vu = _COURS_LUS.get(str(p))
    if vu and vu[0] == mtime:
        return vu[1]
    try:
        m = json.loads(p.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        m = None
    m = m if isinstance(m, dict) else None
    _COURS_LUS[str(p)] = (mtime, m)
    return m


def _fichiers_des_cours() -> list[Path]:
    dossier = Path(__file__).resolve().parents[2] / "data" / "courses"
    # en_attente/ ensuite : le mode libre note aussi les compétences des cours refaits (04/12/2026)
    return sorted(dossier.glob("*.json")) + sorted(dossier.glob("en_attente/*.json"))


def charger_deck(deck_id: str) -> Optional[dict]:
    """Le cours (manifeste local `data/courses/*.json`) dont l'id ou le stable_id est `deck_id`.

    Index id → fichier refait quand la liste ou la date d'un fichier change ; le premier fichier qui porte l'id gagne,
    comme avant (dossier principal, puis en_attente/)."""
    if not deck_id:
        return None
    maintenant = time.monotonic()
    if maintenant - _INDEX_DES_COURS.get("verifie", -1e9) > 2.0:
        # la liste des fichiers et leurs dates, revues au plus toutes les 2 s (28 appels par tour)
        _INDEX_DES_COURS["verifie"] = maintenant
        fichiers = _fichiers_des_cours()
        try:
            signature = tuple((str(p), p.stat().st_mtime) for p in fichiers)
        except OSError:
            signature = None
    else:
        fichiers, signature = [], _INDEX_DES_COURS["signature"]
    if signature is None or signature != _INDEX_DES_COURS["signature"]:
        par_id: dict[str, Path] = {}
        for p in fichiers:
            m = _cours_du_fichier(p)
            if m:
                for cle in (m.get("id"), m.get("stable_id")):
                    if cle and cle not in par_id:
                        par_id[str(cle)] = p
        _INDEX_DES_COURS.update(signature=signature, par_id=par_id)
    p = _INDEX_DES_COURS["par_id"].get(deck_id)
    if not p:
        return None
    vu = _COURS_LUS.get(str(p))
    # entre deux vérifications, le cours déjà lu sert tel quel
    return vu[1] if vu and maintenant - _INDEX_DES_COURS["verifie"] <= 2.0 and fichiers == [] else _cours_du_fichier(p)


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
    retours: list[tuple[tuple, dict]] = []      # les raccourcis « compris / pas compris » : jamais une réponse jugée
    for rang, e in enumerate(evenements):
        e = {**e, "_ordre": (str(e.get("quand") or ""), rang)}
        if e.get("source") == "raccourci":
            retours.append((e["_ordre"], e))
            continue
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
             "ordre": max(t["_ordre"] for t in tent),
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
    # Les raccourcis : dans le trajet. Seul un « pas compris » PLUS RÉCENT que la dernière réponse jugée pèse : la
    # compétence ne peut pas être dite acquise (un « compris » ne prouve rien ; un « pas compris » juste après une
    # question ratée ne compte pas une deuxième erreur).
    dernier_retour: dict[str, tuple[tuple, bool]] = {}
    for ordre, e in sorted(retours, key=lambda x: x[0]):
        for cid in e.get("competence_ids") or []:
            if cid in par_comp:
                compris = bool(e.get("correct"))
                dernier_retour[cid] = (ordre, compris)
                par_comp[cid]["trajet"].append("Retour de l'élève : " + ("compris" if compris else "pas compris") + " (non noté)")
    for c in par_comp.values():
        juges = sorted((q for q in c["questions"] if q["score"] is not None), key=lambda q: q["ordre"])
        scores = [q["score"] for q in juges]
        c["score"] = round(sum(scores) / len(scores), 2) if scores else None
        c["statut"] = statut(c["score"])
        # Une question réussie seulement au 2e essai (ou ratée) laisse la compétence au mieux « partielle », même si la
        # moyenne atteint le seuil : elle reviendra en reprise (règle de l'utilisateur, 15 novembre 2026).
        if c["statut"] == "acquis" and any(s < 1.0 for s in scores):
            c["statut"] = "partiel"
        # … et elle se regagne un autre jour, sur des questions nouvelles justes du premier coup (09/12/2026).
        ratees = [i for i, sc in enumerate(scores) if sc < 1.0]
        c["regagnee"] = False
        if ratees:
            jour_erreur = juges[ratees[-1]]["ordre"][0][:10]
            apres = [q for q in juges[ratees[-1] + 1:] if jour_erreur and q["ordre"][0][:10] > jour_erreur]
            if len(apres) >= REUSSITES_POUR_REGAGNER:
                c["statut"], c["regagnee"] = "acquis", True
            elif apres and c["statut"] == "non_acquis":
                c["statut"] = "partiel"
        retour = dernier_retour.get(c["id"])
        c["pas_compris"] = bool(retour and not retour[1] and (not juges or retour[0] > juges[-1]["ordre"]))
        if c["pas_compris"] and c["statut"] in ("acquis", "non_evalue"):
            c["statut"] = "partiel"
        c["passees"] = sum(1 for q in c["questions"] if q.get("passee"))
        if c["statut"] in ("non_acquis", "partiel"):
            ratees = {m for q in c["questions"] if q["score"] is not None and q["score"] < SEUIL_ACQUIS for m in q["methodes"]}
            c["methodes_qui_ont_echoue"] = sorted(ratees)
            # la méthode avec laquelle reprendre : la mieux réussie chez lui, autre que celles qui ont échoué ;
            # à défaut, la simulation manipulée par l'élève puis l'exercice, qui marchent le plus souvent.
            candidates = [m for m in marchent if m not in ratees] or [m for m in ("eleve_manipule", "simulation", "exercice", "vrai_faux") if m not in ratees] or ["simulation"]
            c["a_reprendre_avec"] = candidates[:2]
    for c in par_comp.values():
        for q in c["questions"]:
            q.pop("ordre", None)
    return {"competences": list(par_comp.values()), "taux_par_methode": taux, "methodes_qui_marchent": marchent,
            "resume": {s: [c["label"] for c in par_comp.values() if c["statut"] == s] for s in ("acquis", "partiel", "non_acquis", "non_evalue")}}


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


# ── La méthode qui marche, par matière et récente (05/12/2026) ──────────────
#
# Demande de l'utilisateur : la méthode qui marche avec l'élève se calcule PAR MATIÈRE (un élève peut comprendre les
# maths en manipulant et la SVT avec un croquis), pèse les essais récents plus que les anciens (elle peut changer avec
# le temps), et le tuteur essaie d'abord celle-là, puis une AUTRE approche si elle a échoué sur la compétence.
# Le vocabulaire est celui des approches de la banque (banque.METHODES) ; les méthodes notées pendant les cours sont
# ramenées à ce vocabulaire (une simulation de diapositive EST une scène du cours).

#: Les essais d'il y a deux semaines comptent moitié moins que ceux d'aujourd'hui.
DEMI_VIE_JOURS = 14.0
#: Ce qu'on suppose d'une approche jamais essayée : une chance sur deux, qui vaut un essai (lissage).
A_PRIORI, POIDS_A_PRIORI = 0.5, 1.0

#: méthode notée (cours ou mode libre) → approche de la banque.
VERS_BANQUE = {"simulation": "scene", "scene": "scene", "eleve_manipule": "manipulable", "manipulable": "manipulable",
               "schema": "croquis", "croquis": "croquis", "scientific": "croquis", "image": "image",
               "animation": "animation", "modele3d": "modele3d"}
#: Les approches proches (à ne pas proposer comme « autre approche » l'une de l'autre) : celles de la banque.
from app.services.banque import FAMILLE  # noqa: E402
#: Quand on ne sait encore rien de l'élève dans une matière : l'ordre qui marche le plus souvent dans nos cours.
ORDRE_PAR_DEFAUT = {"maths": ["manipulable", "scene", "croquis", "animation"],
                    "pc": ["animation", "manipulable", "scene", "croquis"],
                    "svt": ["animation", "croquis", "scene", "modele3d", "image"]}

NOMS_METHODES.update({
    "croquis": "un croquis légendé",
    "animation": "une animation pas à pas",
    "scene": "une scène du cours à la craie",
    "manipulable": "une simulation que l'élève manipule",
    "modele3d": "un modèle 3D",
})


def _matiere(deck_id: str) -> str:
    from app.services.banque import matiere_de
    return matiere_de(deck_id or "")


def _age_jours(quand: Any, maintenant: datetime) -> float:
    try:
        t = datetime.fromisoformat(str(quand))
        if t.tzinfo is None:
            t = t.replace(tzinfo=timezone.utc)
        return max(0.0, (maintenant - t).total_seconds() / 86400.0)
    except (TypeError, ValueError):
        return 0.0


def essais_par_approche(evenements: Iterable[dict], maintenant: Optional[datetime] = None) -> list[dict]:
    """Chaque question jugée, ramenée à : matière, cours, compétences, approches de la banque, score, poids récent."""
    maintenant = maintenant or datetime.now(timezone.utc)
    questions: dict[tuple, list[dict]] = defaultdict(list)
    for e in evenements:
        if e.get("type") in TYPES_RAPPEL or e.get("type") == "prediction":
            continue
        questions[(e.get("deck_id", ""), e.get("slide_id", ""), e.get("cle", "q"))].append(e)
    out = []
    for (deck_id, _, _), tent in questions.items():
        sc = score_question(tent)
        if sc is None:
            continue
        premier = min(tent, key=lambda t: t.get("tentative", 1))
        approches = []
        for m in methodes_de(premier):
            a = VERS_BANQUE.get(m)
            if a and a not in approches:
                approches.append(a)
        if not approches:
            continue
        dernier = max((str(t.get("quand") or "") for t in tent), default="")
        out.append({"matiere": _matiere(deck_id), "deck_id": deck_id, "competences": premier.get("competence_ids") or [],
                    "approches": approches, "score": sc, "quand": dernier,
                    "poids": 0.5 ** (_age_jours(dernier, maintenant) / DEMI_VIE_JOURS)})
    return out


def methodes_par_matiere(evenements: Iterable[dict], maintenant: Optional[datetime] = None) -> dict[str, dict]:
    """matière → approche → {taux (pondéré par la récence, lissé vers 0,5), essais, poids}."""
    somme: dict[str, dict[str, list[float]]] = defaultdict(lambda: defaultdict(lambda: [0.0, 0.0, 0]))
    for q in essais_par_approche(evenements, maintenant):
        for a in q["approches"]:
            s = somme[q["matiere"]][a]
            s[0] += q["poids"] * q["score"]
            s[1] += q["poids"]
            s[2] += 1
    return {matiere: {a: {"taux": round((s[0] + A_PRIORI * POIDS_A_PRIORI) / (s[1] + POIDS_A_PRIORI), 3),
                          "essais": int(s[2]), "poids": round(s[1], 3)} for a, s in par.items()}
            for matiere, par in somme.items()}


def approches_echouees(evenements: Iterable[dict], deck_id: str, competence_id: str,
                       maintenant: Optional[datetime] = None) -> list[str]:
    """Les approches dont le DERNIER essai sur cette compétence a échoué (réussir ensuite avec elle l'efface)."""
    dernier: dict[str, tuple[str, float]] = {}
    for q in essais_par_approche(evenements, maintenant):
        if q["deck_id"] != deck_id or competence_id not in q["competences"]:
            continue
        for a in q["approches"]:
            if a not in dernier or q["quand"] >= dernier[a][0]:
                dernier[a] = (q["quand"], q["score"])
    return sorted(a for a, (_, sc) in dernier.items() if sc < SEUIL_ACQUIS)


def methode_a_essayer(evenements: Iterable[dict], matiere: str, deck_id: str = "", competence_id: str = "",
                      maintenant: Optional[datetime] = None) -> dict:
    """L'approche à essayer d'abord avec cet élève dans cette matière, et l'AUTRE approche si elle échoue.

    - d_abord : la mieux réussie récemment dans la matière (taux lissé ≥ 0,5), sauf si son dernier essai sur CETTE
      compétence a échoué ; à défaut, l'ordre par défaut de la matière ;
    - sinon : la suivante d'une autre famille (croquis ≠ scène ≠ manipulation…), elle aussi pas déjà ratée ici.
    """
    evs = list(evenements)
    par = methodes_par_matiere(evs, maintenant).get(matiere, {})
    classement = [a for a, _ in sorted(par.items(), key=lambda kv: (-kv[1]["taux"], -kv[1]["poids"]))]
    echouees = approches_echouees(evs, deck_id, competence_id, maintenant) if deck_id and competence_id else []
    ordre = [a for a in classement if par[a]["taux"] >= 0.5 and a not in echouees]
    defaut = [a for a in ORDRE_PAR_DEFAUT.get(matiere, ORDRE_PAR_DEFAUT["pc"]) if a not in echouees]
    ordre += [a for a in defaut if a not in ordre and a not in par]          # jamais essayées : à découvrir
    ordre += [a for a in defaut if a not in ordre]                           # essayées, peu réussies : en dernier
    d_abord = ordre[0] if ordre else ""
    sinon = next((a for a in ordre[1:] if FAMILLE.get(a) != FAMILLE.get(d_abord)), ordre[1] if len(ordre) > 1 else "")
    return {"matiere": matiere, "d_abord": d_abord, "sinon": sinon, "echouees_ici": echouees,
            "classement": [{"methode": a, **par[a]} for a in classement], "connu": bool(par)}
