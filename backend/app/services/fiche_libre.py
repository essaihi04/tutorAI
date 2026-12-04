"""La préparation de chaque tour du mode libre (04/12/2026).

Demande de l'utilisateur : avant d'expliquer, le tuteur doit comprendre la demande de l'élève et ses lacunes,
vérifier l'essentiel du cours, savoir avec quelle méthode CET élève comprend le mieux, et aller droit au but :
ce qui répond à la question et atteint l'objectif de la compétence, sans sortir du cadre de référence. Et court :
l'élève vit entre reels et défilement, son attention est déjà chargée.

Avant ce module, le mode libre ne retrouvait ni le chapitre ni le cadre (la « matière » de la séance vaut
« Mes matières ») : le tuteur répondait de mémoire, sans le cours.

Sources, toutes locales et lues une fois :
  - les cours (`data/courses/*.json` et `en_attente/`) : compétences, diapositives, traces écrites, rappels ;
  - le cadre de référence (`data/curriculum/cadre_reference_2bac_pc.json`) : capacités officielles par chapitre ;
  - le suivi des acquis de l'élève (`suivi_acquis`) : statut de la compétence, méthodes qui marchent.
"""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Iterable, Optional

from app.services import banque

RACINE = Path(__file__).resolve().parents[2] / "data"
COURS = RACINE / "courses"
CADRE = RACINE / "curriculum" / "cadre_reference_2bac_pc.json"

#: La méthode vue par l'élève ce tour, dans le vocabulaire du suivi des acquis (par défaut, d'après le type).
VISUEL_DU_TYPE = {"animation": "animation", "scene": "scene", "modele3d": "simulation",
                  "croquis": "schema", "schema": "schema", "image": "image", "simulation": "simulation",
                  "video": "animation"}
#: Et dans l'autre sens : la méthode du suivi → la méthode d'un visuel de la banque.
METHODE_BANQUE = {"schema": "croquis", "scientific": "croquis", "animation": "animation", "simulation": "simulation",
                  "eleve_manipule": "simulation", "scene": "scene", "image": "image"}

_NOMS_MATIERES = {"maths": "en maths", "pc": "en physique-chimie", "svt": "en SVT"}


def visuel_de(item: dict) -> str:
    """La méthode d'un visuel de la banque, telle que le suivi la compte."""
    return banque.SUIVI_DE_LA_METHODE.get(item.get("methode") or "") or VISUEL_DU_TYPE.get(item.get("type"), "schema")


def _texte(v) -> str:
    if isinstance(v, dict):
        return str(v.get("mixed") or v.get("fr") or next(iter(v.values()), "") or "")
    return str(v or "")


@lru_cache(maxsize=1)
def capacites_du_cadre() -> dict:
    """identifiant de capacité → (texte officiel, titre du chapitre)."""
    try:
        d = json.loads(CADRE.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}
    out = {}
    for ch in (d.get("chapitres") or {}).values():
        if not isinstance(ch, dict):
            continue
        for c in ch.get("capacites") or []:
            if isinstance(c, dict) and c.get("id"):
                out[c["id"]] = (str(c.get("texte") or ""), str(ch.get("titre") or ""))
    return out


def _decks() -> list[dict]:
    """Un cours par identifiant : celui qui déclare ses compétences, la version à jour (`en_attente`) d'abord."""
    vus: dict[str, dict] = {}
    for p in sorted(COURS.glob("en_attente/*.json")) + sorted(COURS.glob("*.json")):
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if not isinstance(d, dict) or not d.get("activities"):
            continue
        cle = d.get("stable_id") or d.get("id")
        if not cle:
            continue
        ancien = vus.get(cle)
        if ancien is None or (not ancien.get("competences") and d.get("competences")):
            vus[cle] = d
    # un cours sans compétences déclarées qui a son remplaçant n'apporte que du bruit
    return [d for d in vus.values() if d.get("competences")]


