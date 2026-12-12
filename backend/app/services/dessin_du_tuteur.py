"""Ce que le tuteur du mode libre peut DESSINER sur son propre tableau (11/12/2026).

Demande de l'utilisateur : « le tableau affiché par le prof doit être bien affiché : écriture, schéma, dessin,
croquis, fiabilité ». Le tableau du tuteur (`enchainement_cours.tableau_en_ui`) n'écrivait que des lignes. Deux
dessins sont maintenant possibles, et seulement ces deux-là, parce qu'ils sont JUSTES par construction :

1. ``schema: <id>`` — un schéma ou un croquis DÉJÀ dessiné et validé (catalogue des schémas, 220 figures). La séance
   n'en propose que quelques-uns, ceux dont le titre porte les mots de la question (`schemas_proposes`), et n'ouvre
   que l'un de ceux-là (`ligne_schema`) : un identifiant inventé ou d'un autre sujet n'ouvre rien.
2. ``courbe: f(x) = … sur [a ; b]`` — la courbe d'une fonction d'UNE variable, écrite avec des nombres. C'est le
   serveur qui calcule les points (`ligne_courbe`) : le modèle n'en dessine aucun. Une expression qu'on ne sait pas
   calculer, ou un intervalle trop grand pour l'écran, ne donne pas de courbe : la ligne n'est pas tracée.

Tout le reste (circuit, montage, axe de pH…) n'est PAS dessiné par le tuteur : soit un schéma du catalogue le montre,
soit cela reste écrit. Un dessin improvisé est faux (05/12/2026 : l'asymptote verticale dessinée en pic plat).
"""
from __future__ import annotations

import math
import re
import secrets
from functools import lru_cache
from typing import Iterable, Optional

from app.services import banque

# ── La courbe d'une fonction ────────────────────────────────────────────────────────────────────────────────

_FONCTIONS = {
    "sin": math.sin, "cos": math.cos, "tan": math.tan, "abs": abs, "sqrt": math.sqrt,
    "ln": math.log, "log": math.log10, "exp": math.exp,
}
_CONSTANTES = {"pi": math.pi, "e": math.e}
_JETON = re.compile(r"\s*(\d+(?:\.\d+)?|[a-z]+|[+\-*/^(),])")

#: Le sceau des courbes calculées ICI : `croquis_libre` retire du mode libre toute courbe composée par le modèle
#: (« seule la banque dessine ») et ne laisse passer que celles qui le portent. Tiré au hasard à chaque démarrage :
#: le modèle ne peut pas l'écrire.
SCEAU = secrets.token_hex(8)


def calculee_ici(ligne) -> bool:
    return isinstance(ligne, dict) and ligne.get("sceau") == SCEAU and ligne.get("type") == "graph"


#: L'écran trace une ligne de grille par unité : au-delà, les graduations se chevauchent.
LARGEUR_MAX = 14.0
HAUTEUR_MAX = 12.0
_POINTS = 240


class _Illisible(ValueError):
    """L'expression n'est pas une fonction d'une variable que l'on sait calculer."""


def _en_clair(source: str) -> str:
    """L'écriture du tableau (LaTeX simple, signes typographiques) → une expression en lettres et signes simples."""
    s = (source or "").strip().strip("$").strip()
    s = s.replace("\\left", "").replace("\\right", "").replace("\\,", " ").replace("\\!", "").replace("\\;", " ")
    for _ in range(4):                               # \dfrac{a}{b}, sans accolades imbriquées, de l'intérieur vers l'extérieur
        s, n = re.subn(r"\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}", r"((\1)/(\2))", s)
        s, m = re.subn(r"\\sqrt\s*\{([^{}]*)\}", r"sqrt(\1)", s)
        if not n and not m:
            break
    s = re.sub(r"\\(ln|exp|sin|cos|tan|log|pi)\b", r"\1", s)
    s = re.sub(r"\\(?:cdot|times)\b", "*", s)
    if "\\" in s:
        raise _Illisible(source)
    s = s.replace("{", "(").replace("}", ")")
    s = (s.replace("−", "-").replace("–", "-").replace("×", "*").replace("·", "*").replace("⋅", "*")
          .replace("÷", "/").replace("π", "pi").replace("²", "^2").replace("³", "^3").replace("**", "^"))
    s = re.sub(r"(\d),(\d)", r"\1.\2", s)             # la virgule décimale
    s = re.sub(r"√\s*\(", "sqrt(", s)
    s = re.sub(r"√\s*([A-Za-z]|\d+(?:\.\d+)?)", r"sqrt(\1)", s)
    s = re.sub(r"\|([^|]+)\|", r"abs(\1)", s)
    s = s.lower()
    # « ln x », « exp 2 » : l'argument sans parenthèses
    s = re.sub(r"\b(ln|exp|sin|cos|tan|log|sqrt)\s+([a-z]\b|\d+(?:\.\d+)?)", r"\1(\2)", s)
    return s


