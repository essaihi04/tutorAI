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
import re
from functools import lru_cache
from pathlib import Path
from typing import Iterable, Optional

from app.services import banque

RACINE = Path(__file__).resolve().parents[2] / "data"
COURS = RACINE / "courses"
CADRE = RACINE / "curriculum" / "cadre_reference_2bac_pc.json"

#: La méthode vue par l'élève ce tour, dans le vocabulaire du suivi des acquis.
VISUEL_DU_TYPE = {"animation": "simulation", "scene": "simulation", "modele3d": "simulation",
                  "croquis": "schema", "schema": "schema", "image": "image", "simulation": "simulation",
                  "video": "image"}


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


def trouver(demande: str, contexte: str = "", matiere: str = "", seuil: float = 4.0,
            _sans_chapitre_s2: bool = False, matiere_sure: bool = True) -> Optional[dict]:
    """La compétence dont parle l'élève, ou None quand rien n'est assez proche (on ne devine pas)."""
    from app.services import notions_directes
    directe = notions_directes.diapo_directe(demande)
    if directe:
        # (16/12/2026) la phrase n'est QUE la notion (« شنو هي l'ADN ») : la compétence de la diapositive qui la définit
        from app.services import enchainement_cours
        d = next((x for x in enchainement_cours.diapos_du_cours(directe[0]) if x["id"] == directe[1]), None)
        comp = next((c for c in competences() if d and c["deck_id"] == directe[0] and c["id"] == d["competence"]), None)
        if comp:
            return comp
    demande = elargie(demande)                               # « λ », « Qr », « MnO4- » : les mots de leur cours
    m_demande = banque.mots(demande) - _MOTS_DE_METHODE      # « avec le dessin » ne nomme aucune notion
    m_contexte = banque.mots(contexte) - m_demande - _MOTS_DE_METHODE
    if not m_demande and not m_contexte:
        return None
    if not _sans_chapitre_s2 and notion_sans_cours(demande):
        return None          # notion du programme sans cours écrit : aucune compétence voisine ne la remplace
    # 05/12/2026 : la DEMANDE passe avant le contexte. « La radioactivité : c'est quoi ? » juste après une longue
    # explication sur les ondes restait sur les ondes : les mots du dernier message du tuteur (0,5 chacun) pesaient
    # plus que le mot de l'élève. Le contexte ne départage plus que deux compétences également proches de la demande.
    meilleur, cle_max = None, (0.0, 0.0)
    for c in competences():
        # 07/12/2026 (campagne) : un mot compte UNE fois, singulier et pluriel confondus. « onde » et « ondes »
        # comptaient double pour le cours qui emploie les deux formes : « les ondes lumineuses » ouvrait les ondes
        # mécaniques au lieu des ondes lumineuses.
        n_dem = 2.0 * _n_mots(m_demande, c["_mots"]) + 2.0 * _n_mots(m_demande, c["_mots_label"])
        # 06/12/2026 (prod : « exercice de type bac de limites » tombait sur « limites du logarithme ») : le mot qui
        # NOMME le chapitre (« limites » → « Limites et continuité ») départage
        n_dem += 1.0 * _n_mots(m_demande, _mots_titre(c.get("deck_titre") or ""))
        n_ctx = 0.5 * _n_mots(m_contexte, c["_mots"])
        if matiere and c["matiere"] and c["matiere"] != matiere:
            # 08/12/2026 (campagne) : une matière seulement DEVINÉE sur des mots-clés (« équation » → maths) pèse moins
            # qu'une matière nommée : « établir l'équation différentielle » ouvrait les limites au lieu du dipôle RC
            f = 0.3 if matiere_sure else 0.7
            n_dem, n_ctx = n_dem * f, n_ctx * f
        if (n_dem, n_ctx) > cle_max:
            meilleur, cle_max = c, (n_dem, n_ctx)
    note_max = cle_max[0] + cle_max[1]
    # Question courte (« c'est quoi une asymptote ? ») : un seul mot du cours suffit, même s'il n'est pas dans le
    # titre de la compétence (04/12/2026 : « asymptote » était dans huit compétences, toutes sous le seuil).
    seuil = min(seuil, 2.0 * _n_mots(m_demande, m_demande)) if m_demande else seuil
    return meilleur if note_max >= seuil else None


def _n_mots(a, b) -> int:
    """Les mots communs, chaque mot compté une fois quel que soit son nombre (« onde » = « ondes »)."""
    return len({w[:-1] if len(w) > 3 and w[-1] in "sx" else w for w in a & b})


@lru_cache(maxsize=None)
def _mots_titre(titre: str) -> frozenset:
    return frozenset(banque.mots(titre))


def notion_sans_cours(demande: str) -> Optional[dict]:
    """La notion du programme sans cours écrit dont parle l'élève, ou None.

    05/12/2026 : la génétique mendélienne seule (« la génétique mendélienne » tombait sur l'information génétique
    ou restait sur le muscle). 06/12/2026 : les 25 chapitres sans cours du câblage des examens (2e semestre surtout),
    avec leurs mots-clés choisis (services/chapitres_s2.py) ; leurs exercices du national s'ouvrent par le chapitre."""
    from app.services import chapitres_s2
    r = chapitres_s2.reconnaitre(demande)
    if r and r.get("faible"):
        # « établir l'équation différentielle » : le cours du dipôle RC passe avant — s'il parle des MÊMES mots
        # (pas le théorème des valeurs intermédiaires, trouvé par « équation… solution »)
        comp = trouver(demande, _sans_chapitre_s2=True)
        dits = banque.mots(demande) & r["mots"]
        if comp and dits and dits <= comp["_mots"]:
            return None
    return r


@lru_cache(maxsize=1)
def _vocabulaire() -> frozenset:
    return frozenset(w for c in competences() for w in c["_mots"])


