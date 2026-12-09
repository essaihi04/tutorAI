"""Scénarios de suivi : ce que chaque type d'élève VOIT de son suivi (09/12/2026).

Demande de l'utilisateur : « entrer dans l'application comme un élève avec un compte ; préparer les métriques, le
dashboard, les progrès, les scénarios ; est-ce qu'il y a un vrai suivi utile ? ».

Chaque scénario écrit, dans des dossiers temporaires, le passé d'un élève tel que les modes l'écrivent (mêmes
fonctions que `profils_simules.py`), puis lit le profil unique (`profil_eleve.profil`) : le résumé en mots, la
prochaine étape, la liste « à faire ». Rien n'est écrit chez les vrais élèves, aucun modèle n'est appelé.

    python scripts/scenarios_suivi.py                 # tableau + contrôles (code de sortie 1 si un contrôle échoue)
    python scripts/scenarios_suivi.py sortie.json     # écrit aussi les profils (lus par l'écran /dev/suivi)
"""
from __future__ import annotations

import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from datetime import timedelta  # noqa: E402

from app.services import enchainement_cours as ec, memoire_longue, planning_eleve, profil_eleve  # noqa: E402
from app.services import resultats_exercices, stats_cours, suivi_acquis  # noqa: E402
import profils_simules as ps  # noqa: E402

DECK = "phys_ch3_ondes_lumineuses"


def _qcm(deck: str = DECK) -> dict:
    return next(d for d in ec.diapos_du_cours(deck) if d.get("qcm") and d["competence"])


def _autre_question(q: dict, n: int) -> dict:
    """Une question NOUVELLE sur la même compétence (comme une question jumelle du tuteur ou un exercice)."""
    return {**q, "id": f"libre-jumelle-{n}", "titre": f"Question jumelle {n}"}


def lacune_regagnee(sid: str) -> dict:
    q = _qcm()
    ps._lecture(sid, DECK, ec.diapos_du_cours(DECK)[: q["rang"] + 1], 5, False)
    ps._ajouter(suivi_acquis._fichier(sid), [ps._reponse(sid, q, False, 1, 5), ps._reponse(sid, q, False, 2, 5),
                                             ps._reponse(sid, _autre_question(q, 1), True, 1, 1),
                                             ps._reponse(sid, _autre_question(q, 2), True, 1, 1)])
    return {"qui": "faux deux fois il y a 5 jours, puis deux questions nouvelles justes hier", "notion": q["competence"]}


def lacune_meme_jour(sid: str) -> dict:
    q = _qcm()
    ps._lecture(sid, DECK, ec.diapos_du_cours(DECK)[: q["rang"] + 1], 2, False)
    ps._ajouter(suivi_acquis._fichier(sid), [ps._reponse(sid, q, False, 1, 2), ps._reponse(sid, q, False, 2, 2),
                                             ps._reponse(sid, _autre_question(q, 1), True, 1, 2),
                                             ps._reponse(sid, _autre_question(q, 2), True, 1, 2)])
    return {"qui": "faux deux fois puis deux justes LE MÊME JOUR : pas encore regagnée", "notion": q["competence"]}


def _raccourci(sid: str, compris: bool, jours: float) -> dict:
    q = _qcm()
    return {**ps._reponse(sid, {**q, "id": f"libre-retour-{jours}-{compris}"}, compris, 1, jours), "source": "raccourci"}


def compris_sans_question(sid: str) -> dict:
    q = _qcm()
    ps._lecture(sid, DECK, ec.diapos_du_cours(DECK)[:3], 1, False)
    ps._ajouter(suivi_acquis._fichier(sid), [_raccourci(sid, True, 1), _raccourci(sid, True, 0.9)])
    return {"qui": "a cliqué deux fois « J'ai compris », aucune question faite", "notion": q["competence"]}


def pas_compris_apres_reussite(sid: str) -> dict:
    q = _qcm()
    ps._lecture(sid, DECK, ec.diapos_du_cours(DECK)[: q["rang"] + 1], 1, False)
    ps._ajouter(suivi_acquis._fichier(sid), [ps._reponse(sid, q, True, 1, 1), _raccourci(sid, False, 0.5)])
    return {"qui": "QCM juste, puis « pas compris » sur la même notion", "notion": q["competence"]}


