"""Le plan de la matière, au tableau, quand l'élève change de matière (07/12/2026).

L'utilisateur : « quand il passe d'une matière à une autre, il doit savoir dans le cours s'il a commencé ou pas ; sinon
il doit lui poser la question, mettre le plan du cours, savoir quelle lacune lui donner ; tout le plan sur le tableau,
cliquable ; une fois cliqué, il commence par le sujet cliqué. »

  - `matiere_nommee(demande)` : la matière que l'élève nomme (« دوز ليا ال SVT », « نبداو الفيزياء ») ;
  - `plan(student_id, matiere)` : les cours de la matière dans l'ordre du programme, chacun avec ses compétences et
    leur état chez l'élève, où il en est, et la lacune par laquelle commencer (`conseil`) ;
  - `bloc_prompt(plan)` : ce que le tuteur dit ce tour-là (où il en est, la lacune proposée, la question).

La page reçoit l'événement `plan_matiere` et l'ouvre au tableau ; un clic envoie la compétence choisie
(`competence` du message `text_input`), et le tuteur commence par elle.
"""
from __future__ import annotations

import re
from typing import Any, Optional

#: « chimie » reste dans la famille pc, mais le plan s'ouvre sur sa partie
_MATIERES = [
    ("svt", "", re.compile(r"\bsvt\b|علوم الحياة|الحياة والأرض|\bbiolog", re.I)),
    ("maths", "", re.compile(r"\bmaths?\b|math[ée]matiques?|الرياضيات|رياضيات|الماط|ماط\b|الماث", re.I)),
    ("pc", "chimie", re.compile(r"\bchimie\b|الكيمياء|كيمياء|الشيمي|شيمي", re.I)),
    ("pc", "physique", re.compile(r"\bphysiques?\b|\bphysique[- ]chimie\b|\bpc\b|الفيزياء|فيزياء|الفيزيك|فيزيك", re.I)),
]

#: Les chapitres de chimie du programme PC (fichiers phys_ch9 à phys_ch13)
_CHIMIE = re.compile(r"_ch(9|1[0-3])_")

#: Ordre d'affichage des états, et ce que la page en montre
ETATS = ("non_acquis", "partiel", "non_evalue", "acquis")


#: La dernière ligne de la consigne ce tour-là (le modèle suit mieux ce qu'il lit en dernier)
RAPPEL_FINAL = ("RAPPEL FINAL : ce tour, AUCUNE explication de notion, AUCUN bloc <ui>, <board>, <montrer> ni "
                "<reponse_tableau> : le plan est déjà au tableau. Ton oral : où il en est, ce que tu proposes, la question "
                "(« نبداو بهادي، ولا تختار من le plan اللي ف التابلو؟ »). Rien d'autre.")


def matiere_nommee(demande: str) -> tuple[str, str]:
    """(famille, partie) de la matière nommée dans la demande : (« pc », « chimie »), (« svt », « ») ; sinon (« », « »)."""
    for famille, partie, motif in _MATIERES:
        if motif.search(demande or ""):
            return famille, partie
    return "", ""


def _chapitre(deck_id: str) -> tuple[int, str]:
    m = re.search(r"_ch(\d+)", deck_id or "")
    return (int(m.group(1)) if m else 99, deck_id)


def _partie(deck_id: str) -> str:
    return "chimie" if _CHIMIE.search(f"{deck_id}_") else "physique"


def plan(student_id: str, famille: str, partie: str = "", tableau: Optional[dict] = None) -> dict[str, Any]:
    """Les cours de la matière, l'état de l'élève sur chacun, et la lacune par laquelle commencer.

    `tableau` : `stats_cours.tableau(student_id)` déjà lu (tests, ou appelant qui l'a) ; sinon il est lu ici.
    """
    from app.services import fiche_libre
    if tableau is None:
        try:
            from app.services import stats_cours
            tableau = stats_cours.tableau(str(student_id))
        except Exception:  # noqa: BLE001 — sans suivi, le plan reste juste, tout « jamais vu »
            tableau = {}
    cours: dict[str, dict] = {}
    for c in fiche_libre.competences():
        if c["matiere"] != famille:
            continue
        d = cours.setdefault(c["deck_id"], {"deck_id": c["deck_id"], "titre": c["deck_titre"], "competences": []})
        d["competences"].append({"id": c["id"], "label": c["label"]})
    for deck_id, d in cours.items():
        t = tableau.get(deck_id) or {}
        etats = {x["id"]: x.get("statut", "non_evalue") for x in ((t.get("competences") or {}).get("liste") or [])}
        for comp in d["competences"]:
            comp["statut"] = etats.get(comp["id"], "non_evalue")
        st = t.get("stats") or {}
        d["vu_pourcent"] = int(t.get("vu_pourcent") or 0)
        d["derniere"] = str(st.get("derniere") or "")
        d["commence"] = bool(d["vu_pourcent"] or any(x["statut"] != "non_evalue" for x in d["competences"]))
        d["chapitre"] = _chapitre(deck_id)[0]
        d["partie"] = _partie(deck_id) if famille == "pc" else ""
    ordre = sorted(cours.values(), key=lambda d: (0 if not partie or d["partie"] == partie else 1, _chapitre(d["deck_id"])))
    commences = [d for d in ordre if d["commence"]]
    ou = max(commences, key=lambda d: d["derniere"]) if commences else None
    return {"matiere": famille, "partie": partie, "nom": _nom(famille, partie), "cours": ordre,
            "ou": {"deck_id": ou["deck_id"], "titre": ou["titre"], "vu_pourcent": ou["vu_pourcent"]} if ou else None,
            "conseil": _conseil(ordre, ou)}


