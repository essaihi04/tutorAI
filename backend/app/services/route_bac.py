"""La route du bac : où en est l'élève sur le chemin qui mène au national 2027 (9 décembre 2026).

Demande de l'utilisateur : « une petite icône 3D avec le nom de l'élève, garçon ou fille, qui marche vers sa
destination, le bac 2027 ; la distance est calculée par sa performance, sa continuité sur le programme du 1er et du
2e semestre, les horaires mis dans la plateforme, le nombre d'exercices faits… ; une équation cohérente et logique qui
donne la distance parcourue et restante en pourcentage ».

LE CHEMIN = TOUT le programme de l'année (calendrier de la classe : semestre 1 ET semestre 2, cours déjà construits
ou pas encore). Chaque matière y pèse son coefficient au bac (maths 7, physique-chimie 7, SVT 5), partagé à parts
égales entre ses cours :

    w_c = coef(matière) / nombre de cours de la matière dans l'année

LA MAÎTRISE D'UN COURS (entre 0 et 1) — voir, comprendre, s'entraîner :

    m_c = 0,25 × V_c + 0,50 × Q_c + 0,25 × E_c
      V_c = part du cours vue (diapositives)                                   « j'ai suivi le cours »
      Q_c = (notions acquises + ½ notions partielles) / notions du cours        « je l'ai compris » (réponses notées)
      E_c = min(1, points d'exercices de la banque / 2)                         « je m'y suis entraîné »
            réussi = 1, moyen = 0,6, à revoir = 0,3, commencé = 0,2
    Un cours sans exercice dans la banque : m_c = (0,25 V + 0,50 Q) / 0,75 (l'élève n'est pas puni d'un manque de la banque).

L'AVANCE SUR LE PROGRAMME :   A = Σ w_c × m_c / Σ w_c

LA RÉGULARITÉ (continuité, d'après les horaires choisis dans le cours du soir) :

    R = jours travaillés / jours de séance prévus, sur les 28 derniers jours (hors vacances, pas avant le premier
        jour de travail de l'élève), plafonné à 1. Sans horaire choisi : 6 soirs sur 7 (réglage par défaut).

LA DISTANCE PARCOURUE :       D = 100 × A × (0,85 + 0,15 × R)        RESTE = 100 − D

    Ce qu'on a appris compte d'abord (85 %) ; la régularité consolide (15 %) : un élève irrégulier n'avance pas
    moins vite qu'il apprend de plus de 15 %, un élève régulier garde tout. On n'arrive à 100 % qu'en ayant vu tous
    les cours de l'année, acquis toutes leurs notions, réussi deux exercices par cours, et travaillé à ses horaires.

LA CLASSE (repère sur la route) : C = part du programme que la classe a déjà faite à ce jour (même poids w_c, cours
fini en classe = 1, cours en cours = la part écoulée de sa fenêtre). D'après le calendrier, ou « où en est ma classe »
dit par l'élève. L'écart D − C dit s'il est en avance ou en retard sur sa classe.

LE RYTHME POUR ARRIVER : RESTE / semaines jusqu'au national.
"""
from __future__ import annotations

from datetime import date, timedelta
from typing import Any, Iterable, Optional

from app.services import memoire_longue as ml, planning_eleve as pl, suivi_acquis

POIDS_VU, POIDS_COMPRIS, POIDS_EXERCICES = 0.25, 0.50, 0.25
#: tant d'exercices réussis de la banque par cours = l'entraînement est complet
EXERCICES_PAR_COURS = 2
POINTS_EXERCICE = {"reussi": 1.0, "moyen": 0.6, "a_revoir": 0.3, "en_cours": 0.2, "a_faire": 0.0}
#: part de la distance qui dépend de la régularité
PART_REGULARITE = 0.15
FENETRE_REGULARITE = 28
EVENEMENT_SILHOUETTE = "silhouette"
SILHOUETTES = ("garcon", "fille")