def _jetons(expression: str, variable: str) -> list:
    """Les jetons de l'expression, la multiplication sous-entendue écrite (« 2x », « x(x − 1) », « 3ln(x) »)."""
    bruts, pos = [], 0
    texte = expression.strip()
    while pos < len(texte):
        m = _JETON.match(texte, pos)
        if not m:
            raise _Illisible(expression)
        bruts.append(m.group(1))
        pos = m.end()
    noms = sorted(set(_FONCTIONS) | set(_CONSTANTES) | {variable}, key=len, reverse=True)
    jetons = []
    for j in bruts:
        if j.isalpha() and j not in _FONCTIONS and j not in _CONSTANTES and j != variable:
            # « xe » → x · e ; « xln » → x · ln : des noms connus collés
            reste, morceaux = j, []
            while reste:
                nom = next((n for n in noms if reste.startswith(n)), None)
                if not nom:
                    raise _Illisible(expression)
                morceaux.append(nom)
                reste = reste[len(nom):]
            jetons.extend(morceaux)
        else:
            jetons.append(j)
    sortie = []
    for j in jetons:
        if sortie:
            avant = sortie[-1]
            valeur_avant = avant == ")" or avant[0].isdigit() or avant == variable or avant in _CONSTANTES
            debut_apres = j == "(" or j[0].isdigit() or j.isalpha()
            if valeur_avant and debut_apres:
                sortie.append("*")
        sortie.append("x" if j == variable else j)
    if len(sortie) > 200:
        raise _Illisible(expression)
    return sortie


def _calculer(jetons: list, x: float) -> Optional[float]:
    """La valeur de l'expression en x ; None hors de l'ensemble de définition. Même grammaire que l'écran
    (`frontend/src/utils/mathExpression.ts`) : + − × ÷, puissance, parenthèses, fonctions usuelles."""
    pos = 0

    def expr(minimum: int = 0) -> float:
        nonlocal pos
        if pos >= len(jetons):
            raise _Illisible("fin")
        j = jetons[pos]
        pos += 1
        if j in "+-":
            v = (-1 if j == "-" else 1) * expr(30)
        elif j == "(":
            v = expr()
            if pos >= len(jetons) or jetons[pos] != ")":
                raise _Illisible("parenthèse")
            pos += 1
        elif j == "x":
            v = x
        elif j in _CONSTANTES:
            v = _CONSTANTES[j]
        elif j in _FONCTIONS:
            if pos >= len(jetons) or jetons[pos] != "(":
                raise _Illisible("fonction")
            pos += 1
            a = expr()
            if pos >= len(jetons) or jetons[pos] != ")":
                raise _Illisible("fonction")
            pos += 1
            v = _FONCTIONS[j](a)
        elif j[0].isdigit():
            v = float(j)
        else:
            raise _Illisible(j)
        while pos < len(jetons):
            op = jetons[pos]
            priorite = 10 if op in "+-" else 20 if op in "*/" else 40 if op == "^" else 0
            if priorite <= minimum:
                break
            pos += 1
            d = expr(39 if priorite == 40 else priorite)
            if op == "+":
                v += d
            elif op == "-":
                v -= d
            elif op == "*":
                v *= d
            elif op == "/":
                v /= d
            else:
                v = v ** d
        return v

    try:
        r = expr()
    except _Illisible:
        raise
    except (ValueError, ZeroDivisionError, OverflowError, TypeError):
        return None
    if pos != len(jetons):
        raise _Illisible("reste")
    if isinstance(r, complex) or not math.isfinite(r):
        return None
    return float(r)


