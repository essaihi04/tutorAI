"""Câblage des exercices des examens nationaux sur le programme (05/12/2026).

    python backend/scripts/cablage_examens/construire.py

Lit les 60 examens indexés par exam_bank (data/exams/index.json), découpe chaque examen en UNITÉS avec la même clé
que la recherche (exam_id | exercise_name | part_name, plus question_index pour une question de restitution prise
seule), et écrit :

  - backend/data/examens_cablage.json : pour chaque unité, le chapitre du programme, le cours (deck_id), les
    compétences (principale d'abord) et 3 à 8 notions propres à l'exercice ;
  - docs/examens-cablage.md : le rapport de vérification (énoncé, correction, documents cités, points, matière)
    et la liste des unités sans cours, avec la raison.

Méthode : le vocabulaire (vocabulaire.py) propose un premier classement ; chaque exercice a ensuite été relu à la
main et les erreurs corrigées dans corrections_svt.py, corrections_pc.py et par les règles des maths ci-dessous.
Relancer après toute modification d'un examen ou d'un cours.
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ICI = Path(__file__).resolve().parent
BACKEND = ICI.parents[1]
RACINE = BACKEND.parent
EXAMS = BACKEND / "data" / "exams"
COURS = BACKEND / "data" / "courses" / "en_attente"
SORTIE = BACKEND / "data" / "examens_cablage.json"
RAPPORT = RACINE / "docs" / "examens-cablage.md"

sys.path.insert(0, str(ICI))
from vocabulaire import CHAPITRES, VOCAB  # noqa: E402
import corrections_svt  # noqa: E402
import corrections_pc  # noqa: E402

ALIAS = {"S1": "svt_ch1_reactions_responsables_liberation_energie", "S2": "svt_ch2_role_muscle_strie_squelettique",
         "S3": "svt_ch3_notion_information_genetique", "S4": "svt_ch4_relation_gene_proteine"}
MATIERE = {"SVT": "svt", "Physique-Chimie": "pc", "Mathematiques": "maths"}


def norm(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if unicodedata.category(c) != "Mn").lower()


# ─────────────────────────── unités ───────────────────────────
def _correction(q: dict, parent: dict | None = None) -> str:
    c = q.get("correction")
    t = ""
    if isinstance(c, dict):
        t = c.get("content") or c.get("correct_answer") or c.get("answer") or ""
        if not t:
            ca = c.get("correct_answers")
            if isinstance(ca, list):
                t = ", ".join(map(str, ca))
            elif isinstance(ca, dict):
                t = ", ".join(f"{k}: {v}" for k, v in ca.items())
    elif isinstance(c, str):
        t = c
    if not t and q.get("correct_answer"):
        t = str(q["correct_answer"])
    if not t and q.get("correct_pairs"):
        t = str(q["correct_pairs"])
    if not t and parent:
        pc = parent.get("correction") or {}
        if isinstance(pc, dict):
            t = pc.get("content") or pc.get("correct_answer") or ""
    return str(t)


def charger_unites() -> list[dict]:
    """Mêmes parcours et même numérotation (question_index) que ExamBankService._index_clean_format."""
    unites = []
    for meta in json.loads((EXAMS / "index.json").read_text(encoding="utf-8")):
        raw = json.loads((EXAMS / meta["path"] / "exam.json").read_text(encoding="utf-8"))
        base = {"exam_id": meta["id"], "exam_path": meta["path"], "subject": meta["subject"], "year": meta["year"],
                "session": meta["session"]}
        qi = 0
        for part in raw.get("parts", []):
            pn = part.get("name", "")
            for q in part.get("questions", []):
                subs = q.get("sub_questions") or []
                for sq in (subs or [q]):
                    parent = q if subs else None
                    docs = list(part.get("documents") or []) + ([q["schema"]] if q.get("schema") else [])
                    docs += [d for d in (sq.get("documents") or q.get("documents") or []) if isinstance(d, dict)]
                    unites.append({**base, "part_name": pn, "exercise_name": "", "question_index": qi,
                                   "context": q.get("content", "") if parent else "", "ex_points": None, "topic": "",
                                   "documents": docs,
                                   "questions": [{"qi": qi, "content": sq.get("content", ""),
                                                  "points": sq.get("points", parent.get("points") if parent else None),
                                                  "type": sq.get("type") or (parent or {}).get("type"),
                                                  "correction": _correction(sq, parent),
                                                  "doc_refs": [d for d in (sq.get("documents") or []) if isinstance(d, str)],
                                                  "choices": sq.get("choices"),
                                                  "items": [str(x) for x in (sq.get("items_left") or q.get("items_left") or [])
                                                            + (sq.get("items_right") or q.get("items_right") or [])],
                                                  "items_left": [str(x) for x in (sq.get("items_left") or q.get("items_left") or [])],
                                                  "items_right": [str(x) for x in (sq.get("items_right") or q.get("items_right") or [])]}]})
                    qi += 1
            for ex in part.get("exercises", []):
                u = {**base, "part_name": pn, "exercise_name": ex.get("name", ""), "question_index": None,
                     "context": ex.get("context", ""), "ex_points": ex.get("points"), "topic": ex.get("topic", "") or "",
                     "documents": list(ex.get("documents") or []), "questions": []}
                for q in ex.get("questions", []):
                    u["documents"] += [d for d in (q.get("documents") or []) if isinstance(d, dict)]
                    u["questions"].append({"qi": qi, "content": q.get("content", ""), "points": q.get("points"),
                                           "type": q.get("type"), "correction": _correction(q),
                                           "doc_refs": [d for d in (q.get("documents") or []) if isinstance(d, str)],
                                           "choices": q.get("choices"),
                                           "choix_sous": [c for sq in q.get("sub_questions") or [] for c in sq.get("choices") or []],
                                           "items": [str(x) for x in (q.get("items_left") or []) + (q.get("items_right") or [])],
                                           "items_left": [str(x) for x in q.get("items_left") or []],
                                           "items_right": [str(x) for x in q.get("items_right") or []],
                                           "intro": str(q.get("intro_cles") or q.get("context") or "")})
                    qi += 1
                unites.append(u)
    for u in unites:
        u["cle"] = cle(u["exam_id"], u["exercise_name"], u["part_name"], u["question_index"])
    return unites


def cle(exam_id: str, exercise_name: str, part_name: str, question_index) -> str:
    """Clé stable, la même que exam_bank_service.cle_unite."""
    k = f"{exam_id}|{exercise_name}|{part_name}"
    return k + (f"|{question_index}" if not exercise_name and question_index is not None else "")


def texte(u: dict, avec_corr: bool = False, propre: bool = False) -> str:
    parts = [u["exercise_name"], u.get("topic") or ""] + ([] if propre else [u.get("context") or ""])
    for q in u["questions"]:
        parts.append(q["content"] or "")
        if q.get("intro"):
            parts.append(q["intro"])
        if q.get("items"):
            parts.append(" ".join(q["items"]))
        if q.get("choices"):
            parts.append(" ".join(str(c.get("text", c)) if isinstance(c, dict) else str(c) for c in q["choices"]))
        if avec_corr:
            parts.append((q.get("correction") or "")[:400])
    for d in ([] if propre else u["documents"]):
        parts.append(f"{d.get('title', '')} {d.get('description', '')}")
    return norm(" ".join(parts))


# ─────────────────────────── vérification ───────────────────────────
REF = re.compile(r"\b(documents?|doc\.?|figures?|fig\.?|tableaux?|graphes?|courbes?|sch[ée]mas?)\s*"
                 r"((?:\(?\s*(?:\d+|[a-h](?![\w’'.]))\s*\)?\s*(?:,|et|ou|-|à|&)?\s*)+)", re.I)
TYPES_REF = {"doc": "document", "fig": "figure", "tab": "tableau", "gra": "graphe", "cou": "courbe", "sch": "schema"}


def _refs(t: str) -> set[tuple[str, str]]:
    out = set()
    for m in REF.finditer(t or ""):
        kind = TYPES_REF[norm(m.group(1))[:3]]
        for n in re.findall(r"(?<![\w’'])(\d+|[a-h])(?![\w’'])", m.group(2)):
            if (n.isdigit() and int(n) > 20) or (not n.isdigit() and kind != "document"):
                continue
            out.add((kind, n))
    return out


# 05/12/2026 : une question qui renvoie à une image (« le document ci-dessous », « la figure ci-contre », un
# myogramme, une courbe numérotée…) alors que son unité n'a aucun document. Une question de restitution prise seule
# ne reçoit que les documents de sa partie qu'elle cite, ceux qu'elle porte et son schéma : c'est là qu'ils manquent.
DEICTIQUE = re.compile(r"\b(documents?|figures?|sch[ée]mas?|graphes?|graphiques?|courbes?|tableaux?|myogrammes?|cartes?|"
                       r"électronographies?|photos?|photographies?|clichés?|diagrammes?|coupes?)\s+"
                       r"(ci-dessous|ci-contre|ci-dessus|ci-après|suivante?s?)\b", re.I)
# « Le myogramme est un dispositif… » (vrai/faux) ne renvoie à rien ; « chaque myogramme enregistré », « les myogrammes
# obtenus », « le myogramme A » renvoient à des enregistrements.
MYOGRAMME = re.compile(r"\bmyogrammes?\s+(?:enregistr|obtenu|suivant|[A-D1-9]\b|\(\w\))", re.I)
TRIVIAL = re.compile(r"^\s*\(?\s*(?:\d{1,2}|[a-hA-H])\s*\)?\s*[.)\-–:]?\s*$")


def _triviaux(items) -> bool:
    """Vide, ou rien que des numéros ou des lettres (« 1 », « b) ») : l'élève ne voit pas les propositions."""
    textes = [str(c.get("text", "") if isinstance(c, dict) else c) for c in (items or [])]
    return not textes or all(TRIVIAL.match(t) or not t.strip() for t in textes)


