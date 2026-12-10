"""Le profil d'apprentissage de l'élève : UNE source pour toute la plateforme (21 novembre 2026).

Demande de l'utilisateur : « câbler toutes les données ; elles seront utilisées par le mode libre ; toute la plateforme
doit y avoir accès pour organiser et donner à l'élève ce qu'il doit faire : exercice à donner, cours à entendre,
élément à apprendre, par cours… préparer l'infrastructure ».

Sources (rien d'inventé, rien de nouveau à stocker) :
  - services/stats_cours.py : lectures, temps, diapositives vues, 14 derniers jours (avec l'historique d'avant) ;
  - services/suivi_acquis.py : statut par compétence, méthodes qui marchent, lacunes et manière de les reprendre ;
  - les cours eux-mêmes (version allégée : diapositives, titres, compétences par diapositive).

Ce qu'on en tire :
  - `profil(student_id)` : global + par cours + `a_faire`, la liste ordonnée de ce que l'élève doit faire ;
  - `bloc_prompt(p)` : le texte court que le tuteur (mode libre, et tout autre écran plus tard) met dans son prompt.

`a_faire` (ordre de priorité) — chaque action porte de quoi l'ouvrir directement (cours, diapositives, compétence) :
  1. « exercice » : une compétence NON ACQUISE (faux deux fois) → un exercice dessus, avec la méthode à essayer ;
  2. « exercice » : une compétence PARTIELLE (juste au 2e essai) → un exercice de consolidation ;
  3. « cours » : un cours commencé et pas fini → la prochaine diapositive non vue (« cours à entendre ») ;
  4. « element » : une compétence d'un cours commencé jamais évaluée → l'élément à apprendre, avec ses diapositives.
Les règles de choix (dosage, rappels espacés de la mémoire longue, examens…) viendront ici, au même endroit.

`methodes` (05/12/2026) : par matière (maths, pc, svt), l'approche avec laquelle l'élève comprend le mieux CES DERNIERS
TEMPS (essais récents pesant plus que les anciens), l'autre approche à prendre si elle échoue, et le classement complet
(suivi_acquis.methode_a_essayer). Le mode libre s'en sert à chaque tour.
"""
from __future__ import annotations

from typing import Any, Optional

from app.services import labo_cablage, stats_cours, suivi_acquis

#: au plus tant d'actions renvoyées (l'écran et le tuteur n'en montrent que quelques-unes)
MAX_ACTIONS = 12
#: la note sur 20 n'est montrée à l'élève qu'à partir de tant de notions évaluées (ou d'un exercice fait)
NOTIONS_POUR_UNE_NOTE = 3


def _diapos_par_competence(deck: dict) -> dict[str, list[dict]]:
    _, par_diapo = suivi_acquis.competences_du_cours(deck)
    titres = {s["id"]: s.get("title", "") for a in deck.get("activities", []) for s in a.get("slides", [])}
    out: dict[str, list[dict]] = {}
    for sid, comps in par_diapo.items():
        for c in comps:
            out.setdefault(c, []).append({"id": sid, "titre": titres.get(sid, "")})
    return out


def _prochaine_non_vue(deck: dict, vues: set[str]) -> Optional[dict]:
    """La première diapositive pas encore vue après la dernière vue (sinon la première non vue du cours)."""
    ordre = [(s["id"], s.get("title", "")) for a in deck.get("activities", []) for s in a.get("slides", [])]
    derniere = max((i for i, (sid, _) in enumerate(ordre) if sid in vues), default=-1)
    for sid, titre in ordre[derniere + 1:] + ordre[:derniere + 1]:
        if sid not in vues:
            return {"id": sid, "titre": titre, "index": next(i for i, (x, _) in enumerate(ordre) if x == sid)}
    return None