_INTERVALLE = re.compile(r"\s+(?:sur|pour|dans|,)\s*(?:[a-z]\s*(?:∈|dans)\s*)?[\[\]]\s*([^;\[\]]+?)\s*;\s*([^;\[\]]+?)\s*[\[\]]\s*$", re.I)
_INTERVALLE_VIRGULE = re.compile(r"\s+(?:sur|pour|dans)\s*(?:[a-z]\s*(?:∈|dans)\s*)?[\[\]]\s*([^,\[\]]+?)\s*,\s*([^,\[\]]+?)\s*[\[\]]\s*$", re.I)
_MEMBRE_GAUCHE = re.compile(r"^\s*([A-Za-z](?:_?\{?[A-Za-z0-9]{1,3}\}?)?)\s*(?:\(\s*([a-z])\s*\))?\s*=\s*(.+)$")


def _borne(texte: str) -> Optional[float]:
    try:
        return _calculer(_jetons(_en_clair(texte), "x"), 0.0)
    except _Illisible:
        return None


def _lire(texte: str) -> Optional[dict]:
    """« f(x) = x² − 4x + 3 sur [−1 ; 5] » → nom, variable, jetons, intervalle demandé."""
    t = re.sub(r"^\s*(?:courbe|graphe|graphique)\s*:\s*", "", texte or "", flags=re.I).strip().rstrip(".")
    t = t.replace("$", "")
    a = b = None
    m = _INTERVALLE.search(t) or _INTERVALLE_VIRGULE.search(t)
    if m:
        a, b = _borne(m.group(1)), _borne(m.group(2))
        t = t[:m.start()].strip()
    nom, variable, droite = "y", "x", t
    g = _MEMBRE_GAUCHE.match(t)
    if g:
        nom = g.group(1) + (f"({g.group(2)})" if g.group(2) else "")
        variable = (g.group(2) or "x").lower()
        droite = g.group(3)
    if "=" in droite:
        return None
    try:
        jetons = _jetons(_en_clair(droite), variable)
    except _Illisible:
        return None
    if "x" not in jetons:
        return None                                   # une constante n'est pas une courbe à montrer
    ecrit = re.sub(r"\s+", " ", droite).strip()
    if "\\" in ecrit:
        ecrit = ""                                    # le titre de la courbe est du texte simple, pas du LaTeX
    return {"nom": nom, "variable": variable, "jetons": jetons, "a": a, "b": b, "ecrit": ecrit}


def _valeurs(jetons: list, a: float, b: float) -> list:
    pts = []
    for i in range(_POINTS + 1):
        x = a + (b - a) * i / _POINTS
        pts.append((x, _calculer(jetons, x)))
    return pts


def _morceaux(pts: list, bas: float, haut: float) -> list:
    """La courbe en morceaux continus, coupée là où elle sort du cadre ou n'est pas définie : jamais un trait qui
    traverse une asymptote."""
    marge = 1e-9
    morceaux, courant = [], []
    avant = None
    for x, y in pts:
        dedans = y is not None and bas - marge <= y <= haut + marge
        if dedans:
            if not courant and avant and avant[1] is not None:
                # elle entre dans le cadre : le point du bord, pour que le trait parte du bord
                bord = haut if avant[1] > haut else bas
                if abs(avant[1] - y) < 4 * (haut - bas) + abs(bord):
                    k = (bord - avant[1]) / (y - avant[1]) if y != avant[1] else 0.0
                    courant.append((avant[0] + k * (x - avant[0]), bord))
            courant.append((x, y))
        else:
            if courant and y is not None:
                bord = haut if y > haut else bas
                dernier = courant[-1]
                if (y - dernier[1]) and abs(y - dernier[1]) < 4 * (haut - bas) + abs(bord):
                    k = (bord - dernier[1]) / (y - dernier[1])
                    courant.append((dernier[0] + k * (x - dernier[0]), bord))
            if len(courant) >= 2:
                morceaux.append(courant)
            courant = []
        avant = (x, y)
    if len(courant) >= 2:
        morceaux.append(courant)
    return morceaux


