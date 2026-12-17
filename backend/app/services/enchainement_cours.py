"""Le mode libre suit l'enchaînement du mode cours, diapositive après diapositive (08/12/2026, l'utilisateur).

« Il doit toujours être lié au programme ; prendre la même structure de cours que le mode cours » ; « suivre, pour
chaque cours, l'enchaînement déjà présent dans le mode cours » ; « un correctif une fois pour toutes ».

En prod, le 08/12 : le tuteur du mode libre improvisait autour d'une compétence — il reposait une question déjà
réussie, parlait des purines (hors programme), ouvrait une figure qui ne collait pas à ce qu'il disait, et le doigt
ne trouvait rien à montrer. Le mode cours, lui, a déjà tout : l'ordre des séances, des blocs et des diapositives ;
pour chaque diapositive, sa figure, son texte parlé (avec le pointage réglé sur la voix), sa question et sa trace écrite.

Ce module lit cet enchaînement. Le tuteur du mode libre est placé sur UNE diapositive à la fois : il montre SA figure,
explique avec SON texte (en restant naturel), pose SA question ; une réponse juste ou un « واخا / كمل » fait passer à la
suivante ; une diapositive faite n'est plus reprise. À la fin du cours, le cours suivant du programme.
"""

from __future__ import annotations

import re
from functools import lru_cache
from typing import Iterable, Optional

from app.services import banque, examens_cablage, fiche_libre


def _texte(v) -> str:
    if isinstance(v, dict):
        return str(v.get("mixed") or v.get("fr") or v.get("ar") or "")
    return str(v or "")


@lru_cache(maxsize=64)
def diapos_du_cours(deck_id: str) -> tuple:
    """Les diapositives du cours dans l'ordre du mode cours (séances → blocs → diapositives ; à défaut, activités)."""
    deck = next((d for d in fiche_libre._decks() if (d.get("stable_id") or d.get("id")) == deck_id), None)
    if not deck:
        return ()
    par_id = {s["id"]: s for a in deck.get("activities", []) for s in a.get("slides", []) if s.get("id")}
    ordre: list[str] = []
    for seance in deck.get("seances") or []:
        for bloc in seance.get("blocs") or []:
            for sid in bloc.get("slide_ids") or []:
                if sid in par_id and sid not in ordre:
                    ordre.append(sid)
    for sid in par_id:                       # une diapositive hors séance garde sa place d'activité, à la fin
        if sid not in ordre:
            ordre.append(sid)
    comp_de = {}
    for c in deck.get("competences") or []:
        for sid in c.get("slide_ids") or []:
            comp_de.setdefault(sid, c["id"])
    out = []
    for i, sid in enumerate(ordre):
        s = par_id[sid]
        sc = s.get("screen_content") or {}
        vis = s.get("visual") if isinstance(s.get("visual"), dict) else {}
        url = str(vis.get("url") or "")
        figure = ""
        if vis.get("kind") == "simulation" and url.startswith("/media/simulations/") and "/shared/" not in url:
            figure = banque.ident_de_scene(url)
        parle = _texte(s.get("speech_text"))
        gestes = _gestes_de_la_diapo(s)
        questions = [q.strip() for q in re.split(r"(?<=[?؟])\s*", parle) if q.strip().endswith(("?", "؟"))]
        comp = comp_de.get(sid) or next(iter(s.get("competence_ids") or []), "")
        out.append({
            "deck_id": deck_id, "deck_titre": deck.get("title", ""), "rang": i, "total": len(ordre), "id": sid,
            "titre": str(s.get("title") or ""), "type": str(s.get("slide_type") or ""),
            "competence": comp, "figure": figure, "legende": str(vis.get("caption") or ""), "gestes": gestes,
            "demarrer": _demarrer_de_la_diapo(s),
            "parle": parle[:900], "question": questions[-1] if questions else "",
            "trace": _texte(sc.get("student_trace"))[:400],
            "qcm": _lire_qcm(s.get("question")),
            "points": [str(b) for b in (sc.get("bullets") or [])][:4],
        })
        out[-1]["ecran"] = None if figure else _ecran_sans_scene(out[-1], vis)
    return tuple(out)


# ── Ce que le tuteur dit, la scène le montre (09/12/2026, l'utilisateur, prod : « il veut expliquer sans oxygène, il
#    n'a pas changé le paramètre, c'est moi qui l'ai changé : il doit contrôler toutes les scènes et leurs paramètres
#    avec ce qu'il explique » ; « pointer ce qu'il dit avec ce qui est écrit au tableau ») ───────────────────────────
#
# Chaque diapositive du mode cours porte déjà ses gestes (`concentration.pointage`) : un repère à montrer du doigt
# quand un mot est dit, ou une commande de la scène (`set_parameters`, `play_until`…). Le mode cours les joue sur sa
# piste audio ; le mode libre les ignorait : trois diapositives qui partagent la même scène (« chaleur initiale »,
# « chaleur retardée », « sans dioxygène ») s'ouvraient donc dans le même état.

def _ecran_sans_scene(d: dict, vis: dict) -> Optional[dict]:
    """Ce que l'écran montre pour une diapositive sans scène à la craie (09/12/2026, test de conformité : le tuteur
    décrivait l'énoncé du national pendant que l'ancienne scène restait affichée) : la feuille du sujet, l'image, ou
    le texte de la diapositive."""
    url = str(vis.get("url") or "")
    if vis.get("kind") == "simulation" and url.startswith("/media/simulations/"):
        return {"url": url, "type": "simulation", "titre": d["titre"]}
    if vis.get("kind") == "image" and url:
        return {"url": url, "type": "image", "titre": str(vis.get("caption") or d["titre"])}
    lignes = [{"type": "text", "content": p} for p in d["points"] if p.strip()]
    if not lignes and d["trace"].strip():
        lignes = [{"type": "box", "content": d["trace"].strip()}]
    if not lignes:
        return None
    return {"lignes": [{"type": "title", "content": d["titre"]}] + lignes, "titre": d["titre"]}


def _demarrer_de_la_diapo(s: dict) -> str:
    """La commande que le mode cours envoie à la scène dès qu'elle est prête (« start », « reset »), ou ""."""
    conc = s.get("concentration") if isinstance(s.get("concentration"), dict) else {}
    d = conc.get("demarrer")
    return d if isinstance(d, str) and d in ("start", "reset") else ""


def scene_pilotee(diapo: Optional[dict]) -> bool:
    """La séance conduit-elle la scène de cette diapositive (démarrage, moments, réglages) ? Alors la scène ne se
    dessine pas toute seule d'un coup : elle s'écrit au rythme de ce que dit le tuteur."""
    d = diapo or {}
    return bool(d.get("figure")) and bool(d.get("demarrer") or any(g.get("commande") for g in d.get("gestes") or []))


def _gestes_de_la_diapo(s: dict) -> list:
    conc = s.get("concentration") if isinstance(s.get("concentration"), dict) else {}
    out = []
    for p in conc.get("pointage") or []:
        if not isinstance(p, dict):
            continue
        if p.get("commande"):
            out.append({"mot": str(p.get("mot") or ""), "commande": str(p["commande"]),
                        "parametres": p.get("parametres") if isinstance(p.get("parametres"), dict) else {}})
        elif p.get("repere"):
            out.append({"mot": str(p.get("mot") or ""), "repere": str(p["repere"])})
    obs = conc.get("observation") if isinstance(conc.get("observation"), dict) else {}
    for g in obs.get("gestes") or []:
        if isinstance(g, dict) and g.get("commande"):
            x = {"mot": str(obs.get("apres_mot") or ""), "commande": str(g["commande"]),
                 "parametres": g.get("parametres") if isinstance(g.get("parametres"), dict) else {}}
            if not any(o.get("commande") == x["commande"] and o.get("parametres") == x["parametres"] for o in out):
                out.append(x)
    return out


#: la voix dit à peu près treize caractères par seconde
CARACTERES_PAR_SECONDE = 13.0
#: le temps que le doigt reste sur un élément avant de montrer le suivant
ECART_DU_DOIGT = 1.2


def facteur_de_la_voix(sons: Iterable[tuple]) -> float:
    """(16/12/2026) De combien étirer les instants calculés à treize caractères par seconde : `sons` = [(texte dit,
    secondes de son produites, fini)] de ce tour. Le son est fabriqué plus vite qu'il n'est joué : sa vraie durée est
    connue avant que le doigt parte. Sans mesure sûre : 1."""
    n = s = 0.0
    for texte, secondes, fini in sons:
        if fini and secondes > 0:
            n += len(_plat_geste(re.sub(r"<[^>]+>", " ", texte or "")))
            s += secondes
    if n < 25 or s < 1.5:
        return 1.0
    return min(max(s * CARACTERES_PAR_SECONDE / n, 0.6), 2.2)


#: mots trop communs pour situer un geste dans la réponse
_MOTS_FAIBLES = frozenset((
    "dans pour avec sans sous vers chez entre mais donc alors aussi tout tous toute toutes cette celle celui ceux "
    "sont elle elles nous vous leur leurs plus moins autre autres meme quand comme tres bien voici voila deux trois "
    "quatre cinq quel quelle dont fait faire etre avoir egale fois "
    "شوف هاد هادي هادا دابا واحد وحدة على ديال ديالو ديالها اذن كيفاش ملي باش حتى غير بحال هنا عندنا عندها مثال "
    "كاين كاينة اللي هوما هاهي هاهو هاهما كامل كاملين بزاف شوية").split())
#: noms de repère qui ne disent rien de ce qui est montré
_CIBLES_VAGUES = frozenset("zone bloc ligne case partie etape vue point item texte phrase encadre ecrit".split())


def _plat_geste(t: str) -> str:
    """Minuscules, sans accents ni ponctuation, alif unifié : « Éthanoïque » retrouve le repère `ethanoique`, et
    « شوف، هاد الصف » la phrase d'appui « شوف هاد الصف »."""
    import unicodedata
    t = unicodedata.normalize("NFD", (t or "").lower().replace("\u2019", "'").replace("\u0640", ""))
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = re.sub("[\u0623\u0625\u0622]", "\u0627", t)
    return re.sub(r"\s+", " ", re.sub(r"[\u060c\u061b\u061f,;:.!?\u00ab\u00bb\"()\[\]]", " ", t))


def _cles_du_geste(g: dict) -> list:
    """Ce qui situe le geste dans la réponse, du plus sûr au moins sûr : sa phrase d'appui entière (le tuteur la
    reprend souvent mot pour mot, en darija), son début, ses mots forts, puis le nom de sa cible (repère montré,
    moment joué). (09/12/2026, test de conformité : un geste sur deux n'était pas retrouvé — la règle ne cherchait
    que les mots français, et les repères sont écrits sans accents.)"""
    mots = _plat_geste(g.get("mot") or "").split()
    cles = []
    if len(mots) >= 2:
        cles.append(" ".join(mots))
    if len(mots) >= 3:
        cles.append(" ".join(mots[:2]))
        cles.append(" ".join(mots[-2:]))
    for m in mots:
        m = m.split("'")[-1]
        if len(m) >= 4 and m not in _MOTS_FAIBLES:
            cles.append(m)
    cible = _plat_geste(str(g.get("repere") or (g.get("parametres") or {}).get("moment") or "").replace("_", " "))
    parties = [p for p in re.split(r"[\-\s]+", cible) if len(p) >= 4 and not p.isdigit() and p not in _CIBLES_VAGUES]
    if len(parties) > 1:
        cles.append(" ".join(parties))
    cles.extend(parties)
    return cles


def _trouver(t: str, cle: str, depuis: int) -> int:
    """Où la réponse dit cette clé (à partir de `depuis`) : mot entier, ou sa racine (« dénominateurs »)."""
    racine = cle[:6] if len(cle) >= 7 and " " not in cle and cle.isascii() else cle
    m = re.compile(r"(?<!\w)" + re.escape(racine)).search(t, depuis)
    return m.start() if m else -1


def places_des_gestes(diapo: Optional[dict], texte: str) -> list:
    """Pour chaque geste de la diapositive, l'endroit (caractère) où la réponse le dit, ou None."""
    t = _plat_geste(re.sub(r"<[^>]+>", " ", texte or ""))
    places: list = []
    depuis = 0
    for g in (diapo or {}).get("gestes") or []:
        idx = -1
        for cle in _cles_du_geste(g):
            idx = _trouver(t, cle, depuis)
            if idx >= 0:
                break
        places.append(idx if idx >= 0 else None)
        if idx >= 0:
            depuis = idx
    return places


