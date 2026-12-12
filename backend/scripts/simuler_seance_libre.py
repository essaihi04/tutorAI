"""Simulateur de séances libres (08/12/2026, l'utilisateur : « créer vous-même une séance libre, simuler le rôle de
l'élève, poser des questions, vérifier tous les scénarios possibles et corriger les problèmes »).

Lance la vraie séance (SessionHandler) avec le VRAI modèle, joue l'élève tour après tour, et relève pour chaque tour :
la diapositive choisie, ce qui s'ouvre à l'écran, la carte de QCM, la réponse du tuteur, et les défauts (question
orale, deuxième figure, tableau écrit en trop, lettres latines pour du darija, mots que nos profs ne disent pas).

    SUPABASE_URL=http://127.0.0.1:9 python scripts/simuler_seance_libre.py [sortie.json] [scénario …]

Rien n'est écrit dans les données des élèves : le suivi, les journaux et les questions vont dans un dossier temporaire.
La voix n'est pas produite.
"""
from __future__ import annotations

import asyncio
import json
import re
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.services import enchainement_cours as ec  # noqa: E402
from app.services import libre_journal, llm_service as lm, questions_repondues, securite_eleve, suivi_acquis  # noqa: E402
from app.websockets import session_handler as sh  # noqa: E402

AR = re.compile(r"[ء-ي]")
TOK = re.compile(r"[A-Za-zÀ-ÿŒœ]+(?:['’][A-Za-zÀ-ÿŒœ]+)*|[ء-ي]+")
#: mots et tournures que nos profs ne disent pas (mesure du 08/12/2026)
INTERDITS = ("الفكرة هي", "خطوة بخطوة", "بكلماتك", "بكلامك", "بجملة", "بوضوح", "ببطء", "بالراحة", "ولهذا", "يمكنك",
             "نقترح", "وأنا معاك", "تقدر تسولني", "الدياب")
ARABIZI = re.compile(r"\b(?:ghadi|dyal|hadi|hada|bach|kay\w+|kat\w+|mzyan|wa7d|3la|f[ie]n|chno|chouf|daba|m3a|ila)\b", re.I)