def cite_sans_document(u: dict) -> list[str]:
    if u["documents"]:
        return []
    out = []
    for q in u["questions"]:
        t = f"{q['content'] or ''} {q.get('intro') or ''}" + (f" {u.get('context') or ''}" if not u["exercise_name"] else "")
        if re.search(r"\|\s*-{3}", t):  # le tableau est écrit dans l'énoncé
            continue
        cite = [m.group(0) for m in DEICTIQUE.finditer(t)]
        cite += [f"{k} {n}" for k, n in sorted(_refs(t)) if k in ("courbe", "graphe", "schema", "tableau")]
        # « Reliez chaque myogramme (groupe 1)… » : si les myogrammes sont décrits dans la colonne de gauche de
        # l'association, rien ne manque.
        if MYOGRAMME.search(t) and _triviaux(q.get("items_left")):
            cite.append(MYOGRAMME.search(t).group(0))
        if cite:
            out.append(f"q{q['qi']} cite « {', '.join(dict.fromkeys(c.lower() for c in cite))} » sans document attaché")
    return out


def choix_vides(u: dict) -> list[str]:
    out = []
    for q in u["questions"]:
        if q["type"] == "association":
            # Des numéros seuls dans le groupe 1 sont normaux quand ils renvoient aux légendes d'une figure attachée.
            vides = [c for c, v in (("groupe 1", q.get("items_left")), ("groupe 2", q.get("items_right")))
                     if _triviaux(v) and not (c == "groupe 1" and u["documents"])]
            if vides:
                out.append(f"q{q['qi']} : association aux choix vides ou réduits à des numéros/lettres ({', '.join(vides)})")
        elif q["type"] == "qcm" and _triviaux(q.get("choices")) and _triviaux(q.get("choix_sous")):
            out.append(f"q{q['qi']} : QCM aux choix vides ou réduits à des numéros/lettres")
    return out