#: (07/12/2026, prod) Les mots de l'application, pas des cours : « le mode libre » ouvrait le circuit RLC
#: (« oscillations libres ») au milieu d'une séance de SVT.
_MOTS_DE_L_APPLI = set(banque.mots("libre libres mode appel tuteur tableau resume résumé question questions cours "
                                   "lecon leçon seance séance deploye déployé application site"))


# 08/12/2026 (prod, l'utilisateur) : « explique avec le dessin », juste après une question sur Zn + Cu²⁺, ouvrait le
# cours des ondes (diapositive 1/9, la corde) : « dessin » est dans le libellé de C1 des ondes périodiques et suffisait à
# passer le seuil ; le tuteur parlait du zinc devant la corde. « montre-moi la figure » ouvrait l'équilibre chimique.
# Ces mots disent COMMENT expliquer, pas DE QUOI parler : ils ne servent pas à trouver le sujet. (« image » et
# « tableau » restent : image d'un nombre, tableau de variations ou d'avancement sont des notions du programme.)
_MOTS_DE_METHODE = frozenset(banque.mots(
    "dessin dessins dessine dessiner dessinez schéma schémas schematise schématiser figure figures croquis "
    "illustration illustrations illustre illustrer animation animations anime simulation simulations simule "
    "visuel visuels photo photos vidéo vidéos video videos رسم الرسم بالرسم رسمة صورة الصورة تصويرة شكل دسين"))


#: (11/12/2026, 93 tours simulés) Les SYMBOLES et quelques mots de darija portent la notion, mais la découpe en mots
#: les jette : « ياك λ = v × f ؟ » ne nommait rien (« hors programme »), « la relation بين θ و λ و a » ouvrait la
#: cinétique par le seul mot « relation », « la demi-équation ديال MnO4- / Mn2+ » la tangente (maths) par « demi » et
#: « équation », « Qr و K » une inéquation de ln par « sens ». Chaque symbole apporte les mots du cours qui l'emploie.
_SYMBOLES = (
    (re.compile(r"λ|\blambda\b", re.I), "longueur onde lambda"),
    (re.compile(r"θ|\bth[eé]ta\b", re.I), "ecart angulaire diffraction"),
    (re.compile(r"ν"), "frequence"),
    (re.compile(r"\bQ\s?r\b|\bQ\s?r\s?,?\s?[ée]q"), "quotient reaction equilibre"),
    (re.compile(r"MnO\s?4", re.I), "permanganate oxydant reducteur oxydoreduction"),
    (re.compile(r"\bMn\s?2\s?\+|\bFe\s?[23]\s?\+|S\s?2\s?O\s?8|Cr\s?2\s?O\s?7|\bI\s?2\b|oxydor[ée]duc|r[ée]dox", re.I),
     "oxydant reducteur oxydoreduction"),
    (re.compile(r"Δ\s?m\b"), "defaut masse"),
    (re.compile(r"pr[ée]dominan", re.I), "predominance diagramme"),
    (re.compile(r"زرب"), "accelere facteur cinetique"),
    (re.compile(r"تقلص|تقل[ّ]ص"), "contraction"),
)


_RADIOACTIF = re.compile(r"t\s?½|t\s?1\s?/\s?2|demi[- ]vie|radioacti|noyau|d[ée]sint[ée]gr|activit[ée]|d[ée]croissance|N\s?0|N₀",
                         re.I)


def elargie(demande: str) -> str:
    """La demande, suivie des mots du cours que ses symboles désignent (« λ » → « longueur onde »)."""
    d = demande or ""
    plus = [mots_ for motif, mots_ in _SYMBOLES if motif.search(d)]
    if _RADIOACTIF.search(d):
        # « كيفاش نحسب t½ إلا عرفت λ » : ici λ est la constante radioactive, pas la longueur d'onde
        plus = ["constante radioactive" if x == "longueur onde lambda" else x for x in plus]
    return f"{d} {' '.join(plus)}" if plus else d


@lru_cache(maxsize=None)
def _nombre_de_cours(mot: str) -> int:
    """Dans combien de cours ce mot apparaît (« eau » : huit ; « mitose » : un)."""
    return len({c["deck_id"] for c in competences() if mot in c["_mots"]})


def _mots_utiles(demande: str) -> set:
    return banque.mots(elargie(demande)) - _MOTS_DE_L_APPLI - _MOTS_DE_METHODE


def demande_vague(demande: str) -> bool:
    """« يلاه أجي », « نبداو », « ok » : aucun mot des cours dans la demande. Seulement alors on part du profil."""
    # 07/12/2026 (campagne) : le NOM d'une matière n'est pas une notion : « je veux réviser la physique » est vague
    # (le plan de la matière s'ouvre), comme « بغيت نراجع la SVT ». « physique » et « chimie » sont aussi des mots des
    # cours, d'où l'oubli.
    return not ((_mots_utiles(demande) - _NOMS_DE_MATIERES) & _vocabulaire())


_NOMS_DE_MATIERES = frozenset(banque.mots("physique physiques chimie svt maths math mathematiques mathématiques "
                                          "physique-chimie pc biologie geologie géologie"))


#: Ce qui fait d'une phrase une QUESTION de l'élève, pas une réponse à celle du tuteur (05/12/2026).
_MARQUES_DE_QUESTION = re.compile(
    r"[?؟]|\b(?:expliqu\w*|c'?est quoi|qu'?est[- ]ce|d[ée]finition|diff[ée]rence|comment|pourquoi|fhemni|"
    r"chno|chnou|achno|bghit nfhem)\b|شرح|شنو|شنا هو|شنا هي|علاش|كيفاش|الفرق|فهمني|فهّمني|نفهم|عرف ليا|عرّف ليا",
    re.IGNORECASE)

