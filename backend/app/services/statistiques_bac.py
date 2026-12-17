"""Les chiffres du bac, comptés et jamais devinés (16/12/2026, l'utilisateur : « qu'il sache tout, toutes les données et
toutes les statistiques, comme un ordinateur de bac »).

« شحال من مرة طاحت la génétique ؟ », « شنو كيطيح بزاف ف les ondes ؟ », « واش طاح le muscle ف 2023 ؟ » : la réponse est
calculée sur les 66 sujets (2016-2026, normale et rattrapage) et dite telle quelle, sans le modèle, avec un tableau.
Sources : data/examens_cablage.json (chapitres et notions de chaque exercice), data/carte_national.json (questions par
compétence), la banque d'examens (points). Aucune prédiction : « ce qui va tomber » n'est pas dans les données.
"""
from __future__ import annotations

import json
import re
import unicodedata
from collections import Counter
from functools import lru_cache
from pathlib import Path
from typing import Optional

from app.services.notions_directes import _noyau

_DATA = Path(__file__).resolve().parent.parent.parent / "data"
_NOM = {"svt": "SVT", "pc": "physique-chimie", "maths": "maths"}

_TOMBE = re.compile(r"كيطيح|كتطيح|كيطيحو|طايح|(?<![ء-ي])طاح(?:ت|و|ات)?(?![ء-ي])|يطيح|تطيح|كيتعاود|كتتعاود|"
                    r"\b(?:tomb\w*|revien\w*|ta7\w*|kayti7\w*|kati7\w*)\b", re.I)
_COMPTE = re.compile(r"شحال|(?<![ء-ي])كم(?![ء-ي])|إحصائ|احصائ|\b(?:combien|ch7al|chhal|statisti\w*|fr[ée]quen\w*)\b", re.I)
_PLUS = re.compile(r"بزاف|أكثر|اكثر|كثر|ديما|دائما|غالبا|الأهم|\b(?:le plus|les plus|souvent|bzaf|toujours|importante?s?)\b", re.I)
_EXAMEN = re.compile(r"وطني|باك(?![ء-ي])|امتحان|\b(?:bac|national\w*|examens?|exam)\b", re.I)
_PAS_UNE_STAT = re.compile(r"علاش|كيفاش|وقت|ساعة|ساعات|دقيقة|يوم|باقي|معامل|نجيب|خاصني|\b(?:pourquoi|comment|heures?|temps|dur[ée]e|"
                           r"jours?|coefficient|moyenne|reste)\b", re.I)
_ANNEE = re.compile(r"(?<!\d)(20[0-4]\d)(?!\d)")
_MOTS_DE_STAT = re.compile(
    r"(?<![\wء-ي])(?:[فبلو]?ال(?:وطني|باك|امتحان\w*)|شحال|كم|من|مرة|مرات|خطرة|كيطيح|كتطيح|كيطيحو|طايح|طاح|طاحت|طاحو|يطيح|تطيح|بزاف|أكثر|اكثر|كثر|حاجة|حوايج|ديما|دائما|"
    r"غالبا|الأهم|اللي|لي|كاين|كاينة|عندك|عندكم|عندنا|الوطني|وطني|الباك|باك|الامتحان|امتحان|الامتحانات|امتحانات|لي|ليا|قول|قوليا|عطيني|"
    r"إحصائيات|احصائيات|الأسئلة|أسئلة|سؤال|سنة|عام|سنين|كل|هادشي|هاد|الشي|كيتعاود|كتتعاود|ولا|لا|فيه|فيها|"
    r"combien|fois|tomb\w*|est|il|elle|a|ete|etait|au|aux|dans|bac|nationa\w*|examens?|exam|souvent|plus|toujours|importante?s?|"
    r"qui|ce|qu|on|tu|as|connais|questions?|exercices?|statistiques?|frequen\w*|reven\w*|revien\w*|annees?|chapitres?|y|chose|choses|pour|quels?|quelles?|"
    r"normale|rattrapage|session|sur|en|et)(?![\wء-ي])", re.I)

