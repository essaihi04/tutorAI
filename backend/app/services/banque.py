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

DATA = Path(__file__).resolve().parents[2] / "data"
COURS = DATA / "courses"
MANQUES = DATA / "banque_manques.jsonl"
#: Un index par cours : chaque visuel relié à ses compétences et à sa méthode (contrat : data/banque/README.md).
INDEX = DATA / "banque"

#: La MANIÈRE dont un visuel explique, pour proposer une autre approche quand la première n'a pas marché.
METHODES = {
    "croquis": "croquis légendé",
    "animation": "animation pas à pas",
    "simulation": "simulation à manipuler",
    "scene": "scène du cours",
    "modele3d": "modèle 3D",
    "image": "image",
}
#: La méthode dans le vocabulaire du suivi des acquis (`suivi_acquis.NOMS_METHODES`).
SUIVI_DE_LA_METHODE = {"croquis": "schema", "animation": "animation", "simulation": "simulation",
                       "scene": "scene", "modele3d": "simulation", "image": "image"}
METHODE_DU_TYPE = {"croquis": "croquis", "schema": "croquis", "animation": "animation", "modele3d": "modele3d",
                   "scene": "scene", "image": "image", "simulation": "simulation", "video": "animation"}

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

_MOTS_VIDES = set("""
le la les un une des du de d l et ou a au aux en dans sur sous par pour avec sans ce cet cette ces son sa ses
leur leurs qui que quoi dont est sont etre avoir fait faire plus moins tres bien tout tous toute toutes comme
mais donc car ni ne pas se si on il elle ils elles nous vous je tu me te moi toi y alors quand comment pourquoi
explique expliquer explique-moi donne donner moi montre montrer dessine dessiner schema cours lecon chapitre
exemple exercice bac question reponse merci oui non ok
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


def mots(texte: str) -> set[str]:
    sortie = set()
    for m in normaliser(texte).split():
        if "؀" <= m[:1] <= "ۿ":
            m = _sans_prefixes(m)
            if m in _ARABE:
                sortie.add(_ARABE[m])
        if len(m) < 3 or m in _MOTS_VIDES:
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
          ouvrir: dict[str, Any]) -> dict[str, Any]:
    notions = [n for n in notions if n]
    return {
        "id": ident,
        "type": genre,
        "titre": (titre or "").strip()[:140],
        "matiere": matiere,
        "chapitre": (chapitre or "").strip()[:100],
        "notions": notions[:12],
        "ouvrir": ouvrir,
        "methode": METHODE_DU_TYPE.get(genre, "croquis"),
        "approche": "",
        "competences": [],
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


def _scenes_des_cours() -> list[dict]:
    """Les scènes à la craie des cours : les dessins de meilleure qualité de l'application."""
    vues: dict[str, dict] = {}
    for f in sorted(COURS.glob("*.json")):
        try:
            cours = json.loads(f.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            continue
        if not isinstance(cours, dict) or not cours.get("activities"):
            continue
        matiere = matiere_de(f.name)
        for activite in cours.get("activities") or []:
            for diapo in activite.get("slides") or []:
                visuel = diapo.get("visual") if isinstance(diapo, dict) else None
                if not isinstance(visuel, dict) or visuel.get("kind") != "simulation":
                    continue
                url = str(visuel.get("url") or "")
                if not url.startswith("/media/simulations/") or "/shared/" in url or url in vues:
                    continue
                legende = visuel.get("caption") or diapo.get("title") or ""
                ident = "scene:" + hashlib.sha1(url.encode("utf-8")).hexdigest()[:10]
                vues[url] = _item(ident, "scene", legende, matiere, cours.get("title", ""),
                                  [diapo.get("title", ""), visuel.get("alt", "")],
                                  {"url": url, "caption": legende})
    return list(vues.values())


def lire_index() -> list[dict]:
    """Les index par cours (`data/banque/<deck_id>.json`), dans l'ordre des fichiers."""
    sortie = []
    for f in sorted(INDEX.glob("*.json")):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as e:
            print(f"[Banque] index {f.name} illisible : {e}")
            continue
        if isinstance(d, dict) and d.get("deck_id"):
            sortie.append(d)
    return sortie


def _appliquer_index(items: list[dict]) -> list[dict]:
    """Relie chaque visuel à ses compétences (deck_id:id) et à sa méthode ; ajoute les visuels définis par un index
    (scènes versées depuis les diapositives, animations et simulations créées pour la banque)."""
    par_id = {it["id"]: it for it in items}
    # une diapositive d'un cours publié est déjà une scène (`scene:<sha1>`) : l'index la complète, sans doublon
    par_url = {it["ouvrir"]["url"]: it for it in items if isinstance(it.get("ouvrir"), dict) and it["ouvrir"].get("url")}
    for index in lire_index():
        deck = index["deck_id"]
        matiere = index.get("matiere") or matiere_de(deck)
        for e in index.get("items") or []:
            ident = str(e.get("id") or "")
            if not ident:
                continue
            it = par_id.get(ident) or par_url.get(str((e.get("ouvrir") or {}).get("url") or "") or None)
            if it is None:
                ouvrir = e.get("ouvrir")
                if not isinstance(ouvrir, dict) or not ouvrir:
                    print(f"[Banque] {deck} : {ident} inconnu et sans « ouvrir », ignoré")
                    continue
                it = _item(ident, str(e.get("type") or "scene"), e.get("titre", ""), matiere,
                           e.get("chapitre") or index.get("titre", ""), e.get("notions") or [], ouvrir)
                items.append(it)
                par_id[ident] = it
                if ouvrir.get("url"):
                    par_url[ouvrir["url"]] = it
            for cid in e.get("competences") or []:
                cle = f"{deck}:{cid}"
                if cle not in it["competences"]:
                    it["competences"].append(cle)
            if e.get("methode") in METHODES:
                it["methode"] = e["methode"]
            if e.get("approche"):
                it["approche"] = str(e["approche"])[:160]
            if e.get("notions"):
                it["_mots"] = it["_mots"] | mots(" ".join(map(str, e["notions"])))
    return items


@lru_cache(maxsize=1)
def banque_fixe() -> tuple[dict, ...]:
    items: list[dict] = []
    for source in (_schemas, _animations, _modeles_3d, _scenes_des_cours):
        try:
            items.extend(source())
        except Exception as e:  # noqa: BLE001 — une source cassée ne prive pas des autres
            print(f"[Banque] source {source.__name__} ignorée : {e}")
    try:
        items = _appliquer_index(items)
    except Exception as e:  # noqa: BLE001
        print(f"[Banque] index ignorés : {e}")
    return tuple(items)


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

def candidats(demande: str, items: Iterable[dict], contexte: str = "", matiere: str = "",
              n: int = 8, deja_montres: Iterable[str] = (), competence: Optional[dict] = None,
              methode_d_abord: str = "", methodes_evitees: Iterable[str] = ()) -> list[dict]:
    """Les éléments les plus proches de la demande, variés (pas plus de 3 du même type).

    `competence` (celle du tour, `fiche_libre.trouver`) : les visuels indexés sur elle passent devant, même sans
    mot commun avec la demande, et l'on en garde au moins deux MÉTHODES différentes (une autre approche si la
    première ne passe pas). `methode_d_abord` : celle qui marche avec l'élève ; `methodes_evitees` : celles qui ont
    déjà échoué sur cette compétence (reculées, pas retirées).
    """
    m_demande = mots(demande)
    m_contexte = mots(contexte) - m_demande
    cle_comp = f"{competence['deck_id']}:{competence['id']}" if competence else ""
    if not m_demande and not m_contexte and not cle_comp:
        return []
    deja = set(deja_montres)
    evitees = set(methodes_evitees)
    notes = []
    for it in items:
        score = 2.0 * len(m_demande & it["_mots"]) + 1.0 * len(m_demande & it["_mots_titre"])
        score += 0.5 * len(m_contexte & it["_mots"])
        sur_la_competence = bool(cle_comp) and cle_comp in it.get("competences", ())
        if sur_la_competence:
            score += 6.0
        if score <= 0:
            continue
        if matiere and it["matiere"] and it["matiere"] != matiere:
            score *= 0.3
        if it["id"] in deja:
            score *= 0.5
        if it["type"] in ("scene", "croquis", "animation", "modele3d"):
            score *= 1.15          # dessinés et validés : la meilleure qualité
        if sur_la_competence and methode_d_abord and it.get("methode") == methode_d_abord:
            score += 3.0
        if sur_la_competence and it.get("methode") in evitees:
            score -= 3.0
        notes.append((score, sur_la_competence, it))
    notes.sort(key=lambda x: -x[0])
    choisis, par_type = [], {}
    for score, _, it in notes:
        if score < 2.0:
            break
        if par_type.get(it["type"], 0) >= 3:
            continue
        par_type[it["type"]] = par_type.get(it["type"], 0) + 1
        choisis.append(it)
        if len(choisis) >= n:
            break
    if cle_comp:
        # deux approches au moins sur la compétence du tour, quand la banque les a
        methodes = {it.get("methode") for it in choisis if cle_comp in it.get("competences", ())}
        if len(methodes) < 2:
            for score, sur, it in notes:
                if sur and it not in choisis and it.get("methode") not in methodes and score >= 2.0:
                    if len(choisis) >= n:
                        choisis.pop()
                    choisis.append(it)
                    methodes.add(it.get("methode"))
                    if len(methodes) >= 2:
                        break
    return choisis


def bloc_prompt(choisis: list[dict]) -> str:
    """Placé à la FIN de la consigne (04/12/2026) : au début, les consignes d'écran venues après le contredisaient."""
    entete = "── BANQUE : figures prêtes pour CE tour (c'est TOI qui choisis) ──\n"
    if not choisis:
        return (entete + "Rien de prêt dans la banque pour cette question. Un tableau court suffit ; ne dessine une "
                "figure toi-même (ligne scientific) que si l'idée doit absolument se voir.")
    lignes = [
        f"- {it['id']} | {TYPES.get(it['type'], it['type'])}"
        + (f", {METHODES[it['methode']]}" if it.get("methode") in METHODES and it.get("competences") else "")
        + f" | {it['titre']}"
        + (f" ({it['chapitre']})" if it["chapitre"] and it["chapitre"] not in it["titre"] else "")
        + (f" — {it['approche']}" if it.get("approche") else "")
        for it in choisis
    ]
    return (
        entete
        + "\n".join(lignes)
        + "\n\nCes règles passent AVANT toute autre consigne sur le tableau ou les écrans :\n"
        "- Tu EXPLIQUES une notion et l'une de ces figures la montre : écris <montrer>ID</montrer> avec l'ID "
        "complet tel qu'il est écrit ci-dessus (une seule), AU LIEU d'écrire un tableau. Elle s'ouvre pendant que "
        "tu parles : guide le regard (« شوف… », « regarde… »), puis finis par ta question de vérification.\n"
        "- Elle EST ton tableau : aucun bloc <ui> ce tour.\n"
        "- Choisis le type qui sert l'idée : animation pour un mécanisme qui se déroule, croquis pour une "
        "structure à nommer ou un bilan, scène du cours pour une expérience ou un document du bac.\n"
        "- Aucune ne colle à la notion : pas de <montrer>, un tableau court.\n"
        "- Tour sans idée nouvelle (tu juges seulement une réponse, tu poses une question) : rien à montrer.\n"
        "- L'élève demande un exercice du bac : l'explication D'ABORD. Deux phrases de rappel, en darija : "
        "l'idée à savoir pour cet exercice, puis la méthode pour répondre (« باش تجاوب… »), avec <montrer> de la "
        "figure de la notion ; puis <exam_exercise>mots-clés de la notion</exam_exercise>. L'exercice s'ouvre tout "
        "seul quand tu as fini de parler : ne lis pas l'énoncé, ne donne pas la réponse, pas de tableau."
    )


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