#: 08/12/2026 (campagne, lot G) : une DEMANDE sur une notion est aussi une nouvelle question. « donne-moi un exercice
#: sur la mitose » juste après le dipôle RC ouvrait un exercice du RC (« même sujet gardé »). Seulement si elle NOMME
#: une notion : « donne-moi un autre exercice » reste sur le sujet.
_MARQUES_DE_DEMANDE = re.compile(
    r"\b(?:donne[- ]?moi|donnez[- ]moi|entra[iî]ne[- ]?moi|teste[- ]?moi|parle[- ]?moi|montre[- ]?moi|ouvre|"
    r"r[ée]vis\w*|exercices?|animation|simulation|reviens|revenons|retourne|retournons)\b|عطيني|تمرين|وريني|ورّيني|"
    r"نراجعو|راجع معايا|رجع ل|نرجعو ل|رجعنا ل|نرجع ل|"
    # (12/12/2026, rejeu : « رسم ليا la courbe ديال f(x) = x² − 4x + 3 » n'était pas une question ; le tuteur
    # expliquait la diapositive ouverte, « Le miroir y = x »)
    r"\b(?:trace[rz]?|dessine[rz]?|dessine[- ]moi|repr[ée]sente[rz]?)\b|رسم|نرسم", re.IGNORECASE)
_MOTS_DE_DEMANDE = {"autre", "encore", "revise", "reviser", "revision", "exercice", "exercices", "animation",
                    "simulation", "تمرين", "اخر", "آخر", "عطيني", "وريني", "نراجعو", "اخرى", "واحد",
                    # le bouton « Exercice » : « … de type BAC marocain sur le sujet en cours, avec correction détaillée »
                    "type", "bac", "marocain", "sujet", "correction", "detaillee", "detaille", "complet", "complete"}

#: L'élève dit lui-même qu'il reste sur le sujet en cours (bouton « Exercice », « un exercice sur ce chapitre »).
_SUJET_EN_COURS = re.compile(r"\bsujet en cours\b|\bm[eê]me (?:sujet|cours|chapitre|notion)\b|"
                             r"\b(?:ce|cette) (?:sujet|cours|chapitre|notion|le[cç]on)\b|نفس (?:الدرس|الموضوع)", re.I)


def formule_comme_une_demande(demande: str) -> bool:
    """« explique-moi… », « donne-moi… », « c'est quoi… » : une demande, pas une réponse (« Purine », « je sais pas »),
    même si elle ne nomme aucune notion des cours. Le point d'interrogation seul ne compte pas (« Purine ? »)."""
    t = re.sub(r"[?؟]", " ", demande or "")
    return bool(_MARQUES_DE_QUESTION.search(t) or _MARQUES_DE_DEMANDE.search(t))


def nouvelle_question(demande: str) -> bool:
    """L'élève pose une nouvelle question qui parle d'une notion des cours (pas « علاش ؟ » seul, ni une réponse)."""
    if demande_vague(demande):
        return False
    if _MARQUES_DE_QUESTION.search(demande or ""):
        return True
    return bool(_MARQUES_DE_DEMANDE.search(demande or "")) and bool(_mots_utiles(demande) - _MOTS_DE_DEMANDE)


#: L'élève demande lui-même à changer de sujet (07/12/2026).
_CHANGEMENT_DE_SUJET = re.compile(
    r"\bautre (?:chose|sujet|cours|chapitre|question|notion|mati[eè]re)\b|\bchange(?:r|ons|z)? (?:de )?(?:sujet|cours|"
    r"chapitre|mati[eè]re)\b|\bpasse(?:r|ons)? (?:à|a) (?:autre|un autre|la|le)\b|موضوع (?:آخر|اخر|خر|ٱخر)|"
    r"درس (?:آخر|اخر|خر)|سؤال (?:آخر|اخر|خر)|حاجة (?:أخرى|اخرى|خرى|خرا)|بدل (?:الموضوع|الدرس|المادة)|"
    r"نبدلو|دوز (?:ل|لـ) ?(?:درس|موضوع|chapitre|cours)", re.IGNORECASE)


#: (07/12/2026, prod) La matière NOMMÉE, aussi écrite en lettres arabes comme la transcrit le micro : « اس في تي »,
#: « الاس بي تي », « الفيزيك », « الماط ». Non reconnue, la demande passait pour vague et le tuteur repartait du
#: profil (les suites numériques), avec sa figure, alors qu'il parlait de SVT.
_MATIERES_NOMMEES = (
    ("svt", re.compile(r"\bsvt\b|[اإ]س ?[فبڤ]ي ?تي|(?<![\u0621-\u064A])[اإ]?س ?[فڤ]ي ?تي?(?![\u0621-\u064A])|"
                       r"علوم الحياة|الحياة والأرض|\bbiolog", re.I)),
    ("maths", re.compile(r"\bmaths?\b|math[ée]matiques?|الرياضيات|رياضيات|الماط|ماط(?![\u0621-\u064A])|الماث|الماتش",
                         re.I)),
    ("pc", re.compile(r"\bphysiques?\b|\bchimie\b|\bpc\b|فيزيك|فيزياء|الكيمياء|كيمياء|شيمي", re.I)),
)


def matiere_nommee(texte: str) -> str:
    """svt, maths ou pc quand le texte NOMME une matière ; sinon une chaîne vide."""
    for matiere, motif in _MATIERES_NOMMEES:
        if motif.search(texte or ""):
            return matiere
    return ""