def _nom(famille: str, partie: str) -> str:
    return {"svt": "la SVT", "maths": "les maths"}.get(famille) or ("la chimie" if partie == "chimie" else "la physique")


def _conseil(ordre: list[dict], ou: Optional[dict]) -> Optional[dict]:
    """La lacune d'abord (faux deux fois, puis juste au 2e essai), le cours récent en tête ; sinon la suite du cours
    commencé ; sinon le début du premier cours."""
    def item(d, c, raison):
        return {"deck_id": d["deck_id"], "titre_cours": d["titre"], "competence": c["id"], "label": c["label"],
                "statut": c["statut"], "raison": raison}
    recents = sorted(ordre, key=lambda d: d["derniere"], reverse=True)
    for statut, raison in (("non_acquis", "lacune"), ("partiel", "à consolider")):
        for d in recents:
            for c in d["competences"]:
                if c["statut"] == statut:
                    return item(d, c, raison)
    if ou:
        for c in ou["competences"]:
            if c["statut"] == "non_evalue":
                return item(ou, c, "suite du cours commencé")
    for d in ordre:
        if not d["commence"] and d["competences"]:
            return item(d, d["competences"][0], "début du cours")
    return None


def pour_la_page(p: dict) -> dict:
    """L'événement `plan_matiere` : seulement ce que la page affiche."""
    return {"type": "plan_matiere", "nom": p["nom"], "matiere": p["matiere"], "ou": p["ou"], "conseil": p["conseil"],
            "cours": [{k: d[k] for k in ("deck_id", "titre", "vu_pourcent", "commence", "partie", "competences")}
                      for d in p["cours"]]}


def bloc_prompt(p: dict) -> str:
    """Le tour où l'élève change de matière : pas d'explication, on situe et on propose."""
    lignes = [f"── CHANGEMENT DE MATIÈRE : l'élève passe à {p['nom']}. Le plan de {p['nom']} s'ouvre au tableau, "
              "cliquable : ce tour, PAS d'explication, PAS de tableau <ui>, PAS de <montrer>, PAS de <reponse_tableau>. ──"]
    ou, conseil = p.get("ou"), p.get("conseil")
    lacunes = [f"{c['label']} ({d['titre']})" for d in p["cours"] for c in d["competences"] if c["statut"] == "non_acquis"]
    partiels = [f"{c['label']} ({d['titre']})" for d in p["cours"] for c in d["competences"] if c["statut"] == "partiel"]
    if ou:
        try:
            from num2words import num2words
            pourcent = num2words(int(ou["vu_pourcent"]), lang="fr")
        except Exception:  # noqa: BLE001
            pourcent = str(ou["vu_pourcent"])
        # le nombre déjà en mots français : écrit en chiffres, le modèle le disait en darija (« ثلاثين pour cent »)
        lignes.append(f"Où il en est : le cours « {ou['titre']} », vu à « {pourcent} pour cent » (dis-le tel quel, en "
                      "français).")
    else:
        lignes.append(f"Il n'a encore commencé AUCUN cours de {p['nom']} ici : tu ne sais pas où il en est en classe.")
    if lacunes:
        lignes.append("Ses lacunes (fausses deux fois) : " + " ; ".join(lacunes[:4]) + ".")
    if partiels:
        lignes.append("À consolider (juste au deuxième essai) : " + " ; ".join(partiels[:4]) + ".")
    if conseil:
        lignes.append(f"Par où commencer, d'après son suivi : « {conseil['label']} » du cours « {conseil['titre_cours']} »"
                      f" ({conseil['raison']}).")
    if ou or lacunes or partiels:
        lignes.append("Ton oral, 3 phrases : (1) où il en est, en darija (« ف " + p["nom"] + " وصلتي لـ … ») ; (2) ce que "
                      "tu proposes de reprendre et pourquoi, en une phrase ; (3) la question : « نبداو بهادي، ولا "
                      "تختار من le plan اللي ف التابلو؟ ».")
    else:
        lignes.append("Ton oral, 2 phrases : (1) demande-lui où il en est en classe dans " + p["nom"] + " (« فين "
                      "وصلتو ف القسم؟ ») ; (2) dis-lui qu'il peut choisir son cours dans le plan au tableau, ou "
                      "commencer par le premier.")
    return "\n".join(lignes)