def gestes_du_tour(diapo: Optional[dict], texte: str) -> list:
    """[(seconde depuis le début de la voix, commande, paramètres)] : les gestes de la diapositive, placés là où la
    réponse du tuteur les dit ; un RÉGLAGE qui n'est pas dit garde sa place dans l'ordre (la scène doit finir dans
    l'état que la diapositive explique). Le doigt, lui, ne montre QUE ce que le tuteur dit (16/12/2026, l'utilisateur :
    « la mise au point par la règle sur ce qu'il dit ») : avant, « la glycolyse » faisait montrer le noyau, jamais
    nommé. Et il reste ECART_DU_DOIGT secondes sur un élément avant de passer au suivant."""
    gestes = (diapo or {}).get("gestes") or []
    if not gestes:
        return [(0.0, diapo["demarrer"], {})] if (diapo or {}).get("demarrer") else []
    places = places_des_gestes(diapo, texte)
    dits = [p is not None for p in places]
    # les gestes sans place : répartis entre leurs voisins placés (ou sur toute la réponse)
    fin = max(len(_plat_geste(re.sub(r"<[^>]+>", " ", texte or ""))), 1)
    for i, p in enumerate(places):
        if p is None:
            avant = next((places[j] for j in range(i - 1, -1, -1) if places[j] is not None), 0)
            k = next((j for j in range(i + 1, len(places)) if places[j] is not None), None)
            apres = places[k] if k is not None else fin
            trous = (k if k is not None else len(places)) - i
            places[i] = avant + (apres - avant) // (trous + 1)
    out = []
    if (diapo or {}).get("demarrer"):
        out.append((0.0, diapo["demarrer"], {}))        # la scène démarre quand il commence à parler
    doigt, montre = None, None
    for i, (g, p) in enumerate(zip(gestes, places)):
        if g.get("commande"):
            # jamais avant le geste qui le précède (le doigt a pu être retenu sur un élément)
            out.append((max(round(p / CARACTERES_PAR_SECONDE, 1), out[-1][0] if out else 0.0), g["commande"],
                        g.get("parametres") or {}))
        elif dits[i] and g["repere"] != montre:
            t = p / CARACTERES_PAR_SECONDE
            if doigt is not None:
                t = max(t, doigt + ECART_DU_DOIGT)
            doigt, montre = t, g["repere"]
            out.append((round(t, 1), "highlight", {"target": g["repere"]}))
    return out


def bloc_gestes(diapo: dict) -> str:
    """Ce que la scène va faire pendant qu'il parle : il le dit dans cet ordre, avec ces mots."""
    gestes = diapo.get("gestes") or []
    if not gestes:
        return ""
    lignes = []
    for g in gestes:
        if g.get("commande"):
            regl = ", ".join(f"{k} = {v}" for k, v in (g.get("parametres") or {}).items())
            lignes.append(f"réglage ({regl or g['commande']}) quand tu dis « {g['mot']} »" if g["mot"] else f"réglage ({regl or g['commande']})")
        else:
            nom = g['repere'].replace('_', ' ')
            if re.search(r"[A-Za-zÀ-ÿ]{4,}", g["mot"]):
                lignes.append(f"le doigt sur « {nom} » quand tu dis « {g['mot']} »")
            else:       # phrase d'appui sans mot français : c'est le nom de l'élément qui place le doigt
                lignes.append(f"le doigt sur « {nom} » quand tu nommes cet élément (« {g['mot']} »)")
    return ("PENDANT QUE TU PARLES, la scène fait ceci, dans cet ordre : " + " ; ".join(lignes) + ". Parle de ces "
            "éléments DANS CET ORDRE et NOMME-les avec ces mots (en français) : la séance règle la scène et pose le "
            "doigt au moment où tu les dis. Ne décris pas un autre réglage que celui-là.")


def premiere_de_la_competence(comp: Optional[dict], faites: Iterable[str] = ()) -> Optional[dict]:
    """La première diapositive pas encore faite de la compétence ; à défaut, la première pas faite du cours."""
    if not comp:
        return None
    faites = set(faites)
    diapos = diapos_du_cours(str(comp.get("deck_id") or ""))
    # (16/12/2026) « علاش le RLC كيتخمد » ouvrait l'énoncé d'un national : une page qui explique d'abord
    for d in [*(x for x in diapos if not _annexe(x, "")), *diapos]:
        if d["competence"] == comp.get("id") and d["id"] not in faites:
            return d
    return next((d for d in diapos if d["id"] not in faites), None)


def diapo_a_reprendre(evenements, comp: Optional[dict]) -> Optional[dict]:
    """(09/12/2026, profil « lacunes du cours ») La diapositive de la notion où sa DERNIÈRE réponse est fausse : la
    reprise commence là, pas au début du cours (l'accueil proposait « l'ATP », et la séance repartait de « Une
    plantule, des levures, un muscle »)."""
    if not comp:
        return None
    dernier: dict[str, bool] = {}
    for e in evenements:
        if e.get("deck_id") == comp.get("deck_id") and e.get("slide_id") and e.get("correct") is not None \
                and not e.get("passee") and comp.get("id") in (e.get("competence_ids") or []):
            dernier[e["slide_id"]] = bool(e["correct"])
    for d in diapos_du_cours(str(comp.get("deck_id") or "")):
        if d["competence"] == comp.get("id") and dernier.get(d["id"]) is False:
            return d
    return None


def suivante(diapo: Optional[dict], faites: Iterable[str] = ()) -> Optional[dict]:
    """La diapositive qui suit dans le cours et n'est pas faite ; None à la fin du cours."""
    if not diapo:
        return None
    faites = set(faites) | {diapo["id"]}
    for d in diapos_du_cours(diapo["deck_id"])[diapo["rang"] + 1:]:
        if d["id"] not in faites:
            return d
    return None

@lru_cache(maxsize=1)
def textes_des_cours() -> dict:
    """{matière du périmètre : textes normalisés de ses cours (titres, points, traces)} : ce qui est enseigné chez nous."""
    from app.services import perimetre
    out: dict = {}
    matiere = {"math": "Mathématiques", "phys": "Physique-Chimie", "chem": "Physique-Chimie", "svt": "SVT"}
    for c in sorted({c.get("deck_id") for c in fiche_libre.competences() if c.get("deck_id")}):
        m = matiere.get(str(c).split("_", 1)[0])
        if m:
            out.setdefault(m, []).append(perimetre._normaliser(
                " ".join(f"{d['titre']} {' '.join(d['points'])} {d['trace']}" for d in diapos_du_cours(c))))
    return out


def competence_de(diapo: Optional[dict]) -> Optional[dict]:
    if not diapo:
        return None
    return next((c for c in fiche_libre.competences()
                 if c.get("deck_id") == diapo["deck_id"] and c.get("id") == diapo["competence"]), None)


def competence_du_cours(diapo: Optional[dict]) -> Optional[dict]:
    """La compétence de la diapositive ; pour une diapositive qui n'en a pas (l'ouverture du cours, « Ce qu'il faut
    retenir »), celle de la diapositive la plus proche du MÊME cours. (09/12/2026, 8 séances sur 8 : sur ces
    diapositives la séance ne savait plus quel cours était ouvert, et « عطيني تمرين آخر » ouvrait un exercice de
    cinétique chimique pendant un cours de SVT, de maths ou sur le dipôle RC.)"""
    if not diapo:
        return None
    c = competence_de(diapo)
    if c:
        return c
    diapos = diapos_du_cours(diapo["deck_id"])
    r = diapo.get("rang", 0)
    for d in list(reversed(diapos[:r])) + list(diapos[r + 1:]):
        c = competence_de(d)
        if c:
            return c
    return None


# ── Le cours particulier (08/12/2026, l'utilisateur) ────────────────────────────────────────────────────────────
# « Un prof particulier qui vient à la maison : l'élève commence par une question ; le prof fait un rappel ou une
# petite intro (première fois ou non), ouvre la diapositive selon la question, puis propose de passer à la suivante
# selon le plan du cours ; avant de finir, il propose un exercice du bac ou de la banque sur la notion expliquée,
# jamais ouvert par cet élève. » « S'il y a des questions : seulement sous forme de QCM, à la fin de l'explication
# d'une diapositive. »

#: Mots qui acceptent la suite ; s'il reste plus d'un autre mot, c'est une réponse ou une question, pas un « oui »
#: (prod, 08/12 : « oui il augmente » faisait avancer d'une diapositive).
_MOTS_SUITE = set("""آه اه إيه ايه اييه واخا اوكي ok okay oui ouais d'accord daccord صافي مزيان يلاه يالاه يلا نكملو كمل
كملي زيد نزيدو فهمت فهمتها continue continuer continuez suivant suivante la suite vas y vas-y go on passe passer
الدرس دابا j'ai jai ai compris فهمتي واضح واضحة clair c'est est نعم بلى نمشيو سير a à من بعد التالية التالي لي موراها""".split())


_ARTICLES = {"la", "le", "les", "l", "de", "du", "des", "d", "un", "une", "ال", "ل", "ف", "د", "ديال", "هاد"}


def accepte_la_suite(demande: str) -> bool:
    """« واخا », « كمل », « oui vas-y », « نكملو الدرس » : il accepte la suite, sans rien demander d'autre."""
    mots = re.findall(r"[\w'’-]+", (demande or "").lower().replace("✅", " "))
    if not mots or len(mots) > 6:
        return False
    if not any(m in _MOTS_SUITE and m not in _ARTICLES for m in mots):
        return False                        # (17/12/2026) « la physique » passait pour « continue », par son article
    return sum(1 for m in mots if m not in _MOTS_SUITE) <= 1 and "?" not in demande and "؟" not in demande


#: Une diapositive d'évaluation ne « répond » pas à une question de l'élève : on lui préfère celle qui explique.
_TYPES_QUIZ = {"evaluation", "exercise", "diagnostic"}


def _note(diapo: dict, mots_demande: set) -> float:
    if not mots_demande:
        return 0.0
    titre = banque.mots(diapo["titre"])
    reste = banque.mots(" ".join([diapo["legende"], " ".join(diapo["points"]), diapo["trace"]]))
    n = 2.0 * len(mots_demande & titre) + len(mots_demande & (reste - titre))
    return n * (0.5 if diapo["type"] in _TYPES_QUIZ else 0.75 if diapo["type"] == "application" else 1.0)


def _annexe(diapo: dict, demande: str) -> bool:
    """Un rappel de prérequis, un exercice du national, un « À toi » : pas la réponse à « c'est quoi … ? »."""
    t = diapo["titre"].lower()
    d = (demande or "").lower()
    if t.startswith("rappel") and "rappel" not in d:
        return True
    # (12/12/2026, rejeu : « la courbe ديال uC ف la charge » ouvrait « La carte du chapitre : un réservoir de charges »)
    if t.startswith("la carte du chapitre") and not re.search(r"carte|plan|خريطة", d):
        return True
    if ("national" in t or t.startswith(("à toi", "a toi"))) and not re.search(r"national|bac|باك|وطني|examen|exerci|تمرين", d):
        return True
    return diapo["type"] in _TYPES_QUIZ


def _meme(a: str, b: str) -> bool:
    """Le même mot, au pluriel près (« ondes » / « onde »)."""
    return a.rstrip("sx") == b.rstrip("sx") or examens_cablage.meme_mot(a, b)


# une grandeur dite par son symbole : « uC », « u_C », « u_R », « uL » (une lettre minuscule, un indice majuscule)
_SYMBOLE_DIT = re.compile(r"(?<![A-Za-zÀ-ÿ_])([uiq])_?([A-Z])(?![A-Za-zÀ-ÿ])")