def nom_unite(u: dict) -> str:
    return u["exercise_name"] or f"question {u['question_index']} ({u['part_name'][:40].strip()})"


def verifier(u: dict) -> list[str]:
    from app.services.exam_bank_service import _question_matches_subject  # noqa: E402
    out = []
    if not u["questions"]:
        return ["aucune question"]
    for q in u["questions"]:
        if len((q["content"] or "").strip()) < 8:
            out.append(f"q{q['qi']} : énoncé vide ou trop court ({(q['content'] or '').strip()!r})")
        if not (q["correction"] or "").strip():
            out.append(f"q{q['qi']} : pas de correction (la question est écartée par la recherche)")
        p = q["points"]
        if not isinstance(p, (int, float)) or p <= 0:
            out.append(f"q{q['qi']} : points illisibles ({p!r})")
    pts = [q["points"] for q in u["questions"] if isinstance(q["points"], (int, float))]
    if u["ex_points"] is not None and pts and abs(sum(pts) - float(u["ex_points"])) > 0.01:
        out.append(f"somme des points des questions {sum(pts):g} ≠ {u['ex_points']} points annoncés pour l'exercice")
    docs = u["documents"]
    ids = {d.get("id") for d in docs}
    for d in docs:
        src = d.get("src", "")
        if not src:
            out.append(f"document « {d.get('title')} » sans image")
        elif not (EXAMS / u["exam_path"] / "assets" / src.rsplit("/", 1)[-1]).exists() and not (EXAMS / u["exam_path"] / src).exists():
            out.append(f"image du document « {d.get('title')} » introuvable ({src})")
    for q in u["questions"]:
        for r in q["doc_refs"]:
            if r not in ids:
                out.append(f"q{q['qi']} renvoie au document « {r} », absent de l'exercice")
    titres = [norm(d.get("title", "")) for d in docs]
    tit = Counter(re.sub(r"\s+—.*", "", d.get("title", "")) for d in docs)
    dup = [t for t, n in tit.items() if n > 1 and re.search(r"\d", t)]
    if dup:
        out.append(f"documents en double ({', '.join(dup)})")
    brut = " ".join([u.get("context") or ""] + [f"{q['content']} {q.get('intro') or ''}" for q in u["questions"]])
    manque = []
    for kind, n in sorted(_refs(brut)):
        if kind in ("courbe", "graphe", "schema", "tableau") and not docs:
            continue
        ok = any(re.search(rf"\b{kind[:3]}\w*\.?\s*{n}\b", t) or re.search(rf"\b(doc|document|figure|fig)\w*\s*{n}\b", t)
                 or re.search(rf"\b{kind[:3]}\w*\s*\d*\s*\(?{n}\)?\b", t) for t in titres)
        if not ok and len(docs) == 1 and not re.search(r"\d", titres[0]):
            ok = True
        if not ok:
            manque.append(f"{kind} {n}")
    if manque:
        out.append(f"cite {', '.join(manque)} mais ses documents sont [{'; '.join(d.get('title', '?') for d in docs) or 'aucun'}]")
    out += cite_sans_document(u)
    out += choix_vides(u)
    if u["subject"] == "Physique-Chimie":
        qq = {"subject": u["subject"], "exercise_name": u["exercise_name"], "part_name": u["part_name"], "topic": u.get("topic", "")}
        ch, ph = _question_matches_subject(qq, "Chimie"), _question_matches_subject(qq, "Physique")
        if ch == ph:
            out.append("domaine chimie/physique " + ("ambigu" if ch else "introuvable") + " dans le titre (filtre Chimie/Physique)")
    return out


# ─────────────────────────── proposition ───────────────────────────
def _motif(term: str) -> re.Pattern:
    mots = re.findall(r"[\w'+²/()=.^{}\-αβγθτ⁻]+", norm(term))
    parts = [re.escape(w) + (r"\w*" if len(w) >= 4 and w.isalpha() else "") for w in mots]
    fin = "" if (len(mots[-1]) >= 4 and mots[-1].isalpha()) else r"(?![\w])"
    return re.compile(r"(?<![\w])" + r"[\s\-']*".join(parts) + fin)


MOTIFS = {k: [(t, _motif(t)) for t in terms] for k, terms in VOCAB.items()}


def chap(cle_vocab: str) -> str:
    return cle_vocab.split("/")[0]


def _domaine(u: dict):
    n = norm(u["exercise_name"])
    if "chimie" in n:
        return "chimie"
    if any(x in n for x in ("physique", "ondes", "nucleaire", "electricite", "mecanique", "optique")):
        return "physique"
    return None


def _scores(u: dict, matiere: str | None, propre: bool | None = None):
    if propre is None:
        if not u["exercise_name"]:
            r = _scores(u, matiere, True)
            if r[0] and max(r[0].values()) >= 2:
                return r
        return _scores(u, matiere, False)
    dom = _domaine(u) if matiere == "pc" else None
    t, tc = texte(u, False, propre), texte(u, True, propre)
    sc, hits = defaultdict(float), defaultdict(list)
    for k, motifs in MOTIFS.items():
        cm, cd, _ = CHAPITRES[chap(k)]
        if matiere and cm != matiere:
            continue
        if dom and cd and cd != dom:
            continue
        for term, p in motifs:
            n = len(p.findall(t))
            nc = len(p.findall(tc)) - n
            if n or nc:
                w = 2.0 if (" " in term or len(term) >= 9) else 1.0
                sc[k] += w * min(n, 3) + 0.3 * w * min(nc, 2)
                hits[k].append((term, n + nc))
    return sc, hits