@lru_cache(maxsize=1)
def competences() -> tuple:
    """Toutes les compétences des cours, avec ce qu'il faut pour préparer un tour."""
    out = []
    for deck in _decks():
        deck_id = deck.get("stable_id") or deck.get("id")
        diapos = {s["id"]: s for a in deck.get("activities", []) for s in a.get("slides", []) if s.get("id")}
        for c in deck.get("competences") or []:
            slides = [diapos[i] for i in c.get("slide_ids") or [] if i in diapos] or \
                     [s for s in diapos.values() if c["id"] in (s.get("competence_ids") or [])]
            traces, vus = [], set()
            for s in slides:
                sc = s.get("screen_content") or {}
                t = _texte(sc.get("student_trace")).strip()
                if t and t not in vus:
                    vus.add(t)
                    traces.append(t)
            rappels = [r for r in c.get("rappels") or [] if isinstance(r, dict)]
            definitions = [str(r["attendu"]) for r in rappels if r.get("attendu")]
            cadre = [capacites_du_cadre()[i] for i in c.get("cadre_ids") or [] if i in capacites_du_cadre()]
            corps = " ".join([c.get("label", ""), c.get("dit", ""), deck.get("title", "")]
                             + [str(s.get("title", "")) for s in slides] + traces + definitions
                             + [t for t, _ in cadre])
            out.append({
                "deck_id": deck_id, "deck_titre": deck.get("title", ""), "id": c["id"],
                "label": c.get("label", c["id"]), "dit": c.get("dit", ""),
                "matiere": banque.matiere_de(f"{deck_id} {deck.get('title', '')}"),
                "essentiel": traces, "definitions": [str(r["attendu"]) for r in rappels if r.get("attendu")],
                "questions": [str(r["prompt"]) for r in rappels if r.get("prompt")],
                "cadre": [t for t, _ in cadre], "chapitre_cadre": next((ch for _, ch in cadre), ""),
                "_mots": banque.mots(corps), "_mots_label": banque.mots(f"{c.get('label', '')} {c.get('dit', '')}"),
            })
    return tuple(out)


def trouver(demande: str, contexte: str = "", matiere: str = "", seuil: float = 4.0) -> Optional[dict]:
    """La compétence dont parle l'élève, ou None quand rien n'est assez proche (on ne devine pas)."""
    m_demande = banque.mots(demande)
    m_contexte = banque.mots(contexte) - m_demande
    if not m_demande and not m_contexte:
        return None
    meilleur, note_max = None, 0.0
    for c in competences():
        note = 2.0 * len(m_demande & c["_mots"]) + 2.0 * len(m_demande & c["_mots_label"]) \
            + 0.5 * len(m_contexte & c["_mots"])
        if matiere and c["matiere"] and c["matiere"] != matiere:
            note *= 0.3
        if note > note_max:
            meilleur, note_max = c, note
    return meilleur if note_max >= seuil else None


def etat_de_l_eleve(evenements: Iterable[dict], comp: dict) -> dict:
    """Ce que le suivi sait de l'élève sur CETTE compétence, et la méthode qui marche avec lui dans CETTE matière.

    (04/12/2026) La méthode est calculée par matière (on ne comprend pas les maths comme la SVT) et les essais
    récents pèsent plus que les anciens (`suivi_acquis.methodes_par_matiere`) : elle change avec l'élève. Si la
    méthode à essayer d'abord a déjà échoué sur cette compétence, on en propose une autre (`autre`).
    """
    from app.services import suivi_acquis
    evs = list(evenements)
    statut, reprendre = "non_evalue", []
    es = [e for e in evs if e.get("deck_id") == comp["deck_id"]]
    deck = suivi_acquis.charger_deck(comp["deck_id"]) if es else None
    if deck:
        b = suivi_acquis.bilan(es, deck)
        c = next((x for x in b["competences"] if x["id"] == comp["id"]), None)
        if c:
            statut = c["statut"]
            reprendre = c.get("a_reprendre_avec", [])
    matiere = comp.get("matiere") or suivi_acquis.matiere_du_cours(comp["deck_id"])
    m = suivi_acquis.methodes_par_matiere(evs, matiere)
    echoue = suivi_acquis.methodes_ratees_sur(evs, comp["deck_id"], comp["id"])
    marchent = [x for x in m["ordre"] if m["taux"][x] >= suivi_acquis.SEUIL_ACQUIS and x != "aucun"]
    d_abord = m["d_abord"]
    autre = ""
    if echoue and (not d_abord or d_abord in echoue):
        # une autre approche : la mieux réussie chez lui dans cette matière (même sur peu d'essais), sinon une
        # méthode visuelle qu'il n'a pas encore ratée ici
        deja_vues = sorted(m["taux"], key=lambda x: (-m["taux"][x], -m["poids"].get(x, 0)))
        autre = next((x for x in deja_vues if x not in echoue and x != "aucun" and x in METHODE_BANQUE
                      and m["taux"][x] >= suivi_acquis.SEUIL_PARTIEL), "")
        autre = autre or next((x for x in ("simulation", "animation", "schema", "scene") if x not in echoue), "")
    reprendre = [x for x in reprendre if x not in echoue]
    return {"statut": statut, "echoue": echoue, "reprendre": reprendre, "marchent": marchent[:3],
            "matiere": matiere, "d_abord": d_abord, "autre": autre, "taux": m["taux"]}