def profil(student_id: str) -> dict[str, Any]:
    tab = stats_cours.tableau(student_id, avec_vues=True)
    decks = stats_cours.cours_alleges()
    cours: dict[str, dict] = {}
    actions: list[dict] = []
    total_min = acquises = total_comp = commences = termines = 0
    for cle, t in tab.items():
        st, comp = t["stats"], t["competences"]
        evalue = comp["total"] - comp["non_evalue"]
        if not st and not evalue:
            continue                    # cours jamais ouvert : rien à dire de l'élève dessus
        deck = decks.get(cle) or {}
        if deck.get("status") == "draft":
            continue                    # brouillon (lien des profs) : pas un cours de l'élève, absent de sa bibliothèque
        par_comp = _diapos_par_competence(deck)
        vues = set(t.get("diapos_vues") or [])
        commences += 1
        termines += 1 if (st or {}).get("terminaisons") else 0
        total_min += (st or {}).get("minutes", 0)
        acquises += comp["acquis"]
        total_comp += comp["total"]
        prochaine = _prochaine_non_vue(deck, vues) if t["vu_pourcent"] < 100 else None
        cours[cle] = {
            "titre": t.get("titre", ""), "vu_pourcent": t["vu_pourcent"], "diapos": t["diapos"],
            "lectures_terminees": (st or {}).get("terminaisons", 0), "seances": (st or {}).get("ouvertures", 0),
            "minutes": (st or {}).get("minutes", 0), "derniere": (st or {}).get("derniere"),
            "competences": {k: comp[k] for k in ("total", "acquis", "partiel", "non_acquis", "non_evalue")},
            "lacunes": [c for c in comp["liste"] if c["statut"] in ("non_acquis", "partiel")],
            "a_apprendre": [c for c in comp["liste"] if c["statut"] == "non_evalue"],
            "prochaine_diapo": prochaine,
        }
        for c in comp["liste"]:
            # la manip du labo qui travaille cette notion (services/labo_cablage.py) : jointe à l'action
            manip = labo_cablage.pour_competence(cle, c["id"])
            if c["statut"] in ("non_acquis", "partiel"):
                actions.append({"manip": manip, "type": "exercice", "priorite": 1 if c["statut"] == "non_acquis" else 2, "cours": cle,
                                "titre_cours": t.get("titre", ""), "competence": c["id"], "label": c["label"], "statut": c["statut"],
                                "methode": c["reprendre_avec"][:1], "diapos": par_comp.get(c["id"], [])[:6],
                                "derniere": (st or {}).get("derniere")})
            elif c["statut"] == "non_evalue":
                actions.append({"manip": manip, "type": "element", "priorite": 4, "cours": cle, "titre_cours": t.get("titre", ""),
                                "competence": c["id"], "label": c["label"], "diapos": par_comp.get(c["id"], [])[:6],
                                "derniere": (st or {}).get("derniere")})
        if prochaine:
            actions.append({"type": "cours", "priorite": 3, "cours": cle, "titre_cours": t.get("titre", ""),
                            "diapo": prochaine, "vu_pourcent": t["vu_pourcent"], "derniere": (st or {}).get("derniere")})
    methodes = methodes_par_matiere(student_id)
    _joindre_exercices(student_id, actions)
    rappels = _rappels(student_id)
    if rappels["nombre"]:
        # ce qui a été appris et s'oublie passe avant tout le reste : c'est court, et c'est dû aujourd'hui
        actions.append({"type": "rappel", "priorite": 0, "matiere": rappels["matiere"], "nom_matiere": rappels["nom_matiere"],
                        "nombre": rappels["nombre"], "minutes": rappels["minutes"], "derniere": None})
    # même priorité : le cours travaillé le plus récemment d'abord (il est encore frais)
    actions.sort(key=lambda a: (a["priorite"], -_horodatage(a.get("derniere"))))
    # (09/12/2026) Le cours du soir : un jour de séance, tant que l'élève n'a pas travaillé, c'est LA chose à faire
    # (juste après les rappels dus). Son contenu suit la classe réelle (services/planning_eleve.py).
    soir = _cours_du_soir(student_id, cours, actions)
    if soir:
        actions.insert(1 if actions and actions[0]["type"] == "rappel" else 0, soir)
    exercices = _exercices(student_id)
    en_ligne = [t for cle, t in tab.items() if (decks.get(cle) or {}).get("status") != "draft"]
    notions_prog = sum(t["competences"]["total"] for t in en_ligne)
    partielles = sum(c["competences"]["partiel"] for c in cours.values())
    non_acquises = sum(c["competences"]["non_acquis"] for c in cours.values())
    # une note sur 20 tirée d'une ou deux questions ne veut rien dire (et « 0/20 » décourage) : pas de note avant
    if acquises + partielles + non_acquises < NOTIONS_POUR_UNE_NOTE and not exercices["faits"]:
        exercices["note20"] = None
    return {
        "global": {"cours_commences": commences, "cours_lus_en_entier": termines, "minutes": total_min,
                   "competences_acquises": acquises, "competences_total": total_comp,
                   "pourcent_acquis": round(acquises * 100 / total_comp) if total_comp else 0},
        # (09/12/2026) Ce que l'élève lit, en mots, le même sur tous les écrans : accueil, « Mes progrès », fins d'activité.
        "resume": {"nouveau": not cours and not exercices["faits"],
                   "sues": acquises, "a_consolider": partielles, "a_revoir": non_acquises,
                   # (10/12/2026) sur tout le programme en ligne, brouillons exclus : les quatre nombres font le total
                   "pas_encore_vues": notions_prog - acquises - partielles - non_acquises,
                   "cours_commences": commences, "cours_finis": termines, "cours_du_programme": len(en_ligne),
                   "notions_du_programme": notions_prog,
                   "minutes": total_min, "note20": exercices["note20"],
                   "exercices_faits": exercices["faits"], "exercices_reussis": exercices["reussis"],
                   "rappels_dus": rappels["total"]},
        "cours": cours,
        "a_faire": actions[:MAX_ACTIONS],
        "prochaine_etape": prochaine_etape(actions, bool(cours)),
        # les trois premières, dites à l'élève (l'accueil saute les rappels : sa bannière les montre déjà)
        "etapes": [_etape(a) for a in _sans_doublon(actions)[:3]],
        "methodes": methodes,
    }