def silhouette(evenements: Iterable[dict]) -> Optional[str]:
    """« garcon » ou « fille », choisi par l'élève sur l'accueil (le dernier choix l'emporte) ; None : pas encore dit."""
    s = None
    for e in evenements:
        if e.get("evenement") == EVENEMENT_SILHOUETTE and e.get("silhouette") in SILHOUETTES:
            s = e["silhouette"]
    return s


def maitrise(c: Optional[dict], points_exercices: float, a_des_exercices: bool) -> dict:
    """{vu, compris, exercices, maitrise} d'un cours, chacun entre 0 et 1."""
    c = c or {}
    vu = min(100, c.get("vu_pourcent", 0) or 0) / 100
    k = c.get("competences") or {}
    total = k.get("total") or 0
    compris = (k.get("acquis", 0) + 0.5 * k.get("partiel", 0)) / total if total else 0.0
    ex = min(1.0, points_exercices / EXERCICES_PAR_COURS)
    if a_des_exercices:
        m = POIDS_VU * vu + POIDS_COMPRIS * compris + POIDS_EXERCICES * ex
    else:
        m = (POIDS_VU * vu + POIDS_COMPRIS * compris) / (POIDS_VU + POIDS_COMPRIS)
    return {"vu": vu, "compris": compris, "exercices": ex if a_des_exercices else None, "maitrise": min(1.0, m)}


def regularite(evenements: Iterable[dict], regl: dict, jour: date, vacances: list[dict]) -> dict:
    """{jours_travailles, jours_prevus, taux} sur les `FENETRE_REGULARITE` derniers jours (aujourd'hui exclu s'il
    n'a pas encore travaillé : la soirée n'est pas finie)."""
    travailles = pl.jours_travailles(evenements)
    if not travailles:
        return {"jours_travailles": 0, "jours_prevus": 0, "taux": 0.0}
    premier = date.fromisoformat(min(travailles))
    jours_seance = set(regl.get("jours") or pl.DEFAUT["jours"]) or set(pl.DEFAUT["jours"])
    prevus = faits = 0
    for k in range(FENETRE_REGULARITE):
        d = jour - timedelta(days=k)
        if d < premier:
            break
        iso = d.isoformat()
        if d == jour and iso not in travailles:
            continue
        if any(v["debut"] <= iso <= v["fin"] for v in vacances):
            faits += iso in travailles          # travailler en vacances compte, mais n'est pas exigé
            continue
        if d.weekday() in jours_seance:
            prevus += 1
        faits += iso in travailles
    taux = min(1.0, faits / prevus) if prevus else (1.0 if faits else 0.0)
    return {"jours_travailles": faits, "jours_prevus": prevus, "taux": taux}


def part_de_la_classe(m: dict, regl: dict, jour: date) -> float:
    """Combien de cours de la matière la classe a faits à ce jour (le cours en cours compte pour sa part écoulée)."""
    cours = m["cours"]
    if jour.isoformat() < cours[0]["debut"]:
        return 0.0
    if jour.isoformat() > cours[-1]["fin"]:
        return float(len(cours))
    p = pl.position_classe(m, regl, jour)
    c = cours[p]
    debut, fin = date.fromisoformat(c["debut"]), date.fromisoformat(c["fin"])
    duree = max(1, (fin - debut).days + 1)
    return p + min(1.0, max(0.0, ((jour - debut).days + 1) / duree))


def _points_par_cours(statuts: dict[str, dict], items: dict[str, dict]) -> tuple[dict[str, float], set[str]]:
    points: dict[str, float] = {}
    for ex_id, st in statuts.items():
        cours = (items.get(ex_id) or {}).get("cours")
        if cours:
            points[cours] = points.get(cours, 0.0) + POINTS_EXERCICE.get(st.get("statut", "a_faire"), 0.0)
    avec = {it["cours"] for it in items.values() if it.get("cours") and it.get("servable", True)}
    return points, avec