#: un domaine entier, tel qu'un élève le nomme → ses chapitres
DOMAINES: list[tuple[str, str, tuple[str, ...]]] = [
    (r"genetiques?|علم الوراثة|الوراثة", "la génétique", ("svt_ch3_notion_information_genetique", "svt_ch4_relation_gene_proteine",
     "svt_prog_meiose_fecondation", "svt_prog_lois_statistiques", "svt_prog_genetique_humaine")),
    (r"pollution|التلوث|تلوث", "la pollution", ("svt_prog_pollution",)),
    (r"geologie|الجيولوجيا|جيولوجيا", "la géologie", ("svt_prog_chaines_montagnes", "svt_prog_metamorphisme_granitisation")),
    (r"environnement|ecologie|البيئة", "l'environnement", ("svt_prog_dechets", "svt_prog_pollution",
     "svt_prog_matieres_radioactives", "svt_prog_qualite_milieux")),
    (r"electricite|الكهرباء", "l'électricité", ("phys_ch6_dipole_RC", "phys_ch7_dipole_RL", "phys_ch8_circuit_RLC", "pc_prog_modulation")),
    (r"mecanique|الميكانيك", "la mécanique", ("pc_prog_lois_newton", "pc_prog_mouvements_plans", "pc_prog_satellites",
     "pc_prog_oscillateurs_mecaniques", "pc_prog_atome")),
    (r"ondes?|الموجات", "les ondes", ("phys_ch1_waves_exemple", "phys_ch2_ondes_periodiques", "phys_ch3_ondes_lumineuses")),
    (r"nucleaire|physique nucleaire|النووي", "le nucléaire", ("phys_ch4_radioactivite", "phys_ch5_energie_nucleaire")),
    (r"complexes?|nombres complexes", "les nombres complexes", ("math_ch6_nombres_complexes", "math_prog_complexes_2")),
    (r"suites?(?: numeriques?)?|المتتاليات", "les suites", ("math_ch3_suites_numeriques",)),
    (r"muscles?|muscle strie(?: squelettique)?", "le muscle", ("svt_ch2_role_muscle_strie_squelettique",)),
    (r"radioactivite|decroissance radioactive", "la radioactivité", ("phys_ch4_radioactivite",)),
    (r"limites?(?: continuite)?", "les limites et la continuité", ("math_ch1_limites_continuite",)),
    (r"derivation|etude fonctions?|derivees?", "la dérivation et l'étude des fonctions", ("math_ch2_derivation_etude_fonctions",)),
    (r"ln|logarithmes?|fonctions? logarithmiques?", "la fonction ln", ("math_ch5_fonctions_ln",)),
    (r"exponentielles?|fonctions? exponentielles?|exp", "l'exponentielle", ("math_prog_exponentielle",)),
    (r"primitives?", "les primitives", ("math_ch4_primitives",)),
    (r"integrales?|calcul integral", "les intégrales", ("math_prog_integrales",)),
    (r"geometrie(?: (?:dans )?espace)?", "la géométrie dans l'espace", ("math_prog_geometrie_espace",)),
    (r"probabilites?|denombrement", "les probabilités", ("math_prog_probabilites",)),
    (r"(?:dipole )?rc", "le dipôle RC", ("phys_ch6_dipole_RC",)),
    (r"(?:dipole )?rl", "le dipôle RL", ("phys_ch7_dipole_RL",)),
    (r"(?:circuit )?rlc", "le circuit RLC", ("phys_ch8_circuit_RLC",)),
    (r"cinetique|suivi temporel", "la cinétique", ("phys_ch9_transformations_lentes_rapides", "phys_ch10_cinetique")),
    (r"acides? bases?|acido-basiques?|dosages?", "les acides et les bases", ("phys_ch13_acides_bases",)),
    (r"(?:respiration|fermentation)(?: (?:و|et)? ?(?:respiration|fermentation))?|liberation energie", "la libération de l'énergie",
     ("svt_ch1_reactions_responsables_liberation_energie",)),
]


def est_une_stat(texte: str) -> bool:
    """Une question sur ce qui tombe au bac, ou combien ; pas « علاش », ni la durée ou le coefficient de l'épreuve."""
    t = texte or ""
    if not t or len(t) > 220 or _PAS_UNE_STAT.search(t):
        return False
    tombe, compte, examen = bool(_TOMBE.search(t)), bool(_COMPTE.search(t)), bool(_EXAMEN.search(t))
    if not compte and not _PLUS.search(t) and re.search(r"عطي|بغي|ورين|\b(?:donne|ouvre|montre|bghit|3tini)", t, re.I):
        return False                                # « عطيني l'examen اللي طاح ف 2024 » : il veut le sujet
    return (tombe and (examen or compte or bool(_PLUS.search(t)) or bool(_ANNEE.search(t)))) or (compte and examen)


