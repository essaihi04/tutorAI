"""Le cours du soir : un rendez-vous à heure fixe, comme les cours de soutien (9 décembre 2026).

Demande de l'utilisateur : « des cours rappelés dans le calendrier, comme les profs qui font des cours à distance à un
horaire chaque jour ; le temps réglable par élève ; à l'heure, il est notifié qu'il a un cours ; l'ordre suit la date
de l'examen, les semestres et la progression RÉELLE de la classe — comme les cours du soir, qui suivent la classe du
jour et parfois avancent sur elle ; réparti sur les matières existantes, d'autres matières pourront s'ajouter ; cette
planification doit être réglable par l'IA ».

Trois pièces :
  1. le CALENDRIER DE LA CLASSE (`data/curriculum/calendrier_classe.json` + le programme de chaque semestre) : pour
     chaque matière, ses cours dans l'ordre de la classe, chacun avec sa fenêtre de dates. Rien n'est écrit en dur
     ici : une matière ajoutée dans ces fichiers entre toute seule dans la répartition ;
  2. les RÉGLAGES de l'élève (un événement « planning » dans son dossier, `suivi_acquis`) : jours, heure, durée, poids
     par matière, et « où en est ma classe » par matière (il recale le calendrier sur SON lycée) ;
  3. la SÉANCE d'un jour : la matière (répartition pondérée : coefficient du bac × retard sur la classe × réglage),
     puis ce qu'on y fait, dans l'ordre — suivre le cours que la classe fait, reprendre une lacune, revoir un cours
     déjà passé en classe, avancer sur la classe ; à l'approche de l'examen, la révision sur les sujets du national.

L'IA règle le planning par `prompt_ajustement` / `reglages_depuis_ia` : elle ne renvoie QUE des réglages, qui passent
par la même validation que ceux de l'élève (`valider`) — elle ne peut ni inventer un cours ni sortir des bornes.
"""
from __future__ import annotations

import json
import re
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any, Iterable, Optional

from app.services import memoire_longue as ml, stats_cours, suivi_acquis

DOSSIER = Path(__file__).resolve().parents[2] / "data" / "curriculum"
FICHIER = DOSSIER / "calendrier_classe.json"

EVENEMENT = "planning"
JOURS = ("lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche")
MOIS = ("Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre")
#: sans réglage : tous les soirs sauf le dimanche, à 20 h, 30 minutes
DEFAUT = {"jours": [0, 1, 2, 3, 4, 5], "heure": 20, "minutes": 30, "poids": {}, "classe": {}, "coupe": False,
          "controles": []}
#: (09/12/2026, l'utilisateur) Une semaine de contrôle n'est pas une semaine de cours : tant de jours avant un contrôle,
#: toutes les séances révisent les cours du contrôle ; les autres sont en pause et reprennent le lendemain du contrôle.
PREPARATION_CONTROLE = 7
CONTROLES_MAX = 6
HEURES, MINUTES, POIDS = (5, 23), (15, 90), (0.0, 3.0)
#: la répartition des matières se répète sur tant de séances
CYCLE = 12
#: chaque cours de retard sur la classe pèse tant de plus dans la répartition (plafonné)
POIDS_RETARD, RETARD_MAX = 0.35, 3
_LUNDI_ZERO = date(2026, 9, 7)

_cache: dict[str, Any] = {"cle": None, "valeur": None}


# ── 1. Le calendrier de la classe ─────────────────────────────────────────────

def _id_cours(brut: Any) -> str:
    """`backend/data/courses/svt_ch1_x.json` → `svt_ch1_x` (le programme note parfois le chemin du fichier)."""
    return Path(str(brut)).stem if brut else ""