#: Les scénarios : ce que dit l'élève. « @suite » accepte la suite ; « @qcm_juste » / « @qcm_faux » répondent au QCM
#: posé (sinon « واخا ») ; « @exercice » accepte l'exercice proposé (sinon « واخا »).
SCENARIOS = {
    # ── maths ──
    "maths_continuite": ["شنو هي la continuité ديال une fonction ف نقطة", "@suite", "@qcm_juste", "ما فهمتش", "@suite",
                         "عطيني exercice على la continuité"],
    "maths_derivation": ["كيفاش نحسب la dérivée ديال une fonction", "@suite", "@qcm_faux", "شنو هي la tangente", "@suite",
                         "بغيت exercice ديال le bac على la dérivation"],
    "maths_suites": ["شرح ليا les suites géométriques", "@suite", "@qcm_faux", "@suite", "شنو هي la raison", "@suite"],
    "maths_limites": ["شرح ليا la limite ف plus l'infini", "@suite", "@qcm_juste", "oui c'est zéro", "@suite", "@suite"],
    "maths_hors_programme": ["شرح ليا les matrices و les déterminants", "واخا", "شرح ليا les nombres complexes", "@suite"],
    # ── physique ──
    "physique_ondes": ["شنو هي une onde mécanique progressive", "@suite", "@qcm_juste",
                       "شنو الفرق بين onde transversale و longitudinale", "@suite", "عطيني exercice على les ondes"],
    "physique_radioactivite": ["شرح ليا la décroissance radioactive", "@suite", "ما فهمتش la demi-vie", "@suite",
                               "@qcm_faux", "بغيت exercice ديال le bac على la radioactivité"],
    "physique_rc_tau": ["c'est quoi la constante de temps tau", "ما فهمتش", "@suite", "@qcm_juste", "@suite", "@suite"],
    "physique_hors_programme": ["شرح ليا la relativité restreinte", "واخا", "شرح ليا le dipôle RL", "@suite"],
    # ── chimie ──
    "chimie_cinetique": ["شنو هي la vitesse volumique ديال une réaction", "@suite", "@qcm_juste",
                         "شنو هو le temps de demi-réaction", "@suite", "عطيني exercice على la cinétique"],
    "chimie_acide_base": ["شنو هو l'acide و la base", "@suite", "علاش l'eau كتكون acide و base", "@suite", "@qcm_faux",
                          "@suite"],
    "chimie_equilibre": ["شنو هو le quotient de réaction Q r", "@suite", "ما فهمتش", "@suite", "@qcm_faux",
                         "بغيت exercice ديال le bac على l'état d'équilibre"],
    # ── SVT ──
    "svt_mitose_suite": ["شرح ليا la mitose", "@suite", "@qcm_faux", "@suite", "@qcm_juste", "@suite", "@suite", "@suite"],
    "svt_glycolyse": ["شنو هي la glycolyse", "@suite", "@qcm_juste", "فين كتوقع la respiration cellulaire", "@suite",
                      "عطيني exercice على la respiration"],
    "svt_muscle_reponses": ["le tétanos parfait شنو هو", "il devient stable", "@suite", "@qcm_faux", "nn", "@suite"],
    "svt_genetique": ["شنو هو l'ARN messager", "@suite", "@qcm_faux", "شنو هي la transcription", "@suite",
                      "بغيت exercice ديال le bac على la synthèse des protéines"],
    "svt_hors_programme": ["شرح ليا les purines و les pyrimidines", "واخا", "شنو هي la réplication ديال l'ADN", "@suite"],
    # ── toutes matières ──
    "changement_de_sujet": ["شنو هي la glycolyse", "@suite", "شرح ليا le dipôle RC", "@suite", "رجع ل la glycolyse", "@suite"],
    "fin_de_notion_exercice": ["شنو هي l'information génétique", "@fin_de_notion svt_ch3_notion_information_genetique",
                               "@suite", "@exercice", "ساليت", "@suite"],
    # (09/12/2026, prod) il change de cours avec ses mots à lui, pas seulement « شرح ليا … »
    "changer_avec_ses_mots": ["شنو هو l'ARN messager", "je veux passer au physique les ondes lumineuses", "@suite",
                              "non ndozo la chimie les acides et les bases", "est ce que je peux pas passer a une autre matiere",
                              "les maths", "les suites numériques", "@suite"],
    # (09/12/2026, prod) un exercice demandé sans nommer la notion porte sur le cours OUVERT
    "exercice_sans_notion_physique": ["شرح لينا les ondes lumineuses", "@suite", "donne-moi un exercice de type bac",
                                      "J'ai fermé l'exercice sans le faire.", "عطيني تمرين"],
    "exercice_sans_notion_svt": ["شنو هي la glycolyse", "@suite", "عطيني exercice", "ساليت", "بغيت exercice ديال le bac"],
    "exercice_sans_notion_maths": ["شرح ليا les suites géométriques", "@suite", "exercice de bac", "واخا",
                                   "un exercice sur la mitose"],
    "exercice_sans_notion_chimie": ["شنو هي la vitesse volumique ديال une réaction", "donner moi exercice de bac",
                                    "ok", "عطيني تمرين آخر"],
    "eleve_vague": ["سلام", "بغيت نراجع", "SVT", "واخا", "ما عرفتش", "@suite"],
}


#: (09/12/2026) Les parcours par PROFIL d'élève : (profil, ce que dit l'élève). « @cours » : il demande le cours
#: de son profil ; « @accueil » : il accepte ce que l'accueil propose.
PARCOURS = {
    "profil_nouveau": ("nouveau", ["سلام", "شرح ليا les ondes lumineuses", "@suite", "@qcm_juste", "@suite",
                                   "donne-moi un exercice"]),
    "profil_cours_reussi": ("cours_reussi", ["شرح ليا la diffraction ديال la lumière", "@suite", "@qcm_juste",
                                             "donne-moi un exercice", "ساليت", "بغيت exercice ديال le bac"]),
    "profil_cours_lacunes": ("cours_lacunes", ["واخا", "@suite", "@qcm_juste", "@suite", "@qcm_faux", "ما فهمتش"]),
    "profil_revient_libre": ("revient_libre", ["واخا نكملو", "@suite", "@qcm_juste", "@suite", "@qcm_faux"]),
    "profil_exercices_rates": ("exercices_rates", ["@cours", "عطيني exercice", "ساليت", "بغيت exercice ديال le bac"]),
}