def pour_la_demande(comp: Optional[dict], demande: str, actuelle: Optional[dict] = None) -> Optional[dict]:
    """La diapositive du cours qui répond à la question de l'élève. (08/12/2026, 115 tours relus : « décroissance
    radioactive » ouvrait « La famille radioactive », « la demi-vie » un exercice du national, « la continuité » la
    diapositive des deux expressions.) Le TITRE compte d'abord ; à note voisine, la PREMIÈRE dans l'ordre du cours
    (la définition vient avant ses applications) ; un rappel ou un exercice du national seulement s'il est demandé."""
    if not comp:
        return None
    from app.services import notions_directes
    directe = notions_directes.diapo_directe(demande or "")
    if directe and directe[0] == str(comp.get("deck_id") or ""):
        d = next((x for x in diapos_du_cours(directe[0]) if x["id"] == directe[1]), None)
        if d:
            return d
    ses_mots = banque.mots(demande or "")       # ce qu'il a dit lui-même, avant les mots ajoutés
    demande = fiche_libre.elargie(demande)       # « λ », « θ », « Qr » : les mots du cours qu'ils désignent
    diapos = diapos_du_cours(str(comp.get("deck_id") or ""))
    # les mots du titre du cours (« dipôle RC ») sont partout : ils ne désignent aucune diapositive ; les mots de la
    # demande elle-même (« شرح ليا », « شنو هي ») non plus
    m = (banque.mots(demande or "") - banque.mots(str(comp.get("deck_titre") or ""))
         - banque.mots("شرح ليا ليك شنو هي هو هوما كيفاش علاش فين ديال ف فـ على عطيني بغيت نفهم explique c'est quoi"))
    # (09/12/2026, audit) il dit le TITRE d'une diapositive en entier (« Les concentrations à l'équilibre ») : c'est
    # elle, même si la notion devinée en était une autre (la séance ouvrait « le mélange », une notion plus tôt)
    tous_ses_mots = banque.mots(demande or "")
    exacts = [d for d in diapos if not _annexe(d, demande) and len(banque.mots(d["titre"])) >= 2
              and banque.mots(d["titre"]) <= tous_ses_mots]
    if exacts:
        choisi = max(exacts, key=lambda d: len(banque.mots(d["titre"])))
        if banque.mots(choisi["titre"]) != banque.mots(str(comp.get("deck_titre") or "")):
            return choisi
    # (12/12/2026, rejeu : « كيفاش كتجي la courbe ديال uC ف la charge ديال condensateur » ouvrait « On bascule K : le
    # condensateur rend ses charges », la décharge.) Il nomme une GRANDEUR par son symbole (uC, u_R, i…) : un symbole
    # n'est pas un mot, il ne comptait pas. Parmi les diapositives dont le titre porte ce symbole, celle dont le
    # titre, puis la légende, puis le reste reprennent ses autres mots ; à note égale, la première du cours.
    symboles = {x.group(1) + x.group(2) for x in _SYMBOLE_DIT.finditer(demande or "")}
    if symboles:
        def _porte(d: dict) -> float:
            if not symboles & {x.group(1) + x.group(2) for x in _SYMBOLE_DIT.finditer(d["titre"])}:
                return 0.0
            return (3.0 * len(m & banque.mots(d["titre"])) + 2.0 * len(m & banque.mots(d["legende"]))
                    + 1.0 * len(m & banque.mots(" ".join([" ".join(d["points"]), d["trace"]]))))
        notes_s = [(_porte(d), d) for d in diapos if not _annexe(d, demande)]
        mieux_s = max((n for n, _ in notes_s), default=0.0)
        if mieux_s >= 4.0:                     # au moins deux de ses mots dans la légende, ou un dans le titre
            if actuelle and any(d["id"] == actuelle["id"] and n >= 0.9 * mieux_s for n, d in notes_s):
                return actuelle
            return next(d for n, d in notes_s if n == mieux_s)
    titre_cours = banque.mots(str(comp.get("deck_titre") or ""))
    # (09/12/2026, profil « nouvel élève ») « les ondes lumineuses » pour « Propagation d'une onde lumineuse » : au
    # pluriel près, il ne dit que des mots du titre du cours — il demande le cours, pas une notion (la séance ouvrait
    # la 8e diapositive, « Une couleur, une radiation »)
    du_titre = {x for x in m if any(_meme(x, t) for t in titre_cours)}
    nomme_le_cours = any(_meme(x, t) for x in banque.mots(demande or "") for t in titre_cours)
    if not (m - du_titre):
        # il demande le cours lui-même (« la décroissance radioactive », titre du cours) : son début, pas une notion
        if titre_cours and (titre_cours <= banque.mots(demande or "") or (nomme_le_cours and actuelle is None)):
            return next((d for d in diapos if not _annexe(d, demande)), None)
        return None

    def note(d: dict) -> float:
        titre = banque.mots(d["titre"])
        reste = banque.mots(" ".join([d["legende"], " ".join(d["points"]), d["trace"]])) - titre
        n = 3.0 * len(m & titre) + 1.0 * len(m & reste)
        if not n:
            return 0.0
        if _annexe(d, demande):
            n *= 0.4
        return n + (1.0 if d["competence"] == comp.get("id") else 0.0)

    # 1. dans SA notion (déjà trouvée d'après sa question) : la diapositive dont le TITRE reprend ses mots, sinon la
    #    première qui explique — l'ordre du cours met la définition avant ses applications
    siennes = [d for d in diapos if d["competence"] == comp.get("id") and not _annexe(d, demande)]
    # (« la décroissance radioactive » : la notion devinée était la famille radioactive, mais un titre du cours dit
    # « décroissance ») — deux mots de la question dans un titre, ou un seul s'il est rare, l'emportent
    # (11/12/2026, rejeu : « كيفاش نحسب le module و l'argument ديال 1 + i√3 » ouvrait « Le produit : modules
    # multipliés, arguments additionnés ».) Un titre « sujet : précision » dont le SUJET n'est pas dans la question
    # parle d'autre chose (le produit) : ses mots comptent pour moitié.
    def _dans_le_titre(d: dict) -> float:
        n = float(len(m & banque.mots(d["titre"])))
        tete = d["titre"].split(":", 1)[0] if ":" in d["titre"] else ""
        return n * 0.5 if n and tete and banque.mots(tete) and not (banque.mots(tete) & m) else n

    titres = [(_dans_le_titre(d), d) for d in diapos if not _annexe(d, demande)]
    meilleur_titre = max((n for n, _ in titres), default=0)
    dans_la_notion = max((len(m & banque.mots(d["titre"])) for d in siennes), default=0)
    if meilleur_titre > dans_la_notion and (meilleur_titre >= 2 or len(m) == 1):
        choisi = next(d for n, d in titres if n == meilleur_titre)
        if not (actuelle and actuelle["id"] == choisi["id"]):
            return choisi
        return actuelle
    if siennes:
        notes = [(note(d) - 1.0 if note(d) else 0.0, d) for d in siennes]      # sans la prime de la notion
        mieux = max(n for n, _ in notes)
        if mieux < 2.0:
            # aucun mot précis dans SA notion : un mot rare de sa question dans un titre du cours, sinon l'appelant
            # garde la sienne ou prend la première
            return _par_mot_rare(diapos, m & ses_mots, demande)
        if actuelle and actuelle in siennes and (note(actuelle) - 1.0) >= 0.9 * mieux:
            return actuelle                    # la diapositive ouverte répond déjà aussi bien : on y reste
        return next(d for n, d in notes if n >= 0.75 * mieux)
    # 2. sinon dans tout le cours, par les mots de la question
    notees = [(note(d), d) for d in diapos]
    meilleure = max((n for n, _ in notees), default=0.0)
    if meilleure < 2.0:
        return None
    choisie = next(d for n, d in notees if n >= 0.75 * meilleure)
    if actuelle and actuelle["deck_id"] == choisie["deck_id"] and note(actuelle) >= 0.9 * meilleure:
        return actuelle
    return choisie


def _par_mot_rare(diapos: list, m: set, demande: str) -> Optional[dict]:
    """(11/12/2026, rejeu des 39 séances : « شنو كيوقع ف le sarcomère ملي كيتقلص le muscle » ouvrait « Le muscle
    chauffe », la première de la notion devinée.) UN mot de l'élève suffit s'il est rare : dans deux titres du cours
    au plus (« Le sarcomère raccourcit ») et dans deux cours au plus. La première dans l'ordre du cours."""
    libres = [d for d in diapos if not _annexe(d, demande)]
    candidates = []
    for mot in m:
        avec = [d for d in libres if mot in banque.mots(d["titre"])]
        if 1 <= len(avec) <= 2 and fiche_libre._nombre_de_cours(mot) <= 2:
            candidates.append((len(avec), avec[0]["rang"], avec[0]))
    return min(candidates, key=lambda c: c[:2])[2] if candidates else None


_BALISE_TABLEAU = re.compile(r"<tableau>", re.I)
_LIGNE_ECRITE = re.compile(r"[=→⇌⟶≤≥<>]|\d")


_A_ECRIRE = re.compile(r"نحسب|حسب|نوازن|وازن|نبين|بين ليا|نحل|حل ليا|منين ج|calcul|[ée]quilibr|[ée]quation|d[ée]montr"
                        r"|r[ée]soudre|r[ée]sou[ds]|d[ée]riv[ée]e de|primitive de|limite de|\d\s*[A-Za-z]\s*[+\-]", re.I)


_TRACER = re.compile(r"trac[eé]|رسم|dessine|allure|courbe|graphe|repr[ée]sentation", re.I)
_EXPRESSION = re.compile(r"\b[a-z]\s*\(\s*x\s*\)|x\s*[²³^]|\bln\b|\bexp\b|e\s*\^|√|\d\s*x\b|\b1\s*/\s*x", re.I)


def a_ecrire(question: str) -> bool:
    """Il demande un calcul, une équation, une démonstration : cela s'écrit ligne par ligne. Ou la courbe d'une
    fonction qu'il nomme (« رسم ليا la courbe ديال x² − 4x + 3 ») : elle se trace sur le tableau du tuteur."""
    q = question or ""
    return bool(_A_ECRIRE.search(q)) or bool(_TRACER.search(q) and _EXPRESSION.search(q))


def consigne_tableau(si_besoin: bool = False, schemas: Iterable[dict] = ()) -> str:
    """(11/12/2026, 93 tours simulés : le tuteur n'ouvrait jamais son propre tableau, la consigne le lui interdisait.)
    Aucune diapositive ne porte la réponse : il l'écrit lui-même, en quelques lignes, après ses phrases. `schemas` :
    les schémas déjà dessinés que la séance a trouvés pour CETTE question (`dessin_du_tuteur.schemas_proposes`)."""
    quand = ("Si la figure à l'écran ne montre PAS le calcul ou l'équation qu'il demande, écris-le sur TON tableau"
             if si_besoin else
             "Aucune diapositive ne porte la réponse : écris-la sur TON tableau")
    texte = (f"TON TABLEAU — {quand}. APRÈS tes phrases, sur des lignes à part :\n<tableau>\nun titre court en "
             "français (ce qu'on cherche, SIX mots au plus)\npuis 2 à 5 lignes courtes : la règle ou la formule du bac, les étapes dans "
             "l'ordre (1., 2., 3.), et sur la DERNIÈRE ligne le résultat seul, avec son unité\n</tableau>\n"
             "Ce que tu dis = ce que tu écris : les mêmes étapes, les mêmes nombres, dans le même ordre. Dans "
             "<tableau> : UNE idée par ligne, DIX mots au plus, sans point final (une ligne plus longue serait "
             "coupée à l'écran) ; les formules de maths et de physique entre "
             "$…$ en LaTeX (`$t_{1/2} = \\dfrac{\\ln 2}{\\lambda}$`), la chimie en écriture directe (MnO₄⁻, H₃O⁺, "
             "→) ; des mots FRANÇAIS courts, AUCUN mot en lettres arabes, pas de JSON, pas de <ui>. Chaque ligne "
             "est JUSTE et complète : une égalité a ses deux membres, une équation est équilibrée, une unité suit "
             "chaque valeur. Tu n'écris que ce dont tu es sûr. Les $…$ ne s'écrivent QUE dans <tableau> : dans tes "
             "phrases, la formule se dit avec des mots (« t un demi égale ln deux sur lambda »).")
    texte += ("\nDESSIN — tu ne dessines JAMAIS toi-même (ni circuit, ni montage, ni axe, ni flèches en caractères). "
              "Deux lignes spéciales existent, UNE seule par tableau, juste sous le titre ; le dessin prend la moitié "
              "de l'écran : alors un titre de QUATRE mots au plus et TROIS lignes écrites au plus, de SIX mots ou "
              "d'UNE petite formule chacune (dix signes : pas de longue égalité à côté d'un dessin) :\n"
              "- il demande l'ALLURE d'une fonction (« la courbe de », « trace », « رسم ») : la DEUXIÈME ligne, DANS "
              "<tableau>, sans chevrons ni balise, est `courbe: f(x) = ln(x) sur [0 ; 6]` — une seule variable, des NOMBRES seulement (pas de lettre comme E, τ ou λ), un intervalle de "
              "14 unités au plus ; c'est l'écran qui calcule et trace les points.")
    schemas = [s for s in (schemas or ()) if s.get("id")][:3]
    if schemas:
        texte += ("\n- un schéma DÉJÀ dessiné montre ce qu'il demande : `schema: IDENTIFIANT`, avec l'un de ces "
                  "identifiants recopié tel quel, et seulement s'il montre vraiment SA question :\n"
                  + "\n".join(f"    {s['id']} — {s['titre']}" for s in schemas)
                  + "\n  Cette ligne est la DEUXIÈME, DANS <tableau>. Si l'un d'eux montre sa question, mets-le : un "
                  "dessin juste vaut mieux que trois lignes. Tu en parles alors en une phrase (« شوف le schéma… »). "
                  "Aucun autre identifiant n'existe.")
    else:
        texte += ("\n- aucun schéma prêt pour cette question : pas de ligne `schema:`, et ne dis pas « regarde le "
                  "schéma ».")
    return texte