def premiere_de_la_matiere(matiere: str, indice: str = "") -> Optional[dict]:
    """La compétence de cette matière par où commencer quand l'élève dit seulement « دوز ليا ال SVT » (07/12/2026,
    prod : le tuteur répondait « واخا نبدلو لـ SVT » et restait sur les suites, la compétence du profil)."""
    if not matiere:
        return None
    m = banque.mots(indice)
    candidates = [c for c in competences() if c["matiere"] == matiere]
    if not candidates:
        return None
    return max(candidates, key=lambda c: len(m & c["_mots"])) if m else candidates[0]


#: Les nombres et le vocabulaire d'un calcul ne nomment aucune notion (« trois » est aussi dans le muscle).
_NOMBRES = frozenset(banque.mots("zéro un une deux trois quatre cinq six sept huit neuf dix onze douze vingt cent "
                                 "mille virgule égal égale égalent résultat moitié double triple"))


#: Il demande d'aller ailleurs (09/12/2026) : « je veux passer à… », « ndozo… », « نمشيو ل… », « on fait… »
_VEUT_ALLER = re.compile(r"passer|passe|passons|je veux|on fait|on va|faisons|allons|ndoz|ndouz|nmchi|bghit|"
                         r"ندوز|دوز|نمشيو|نمشي|بغيت|بغينا|نديرو|نبدلو|رجع|نرجعو", re.I)


#: Il prolonge sa question d'avant : « و ف l'eau ؟ », « et dans le vide ? », « w f l'air ? »
_PROLONGE = re.compile(r"^[\s،,]*(?:و|et|w|ou|أو|ولا)\s", re.I)


def reste_sur_le_sujet(demande: str, precedente: Optional[dict], trouvee: Optional[dict],
                       matiere_demandee: str = "", sans_cours: Optional[dict] = None) -> bool:
    """Garder le sujet en cours ? (07/12/2026, l'utilisateur, essai en prod.)

    « Je lui réponds à une question qu'il m'a donnée : il ouvre un autre chapitre, un autre cours. Il doit rester
    sur la chose qu'on est en train de discuter jusqu'à ce que je lui demande de changer. » En prod, la réponse
    « كيزيد بثلاثة, trois » à une question sur les suites ouvrait le muscle (« trois » phases), « le résultat égale
    deux » les ondes lumineuses, un calcul de fraction le circuit RLC.

    On reste, sauf si l'élève demande de changer, nomme une autre matière, ou pose une VRAIE nouvelle question qui
    parle plus d'un autre cours que de celui en cours."""
    if not precedente or not (demande or "").strip():
        return False
    if _CHANGEMENT_DE_SUJET.search(demande):
        return False
    if _SUJET_EN_COURS.search(demande):
        return True             # 08/12/2026 : le bouton « Exercice … sur le sujet en cours » partait sur les ondes
    if trouvee and not sans_cours and trouvee.get("deck_id") == precedente.get("deck_id"):
        return False            # même cours : la compétence trouvée est la bonne
    # (07/12/2026, prod) Seule une matière NOMMÉE fait changer de matière : la matière devinée d'après les mots
    # (« libre » → physique) ouvrait le circuit RLC en pleine SVT.
    nommee = matiere_nommee(demande)
    if nommee and precedente.get("matiere") and nommee != precedente["matiere"]:
        return False            # « en SVT… » pendant les maths : il change lui-même
    if trouvee and not sans_cours and trouvee.get("deck_id") != precedente.get("deck_id"):
        # 08/12/2026 (prod) : « la secousse musculaire », dite seule pendant l'ADN, gardait l'ADN (pas une question) et
        # montrait la courbe de l'ADN. Une phrase courte qui NOMME une notion d'un autre cours (deux mots au moins,
        # aucun du cours en cours) est une demande de changer ; « trois », « le résultat » n'en nomment pas.
        m = _mots_utiles(demande) - _NOMS_DE_MATIERES - _NOMBRES
        communs = m & trouvee["_mots"]
        communs = {w for w in communs if not (w + "s") in communs}   # « trois » et « troi » : un seul mot
        if (len((demande or "").split()) <= 6 and len(communs) >= 2
                and not m & (precedente.get("_mots") or set())):
            return False
    if (trouvee and not sans_cours and trouvee.get("deck_id") != precedente.get("deck_id")
            and _VEUT_ALLER.search(demande or "")):
        # 09/12/2026 (prod) : « je veux passer à… », « ndozo… », « نمشيو ل… » + deux mots du cours trouvé : il change
        m = _mots_utiles(demande) - _NOMS_DE_MATIERES - _NOMBRES
        if len(m & trouvee["_mots"]) >= 2:
            return False
    if not nouvelle_question(demande):
        return True             # réponse, calcul, « continuer », « كيفاش؟ » : même sujet
    if sans_cours:
        return False            # nouvelle question sur une notion du programme sans cours
    # (11/12/2026, 93 tours simulés) le fil de la conversation : « و ف l'eau ؟ » après la célérité du son ouvrait
    # l'autoprotolyse de l'eau. Une question courte qui PROLONGE (« و… », « et… ») par un seul mot, et un mot de
    # plusieurs cours, reste sur le cours ouvert (« c'est quoi une asymptote ? » : une vraie question, il change).
    m = _mots_utiles(demande)
    if trouvee and len((demande or "").split()) <= 5 and _PROLONGE.match(demande or ""):
        vers = m & trouvee["_mots"]
        if len(vers) <= 1 and all(_nombre_de_cours(w) >= 5 for w in vers):
            return True
    vers_nouveau = len(m & trouvee["_mots"]) if trouvee else 0
    vers_actuel = len(m & (precedente.get("_mots") or set()))
    return vers_nouveau <= vers_actuel