def calculer(cours_eleve: dict[str, dict], evenements: list[dict], jour: date,
             statuts_exercices: Optional[dict] = None, items_banque: Optional[dict] = None,
             calendrier: Optional[dict] = None) -> dict[str, Any]:
    """La route, sans lire aucun fichier de l'élève (tout est passé) : testable à la main."""
    cal = calendrier or pl.calendrier()
    regl = pl.reglages(evenements)
    points, avec_exos = _points_par_cours(statuts_exercices or {}, items_banque or {})
    somme_w = acquis = classe = 0.0
    par_matiere, semestres = [], {}
    tot = {"vu": 0.0, "compris": 0.0, "exercices": 0.0, "w_exercices": 0.0}
    for cle, m in cal["matieres"].items():
        n = len(m["cours"])
        if not n:
            continue
        w = m["poids"] / n
        a_m = 0.0
        for c in m["cours"]:
            mc = maitrise(cours_eleve.get(c["id"]), points.get(c["id"], 0.0), c["id"] in avec_exos)
            a_m += mc["maitrise"]
            tot["vu"] += w * mc["vu"]
            tot["compris"] += w * mc["compris"]
            if mc["exercices"] is not None:
                tot["exercices"] += w * mc["exercices"]
                tot["w_exercices"] += w
            s = semestres.setdefault(c.get("semestre") or "", {"nom": c.get("semestre") or "", "poids": 0.0, "acquis": 0.0})
            s["poids"] += w
            s["acquis"] += w * mc["maitrise"]
        somme_w += m["poids"]
        acquis += w * a_m
        classe += w * part_de_la_classe(m, regl, jour)
        par_matiere.append({"cle": cle, "nom": m["nom"], "coefficient": m["poids"], "avance": round(100 * a_m / n, 1)})
    A = acquis / somme_w if somme_w else 0.0
    reg = regularite(evenements, regl, jour, cal.get("vacances") or [])
    D = 100 * A * (1 - PART_REGULARITE + PART_REGULARITE * reg["taux"])
    C = 100 * classe / somme_w if somme_w else 0.0
    examen = date.fromisoformat(cal.get("examen") or ml.DATE_EXAMEN.isoformat())
    jours = max(0, (examen - jour).days)
    reste = max(0.0, 100 - D)
    # repère de fin du semestre 1 sur la route : la part du chemin que pèsent ses cours
    bornes, cumul = [], 0.0
    for s in semestres.values():
        cumul += s["poids"]
        bornes.append({"nom": s["nom"], "fin_sur_la_route": round(100 * cumul / somme_w, 1) if somme_w else 0,
                       "avance": round(100 * s["acquis"] / s["poids"], 1) if s["poids"] else 0})
    return {
        "parcouru": round(D, 1), "restant": round(reste, 1),
        "classe": round(C, 1), "ecart_classe": round(D - C, 1),
        "avance_programme": round(100 * A, 1),
        "regularite": {**reg, "taux": round(100 * reg["taux"])},
        "composantes": {"vu": round(100 * tot["vu"] / somme_w, 1) if somme_w else 0,
                        "compris": round(100 * tot["compris"] / somme_w, 1) if somme_w else 0,
                        "exercices": round(100 * tot["exercices"] / tot["w_exercices"], 1) if tot["w_exercices"] else 0},
        "matieres": par_matiere, "semestres": bornes,
        "examen": {"date": examen.isoformat(), "jours": jours},
        "par_semaine": round(reste / max(1.0, jours / 7), 1),
        "horaires_choisis": bool(regl.get("regle")),
    }


def route(student_id: str, cours_eleve: dict[str, dict], jour: Optional[date] = None) -> dict[str, Any]:
    evs = suivi_acquis.lire(student_id)
    jour = jour or ml.jour_local(ml.maintenant_utc())
    try:
        from app.services import banque_exercices
        statuts, items = banque_exercices.statuts(student_id), banque_exercices.items()
    except Exception:  # noqa: BLE001 — la route reste juste sans la banque
        statuts, items = {}, {}
    return {**calculer(cours_eleve, evs, jour, statuts, items), "silhouette": silhouette(evs)}