def _etat(sid: str, decks: set) -> dict:
    """Ce que les AUTRES modes voient de l'élève : par cours, la part vue et les compétences ; les exercices."""
    from app.services import banque_exercices, profil_eleve
    p = profil_eleve.profil(sid)
    # (11/12/2026) un rappel espacé ou une reprise de séance n'ont pas de « cours » : `a['cours']` faisait planter le
    # scénario profil_cours_lacunes (KeyError)
    return {"cours": {k: {"vu_pourcent": v["vu_pourcent"], **v["competences"],
                          "lacunes": [c["id"] for c in v["lacunes"]],
                          "prochaine_diapo": (v.get("prochaine_diapo") or {}).get("id") if isinstance(v.get("prochaine_diapo"), dict) else v.get("prochaine_diapo")}
                      for k, v in p["cours"].items() if not decks or k in decks},
            "exercices": {k: v["statut"] for k, v in banque_exercices.statuts(sid).items()},
            "a_faire": [f"{a['type']} {a.get('cours') or a.get('matiere') or ''} {a.get('competence') or ''}".strip() for a in p["a_faire"][:6]]}


class WS:
    def __init__(self):
        self.out = []

    async def send_json(self, m):
        self.out.append(m)

    async def send_bytes(self, b):
        pass

    async def send_text(self, t):
        pass


class Ecoute:
    """Garde la consigne et la réponse de chaque appel au modèle, en appelant le vrai."""

    def __init__(self):
        self.vrai_flux, self.vrai = lm.llm_service.chat_stream, lm.llm_service.chat
        self.appels = []

    async def chat(self, messages=None, system_prompt="", *a, **k):
        r = await self.vrai(messages, system_prompt, *a, **k)
        self.appels.append({"consigne": len(system_prompt or ""), "reponse": r})
        return r

    async def chat_stream(self, messages, system_prompt, *a, **k):
        morceaux = []
        async for m in self.vrai_flux(messages, system_prompt, *a, **k):
            morceaux.append(m)
            yield m
        self.appels.append({"consigne": len(system_prompt or ""), "reponse": "".join(morceaux)})


def _dit(reponse: str) -> str:
    t = re.sub(r"<(ui|suggestions|reponse_tableau|montrer|eval|board|exercice|exam_exercise|suite)>[\s\S]*?(?:</\1>|$)",
               " ", reponse or "")
    return re.sub(r"\$[^$]*\$", " F ", re.sub(r"<[^>]+>", " ", t)).strip()


def defauts(reponse: str, tour: str | None, ouvert: list, carte: bool, qcm_attendu: bool) -> list[str]:
    d = []
    dit = _dit(reponse)
    toks = TOK.findall(dit)
    ar = sum(1 for x in toks if AR.search(x))
    if toks and ar / len(toks) < 0.55:
        d.append(f"darija {round(100 * ar / len(toks))} % (profs : 76 %)")
    if ARABIZI.search(dit) and ar / max(len(toks), 1) < 0.3:
        d.append("darija en lettres latines")
    for m in INTERDITS:
        if m in dit:
            d.append(f"dit « {m.strip()} »")
    if re.search(r"<(ui|board|suggestions)>", reponse or "") and tour is None:
        d.append("tableau ou boutons écrits")
    phrases = [p.strip() for p in re.split(r"(?<=[.!?؟])\s+|\n+", dit) if p.strip()]
    questions = [p for p in phrases if p.endswith(("?", "؟"))]
    if tour in ("explique", "retour_qcm", "retour_exercice", "ouvre_exercice"):
        permises = 1 if tour != "ouvre_exercice" else 0
        if len(questions) > permises:
            d.append(f"{len(questions) - permises} question(s) orale(s) en trop : « {questions[0][:70]} »")
        if questions and tour == "explique" and not qcm_attendu and not re.search(
                r"نكملو|نزيدو|نمشيو|نكمل|ندوزو|نشوفو|نبداو|واضح|continu|suite", questions[-1]):
            d.append(f"finit par une vraie question : « {questions[-1][:70]} »")
    if tour and len(ouvert) > 1:
        d.append(f"{len(ouvert)} choses ouvertes à l'écran")
    if tour == "explique" and carte != qcm_attendu:
        d.append("carte de QCM " + ("manquante" if qcm_attendu else "ouverte sans QCM dans la diapositive"))
    longues = [p for p in phrases if len(TOK.findall(p)) > 22]
    if longues:
        d.append(f"{len(longues)} phrase(s) de plus de 22 mots")
    if len(phrases) > 9:
        d.append(f"{len(phrases)} phrases (trop long)")
    return d