@lru_cache(maxsize=1)
def donnees() -> dict:
    cab = json.loads((_DATA / "examens_cablage.json").read_text(encoding="utf-8"))
    carte = json.loads((_DATA / "carte_national.json").read_text(encoding="utf-8"))
    sessions: dict[str, set] = {}
    for e in cab["exercices"]:
        sessions.setdefault(e["matiere"], set()).add((int(e["annee"]), e["session"]))
    return {"exercices": cab["exercices"], "chapitres": cab["chapitres"], "competences": carte["competences"], "sessions": sessions}


@lru_cache(maxsize=1)
def _points() -> dict:
    """{(examen, exercice) : points}. SVT 2020 dépasse 20 au total (l'élève choisissait), chaque exercice y est juste."""
    from app.services.exam_bank_service import exam_bank
    exam_bank._ensure_loaded()
    par: Counter = Counter()
    for q in exam_bank._questions:
        p = float(q.get("points") or 0)
        par[(q["exam_id"], q.get("exercise_name") or "")] += p
    return {k: round(v, 2) for k, v in par.items() if k[1]}


@lru_cache(maxsize=1)
def _textes() -> list[tuple]:
    """[(matière, (année, session), examen, exercice, mots de la question, de son énoncé et de sa réponse attendue)]."""
    from app.services.exam_bank_service import exam_bank
    exam_bank._ensure_loaded()
    mat = {"SVT": "svt", "Mathematiques": "maths"}
    return [(mat.get(q["subject"], "pc"), (int(q["year"]), q["session"]), q["exam_id"], q.get("exercise_name") or "",
             _mots_bruts(f"{q.get('content') or ''} {q.get('correction') or ''}"),
             _mots_bruts(str(q.get("exercise_context") or ""))) for q in exam_bank._questions]


def _mots_bruts(t: str) -> frozenset:
    t = "".join(c for c in unicodedata.normalize("NFKD", t.lower()) if unicodedata.category(c) != "Mn")
    if re.search(r"\bca\s?\^?\{?2\s?\+", t):
        t += " calcium"                                  # « Ca²⁺ », « Ca^{2+} »
    return frozenset(m[:-1] if len(m) > 3 and m[-1] in "sx" else m for m in re.findall(r"[a-z0-9]{2,}", t))


def _cle(s: tuple) -> tuple:
    return (s[0], s[1] != "Normale")            # normale, puis rattrapage


def _dire(s: tuple) -> str:
    return f"{s[0]} {s[1].lower()}"


def _titre(chapitre: str) -> str:
    return re.sub(r"\s*\(.*?\)", "", (donnees()["chapitres"].get(chapitre) or {}).get("titre") or chapitre).strip()


def _nombre(x: float) -> str:
    return f"{x:.2f}".rstrip("0").rstrip(".").replace(".", ",")


@lru_cache(maxsize=256)
def compter_notion(notion: frozenset) -> dict:
    """Les sujets où la notion est dans une question, son énoncé ou sa réponse attendue ; la matière où elle l'est le plus."""
    vus = [(t[0], t[1]) for t in _textes() if notion <= t[4] or notion <= t[5]]
    # les compétences classées à la main portent aussi la notion quand le sujet ne l'écrit pas (« montrer que g(x) = 0
    # admet une solution » : le théorème des valeurs intermédiaires)
    for v in donnees()["competences"].values():
        if notion <= _mots_bruts(v["nom"]):
            m = (donnees()["chapitres"].get(v["chapitre"]) or {}).get("matiere", "")
            vus += [(m, (int(a[:4]), "Normale" if a.endswith("N") else "Rattrapage")) for a in v.get("annees") or []]
    if not vus:
        return {"matiere": "", "sessions": []}
    m = Counter(t[0] for t in vus).most_common(1)[0][0]
    return {"matiere": m, "sessions": sorted({t[1] for t in vus if t[0] == m}, key=_cle)}


def compter(chapitres: tuple) -> dict:
    """Les sessions, les exercices et les points d'un groupe de chapitres."""
    ex = [e for e in donnees()["exercices"] if set(e.get("chapitres") or [e.get("chapitre")]) & set(chapitres)]
    ss = sorted({(int(e["annee"]), e["session"]) for e in ex}, key=_cle)
    pts = [p for e in ex if e["type"] == "exercice" and e.get("chapitre") in chapitres
           and (p := _points().get((e["exam_id"], e.get("exercise_name") or "")))]
    return {"exercices": ex, "sessions": ss, "points": round(sum(pts) / len(pts), 2) if len(pts) >= 3 else None}