_ARABE = re.compile(r"[\u0600-\u06FF]+")


_COUPES = (" : ", " ; ", ", ", " donc ", " d'où ", " car ", " avec ")


def _hors_parentheses(corps: str) -> list:
    """Les places des articulations (« : », virgule, « donc »…) qui ne sont pas dans une parenthèse ni un crochet."""
    places, niveau = [], 0
    for i, c in enumerate(corps):
        if c in "([{":
            niveau += 1
        elif c in ")]}":
            niveau = max(0, niveau - 1)
        elif niveau == 0 and i > 0 and any(corps.startswith(x, i) for x in _COUPES):
            places.append(i)
    return sorted(places, reverse=True)


def _ligne_entiere(x: str) -> str:
    """Une ligne de plus de dix mots serait coupée par la craie au dixième mot, avec « … » (« la myosine peut se … »).
    On la coupe plutôt à sa dernière articulation (« : », virgule, « donc »), jamais dans une parenthèse (« (1 ; 0) »
    devenait « (1 ») : ce qui reste est une idée entière."""
    from app.services.craie_courte import MAX_MOTS, compter_mots
    if compter_mots(x) <= MAX_MOTS:
        return x
    numero = re.match(r"\d+\s*[.)]\s+", x)
    tete, corps = (numero.group(0), x[numero.end():]) if numero else ("", x)
    for place in _hors_parentheses(corps):
        court = corps[:place].rstrip(" ,;:")
        if 3 <= compter_mots(court) <= MAX_MOTS and court.count("$") % 2 == 0:
            return tete + court
    return x


_DIVISION_FINALE = re.compile(r"^(.*?)((?:[A-Za-z][A-Za-z0-9]*(?:_\{?[A-Za-z0-9]+\}?)?|\[[^\]]+\]))\s*=\s*([^=/]+?)\s*/\s*"
                              r"([^=/]+?)\s*([.;]?)$")
_SIMPLE_POUR_L_ECRAN = re.compile(r"^[A-Za-z0-9_{}^+\-\s.,·×]+$")


def _sans_piege_d_ecran(x: str) -> str:
    """(12/12/2026, vu à l'écran : « τ = x_f / x_max = 10^(−pH) / C » s'affichait en LaTeX brut, en rouge.) L'écran
    empile « X = A / B » en fraction (`boardLines.tsx::formuleEnClair`) ; quand A ou B porte un exposant, un indice ou
    un signe qu'il met tel quel dans du texte, la formule casse. La barre devient alors « ∕ » : la ligne reste écrite
    en clair, lisible, sans fraction empilée."""
    if "$" in x or "\\" in x:
        return x
    m = _DIVISION_FINALE.match(x)
    if not m:
        return x

    def sur(t: str) -> bool:
        t = re.sub(r"^\((.*)\)$", r"\1", t.strip()).strip()
        simple = bool(_SIMPLE_POUR_L_ECRAN.match(t)) and not re.search(r"[A-Za-z]{4,}", t)
        return simple or not re.search(r"[\^_{}%#&~]", t)

    if sur(m.group(3)) and sur(m.group(4)):
        return x
    i = x.rfind("/")
    return x[:i] + "∕" + x[i + 1:]


_COMMANDE = re.compile(r"\\[a-zA-Z]+")
_LARGEUR_A_COTE_D_UN_DESSIN = 11


def _formule_trop_large(x: str) -> bool:
    """À côté d'un dessin la colonne écrite est étroite (135 px sur un téléphone en paysage) : un texte passe à la
    ligne, une formule non — elle serait coupée (vu : « lim 1/x = +∞ » coupé après le « + »)."""
    for f in re.findall(r"\$([^$]+)\$", x):
        nu = _COMMANDE.sub(lambda c: "" if c.group(0) in ("\\dfrac", "\\frac", "\\left", "\\right", "\\mathrm",
                                                         "\\text") else
                            "mmm" if c.group(0) in ("\\lim", "\\arg", "\\cos", "\\sin", "\\tan", "\\exp", "\\log")
                            else "m", f)
        if len(re.sub(r"[\s{}^_\\]", "", nu)) > _LARGEUR_A_COTE_D_UN_DESSIN:
            return True
    return False


_LIGNE_COURBE = re.compile(r"^\s*(?:courbe|graphe|graphique)\s*:", re.I)
_LIGNE_SCHEMA = re.compile(r"^\s*sch[ée]ma\s*:", re.I)


def tableau_en_ui(brut: str, schemas: Iterable[dict] = (), question: str = "") -> str:
    """Les lignes écrites par le tuteur dans <tableau>…</tableau> → le bloc <ui> show_board que la séance sait ouvrir.
    Le titre en jaune, les étapes numérotées par l'écran, une formule seule centrée, le résultat encadré en vert
    (charte des couleurs) ; une ligne en lettres arabes n'est pas écrite (le tableau s'écrit en français).

    Deux lignes se DESSINENT (`dessin_du_tuteur`) : « courbe: f(x) = … sur [a ; b] » (points calculés ici) et
    « schema: <id> » (un schéma du catalogue, parmi `schemas` proposés ce tour). Un seul dessin par tableau, posé
    sous le titre ; une ligne de dessin qu'on ne sait pas faire juste n'est ni tracée ni écrite."""
    import json as _json
    from app.services import dessin_du_tuteur
    corps = re.sub(r"</?tableau>", "\n", brut or "", flags=re.I)
    # (12/12/2026, rejeu) la ligne de dessin écrite après </tableau>, entre chevrons ou dans <montrer> :
    # « <courbe: f(x) = ln(x) sur [0 ; 6]> », « <montrer>courbe: …</montrer> » — c'est la même ligne
    corps = re.sub(r"</?montrer>", "\n", corps, flags=re.I)
    corps = re.sub(r"<\s*((?:courbe|graphe|graphique|sch[ée]ma)\s*:[^<>\n]*)>", r"\n\1\n", corps, flags=re.I)
    lignes = [re.sub(r"^[\s\-•*`]+", "", x).strip().rstrip("`").strip() for x in corps.splitlines()]
    lignes = [x for x in lignes if x]
    if not lignes:
        return ""
    courbes = [x for x in lignes if _LIGNE_COURBE.match(x)]
    choisis = [x for x in lignes if _LIGNE_SCHEMA.match(x)]
    lignes = [x for x in lignes if not _LIGNE_COURBE.match(x) and not _LIGNE_SCHEMA.match(x)]
    dessin = None
    for x in choisis:
        dessin = dessin or dessin_du_tuteur.ligne_schema(x, schemas)
    if dessin is None and courbes:
        dessin = dessin_du_tuteur.ligne_courbe(courbes)
    if dessin is None and lignes:
        # (12/12/2026, trois rejeux : le modèle n'écrit la ligne de dessin qu'une fois sur cinq.) La séance le pose
        # alors elle-même : la courbe de la fonction que l'élève demande de tracer, sinon le schéma le plus proche
        # de sa question — les deux sont justes par construction.
        dessin = dessin_du_tuteur.courbe_de_la_question(question)
        if dessin is None and schemas:
            dessin = dessin_du_tuteur.ligne_schema("schema: " + str(list(schemas)[0].get("id", "")), schemas)
    if not lignes:
        lignes = ["Schéma" if dessin and dessin["type"] == "schema" else "Courbe"] if dessin else []
    if not lignes:
        return ""
    titre = re.sub(r"^titre\s*:\s*", "", lignes[0], flags=re.I)
    titre = re.sub(r"\s{2,}", " ", _ARABE.sub(" ", titre)).strip(" :،,-")[:90] or "Réponse"
    # cinq lignes sous le titre, sans point final : la craie du mode libre garde six lignes de dix mots et coupe
    # une ligne à chaque « . » (`craie_courte`) ; trois seulement à côté d'un dessin (téléphone en paysage)
    reste = [_sans_piege_d_ecran(_ligne_entiere(x.rstrip(" ."))) for x in lignes[1:] if not _ARABE.search(x)]
    if dessin:
        reste = [x for x in reste if not _formule_trop_large(x)]
    reste = reste[:3 if dessin else 5]
    if not reste and not dessin:
        return ""
    contenu = [{"type": "title", "content": titre}]
    if dessin:
        contenu.append(dessin)
    for i, x in enumerate(reste):
        dernier = i == len(reste) - 1 and len(reste) > 1
        numero = re.match(r"\d+\s*[.)]\s+", x)
        seule = re.fullmatch(r"\$[^$]+\$", x)                 # une formule seule sur sa ligne
        if dernier and re.search(r"[=→⇌⟶≡≈]", x):
            ligne = {"type": "box", "content": x[numero.end():] if numero else x}      # le résultat, encadré
        elif numero:
            ligne = {"type": "step", "content": x[numero.end():]}      # l'écran met lui-même le numéro
        elif seule:
            ligne = {"type": "math", "content": x.strip("$").strip()}
        else:
            ligne = {"type": "text", "content": x}
        ligne["content"] = ligne["content"][:160]
        ligne["entiere"] = True                        # déjà une idée entière : la craie ne la recoupe pas
        contenu.append(ligne)
    return "<ui>" + _json.dumps({"actions": [{"type": "whiteboard", "action": "show_board",
                                               "payload": {"title": titre, "lines": contenu}}]},
                                ensure_ascii=False) + "</ui>"


def entree_pas_compris(question: str, essai: int = 1) -> str:
    """(11/12/2026, 93 tours simulés : 2 « ما فهمتش » sur 9 recevaient une autre explication de LEUR question.) Il dit
    qu'il n'a pas compris : la même chose, autrement — pas la diapositive relue, pas la suite, pas « لا، ماشي هكا »."""
    quoi = (f"ta réponse à sa question « {question.strip()[:160]} »" if question.strip()
            else "ce que tu viens d'expliquer")
    autrement = ("avec UN exemple de tous les jours" if essai <= 1 else
                 "avec UN exemple chiffré simple, calculé pas à pas" if essai == 2 else
                 "en DEUX phrases, l'essentiel seulement, avec les mots les plus simples")
    return (f"ENTRÉE : il dit qu'il n'a PAS COMPRIS {quoi}. Il ne s'est pas trompé : ne dis ni « لا » ni « ماشي هكا ». "
            f"Réexplique LA MÊME chose AUTREMENT ({autrement}), par un autre angle, en phrases courtes ; ne redis pas tes "
            "phrases d'avant, ne passe ni à une autre notion ni à la suite. Les mots techniques restent EN FRANÇAIS "
            "comme à l'écran (« le glucose », « les liaisons », jamais « الغلوكوز », « الروابط »).")


def _lire_qcm(q) -> Optional[dict]:
    """Le QCM de la diapositive (mode cours), s'il est complet : énoncé dit, choix, indice du bon choix."""
    if not isinstance(q, dict) or q.get("type") != "qcm":
        return None
    options = [str(o) for o in (q.get("options") or []) if str(o).strip()]
    bon = q.get("correct")
    if len(options) < 2 or not isinstance(bon, int) or not 0 <= bon < len(options):
        return None
    return {"enonce": re.sub(r":\s*,\s*", ": ", str(q.get("enonce_dit") or q.get("prompt") or "")).strip(), "ecrit": str(q.get("prompt") or ""),
            "options": options, "correct": bon}


# ── Le dossier de l'élève, lu et écrit comme le mode cours (09/12/2026, l'utilisateur : « câbler avec les compétences
#    des cours une fois compris, et avec tous les autres modes ») ───────────────────────────────────────────────────

def _essais_du_qcm(evenements, d: dict) -> list:
    return [e for e in evenements if e.get("deck_id") == d["deck_id"] and e.get("slide_id") == d["id"]
            and e.get("cle", "q") == "q" and e.get("correct") is not None and not e.get("passee")]


def qcm_deja_reussi(evenements, d: dict) -> bool:
    """Le QCM de cette diapositive a déjà reçu une réponse juste (mode cours ou mode libre) : on ne le repose pas."""
    return any(e.get("correct") is True for e in _essais_du_qcm(evenements, d))