def _cours_du_soir(student_id: str, cours: dict, actions: list[dict]) -> Optional[dict]:
    try:
        from app.services import memoire_longue as ml, planning_eleve as pl
        evs = suivi_acquis.lire(student_id)
        jour = ml.jour_local(ml.maintenant_utc())
        regl = pl.reglages(evs)
        if not regl["regle"] or pl._travaille_ce_jour(evs, jour):
            return None                 # pas de rendez-vous choisi, ou séance du jour déjà commencée
        s = pl.seance(jour, regl, cours, actions, jour)
        if not s:
            return None
        # `exercice_id` : dans les autres actions, `exercice` est la fiche de l'exercice (un dictionnaire)
        return {"type": "seance", "priorite": 0.5, "derniere": None,
                **{k: v for k, v in s.items() if k != "exercice"}, "exercice_id": s.get("exercice")}
    except Exception as e:  # noqa: BLE001 — le profil reste juste sans le planning
        print(f"[Profil] planning illisible : {e}")
        return None


def _rappels(student_id: str) -> dict:
    """Les rappels espacés dus aujourd'hui (mémoire longue) : ils entrent dans `a_faire`, en tête."""
    try:
        from app.services import memoire_longue as ml
        dus = ml.accueil(suivi_acquis.lire(student_id))["dus"]
        if dus:
            m, n = max(dus.items(), key=lambda kv: kv[1])
            # `nombre` : ceux de la matière qui en a le plus (le bouton ouvre CETTE matière) ; `total` : toutes matières
            return {"nombre": n, "total": sum(dus.values()), "matiere": m, "nom_matiere": ml.MATIERES.get(m, m),
                    "minutes": ml.minutes_pour(n)}
    except Exception as e:  # noqa: BLE001 — le profil reste juste sans les rappels
        print(f"[Profil] rappels illisibles : {e}")
    return {"nombre": 0, "total": 0, "matiere": "", "nom_matiere": "", "minutes": 0}


def _exercices(student_id: str) -> dict:
    """La seule note affichée à l'élève (cours + exercices, sur 20) et ses exercices faits."""
    try:
        from app.services import resultats_exercices
        g = resultats_exercices.progression(student_id)["global"]
        return {"note20": g["note20"], "faits": g["exercices_faits"], "reussis": g["exercices_reussis"]}
    except Exception as e:  # noqa: BLE001
        print(f"[Profil] exercices illisibles : {e}")
        return {"note20": None, "faits": 0, "reussis": 0}


def prochaine_etape(actions: list[dict], a_commence: bool) -> dict:
    """LA prochaine chose à faire, dite à l'élève : un titre, une phrase, un bouton, et de quoi l'ouvrir.

    Une seule source pour l'accueil, « Mes progrès » et la fin de chaque activité (avant : quatre moteurs différents,
    dont l'ancien plan d'étude qui envoyait un nouvel élève vers un diagnostic)."""
    if not actions:
        if a_commence:
            return {"type": "libre", "titre": "Tu es à jour", "detail": "Avance sur un nouveau cours, ou pose ta question à ton tuteur.",
                    "bouton": "Choisir un cours"}
        return {"type": "debut", "titre": "Commence ton premier cours",
                "detail": "Choisis un cours : ton tuteur te l'explique au tableau, puis te pose des questions.",
                "bouton": "Voir les cours"}
    return _etape(actions[0])