def etat_de_l_eleve(evenements: Iterable[dict], comp: dict) -> dict:
    """Ce que le suivi sait de l'élève sur CETTE compétence, et ce qui marche avec lui en général."""
    from app.services import suivi_acquis
    evs = list(evenements)
    marchent: list[str] = []
    statut, echoue, reprendre = "non_evalue", [], []
    par_cours: dict[str, list] = {}
    for e in evs:
        if e.get("deck_id"):
            par_cours.setdefault(e["deck_id"], []).append(e)
    taux: dict[str, list[float]] = {}
    for deck_id, es in par_cours.items():
        deck = suivi_acquis.charger_deck(deck_id)
        if not deck:
            continue
        b = suivi_acquis.bilan(es, deck)
        for m, t in (b.get("taux_par_methode") or {}).items():
            taux.setdefault(m, []).append(t)
        if deck_id == comp["deck_id"]:
            c = next((x for x in b["competences"] if x["id"] == comp["id"]), None)
            if c:
                statut = c["statut"]
                echoue = c.get("methodes_qui_ont_echoue", [])
                reprendre = c.get("a_reprendre_avec", [])
    moyenne = {m: sum(v) / len(v) for m, v in taux.items() if v}
    marchent = [m for m, t in sorted(moyenne.items(), key=lambda kv: -kv[1])
                if t >= suivi_acquis.SEUIL_ACQUIS and m not in ("question_cours", "exercice", "qcm", "vrai_faux", "directe")]
    # 05/12/2026 : l'approche à essayer d'abord, calculée dans la MATIÈRE de la compétence et pondérée par la récence,
    # puis l'autre approche si elle a déjà échoué ici (suivi_acquis.methode_a_essayer).
    methode = suivi_acquis.methode_a_essayer(evs, comp.get("matiere", ""), comp["deck_id"], comp["id"])
    return {"statut": statut, "echoue": echoue, "reprendre": reprendre, "marchent": marchent[:3], "methode": methode}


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
             "رد البال", "هادي هي")   # « خطوة بخطوة » retiré le 08/12 : le tuteur le disait 37 fois plus que les profs
# (04/12/2026, l'utilisateur) : une phrase simple est TOUT en darija ; le français n'entre que pour les mots
# techniques, et pour la réponse que l'élève devra écrire (le bac la demande en français). Pas de formule traduite
# du français comme « غادي نشرح ليك » : un Marocain commence par « شوف… ».
MOTS = ("LES MOTS — darija marocaine simple, comme on parle vraiment, celle de nos cours (la voix la connaît) : "
        + "، ".join(TOURNURES) + ". Une phrase ordinaire est TOUTE en darija : jamais « donc », « ensuite », "
        "« exemple », « simple », « normalement », « attention » au milieu (dis إذن، من بعد، مثلا، ساهلة، رد البال). "
        "Pas de formule traduite du français (« غادي نشرح ليك ») : commence directement par la notion (« هادي هي… », "
        "« دابا… », « ها هو… »), pas toujours par « شوف ». En français "
        "SEULEMENT : les mots techniques (notions, formules, unités), les nombres (« soixante-trois pour cent », "
        "jamais en anglais ni en darija), et la réponse que l'élève doit écrire au bac (définition, phrase de "
        "réponse), dite d'un bloc en français. Darija du Maroc : « فين »، « لفين »، « إلا كان » (jamais وين، لوين، "
        "يلا كان). « هنا », jamais « ici ». Adjectif scientifique, couleur, « fille » dans la langue du nom (« la cellule fille », pas « la "
        "cellule البنت ») ; l'ordre, « كاملة », « آخر », la taille comme les profs (« la partie اللولة ») ; année en français (pas « ألفين و 17 »). Phrases de 12 mots au plus. Jamais d'arabe classique, de mot rare "
        "ni d'Arabizi.")

