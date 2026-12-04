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


@lru_cache(maxsize=1)
def banque_fixe() -> tuple[dict, ...]:
    items: list[dict] = []
    for source in (_schemas, _animations, _modeles_3d, _scenes_des_cours):
        try:
            items.extend(source())
        except Exception as e:  # noqa: BLE001 — une source cassée ne prive pas des autres
            print(f"[Banque] source {source.__name__} ignorée : {e}")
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
              n: int = 8, deja_montres: Iterable[str] = ()) -> list[dict]:
    """Les éléments les plus proches de la demande, variés (pas plus de 3 du même type)."""
    m_demande = mots(demande)
    m_contexte = mots(contexte) - m_demande
    if not m_demande and not m_contexte:
        return []
    deja = set(deja_montres)
    notes = []
    for it in items:
        score = 2.0 * len(m_demande & it["_mots"]) + 1.0 * len(m_demande & it["_mots_titre"])
        score += 0.5 * len(m_contexte & it["_mots"])
        if score <= 0:
            continue
        if matiere and it["matiere"] and it["matiere"] != matiere:
            score *= 0.3
        if it["id"] in deja:
            score *= 0.5
        if it["type"] in ("scene", "croquis", "animation", "modele3d"):
            score *= 1.15          # dessinés et validés : la meilleure qualité
        notes.append((score, it))
    notes.sort(key=lambda x: -x[0])
    choisis, par_type = [], {}
    for score, it in notes:
        if score < 2.0:
            break
        if par_type.get(it["type"], 0) >= 3:
            continue
        par_type[it["type"]] = par_type.get(it["type"], 0) + 1
        choisis.append(it)
        if len(choisis) >= n:
            break
    return choisis


def bloc_prompt(choisis: list[dict]) -> str:
    entete = "── BANQUE : ce que tu peux MONTRER ce tour (c'est TOI qui décides) ──\n"
    if not choisis:
        return (entete + "Rien de prêt dans la banque pour cette question. Ton tableau suffit ; ne dessine une "
                "figure toi-même (ligne scientific) que si l'idée doit absolument se voir.")
    lignes = [
        f"- {it['id']} | {TYPES.get(it['type'], it['type'])} | {it['titre']}"
        + (f" ({it['chapitre']})" if it["chapitre"] and it["chapitre"] not in it["titre"] else "")
        for it in choisis
    ]
    return (
        entete
        + "Figures déjà prêtes et validées, bien meilleures que ce que tu dessinerais :\n"
        + "\n".join(lignes)
        + "\n\nRègles :\n"
        "- Si l'une montre EXACTEMENT l'idée que tu expliques, écris <montrer>ID</montrer> (une seule par tour). "
        "Elle s'ouvre à l'écran pendant que tu parles : guide le regard à l'oral (« شوف… », « regarde… »).\n"
        "- Le tour où tu montres une figure de la banque, elle EST ton tableau : n'écris pas de <ui> tableau en plus.\n"
        "- Si aucune ne convient vraiment, n'en montre aucune : un tableau court suffit. Ne dessine une figure "
        "toi-même que si rien ne convient et que l'idée doit se voir.\n"
        "- Rien à montrer le tour où tu poses seulement une question.\n"
        "- L'élève demande un exercice : <exam_exercise>mots-clés de la notion</exam_exercise> ouvre un vrai "
        "exercice du national."
    )


def lire_choix(reponse: str) -> Optional[str]:
    m = BALISE_MONTRER.search(reponse or "")
    return m.group(1).strip() if m else None


def noter_manque(demande: str, matiere: str) -> None:
    try:
        with MANQUES.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"t": int(time.time()), "matiere": matiere, "demande": (demande or "")[:300]},
                               ensure_ascii=False) + "\n")
    except Exception:  # noqa: BLE001
        pass