def _cadre(h, affiche: str, demande: str, ouvert: list, out: list) -> list[str]:
    """Le cadre de référence, la réponse à la question posée, et la compatibilité de ce qui s'ouvre (exercice, examen)."""
    d = []
    from app.services import banque, banque_exercices, perimetre, prerequis
    comp = getattr(h, "_competence_du_tour", None)
    if comp:
        try:
            nom = {"maths": "Mathématiques", "svt": "SVT"}.get(
                comp["matiere"], "Chimie" if str(comp["deck_id"]).startswith("chem") or
                (str(comp["deck_id"]).startswith("phys_ch") and int(re.findall(r"ch(\d+)", comp["deck_id"])[0]) >= 9)
                else "Physique")
            chapitre = prerequis.trouver_chapitre(nom, f"{comp['deck_titre']} {comp.get('chapitre_cadre', '')}")
            for x in perimetre.detecter(affiche, nom, chapitre):
                d.append(f"hors cadre de référence : « {x.terme} » ({x.extrait[:60]})")
        except Exception as ex:  # noqa: BLE001
            d.append(f"cadre non vérifié : {ex!r}"[:90])
    # il pose une vraie question : la réponse doit en reprendre au moins un mot clé (hors mots du titre du cours)
    if comp and re.search(r"شنو|شرح|كيفاش|علاش|فين|c'est quoi|الفرق", demande):
        cles = banque.mots(demande) - banque.mots(str(comp.get("deck_titre") or "")) - banque.mots("شنو شرح كيفاش علاش فين الفرق")
        if cles and not (cles & banque.mots(affiche)):
            d.append(f"ne reprend aucun mot de la question ({', '.join(sorted(cles))[:60]})")
    for m in out:
        if m.get("type") == "ouvrir_exercice":
            ident = str((m.get("exercice") or {}).get("id") or "")
            it = banque_exercices.items().get(ident) or {}
            if comp and it and it.get("cours") != comp.get("deck_id"):
                d.append(f"exercice d'un autre cours : {ident} ({it.get('cours')}) pendant {comp.get('deck_id')}")
        if m.get("type") == "exam_exercise":
            x = (m.get("exercises") or [{}])[0]
            sujet = str(x.get("subject") or "").lower()
            mat = str((comp or {}).get("matiere") or "")
            attendu = {"maths": ("math",), "svt": ("svt", "vie"), "pc": ("phys", "chim"), "physique": ("phys", "chim"),
                       "chimie": ("phys", "chim")}.get(mat, ())
            d.append(f"examen ouvert : {x.get('subject')} {x.get('year')} {x.get('session')} — {str(x.get('exercise_name'))[:50]}"
                     + ("" if not attendu or any(a in sujet for a in attendu) else "  ⚠ AUTRE MATIÈRE que la notion"))
    return d


def _replique(h, t: str) -> str:
    if t == "@suite":
        return "واخا"
    pose = getattr(h, "_qcm_pose", None)
    if t in ("@qcm_juste", "@qcm_faux"):
        if not pose:
            return "واخا كمل"
        q = pose["qcm"]
        i = q["correct"] if t == "@qcm_juste" else (q["correct"] + 1) % len(q["options"])
        return q["options"][i][:80]
    if t == "@exercice":
        return ec.CHOIX_EXERCICE[0] if getattr(h, "_exercice_propose", None) else "واخا"
    return t