#: 08/12/2026 (l'utilisateur : « il ne parle pas comme les Marocains en darija ; voir tout le jeu d'entraînement, en
#: tirer comment les phrases sont construites, le mélange, où le darija est dit et où le français est dit »).
#: Mesuré sur les 51 704 extraits des profs (89 096 phrases, 1,27 million de mots) contre 1 005 réponses du tuteur :
#: les profs disent 76 % de mots darija (le tuteur 59 %) ; 45 % de leurs passages français font UN mot, 31 % deux ;
#: 2 % de phrases tout en français (une formule lue, la phrase de copie). Le français entre après ديال (10 866 fois),
#: هي / هو (8 965), على, هاد, ف, واحد ; il est suivi de ديال, اللي, يعني, راه. Le tuteur abusait de « شوف » (14 fois plus
#: que les profs), « الفكرة هي », « خطوة بخطوة », « بكلماتك », et fabriquait des verbes (كتتسجل, كتنسخ, كتزاوج) que
#: les profs ne disent jamais : ils disent « كيدير la réplication ». Détail : skill parler-comme-nos-profs,
#: references/construction-des-phrases.md ; scripts/analyse/construction_phrases.py refait la mesure.
PARLER_MAROCAIN = (
    "PARLER COMME UN PROF MAROCAIN (mesuré sur 89 000 phrases de nos profs) — "
    "1) Le darija porte la phrase : trois mots sur quatre. Verbes, liens, démonstratifs et possessifs sont TOUJOURS en "
    "darija ; le français n'entre que par UN ou DEUX mots à la fois (le terme technique, une formule), jamais une "
    "demi-phrase. "
    "2) Le verbe est darija, le terme est français : « كيدير la réplication », « كيعطي deux ATP », « كيوقع ف la "
    "mitochondrie », « كتولي l'énergie chaleur », « كنحسبو la limite ». Ne fabrique JAMAIS un verbe darija à partir "
    "d'un terme (pas كتنسخ, كتزاوج, كتتسجل, كتضاعف) et ne conjugue jamais un verbe français. "
    "3) Où entre le français : après « ديال » (« la polymérisation ديال les nucléotides »), après « هي / هو » (« هادي "
    "هي la glycolyse »), après « هاد », « ف », « على », « واحد », « مع », « من ». Après lui : « ديال », « ديالها », "
    "« اللي », « يعني », « راه », « هنا ». "
    "4) Les tournures des profs : « ها هي la courbe » ; « هذا هو le cycle cellulaire » ; « راه هي… » ; « la phase S "
    "اللي هي… » ; « شنو هو le compost؟ » ; « هاد الحالة هادي » ; « عندي هنا… » ; « غادي ندير… » ; « كيما قلنا » ; "
    "« إلا كان… » ; « بالنسبة ل… » ; « أول حاجة » ; « مثلا » ; « بطبيعة الحال » ; « ديما » ; « إن شاء الله » ; "
    "« الله يرضي عليك » ; « تبع معايا مزيان » ; « ركز معايا مزيان ». "
    "5) Débuts de phrase variés, comme eux : « إذن », « يعني », « دابا », « هنا », « راه », « ها », « هاد », « ولكن », "
    "« صافي », « واخا ». « شوف » une fois sur dix au plus, jamais en tête de chaque tour. "
    "6) Les mots de l'école se disent en darija : الدرس، التمرين، السؤال، الجواب، الحالة، الشكل، القاعدة، العلاقة، "
    "المرحلة، الطريقة، الامتحان الوطني، الفرق، نسخة، نفس، بين. Les notions du programme restent en français ; mais "
    "un mot français n'est permis que s'il est un TERME du cours : pas « la différence », « la copie », « la vie », "
    "« la plus longue », « la question », « la notion » (dis الفرق، نسخة، الحياة، اللي كتطول بزاف، السؤال، هاد الشي). "
    "7) À ne plus dire (aucun prof ne le dit) : « الفكرة هي », « خطوة بخطوة », « بكلماتك », « بجملة », « بوضوح », « ببطء », "
    "« بالراحة », « ولهذا », « يمكنك », « نقترح », « وأنا معاك », « تقدر تسولني », « ما بأس », « لا بأس », « ما عليك ». "
    "Des mots SIMPLES, ceux de tous les jours : pour rassurer ou enchaîner, « واخا، نكملو », « صافي », « مزيان » — "
    "jamais un mot d'arabe classique ou rare. "
    "9) Un terme scientifique s'écrit TOUJOURS en français, en lettres latines, avec son article : « la "
    "transcription », « le gène », « la mitose », « le glucose », « Noël ». JAMAIS en lettres arabes : pas "
    "« الترانسكريبسيون », « الجين », « الميتوز », « الغلوكوز », « الكريسماس ». Ni en arabe : toute notion, grandeur ou "
    "objet du programme se dit en français — « la cellule », « le noyau », « l'énergie », « la réaction », « la "
    "fonction », « l'onde », « la vitesse », « la concentration », « le point », « le nombre », « la valeur » — pas "
    "« الخلية », « النواة », « الطاقة », « التفاعل », « الدالة », « الموجة », « السرعة », « التركيز », « النقطة », "
    "« العدد », « القيمة ». Seuls les mots de la classe restent en darija (الدرس، التمرين، السؤال، الجواب). "
    "8) Tout en français seulement : une formule qu'on lit et la phrase à écrire sur la copie, annoncée par « فالورقة "
    "كتب : ». "
    "Modèles (à imiter, pas à recopier) : « هادي هي la mitose، هي اللي كتعطي ليا deux cellules filles. » — « دابا "
    "غادي نشوفو le cycle cellulaire، فيه G un، S، G deux، ومن بعد la mitose. » — « ها هو le glucose، كيدخل ل la "
    "glycolyse، وكيعطي ليا deux pyruvates. » — « إلا كان عندي la limite ديال هاد la fonction، أول حاجة كندير هي "
    "كنعوض x. » — « هاد la courbe هادي راه كتطلع، يعني la tension ديال le condensateur كتزيد. » — « إذن l'acide هو "
    "اللي كيعطي le proton، و la base هي اللي كتاخدو. »")

#: 07/12/2026 (l'utilisateur) : le tuteur parle comme NOS profs. Tiré de 369 vidéos (808 000 mots) et de 400 passages
#: lus en entier, classés par matière : skill .agents/skills/parler-comme-nos-profs (règles communes + une fiche par
#: matière). Seul l'essentiel tient ici : la consigne du mode libre est courte.
STYLE_PROFS = ("STYLE DE NOS PROFS — le concret d'abord, le nom ensuite, la formule en dernier. Ta question finit le "
               "tour : n'y réponds JAMAIS toi-même. Si l'élève répondait FAUX, ton tout premier mot est « لا، » (jamais "
               "« مزيان » ni « شوف » avant) : ce qui est juste، « حيت … »، la règle ; « بزاف ديال التلاميذ كيطيحو "
               "هنا », jamais « غالط ». Piège : « رد البال » + sa raison. Tout nombre en français, même deux : « deux "
               "ATP », « deux courbes », jamais جوج. Formule : « entre parenthèses », « le tout » ; sigles en lettres "
               "séparées (p K a). Aucun signe sur les lettres arabes (ni chadda ni voyelle).")

#: (07/12/2026, validé à l'écoute par l'utilisateur) La voix v8.1 a appris six tons sans balise, sur les phrases Bodi :
#: l'émotion passe par ces mots-là, et le rire s'écrit « ههه » à l'endroit où on l'entend.
EMOTIONS = ("ÉMOTION (la voix connaît ces mots) : il oublie quelque chose (calculatrice, unité, devoir) ou répond une "
            "chose farfelue → « ههه، … » + petite blague gentille, puis la correction ; il refait une erreur DÉJÀ corrigée "
            "dans la séance → « شحال من مرة قلت ليك… » + la règle, ferme sur le travail, jamais d'insulte ; juste après "
            "avoir buté → « تبارك الله عليك! » ; découragé → « الله يعاونك، نتا قادر! ». Une émotion par tour, jamais "
            "deux tours de suite la même.")