def _sans_doublon(actions: list[dict]) -> list[dict]:
    """Une étape par exercice de la banque et par cours à continuer (deux lacunes peuvent mener au même exercice)."""
    vus, out = set(), []
    for a in actions:
        cle = (a["type"], a.get("exercice_id") or (a.get("exercice") or {}).get("id") or a.get("competence") or a.get("cours") or a.get("matiere"))
        if cle not in vus:
            vus.add(cle)
            out.append(a)
    return out


def _etape(a: dict) -> dict:
    base = {k: a[k] for k in ("type", "cours", "titre_cours", "competence", "label", "statut", "matiere", "nombre") if k in a}
    if a["type"] == "seance":
        if a.get("exercice_id"):
            bouton = "Faire l'exercice"
        elif a["genre"] == "revision":
            bouton = "Ouvrir les sujets"
        elif a["genre"] == "lacune" or not a.get("cours"):
            bouton = "Revoir avec mon tuteur"
        else:
            bouton = "Commencer le cours"
        return {**base, "genre": a["genre"], **({"exercice": a["exercice_id"]} if a.get("exercice_id") else {}),
                "titre": (f"Tes {len(a['seances'])} séances de ce soir, dès {a.get('debut') or str(a['heure']) + ' h'} : {a['titre']}"
                          if len(a.get("seances") or []) > 1 else f"Ton cours de {a.get('debut') or str(a['heure']) + ' h'} : {a['titre']}"),
                "detail": f"{a['nom_matiere'].capitalize()}, {a['minutes']} min. {a['detail']}", "bouton": bouton}
    if a["type"] == "rappel":
        n = a["nombre"]
        return {**base, "titre": f"{n} rappel{'s' if n > 1 else ''} de {a['nom_matiere']}",
                "detail": f"{a['minutes']} min pour ne pas oublier ce que tu as déjà appris.", "bouton": "Faire mes rappels"}
    if a["type"] == "exercice":
        quoi = "À reprendre" if a.get("statut") == "non_acquis" else "À consolider"
        if a.get("exercice"):
            return {**base, "exercice": a["exercice"]["id"], "titre": f"Exercice : {a['exercice']['titre']}",
                    "detail": f"{quoi} : {a['label']} ({a['titre_cours']}).", "bouton": "Faire l'exercice"}
        return {**base, "titre": f"{quoi} : {a['label']}",
                "detail": f"{a['titre_cours']} — ton tuteur te le réexplique autrement.", "bouton": "Revoir avec mon tuteur"}
    if a["type"] == "cours":
        return {**base, "diapo": a["diapo"], "titre": f"Continue : {a['titre_cours']}",
                "detail": f"Tu en es à « {a['diapo']['titre']} » ({a['vu_pourcent']} % du cours vu).", "bouton": "Continuer le cours"}
    return {**base, "titre": f"À apprendre : {a['label']}", "detail": f"{a['titre_cours']}.", "bouton": "Ouvrir le cours"}


def _joindre_exercices(student_id: str, actions: list[dict]) -> None:
    """06/12/2026 : chaque action « exercice » porte l'exercice de la banque à ouvrir sur sa compétence (le meilleur
    pas encore réussi, au niveau de l'état de la compétence). Sans exercice câblé : l'action reste sans `exercice`."""
    try:
        from app.services import banque_exercices
        st = banque_exercices.statuts(student_id)
        for a in actions:
            if a["type"] != "exercice":
                continue
            it = banque_exercices.pour_competence(student_id, f"{a['cours']}/{a['competence']}", a.get("statut", ""), st)
            if it:
                a["exercice"] = {"id": it["id"], "titre": it["titre"], "niveau": it["niveau"],
                                 "statut": (st.get(it["id"]) or {}).get("statut", "a_faire")}
    except Exception:  # noqa: BLE001 — le profil reste juste sans la banque
        pass


MATIERES = ("maths", "pc", "svt")


def methodes_par_matiere(student_id: str) -> dict[str, dict]:
    """matière → {d_abord, sinon, classement, connu} : la méthode qui marche avec l'élève, récente, par matière."""
    try:
        evs = suivi_acquis.lire(student_id)
    except Exception:  # noqa: BLE001
        evs = []
    out = {}
    for m in MATIERES:
        r = suivi_acquis.methode_a_essayer(evs, m)
        out[m] = {k: r[k] for k in ("d_abord", "sinon", "classement", "connu")}
    return out


