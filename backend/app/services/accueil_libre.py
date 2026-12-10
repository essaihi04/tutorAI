"""Les questions proposées à l'accueil du mode libre, tirées des LACUNES de l'élève (05/12/2026).

Demande de l'utilisateur : « les questions dans l'accueil du mode libre : les mettre selon les lacunes détectées
pour l'élève, soit dans le mode cours, soit exercice, soit examen, soit autre ». Avant : quatre boutons fixes
(« Explique-moi le tétanos »…), les mêmes pour tout le monde.

Cinq sources, rien d'inventé :
  - « rappel » (07/12/2026) : les rappels espacés dus de la mémoire longue (services/memoire_libre.py), en tête ;
  - « examen » : les questions du national notées sous la moitié (table `exam_attempts`), reliées à leur compétence
    du programme par le câblage des examens (data/examens_cablage.json) ;
  - « exercice » : les exercices de la partie Exercices à revoir ou moyens (services/resultats_exercices.py) ;
  - « cours » : les compétences non acquises ou partielles du suivi des acquis, puis le cours commencé à reprendre
    (services/profil_eleve.py, `a_faire`) — les réponses jugées du mode libre y entrent aussi ;
  - « autre » : quand il manque des lacunes, les propositions générales d'avant.

Une proposition de chaque source d'abord (examen, exercice, cours), puis on complète dans le même ordre ; jamais
deux fois la même compétence. Chaque proposition porte le texte du bouton (court) et la phrase envoyée au tuteur.
"""
from __future__ import annotations

import re
from typing import Any, Optional

MAX = 4
#: les propositions d'avant, gardées pour un élève sans données (ou pour compléter)
AUTRES = (
    {"label": "Explique-moi le tétanos", "prompt": "Explique-moi le tétanos"},
    {"label": "شرح ليا la glycolyse", "prompt": "شرح ليا la glycolyse"},
    {"label": "C'est quoi une asymptote ?", "prompt": "C'est quoi une asymptote ?"},
    {"label": "Donne-moi un exercice du bac", "prompt": "Donne-moi un exercice du bac"},
)
SEUIL_RATE = 0.5


def court(label: str, n: int = 42) -> str:
    """« Dater un échantillon : t = (1/λ)·ln(a₀/a) » → « Dater un échantillon »."""
    entier = str(label or "").strip()
    t = re.split(r"\s+[:;(]\s*|\s*,\s+|\s+—\s+|\s+-\s+", entier, maxsplit=1)[0].strip(" .")
    # « Ca²⁺, ATP et activité ATPasique de la myosine » ne se réduit pas à « Ca²⁺ » : un début trop court ne dit rien
    if len(t) < 12 and len(entier) > len(t):
        t = entier.strip(" .")
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def _depuis_examens(student_id: str) -> list[dict]:
    """Les compétences des questions du national ratées (note < moitié), la plus ratée et la plus récente d'abord."""
    try:
        from app.services import examens_cablage as ec
        from app.services.exam_bank_service import exam_bank
        from app.services.exam_service import exam_service
        r = (exam_service.supabase.table("exam_attempts").select("exam_id,scores,started_at")
             .eq("student_id", student_id).order("started_at", desc=True).limit(30).execute())
        lignes = [x for x in (r.data or []) if x.get("scores")]
        if not lignes:
            return []
        cab = ec.cablage()
        if cab is None:
            return []
        if hasattr(exam_bank, "_ensure_loaded"):
            exam_bank._ensure_loaded()
        index = {(q["exam_id"], q["question_index"]): q for q in getattr(exam_bank, "_questions", [])}
    except Exception:  # noqa: BLE001 — sans base ou sans banque : pas de proposition d'examen
        return []
    rates: dict[str, dict] = {}
    for rang, x in enumerate(lignes):
        for i, v in (x.get("scores") or {}).items():
            s, m = (float(v.get("s") or 0), float(v.get("m") or 0)) if isinstance(v, dict) else (float(v or 0), 0.0)
            if m <= 0 or s / m >= SEUIL_RATE:
                continue
            try:
                q = index.get((x["exam_id"], int(i)))
            except (TypeError, ValueError):
                q = None
            if not q:
                continue
            e = cab.entrees.get(ec.cle_unite(q["exam_id"], q.get("exercise_name"), q.get("part_name"),
                                             q.get("question_index")))
            comp = ((e or {}).get("competences") or [None])[0]
            if not comp or not cab.libelles.get(comp):
                continue
            d = rates.setdefault(comp, {"fois": 0, "rang": rang, "examen": q.get("exam_label") or x["exam_id"]})
            d["fois"] += 1
    out = []
    for comp, d in sorted(rates.items(), key=lambda kv: (-kv[1]["fois"], kv[1]["rang"])):
        libelle = cab.libelles[comp]
        out.append({"source": "examen", "competence": comp, "label": court(libelle),
                    "prompt": f"Au national ({d['examen']}), j'ai raté la question sur : {court(libelle, 90)}. "
                              f"Réexplique-moi l'idée, puis donne-moi un exercice du bac dessus."})
    return out