def evenement_qcm(d: dict, qcm: dict, reponse: str, juste: bool, evenements) -> dict:
    """La réponse au QCM de la diapositive, écrite au suivi SOUS LA MÊME CLÉ que le mode cours (diapositive, « q ») :
    la compétence du cours devient évaluée, le mode cours voit la question faite. L'essai suit ceux déjà faits : juste
    après deux essais faux en cours = « partiel », pas « acquis »."""
    return {"deck_id": d["deck_id"], "slide_id": d["id"], "slide_title": d["titre"], "cle": "q", "type": "qcm",
            "competence_ids": [d["competence"]] if d.get("competence") else [],
            "methodes": {"visuel": "simulation" if d.get("figure") else "aucun", "tuteur_a_montre": 1, "libre": True},
            "enonce": str(qcm.get("ecrit") or qcm.get("enonce") or "")[:300], "reponse": str(reponse or "")[:300],
            "correct": bool(juste), "tentative": min(5, len(_essais_du_qcm(evenements, d)) + 1), "mode": "libre"}


def statut_de_la_competence(evenements, d: dict) -> str:
    """acquis / partiel / non_acquis / non_evalue : l'état de la compétence de la diapositive, tous modes confondus."""
    try:
        from app.services import suivi_acquis
        deck = suivi_acquis.charger_deck(d["deck_id"])
        if not deck or not d.get("competence"):
            return "non_evalue"
        b = suivi_acquis.bilan([e for e in evenements if e.get("deck_id") == d["deck_id"]], deck)
        return next((c["statut"] for c in b["competences"] if c["id"] == d["competence"]), "non_evalue")
    except Exception:  # noqa: BLE001
        return "non_evalue"


def entree_selon_le_dossier(statut: str) -> str:
    """Ce que le dossier de l'élève change à l'entrée dans une notion (une phrase de consigne, ou "")."""
    if statut == "non_acquis":
        return (" DOSSIER : il s'est trompé sur cette notion (cours ou exercice). Dis-le en UNE phrase douce (« هاد "
                "la notion بقات فيها شوية ديال الصعوبة، غادي نعاودوها بشوية »), puis explique PLUS SIMPLEMENT, avec un "
                "exemple de tous les jours.")
    if statut == "partiel":
        return (" DOSSIER : il a réussi cette notion à moitié (juste au deuxième essai). Insiste sur le point qui piège, "
                "en une phrase.")
    if statut == "acquis":
        return (" DOSSIER : il a déjà réussi cette notion. Va vite : rappelle l'essentiel en deux phrases, sans tout "
                "réexpliquer.")
    return ""


def _plat(t: str) -> str:
    return re.sub(r"[\s$\\{}.,;:!?؟،«»\"'’()]+", "", (t or "").lower())


def verdict_qcm(qcm: dict, reponse: str) -> Optional[bool]:
    """True / False quand la réponse de l'élève est l'un des choix (ou sa lettre) ; None sinon (le tuteur juge)."""
    r = _plat(reponse)
    r = re.sub(r"^(?:maréponse|réponse|جوابي|الجواب)(?:est|هو)?", "", r)
    if not r:
        return None
    plats = [_plat(o) for o in qcm["options"]]
    if r in plats:
        return plats.index(r) == qcm["correct"]
    if len(r) == 1 and r in "abcde"[:len(plats)]:
        return "abcde".index(r) == qcm["correct"]
    dedans = [i for i, o in enumerate(plats) if o and (o in r or (len(r) >= 4 and r in o))]
    if len(dedans) == 1:
        return dedans[0] == qcm["correct"]
    return None


# (12/12/2026, rejeu : à « كيفاش كتجي la courbe ديال uC ف la charge » le tuteur commençait par « لا، … », comme
# s'il corrigeait l'élève.) Une question OUVERTE (comment, pourquoi, c'est quoi, explique, trace) ne propose aucune
# réponse : il n'y a rien à nier. Une question fermée (« ياك … ؟ », « واش … ؟ ») peut recevoir « لا ».
_OUVERTE = re.compile(r"كيفاش|كفاش|شنو|شنا|اشنو|أشنو|علاش|فين|فوقاش|شحال|اشمن|شرح|فسر|رسم|عطيني|بغيت نفهم"
                      r"|\bcomment\b|\bpourquoi\b|c'est quoi|qu'est[- ]ce|\bexplique|\btrace[rz]?\b|\bdessine", re.I)
_FERMEE = re.compile(r"ياك|واش|صحيح|بصح|est[- ]ce que|n'est[- ]ce pas|c'est (?:vrai|juste|correct|faux)", re.I)
_NON_EN_TETE = re.compile(r"^((?:\s*<eval>[^<]*</eval>)?\s*)لا\s*[،,.!:]\s*")


def question_ouverte(question: str) -> bool:
    """Il demande une explication, sans proposer de réponse : le tuteur n'a rien à nier."""
    q = question or ""
    return bool(_OUVERTE.search(q)) and not _FERMEE.search(q)


def bloc_explication(diapo: dict, apres: Optional[dict], entree: str = "", qcm: bool = False,
                     question: str = "", hors_diapo: bool = False, tableau: str = "",
                     schemas: Iterable[dict] = ()) -> str:
    """Le tour où le tuteur explique UNE diapositive : sa figure est ouverte, aucune question orale, puis le QCM de la
    diapositive (si elle en a un) ou la proposition de passer à la suivante.

    (11/12/2026, 93 tours simulés : une vingtaine de questions du programme restées sans réponse.) `question` : l'élève
    a posé une question précise — le tuteur y répond D'ABORD, la diapositive vient en appui. `hors_diapo` : la séance
    n'a trouvé aucune diapositive qui porte les mots de sa question (elle a gardé celle ouverte, ou pris la première
    de la notion) ; le tuteur répond alors avec le programme du bac, sans se limiter au texte de la diapositive, et
    sans jamais dire que la question « n'est pas de la leçon »."""
    if question:
        lignes = [
            # (12/12/2026, rejeu : « رسم ليا la courbe ديال f(x) = x² − 4x + 3 » — le tuteur expliquait « Le miroir
            # y = x », le titre de la diapositive ouverte faute de mieux.) Hors diapositive, son titre n'est pas donné.
            (f"## RÉPONSE À SA QUESTION — cours « {diapo['deck_titre']} » (aucune diapositive ne porte sa question : "
             "tu ne présentes NI une diapositive NI un autre sujet du cours)"
             if hors_diapo and tableau == "oui" else
             f"## ÉTAPE DU COURS — « {diapo['deck_titre']} », diapositive {diapo['rang'] + 1}/{diapo['total']} : "
             f"« {diapo['titre']} »"),
            f"L'élève a posé une question : « {question.strip()[:200]} ». Tu es le prof particulier : réponds D'ABORD à "
            "CETTE question, juste et précis, en DEUX à QUATRE phrases, avec les notations du bac (la règle ou la "
            "formule du programme, puis un exemple court). Ta PREMIÈRE phrase donne déjà la réponse à ce qu'il "
            "demande, avec SES mots (il demande « le sens d'évolution » : tu donnes la règle du sens d'évolution ; il "
            "demande d'où vient un nombre : tu dis d'où il vient), pas une notion voisine. "
            + ("Sa question ne propose aucune réponse : tu ne commences JAMAIS par « لا » ni par une correction, tu "
               "commences par la réponse. " if question_ouverte(question) else
               "S'il affirme quelque chose de faux (« ياك … ؟ »), dis clairement que c'est faux et donne la bonne "
               "règle. ")
            + "Tu ne poses AUCUNE question de vérification "
            "(ni « شنو… ؟ », ni « علاش… ؟ », ni « واش فهمتي؟ ») : cette règle remplace toute consigne « finir par une "
            "question ».",
            "Ne dis JAMAIS que sa question « n'est pas de la leçon », « ماشي من الدرس », « ماشي ديال هاد الدرس », ni « on en "
            "parlera plus tard », ni « ماشي فهاد الشريحة » : c'est la séance qui a choisi la diapositive, pas lui.",
        ]
        if hors_diapo:
            lignes.append("La diapositive ouverte ne porte PAS les mots de sa question : ne la lis pas, ne la résume pas. "
                          "Tu peux t'appuyer sur sa figure en UNE phrase si elle aide vraiment ; sinon n'en parle pas.")
            lignes.append("FIABLE : seulement ce qui est au programme de 2e bac sciences physiques (notations et résultats "
                          "du cours). Tu n'inventes NI année de bac, NI valeur d'expérience ; une valeur dont tu n'es pas "
                          "sûr, tu ne la donnes pas. Tu ne rapproches jamais sa question d'une notion d'une AUTRE matière.")
        else:
            lignes.append("Ensuite, montre sur la diapositive ce qui répond à sa question, avec ses mots à elle (trois "
                          "phrases au plus).")
            lignes.append("FIABLE : hors de la réponse à sa question, tu ne dis que ce qui est écrit plus bas (ce que dit "
                          "le prof, à retenir). Tu n'inventes NI exemple chiffré, NI expérience, NI année de bac ; tu ne "
                          "renverses jamais une phrase (qui produit, qui consomme ; avant, après).")
    else:
        lignes = [
            f"## ÉTAPE DU COURS — « {diapo['deck_titre']} », diapositive {diapo['rang'] + 1}/{diapo['total']} : "
            f"« {diapo['titre']} »",
            "Tu es le prof particulier : tu EXPLIQUES cette diapositive-là (pas une autre, pas la suite que tu avais "
            "annoncée), en CINQ phrases au plus, avec ses mots et dans son ordre, sans rien ajouter hors du programme. Tu "
            "ne poses AUCUNE question de vérification "
            "(ni « شنو… ؟ », ni « علاش… ؟ », ni « واش فهمتي؟ ») : cette règle remplace toute consigne « finir par une "
            "question ».",
        ]
        lignes.append("FIABLE : tu ne dis que ce qui est écrit plus bas (ce que dit le prof, à retenir). Tu n'inventes NI exemple "
                      "chiffré, NI expérience, NI année de bac, NI propriété en plus ; tu ne renverses jamais une phrase "
                      "(qui produit, qui consomme ; avant, après). Si tu reformules, garde les conditions (« k ≠ 0 », « si "
                      "f(a) existe », « sans dioxygène »).")
    if entree:
        lignes.append(entree)
    if tableau:
        lignes.append(consigne_tableau(si_besoin=tableau == "si_besoin", schemas=schemas))
        if diapo["figure"] and tableau != "oui":          # ton tableau remplace la figure : elle n'est pas décrite
            lignes.append(f"Figure à l'écran : « {diapo['legende']} ». Pas de <montrer>, pas d'autre figure.")
        elif diapo["figure"]:
            lignes.append("Pas de <montrer>, pas d'autre figure que celle de ton tableau.")
    elif diapo["figure"]:
        lignes.append(f"Figure (déjà à l'écran, c'est la SEULE figure de ce tour : pas de <montrer>, pas de tableau "
                      f"<ui>) : « {diapo['legende']} ». Nomme ce que tu montres dessus.")
    if tableau == "oui":
        pass                                   # la diapositive ne répond pas : son texte ferait répondre à côté
    elif diapo["points"]:
        lignes.append("Ce que la diapositive fait voir : " + " ; ".join(diapo["points"]) + ".")
    if diapo.get("gestes") and tableau != "oui":
        lignes.append(bloc_gestes(diapo))
    if diapo["parle"] and tableau != "oui":
        lignes.append(f"Ce que dit le prof du mode cours (ses questions à lui ne se reprennent pas) : « {diapo['parle']} »")
    if diapo["trace"] and tableau != "oui":
        lignes.append(f"À retenir : « {diapo['trace']} »")
    if question:
        lignes.append("Ne dis jamais « la diapositive », ni son numéro, ni « الدرس الجاي » : tu parles du contenu.")
    else:
        lignes.append("La diapositive d'avant est FINIE : ne la répète pas, ne reviens pas sur une question d'avant. Ne dis "
                      "jamais « la diapositive », ni son numéro, ni « الدرس الجاي » : tu parles du contenu.")
    q = diapo.get("qcm") if qcm else None
    if q:
        lignes.append("FIN DU TOUR — tu t'arrêtes après l'explication. La séance pose elle-même le QCM de la diapositive "
                      f"(« {q['ecrit'] or q['enonce']} ») : ton explication donne ce qu'il faut pour y répondre, SANS traiter "
                      f"ce cas précis ni dire « {q['options'][q['correct']]} ». N'écris aucune question.")
    else:
        lignes.append("FIN DU TOUR — tu t'arrêtes après l'explication : aucune question, pas de « نكملو؟ », pas d'annonce "
                      "de la suite. La séance ajoute elle-même la phrase de fin.")
    return "\n".join(lignes)


