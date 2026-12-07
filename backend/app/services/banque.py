"""La banque : tout ce que le tuteur peut MONTRER, en un seul catalogue (04/12/2026).

Avant, sept mécanismes choisissaient chacun de leur côté un visuel en mode libre (AutoMatch, suggestion
automatique, déclencheurs de mots, repli du catalogue…), par des scores de mots-clés, sans que le tuteur
sache ce qui allait s'ouvrir. Désormais :

1. la banque rassemble les figures DÉJÀ PRÊTES et validées — schémas et croquis dessinés à la main,
   animations scientifiques, modèles 3D, scènes à la craie des cours, ressources de la bibliothèque
   (images, simulations, vidéos) ;
2. à chaque tour, le serveur en propose quelques-unes au tuteur, les plus proches de la question ;
3. le tuteur décide lui-même s'il en montre une, et laquelle, avec ``<montrer>ID</montrer>`` ;
4. le serveur ouvre EXACTEMENT celle-là — plus de nouveau tirage par score derrière lui.

Un manque (rien de proche dans la banque) s'écrit dans ``data/banque_manques.jsonl`` : c'est la liste des
figures à ajouter.

Index par compétence (05/12/2026). Constat de l'utilisateur : sur « asymptote verticale », le tuteur a dessiné à main
levée une courbe fausse au lieu de prendre la figure de la banque. Chaque élément porte désormais :
  - ``competences`` : les compétences qu'il sert, « deck_id/K1 » (les scènes des cours les tiennent de leurs
    diapositives ; les autres sont rangées dans ``data/banque/index/<deck_id>.json``, voir docs/banque-index.md) ;
  - ``methode`` : l'approche qu'il propose (croquis légendé, animation pas à pas, simulation à manipuler, scène du
    cours…), pour réexpliquer AUTREMENT quand la première approche n'a pas marché.
Quand la compétence du tour est connue, ``candidats`` met d'abord les éléments de CETTE compétence, une approche
de chaque sorte, celle qui marche avec l'élève en tête.
"""
from __future__ import annotations

import hashlib
import json
import re
import time
import unicodedata
from functools import lru_cache
from pathlib import Path
from typing import Any, Iterable, Optional

from app.services.craie_courte import CONSIGNE_CRAIE

DATA = Path(__file__).resolve().parents[2] / "data"
COURS = DATA / "courses"
MANQUES = DATA / "banque_manques.jsonl"
INDEX = DATA / "banque" / "index"
ECARTES = DATA / "banque" / "ecartes.json"

BALISE_MONTRER = re.compile(r"<montrer>\s*([^<\s]+)\s*</montrer>", re.IGNORECASE)

#: Ce que l'élève voit, dit au tuteur en un mot.
TYPES = {
    "schema": "schéma",
    "croquis": "croquis",
    "animation": "animation",
    "modele3d": "modèle 3D",
    "scene": "scène du cours",
    "image": "image",
    "simulation": "simulation",
    "video": "vidéo",
}

#: Les approches, dites au tuteur. Deux éléments de méthodes différentes = deux façons d'expliquer.
METHODES = {
    "croquis": "croquis légendé",
    "schema": "schéma bilan",
    "animation": "animation pas à pas",
    "manipulable": "simulation à manipuler",
    "scene": "scène du cours à la craie",
    "modele3d": "modèle 3D",
    "image": "image réelle",
}
#: L'approche par défaut de chaque type d'élément.
METHODE_DU_TYPE = {"croquis": "croquis", "schema": "schema", "animation": "animation", "modele3d": "modele3d",
                   "scene": "scene", "simulation": "manipulable", "image": "image", "video": "animation"}
#: Les approches proches : deux approches d'une même famille ne font pas deux façons d'expliquer.
FAMILLE = {"scene": "deroule", "animation": "deroule", "croquis": "fixe", "schema": "fixe",
           "manipulable": "manipule", "modele3d": "manipule", "image": "reel"}
#: Le type d'élément d'un visuel créé pour la banque, selon son approche.
TYPE_DE_METHODE = {"croquis": "croquis", "schema": "schema", "animation": "animation", "manipulable": "simulation",
                   "scene": "scene", "modele3d": "modele3d", "image": "image"}