def _depuis_exercices(student_id: str) -> list[dict]:
    try:
        from app.services import resultats_exercices as rx
        exos = rx.par_exercice(rx.lire(student_id), rx.catalogue())
    except Exception:  # noqa: BLE001
        return []
    ordre = {"a_revoir": 0, "moyen": 1, "en_cours": 2}
    choix = sorted((x for x in exos.values() if x.get("statut") in ordre),
                   key=lambda x: (ordre[x["statut"]], x["exercice"].get("pourcent") or 0))
    out = []
    for x in choix:
        perte = next(iter(x["exercice"].get("pertes") or []), "")
        out.append({"source": "exercice", "competence": f"exercice:{x['id']}", "label": court(x.get("titre") or x["id"]),
                    "prompt": f"Dans l'exercice « {x.get('titre') or x['id']} », je perds des points"
                              + (f" ({court(perte, 80)})" if perte else "")
                              + ". Explique-moi la méthode, puis donne-moi un exercice semblable."})
    return out


def _depuis_cours(student_id: str) -> list[dict]:
    try:
        from app.services import profil_eleve
        actions = profil_eleve.profil(student_id).get("a_faire") or []
    except Exception:  # noqa: BLE001
        return []
    out = []
    for a in actions:
        if a["type"] == "exercice":          # compétence non acquise ou partielle
            out.append({"source": "cours", "competence": f"{a['cours']}/{a['competence']}", "label": court(a["label"]),
                        "prompt": f"Je n'ai pas bien compris : {court(a['label'], 90)} ({a['titre_cours']}). "
                                  f"Explique-moi autrement, puis pose-moi une question."})
        elif a["type"] == "cours":
            out.append({"source": "cours", "competence": f"{a['cours']}/suite", "label": "Reprendre " + court(a["titre_cours"], 34),
                        "prompt": f"Reprenons le cours « {a['titre_cours']} » là où je me suis arrêté "
                                  f"(« {a['diapo']['titre']} »)."})
        elif a["type"] == "element":
            out.append({"source": "cours", "competence": f"{a['cours']}/{a['competence']}", "label": court(a["label"]),
                        "prompt": f"Explique-moi : {court(a['label'], 90)} ({a['titre_cours']})."})
    return out


def _depuis_rappels(student_id: str) -> list[dict]:
    """(07/12/2026) Les rappels espacés dus (J+1, J+3, J+7…) : une question rapide pour ne pas oublier, en tête."""
    try:
        from app.services import memoire_libre
        from app.services.subject_access_service import canonical_subject_key, subject_access_service
        try:   # seulement les matières de son accès (toutes si l'accès n'est pas géré)
            noms = subject_access_service.get_context_for_student_id(student_id).get("subject_names") or []
            cles = {canonical_subject_key(n) for n in noms if n}
        except Exception:  # noqa: BLE001
            cles = set()
        return [memoire_libre.suggestion_rappel(r) for r in memoire_libre.souvenirs(student_id, cles)["rappels"]]
    except Exception:  # noqa: BLE001 — sans suivi ni cours : pas de rappel
        return []


def suggestions(student_id: str, sources: Optional[dict[str, list[dict]]] = None) -> list[dict[str, Any]]:
    """Au plus quatre propositions : une par source de lacunes d'abord (le rappel dû en tête), puis on complète,
    puis « autre »."""
    if sources is None:
        sources = {"rappel": _depuis_rappels(student_id), "examen": _depuis_examens(student_id),
                   "exercice": _depuis_exercices(student_id), "cours": _depuis_cours(student_id)}
    files = [list(sources.get(k) or []) for k in ("rappel", "examen", "exercice", "cours")]
    out: list[dict] = []
    vues: set[str] = set()

    def prendre(s: dict) -> None:
        cle = s.get("competence") or s["label"]
        if cle not in vues and len(out) < MAX:
            vues.add(cle)
            out.append(s)

    while len(out) < MAX and any(files):
        for f in files:                       # un tour : une de chaque source
            while f:
                s = f.pop(0)
                n = len(out)
                prendre(s)
                if len(out) > n:
                    break
    for a in AUTRES:
        prendre({"source": "autre", **a})
    return out[:MAX]


def _court(t: str, n: int = 60) -> str:
    t = str(t or "").strip()
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def continuite(student_id: str, evenements: Optional[list[dict]] = None) -> dict[str, Any]:
    """(08/12/2026, l'utilisateur : « le mode libre ne part pas toujours de zéro » ; « toutes ces séances enregistrées
    dans la mémoire de l'élève, dans l'app, pour y revenir ») La suite de la dernière séance, et les dernières séances."""
    from app.services import seances_libres, suivi_acquis
    evs = suivi_acquis.lire(str(student_id)) if evenements is None else evenements
    suite = seances_libres.suite(evs)
    out: dict[str, Any] = {"suite": None, "seances": []}
    if suite:
        c = suite["comp"]
        out["suite"] = {"source": "suite", "label": f"Continuer : {_court(c['label'], 48)}",
                        "prompt": f"نكملو : {c['label']} ({c['deck_titre']})", "competence": f"{c['deck_id']}:{c['id']}"}
    deja: set[tuple[str, str]] = set()
    for se in seances_libres.seances(evs):
        if len(out["seances"]) >= 3:
            break
        n = se["notions"][0] if se["notions"] else None
        # deux séances du même jour sur la même notion : un seul bouton
        if not n or (se["jour"], n["label"]) in deja:
            continue
        deja.add((se["jour"], n["label"]))
        titre = n.get("cours_titre") or ""
        out["seances"].append({"jour": se["jour"], "label": _court(n["label"], 40),
                               "notions": [x["label"] for x in se["notions"]][:5],
                               "prompt": f"نعاودو : {n['label']}" + (f" ({titre})" if titre else "")})
    return out