def bloc_retour_qcm(diapo: dict, qcm: dict, reponse: str, juste: Optional[bool], apres: Optional[dict]) -> str:
    """Le tour d'après un QCM : le verdict, la raison, puis la proposition de continuer. Rien de nouveau à l'écran."""
    bonne = qcm["options"][qcm["correct"]]
    if juste is True:
        verdict = f"Sa réponse « {reponse[:80]} » est JUSTE. Dis-le en une phrase (« مزيان، صحيح » + la raison)."
    elif juste is False:
        verdict = (f"Sa réponse « {reponse[:80]} » est FAUSSE ; la bonne est « {bonne} ». Corrige en deux phrases : "
                   "« لا » court, puis la raison avec « حيت ».")
    else:
        verdict = (f"Il a répondu « {reponse[:80]} » au QCM « {qcm['ecrit'] or qcm['enonce']} » ; la bonne réponse est "
                   f"« {bonne} ». Juge sa réponse en une ou deux phrases.")
    fin = "Puis tu t'arrêtes : aucune question, pas de « نكملو؟ » (la séance ajoute la phrase de fin)."
    return "\n".join([
        f"## RETOUR SUR LE QCM — « {diapo['titre']} »", verdict, fin,
        "Ne repose PAS ce QCM ni aucune autre question ; pas de <reponse_tableau>, pas de <montrer>, pas de tableau "
        "<ui> : la figure reste à l'écran."])


CHOIX_EXERCICE = ("نديرو exercice", "نكملو الدرس")


def bloc_proposer_exercice(notion: dict, exercice: dict, apres: Optional[dict]) -> str:
    """La notion est finie : le tuteur propose l'exercice (jamais ouvert par cet élève), ou de continuer."""
    quoi = (f"un exercice du bac ({exercice['titre']})" if exercice.get("national")
            else f"l'exercice « {exercice['titre']} »")
    lignes = [
        f"## NOTION TERMINÉE — « {notion.get('label', '')} » ({quoi} est prêt, jamais fait par lui)",
        "Ce tour, tu n'expliques RIEN, tu ne commences PAS la diapositive suivante. Tu dis EXACTEMENT ces deux phrases, "
        "et rien d'autre : « مزيان، سالينا هاد la notion. بغيتي نديرو "
        + ("exercice ديال le bac" if exercice.get("national") else "واحد l'exercice")
        + " عليها باش نتأكدو، ولا نكملو الدرس؟ »",
        "Aucune balise (la carte des deux choix s'ouvre toute seule).",
    ]
    return "\n".join(lignes)


def bloc_ouvrir_exercice(exercice: dict) -> str:
    if exercice.get("national"):
        return ("## EXERCICE ACCEPTÉ — tu dis EXACTEMENT : « واخا، ها هو exercice ديال le bac. خدمو ف le cahier، وأنا هنا إلا "
                f"حصلتي. » puis <exam_exercise>{exercice['requete']}</exam_exercise>. Rien d'autre.")
    return ("## EXERCICE ACCEPTÉ — tu dis EXACTEMENT : « واخا، ها هو l'exercice. خدمو ف le cahier، وأنا هنا إلا حصلتي. » "
            "L'exercice s'ouvre tout seul : aucune balise, pas d'énoncé, pas de réponse, pas de question.")


def bloc_reprise_exercice(resultat: str, pertes: list, i: int, essais: int) -> str:
    """Après l'exercice : le point perdu n° i est corrigé (essais = 0) ou réexpliqué autrement (essais ≥ 1)."""
    comment = ("Donne la CORRECTION de ce point, pas à pas (trois à cinq phrases), puis la règle à retenir."
               if essais == 0 else
               f"Il n'a pas encore compris (essai {essais + 1}) : réexplique ce point AUTREMENT — un autre exemple, plus "
               "simple, plus concret — sans répéter tes phrases d'avant.")
    return "@".join([
        f"## APRÈS L'EXERCICE — {resultat}.",
        f"Point à reprendre {i + 1}/{len(pertes)} : « {pertes[i]} ».",
        comment,
        "Puis tu t'arrêtes : aucune question (la séance ajoute « واضح دابا؟ »). Pas de nouvel exercice, pas de "
        "<exercice>, pas de <montrer>, pas de QCM.",
    ]).replace("@", "\n")


def bloc_exercice_reussi(resultat: str) -> str:
    return "@".join([
        f"## APRÈS L'EXERCICE — {resultat}.",
        "Il n'a perdu aucun point. En deux phrases : félicite-le sur ce qu'il a réussi précisément, dis que c'est "
        "noté dans sa progression, puis propose la suite du cours (« نكملو؟ »). Aucune autre question.",
    ]).replace("@", "\n")


#: un morceau qui peut encore devenir une faute connue (data/lexique_ia.json) : on attend la suite avant de le montrer.
#: Le dernier mot arabe attend aussi : « الفيز » + « ياء » arrivent en deux jetons.
_EN_SUSPENS = re.compile(r"(?:\[[^\]\n]{0,70}|الدرجة(?:\s+هي)?\s*\$?\s*(?:\d+\s*[ء-ي]*|[fxy]\s*|l'?[ée]?\w*)?|(?:[ء-ي]\s+)?\b(?:mn|f)\s*(?:[ء-ي]{0,20}|l\w{0,3})|"
                         r"[A-Za-zÀ-ɏʿ]{1,14}|[ء-ي\u064b-\u0652\u0670\u0671]{1,20})$", re.I)


async def flux_retouche(flux):
    """Le flux du modèle, retouché au fil de l'eau (services/lexique_ia.py) : seul un morceau encore ambigu attend."""
    from app.services.lexique_ia import retoucher
    reste = ""
    async for jeton in flux:
        reste += jeton
        m = _EN_SUSPENS.search(reste)
        pret, garde = (reste[:m.start()], reste[m.start():]) if m else (reste, "")
        if pret:
            yield retoucher(pret)
        reste = garde
    if reste:
        yield retoucher(reste)


def replique_proposer_exercice(exercice: dict, suite: Optional[dict] = None) -> str:
    """Dite telle quelle, sans le modèle : la notion est finie, l'exercice ou la suite du cours."""
    quoi = "exercice ديال le bac" if exercice.get("national") else "واحد l'exercice"
    if suite:
        # (16/12/2026) le tour d'avant promettait « نكملو ل Élongation؟ » : sa promesse reste dite
        titre = fin_du_tour("explique", None, suite, None).removeprefix("نكملو ل ").rstrip("؟")
        return (f"<eval>aucune</eval>\nمزيان، سالينا هاد la notion. قبل ما ندوزو ل {titre}، بغيتي نديرو {quoi} باش نتأكدو، "
                "ولا نكملو الدرس؟")
    return f"<eval>aucune</eval>\nمزيان، سالينا هاد la notion. بغيتي نديرو {quoi} عليها باش نتأكدو، ولا نكملو الدرس؟"


def replique_ouvrir_exercice(exercice: dict) -> str:
    if exercice.get("national"):
        return ("<eval>aucune</eval>\nواخا، ها هو exercice ديال le bac. خدمو ف le cahier، وأنا هنا إلا حصلتي. "
                f"<exam_exercise>{exercice['requete']}</exam_exercise>")
    return "<eval>aucune</eval>\nواخا، ها هو l'exercice. خدمو ف le cahier، وأنا هنا إلا حصلتي."


def replique_exercice_demande(exercice: dict, du_bac: bool) -> str:
    """L'élève demande un exercice : il s'ouvre, annoncé pour ce qu'il est (du national, ou « comme le bac »)."""
    if exercice.get("national"):
        return ("<eval>aucune</eval>\nواخا، ها هو exercice ديال le national " + str(exercice.get("titre") or "")
                + ". خدمو ف le cahier، وأنا هنا إلا حصلتي. "
                + f"<exam_exercise>{exercice['requete']}</exam_exercise>")
    if du_bac:
        return ("<eval>aucune</eval>\nما لقيتش دابا exercice ديال le national على هادشي ما درتيهش. ها واحد l'exercice بحال "
                "ديال le bac. خدمو ف le cahier، وأنا هنا إلا حصلتي.")
    return "<eval>aucune</eval>\nواخا، ها هو l'exercice. خدمو ف le cahier، وأنا هنا إلا حصلتي."


def veut_un_exercice(demande: str) -> bool:
    """Il DEMANDE un exercice (« عطيني exercice », « un exercice du bac »), pas « j'ai fermé l'exercice »."""
    from app.services import banque_exercices
    d = demande or ""
    if not banque_exercices._DEMANDE.search(d) or banque_exercices.fermeture(d):
        return False
    return bool(re.search(r"عطيني|بغيت|بغيتي|نديرو|donne|donnez|veux|voudrais|propose|entra[iî]ne|teste|un exercice|"
                          r"واحد (?:ال)?تمرين|exercice (?:ديال|على|sur|du|de)|تمرين (?:على|ف)|اختبرني|جربني", d, re.I))


_MOTS_D_EXERCICE = ("exercice exercices exo type bac national examen comme donne donner donnez moi un une de du des le la les "
                    "sur avec correction veux voudrais عطيني بغيت تمرين تمارين ديال على واحد شي الباك باك وطني امتحان")


def notion_de_l_exercice(demande: str, trouvee: Optional[dict], diapo: Optional[dict]) -> Optional[dict]:
    """La notion de l'exercice demandé : celle du cours ouvert, sauf si la demande nomme elle-même une autre notion
    (deux mots au moins du cours trouvé, une fois retirés les mots de la demande d'exercice)."""
    ouverte = competence_du_cours(diapo) if diapo else None
    if not ouverte:
        return trouvee
    if not trouvee or trouvee.get("deck_id") == ouverte.get("deck_id"):
        return trouvee if trouvee and trouvee.get("deck_id") == ouverte.get("deck_id") and len(
            (banque.mots(demande or "") - banque.mots(_MOTS_D_EXERCICE))
            & banque.mots(str(trouvee.get("label") or ""))) >= 1 else ouverte
    m = banque.mots(demande or "") - banque.mots(_MOTS_D_EXERCICE)
    cible = banque.mots(f"{trouvee.get('deck_titre', '')} {trouvee.get('label', '')}")
    ici = banque.mots(" ".join(f"{d['titre']} {d['trace']}" for d in diapos_du_cours(ouverte["deck_id"])))
    communs = m & cible
    # deux mots du cours trouvé, ou un seul mot long qui n'existe pas dans le cours ouvert (« la mitose »)
    nomme = len(communs) >= 2 or any(len(w) >= 6 and w not in ici for w in communs)
    return trouvee if nomme else ouverte


def du_bac(demande: str) -> bool:
    d = (demande or "").lower()
    return bool(re.search(r"\bbac\b|باك|national|وطني|examen|امتحان", d)) and not re.search(r"بحال|comme", d)


def replique_hors_programme() -> str:
    return ("<eval>aucune</eval>\nهادشي اللي سولتي عليه ماشي ف le programme ديال deuxième bac، وما كيطيحش ف l'examen "
            "national. ما نضيعوش فيه الوقت. شنو بغيتي نراجعو من الدرس؟")


#: Il demande d'aller ailleurs : « je veux passer à… », « ndozo la physique », « نمشيو ل… », « on fait… »
_ALLER = re.compile(r"passer|passe|passons|je veux|j'veux|on fait|on va|faisons|allons|change|ndoz|ndouz|nmchi|bghit|"
                    r"ندوز|دوز|نمشيو|نمشي|سير|بغيت|بغينا|نديرو|نبداو|بدل|نبدلو|ورّيني|وريني|رجع|نرجعو", re.I)


def veut_changer(demande: str, vers: Optional[dict] = None) -> bool:
    """(09/12/2026, prod) « je veux passer au physique les ondes lumineuses », « non ndozo la physique » : refusés trois
    fois, le tuteur restait en SVT ; seul « شرح لينا … » passait. Toute phrase qui demande d'aller ailleurs, nomme une
    autre matière, ou nomme en deux mots le cours trouvé, fait changer de cours."""
    d = demande or ""
    if fiche_libre.nouvelle_question(d) or fiche_libre.formule_comme_une_demande(d):
        return True
    if fiche_libre.matiere_nommee(d) or fiche_libre._CHANGEMENT_DE_SUJET.search(d) or _ALLER.search(d):
        return True
    if vers:
        m = banque.mots(d)
        cible = banque.mots(f"{vers.get('deck_titre', '')} {vers.get('label', '')}")
        return len(m & cible) >= 2
    return False


#: Il demande de REVENIR à un cours quitté : « رجع ل la glycolyse », « نرجعو ل les suites », « on revient à… »
_REVENIR = re.compile(r"رجع|نرجع|revenir|revenons|reviens|revient|retourn|retour|n?rj[e3]", re.I)