def _cadre_x(lu: dict) -> Optional[tuple]:
    a, b = lu["a"], lu["b"]
    if a is None or b is None:
        a, b = -5.0, 5.0
        v = _valeurs(lu["jetons"], a, b)
        if not any(y is not None for x, y in v if x < 0):
            a, b = 0.0, 8.0                           # définie seulement pour x > 0 (ln, racine)
    if b <= a:
        return None
    a, b = min(a, 0.0), max(b, 0.0)                    # l'écran place les noms des axes à l'origine
    if b - a > LARGEUR_MAX or b - a < 1.0:
        return None
    return a, b


def _cadre_y(valeurs: list) -> Optional[tuple]:
    ys = sorted(y for _, y in valeurs if y is not None)
    if len(ys) < _POINTS // 6:
        return None
    bas, haut = math.floor(ys[0]), math.ceil(ys[-1])
    bas, haut = min(bas, 0), max(haut, 0)
    if haut - bas > HAUTEUR_MAX:
        # une branche qui part à l'infini : on garde la partie utile autour de l'axe
        deux_cotes = bas < -6 and haut > 8
        bas, haut = max(bas, -6), min(haut, 8)
        if deux_cotes:
            haut = 6                                  # elle déborde des deux côtés : un cadre symétrique
        elif haut - bas > HAUTEUR_MAX:
            bas, haut = (haut - HAUTEUR_MAX, haut) if haut < 8 else (bas, bas + HAUTEUR_MAX)
    if haut - bas < 2:
        bas, haut = (bas - 1, haut + 1) if bas < 0 else (bas, bas + 2)
    return float(bas), float(haut)


def ligne_courbe(textes: Iterable[str]) -> Optional[dict]:
    """Une ou deux lignes « courbe: f(x) = … sur [a ; b] » → la ligne `graph` du tableau, points calculés ici.
    None si rien ne se trace de façon sûre (expression illisible, paramètre sans valeur, cadre trop grand)."""
    lus = [l for l in (_lire(t) for t in list(textes)[:2]) if l]
    if not lus:
        return None
    cadre = _cadre_x(lus[0])
    if not cadre:
        return None
    a, b = cadre
    toutes = [_valeurs(l["jetons"], a, b) for l in lus]
    cy = _cadre_y([p for v in toutes for p in v])
    if not cy:
        return None
    bas, haut = cy
    couleurs = ("blue", "orange")
    courbes = []
    for i, (l, v) in enumerate(zip(lus, toutes)):
        morceaux = _morceaux(v, bas, haut)
        if not morceaux or len(morceaux) > 6 or sum(len(m) for m in morceaux) < _POINTS // 8:
            if i == 0:
                return None
            continue                                  # la deuxième ne se trace pas : la première seule
        for k, m in enumerate(morceaux):
            c = {"points": [{"x": round(x, 3), "y": round(y, 3)} for x, y in m], "color": couleurs[i]}
            if k == 0 and len(lus) > 1:
                c["label"] = l["nom"]
            courbes.append(c)
    premier = lus[0]
    titre = " et ".join(f"{l['nom']} = {l['ecrit']}" if l["ecrit"] else l["nom"] for l in lus)
    return {"type": "graph", "sceau": SCEAU, "content": f"Courbe : {titre}"[:90], "curves": courbes,
            "xRange": [a, b], "yRange": [bas, haut], "xLabel": premier["variable"],
            "yLabel": premier["nom"] if len(lus) == 1 else "y"}


_TRACER = re.compile(r"trac[eé]|رسم|dessine|allure|courbe|graphe|repr[ée]sent", re.I)
_EXPRESSION_DITE = re.compile(
    r"(?:\b([a-zA-Z])\s*\(\s*x\s*\)\s*=\s*|(?:courbe|graphe|fonction)\s+(?:de|d'|ديال)\s*(?:la fonction\s+)?)"
    r"([0-9xX+\-−*/^²³√().,\s]*(?:(?:ln|exp|sqrt|e)[0-9xX+\-−*/^²³√().,\s]*)*)")