def calendrier() -> dict:
    """{examen, revision_jours, vacances, matieres: {cle: {cle, nom, poids, cours: [...], controles: [...]}}}.

    Chaque matière est une suite de BLOCS : les cours faits entre deux devoirs surveillés, dans l'ordre de la classe
    (la physique et la chimie y alternent, comme en classe). Les cours d'un bloc se partagent ses dates à parts égales.
      cours     : {id, titre, debut, fin, semestre, en_ligne} — `en_ligne` : le cours existe dans `data/courses`
                  (sinon il compte pour la position de la classe, mais la séance se rabat sur autre chose) ;
      controles : {numero, nom, date (fin du bloc), semestre, cours: [ids]} — les devoirs surveillés prévus par les
                  notes officielles, proposés à l'élève quand ils approchent."""
    try:
        cle = (FICHIER.stat().st_mtime, tuple(sorted(stats_cours.cours_alleges())))
    except OSError:
        cle = None
    if cle is not None and _cache["cle"] == cle:
        return _cache["valeur"]
    brut = json.loads(FICHIER.read_text(encoding="utf-8"))
    decks = stats_cours.cours_alleges()
    debuts = {x["nom"]: date.fromisoformat(x["debut"]) for x in brut.get("semestres") or []}
    matieres: dict[str, dict] = {}
    for titre, m in (brut.get("matieres") or {}).items():
        cours, controles, apres, semestre = [], [], None, None
        for k, b in enumerate(m.get("blocs") or []):
            fin = date.fromisoformat(b["fin"])
            if b.get("semestre") != semestre:                    # un nouveau semestre repart de son premier jour
                semestre, apres = b.get("semestre"), debuts.get(b.get("semestre"), apres or fin)
            lecons = b.get("cours") or []
            pas = max(1.0, ((fin - apres).days + 1) / max(1, len(lecons)))
            ids = []
            for i, x in enumerate(lecons):
                cid = x if isinstance(x, str) else f"a_venir:{m['cle']}:{len(cours) + 1}"
                titre_cours = (decks.get(cid) or {}).get("title") or cid if isinstance(x, str) else x.get("titre", cid)
                cours.append({"id": cid, "titre": titre_cours, "semestre": semestre or "",
                              "debut": (apres + timedelta(days=round(i * pas))).isoformat(),
                              "fin": min(fin, apres + timedelta(days=round((i + 1) * pas) - 1)).isoformat(),
                              "en_ligne": cid in decks})
                ids.append(cid)
            if b.get("controle"):
                controles.append({"numero": k + 1, "nom": b["controle"], "date": fin.isoformat(), "semestre": semestre or "",
                                  "cours": ids})
            apres = fin + timedelta(days=1)
        if cours:
            matieres[m["cle"]] = {"cle": m["cle"], "nom": m.get("nom") or titre, "poids": float(m.get("poids") or 1),
                                  "heures_par_semaine": m.get("heures_par_semaine"), "controle": m.get("controle") or {},
                                  "cours": cours, "controles": controles}
    valeur = {"examen": brut.get("examen") or ml.DATE_EXAMEN.isoformat(),
              "revision_jours": int(brut.get("revision_jours_avant_examen") or 30),
              "vacances": brut.get("vacances") or [], "fin_des_cours": brut.get("fin_des_cours"),
              "matieres": matieres}
    _cache.update(cle=cle, valeur=valeur)
    return valeur


def controles_prevus(regl: dict, jour: date, horizon: int = 21) -> list[dict]:
    """Les devoirs surveillés que le calendrier officiel prévoit dans les `horizon` jours, pas encore notés par l'élève :
    l'écran les propose (« ton devoir n° 2 de physique-chimie approche : on le prépare ? »). La date est celle de la
    classe type, recalée si l'élève a dit où en est sa classe ; c'est lui qui confirme la vraie date."""
    out = []
    notes = {(c["matiere"], tuple(sorted(c.get("cours") or []))) for c in regl.get("controles") or []}
    deja = {c["matiere"] for c in regl.get("controles") or []}
    for cle, m in calendrier()["matieres"].items():
        p = position_classe(m, regl, jour)
        for c in m.get("controles") or []:
            rangs = [k for k, x in enumerate(m["cours"]) if x["id"] in c["cours"]]
            if not rangs or p > max(rangs):
                continue                                   # bloc déjà dépassé par la classe
            quand = date.fromisoformat(c["date"])
            if (regl.get("classe") or {}).get(cle):        # recalé : le devoir vient à la fin du bloc où est la classe
                reste = sum((date.fromisoformat(x["fin"]) - date.fromisoformat(x["debut"])).days + 1
                            for x in m["cours"][p: max(rangs) + 1])
                quand = jour + timedelta(days=reste)
            if 0 <= (quand - jour).days <= horizon and cle not in deja and (cle, tuple(sorted(c["cours"]))) not in notes:
                out.append({"matiere": cle, "nom_matiere": m["nom"], "nom": c["nom"], "date": quand.isoformat(),
                            "cours": c["cours"], "titres": [x["titre"] for x in m["cours"] if x["id"] in c["cours"]],
                            "duree_minutes": (m.get("controle") or {}).get("duree_minutes")})
            break                                          # un seul par matière : le prochain
    return sorted(out, key=lambda c: c["date"])


# ── 2. Les réglages de l'élève ────────────────────────────────────────────────

def _borne(x: Any, bas: float, haut: float, defaut: float) -> float:
    try:
        return max(bas, min(haut, float(x)))
    except (TypeError, ValueError):
        return defaut