_MOTS_VIDES = set("""
le la les un une des du de d l et ou a au aux en dans sur sous par pour avec sans ce cet cette ces son sa ses
leur leurs qui que quoi dont est sont etre avoir fait faire plus moins tres bien tout tous toute toutes comme
mais donc car ni ne pas se si on il elle ils elles nous vous je tu me te moi toi y alors quand comment pourquoi
explique expliquer explique-moi donne donner moi montre montrer dessine dessiner schema cours lecon chapitre
exemple exercice bac question reponse merci oui non ok
exercices examen examens national nationale sujet sujets feuille session normale rattrapage partie premiere deuxieme
code tel telle reproduite redessine enonce officiel officielle donnee donnees numero numeros document documents
""".split())


def normaliser(texte: str) -> str:
    texte = unicodedata.normalize("NFD", (texte or "").lower())
    texte = "".join(c for c in texte if unicodedata.category(c) != "Mn")
    return re.sub(r"[^0-9a-z؀-ۿ]+", " ", texte).strip()


#: La darija transcrite en lettres arabes (« شرح ليا الدوال والنهايات ») : les notions du BAC en français.
_ARABE = {
    "نهاية": "limite", "نهايات": "limite", "دالة": "fonction", "دوال": "fonction", "مشتقة": "derivee",
    "اشتقاق": "derivation", "متتالية": "suite", "متتاليات": "suite", "تكامل": "integrale", "احتمال": "probabilite",
    "احتمالات": "probabilite", "لوغاريتم": "logarithme", "اسية": "exponentielle", "عقدية": "complexe",
    "استمرارية": "continuite", "اتصال": "continuite", "موجة": "onde", "موجات": "onde", "ضوء": "lumiere",
    "مكثف": "condensateur", "وشيعة": "bobine", "تذبذب": "oscillation", "تذبذبات": "oscillation",
    "اشعاع": "radioactivite", "نشاط": "radioactivite", "نواة": "noyau", "تنفس": "respiration",
    "تخمر": "fermentation", "عضلة": "muscle", "عضلات": "muscle", "تقلص": "contraction", "وراثة": "genetique",
    "جين": "gene", "صبغي": "chromosome", "صبغيات": "chromosome", "بروتين": "proteine", "انقسام": "mitose",
    "حمض": "acide", "قاعدة": "base", "تفاعل": "reaction", "سرعة": "vitesse", "معايرة": "titrage", "عمود": "pile",
    "تحليل": "electrolyse", "استرة": "esterification", "ميكانيك": "mecanique", "سقوط": "chute",
    "نيوتن": "newton", "قمر": "satellite", "نواس": "pendule", "طاقة": "energie",
}


def _sans_prefixes(m: str) -> str:
    """« والنهايات » → « نهايات » : la conjonction و puis l'article ال."""
    if m.startswith("و") and len(m) > 4:
        m = m[1:]
    if m.startswith("ال") and len(m) > 4:
        m = m[2:]
    return m


#: Sigles de deux lettres qui SONT la notion (05/12/2026 : « شنو هو le pH ؟ » ne trouvait aucun cours).
_SIGLES_COURTS = frozenset({"ph", "rc", "rl", "lc", "ka", "ke", "ln"})


def mots(texte: str) -> set[str]:
    sortie = set()
    for m in normaliser(texte).split():
        if "؀" <= m[:1] <= "ۿ":
            m = _sans_prefixes(m)
            if m in _ARABE:
                sortie.add(_ARABE[m])
        if (len(m) < 3 and m not in _SIGLES_COURTS) or m in _MOTS_VIDES:
            continue
        sortie.add(m)
        # pluriels et accords simples : « oscillations » trouve « oscillation »
        if len(m) > 4 and m.endswith(("s", "x")):
            sortie.add(m[:-1])
    return sortie


def matiere_de(texte: str) -> str:
    """Trois familles : svt, maths, pc (physique et chimie ensemble, comme au BAC PC)."""
    t = normaliser(texte)
    if "svt" in t or "biolog" in t or "geolog" in t:
        return "svt"
    if "math" in t:
        return "maths"
    if "phys" in t or "chim" in t or "chem" in t:
        return "pc"
    return ""