def veut_revenir(demande: str) -> bool:
    return bool(_REVENIR.search(demande or ""))


def reprise_du_cours(quittee: Optional[dict], faites: Iterable[str] = ()) -> Optional[dict]:
    """(09/12/2026, simulé 2 fois sur 2) « رجع ل la glycolyse » après un détour par un autre cours rouvrait la
    première diapositive de la glycolyse, déjà expliquée. Il revient : la séance reprend à la diapositive qui SUIT
    celle qu'il a quittée, pas encore faite ; au bout du cours, celle qu'il a quittée."""
    if not quittee:
        return None
    return suivante(quittee, faites) or quittee


def veut_une_autre_matiere(demande: str) -> bool:
    """Il demande à changer de matière sans dire laquelle."""
    d = (demande or "").lower()
    return bool(re.search(r"autre mati[eè]re|changer? (?:de|la) mati[eè]re|مادة (?:أ|ا)خرى|مادة خرى|نبدلو المادة|بدل المادة", d)) \
        and not fiche_libre.matiere_nommee(demande or "")


def replique_quelle_matiere() -> str:
    return ("<eval>aucune</eval>\nواخا، بطبيعة الحال. شمن مادة بغيتي : les maths، la physique، la chimie ولا la SVT؟ "
            "ولا قول ليا السمية ديال الدرس.")


def replique_exercice_ferme() -> str:
    return "<eval>aucune</eval>" + chr(10) + "ماشي مشكل. نكملو الدرس، ولا بغيتي exercice آخر؟"


_SALUT = re.compile(r"^[\s،,.!]*(?:(?:ال)?سلام(?: عليكم)?|salut|bonjour|bonsoir|salam|slm|cc|coucou|hello|أهلا|اهلا|مرحبا)"
                     r"(?:\s+(?:أستاذ|استاذ|prof|monsieur|عليكم))?[\s،,.!]*$", re.I)
_FINI = re.compile(r"^[\s،,.!]*(?:ساليت|سالينا|كملت|كملتو|درتو|j'ai\s+(?:fini|termin[ée]+)|fini|termin[ée]+|c'est\s+(?:fait|fini|bon))"
                    r"(?:\s+\S+){0,3}[\s،,.!]*$", re.I)


def est_un_salut(demande: str) -> bool:
    return bool(_SALUT.match(demande or ""))


_INQUIET = re.compile(
    r"(?:ن|غن|كن|ت)?(?:نجح|نجحو|ننجح|ننجحو)(?![ء-ي])|خايف|خايفة|مقلق|مقلقة|مضغوط|فات(?:ني)? (?:ليا )?الحال|"
    r"\b(?:réussir|reussir|avoir|rater|peur d[ue]|stress\w*|angoiss\w*)\b.{0,20}\b(?:bac|examen|national)\b|\bstress[ée]e?\b", re.I)


def est_inquiet(demande: str) -> bool:
    """« واش نقدر ننجح ف الباك ؟ », « خايف من الوطني » : il parle de lui, pas du cours ouvert."""
    d = (demande or "").strip()
    return len(d.split()) <= 12 and bool(_INQUIET.search(d))


def replique_inquiet() -> str:
    """(17/12/2026, simulé) le modèle répondait « إيوا، نقدر ننجحو » puis récitait la page ouverte. Le
    chemin, et un premier pas tout de suite."""
    return ("<eval>aucune</eval>\nإيه، تقدر تنجح، وماشي بوحدك. "
            "الباك كيتوجد بشوية كل نهار: ندوزو le cours، من بعد un exercice، ومن بعد des questions ديال الوطني. "
            "قول ليا شنو la matière اللي كتخلعك أكثر، ونبداو بيها دابا.")


def replique_salut() -> str:
    """Il redit bonjour après l'accueil : pas un deuxième accueil du modèle, la question tout de suite."""
    return ("<eval>aucune</eval>\nأهلا. قول ليا شنو بغيتي نراجعو اليوم: la physique، la chimie، les maths ولا SVT؟ "
            "ولا سولني نيشان على أي حاجة ف الدرس.")


_FERME = re.compile(r"(?:ferm[ée]+|سديت|سدّيت|سدينا)\b.{0,20}(?:exercice|examen|تمرين|امتحان)", re.I)


def dit_avoir_ferme(demande: str) -> bool:
    """« j'ai fermé l'exercice sans le faire », tapé à la main (la phrase du bouton porte le titre de l'exercice) :
    simulé le 09/12, « fermé » ouvrait « On ferme K » du dipôle RL et un autre exercice."""
    d = demande or ""
    return bool(_FERME.search(d)) and len(d.split()) <= 12


def dit_avoir_fini(demande: str) -> bool:
    """« ساليت », « j'ai fini » : il dit avoir fini l'exercice ouvert."""
    return bool(_FINI.match(demande or ""))


def replique_exercice_sans_reponse() -> str:
    """(09/12/2026, profils) « ساليت » alors qu'aucune réponse n'est arrivée de l'exercice : le modèle répondait
    « لا، ماشي ساليت » et réexpliquait la diapositive."""
    return ("<eval>aucune</eval>\nمزيان. ما وصلوش ليا الأجوبة ديالك ف l'exercice. كتب كل جواب ف البلاصة ديالو باش "
            "نصححو ليك، وإلا حصلتي ف شي سؤال قولها ليا ونشرحها.")


_SUR_LA_DIAPO = re.compile(r"^[\s،,.!؟?]*(?:و\s*)?(?:علاش|كيفاش|كيفاه|شنو يعني|يعني شنو|شنو المعنى|عطيني مثال|عطيني (?:شي )?exemple|"
                           r"مثال|مثلا|exemple|un exemple|pourquoi|comment|c'est[- ]à[- ]dire|زيد شرح|شرح كثر|شرح أكثر|وضح|"
                           r"بسط|بسطها|ما فهمتش علاش|علاش هكا|كيفاش هكا)(?:\s+(?:ليا|هادشي|هاد الشي|هادي|هكا|ça|cela))?"
                           r"[\s،,.!؟?]*$", re.I)


def question_sur_la_diapo(demande: str) -> bool:
    """« علاش؟ », « عطيني مثال », « كيفاش؟ » : une question qui ne nomme rien — elle porte sur ce qui est à l'écran
    (audit du 09/12 : vingt-sept de ces questions sortaient du cours particulier)."""
    return bool(_SUR_LA_DIAPO.match(demande or ""))


def diapo_par_titre(demande: str) -> Optional[dict]:
    """La diapositive dont le TITRE est repris par la demande (au moins deux mots, et les deux tiers du titre),
    dans n'importe quel cours : le filet quand aucune notion n'a été reconnue."""
    m = banque.mots(demande or "")
    if len(m) < 2:
        return None
    meilleur, note = None, 0.0
    for c in sorted({str(c.get("deck_id")) for c in fiche_libre.competences() if c.get("deck_id")}):
        for d in diapos_du_cours(c):
            t = banque.mots(d["titre"])
            if len(t) < 2 or not d["competence"]:
                continue
            communs = len(t & m)
            if communs >= 2 and communs / len(t) >= 0.66 and communs / len(t) + communs > note:
                meilleur, note = d, communs / len(t) + communs
    return meilleur


def replique_pas_reconnu() -> str:
    return ("<eval>aucune</eval>\nما عرفتش مزيان على أي درس كتسول. قول ليا السمية ديال الدرس ولا la notion، وأنا نشرحها ليك.")


def replique_proposer_notion(comp: dict) -> str:
    """Il ne dit pas ce qu'il veut : le tuteur PROPOSE une notion de son profil, sans rien ouvrir."""
    label = str(comp.get("label") or "")
    label = label if len(label) <= 60 else label[:59].rsplit(" ", 1)[0] + "…"
    return (f"<eval>aucune</eval>\nنقدرو نبداو ب « {label} » ف الدرس ديال {comp.get('deck_titre') or ''}. نبداو بيها، ولا قول "
            "ليا شنو بغيتي نراجعو؟")


def entree_rappel(quand: str, suite: Optional[dict]) -> tuple[str, str]:
    """(09/12/2026, l'utilisateur : « une notion déjà expliquée, et après un jour il revient expliquer la même »)
    La diapositive lui a déjà été expliquée : (la phrase dite d'abord par la séance, la consigne du tour)."""
    debut = f"هادي راه شفناها {quand}، نديرو ليها غير rappel صغير."
    consigne = ("ENTRÉE : RAPPEL. Cette diapositive lui a DÉJÀ été expliquée. La séance a déjà dit « " + debut + " » : ne "
                "le redis pas. Donne seulement l'ESSENTIEL en DEUX phrases (la définition ou la règle, puis le piège), "
                "sans refaire toute l'explication ni l'exemple.")
    return debut, consigne


def replique_quel_cours() -> str:
    return "<eval>aucune</eval>\nقول ليا السمية ديال الدرس اللي بغيتي نراجعو، ولا سولني على شي حاجة فيه."


def notion_finie(diapo: dict, faites: Iterable[str]) -> bool:
    """Il ne reste aucune diapositive de la notion à voir dans le cours."""
    faites = set(faites) | {diapo["id"]}
    return not any(d["competence"] == diapo["competence"] and d["id"] not in faites
                   for d in diapos_du_cours(diapo["deck_id"]))


def veut_l_exercice(demande: str) -> bool:
    d = (demande or "").lower()
    return bool(re.search(r"exerci|تمرين|تمارين|exo\b|entra[iî]n", d)) or (
        accepte_la_suite(demande) and not re.search(r"نكملو|كمل|الدرس|suite|suivant|continu", d))


#: La dernière ligne de la consigne, à la place de « figure, idée, question ».
RAPPEL = {
    "explique": ("RAPPEL FINAL : tu expliques la diapositive du bloc « CE TOUR » en cinq phrases au plus, sans aucune "
                 "phrase interrogative. "),
    "retour_qcm": "RAPPEL FINAL : le verdict du QCM et sa raison, en trois phrases au plus ; aucune question. ",
    "propose_exercice": "RAPPEL FINAL : deux phrases, puis la balise <reponse_tableau> donnée ; rien d'ouvert. ",
    "ouvre_exercice": "RAPPEL FINAL : une phrase, puis la balise de l'exercice ; rien d'autre. ",
    "retour_exercice": ("RAPPEL FINAL : tu reprends le point de l'exercice donné dans « APRÈS L'EXERCICE », et lui "
                        "seul ; aucune question. "),
}
#: (08/12/2026, l'utilisateur : « simplifier ce mode au maximum : une langue et des phrases simples, comme celles de
#: l'entraînement de la voix et des profs dans leurs cours YouTube ; darija, et français pour les mots techniques ou
#: pour la réponse comme le bac l'exige »)
_LANGUE = ("LANGUE — phrases COURTES (douze mots au plus), une idée par phrase, darija marocaine de tous les jours, "
           "jamais d'arabe classique ni de mot rare. " + fiche_libre.PARLER_MAROCAIN)


def rappel_final(tour: str) -> str:
    return RAPPEL.get(tour, "") + _LANGUE if tour in RAPPEL else ""


def geste_du_tour(tour: str, bloc: str = "") -> str:
    """La toute dernière consigne du tour (à la place du « geste de prof » qui demande de finir par une question)."""
    return (
        "\n\n[GESTE DE PROF — ce tour : le cours particulier]\n"
        "Commence ta réponse par la balise <eval>…</eval> : « correct », « partiel » ou « faux » si l'élève vient de "
        "répondre au QCM, « aucune » sinon. Elle est retirée avant l'affichage ; ne la commente jamais.\n"
        "- Tu suis le bloc « CE TOUR » donné tout en bas, et lui seul : il passe avant ce que tu avais annoncé au "
        "tour d'avant.\n"
        "- Tu n'écris AUCUNE phrase interrogative : ni vérification, ni reformulation, ni accroche, ni « نكملو؟ ». La "
        "séance ajoute elle-même la phrase de fin (et retire toute question que tu écrirais).\n"
        "- Style : chaleureux et simple, comme un prof assis à côté de lui ; pas de flatterie.\n"
        f"- {rappel_final(tour)}\n"
        # le bloc du tour vient en TOUT DERNIER : c'est ce que le modèle lit juste avant d'écrire (essais du 08/12 :
        # placé plus haut, il suivait la suite qu'il avait lui-même annoncée au tour d'avant)
        + (f"\n══ CE TOUR ══\n{bloc}\n" if bloc else ""))