def proposer(u: dict) -> dict:
    sc, hits = _scores(u, MATIERE[u["subject"]])
    if not sc:
        return {"chs": [], "c": [], "n": [], "hits": {}}
    par_ch = defaultdict(float)
    for k, s in sc.items():
        par_ch[chap(k)] += s
    best = max(par_ch, key=par_ch.get)
    chs = [c for c in sorted(par_ch, key=par_ch.get, reverse=True) if par_ch[c] >= 0.35 * par_ch[best]][:4]
    cles = sorted(sc, key=sc.get, reverse=True)
    comps = [k for k in cles if "/" in k and chap(k) in chs]
    notions = []
    for k in cles:
        if chap(k) in chs:
            for term, n in hits[k]:
                notions.append((n * (2 if " " in term else 1) * (1.5 if chap(k) == best else 1), term))
    return {"chs": chs, "c": comps, "n": [t for _, t in sorted(notions, key=lambda x: -x[0])], "sc": dict(sc)}


# ─────────────────────────── règles des maths ───────────────────────────
M = {k: f"math_{k}" for k in ()}
DER, LIM, SUI, PRI, LN, CPX = ("math_ch2_derivation_etude_fonctions", "math_ch1_limites_continuite", "math_ch3_suites_numeriques",
                               "math_ch4_primitives", "math_ch5_fonctions_ln", "math_ch6_nombres_complexes")
EXP, INT, EQD, CP2, ESP, PRO = ("math_prog_exponentielle", "math_prog_integrales", "math_prog_equations_differentielles",
                                "math_prog_complexes_2", "math_prog_geometrie_espace", "math_prog_probabilites")