def _item(ident: str, genre: str, titre: str, matiere: str, chapitre: str, notions: Iterable[str],
          ouvrir: dict[str, Any], competences: Iterable[str] = (), methode: str = "") -> dict[str, Any]:
    notions = [n for n in notions if n]
    return {
        "id": ident,
        "type": genre,
        "titre": (titre or "").strip()[:140],
        "matiere": matiere,
        "chapitre": (chapitre or "").strip()[:100],
        "notions": notions[:12],
        "ouvrir": ouvrir,
        "competences": sorted(set(competences)),
        "methode": methode or METHODE_DU_TYPE.get(genre, genre),
        "_mots_titre": mots(titre),
        "_mots": mots(" ".join([titre or "", chapitre or "", *notions])),
    }


# ── Les sources fixes (construites une fois) ──────────────────────────────────

def _schemas() -> list[dict]:
    from app.services.schema_catalog import SCHEMA_CATALOG
    sortie = []
    for s in SCHEMA_CATALOG:
        meta = s.get("metadata") or {}
        genre = "croquis" if meta.get("resourceRole") == "teacher_sketch" else "schema"
        notions = list(s.get("keywords") or []) + list(meta.get("llmIntents") or [])
        sortie.append(_item(f"schema:{s['id']}", genre, s.get("title", ""), matiere_de(s.get("subject", "")),
                            meta.get("chapter", ""), notions, {"schema_id": s["id"]}))
    return sortie


def _animations() -> list[dict]:
    from app.services.scientific_presets import SCIENTIFIC_PRESETS
    return [
        _item(f"preset:{pid}", "animation", d.get("title", ""), matiere_de(d.get("subject", "")), "",
              d.get("keywords") or [], {"preset_id": pid})
        for pid, d in SCIENTIFIC_PRESETS.items()
    ]


def _modeles_3d() -> list[dict]:
    from app.services.scientific_visual_skill import MODELES_3D
    return [
        _item(f"modele3d:{mid}", "modele3d", d.get("title", ""), matiere_de(d.get("subject", "")), "",
              d.get("keywords") or [], {"model_id": mid})
        for mid, d in MODELES_3D.items()
    ]


def ident_de_scene(url: str) -> str:
    return "scene:" + hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]


def _fichiers_des_cours() -> list[Path]:
    """Les cours, la version à jour (`en_attente/`) d'abord."""
    return sorted(COURS.glob("en_attente/*.json")) + sorted(COURS.glob("*.json"))