def _dans(x: Any, bornes: tuple, avant: int) -> int:
    try:
        return int(x) if bornes[0] <= int(x) <= bornes[1] else avant
    except (TypeError, ValueError):
        return avant


def valider(brut: dict, avant: Optional[dict] = None, jour: Optional[date] = None) -> dict:
    """Des réglages sûrs, d'où qu'ils viennent (l'élève ou l'IA) : bornés, et seulement des matières et des cours du
    calendrier. Ce qui manque ou ne tient pas garde la valeur d'avant."""
    avant = {**DEFAUT, **(avant or {})}
    cal = calendrier()["matieres"]
    jours = sorted({int(j) for j in brut.get("jours") or [] if str(j).lstrip("-").isdigit() and 0 <= int(j) <= 6}) \
        if isinstance(brut.get("jours"), (list, tuple)) else []
    poids = dict(avant.get("poids") or {})
    for m, p in (brut.get("poids") or {}).items() if isinstance(brut.get("poids"), dict) else []:
        if m in cal:
            poids[m] = round(_borne(p, *POIDS, 1.0), 2)
    classe = dict(avant.get("classe") or {})
    quand = (jour or ml.jour_local(ml.maintenant_utc())).isoformat()
    for m, c in (brut.get("classe") or {}).items() if isinstance(brut.get("classe"), dict) else []:
        cid = c.get("cours") if isinstance(c, dict) else c
        if m in cal and any(x["id"] == cid for x in cal[m]["cours"] if x["id"]):
            if (classe.get(m) or {}).get("cours") != cid:
                classe[m] = {"cours": cid, "depuis": quand}
    controles = list(avant.get("controles") or [])
    if isinstance(brut.get("controles"), list):         # la liste donnée remplace l'ancienne
        controles = []
        for c in brut["controles"]:
            m = c.get("matiere") if isinstance(c, dict) else None
            try:
                quand_c = date.fromisoformat(str(c.get("date"))[:10])
            except (ValueError, AttributeError):
                continue
            if m not in cal:
                continue
            connus = [x["id"] for x in cal[m]["cours"] if x["id"]]
            cours = [x for x in (c.get("cours") or []) if x in connus]
            controles.append({"matiere": m, "date": quand_c.isoformat(), "cours": cours})
    aujourd_hui = (jour or ml.jour_local(ml.maintenant_utc())).isoformat()
    controles = sorted((c for c in controles if c["date"] >= aujourd_hui), key=lambda c: c["date"])[:CONTROLES_MAX]
    return {"controles": controles,
            "jours": jours or list(avant["jours"]),
            "heure": _dans(brut.get("heure"), HEURES, avant["heure"]),
            "minutes": _dans(brut.get("minutes"), MINUTES, avant["minutes"]),
            "poids": poids, "classe": classe,
            "coupe": bool(brut.get("coupe", avant.get("coupe", False)))}


def reglages(evenements: Iterable[dict]) -> dict:
    """Les derniers réglages de l'élève ; `regle` : il en a choisi (sinon ce sont ceux par défaut)."""
    dernier = None
    for e in evenements:
        if e.get("evenement") == EVENEMENT:
            dernier = e
    if not dernier:
        return {**DEFAUT, "regle": False, "source": None}
    return {**{k: dernier.get(k, DEFAUT[k]) for k in DEFAUT}, "regle": True, "source": dernier.get("source") or "eleve"}


def enregistrer(student_id: str, brut: dict, source: str = "eleve", explication: str = "") -> dict:
    r = valider(brut, reglages(suivi_acquis.lire(student_id)))
    suivi_acquis.enregistrer(student_id, {"evenement": EVENEMENT, **r, "source": source, "explication": explication[:300]})
    return r


# ── 3. Où en est la classe, et la répartition des matières ────────────────────