def regles_maths(u: dict, p: dict) -> dict:
    """Les exercices de maths du national suivent quelques familles fixes : la règle est plus sûre que les mots."""
    nom = norm(u["exercise_name"])
    brut = " ".join([u.get("context") or ""] + [q["content"] or "" for q in u["questions"]])
    a_ln = bool(re.search(r"\\ln|\bln\b|logarithm", brut))
    a_exp = bool(re.search(r"\be\^|\\mathrm\{e\}\^|\\exp|exponentiel", brut))
    a_int = bool(re.search(r"\\int|int[ée]grale|\baire\b|int[ée]gration", brut, re.I))
    a_sui = bool(re.search(r"u_\{?n|\bsuites?\b", brut))
    a_pri = bool(re.search(r"primitive", brut, re.I))
    a_eqd = bool(re.search(r"[ée]quation diff[ée]rentielle", brut, re.I))
    a_cp2 = bool(re.search(r"rotation|translation|homoth[ée]tie|forme exponentielle|e\^\{i", brut))
    a_eqc = bool(re.search(r"(r[ée]soudre|[ée]quation).{0,80}(\\mathbb\{C\}|nombres complexes)", brut, re.I | re.S))
    sc = p.get("sc", {})

    def comps_de(chapitres):
        return [k for k in sorted(sc, key=sc.get, reverse=True) if "/" in k and chap(k) in chapitres]

    if "geometrie" in nom or "espace" in nom:
        chs, n = [ESP], ["géométrie dans l'espace", "produit vectoriel", "sphère", "plan", "équation cartésienne", "distance d'un point à un plan"]
        if re.search(r"repr[ée]sentation param[ée]trique", brut):
            n.insert(4, "représentation paramétrique")
        if re.search(r"tangent", brut):
            n.insert(3, "plan tangent à la sphère")
        for mot, motif in (("intersection d'une sphère et d'un plan", r"cercle|intersection"),
                           ("droite orthogonale au plan", r"orthogonal|perpendiculaire"),
                           ("aire d'un triangle", r"aire"), ("produit scalaire", r"scalaire"),
                           ("droite tangente à la sphère", r"droite.{0,40}tangente"),
                           ("vecteur normal", r"normal")):
            if re.search(motif, brut, re.I):
                n.append(mot)
        return {"chs": chs, "c": [], "n": n[:8]}
    if "probabilit" in nom:
        n = ["probabilités"]
        for mot, motif in (("urne", r"urne"), ("boules", r"boules?"), ("jetons", r"jetons?"), ("un dé", r"\bd[ée]s? (cubique|[ée]quilibr|non truqu|parfait)|\bun d[ée]\b|\bles d[ée]s\b"),
                           ("cartes", r"cartes"), ("tirage simultané", r"simultan"), ("tirage avec remise", r"avec remise"),
                           ("tirage sans remise", r"sans remise"), ("tirage successif", r"successivement"),
                           ("dénombrement", r"C_\{?\d|\\binom|combinaison|arrangement|card")):
            if re.search(motif, brut, re.I):
                n.append(mot)
        if re.search(r"variable al[ée]atoire", brut):
            n.append("variable aléatoire")
        if re.search(r"loi de probabilit", brut):
            n.append("loi de probabilité")
        if re.search(r"esp[ée]rance", brut):
            n.append("espérance")
        if re.search(r"r[ée]p[èe]te|binomiale|trois fois|fois de suite", brut):
            n.append("épreuves répétées")
        if re.search(r"ind[ée]pendant", brut):
            n.append("événements indépendants")
        if re.search(r"p\(A ?/ ?B\)|conditionnel|sachant", brut):
            n.append("probabilité conditionnelle")
        return {"chs": [PRO], "c": [], "n": n[:8]}
    if "complexe" in nom:
        chs = [CPX] + ([CP2] if (a_cp2 or a_eqc) else [])
        n = ["nombres complexes"]
        if a_eqc:
            n.append("équation du second degré dans C")
        for mot, motif in (("forme trigonométrique", r"trigonom"), ("module", r"\|[a-z]\||module"), ("argument", r"\\arg|argument"),
                           ("rotation", r"rotation"), ("translation", r"translation"), ("homothétie", r"homoth"),
                           ("forme exponentielle", r"forme exponentielle|e\^\{i"), ("Moivre", r"moivre"),
                           ("points alignés", r"align"), ("points cocycliques", r"cocycl"), ("triangle", r"triangle"),
                           ("conjugué", r"conjugu|\\overline")):
            if re.search(motif, brut, re.I):
                n.append(mot)
        return {"chs": chs, "c": comps_de([CPX]) or [f"{CPX}/K1"], "n": n}
    if "suite" in nom and "fonction" not in nom and "probl" not in nom:
        n = ["suites numériques", "raisonnement par récurrence"]
        if re.search(r"v_\{?n", brut):
            n.append("suite auxiliaire")
        if re.search(r"g[ée]om[ée]trique", brut):
            n.append("suite géométrique")
        if re.search(r"arithm[ée]tique", brut):
            n.append("suite arithmétique")
        if re.search(r"d[ée]croissante|croissante|monoton", brut):
            n.append("monotonie d'une suite")
        n += ["suite convergente", "limite d'une suite"]
        for mot, motif in (("suite majorée", r"major"), ("suite minorée", r"minor"),
                           ("suite récurrente u_{n+1} = f(u_n)", r"f\(u_n\)"), ("inégalité", r"\\leq|\\geq|\\le\b|\\ge\b|in[ée]galit"),
                           ("somme de termes", r"somme|S_n"), ("logarithme népérien", r"\\ln"),
                           ("fonction exponentielle", r"e\^")):
            if re.search(motif, brut, re.I):
                n.append(mot)
        return {"chs": [SUI], "c": comps_de([SUI]) or [f"{SUI}/K7"], "n": n}
    if a_eqd and ("diff" in nom):
        chs = [EQD] + ([INT] if a_int else []) + ([PRI] if a_pri else [])
        n = ["équation différentielle", "y'' + ay' + by = 0" if re.search(r"y''", brut) else "y' = ay + b"]
        if a_int:
            n += ["calcul intégral", "intégration par parties"] if re.search(r"par parties", brut) else ["calcul intégral"]
        if a_pri:
            n.append("primitive")
        return {"chs": chs, "c": comps_de([PRI]), "n": n}
    if ("integral" in nom or "calcul int" in nom) and "fonction" not in nom and "probl" not in nom:
        chs = [INT] + ([PRI] if a_pri else []) + ([EXP] if a_exp else []) + ([LN] if a_ln else [])
        n = ["calcul intégral"] + (["intégration par parties"] if re.search(r"par parties", brut) else []) + \
            (["primitive"] if a_pri else []) + (["aire"] if re.search(r"\baire\b", brut) else []) + \
            (["exponentielle"] if a_exp else []) + (["logarithme"] if a_ln else []) + \
            (["tableau de variations"] if re.search(r"tableau de variation", brut) else []) + \
            (["signe d'une fonction"] if re.search(r"le signe", brut) else [])
        return {"chs": chs, "c": comps_de([PRI, LN]), "n": n}
    # étude de fonction (problème, « fonctions numériques », « dérivabilité et calcul intégral »)
    chs = [DER, LIM] + ([LN] if a_ln else []) + ([EXP] if a_exp else []) + ([INT] if a_int else []) + \
          ([PRI] if a_pri and not a_int else []) + ([SUI] if a_sui else [])
    n = ["étude de fonction"]
    if a_ln:
        n.append("logarithme népérien")
    if a_exp:
        n.append("fonction exponentielle")
    for mot, motif in (("limites", r"\\lim|limite"), ("branche infinie", r"branche|asymptot"), ("dérivabilité", r"d[ée]rivable"),
                       ("tableau de variations", r"tableau de variation|variations"), ("point d'inflexion", r"inflexion|concavit"),
                       ("fonction réciproque", r"r[ée]ciproque"), ("calcul intégral", r"\\int|int[ée]grale|\baire\b"),
                       ("suite u_{n+1} = f(u_n)", r"u_\{n ?\+ ?1\} ?= ?f\(u_n\)|u_\{n\+1\}"),
                       ("théorème des valeurs intermédiaires", r"unique solution|admet une solution|solution unique"),
                       ("équation logarithmique", r"r[ée]soudre.{0,40}\\ln")):
        if re.search(motif, brut, re.I):
            n.append(mot)
    if a_sui and len(n) < 4:
        n += ["suites numériques", "raisonnement par récurrence", "limite d'une suite"]
    cours = [DER, LIM] +([LN] if a_ln else []) + ([SUI] if a_sui else []) + ([PRI] if a_pri else [])
    c = comps_de(cours)
    if not any(k.startswith(DER) for k in c):
        c = [f"{DER}/K4"] + c
    # 13/12/2026 : les questions de réciproque et de valeurs intermédiaires d'un problème relèvent du ch1 (le cours de
    # limites et continuité finit sur elles : 2026 N partie II, 2020 R II-4) ; le vocabulaire seul les rangeait en ch2.
    force = []
    for k, motif in ((f"{LIM}/K5", r"unique solution|admet une solution|solution unique|admet une unique"),
                     (f"{LIM}/K7", r"r[ée]ciproque|(?<![e\d])\^\{-1\}"),
                     (f"{LIM}/K8", r"(courbe|repr[ée]sentation)[^.]{0,80}(?<![e\d])\^\{-1\}")):
        # (^{-1} précédé de « e » = le nombre e⁻¹, pas une réciproque)
        if re.search(motif, brut, re.I | re.S):
            if k not in c:
                c.append(k)
            force.append(k)
    return {"chs": chs, "c": c, "n": n[:8], "force": force}


# ─────────────────────────── corrections relues ───────────────────────────
def _resoudre(x):
    if x is None:
        return None
    for a, full in ALIAS.items():
        if x == a or x.startswith(a + "/"):
            return full + x[len(a):]
    return x


def corrections() -> dict:
    """{(exam_id, sélecteur): dict} — sélecteur = index de question (restitution) ou début du nom d'exercice."""
    out = {}
    for mod in (corrections_svt, corrections_pc):
        for exam, sel, d in mod.O:
            out[(exam, sel)] = d
        for exam, sel, n in getattr(mod, "N", []):
            out[(exam, sel)] = {**out.get((exam, sel), {}), "n": n}
    return out