def _scenes_des_cours() -> list[dict]:
    """Les scènes à la craie des cours : les dessins de meilleure qualité de l'application.

    Chaque scène garde les compétences de ses diapositives (05/12/2026) : c'est ce qui la fait remonter quand la
    compétence du tour est connue, même si l'élève l'a demandée avec d'autres mots. Les cours refaits (`en_attente/`)
    sont lus d'abord, et les images réelles des diapositives entrent aussi (type « image »)."""
    vues: dict[str, dict] = {}
    for f in _fichiers_des_cours():
        try:
            cours = json.loads(f.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            continue
        if not isinstance(cours, dict) or not cours.get("activities"):
            continue
        deck_id = str(cours.get("stable_id") or cours.get("id") or f.stem)
        matiere = matiere_de(f.name)
        for activite in cours.get("activities") or []:
            for diapo in activite.get("slides") or []:
                visuel = diapo.get("visual") if isinstance(diapo, dict) else None
                if not isinstance(visuel, dict) or visuel.get("kind") not in ("simulation", "image"):
                    continue
                url = str(visuel.get("url") or "")
                comps = [f"{deck_id}/{c}" for c in diapo.get("competence_ids") or [] if c]
                if url in vues:
                    vues[url]["competences"] = sorted(set(vues[url]["competences"]) | set(comps))
                    continue
                legende = visuel.get("caption") or diapo.get("title") or ""
                notions = [diapo.get("title", ""), visuel.get("alt", "")]
                if visuel["kind"] == "image":
                    if url.startswith("/media/images/"):
                        ident = "image:" + hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
                        vues[url] = _item(ident, "image", legende, matiere, cours.get("title", ""), notions,
                                          {"url": url, "caption": legende, "media_type": "image"}, comps)
                    continue
                if not url.startswith("/media/simulations/") or "/shared/" in url:
                    continue
                vues[url] = _item(ident_de_scene(url), "scene", legende, matiere, cours.get("title", ""), notions,
                                  {"url": url, "caption": legende}, comps)
    return list(vues.values())


#: L'écran de chaque matière (07/12/2026, l'utilisateur : « il doit donner des infos sur la matière et poser les
#: différents cours disponibles avec la possibilité de choisir des écrans… et mettre dans la banque comme pour les
#: autres »). Il est construit à l'ouverture pour l'élève (services/plan_matiere.py) : l'épreuve du national, les cours
#: cliquables avec leur fréquence au national et l'état de l'élève.
ECRANS_DES_MATIERES = (
    ("plan:svt", "svt", "", "Les cours de SVT et le national : choisir son cours",
     ["svt", "sciences de la vie et de la terre", "programme", "cours", "chapitres", "national", "examen", "plan"]),
    ("plan:physique", "pc", "physique", "Les cours de physique et le national : choisir son cours",
     ["physique", "programme", "cours", "chapitres", "national", "examen", "plan"]),
    ("plan:chimie", "pc", "chimie", "Les cours de chimie et le national : choisir son cours",
     ["chimie", "programme", "cours", "chapitres", "national", "examen", "plan"]),
    ("plan:maths", "maths", "", "Les cours de maths et le national : choisir son cours",
     ["maths", "mathématiques", "programme", "cours", "chapitres", "national", "examen", "plan"]),
)


def _ecrans_des_matieres() -> list[dict]:
    return [_item(ident, "scene", titre, matiere, "Programme de la matière", notions,
                  {"plan_matiere": matiere, "partie": partie}, methode="scene")
            for ident, matiere, partie, titre, notions in ECRANS_DES_MATIERES]


def _lire_index() -> list[tuple[str, dict]]:
    sortie = []
    for f in sorted(INDEX.glob("*.json")):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            print(f"[Banque] index {f.name} illisible : {e}")
            continue
        if isinstance(d, dict):
            sortie.append((str(d.get("deck_id") or f.stem), d))
    return sortie


def _visuels_crees() -> list[dict]:
    """Les visuels créés pour la banque (``nouveaux`` de chaque fichier d'index)."""
    sortie = []
    for deck_id, d in _lire_index():
        matiere = matiere_de(deck_id)
        for v in d.get("nouveaux") or []:
            if not isinstance(v, dict) or not v.get("id") or not v.get("url"):
                continue
            methode = v.get("methode") if v.get("methode") in METHODES else "animation"
            sortie.append(_item(v["id"], TYPE_DE_METHODE[methode], v.get("titre", ""), matiere,
                                v.get("chapitre") or d.get("titre", ""), v.get("notions") or [],
                                {"url": v["url"], "caption": v.get("titre", "")},
                                [f"{deck_id}/{c}" for c in v.get("competences") or []], methode))
    return sortie


def _annotations() -> dict[str, dict]:
    """id d'un élément existant → {competences, methode} rangés dans l'index (``existants``)."""
    out: dict[str, dict] = {}
    for deck_id, d in _lire_index():
        for e in d.get("existants") or []:
            if not isinstance(e, dict):
                continue
            ident = e.get("id") or (ident_de_scene(e["url"]) if e.get("url") else "")
            if not ident:
                continue
            a = out.setdefault(ident, {"competences": set(), "methode": ""})
            a["competences"] |= {f"{deck_id}/{c}" for c in e.get("competences") or []}
            a["methode"] = e.get("methode") or a["methode"]
    return out


@lru_cache(maxsize=1)
def banque_fixe() -> tuple[dict, ...]:
    items: list[dict] = []
    vus: set[str] = set()
    for source in (_schemas, _animations, _modeles_3d, _scenes_des_cours, _visuels_crees, _ecrans_des_matieres):
        try:
            for it in source():
                if it["id"] not in vus:
                    vus.add(it["id"])
                    items.append(it)
        except Exception as e:  # noqa: BLE001 — une source cassée ne prive pas des autres
            print(f"[Banque] source {source.__name__} ignorée : {e}")
    items = [it for it in items if it["id"] not in ecartes() and not feuille_d_examen(it)]
    try:
        annotations = _annotations()
    except Exception as e:  # noqa: BLE001
        print(f"[Banque] annotations ignorées : {e}")
        annotations = {}
    for it in items:
        a = annotations.get(it["id"])
        if a:
            it["competences"] = sorted(set(it["competences"]) | a["competences"])
            if a["methode"] in METHODES:
                it["methode"] = a["methode"]
    return tuple(items)


_FEUILLE_URL = re.compile(r"/enonce[^/]*\.html", re.I)
_FEUILLE_TITRE = re.compile(r"la feuille (?:du sujet|de l.examen)", re.I)


def feuille_d_examen(it: dict) -> bool:
    """La feuille d'un sujet du national reproduite dans un cours (« National 2016, session normale : la feuille du
    sujet »). 06/12/2026 (l'utilisateur, aide sur la question 5 de SVT 2019 rattrapage) : la banque l'a montrée
    comme figure d'explication — l'élève a vu la feuille d'un AUTRE examen. Elle reste dans son cours ; en mode
    libre, les sujets du national s'ouvrent dans le panneau d'examen, jamais comme une figure."""
    url = str((it.get("ouvrir") or {}).get("url") or "")
    return bool(_FEUILLE_URL.search(url) or _FEUILLE_TITRE.search(str(it.get("titre") or "")))


def ecartes() -> set[str]:
    """Les figures retirées de la banque (``data/banque/ecartes.json``) : courbes à main levée inexactes, hors
    programme. 05/12/2026 : le croquis des asymptotes en Bézier sortait en tête pour « asymptote verticale »."""
    try:
        d = json.loads(ECARTES.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return set()
    return {str(e.get("id")) for e in d.get("ecartes") or [] if isinstance(e, dict) and e.get("id")}


def cle_competence(comp: Optional[dict]) -> str:
    """« deck_id/K1 » : la clé d'une compétence dans l'index de la banque."""
    return f"{comp['deck_id']}/{comp['id']}" if comp and comp.get("deck_id") and comp.get("id") else ""


def de_la_competence(items: Iterable[dict], competence: str) -> list[dict]:
    """Les éléments rangés sous une compétence « deck_id/K1 »."""
    return [it for it in items if competence and competence in it.get("competences", ())]


def items_des_ressources(ressources: Iterable[dict], matieres_des_lecons: Optional[dict] = None) -> list[dict]:
    """Les ressources de la bibliothèque chargées pour la séance (table lesson_resources)."""
    sortie = []
    for r in ressources or []:
        genre = str(r.get("resource_type") or "").lower()
        if genre not in ("image", "simulation", "video"):
            continue
        if not r.get("id"):
            continue
        concepts = r.get("concepts") or []
        if isinstance(concepts, str):
            concepts = [concepts]
        matiere = matiere_de(str((matieres_des_lecons or {}).get(r.get("lesson_id"), "")))
        sortie.append(_item(f"resource:{r['id']}", genre, r.get("title", ""), matiere,
                            r.get("section_title", ""), [*map(str, concepts), r.get("description", "") or ""],
                            {"resource_id": r["id"]}))
    return sortie


# ── Le choix des candidats ────────────────────────────────────────────────────

def _note_texte(it: dict, m_demande: set, m_contexte: set) -> float:
    return (2.0 * len(m_demande & it["_mots"]) + 1.0 * len(m_demande & it["_mots_titre"])
            + 0.5 * len(m_contexte & it["_mots"]))


def _de_la_competence_varies(items: Iterable[dict], competence: str, m_demande: set, m_contexte: set,
                             preferees: list[str], evitees: set[str], deja: set[str], n: int) -> list[dict]:
    """Les éléments de la compétence du tour : une approche de chaque sorte, l'approche préférée en tête.

    Dans une même approche, le plus proche de la demande gagne (et celui qui n'a pas encore été montré) ; les approches
    qui ont échoué sur cette compétence passent en dernier ; une approche de chaque FAMILLE passe avant une deuxième
    approche d'une même famille (une scène puis une animation, c'est presque la même explication)."""
    meilleurs: dict[str, tuple[float, dict]] = {}
    for it in de_la_competence(items, competence):
        note = _note_texte(it, m_demande, m_contexte) + 1.0
        if it["id"] in deja:
            note *= 0.4
        m = it.get("methode") or ""
        if m not in meilleurs or note > meilleurs[m][0]:
            meilleurs[m] = (note, it)

    def rang(m: str) -> tuple:
        famille = FAMILLE.get(m, m)
        pref = next((i for i, p in enumerate(preferees) if p == m), None)
        pref_famille = next((i for i, p in enumerate(preferees) if FAMILLE.get(p, p) == famille), None)
        place = pref if pref is not None else (pref_famille + 0.5 if pref_famille is not None else 99)
        return (m in evitees, place, -meilleurs[m][0])

    ordre = sorted(meilleurs, key=rang)
    choisis, familles = [], set()
    for m in ordre:                                   # d'abord une approche par famille
        if FAMILLE.get(m, m) not in familles:
            familles.add(FAMILLE.get(m, m))
            choisis.append(meilleurs[m][1])
    for m in ordre:                                   # puis les autres approches
        if meilleurs[m][1] not in choisis:
            choisis.append(meilleurs[m][1])
    return choisis[:n]


def candidats(demande: str, items: Iterable[dict], contexte: str = "", matiere: str = "",
              n: int = 8, deja_montres: Iterable[str] = (), chapitre_vise: str = "", competence: str = "",
              methodes_preferees: Iterable[str] = (), methodes_evitees: Iterable[str] = ()) -> list[dict]:
    """Les éléments les plus proches de la demande, variés (pas plus de 3 du même type).

    ``chapitre_vise`` : le cours de la compétence du tour. Un élément rangé dans un AUTRE cours est fortement
    déclassé (04/12/2026 : pour la secousse, trois feuilles du national sur la respiration remontaient par des mots
    comme « sujet » ou « examen »).

    ``competence`` (« deck_id/K1 », 05/12/2026) : quand la compétence du tour est connue, ses éléments passent en tête,
    une approche de chaque sorte (au plus 4), ``methodes_preferees`` d'abord (ce qui marche avec l'élève dans la
    matière), ``methodes_evitees`` en dernier (ce qui a déjà échoué sur cette compétence). Le tuteur a ainsi toujours
    une figure de la banque, et de quoi réexpliquer autrement."""
    items = list(items)
    m_chapitre = mots(chapitre_vise)
    m_demande = mots(demande)
    m_contexte = mots(contexte) - m_demande
    deja = set(deja_montres)
    choisis: list[dict] = []
    if competence:
        choisis = _de_la_competence_varies(items, competence, m_demande, m_contexte, list(methodes_preferees),
                                           set(methodes_evitees), deja, min(4, n))
    if not m_demande and not m_contexte:
        return choisis
    notes = []
    for it in items:
        score = _note_texte(it, m_demande, m_contexte)
        if score <= 0:
            continue
        if matiere and it["matiere"] and it["matiere"] != matiere:
            score *= 0.3
        if m_chapitre and it.get("chapitre") and len(m_chapitre & mots(it["chapitre"])) < 2:
            score *= 0.3
        if it["id"] in deja:
            score *= 0.5
        if it["type"] in ("scene", "croquis", "animation", "modele3d", "simulation"):
            score *= 1.15          # dessinés et validés : la meilleure qualité
        notes.append((score, it))
    notes.sort(key=lambda x: -x[0])
    par_type: dict[str, int] = {}
    for it in choisis:
        par_type[it["type"]] = par_type.get(it["type"], 0) + 1
    for score, it in notes:
        if len(choisis) >= n or score < 2.0:
            break
        if it in choisis or par_type.get(it["type"], 0) >= 3:
            continue
        par_type[it["type"]] = par_type.get(it["type"], 0) + 1
        choisis.append(it)
    return choisis


def bloc_prompt(choisis: list[dict], methode: Optional[dict] = None) -> str:
    """Placé à la FIN de la consigne (04/12/2026) : au début, les consignes d'écran venues après le contredisaient.

    ``methode`` (05/12/2026) : l'approche à essayer d'abord et l'autre (suivi_acquis.methode_a_essayer)."""
    entete = "── BANQUE : figures prêtes pour CE tour (c'est TOI qui choisis) ──\n"
    if not choisis:
        return (entete + "Rien de prêt dans la banque pour cette question. Un tableau court ÉCRIT suffit (titre, phrases, "
                "formules, tableau) ; tu ne DESSINES jamais toi-même : ni étape draw, ni ligne scientific, graph, "
                "diagram ou illustration — en mode libre, seule la banque dessine (05/12/2026). Ne dis pas "
                "« regarde le dessin ».\n" + CONSIGNE_CRAIE)
    lignes = [
        f"- {it['id']} | {METHODES.get(it.get('methode', ''), TYPES.get(it['type'], it['type']))} | {it['titre']}"
        + (f" ({it['chapitre']})" if it["chapitre"] and it["chapitre"] not in it["titre"] else "")
        for it in choisis
    ]
    return (
        entete
        + "\n".join(lignes)
        + _ligne_approche(choisis, methode)
        + "\n\nCes règles passent AVANT toute autre consigne sur le tableau ou les écrans :\n"
        "- JAMAIS de croquis, de courbe, de graphe ou de figure dessinée par toi (étape draw, ligne scientific, graph, "
        "diagram, SVG, tableau qui imite une courbe) : en mode libre, seule la banque dessine ; un dessin improvisé est faux (05/12/2026 : une asymptote "
        "verticale dessinée en pic plat au lieu d'une branche qui part à l'infini).\n"
        "- Tu EXPLIQUES une notion et l'une de ces figures la montre : écris <montrer>ID</montrer> avec l'ID "
        "complet tel qu'il est écrit ci-dessus (une seule), AU LIEU d'écrire un tableau. Elle s'ouvre pendant que "
        "tu parles : guide le regard (« شوف… », « regarde… »), puis finis par ta question de vérification.\n"
        "- Elle EST ton tableau : aucun bloc <ui> ce tour.\n"
        "- Choisis le type qui sert l'idée : animation pour un mécanisme qui se déroule, croquis pour une "
        "structure à nommer ou un bilan, scène du cours pour une expérience ou un document du bac.\n"
        "- Aucune ne colle à la notion : pas de <montrer>, un tableau court.\n"
        "- Tour sans idée nouvelle (tu juges seulement une réponse, tu poses une question) : rien à montrer.\n"
        "- L'élève demande un exercice du bac : il s'ouvre TOUT DE SUITE, sans explication avant (05/12/2026, "
        "l'utilisateur : l'explication à la demande). Une seule phrase courte en darija qui l'annonce, pas de "
        "<montrer>, puis <exam_exercise>identifiant:compétence mots-clés précis</exam_exercise> : "
        "l'identifiant de la compétence visée tel qu'il est écrit dans la préparation du tour, puis 2 à 5 mots "
        "de la notion exacte (ex. <exam_exercise>svt_ch2_role_muscle_strie_squelettique:C2 myogramme sommation "
        "tétanos</exam_exercise>). Sans compétence visée : les mots-clés seuls. Seuls les exercices du national "
        "câblés sur cette compétence et ces notions s'ouvrent. Ne lis pas l'énoncé, ne donne pas la réponse, pas de tableau : "
        "l'élève demandera l'aide (bouton « Aide au tableau ») s'il en a besoin.\n- "
        + CONSIGNE_CRAIE
    )


def _ligne_approche(choisis: list[dict], methode: Optional[dict]) -> str:
    if not methode or not methode.get("d_abord"):
        return ""
    d, autre = methode["d_abord"], methode.get("sinon", "")
    present = {it.get("methode") for it in choisis}
    texte = ""
    if d in present:
        texte = f"\nApproche à prendre d'abord avec CET élève : {METHODES.get(d, d)}."
    if autre and autre in present:
        texte += (f" Si sa réponse est fausse, le tour suivant montre plutôt une figure « {METHODES.get(autre, autre)} »"
                  " (une autre façon d'expliquer), pas la même figure.")
    return texte


def lire_choix(reponse: str) -> Optional[str]:
    m = BALISE_MONTRER.search(reponse or "")
    return m.group(1).strip() if m else None


def retrouver(ident: str, items: dict, proposes: Iterable[str] = ()) -> Optional[dict]:
    """L'élément que le tuteur a voulu montrer, même s'il a mal recopié l'identifiant.

    Essai réel du 04/12 : 3 fois sur 16, le modèle écrit « svt_croquis_glycolyse » sans « schema: » ; sans cette
    tolérance, rien ne s'ouvrait. Les éléments proposés ce tour passent avant le reste de la banque.
    """
    if not ident:
        return None
    if ident in items:
        return items[ident]
    cle = ident.strip().strip("«»\"'`").lower()
    queue = cle.split(":", 1)[-1]
    for groupe in (list(proposes), list(items.keys())):
        for i in groupe:
            il = i.lower()
            if il == cle or il.split(":", 1)[-1] == queue:
                return items.get(i)
    return None


def noter_manque(demande: str, matiere: str) -> None:
    try:
        with MANQUES.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"t": int(time.time()), "matiere": matiere, "demande": (demande or "")[:300]},
                               ensure_ascii=False) + "\n")
    except Exception:  # noqa: BLE001
        pass