def pas_compris_apres_echec(sid: str) -> dict:
    q = _qcm()
    ps._lecture(sid, DECK, ec.diapos_du_cours(DECK)[: q["rang"] + 1], 1, False)
    ps._ajouter(suivi_acquis._fichier(sid), [ps._reponse(sid, q, False, 1, 1), ps._reponse(sid, q, True, 2, 1),
                                             _raccourci(sid, False, 0.5)])
    return {"qui": "juste au 2e essai, puis « pas compris » : une seule erreur comptée", "notion": q["competence"]}


def revient_libre(sid: str) -> dict:
    """Comme la vraie séance (session_handler._noter_diapo_faite) : la diapositive expliquée est aussi notée VUE."""
    info = ps.revient_libre(sid)
    ps._ajouter(stats_cours._fichier(sid), [{"type": "libre", "deck_id": info["deck"], "slide_id": d, "quand": ps._quand(3)}
                                            for d in info["faites"]])
    return info


def cours_du_soir(sid: str) -> dict:
    """Il a choisi son rendez-vous : tous les soirs (pour que le scénario ne dépende pas du jour où on le joue)."""
    info = ps.cours_lacunes(sid)
    planning_eleve.enregistrer(sid, {"jours": [0, 1, 2, 3, 4, 5, 6], "heure": 20, "minutes": 30})
    return {**info, "qui": "a des lacunes en SVT et a choisi son cours du soir : tous les jours à 20 h, 30 min"}


def semaine_de_controle(sid: str) -> dict:
    info = cours_du_soir(sid)
    jour = memoire_longue.jour_local(memoire_longue.maintenant_utc()) + timedelta(days=4)
    planning_eleve.enregistrer(sid, {"controles": [{"matiere": "mathematiques", "date": jour.isoformat(),
                                                    "cours": ["math_ch3_suites_numeriques", "math_ch4_primitives"]}]})
    return {**info, "qui": "cours du soir réglé, et un contrôle de maths dans 4 jours sur deux cours", "controle": jour.isoformat()}


def _semaine(sid: str) -> list[dict]:
    return planning_eleve.planning(sid)["semaine"]


def _controle_conforme(sid: str, info: dict) -> str:
    semaine = _semaine(sid)
    # le soir du contrôle, il est passé : la révision s'arrête la veille (une séance du matin pourrait encore réviser)
    avant = [s for s in semaine if s["date"] < info["controle"] and s["genre"] != "repos"]
    apres = [s for s in semaine if s["date"] > info["controle"] and s["genre"] != "repos"]
    if not avant or any(s["genre"] != "controle" or s["matiere"] != "mathematiques" for s in avant):
        return "jusqu'au contrôle, toutes les séances révisent le contrôle"
    return "" if apres and all(s["genre"] != "controle" for s in apres) else "après le contrôle, les autres cours reprennent"


def _dans(jours: int) -> str:
    return (memoire_longue.jour_local(memoire_longue.maintenant_utc()) + timedelta(days=jours)).isoformat()


def deux_controles_le_meme_jour(sid: str) -> dict:
    """(10/12/2026, l'utilisateur) Deux contrôles le même jour : chacun a sa préparation, plusieurs séances par soir."""
    info = cours_du_soir(sid)
    jour = _dans(5)
    planning_eleve.enregistrer(sid, {"controles": [
        {"matiere": "mathematiques", "date": jour, "cours": ["math_ch3_suites_numeriques", "math_ch4_primitives"]},
        {"matiere": "svt", "date": jour, "cours": ["svt_ch1_reactions_responsables_liberation_energie"]}]})
    return {**info, "qui": "deux contrôles le même jour dans 5 jours : maths (2 cours) et SVT (le cours où il a des lacunes)",
            "controle": jour}


def semaine_de_controles(sid: str) -> dict:
    """Trois contrôles la même semaine : chaque soir se partage entre ceux qui restent, chacun s'arrête à sa date."""
    info = cours_du_soir(sid)
    dates = {"mathematiques": _dans(3), "physique-chimie": _dans(5), "svt": _dans(6)}
    planning_eleve.enregistrer(sid, {"controles": [{"matiere": m, "date": d, "cours": []} for m, d in dates.items()]})
    return {**info, "qui": "une semaine de contrôles : maths dans 3 jours, physique-chimie dans 5, SVT dans 6", "dates": dates}


def _preparation(sid: str) -> dict:
    return planning_eleve.planning(sid)