async def jouer(nom: str, tours: list[str], ecoute: Ecoute, profil: str = "", argument=None) -> list[dict]:
    sid = "simu-" + re.sub(r"[^a-z0-9_]", "_", nom.lower())
    journal = []
    info, avant = {}, None
    if profil:
        import profils_simules
        info = profils_simules.PROFILS[profil](sid, argument) if argument else profils_simules.PROFILS[profil](sid)
        avant = _etat(sid, set())
        from datetime import datetime, timezone
        journal.append({"profil": profil, "passe": info, "avant": avant,
                        "debut": datetime.now(timezone.utc).isoformat(timespec="seconds")})
    h = sh.SessionHandler(WS(), sid)
    h._simu_voix = []
    await h._handle_text_message(json.dumps({"type": "init_session", "mode": "libre", "language": "mixed",
                                             "student_name": "Amine", "subject": "Mes matières"}))
    for _ in range(40):
        await asyncio.sleep(0.01)
    if profil:
        dit = "".join(str(m.get("token") or "") for m in h.websocket.out if m.get("type") == "ai_response_chunk") or next(
            (str(m.get("text") or m.get("content") or "") for m in h.websocket.out if m.get("type") == "ai_response_done"), "")
        journal.append({"accueil": dit or " ".join(h._simu_voix)})
    for t in tours:
        if t == "@cours":
            deck = info.get("deck") or ""
            c = next((ec.competence_de(x) for x in ec.diapos_du_cours(deck) if x["competence"]), None) or {}
            t = f"شرح ليا {c.get('deck_titre') or deck}"
        if t.startswith("@fin_de_notion"):
            # place l'élève sur la dernière diapositive d'une notion : le « واخا » suivant finit la notion
            deck = t.split()[1]
            ds = ec.diapos_du_cours(deck)
            k = next(i for i in range(len(ds) - 1) if ds[i]["competence"] and ds[i + 1]["competence"]
                     and ds[i]["competence"] != ds[i + 1]["competence"])
            h._diapo = ds[k]
            h._diapos_faites = {x["id"] for x in ds if x["competence"] == ds[k]["competence"] and x["id"] != ds[k]["id"]}
            h._competence_du_tour = ec.competence_de(ds[k])
            h.__dict__.setdefault("_cours_ouverts", set()).add(deck)
            journal.append({"eleve": t, "note": f"placé sur « {ds[k]['titre']} » (dernière de {ds[k]['competence']})"})
            continue
        dit = _replique(h, t)
        h.websocket.out.clear()
        h._simu_voix = []
        n = len(ecoute.appels)
        try:
            await h._handle_text_message(json.dumps({"type": "text_input", "text": dit}))
            for _ in range(40):                      # laisse finir les tâches du tour (la voix en deux temps)
                await asyncio.sleep(0.01)
        except Exception as ex:  # noqa: BLE001
            journal.append({"eleve": dit, "erreur": repr(ex)[:300]})
            continue
        appels = ecoute.appels[n:]
        dernier = h.conversation_history[-1] if h.conversation_history else {}
        reponse = (appels[-1]["reponse"] if appels else "") or (
            str(dernier.get("content") or "") if dernier.get("role") == "assistant" else "")
        out = h.websocket.out
        ouvert = [f"{m.get('type')}:{str(m.get('schema_id') or (m.get('media') or {}).get('url') or (m.get('exercice') or {}).get('id') or '')[-60:]}"
                  for m in out if m.get("type") in ("show_media", "whiteboard_schema", "ouvrir_exercice", "exam_exercise",
                                                    "whiteboard", "whiteboard_board", "whiteboard_live", "show_board", "ui_action", "ui")]
        types = sorted({str(m.get("type")) for m in out})
        carte = next((m for m in out if m.get("type") == "reponse_tableau"), None)
        tour, d = getattr(h, "_tour_etape", None), getattr(h, "_diapo", None)
        qcm_attendu = bool(getattr(h, "_qcm_pose", None)) or tour == "propose_exercice"
        from app.services.speech_normalizer import normalize_for_speech
        affiche = "".join(str(m.get("token") or "") for m in out if m.get("type") == "ai_response_chunk")
        final = next((str(m.get("text") or m.get("content") or "") for m in out if m.get("type") == "ai_response_done"), "")
        voix = [normalize_for_speech(re.sub(r"<[^>]+>[^<]*</[^>]+>|<[^>]+>", " ", v), "mixed") for v in h._simu_voix]
        envoi = []
        for nom_, texte_ in (("affiché", affiche or final), ("voix", " ".join(voix))):
            if re.search(r"<[a-z_]+>|</|\{\"|\"actions\"", texte_):
                envoi.append(f"{nom_} : balise ou JSON visible")
            if nom_ == "voix":
                if re.search(r"\d", texte_):
                    envoi.append("voix : chiffre non écrit en mots (« " + re.search(r".{0,18}\d+.{0,12}", texte_).group(0) + " »)")
                if re.search(r"[$_^{}]|⇌|→|⁺|⁻|₂|₃", texte_):
                    envoi.append("voix : notation de formule non lue (« " + re.search(r".{0,16}(?:[$_^{}]|⇌|→|⁺|⁻|₂|₃).{0,12}", texte_).group(0) + " »)")
        journal.append({
            "affiche": affiche or final, "voix": voix, "envoi": envoi,
            "eleve": dit, "tour": tour, "diapo": f"{d['rang'] + 1}/{d['total']} {d['titre']}" if d else None,
            "consigne": appels[-1]["consigne"] if appels else 0, "ouvert": ouvert, "types": types,
            "carte": (carte or {}).get("choix"), "tuteur": reponse,
            "matiere": (getattr(h, "_competence_du_tour", None) or {}).get("matiere"),
            "cours": (getattr(h, "_competence_du_tour", None) or {}).get("deck_titre"),
            "notion": (getattr(h, "_competence_du_tour", None) or {}).get("label"),
            "diapo_dit": (d or {}).get("parle"), "diapo_trace": (d or {}).get("trace"),
            "diapo_id": (d or {}).get("id"), "diapo_points": (d or {}).get("points"),
            "diapo_legende": (d or {}).get("legende"), "diapo_competence": (d or {}).get("competence"),
            "figure": bool((d or {}).get("figure")),
            "gestes_prevus": len((d or {}).get("gestes") or []),
            "gestes": [f"{m.get('command')} {json.dumps(m.get('parameters'), ensure_ascii=False)}" for m in out
                       if m.get("type") == "simulation_control"],
            "cadre": _cadre(h, affiche or final, dit, ouvert, out),
            # les défauts se jugent sur ce que l'élève reçoit vraiment (après le filtre de la séance), pas sur le brut
            "defauts": defauts(affiche or final, tour, ouvert, bool(carte),
                               qcm_attendu if tour == "explique" else bool(carte)),
        })
        if d and tour is None:
            # un cours est ouvert, mais ce tour n'a pas été tenu par la séance : le modèle a répondu seul
            journal[-1]["defauts"].append("sorti du cours particulier (tour libre alors qu'un cours est ouvert)")
    if profil:
        from app.services import suivi_acquis as _sa
        apres = _etat(sid, set())
        ecrits = [e for e in _sa.lire(sid) if str(e.get("quand") or "") >= journal[0].get("debut", "")]
        journal.append({"apres": apres, "change": {k: [avant["cours"].get(k), v] for k, v in apres["cours"].items()
                                                    if avant["cours"].get(k) != v},
                        "ecrits": [{k: e.get(k) for k in ("evenement", "type", "deck_id", "slide_id", "diapo", "competence",
                                                           "competence_ids", "correct", "exercice_id", "cle") if e.get(k) is not None}
                                   for e in ecrits][-40:]})
    return journal