def _mots(t: str) -> frozenset:
    return frozenset(m[:-1] if len(m) > 3 and m[-1] in "sx" else m for m in re.findall(r"[a-z0-9]{2,}", _noyau(t)))


def sujet_de(texte: str, courant: str = "") -> Optional[dict]:
    """Sur quoi porte la question : {'nom', 'matiere', 'chapitres', 'competence', 'notion'} ; None si rien n'est nommé."""
    from app.services import chapitres_s2, fiche_libre
    noyau = _noyau(_MOTS_DE_STAT.sub(" ", _ANNEE.sub(" ", _noyau(texte))))
    if not noyau and re.search(r"عندك|\bas-?\s?tu\b|\btu as\b|connais", texte, re.I):
        return None                             # « شحال من examen عندك » : l'inventaire
    d = donnees()
    matiere = fiche_libre.matiere_nommee(texte)
    if re.fullmatch(r"(?:la )?chimie|كيمياء|الكيمياء", noyau):
        return {"nom": "la chimie", "matiere": "pc", "chapitres": tuple(k for k in d["chapitres"] if re.match(
            r"phys_ch(?:9|1[0-3])_|pc_prog_(?:piles|electrolyse|esterification|controle)", k)), "large": True}
    for motif, nom, chapitres in DOMAINES:
        if noyau and re.fullmatch(motif, noyau):
            return {"nom": nom, "matiere": d["chapitres"][chapitres[0]]["matiere"], "chapitres": chapitres}
    mots = _mots(noyau)
    if mots and not (matiere and len(mots) == 1 and mots <= {"svt", "math", "pc", "physique", "chimie"}):
        s2 = chapitres_s2.reconnaitre(noyau)
        if s2 and s2["id"] in d["chapitres"]:
            return {"nom": f"« {_titre(s2['id'])} »", "matiere": s2["matiere"], "chapitres": (s2["id"],)}
        comp = fiche_libre.trouver(noyau, "", matiere or "")
        if comp and mots <= _mots(comp["deck_titre"]):
            return {"nom": f"« {comp['deck_titre']} »", "matiere": comp["matiere"], "chapitres": (comp["deck_id"],)}
        n = compter_notion(mots)
        if n["sessions"]:
            return {"nom": f"« {_bien_ecrit(noyau, mots, texte)} »", "notion": mots, "chapitres": (), "matiere": n["matiere"]}
        if comp and f"{comp['deck_id']}/{comp['id']}" in d["competences"]:
            return {"nom": f"« {comp['label']} »", "matiere": comp["matiere"], "chapitres": (),
                    "competence": f"{comp['deck_id']}/{comp['id']}", "seule_competence": True}
    if re.search(r"[a-zء-ي]{4,}", noyau) and not matiere:
        return {"nom": f"« {noyau} »", "inconnu": True}      # on ne répond jamais sur une autre notion à la place
    if matiere:
        return {"nom": _NOM[matiere], "matiere": matiere, "chapitres": tuple(
            k for k, v in d["chapitres"].items() if v["matiere"] == matiere), "large": True}
    if courant and courant in d["chapitres"]:
        return {"nom": f"« {_titre(courant)} »", "matiere": d["chapitres"][courant]["matiere"], "chapitres": (courant,)}
    return None


def chapitre_de(vue: Optional[dict]) -> str:
    """Le chapitre de l'exercice d'examen affiché : « واش هادشي كيطيح بزاف ؟ » parle de lui, pas du cours d'avant."""
    v = vue or {}
    return next((e.get("chapitre") or (e.get("chapitres") or [""])[0] for e in donnees()["exercices"]
                 if e["exam_id"] == v.get("exam_id") and (e.get("exercise_name") or "") == (v.get("exercise_name") or "")), "")