def position_classe(m: dict, regl: dict, jour: date) -> int:
    """L'indice du cours que la classe fait ce jour-là dans cette matière. D'après le calendrier ; si l'élève a dit
    « ma classe en est à ce cours », on repart de là et on avance au rythme du calendrier."""
    cours = m["cours"]
    par_date = next((i for i, c in enumerate(cours) if jour.isoformat() <= c["fin"]), len(cours) - 1)
    if jour.isoformat() < cours[0]["debut"]:
        par_date = 0
    dit = (regl.get("classe") or {}).get(m["cle"])
    if not dit:
        return par_date
    i = next((k for k, c in enumerate(cours) if c["id"] == dit.get("cours")), None)
    if i is None:
        return par_date
    try:
        depuis = date.fromisoformat(str(dit.get("depuis"))[:10])
    except ValueError:
        return i
    duree = max(1, (date.fromisoformat(cours[i]["fin"]) - date.fromisoformat(cours[i]["debut"])).days + 1)
    return min(len(cours) - 1, i + max(0, (jour - depuis).days) // duree)


def _fini(c: Optional[dict]) -> bool:
    """Le cours est fait par l'élève : vu en entier (mode cours ou diapositives expliquées en mode libre)."""
    return bool(c) and (c.get("vu_pourcent", 0) >= 100 or c.get("lectures_terminees", 0) > 0)


def retard(m: dict, regl: dict, jour: date, cours_eleve: dict[str, dict]) -> int:
    """Combien de cours EN LIGNE, déjà passés en classe, l'élève n'a pas finis."""
    p = position_classe(m, regl, jour)
    return sum(1 for c in m["cours"][:p] if c["en_ligne"] and not _fini(cours_eleve.get(c["id"])))


def poids_effectifs(regl: dict, jour: date, cours_eleve: dict[str, dict]) -> dict[str, float]:
    """Par matière : coefficient du bac × (1 + retard sur la classe) × réglage de l'élève ou de l'IA (0 = matière mise
    de côté). Si tout tombe à zéro, on revient aux coefficients."""
    cal = calendrier()["matieres"]
    out = {}
    for cle, m in cal.items():
        r = min(RETARD_MAX, retard(m, regl, jour, cours_eleve))
        out[cle] = m["poids"] * (1 + POIDS_RETARD * r) * float((regl.get("poids") or {}).get(cle, 1.0))
    return out if any(v > 0 for v in out.values()) else {cle: m["poids"] for cle, m in cal.items()}


def _cycle(poids: dict[str, float]) -> list[str]:
    """La suite des matières sur un cycle, bien mélangée (tourniquet pondéré lisse) : 7-7-5 donne M P S M P M S P…,
    jamais trois soirs de suite la même matière quand il y en a plusieurs."""
    actifs = {m: p for m, p in poids.items() if p > 0}
    total = sum(actifs.values())
    courant = {m: 0.0 for m in actifs}
    suite = []
    for _ in range(CYCLE):
        for m in actifs:
            courant[m] += actifs[m]
        choix = max(sorted(actifs), key=lambda m: courant[m])
        courant[choix] -= total
        suite.append(choix)
    return suite


def _rang_seance(jour: date, jours: list[int]) -> int:
    """Le numéro de cette séance depuis un lundi fixe : la répartition ne dépend que de la date et des jours choisis."""
    semaines, reste = divmod((jour - _LUNDI_ZERO).days, 7)
    return semaines * len(jours) + sum(1 for j in jours if j < reste)


def matiere_du_jour(jour: date, regl: dict, cours_eleve: dict[str, dict]) -> Optional[str]:
    if jour.weekday() not in regl["jours"]:
        return None
    controle = controle_en_vue(regl, jour)
    if controle:
        return controle["matiere"]
    suite = _cycle(poids_effectifs(regl, jour, cours_eleve))
    return suite[_rang_seance(jour, regl["jours"]) % len(suite)] if suite else None


# ── 4. La séance ──────────────────────────────────────────────────────────────

def seance(jour: date, regl: dict, cours_eleve: dict[str, dict], actions: Optional[list[dict]] = None) -> Optional[dict]:
    """Ce que l'élève fait ce soir-là (None : pas de cours ce jour). `cours_eleve` et `actions` viennent du profil."""
    cle = matiere_du_jour(jour, regl, cours_eleve)
    if not cle:
        return None
    cal = calendrier()
    m = cal["matieres"][cle]
    p = position_classe(m, regl, jour)
    base = {"date": jour.isoformat(), "jour": JOURS[jour.weekday()], "heure": regl["heure"], "minutes": regl["minutes"],
            "matiere": cle, "nom_matiere": m["nom"], "classe": {"cours": m["cours"][p]["id"], "titre": m["cours"][p]["titre"]}}
    controle = controle_en_vue(regl, jour)
    if controle:
        return _seance_de_controle(controle, jour, regl, cours_eleve, actions, cal)
    avant_examen = (date.fromisoformat(cal["examen"]) - jour).days
    if 0 <= avant_examen <= cal["revision_jours"]:
        return {**base, "genre": "revision", "titre": f"Révision de {m['nom']} : un sujet du national",
                "detail": f"L'examen est dans {avant_examen} jours : on s'entraîne sur les vrais sujets."}
    libre = lambda c: c["en_ligne"] and not _fini(cours_eleve.get(c["id"]))          # noqa: E731
    # 1. comme un cours du soir : d'abord le cours que la classe fait en ce moment
    if libre(m["cours"][p]):
        return {**base, "genre": "classe", "cours": m["cours"][p]["id"], "titre": m["cours"][p]["titre"],
                "detail": "C'est le cours que ta classe fait en ce moment."}
    # 2. ce qu'il a travaillé et ne sait pas encore, dans cette matière
    lacune = next((a for a in actions or [] if a.get("type") == "exercice"
                   and ml.matiere_de(a.get("cours", "")) == cle), None)
    if lacune:
        return {**base, "genre": "lacune", "cours": lacune["cours"], "competence": lacune["competence"],
                "label": lacune["label"], "titre_cours": lacune.get("titre_cours", ""),
                "exercice": (lacune.get("exercice") or {}).get("id"),
                "titre": lacune["label"], "detail": "On reprend ce qui n'est pas encore su."}
    # 3. un cours déjà passé en classe qu'il n'a pas fait ici : le plus récent d'abord (encore frais en classe)
    passe = next((c for c in reversed(m["cours"][:p]) if libre(c)), None)
    if passe:
        return {**base, "genre": "rattrapage", "cours": passe["id"], "titre": passe["titre"],
                "detail": "Ta classe l'a déjà fait : on le revoit ensemble."}
    # 4. à jour : il avance sur sa classe
    avance = next((c for c in m["cours"][p + 1:] if libre(c)), None)
    if avance:
        return {**base, "genre": "avance", "cours": avance["id"], "titre": avance["titre"],
                "detail": "Tu es à jour : on prend de l'avance sur ta classe."}
    return {**base, "genre": "revision", "titre": f"Révision de {m['nom']} : un sujet du national",
            "detail": "Tous les cours disponibles sont faits : on s'entraîne sur les vrais sujets."}


def controle_en_vue(regl: dict, jour: date) -> Optional[dict]:
    """Le contrôle le plus proche que l'élève prépare ce jour-là (None : semaine normale)."""
    for c in sorted(regl.get("controles") or [], key=lambda c: c["date"]):
        reste = (date.fromisoformat(c["date"]) - jour).days
        if 0 <= reste <= PREPARATION_CONTROLE:
            return {**c, "reste": reste}
    return None


def _seance_de_controle(controle: dict, jour: date, regl: dict, cours_eleve: dict, actions: Optional[list[dict]],
                        cal: dict) -> dict:
    """Une séance de révision du contrôle : ses cours tournent, les moins sus d'abord. Les autres matières attendent."""
    m = cal["matieres"][controle["matiere"]]
    p = position_classe(m, regl, jour)
    # sans cours choisis : les deux derniers que la classe a faits (ce sur quoi porte un contrôle, le plus souvent)
    ids = controle["cours"] or [c["id"] for c in m["cours"][max(0, p - 1): p + 1] if c["id"]]
    cours = [c for c in m["cours"] if c["id"] in ids]
    lacunes = {a["cours"]: a for a in reversed(actions or []) if a.get("type") == "exercice"}
    cours.sort(key=lambda c: (c["id"] not in lacunes, _fini(cours_eleve.get(c["id"]))))    # lacunes, puis non faits
    quand = "aujourd'hui" if controle["reste"] == 0 else "demain" if controle["reste"] == 1 else f"dans {controle['reste']} jours"
    base = {"date": jour.isoformat(), "jour": JOURS[jour.weekday()], "heure": regl["heure"], "minutes": regl["minutes"],
            "matiere": m["cle"], "nom_matiere": m["nom"], "genre": "controle",
            "controle": {"date": controle["date"], "reste": controle["reste"]},
            "classe": {"cours": m["cours"][p]["id"], "titre": m["cours"][p]["titre"]}}
    pause = "Les autres cours sont en pause et reprennent après."
    if not cours:
        return {**base, "titre": f"Révision du contrôle de {m['nom']}", "detail": f"Contrôle {quand}. {pause}"}
    c = cours[_rang_seance(jour, regl["jours"]) % len(cours)]
    lacune = lacunes.get(c["id"])
    if lacune:
        return {**base, "cours": c["id"], "competence": lacune["competence"], "label": lacune["label"],
                "titre_cours": c["titre"], "exercice": (lacune.get("exercice") or {}).get("id"),
                "titre": f"Contrôle de {m['nom']} : {lacune['label']}",
                "detail": f"Contrôle {quand}. On reprend ce qui n'est pas encore su dans « {c['titre']} ». {pause}"}
    return {**base, "cours": c["id"] if c["en_ligne"] else "", "titre": f"Contrôle de {m['nom']} : {c['titre']}",
            "detail": f"Contrôle {quand}. On révise ce cours" + ("" if c["en_ligne"] else " avec ton tuteur") + f". {pause}"}


def _travaille_ce_jour(evenements: Iterable[dict], jour: date) -> bool:
    for e in evenements:
        t = ml._instant(e)
        if t and ml.jour_local(t) == jour and e.get("evenement") not in (EVENEMENT, "notification", "preferences"):
            return True
    return False


#: au-delà de tant de jours, le calendrier montre la matière du soir mais plus le titre du cours : il dépend de ce
#: que l'élève aura fait d'ici là (une prévision, pas une promesse)
JOURS_AVEC_TITRE = 7


def jours_travailles(evenements: Iterable[dict]) -> set[str]:
    """Les jours (au Maroc) où l'élève a vraiment travaillé : une réponse, une diapositive, une séance."""
    out = set()
    for e in evenements:
        t = ml._instant(e)
        if t and e.get("evenement") not in (EVENEMENT, "notification", "preferences"):
            out.add(ml.jour_local(t).isoformat())
    return out


def calendrier_du_mois(regl: dict, cours_eleve: dict, actions: list[dict], annee: int, mois: int, jour: date,
                       travailles: Optional[set[str]] = None) -> dict:
    """Le mois en semaines entières (lundi → dimanche), pour le calendrier de l'accueil (10/12/2026, l'utilisateur :
    « créer un calendrier pour les cours une fois réglés »).

    Chaque jour À VENIR : la séance prévue (matière ; titre seulement dans les `JOURS_AVEC_TITRE` jours). Chaque jour
    PASSÉ : `travaille`, s'il a vraiment travaillé ce jour-là (on ne réécrit pas le passé avec une prévision).
    Partout : les vacances, et le devoir surveillé — `note` par l'élève (sa vraie date) ou `prevu` par le calendrier officiel (date indicative)."""
    cal = calendrier()
    premier = date(annee, mois, 1)
    debut = premier - timedelta(days=premier.weekday())
    dernier = date(annee + (mois == 12), mois % 12 + 1, 1) - timedelta(days=1)
    fin = dernier + timedelta(days=6 - dernier.weekday())
    notes: dict[str, list[dict]] = {}
    for c in regl.get("controles") or []:
        notes.setdefault(c["date"], []).append({"matiere": c["matiere"], "nom_matiere": cal["matieres"][c["matiere"]]["nom"],
                                                "genre": "note", "nom": "Contrôle"})
    deja = {c["matiere"] for c in regl.get("controles") or []}
    for cle, m in cal["matieres"].items():
        for c in m.get("controles") or []:
            # un devoir officiel n'est montré que s'il est à venir et que l'élève n'a pas déjà noté le sien
            if c["date"] >= jour.isoformat() and not (cle in deja and controle_en_vue(regl, date.fromisoformat(c["date"]))):
                notes.setdefault(c["date"], []).append({"matiere": cle, "nom_matiere": m["nom"], "genre": "prevu", "nom": c["nom"]})
    jours = []
    d = debut
    while d <= fin:
        iso = d.isoformat()
        vac = next((v["nom"] for v in cal.get("vacances") or [] if v["debut"] <= iso <= v["fin"]), None)
        s = seance(d, regl, cours_eleve, actions) if regl.get("regle") and d >= jour else None
        j = {"date": iso, "numero": d.day, "dans_le_mois": d.month == mois, "aujourd_hui": d == jour, "passe": d < jour,
             "travaille": iso in (travailles or set()),
             "vacances": vac, "controles": notes.get(iso) or [], "seance": None}
        if s:
            proche = 0 <= (d - jour).days < JOURS_AVEC_TITRE
            j["seance"] = {"matiere": s["matiere"], "nom_matiere": s["nom_matiere"], "genre": s["genre"],
                           "heure": s["heure"], "minutes": s["minutes"],
                           **({"titre": s["titre"], "detail": s.get("detail", "")} if proche else {})}
        jours.append(j)
        d += timedelta(days=1)
    return {"annee": annee, "mois": mois, "nom": f"{MOIS[mois - 1]} {annee}", "jours": jours,
            "precedent": f"{annee - (mois == 1)}-{(mois - 2) % 12 + 1:02d}", "suivant": f"{annee + (mois == 12)}-{mois % 12 + 1:02d}"}


def planning(student_id: str, maintenant: Optional[datetime] = None, profil: Optional[dict] = None,
             mois: str = "") -> dict:
    """Tout ce que l'écran et le tuteur lisent : réglages, matières (avec la position de la classe), la séance
    d'aujourd'hui, les sept prochains jours, la notification à l'heure dite."""
    t = maintenant or ml.maintenant_utc()
    jour, heure = ml.jour_local(t), t.astimezone(ml.FUSEAU).hour
    evs = suivi_acquis.lire(student_id)
    regl = reglages(evs)
    if profil is None:
        from app.services import profil_eleve
        profil = profil_eleve.profil(student_id)
    cours_eleve, actions = profil.get("cours") or {}, profil.get("a_faire") or []
    cal = calendrier()
    poids = poids_effectifs(regl, jour, cours_eleve)
    total = sum(poids.values()) or 1
    matieres = []
    for cle, m in cal["matieres"].items():
        p = position_classe(m, regl, jour)
        siens = [c for cid, c in cours_eleve.items() if ml.matiere_de(cid) == cle]
        matieres.append({"cle": cle, "nom": m["nom"], "part": round(poids[cle] * 100 / total),
                         "difficultes": [a["label"] for a in actions if a.get("type") == "exercice"
                                         and ml.matiere_de(a.get("cours", "")) == cle][:5],
                         "minutes": sum(c.get("minutes", 0) for c in siens),
                         "dernier_travail": max((str(c.get("derniere") or "") for c in siens), default="")[:10],
                         "reglage": float((regl.get("poids") or {}).get(cle, 1.0)),
                         "retard": retard(m, regl, jour, cours_eleve),
                         "classe": {"cours": m["cours"][p]["id"], "titre": m["cours"][p]["titre"], "rang": p + 1,
                                    "dit_par_l_eleve": cle in (regl.get("classe") or {})},
                         "cours": [{"id": c["id"], "titre": c["titre"], "en_ligne": c["en_ligne"],
                                    "fait": _fini(cours_eleve.get(c["id"]))} for c in m["cours"] if c["id"]]})
    semaine = [seance(jour + timedelta(days=k), regl, cours_eleve, actions) or
               {"date": (jour + timedelta(days=k)).isoformat(), "jour": JOURS[(jour + timedelta(days=k)).weekday()], "genre": "repos"}
               for k in range(7)]
    aujourd_hui = semaine[0] if semaine[0]["genre"] != "repos" else None
    fait = _travaille_ce_jour(evs, jour)
    notification = None
    if aujourd_hui and not regl["coupe"] and heure >= regl["heure"] and not fait:
        notification = {"texte": f"Ton cours de {regl['heure']} h : {aujourd_hui['titre']} ({regl['minutes']} min)",
                        "matiere": aujourd_hui["matiere"]}
    en_vue = controle_en_vue(regl, jour)
    try:                                    # « 2026-12 » ; illisible ou absent : le mois en cours
        an, mo = (int(x) for x in mois.split("-"))
        date(an, mo, 1)
    except (ValueError, AttributeError):
        an, mo = jour.year, jour.month
    return {"mois": calendrier_du_mois(regl, cours_eleve, actions, an, mo, jour, jours_travailles(evs)),
            "reglages": {**{k: regl[k] for k in (*DEFAUT, "regle", "source")},
                         "controles": [c for c in regl.get("controles") or [] if c["date"] >= jour.isoformat()]},
            "controles_prevus": controles_prevus(regl, jour),
            "vacances": next(({**v, "en_cours": v["debut"] <= jour.isoformat()} for v in cal.get("vacances") or []
                              if v["fin"] >= jour.isoformat() and (date.fromisoformat(v["debut"]) - jour).days <= 7), None),
            "controle_en_vue": ({**en_vue, "nom_matiere": cal["matieres"][en_vue["matiere"]]["nom"]} if en_vue else None),
            "aujourd_hui_date": jour.isoformat(), "aujourd_hui_jour": JOURS[jour.weekday()],
            "matieres": matieres,
            "aujourd_hui": aujourd_hui, "fait_aujourd_hui": fait, "semaine": semaine, "notification": notification,
            "examen": {"date": cal["examen"], "jours": (date.fromisoformat(cal["examen"]) - jour).days},
            "heure_locale": heure}


# ── 5. Le réglage par l'IA ────────────────────────────────────────────────────

def prompt_ajustement(p: dict, demande: str, resume: Optional[dict] = None) -> str:
    """L'élève dit ce qu'il veut avec ses mots (« j'ai un contrôle de maths jeudi », « pas le lundi, j'ai du sport »,
    « ma classe a fini le dipôle RC ») : l'IA renvoie SEULEMENT les réglages à changer, en JSON."""
    r = p["reglages"]
    lignes = [
        "Tu règles le planning des cours du soir d'un élève de 2e Bac. Tu réponds UNIQUEMENT par un objet JSON.",
        f"Aujourd'hui : {p['aujourd_hui_jour']} {p['aujourd_hui_date']}.",
        f"Réglages actuels : jours {[JOURS[j] for j in r['jours']]} (0 = lundi … 6 = dimanche), à {r['heure']} h, "
        f"{r['minutes']} min par séance. Examen national dans {p['examen']['jours']} jours.",
        "Matières (clé : part actuelle des séances, réglage, cours de retard sur la classe, cours que fait la classe) :",
    ]
    for m in p["matieres"]:
        lignes.append(f"- {m['cle']} : {m['part']} %, réglage {m['reglage']}, retard {m['retard']}, "
                      f"classe sur « {m['classe']['titre']} » ({m['classe']['cours']}) ; "
                      f"{m['minutes']} min travaillées, dernier travail : {m['dernier_travail'] or 'jamais'} ; "
                      f"difficultés : {' ; '.join(m['difficultes']) or 'aucune relevée'}. Cours : "
                      + ", ".join(f"{c['id']} = {c['titre']} ({'fait' if c['fait'] else 'pas fait'})" for c in m["cours"]))
    if p.get("controles_prevus"):
        lignes.append("Devoirs surveillés prévus par le calendrier officiel (dates indicatives, à confirmer par l'élève) : "
                      + " ; ".join(f"{c['matiere']} vers le {c['date']} ({c['nom']}) sur {c['cours']}" for c in p["controles_prevus"]))
    if p.get("vacances"):
        lignes.append(f"Vacances scolaires : {p['vacances']['nom']} du {p['vacances']['debut']} au {p['vacances']['fin']}.")
    if p["reglages"]["controles"]:
        lignes.append("Contrôles déjà notés : " + " ; ".join(
            f"{c['matiere']} le {c['date']} sur {c['cours'] or 'les derniers cours de la classe'}" for c in p["reglages"]["controles"]))
    lignes.append("Les sept prochains jours : " + " | ".join(
        f"{s['jour']} {s['date'][5:]} : " + ("repos" if s["genre"] == "repos" else f"{s['nom_matiere']} ({s['genre']})")
        for s in p["semaine"]))
    if resume:
        lignes.append(f"Son niveau : {resume.get('sues', 0)} notions sues, {resume.get('a_consolider', 0)} à consolider, "
                      f"{resume.get('a_revoir', 0)} à revoir.")
    lignes += [
        f"Demande de l'élève : « {demande.strip()[:500]} »",
        "Renvoie seulement les clés à CHANGER parmi : "
        '"jours" (liste d\'entiers 0 à 6), "heure" (5 à 23), "minutes" (15 à 90), '
        '"poids" ({clé de matière: nombre de 0 à 3 ; 1 = normal, 2 = deux fois plus de séances, 0 = mise de côté}), '
        '"classe" ({clé de matière: identifiant du cours que sa classe fait, pris dans la liste}), "coupe" (true = plus de rappel), '
        '"controles" (la liste COMPLÈTE des contrôles à venir, les anciens que tu gardes compris : '
        '[{"matiere": clé, "date": "AAAA-MM-JJ", "cours": [identifiants des cours du contrôle]}] ; les 7 jours avant un '
        'contrôle, toutes les séances révisent ses cours et les autres matières sont en pause, puis tout reprend ; '
        'si l\'élève ne dit pas les cours, prends ceux que sa classe vient de faire ; liste vide = plus de contrôle). '
        'Ajoute toujours "explication" : UNE phrase courte, en français simple, qui dit à l\'élève ce que tu as changé. '
        "Ne change rien que l'élève n'a pas demandé. Si la demande ne concerne pas le planning, renvoie seulement "
        '{"explication": "..."} en lui disant ce que tu peux régler.',
    ]
    return "\n".join(lignes)


def reglages_depuis_ia(texte: str) -> Optional[dict]:
    """Le JSON de l'IA → {changements, explication} ; None si rien d'utilisable."""
    m = re.search(r"\{.*\}", texte or "", re.S)
    if not m:
        return None
    try:
        d = json.loads(m.group(0))
    except json.JSONDecodeError:
        return None
    if not isinstance(d, dict):
        return None
    return {"changements": {k: d[k] for k in ("jours", "heure", "minutes", "poids", "classe", "coupe", "controles") if k in d},
            "explication": str(d.get("explication") or "").strip()[:300]}