async def main(sortie: str, noms: list[str]) -> None:
    tmp = Path(tempfile.mkdtemp(prefix="simu_libre_"))
    suivi_acquis.DOSSIER = tmp
    securite_eleve._JOURNAL = tmp / "securite.jsonl"
    libre_journal.FICHIER = tmp / "libre_journal.jsonl"
    questions_repondues.DOSSIER = tmp / "qr"
    from app.services import resultats_exercices, stats_cours
    stats_cours.DOSSIER = tmp / "stats"
    resultats_exercices.DOSSIER = tmp / "resultats"
    from app.services import fil_des_seances
    fil_des_seances.DOSSIER = tmp / "fil"

    # la voix n'est jamais produite (ni GPU ni service) : on garde seulement le texte qui lui serait envoyé
    async def muet(self, texte="", *a, **k):
        self.__dict__.setdefault("_simu_voix", []).append(str(texte or ""))
        return None

    async def muet_deux_temps(self, ouverture="", reste=None, *a, **k):
        suite = ""
        try:
            suite = str(await reste) if reste is not None else ""
        except Exception:  # noqa: BLE001
            pass
        self.__dict__.setdefault("_simu_voix", []).append(f"{ouverture or ''} {suite}".strip())
        return None

    async def rien(self, *a, **k):
        return False
    sh.SessionHandler.generate_and_send_audio_chunks = muet
    sh.SessionHandler._parler_en_deux_temps = muet_deux_temps
    sh.SessionHandler._send_audio_stream = rien
    sh.SessionHandler._tts_and_send = rien
    # (09/12/2026) le service de voix n'est ni réveillé ni attendu : chaque séance simulée le réveillait (GPU payé)
    from app.services import kaggle_tts
    P = type(kaggle_tts.pilote)

    async def _pret(self, *a, **k):
        return False
    P.besoin_de_voix = lambda self, *a, **k: None
    P.eleve_actif = lambda self, *a, **k: None
    P.attendre_si_presque_pret = _pret
    P.attendre_pret = _pret
    sh.SessionHandler._gestes_sans_attente = True      # les gestes partent sans attendre la voix
    from app.services import banque, banque_exercices
    banque.noter_manque = lambda *a, **k: None                 # rien n'est écrit dans les journaux de prod
    banque_exercices.noter_manque = lambda *a, **k: None
    ecoute = Ecoute()
    lm.llm_service.chat_stream, lm.llm_service.chat = ecoute.chat_stream, ecoute.chat
    resultat = {}
    # un nom exact, ou le début d'un nom : « maths », « physique », « chimie », « svt »
    tous = {**{n: ("", None, t) for n, t in SCENARIOS.items()}, **{n: (p, None, t) for n, (p, t) in PARCOURS.items()}}
    # « decks:a,b,c » : les dix élèves de chacun de ces cours ; « decks:tous/4/0 » : un quart des cours (lot 0 sur 4)
    for x in [x for x in noms if x.startswith("decks:")]:
        import profils_simules
        noms = [y for y in noms if y != x] + ["cours:"]
        demande = x.split(":", 1)[1]
        if demande.startswith("tous"):
            _, k, i = (demande.split("/") + ["1", "0"])[:3]
            decks = [d for j, d in enumerate(profils_simules.tous_les_decks()) if j % int(k) == int(i)]
        else:
            decks = demande.split(",")
        for deck in decks:
            tous.update(profils_simules.parcours_du_cours(deck))
    choisis = [n for n in tous if not noms or any(n == x or n.startswith(x) for x in noms)]
    for nom in choisis:
        try:
            resultat[nom] = await jouer(nom, tous[nom][2], ecoute, tous[nom][0], tous[nom][1])
        except Exception as ex:  # noqa: BLE001 — une séance qui casse ne fait pas perdre les autres
            resultat[nom] = [{"erreur_seance": repr(ex)[:400]}]
        json.dump(resultat, open(sortie, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    tours = [t for j in resultat.values() for t in j if "tuteur" in t]
    fautifs = [t for t in tours if t["defauts"] or t.get("envoi") or t.get("cadre")]
    print(f"BILAN {len(tours)} tours, {len(fautifs)} avec défaut")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "simulation_libre.json", sys.argv[2:]))