def methodes_pour_la_banque(etat: Optional[dict]) -> tuple[str, list[str]]:
    """(méthode de visuel à proposer d'abord, méthodes à reculer) pour `banque.candidats`."""
    e = etat or {}
    choix = e.get("autre") or e.get("d_abord") or ""
    evitees = sorted({METHODE_BANQUE[x] for x in e.get("echoue") or [] if x in METHODE_BANQUE})
    return METHODE_BANQUE.get(choix, ""), evitees


def _les_plus_proches(demande: str, textes: list[str], n: int, exiger: bool = False) -> list[str]:
    """Les n textes du cours qui parlent le plus de ce que l'élève a demandé (l'ordre du cours à égalité).
    `exiger` : rien plutôt qu'un texte sans aucun mot commun (une définition hors sujet égare le tuteur)."""
    m = banque.mots(demande)
    notes = sorted(((len(m & banque.mots(t)), i, t) for i, t in enumerate(textes)), key=lambda x: (-x[0], x[1]))
    return [t for k, _, t in notes[:n] if k > 0 or not exiger]


#: Les tournures de darija les plus fréquentes de nos cours (1776 diapositives, relevé du 04/12/2026) : la voix a
#: été entraînée sur elles, elle les dit bien. Le tuteur parle avec elles, pas avec des mots rares.
TOURNURES = ("شوف هاد", "دابا", "يعني", "إذن", "بحال", "حيت", "ولكن", "ملي", "يلا", "باش", "شنو", "علاش",
             "كيفاش", "مزيان", "ماشي", "غير", "بزاف", "من بعد", "تبع معايا", "ركز معايا", "بطريقة أخرى",
             "خطوة بخطوة", "رد البال", "هادي هي")
# (04/12/2026, l'utilisateur) : une phrase simple est TOUT en darija ; le français n'entre que pour les mots
# techniques, et pour la réponse que l'élève devra écrire (le bac la demande en français). Pas de formule traduite
# du français comme « غادي نشرح ليك » : un Marocain commence par « شوف… ».
MOTS = ("LES MOTS — darija marocaine simple, comme on parle vraiment, celle de nos cours (la voix la connaît) : "
        + "، ".join(TOURNURES) + ". Une phrase ordinaire est TOUTE en darija : jamais « donc », « ensuite », "
        "« exemple », « simple », « normalement », « attention » au milieu (dis إذن، من بعد، مثلا، ساهلة، رد البال). "
        "Pas de formule traduite du français (« غادي نشرح ليك ») : commence directement par « شوف… ». En français "
        "SEULEMENT : les mots techniques (notions, formules, unités), les nombres (« soixante-trois pour cent », "
        "jamais en anglais ni en darija), et la réponse que l'élève doit écrire au bac (définition, phrase de "
        "réponse), dite d'un bloc en français. Phrases de 12 mots au plus. Jamais d'arabe classique, de mot rare "
        "ni d'Arabizi.")

#: La toute dernière ligne de la consigne (le modèle suit mieux ce qu'il lit en dernier).
RAPPEL_FINAL = ("RAPPEL FINAL : 3 phrases à l'oral (figure, idée, question), pas une de plus. Phrases ordinaires "
                "tout en darija ; français seulement pour les mots techniques, les nombres et la réponse à écrire.")

_STATUTS = {"acquis": "ACQUISE (ne réexplique pas : vérifie d'une question et passe)",
            "partiel": "PARTIELLE (il a buté dessus)", "non_acquis": "NON ACQUISE (déjà ratée)",
            "non_evalue": "jamais vérifiée"}