def _deux_le_meme_jour_conforme(sid: str, info: dict) -> str:
    p = _preparation(sid)
    prep = {b["matiere"]: b for b in p["preparation"]}
    if set(prep) != {"mathematiques", "svt"}:
        return "chacun des deux contrôles du même jour a sa préparation"
    if any(b["seances"] == 0 for b in prep.values()):
        return "aucun des deux contrôles ne reste sans séance"
    svt = next(c for c in prep["svt"]["cours"] if not c["facultatif"])
    if svt["besoin_minutes"] <= 30:
        return "le cours où il a des lacunes demande plus qu'une séance"
    jours = [j for j in p["mois"]["jours"] if not j["passe"] and j["date"] < info["controle"]]
    if not any(len(j["seances"]) >= 2 for j in jours):
        return "au moins un soir propose plusieurs séances"
    return ""


def _semaine_de_controles_conforme(sid: str, info: dict) -> str:
    p = _preparation(sid)
    if {b["matiere"] for b in p["preparation"]} != set(info["dates"]):
        return "chaque contrôle de la semaine a sa préparation"
    seances = [s for j in p["mois"]["jours"] for s in j["seances"]]
    if not seances:
        return "la semaine a des séances"
    for j in p["mois"]["jours"]:
        for s in j["seances"]:
            if s["genre"] == "controle" and j["date"] >= info["dates"][s["matiere"]]:
                return f"une révision de {s['matiere']} tombe après son contrôle"
    return ""


def _statut(p: dict, deck: str, comp: str) -> str:
    c = (p["cours"].get(deck) or {})
    for x in c.get("lacunes", []):
        if x["id"] == comp:
            return x["statut"]
    if any(x["id"] == comp for x in c.get("a_apprendre", [])):
        return "non_evalue"
    return "acquis" if c else "cours jamais ouvert"


#: nom → (fabrique du passé, contrôle sur le profil : renvoie "" si tout va bien, sinon le défaut)
SCENARIOS = {
    "nouveau": (ps.nouveau, lambda p, i: "" if p["resume"]["nouveau"] and p["prochaine_etape"]["type"] == "debut"
                else "un nouvel élève doit voir « Commence ton premier cours »"),
    "cours_reussi": (ps.cours_reussi, lambda p, i: "" if p["resume"]["sues"] > 0 and p["resume"]["a_revoir"] == 0
                     else "cours réussi : des notions sues, aucune à revoir"),
    "cours_lacunes": (ps.cours_lacunes, lambda p, i: "" if p["resume"]["a_revoir"] >= 1 and next(
                          a["type"] for a in p["a_faire"] if a["type"] != "rappel") == "exercice"
                      else "des lacunes : après les rappels, la première chose à faire est de les reprendre"),
    "lacune_sur_un_qcm": (lambda sid: ps.lacune_sur_un_qcm(sid, DECK),
                          lambda p, i: "" if _statut(p, DECK, i["notion"]) == "non_acquis" else "faux deux fois = à revoir"),
    "revient_libre": (revient_libre, lambda p, i: "" if p["cours"].get(i["deck"]) else
                      "une séance libre sur un cours doit compter ce cours comme commencé"),
    "une_seule_question": (lambda sid: ps.lacune_sur_un_qcm(sid, DECK),
                           lambda p, i: "" if p["resume"]["note20"] is None else "pas de note sur 20 pour une seule question"),
    "cours_du_soir": (cours_du_soir, lambda p, i: "" if any(a["type"] == "seance" for a in p["a_faire"][:2])
                      and len({s.get("matiere") for s in _semaine("scenario_cours_du_soir") if s["genre"] != "repos"}) >= 3
                      else "un jour de séance, le cours du soir est en tête, et la semaine couvre toutes les matières"),
    "semaine_de_controle": (semaine_de_controle, lambda p, i: _controle_conforme("scenario_semaine_de_controle", i)),
    "deux_controles_le_meme_jour": (deux_controles_le_meme_jour,
                                    lambda p, i: _deux_le_meme_jour_conforme("scenario_deux_controles_le_meme_jour", i)),
    "semaine_de_controles": (semaine_de_controles,
                             lambda p, i: _semaine_de_controles_conforme("scenario_semaine_de_controles", i)),
    "exercices_rates": (ps.exercices_rates, lambda p, i: "" if p["resume"]["exercices_faits"] >= 1 else "l'exercice raté doit être compté"),
    "lacune_regagnee": (lacune_regagnee, lambda p, i: "" if _statut(p, DECK, i["notion"]) == "acquis"
                        else "deux réussites un autre jour regagnent la notion"),
    "lacune_meme_jour": (lacune_meme_jour, lambda p, i: "" if _statut(p, DECK, i["notion"]) in ("partiel", "non_acquis")
                         else "le même jour, la notion reste à reprendre"),
    "compris_sans_question": (compris_sans_question, lambda p, i: "" if _statut(p, DECK, i["notion"]) == "non_evalue"
                              else "un clic « compris » ne prouve pas la notion"),
    "pas_compris_apres_reussite": (pas_compris_apres_reussite, lambda p, i: "" if _statut(p, DECK, i["notion"]) == "partiel"
                                   else "« pas compris » après une réussite : à consolider"),
    "pas_compris_apres_echec": (pas_compris_apres_echec, lambda p, i: "" if _statut(p, DECK, i["notion"]) == "partiel"
                                else "« pas compris » après une erreur ne compte pas une 2e erreur"),
}