def _bien_ecrit(brut: str, mots: frozenset, texte: str = "") -> str:
    """La notion avec ses accents : telle qu'il l'a écrite, sinon comme les sujets l'écrivent."""
    dits = [m for m in re.findall(r"[A-Za-zÀ-ÿœ²⁺-]{2,}(?:[ '’]+(?:de |des |du |d['’]|la |le |l['’]|à )*[A-Za-zÀ-ÿœ²⁺-]{2,})*", texte) if mots <= _mots(m)]
    if dits:
        return re.sub(r"^(?:(?:la|le|les|un|une|du|des|de)\s+|l['’]\s*)+(?=\w{3})", "", min(dits, key=len), flags=re.I)
    tous = [n for e in donnees()["exercices"] for n in e.get("notions") or [] if _mots(n) == mots]
    return Counter(tous).most_common(1)[0][0] if tous else brut


def repondre(texte: str, courant: str = "", langue: str = "mixed") -> Optional[dict]:
    """{'texte' (dit), 'titre', 'lignes' (tableau)} ou None si la question n'est pas une statistique."""
    if not est_une_stat(texte):
        return None
    d = donnees()
    fr = langue == "fr" or not re.search(r"[ء-ي]", texte)
    s = sujet_de(texte, courant)
    annee = _ANNEE.search(texte)
    if not s:
        return _inventaire(fr)
    if s.get("inconnu"):
        return {"texte": (f"Je n'ai trouvé {s['nom']} dans aucun des 66 examens nationaux de 2016 à 2026. Dis-le-moi avec un autre mot du cours."
                          if fr else f"ما لقيتش {s['nom']} ف حتى examen من les 66 examens nationaux، من 2016 حتى 2026. قولها ليا بكلمة أخرى ديال le cours."),
                "titre": "", "lignes": [], "inconnu": True}
    total = len(d["sessions"][s["matiere"]])
    if s.get("seule_competence"):
        v = d["competences"][s["competence"]]
        sess = sorted({(int(a[:4]), "Normale" if a.endswith("N") else "Rattrapage") for a in v["annees"]}, key=_cle)
        r = {"sessions": sess, "exercices": [], "points": None, "questions": v["questions"]}
    elif s.get("notion"):
        n = compter_notion(s["notion"])
        r = {"sessions": n["sessions"], "exercices": [], "points": None}
    else:
        r = compter(tuple(s["chapitres"]))
    sess, nom = r["sessions"], s["nom"]
    if s.get("large"):
        return _classement(s, total, fr)
    if not sess:
        return {"texte": (f"{nom} n'est tombé dans aucun des {total} examens de {_NOM[s['matiere']]} de 2016 à 2026." if fr else
                          f"{nom} ما طاحش ف حتى examen من les {total} examens ديال {_NOM[s['matiere']]}، من 2016 حتى 2026."),
                "titre": "", "lignes": []}
    details = sorted(((v["questions"], v) for k, v in d["competences"].items()
                      if v["chapitre"] in s["chapitres"] and v["questions"]), key=lambda x: -x[0])[:5]
    notions = [] if details else Counter(n for e in r["exercices"] for n in {x.strip() for x in e.get("notions") or []}).most_common(6)
    if annee:
        a = int(annee.group(1))
        la = [x for x in sess if x[0] == a]
        if la:
            debut = (f"Oui, {nom} y était en {a} : {' et '.join(x[1].lower() for x in la)}. " if fr else
                     f"آه، {nom} كان ف {a}: {' و '.join(x[1].lower() for x in la)}. ")
        else:
            debut = f"Non, pas en {a}. " if fr else f"لا، ماشي ف {a}. "
    else:
        debut = ""
    derniere = sess[-1]
    if fr:
        ou = " (dans la question ou dans la réponse attendue)" if s.get("notion") else ""
        t = (f"{debut}J'ai trouvé {nom} dans {len(sess)} examen{'s' if len(sess) > 1 else ''} sur {total}{ou}, de 2016 à 2026. "
             f"La dernière fois : {_dire(derniere)}. ")
        if details:
            t += f"Ce qu'on demande le plus : « {details[0][1]['nom'].rstrip('.')} ». "
        t += f"Les chiffres sont au tableau. Pour en faire un, dis-moi : donne-moi {_court(s['matiere'])} {_dire(derniere)}."
    else:
        ou = "، ف السؤال ولا ف الجواب" if s.get("notion") else ""
        t = (f"{debut}لقيت {nom} ف {len(sess)} examen{'s' if len(sess) > 1 else ''} من {total}{ou}، من 2016 حتى 2026. آخر مرة: {_dire(derniere)}. ")
        if details:
            t += f"أكثر حاجة كيطلبو: « {details[0][1]['nom'].rstrip('.')} ». "
        t += f"الأرقام كاملين ف le tableau. بغيتي نخدمو واحد؟ قول ليا: عطيني {_court(s['matiere'])} {_dire(derniere)}."
    annees: dict[int, list] = {}
    for a, x in sess:
        annees.setdefault(a, []).append("N" if x == "Normale" else "R")
    lignes = [{"type": "title", "content": f"{nom.strip('« »')[0].upper()}{nom.strip('« »')[1:]} au national"},
              {"type": "box", "content": f"{len(sess)} examen{'s' if len(sess) > 1 else ''} sur {total} (2016 → 2026)"
               + (f" ; l'exercice vaut en moyenne {_nombre(r['points'])} points" if r["points"] else "")},
              {"type": "table", "content": "", "headers": [str(a) for a in annees], "rows": [[" + ".join(v) for v in annees.values()]]},
              {"type": "note", "content": "N = session normale, R = rattrapage"}]
    if details:
        lignes.append({"type": "table", "content": "", "headers": ["Ce qu'on demande", "Questions", "Points en moyenne"],
                       "rows": [[v["nom"].rstrip("."), str(n), _nombre(v["points_moyen"]) if v.get("points_moyen") else "—"]
                                for n, v in details]})
    elif notions:
        lignes.append({"type": "table", "content": "", "headers": ["Ce qu'on y trouve", "Exercices"],
                       "rows": [[n, str(k)] for n, k in notions]})
    return {"texte": t, "titre": f"{nom.strip('« »')} au national", "lignes": lignes, "chapitres": list(s["chapitres"])}