def bloc_prompt(demande: str, comp: Optional[dict], etat: Optional[dict] = None, perimetre: str = "") -> str:
    """Ce que le tuteur lit juste avant de répondre : court, dans l'ordre où il doit penser."""
    from app.services.suivi_acquis import NOMS_METHODES
    nom = lambda m: NOMS_METHODES.get(m, m)  # noqa: E731
    lignes = ["── PRÉPARATION DE CE TOUR (lis-la avant de parler) ──",
              f"1. Ce que l'élève demande : « {demande.strip()[:240]} ». Réponds à CELA, rien d'autre."]
    if comp is None:
        lignes.append("2. Aucune compétence du programme ne correspond clairement : si c'est une notion du 2e bac "
                      "PC, réponds court ; sinon dis-le en une phrase et ramène-le au programme.")
    else:
        lignes.append(f"2. Compétence visée : {comp['label']} (cours « {comp['deck_titre']} »). Ton tour doit "
                      f"rapprocher l'élève de CET objectif.")
        if comp["cadre"]:
            lignes.append("3. Cadre de référence (seul ce qui y est compte au bac, n'en sors pas) : "
                          + " ".join(comp["cadre"])[:500])
        essentiel = _les_plus_proches(demande, comp["definitions"], 1, exiger=True) + _les_plus_proches(demande, comp["essentiel"], 3)
        if essentiel:
            lignes.append("4. L'essentiel du cours, à dire avec ces mots-là (rien de plus) : "
                          + " | ".join(e[:220] for e in essentiel))
        e = etat or {}
        ligne = f"5. L'élève sur cette compétence : {_STATUTS.get(e.get('statut', 'non_evalue'), 'jamais vérifiée')}."
        en = _NOMS_MATIERES.get(e.get("matiere", ""), "dans cette matière")
        if e.get("d_abord") and e.get("autre"):
            ligne += (f" Avec lui {en}, c'est d'habitude {nom(e['d_abord'])} qui marche, MAIS elle a déjà échoué sur "
                      f"cette compétence : prends une autre approche, {nom(e['autre'])}.")
        elif e.get("d_abord"):
            ligne += f" Méthode à essayer d'abord (ce qui marche le mieux avec lui {en}, ces derniers temps) : {nom(e['d_abord'])}."
            if e.get("echoue"):
                ligne += f" Déjà ratée ici avec {', '.join(nom(m) for m in e['echoue'][:2])}."
            ligne += " Si elle ne passe pas, change d'approche au tour suivant."
        elif e.get("autre"):
            ligne += (f" Déjà ratée avec {', '.join(nom(m) for m in e['echoue'][:2])} : prends une autre approche, "
                      f"{nom(e['autre'])}.")
        else:
            if e.get("echoue"):
                ligne += f" Déjà ratée avec {', '.join(nom(m) for m in e['echoue'][:2])} : change de méthode."
            if e.get("reprendre"):
                ligne += f" Reprends-la avec {' ou '.join(nom(m) for m in e['reprendre'][:2])}."
            if e.get("marchent"):
                ligne += f" Ce qui marche avec lui : {', '.join(nom(m) for m in e['marchent'])}."
            else:
                ligne += (f" On ne sait pas encore ce qui marche avec lui {en} : essaie une figure (banque) et "
                          "observe sa réponse.")
        lignes.append(ligne)
        question = _les_plus_proches(demande, comp["questions"], 1, exiger=True)
        if question:
            lignes.append(f"6. Question de vérification, sur le modèle de : « {question[0][:200]} »")
    lignes.append("FORME — l'élève a l'attention saturée (reels, défilement). Ton oral fait 3 PHRASES, pas une de plus : (1) « شوف… » + ce que la figure montre ; (2) l'idée, en une phrase ; (3) la question. S'il répondait à ta question, la phrase (1) juge d'abord sa réponse. Pas d'introduction, pas d'exemple chiffré, pas de deuxième idée, pas de récapitulatif : le reste attendra sa réponse.")
    lignes.append(MOTS)
    texte = "\n".join(lignes)
    if perimetre:
        texte += "\n" + perimetre.strip()[:900]
    return texte


def evenement_libre(comp: dict, visuel: str, enonce: str, reponse: str, correct: bool, tentative: int,
                    numero: str) -> dict:
    """Une réponse jugée en mode libre, au format du suivi des acquis : elle nourrit « ce qui marche avec lui »."""
    return {"deck_id": comp["deck_id"], "slide_id": f"libre-{numero}", "slide_title": f"Mode libre — {comp['label'][:60]}",
            "cle": "q", "type": "libre", "competence_ids": [comp["id"]], "methodes": {"visuel": visuel or "aucun"},
            "enonce": enonce[:300], "reponse": reponse[:300], "correct": bool(correct), "tentative": int(tentative)}