def role_court(prenom: str = "") -> str:
    """Le socle de la consigne pendant une étape du cours : court, pour que le modèle suive vraiment la fin."""
    qui = f" L'élève s'appelle {prenom}." if prenom and prenom != "l'étudiant" else ""
    return (
        "[RÔLE]@Tu es le tuteur de Moalim : un prof particulier marocain de 2e Bac (BIOF) assis à côté d'UN élève, qui "
        "lui explique son cours à l'oral." + qui + " Ce que tu écris est DIT par une voix : du texte simple, sans liste, "
        "sans titre, sans gras, sans emoji.@"
        "Tu enseignes le programme marocain de 2e Bac et rien d'autre (voir le périmètre plus bas).@"
        "Écriture : un petit nombre devant un nom se dit en français (« deux ATP », « trois phases »), jamais en "
        "darija ; une valeur, une mesure ou une formule s'écrit en chiffres et en notation, entre $…$ (« $0,63·E$ », "
        "« $7,56$ V », « $t_{1/2} = \\dfrac{\\ln 2}{\\lambda}$ ») : la voix la lit elle-même. Pas de gras, pas de "
        "« ** », pas de « # ».@"
        "À l'écran, c'est la séance qui ouvre la figure de la diapositive et la carte du QCM : tu n'écris AUCUNE balise "
        "<ui>, <montrer>, <board>, <suggestions>. Les seules balises permises sont <eval> (toujours, en tête) et celle "
        "que le bloc du tour te donne mot pour mot.@@").replace("@", "\n")


import re as _re

_EN_TROP = ("ui", "board", "montrer", "suggestions", "suite", "piloter")


def nettoyer_reponse(reponse: str, tour: str) -> tuple:
    """Pendant une étape du cours : ce que le modèle a écrit en trop (tableau, autre figure, son propre QCM, exercice
    non demandé) est retiré avant l'exécution. Renvoie (réponse propre, balises retirées, question orale posée)."""
    retire = []
    propre = reponse
    balises = list(_EN_TROP) + ["reponse_tableau"]          # la carte est envoyée par la séance, jamais par la balise
    if tour != "ouvre_exercice":
        balises += ["exercice", "exam_exercise"]
    for b in balises:
        motif = _re.compile(rf"<{b}>[\s\S]*?(?:</{b}>|$)", _re.IGNORECASE)
        if motif.search(propre):
            if b != "reponse_tableau":
                retire.append(b)
            propre = motif.sub(" ", propre)
    dit = _re.sub(r"<[^>]+>[^<]*</[^>]+>|<[^>]+>", " ", propre).strip()
    phrases = [p.strip() for p in _re.split(r"(?<=[.!?؟])\s+|\n+", dit) if p.strip()]
    questions = [p for p in phrases if p.endswith(("?", "؟"))]
    en_trop = ""
    if tour in ("explique", "retour_qcm", "retour_exercice"):
        # la dernière question est celle que « FIN DU TOUR » donne ; toute autre est une question de vérification
        autres = questions[:-1] if questions else []
        if autres:
            en_trop = autres[-1]
    return propre, retire, en_trop


# ── La séance tient la fin du tour (08/12/2026, 47 tours simulés avec le vrai modèle) ───────────────────────────
# Une fois sur trois, le modèle finissait par sa propre question (« جرب تحسب… », « واش فهمتي… »), annonçait une suite
# qui n'était pas la bonne, ou dépassait dix phrases. La consigne ne suffit pas : la séance filtre sa réponse au fil
# de l'eau (plus aucune phrase interrogative, sept phrases au plus) et ajoute elle-même la phrase de fin.

#: (09/12/2026, prod) sept phrases longues donnaient 45 secondes de voix d'un trait : cinq phrases, 520 caractères au plus
PHRASES_MAX = 5
CARACTERES_MAX = 520
_FIN_PHRASE = _re.compile(r"[.!?؟…](?=\s)|\n")
_BALISE_EN_TROP = _re.compile(r"<(?:ui|board|montrer|suggestions|reponse_tableau|suite|exercice|exam_exercise)", _re.I)


def fin_du_tour(tour: str, diapo: Optional[dict], apres: Optional[dict], qcm: Optional[dict]) -> str:
    """La phrase que la séance ajoute à la fin de la réponse du tuteur."""
    if tour == "explique" and qcm:
        return qcm["enonce"] if qcm["enonce"].rstrip().endswith(("?", "؟")) else qcm["enonce"].rstrip(" :.") + "؟"
    if tour in ("explique", "retour_qcm"):
        if not apres:
            return ""
        titre = _re.sub(r"^(?:[IVX]+(?:\.\d+)?(?:\s*[a-z]\))?|\d+[.)])\s+", "", apres["titre"]).rstrip(" ?؟.!")
        return f"نكملو ل {titre}؟"
    if tour == "retour_exercice":
        return "واضح دابا؟"
    return ""


def _est_question(phrase: str) -> bool:
    p = _re.sub(r"<[^>]+>", " ", phrase).strip().rstrip(" »\"'*)")
    return p.endswith(("?", "؟"))


_ARABIZI = _re.compile(r"\b(?:ghadi|ghan\w+|dyal|dial|hadi|hada|hadchi|bach|kay\w{3,}|kat\w{3,}|kan\w{3,}|mzyan|wa7d|wahed|"
                      r"3la|3nd\w*|f[ie]n|chno|chnou|kifach|3lach|chouf|daba|m3a|ila|bzaf|had|hna|nchoufo|ndiro|w|kan|nhar|"
                      r"shouf|kiy\w{2,}|ghir|wla|walakin|mn|l[iy]|dak|hadak|kayn\w*|ma\s?kay\w+|bhal|m[e3]a|3andna|yla)\b", _re.I)


def en_lettres_latines(phrase: str) -> bool:
    """La phrase est de la darija écrite en lettres latines (« Ghadi nchoufo ensemble… kifach nmatchiw »)."""
    p = _re.sub(r"<[^>]+>", " ", phrase)
    n = len(_ARABIZI.findall(p))
    return n >= 3 or (n >= 2 and len(_re.findall(r"[ء-ي]", p)) < 12)


def debut_du_verdict(juste: Optional[bool]) -> str:
    """(09/12/2026, relecture des maths : l'élève répond juste, le tuteur commence par « لا ») Le premier mot du retour
    au QCM est dit par la séance, qui connaît le verdict : jamais « لا » sur une réponse juste."""
    if juste is True:
        return "مزيان، الجواب ديالك صحيح."
    if juste is False:
        return "لا، ماشي هادي."
    return ""


def vocabulaire_de_la_diapo(diapo: Optional[dict], demande: str = "") -> set:
    """Les mots français et les nombres de la diapositive (titre, ce que dit le prof, à retenir, légende), et ceux de
    la question de l'élève."""
    d = diapo or {}
    texte = " ".join(str(x) for x in (d.get("titre"), d.get("parle"), d.get("trace"), " ".join(d.get("points") or []),
                                      d.get("legende"), (d.get("qcm") or {}).get("ecrit"),
                                      " ".join((d.get("qcm") or {}).get("options") or []), demande) if x)
    return {m[:6] for m in _re.findall(r"[a-zà-ÿœ]{4,}", texte.lower())}


def parle_d_autre_chose(phrase: str, vocabulaire: set) -> bool:
    """La première phrase du tuteur nomme au moins deux termes français, et AUCUN n'est sur la diapositive (ni dans
    la question) : il explique autre chose (relecture : « ln, la primitive de 1/x » sur la diapositive des puissances)."""
    if not vocabulaire:
        return False
    termes = {m[:6] for m in _re.findall(r"[a-zà-ÿœ]{4,}", _re.sub(r"<[^>]+>", " ", phrase).lower())}
    return len(termes) >= 2 and not (termes & vocabulaire)


async def tenir_la_fin(flux, fin: str = "", phrases_max: int = PHRASES_MAX, interdit=None, refaire=None,
                       debut: str = "", autre_chose=None, tableau: bool = False, schemas: Iterable[dict] = (),
                       question: str = "", sans_non: bool = False):
    """Rend la réponse du modèle phrase par phrase, sans ses questions ni ses balises en trop, coupée à `phrases_max`
    phrases, puis la phrase de fin de la séance. `refaire()` (09/12/2026) rend un nouveau flux : il sert UNE fois, quand
    le modèle écrit la darija en lettres latines — la suite de la réponse est redemandée, en lettres arabes."""
    tampon, gardees, coupe, longueur = "", 0, False, 0
    ecrit, apres = None, ""                            # `tableau` : ce qu'il écrit dans <tableau>, gardé tel quel
    sauter = 0                                         # phrases de la réponse refaite déjà dites par la première
    if debut:
        yield "<eval>aucune</eval>\n" + debut + " "      # la phrase que la séance dit elle-même d'abord (le rappel)
        longueur = 1                                   # le jugement est rendu : celui du modèle ne passe plus
    while flux is not None:
        encore, flux_suivant = False, None
        async for morceau in flux:
            if ecrit is not None:
                ecrit += morceau                       # le tableau n'est ni coupé en phrases ni compté
                continue
            if coupe or encore:
                if tableau and coupe and not encore:   # coupé à cinq phrases : son tableau vient quand même
                    apres += morceau
                    t = _BALISE_TABLEAU.search(apres)
                    if t:
                        ecrit = apres[t.start():]
                continue                               # on laisse finir le modèle, sans rien rendre de plus
            tampon += morceau
            t = _BALISE_TABLEAU.search(tampon) if tableau else None
            if t:
                ecrit, tampon = tampon[t.start():], tampon[:t.start()] + "\n"
            m = _BALISE_EN_TROP.search(tampon)
            if m:
                tampon, coupe = tampon[:m.start()], True
            while True:
                f = _FIN_PHRASE.search(tampon)
                if not f:
                    break
                phrase, tampon = tampon[:f.end()], tampon[f.end():]
                if not phrase.strip():
                    yield phrase
                    continue
                if _est_question(phrase):
                    continue
                if interdit is not None and "<eval>" not in phrase and interdit(phrase):
                    continue                           # une phrase qui enseigne un terme hors programme
                if sans_non and _NON_EN_TETE.sub(r"\1", phrase).strip("  \n") != phrase.strip("  \n"):
                    # question ouverte : le « لا » en tête ne nie rien, il n'est pas dit (une seule fois)
                    phrase, sans_non = _NON_EN_TETE.sub(r"\1", phrase), False
                    if not phrase.strip():
                        continue
                elif sans_non and re.sub(r"<eval>[^<]*</eval>", "", phrase).strip():
                    sans_non = False                   # la première phrase est dite : la suite n'est pas touchée
                if debut and gardees == 0 and ("راه شفناها" in phrase or "rappel صغير" in phrase):
                    continue                           # la séance l'a déjà dite
                if debut and gardees == 0 and "<eval>" not in phrase:
                    # la séance a dit le premier mot (« مزيان، صحيح » / « لا » / le rappel) : pas un deuxième
                    phrase = _re.sub(r"^(\s*)(?:لا|مزيان|صحيح|برافو|واخا|تبارك الله عليك)\s*[،,!.]\s*", r"\1", phrase)
                    if not phrase.strip():
                        continue
                if refaire is not None and en_lettres_latines(phrase):
                    flux_suivant, refaire, encore, tampon, sauter = refaire("latin"), None, True, "", gardees
                    break
                if (refaire is not None and autre_chose is not None and gardees == 0 and "<eval>" not in phrase
                        and autre_chose(phrase)):
                    flux_suivant, refaire, encore, tampon, sauter = refaire("autre_chose"), None, True, "", 0
                    break
                if en_lettres_latines(phrase):
                    continue                           # déjà refaite une fois : la phrase n'est pas dite
                if sauter and "<eval>" not in phrase:
                    sauter -= 1
                    continue
                phrase = phrase.replace("**", "").replace("__", "")
                if "<eval>" in phrase and (gardees or longueur):
                    continue                           # le jugement a déjà été rendu par la première réponse
                if "<eval>" not in phrase:
                    gardees += 1
                    longueur += len(phrase)
                yield phrase
                if gardees >= phrases_max or longueur >= CARACTERES_MAX:
                    # (12/12/2026, rejeu « la courbe ديال ln x ») la coupe tombait sur « <tab » : la balise, finie
                    # au morceau suivant, n'était plus reconnue et le tableau était perdu — le reste est gardé
                    coupe, apres, tampon = True, tampon, ""
                    break
        if flux_suivant is not None:
            ecrit, apres = None, ""                    # la réponse est refaite : son tableau aussi
        flux = flux_suivant
    if tampon.strip() and not _est_question(tampon) and not coupe and not en_lettres_latines(tampon):
        yield tampon
    if fin:
        yield "\n" + fin
    bloc = tableau_en_ui(ecrit, schemas, question) if ecrit else ""
    if bloc:
        yield "\n" + bloc