def _court(matiere: str) -> str:
    return {"svt": "SVT", "pc": "PC", "maths": "maths"}[matiere]


def _classement(s: dict, total: int, fr: bool) -> dict:
    rangs = []
    for k in s["chapitres"]:
        r = compter((k,))
        if r["sessions"]:
            rangs.append((len(r["sessions"]), len(r["exercices"]), k, r["points"]))
    rangs.sort(reverse=True)
    haut = [f"« {_titre(k)} » ({n})" for n, _, k, _ in rangs[:3]]
    nom = s["nom"]
    t = (f"Dans les {total} examens de {nom}, de 2016 à 2026, voici ce qui tombe le plus : {', '.join(haut)}. Le classement complet est au tableau. "
         "Choisis un cours, et je te dis ce qu'on y demande." if fr else
         f"ف les {total} examens ديال {nom}، من 2016 حتى 2026، هادشي اللي كيطيح أكثر: {'، '.join(haut)}. "
         "الترتيب كامل ف le tableau. ختار شي درس، ونقول ليك شنو كيطلبو فيه.")
    return {"texte": t, "titre": f"Ce qui tombe le plus : {nom}", "lignes": [
        {"type": "title", "content": f"Ce qui tombe le plus : {nom}"},
        {"type": "table", "content": "", "headers": ["Chapitre", f"Examens sur {total}", "Points de l'exercice (moyenne)"],
         "rows": [[_titre(k), str(n), _nombre(p) if p else "—"] for n, _, k, p in rangs[:10]]}], "chapitres": []}


def _inventaire(fr: bool) -> dict:
    d = donnees()
    n = sum(len(v) for v in d["sessions"].values())
    rows = [[_NOM[m], str(len(d["sessions"][m])), str(sum(1 for e in d["exercices"] if e["matiere"] == m)),
             "2016 → 2026"] for m in ("svt", "pc", "maths")]
    t = (f"J'ai {n} examens nationaux, de 2016 à 2026, session normale et rattrapage : {len(d['sessions']['svt'])} par matière. "
         "Dis-moi un cours, et je te dis combien de fois il est tombé et ce qu'on y demande." if fr else
         f"عندي {n} examens nationaux، من 2016 حتى 2026، normale و rattrapage: {len(d['sessions']['svt'])} ف كل مادة. "
         "قول ليا شي درس، ونقول ليك شحال من مرة طاح وشنو كيطلبو فيه.")
    return {"texte": t, "titre": "Les examens nationaux", "lignes": [
        {"type": "title", "content": "Les examens nationaux"},
        {"type": "table", "content": "", "headers": ["Matière", "Examens", "Exercices et restitutions", "Années"], "rows": rows}], "chapitres": []}