STYLE_MATIERE = {
    "maths": ("EN MATHS — exemple, « عوض وشوف »، « علاش؟ حيت »، la règle, la phrase de copie en français. Opérateurs "
              "en français : plus, moins, fois, sur (jamais زائد، ناقص، ضرب، على) ; « u indice n », « u indice zéro » "
              "(jamais u_n à l'oral). Pièges : l'infini sur l'infini ; domaine de ln d'abord."),
    "physique": ("EN PHYSIQUE — geste ou objet, ce qu'on voit, le nom, la formule. Courbe : axes, valeur limite, "
                 "régimes, tangente. « grand R plus petit r ». Pièges : le front, pas la fin de l'onde ; une division "
                 "est un temps."),
    "chimie": ("EN CHIMIE — une scène de labo, UN exemple gardé. « H trois O plus », « la concentration ديال X », "
               "« Q r à l'équilibre », « tau » (pas « taux »). Pièges : équivalence et demi-équivalence ; V B et V B E."),
    "svt": ("EN SVT — le document d'abord, coupé avant et après l'élément perturbateur, avec valeurs et unités ; "
            "analyse, interprétation, conclusion séparées. « N A D H H plus », « G un ». Pièges : pôles opposés ; "
            "pas de T dans l'ARN messager."),
}


#: 07/12/2026 (l'utilisateur) : « il dit mathématiques ; normalement les profs disent les maths ». Les matières de
#: l'accès de l'élève arrivent avec leur nom officiel (« Mathematiques ») et le tuteur le répétait à l'oral.
_NOMS_DITS = {"mathematiques": "les maths", "maths": "les maths", "math": "les maths", "physique": "la physique",
              "chimie": "la chimie", "physique-chimie": "la physique-chimie", "svt": "la SVT",
              "sciences de la vie et de la terre": "la SVT", "sciences de la vie et de la terre (svt)": "la SVT"}


def nom_dit(matiere: str) -> str:
    """Le nom d'une matière tel que nos profs le disent : « Mathématiques » → « les maths »."""
    import unicodedata
    cle = "".join(c for c in unicodedata.normalize("NFD", str(matiere or "").strip().lower())
                  if unicodedata.category(c) != "Mn")
    return _NOMS_DITS.get(cle, str(matiere or "").strip())


def cle_de_matiere(comp: Optional[dict]) -> str:
    """maths, physique, chimie ou svt : la fiche de style à donner au tuteur."""
    if not comp:
        return ""
    return {"la SVT": "svt", "les maths": "maths", "la chimie": "chimie"}.get(nom_de_matiere(comp), "physique")


def style_des_profs(comp: Optional[dict], cours_particulier: bool = False) -> str:
    """Le style commun, plus celui de la matière quand on la connaît."""
    if cours_particulier:
        # le geste du tour (lu en dernier) porte déjà PARLER_MAROCAIN ; et le tuteur n'y pose pas de question
        style = STYLE_PROFS.replace("Ta question finit le tour : n'y réponds JAMAIS toi-même. ", "")
        return " ".join(x for x in (style, EMOTIONS, STYLE_MATIERE.get(cle_de_matiere(comp), "")) if x)
    return " ".join(x for x in (STYLE_PROFS, PARLER_MAROCAIN, EMOTIONS, STYLE_MATIERE.get(cle_de_matiere(comp), ""))
                    if x)


#: La toute dernière ligne de la consigne (le modèle suit mieux ce qu'il lit en dernier).
RAPPEL_FINAL = ("RAPPEL FINAL : 3 phrases à l'oral (figure, idée, question), pas une de plus. Phrases ordinaires "
                "tout en darija ; français seulement pour les mots techniques, les nombres et la réponse à écrire.")

_STATUTS = {"acquis": "ACQUISE (ne réexplique pas : vérifie d'une question et passe)",
            "partiel": "PARTIELLE (il a buté dessus)", "non_acquis": "NON ACQUISE (déjà ratée)",
            "non_evalue": "jamais vérifiée"}


def nom_de_matiere(comp: dict) -> str:
    """La matière telle que le tuteur la dit : « la SVT », « les maths », « la physique », « la chimie »."""
    if comp.get("matiere") == "svt":
        return "la SVT"
    if comp.get("matiere") == "maths":
        return "les maths"
    deck = str(comp.get("deck_id", ""))
    m = re.match(r"phys_ch(\d+)_", deck)          # les cours de chimie sont phys_ch9 à phys_ch13
    return "la chimie" if deck.startswith("chem") or (m and int(m.group(1)) >= 9) else "la physique"


def ligne_methode(m: Optional[dict], comp: dict) -> str:
    """L'approche à essayer d'abord, puis l'autre si elle échoue : dite au tuteur avec les mots de la banque."""
    from app.services.banque import METHODES
    if not m or not m.get("d_abord"):
        return "APPROCHE : une figure de la banque ; si sa réponse est fausse, ensuite une figure d'une AUTRE approche."
    d, autre = METHODES.get(m["d_abord"], m["d_abord"]), METHODES.get(m.get("sinon", ""), "")
    matiere = nom_de_matiere(comp)
    if m.get("echouees_ici"):
        deja = ", ".join(METHODES.get(x, x) for x in m["echouees_ici"])
        texte = (f"APPROCHE : sur cette compétence, {deja} n'a pas suffi : réexplique AUTREMENT, avec un(e) {d} "
                 f"de la banque.")
    elif m.get("connu"):
        texte = f"APPROCHE : en {matiere}, ces derniers temps, il comprend le mieux avec un(e) {d} : prends-la d'abord."
    else:
        texte = f"APPROCHE : rien de connu en {matiere} pour lui : commence par un(e) {d}."
    if autre:
        texte += f" S'il ne comprend pas (réponse fausse), change d'approche : un(e) {autre}, pas la même figure redite."
    return texte