def correction_de(u: dict, table: dict):
    for (exam, sel), d in table.items():
        if exam != u["exam_id"]:
            continue
        if isinstance(sel, int) and u["question_index"] == sel and not u["exercise_name"]:
            return (exam, sel), d
        if isinstance(sel, str) and u["exercise_name"] and (u["exercise_name"] == sel or u["exercise_name"].startswith(sel + " ")
                                                              or u["exercise_name"].startswith(sel + "—") or u["exercise_name"] == sel):
            return (exam, sel), d
    return None, None


# ─────────────────────────── finalisation ───────────────────────────
BRUIT = {norm(x) for x in ("f'(x)", "signe de", "variations", "croissante", "décroissante", "en dessous", "au-dessus", "espace",
                           "repère orthonormé direct", "suite", "probabilités", "couple", "construire", "limites", "base",
                           "acide", "charge", "décharge", "noyau", "propagation", "lumière", "période", "fréquence", "écran",
                           "minéraux", "anomalies", "stimulations", "rendement", "matrice", "glucose", "ADN", "ARN",
                           "protéine", "gène", "allèle", "enzyme", "codon", "codons", "chromosome", "chromosomes",
                           "radioactive", "radioactif", "lumière", "son", "micro", "corde", "ressort", "pression", "température",
                           "Bq", "MeV", "fil", "ouverture", "fente", "α", "âge")}


def _dedoublonner(notions: list[str]) -> list[str]:
    out: list[str] = []
    for n in notions:
        nn = norm(n).strip()
        if not nn:
            continue
        if any(nn == norm(o) or (len(nn) > 4 and (norm(o).startswith(nn) or nn.startswith(norm(o)))
                                  and abs(len(nn) - len(norm(o))) <= 2) for o in out):
            continue
        out.append(n)
    return out


def competences_valides() -> dict[str, set[str]]:
    out = {}
    for f in COURS.glob("*.json"):
        d = json.loads(f.read_text(encoding="utf-8"))
        out[d.get("stable_id") or d["id"]] = {c["id"] for c in d.get("competences") or []}
    return out