def courbe_de_la_question(question: str) -> Optional[dict]:
    """L'élève demande de TRACER une fonction qu'il écrit (« رسم ليا la courbe ديال f(x) = x² − 4x + 3 », « trace la
    courbe de 1/x », « la courbe ديال ln x ») : la courbe de CETTE expression, calculée ici. None sinon."""
    q = question or ""
    if not _TRACER.search(q):
        return None
    for m in _EXPRESSION_DITE.finditer(q):
        expr = (m.group(2) or "").strip(" .,")
        if "x" not in expr.lower() or len(expr) > 60:
            continue
        g = ligne_courbe([f"courbe: {m.group(1) or 'f'}(x) = {expr}"])
        if g:
            return g
    return None


# ── Un schéma déjà dessiné ──────────────────────────────────────────────────────────────────────────────────

#: Mots de la question qui ne désignent aucune figure.
_MOTS_DE_DEMANDE = banque.mots(
    "شرح ليا ليك شنو هي هو هوما كيفاش علاش فين ديال على عطيني بغيت نفهم نحسب نرسم رسم explique calculer calcul "
    "tracer trace dessin courbe graphe figure croquis methode comment trouver valeur formule loi regle definition")


def _schemas_de_la_banque() -> list:
    return [it for it in banque.banque_fixe() if "schema_id" in (it.get("ouvrir") or {})]


_LETTRES_GRECQUES = {"τ": " tau ", "λ": " lambda ", "θ": " theta ", "σ": " sigma ", "φ": " phi "}


@lru_cache(maxsize=None)
def _titres_des_schemas() -> tuple:
    """(élément, mots de son titre) — les lettres grecques du titre comptent (« Lire τ » répond à « tau »)."""
    sortie = []
    for it in _schemas_de_la_banque():
        titre = it["titre"]
        for lettre, nom in _LETTRES_GRECQUES.items():
            titre = titre.replace(lettre, nom)
        sortie.append((it, frozenset(banque.mots(titre))))
    return tuple(sortie)


def schemas_proposes(question: str, comp: Optional[dict] = None, n: int = 3) -> list:
    """Les schémas du catalogue qui montrent VRAIMENT ce que l'élève demande : le titre du schéma porte au moins deux
    mots qu'il a dits lui-même, ou un seul s'il est rare (dans trois titres au plus) et que le schéma est du même
    cours. Même matière que la notion du tour. Rend [{id, titre}], le plus proche d'abord ; souvent une liste vide."""
    from app.services import fiche_libre
    question = question or ""
    for lettre, nom in _LETTRES_GRECQUES.items():
        question = question.replace(lettre, nom)
    siens = banque.mots(question) - _MOTS_DE_DEMANDE
    if not siens:
        return []
    ajoutes = banque.mots(fiche_libre.elargie(question)) - siens - _MOTS_DE_DEMANDE
    matiere = (comp or {}).get("matiere") or ""
    cours = banque.mots(str((comp or {}).get("deck_titre") or ""))
    titres = _titres_des_schemas()
    notes = []
    for it, mots_titre in titres:
        if matiere and it.get("matiere") and it["matiere"] != matiere:
            continue
        titre = mots_titre & siens
        if not titre:
            continue
        du_cours = bool(cours) and len(cours & it["_mots"]) >= max(1, min(2, len(cours)))
        rares = [x for x in titre if sum(1 for _, t in titres if x in t) <= 3]
        if len(titre) < 2 and not (rares and du_cours):
            continue
        note = (3.0 * len(titre) + len(siens & (it["_mots"] - mots_titre)) + 0.5 * len(ajoutes & it["_mots"])
                + (1.5 if du_cours else 0.0))
        notes.append((note, it))
    notes.sort(key=lambda p: -p[0])
    if not notes:
        return []
    seuil = 0.7 * notes[0][0]
    return [{"id": it["ouvrir"]["schema_id"], "titre": it["titre"]} for note, it in notes[:n] if note >= seuil]


def ligne_schema(texte: str, permis: Iterable[dict]) -> Optional[dict]:
    """« schema: phys_ch13_predominance » → la ligne `schema` du tableau, seulement si la séance l'a proposé ce tour."""
    ident = re.sub(r"^\s*sch[ée]ma\s*:\s*", "", texte or "", flags=re.I).strip().strip("«»\"'` .").lower()
    ident = ident.split()[0] if ident else ""
    ident = ident.split(":", 1)[-1]
    for p in permis or ():
        if str(p.get("id", "")).lower() == ident:
            return {"type": "schema", "schema_id": p["id"], "content": ""}
    return None