def _horodatage(iso: Optional[str]) -> float:
    from datetime import datetime
    try:
        return datetime.fromisoformat(str(iso)).timestamp() if iso else 0.0
    except ValueError:
        return 0.0


def bloc_prompt(p: dict, max_car: int = 2500, cours_en_cours: str = "") -> str:
    """Le profil en texte court pour le prompt du tuteur : où en est l'élève, ses lacunes, ce qu'il doit faire.

    `cours_en_cours` (08/12/2026, l'utilisateur, prod) : l'élève travaille un sujet précis. La liste de ce qu'il doit
    faire ne garde alors que ce cours-là : en pleine contraction musculaire, « 1. Exercice : … Suites numériques,
    exercice de la banque : math_ex_ch3_suites_1, à reprendre avec une simulation » faisait ouvrir les suites."""
    if not p["cours"]:
        return ""
    g = p["global"]
    lignes = [
        "[PROFIL DE L'ÉLÈVE — toutes ses données de cours]",
        f"{g['cours_commences']} cours commencés, {g['cours_lus_en_entier']} lus en entier, {g['minutes']} min de travail ; "
        f"compétences acquises : {g['competences_acquises']}/{g['competences_total']} ({g['pourcent_acquis']} %).",
    ]
    for c in sorted(p["cours"].values(), key=lambda c: -_horodatage(c.get("derniere"))):
        k = c["competences"]
        lignes.append(f"- {c['titre']} : vu {c['vu_pourcent']} %, {c['seances']} séances, {c['minutes']} min, "
                      f"acquises {k['acquis']}/{k['total']}, partielles {k['partiel']}, à revoir {k['non_acquis']}, "
                      f"pas encore évaluées {k['non_evalue']}.")
    connues = {m: v for m, v in (p.get("methodes") or {}).items() if v.get("connu") and v.get("d_abord")}
    if connues:
        dits = {"maths": "en maths", "pc": "en physique-chimie", "svt": "en SVT"}
        lignes.append("Ce qui marche avec lui ces derniers temps : " + " ; ".join(
            f"{dits.get(m, m)}, {suivi_acquis.NOMS_METHODES.get(v['d_abord'], v['d_abord'])}"
            + (f" (sinon {suivi_acquis.NOMS_METHODES.get(v['sinon'], v['sinon'])})" if v.get("sinon") else "")
            for m, v in connues.items()) + ".")
    noms = {"exercice": "Exercice", "cours": "Cours à entendre", "element": "Élément à apprendre", "rappel": "Rappels", "seance": "Cours du soir"}
    a_faire = p["a_faire"]
    if cours_en_cours:
        a_faire = [a for a in a_faire if a.get("cours") == cours_en_cours]
    if a_faire:
        if cours_en_cours:
            lignes.append("CE QUE L'ÉLÈVE DOIT ENCORE FAIRE DANS CE COURS (le sujet en cours ; ne l'emmène JAMAIS vers un "
                          "autre cours de lui-même — il en change quand il le demande) :")
        else:
            lignes.append("CE QUE L'ÉLÈVE DOIT FAIRE, dans l'ordre (propose la première action quand il demande quoi "
                          "faire, ou quand la conversation le permet ; une seule à la fois) :")
        for i, a in enumerate(a_faire[:6], 1):
            if a["type"] == "seance":
                quoi = (f"son cours du soir prévu aujourd'hui à {a.get('debut') or str(a['heure']) + ' h'}, {a['nom_matiere']} : "
                        f"{a['titre']} ({a['detail']})" + (f" — {len(a['seances'])} séances ce soir" if len(a.get('seances') or []) > 1 else ""))
            elif a["type"] == "rappel":
                quoi = f"{a['nombre']} rappel(s) de {a['nom_matiere']} dus aujourd'hui ({a['minutes']} min)"
            elif a["type"] == "cours":
                quoi = f"reprendre « {a['titre_cours']} » à la diapositive « {a['diapo']['titre']} » (vu {a['vu_pourcent']} %)"
            else:
                quoi = f"{a['label']} ({a['titre_cours']})"
                if a.get("exercice"):
                    quoi += f", exercice de la banque : {a['exercice']['id']}"
                if a.get("methode"):
                    quoi += f", à reprendre avec {a['methode'][0]}"
            lignes.append(f"{i}. {noms[a['type']]} : {quoi}.")
    return "\n".join(lignes)[:max_car]