def competences_libelles() -> dict[str, str]:
    """{« deck_id/K1 » : libellé} : la recherche lit les mots du libellé quand le tuteur vise une compétence."""
    out = {}
    for f in sorted(COURS.glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        for c in d.get("competences") or []:
            out[f"{d.get('stable_id') or d['id']}/{c['id']}"] = c.get("label") or ""
    return out


def construire():
    sys.path.insert(0, str(BACKEND))
    unites = charger_unites()
    table = corrections()
    utilisees = set()
    valides = competences_valides()
    entrees, alertes = [], []
    for u in unites:
        mat = MATIERE[u["subject"]]
        p = proposer(u)
        if mat == "maths":
            p = regles_maths(u, p)
        sel, d = correction_de(u, table)
        if d:
            utilisees.add(sel)
            if "ch" in d and "chs" not in d:
                d = {**d, "chs": [d["ch"]] + [c for c in p["chs"] if c != d["ch"]]}
            chs = [_resoudre(c) for c in d.get("chs", p["chs"])]
            if "ch" in d:
                chs = [_resoudre(d["ch"])] + [c for c in chs if c != _resoudre(d["ch"])]
            comps = [_resoudre(c) for c in d["c"]] if "c" in d else [k for k in p["c"] if chap(k) in chs]
            if d.get("p"):
                comps = [_resoudre(d["p"])] + [c for c in comps if c != _resoudre(d["p"])]
            notions = d.get("n") or p["n"]
            relu = True
        else:
            chs, comps, notions, relu = p["chs"], [k for k in p["c"] if chap(k) in p["chs"]], p["n"], False
        # compétences : seulement celles des cours qui existent, dans l'ordre des chapitres (principal d'abord)
        comps = [c for c in comps if chap(c) in valides and c.split("/")[1] in valides[chap(c)]]
        comps = sorted(dict.fromkeys(comps), key=lambda c: chs.index(chap(c)) if chap(c) in chs else 99)
        if d and d.get("p"):
            comps = [_resoudre(d["p"])] + [c for c in comps if c != _resoudre(d["p"])]
        garder = [c for c in p.get("force", []) if c in comps]
        comps = comps[:6]
        comps += [c for c in garder if c not in comps][:3]  # 13/12/2026 : ch1 enseigné sur ces questions, au-delà des 6
        for c in comps:
            if c.split("/")[0] not in chs:
                chs.append(c.split("/")[0])
        notions = [x for x in _dedoublonner(notions) if norm(x) not in BRUIT or relu][:8]
        if len(notions) < 3:
            extra = [x for x in _dedoublonner(p.get("n", [])) if norm(x) not in BRUIT and x not in notions]
            notions = (notions + extra)[:8]
        principal = chs[0] if chs else None
        cours = chap(comps[0]) if comps else None
        raison = None
        if not principal:
            raison = "aucune notion du programme reconnue"
        elif not cours:
            raison = f"cours pas encore écrit : « {CHAPITRES[principal][2]} »"
        if relu:
            t_all = texte(u, True)
            for x in notions:
                mots = [w for w in re.findall(r"\w+", norm(x)) if len(w) >= 3]
                if mots and not any(re.search(rf"(?<!\w){re.escape(w[:max(4, len(w) - 2)])}", t_all) for w in mots):
                    alertes.append(f"{u['cle']} : notion « {x} » absente du texte")
        entrees.append({
            "cle": u["cle"], "exam_id": u["exam_id"], "exercise_name": u["exercise_name"], "part_name": u["part_name"],
            **({"question_index": u["question_index"]} if not u["exercise_name"] else {}),
            "matiere": mat, "annee": u["year"], "session": u["session"],
            "type": "restitution" if not u["exercise_name"] else "exercice",
            "chapitre": principal, "chapitres": chs, "cours": cours,
            "competence_principale": comps[0] if comps else None, "competences": comps,
            "notions": notions, "sans_cours": raison, "relu": relu,
        })
    inutilisees = [k for k in table if k not in utilisees]
    return unites, entrees, alertes, inutilisees


CONSIGNES = {norm(w) for w in """suggestion suggestions proposition propositions definissez definir definition recopiez recopier
couples couple chacune chacun chaque devant numero numeros lettre lettres correspondant correspondante correspondantes
reponse reponses presentent presente represente representent document documents donnees suivantes suivants suivante
expliquez expliquer montrez montrer determinez determiner calculez calculer deduisez deduire comparez comparer
justifiez justifier decrivez decrire votre exploitant exploitez basant basez utilisant utilisez feuille redaction
ensemble groupe elements element correcte correctes incorrecte vrai faux question questions entre partir lorsque
pendant apres avant toujours seulement plusieurs certaines certains comme permet permettent resulte resultant
structure structures nature niveau niveaux grande grandes petite importante important valeur valeurs varie variation
caracterise caracterisent caracterisee constitue formee forme formes celui celle celles ceux leurs autre autres
quelle quelles quel quels sachant suivant obtenus obtenues resultats resultat experience experiences figure figures
schema schemas tableau courbe courbes graphique premier premiere deuxieme troisieme dernier derniere
dfrac tfrac frac array mathbb mathrm mathcal mathbf left right begin infty sqrt cdot ldots quad text overrightarrow
vec limits displaystyle gamma alpha delta lambda omega sigma theta varphi epsilon
donner permettant produits produisent introduction naturels milieux classes technique changement concerne
admettra prendra demandee verifiant telle existe possibles portant restantes directeur contact pairs entier
definie terme somme scalaire perpendiculaires paralleles coupent simultanement blanches appartiennent
decroissante croissante concavite bissectrice asymptotique mediatrice elevee humidite basse haute courte
deroule interaction resultent rapprochement eloignement formations extensives thermique thermiques anomalies
continentale chevauchante metamorphique magmatique microlitique petrographique ophiolitique solidification
monochromatidien monochromatidiens bichromatidien membranaire inter reduction absorbant disperser accident
exposition fossile carburant tropospherique photosynthese protege hydrogene densite dioxyde azote soufre
hydraulique macroflore amincissement aquatiques bandes muscle contraction""".split()}


def _mots_rares(u: dict, df: Counter, n: int, deja: list[str]) -> list[str]:
    propre = norm(" ".join([q["content"] or "" for q in u["questions"]] + [" ".join(q.get("items") or []) for q in u["questions"]]
                           + [" ".join(str(c.get("text", c)) if isinstance(c, dict) else str(c) for c in (q.get("choices") or []))
                              for q in u["questions"]]))
    mots = [w for w in re.findall(r"[a-z]{6,}", propre) if w not in CONSIGNES]
    pris = {norm(x) for x in deja}
    out = []
    for w in sorted(dict.fromkeys(mots), key=lambda w: (df.get(w, 0), -len(w))):
        if any(w in p or p.startswith(w[:6]) for p in pris):
            continue
        out.append(w)
        pris.add(w)
        if len(out) >= n:
            break
    return out


def _completer(entrees: list[dict], unites: list[dict]) -> int:
    """Dernier recours : une unité de SVT ou de physique-chimie qui garde moins de 3 notions reçoit les mots les plus
    rares de son propre énoncé. Deux unités aux notions identiques (la même question posée deux années) restent
    identiques : elles sont interchangeables pour la recherche, qui ouvre alors la plus récente."""
    u_par = {u["cle"]: u for u in unites}
    df = Counter()
    for u in unites:
        df.update(set(re.findall(r"[a-z]{5,}", norm(" ".join(q["content"] or "" for q in u["questions"])))))
    n = 0
    for e in entrees:
        if len(e["notions"]) < 3 and e["matiere"] != "maths":
            e["notions"] += _mots_rares(u_par[e["cle"]], df, 3 - len(e["notions"]), e["notions"])
            n += 1
    return n


def rapport(unites, entrees, anomalies) -> str:
    par_exam = defaultdict(list)
    for u in unites:
        par_exam[u["exam_id"]].append(u)
    nb_q = sum(len(u["questions"]) for u in unites)
    cables = [e for e in entrees if e["cours"]]
    sans = [e for e in entrees if not e["cours"]]
    n_anom = sum(len(v) for v in anomalies.values())
    types = Counter()
    for v in anomalies.values():
        for a in v:
            a2 = a.split(" : ", 1)[-1]
            for motif, nom in (("sans document attaché", "question qui cite un document sans document attaché"),
                               ("pas de correction", "question sans correction"), ("points illisibles", "points illisibles"),
                               ("énoncé vide", "énoncé vide ou trop court"), ("cite ", "document cité absent"),
                               ("somme des points", "somme des points incohérente"), ("introuvable", "image introuvable"),
                               ("en double", "documents en double"), ("renvoie au document", "renvoi vers un document absent"),
                               ("domaine chimie", "domaine chimie/physique illisible"), ("sans image", "document sans image"),
                               ("choix vides", "association ou QCM aux choix vides")):
                if motif in a2:
                    types[nom] += 1
                    break
            else:
                types["autre"] += 1
    L = [f"# Câblage des examens nationaux sur le programme",
         "",
         f"Généré par `backend/scripts/cablage_examens/construire.py` le {date.today().isoformat()}. "
         "Données : `backend/data/examens_cablage.json`. Ne pas modifier ce fichier à la main : corriger le "
         "vocabulaire ou les corrections relues, puis relancer le script.",
         "",
         "## Chiffres",
         "",
         f"- Examens : {len(par_exam)} (SVT {sum(1 for e in par_exam if e.startswith('svt'))}, physique-chimie "
         f"{sum(1 for e in par_exam if e.startswith('physique'))}, maths {sum(1 for e in par_exam if e.startswith('math'))}).",
         f"- Questions indexées : {nb_q}.",
         f"- Unités vérifiées et classées : {len(entrees)} — {sum(1 for e in entrees if e['type'] == 'exercice')} exercices à documents "
         f"ou problèmes, {sum(1 for e in entrees if e['type'] == 'restitution')} questions de restitution prises une par une.",
         f"- Relues et corrigées à la main : {sum(1 for e in entrees if e['relu'])} — physique-chimie "
         f"{sum(1 for e in entrees if e['relu'] and e['matiere'] == 'pc')}/{sum(1 for e in entrees if e['matiere'] == 'pc')}, "
         f"SVT {sum(1 for e in entrees if e['relu'] and e['matiere'] == 'svt')}/{sum(1 for e in entrees if e['matiere'] == 'svt')} "
         "(les autres SVT, des restitutions courtes, sont classées par le vocabulaire du programme puis relues en "
         "liste) ; les maths sont classées par règles de famille d'exercice (géométrie, probabilités, complexes, "
         "suites, équations différentielles, intégrales, étude de fonction), relues en liste.",
         f"- Câblées sur un cours et au moins une compétence : {len(cables)}.",
         f"- Sans cours : {len(sans)} (raison détaillée plus bas : le chapitre du programme n'a pas encore de cours "
         "dans `backend/data/courses/en_attente/`). Elles restent câblées sur leur chapitre et leurs notions : "
         "la recherche les trouve quand même.",
         f"- Anomalies relevées : {n_anom}.",
         ""]
    L += ["| Anomalie | Nombre |", "|---|---|"] + [f"| {k} | {v} |" for k, v in types.most_common()] + [""]
    par_ch = Counter(e["chapitre"] for e in entrees)
    dans = Counter(c for e in entrees for c in e["chapitres"])
    L += ["## Répartition par chapitre du programme", "",
          "« Principal » : le chapitre de l'unité ; « Présent » : les unités qui touchent aussi ce chapitre (un "
          "exercice du national mêle souvent deux chapitres).", "",
          "| Chapitre | Cours | Principal | Présent |", "|---|---|---|---|"]
    for ch in sorted(dans, key=lambda x: (CHAPITRES.get(x, ("", "", ""))[0], x or "")):
        if ch:
            L.append(f"| {CHAPITRES[ch][2]} (`{ch}`) | {'oui' if not ch.startswith(('svt_prog', 'pc_prog', 'math_prog')) else 'non'} "
                     f"| {par_ch.get(ch, 0)} | {dans[ch]} |")
    L += ["", "## Unités sans cours", "",
          "Toutes sont dans le programme du 2e Bac PC BIOF ; aucune n'est hors programme ni d'un ancien programme. "
          "Leur seule lacune : le cours de leur chapitre n'est pas encore écrit.", ""]
    raisons = Counter(e["sans_cours"] for e in sans)
    L += [f"- {r} : {n}" for r, n in raisons.most_common()] + [""]
    L += ["## Utilisation par la recherche du mode libre", "",
          "`backend/app/services/examens_cablage.py` lit ce câblage ; `exam_bank_service.search_full_exercises` "
          "l'interroge d'abord. Le tuteur écrit `<exam_exercise>deck_id:C2 mots-clés</exam_exercise>` (compétence "
          "facultative) : seules les unités câblées sur la compétence ou sur les notions demandées sont proposées, "
          "classées par recouvrement des notions, puis vrai exercice avant question de restitution, puis notion "
          "centrale, puis la plus récente. La recherche par mots-clés de l'énoncé ne sert plus qu'en secours. "
          "Une unité dont aucune question n'a de correction n'est jamais proposée.", ""]
    L += ["## Anomalies par examen", "",
          "Les 83 anomalies du premier relevé ont été reprises le 05/12/2026 d'après les sujets et corrigés (barèmes, "
          "corrections des sous-questions, figures retrouvées dans assets/ ou découpées du PDF) ; celles qui restent "
          "ci-dessous n'ont pas de source dans le dépôt pour être corrigées. "
          "« Points illisibles » : le barème de la question manque (None). « Pas de correction » : la question est "
          "ignorée par la recherche tant que la correction manque.", ""]
    for exam in sorted(par_exam, key=lambda e: (e.split("_")[0], -int(e.split("_")[1]), e)):
        v = anomalies.get(exam, [])
        L.append(f"### {exam} — {len(v)} anomalie(s)")
        L.append("")
        L += [f"- {a}" for a in v] if v else ["- aucune"]
        L.append("")
    return "\n".join(L) + "\n"


def main():
    sys.path.insert(0, str(BACKEND))
    unites, entrees, alertes, inutilisees = construire()
    n_dist = _completer(entrees, unites)
    anomalies = defaultdict(list)
    for u in unites:
        for a in verifier(u):
            anomalies[u["exam_id"]].append(f"{nom_unite(u)} : {a}")
    chap_out = {k: {"matiere": m, "domaine": d, "titre": t,
                    "cours": None if k.startswith(("svt_prog", "pc_prog", "math_prog")) else k} for k, (m, d, t) in CHAPITRES.items()}
    data = {"version": 1, "genere": date.today().isoformat(),
            "note": "Câblage des exercices des examens nationaux sur le programme. Généré par "
                    "backend/scripts/cablage_examens/construire.py (classement relu exercice par exercice).",
            "chapitres": chap_out, "competences": competences_libelles(), "exercices": entrees}
    SORTIE.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    RAPPORT.write_text(rapport(unites, entrees, anomalies), encoding="utf-8")
    print(f"{len(entrees)} unités ; câblées sur un cours : {sum(1 for e in entrees if e['cours'])} ; "
          f"sans cours : {sum(1 for e in entrees if not e['cours'])} ; anomalies : {sum(len(v) for v in anomalies.values())} ; "
          f"unités complétées par un mot rare de leur énoncé : {n_dist}")
    for a in alertes:
        print("ALERTE", a)
    for k in inutilisees:
        print("CORRECTION SANS UNITÉ", k)


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:  # noqa: BLE001
        pass
    main()