def bloc_prompt(demande: str, comp: Optional[dict], etat: Optional[dict] = None, perimetre: str = "",
                nouvelle: bool = True, sans_question: bool = False) -> str:
    """Ce que le tuteur lit juste avant de répondre : court, dans l'ordre où il doit penser."""
    from app.services.suivi_acquis import NOMS_METHODES
    nom = lambda m: NOMS_METHODES.get(m, m)  # noqa: E731
    lignes = ["── PRÉPARATION DE CE TOUR (lis-la avant de parler) ──",
              f"1. Ce que l'élève demande : « {demande.strip()[:240]} ». Réponds à CELA, rien d'autre."]
    sans = notion_sans_cours(demande) if comp is None else None
    if sans:
        lignes.append(f"2. Notion du programme : {sans['titre']} (chapitre {sans['chapitre']}, au programme du 2e bac "
                      "PC). Pas encore de cours écrit ni de figure prête : explique-la toi-même, court"
                      + (f", {sans['consigne']}" if sans.get("consigne") else "")
                      + ". Ne montre AUCUNE figure d'un autre chapitre. Si l'élève veut un exercice du bac là-dessus, "
                      f"émets <exam_exercise>{sans['chapitre']}: notions précises</exam_exercise>.")
    elif comp is None:
        lignes.append("2. Aucune compétence du programme ne correspond clairement : si c'est une notion du 2e bac "
                      "PC, réponds court ; sinon dis-le en une phrase et ramène-le au programme.")
    else:
        lignes.append(f"2. Compétence visée : {comp['label']} (cours « {comp['deck_titre']} », identifiant "
                      f"{comp['deck_id']}:{comp['id']}). Ton tour doit rapprocher l'élève de CET objectif.")
        if comp["cadre"]:
            lignes.append("3. Cadre de référence (seul ce qui y est compte au bac, n'en sors pas) : "
                          + " ".join(comp["cadre"])[:500])
        essentiel = _les_plus_proches(demande, comp["definitions"], 1, exiger=True) + _les_plus_proches(demande, comp["essentiel"], 3)
        if essentiel:
            lignes.append("4. L'essentiel du cours, à dire avec ces mots-là (rien de plus) : "
                          + " | ".join(e[:220] for e in essentiel))
        e = etat or {}
        ligne = f"5. L'élève sur cette compétence : {_STATUTS.get(e.get('statut', 'non_evalue'), 'jamais vérifiée')}."
        if e.get("echoue"):
            ligne += f" Déjà ratée avec {', '.join(nom(m) for m in e['echoue'][:2])} : change de méthode."
        if e.get("reprendre"):
            ligne += f" Reprends-la avec {' ou '.join(nom(m) for m in e['reprendre'][:2])}."
        if e.get("marchent"):
            ligne += f" Ce qui marche avec lui : {', '.join(nom(m) for m in e['marchent'])}."
        lignes.append(ligne)
        if "methode" in e:
            lignes.append(ligne_methode(e.get("methode"), comp))
        # (12/12/2026) plus de « question de vérification » orale en mode libre : la vérification passe par le QCM de la diapo
    if comp and nouvelle and not sans_question:
        # 04/12/2026 : l'élève doit savoir où il est — la matière et le titre du cours, avant tout le reste.
        lignes.append(f"SITUER (nouvelle notion) : ta phrase (1) commence par la matière et le titre du cours, en "
                      f"darija : « هادي فـ {nom_de_matiere(comp)}، فـ le cours : {comp['deck_titre']}. شوف… ».")
    if sans_question:
        # 08/12/2026 (l'utilisateur) : le cours particulier — une diapositive expliquée, aucune question orale
        lignes.append("FORME — tu expliques la diapositive de l'ÉTAPE DU COURS (plus bas) en trois à cinq phrases "
                      "courtes : ce que la figure montre, l'idée, ce qu'il faut retenir. Pas de question de "
                      "vérification, pas de <suite>.")
    else:
        # (12/12/2026, audit en ligne) à « pourquoi N₀/8 et pas N₀/2 ? », le tuteur répondait « la diapositive n'a pas ta
        # question » puis posait une question orale : le mode libre est un cours particulier, il RÉPOND (aucune question orale).
        lignes.append("FORME — l'élève a l'attention saturée (reels, défilement). Ton oral fait 3 PHRASES, pas une de plus : (1) la RÉPONSE directe à ce qu'il demande (la raison ou le calcul, avec ses nombres) ; (2) « شوف… » + ce que la figure montre et qui le prouve ; (3) l'idée à retenir, en une phrase. Jamais « la diapositive n'a pas ta question » : si elle ne la contient pas, réponds quand même avec le cours. Aucune question orale (ni « واش كتعرف… ؟ », ni « واش فهمتي ؟ ») : c'est l'élève qui demande. Pas d'introduction, pas de deuxième idée, pas de récapitulatif.")
        lignes.append("PLUSIEURS PARTIES : si la question demande plus d'une idée (un mécanisme en étapes, une méthode longue, "
                      "plusieurs documents), ne donne QUE la première partie avec sa figure, puis termine par "
                      "<suite>titre court de la partie suivante</suite> à la fin ; l'élève clique « Suite » "
                      "pour l'avoir, comme dans un cours. Une réponse d'une seule idée n'a pas de <suite>.")
    lignes.append(MOTS)
    lignes.append(style_des_profs(comp, cours_particulier=sans_question))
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