def jouer() -> dict[str, dict]:
    tmp = Path(tempfile.mkdtemp(prefix="scenarios_suivi_"))
    suivi_acquis.DOSSIER = tmp / "acquis"
    stats_cours.DOSSIER = tmp / "stats"
    resultats_exercices.DOSSIER = tmp / "resultats"
    out = {}
    for nom, (fabrique, controle) in SCENARIOS.items():
        sid = f"scenario_{nom}"
        try:
            info = fabrique(sid)
            p = profil_eleve.profil(sid)
            defaut = controle(p, info)
        except Exception as e:  # noqa: BLE001 — un scénario cassé est un défaut, pas un arrêt
            info, p, defaut = {"qui": "?"}, None, f"erreur : {type(e).__name__} : {e}"
        try:
            soir = planning_eleve.planning(sid, profil=p) if p else None
        except Exception as e:  # noqa: BLE001
            soir, defaut = None, defaut or f"planning : {type(e).__name__} : {e}"
        out[nom] = {"qui": info.get("qui", ""), "defaut": defaut, "profil": p, "planning": soir}
    return out


def _pour_l_ecran(p: dict | None) -> dict | None:
    """Le profil tel que les écrans le lisent (services/profilEleve.ts), sans ce qui ne sert qu'au tuteur."""
    if not p:
        return None
    notion = lambda c: {k: c[k] for k in ("id", "label", "statut")}                    # noqa: E731
    return {
        "resume": p["resume"], "prochaine_etape": p["prochaine_etape"], "etapes": p["etapes"],
        "a_faire": [{k: a[k] for k in ("type", "cours", "competence", "exercice") if k in a} for a in p["a_faire"]],
        "cours": {cle: {**{k: c[k] for k in ("titre", "vu_pourcent", "diapos", "minutes", "seances", "derniere", "competences")},
                        "lacunes": [notion(x) for x in c["lacunes"]], "a_apprendre": [notion(x) for x in c["a_apprendre"]]}
                  for cle, c in p["cours"].items()},
    }


def main() -> int:
    res = jouer()
    for nom, r in res.items():
        p = r["profil"]
        print(f"\n=== {nom} — {r['qui']}")
        if p:
            s, e = p["resume"], p["prochaine_etape"]
            print(f"  sues {s['sues']} · à consolider {s['a_consolider']} · à revoir {s['a_revoir']} · pas encore vues "
                  f"{s['pas_encore_vues']} · note {s['note20']} · exercices {s['exercices_reussis']}/{s['exercices_faits']} · "
                  f"{s['minutes']} min · rappels dus {s['rappels_dus']}")
            print(f"  PROCHAINE ÉTAPE [{e['type']}] {e['titre']} — {e['detail']} → « {e['bouton']} »")
            print("  à faire : " + " | ".join(f"{a['type']}:{a.get('label') or a.get('titre_cours') or a.get('nom_matiere')}"[:60]
                                              for a in p["a_faire"][:5]))
        print("  " + ("OK" if not r["defaut"] else "DÉFAUT : " + r["defaut"]))
    if len(sys.argv) > 1:
        Path(sys.argv[1]).write_text(json.dumps({n: {**r, "profil": _pour_l_ecran(r["profil"])} for n, r in res.items()},
                                                ensure_ascii=False, indent=1), encoding="utf-8")
    defauts = [n for n, r in res.items() if r["defaut"]]
    print(f"\n{len(res) - len(defauts)}/{len(res)} scénarios conformes" + (f" ; défauts : {', '.join(defauts)}" if defauts else ""))
    return 1 if defauts else 0


if __name__ == "__main__":
    sys.exit(main())
