"""Vérification indépendante des exercices de maths de la banque (partie « Exercices ») : chaque question de l'exercice
ET de son semblable est refaite avec sympy à partir des seules données de l'énoncé (la fonction est relue dans la
figure et dans l'intro du JSON, puis tout est recalculé), et comparée à `reponse` (valeur : le nombre et la tolérance ;
phrase : les résultats clés doivent y être écrits). Chaque « montrer que / vérifier que » est prouvé (identité ou
inégalité), le barème est additionné, et chaque moment `play_until` des explications existe dans sa simulation.

Leçon retenue (exercice « type bac » aux données contradictoires dont la propre vérification disait « tout va bien ») :
les calculs ici ne lisent jamais `reponse` pour obtenir un résultat, seulement pour le comparer.

Usage : python -X utf8 scripts/exercices/verifier_maths.py [id ...]   (sans id : tous ceux qui ont un vérificateur)
Dépendance : sympy (pip install sympy).
"""
import json
import re
import sys
from pathlib import Path

import sympy as sp
from sympy.parsing.sympy_parser import (convert_xor, implicit_multiplication_application, parse_expr,
                                        standard_transformations)

RACINE = Path(__file__).resolve().parents[2]
EXO = RACINE / "frontend" / "public" / "media" / "exercices"
PUB = RACINE / "frontend" / "public"
x, t = sp.symbols("x t", real=True)
n = sp.symbols("n", integer=True, nonnegative=True)
TR = standard_transformations + (implicit_multiplication_application, convert_xor)


# ------------------------------------------------------------------ lecture
def lire_nombre(texte):
    """Port de `lireNombre` (juger.ts) : le nombre après le dernier « = » ou « ≈ »."""
    exp = dict(zip("⁰¹²³⁴⁵⁶⁷⁸⁹⁻", "0123456789-"))
    s = re.sub("[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+", lambda m: "^" + "".join(exp[c] for c in m.group()), texte)
    coupe = max(s.rfind("="), s.rfind("≈"))
    if coupe >= 0:
        s = s[coupe + 1:]
    s = re.sub(r"\s+", "", s).replace(",", ".").replace("−", "-")
    s = re.sub(r"[×x·*]10\^?\(?(-?\d+)\)?", r"e\1", s)
    m = re.search(r"-?\d+(?:\.\d+)?(?:e-?\d+)?", s)
    return float(m.group()) if m else None


def uni(s):
    """Écriture du sujet → syntaxe sympy : −, ², ³, ⁴, √( , ln, e."""
    s = s.replace("−", "-").replace("×", "*").replace("²", "^2").replace("³", "^3").replace("⁴", "^4")
    s = s.replace("√(", "sqrt(").replace("ln ", "log ").replace("ln(", "log(")
    return s


def expr(s):
    return parse_expr(uni(s), local_dict={"x": x, "e": sp.E, "i": sp.I, "log": sp.log, "sqrt": sp.sqrt, "n": n},
                      transformations=TR)


def norm(s):
    """Pour chercher un résultat dans une phrase : sans espaces, signes unifiés."""
    return re.sub(r"\s+", "", s).replace("−", "-").replace("’", "'").replace("′", "'")


class Verif:
    def __init__(self, ex_id):
        self.id = ex_id
        self.ex = json.load(open(EXO / f"{ex_id}.json", encoding="utf-8"))
        self.ok = 0
        self.ko = []

    def check(self, cond, quoi):
        if bool(cond):
            self.ok += 1
        else:
            self.ko.append(quoi)

    def parts(self):
        """(nom, énoncé) : l'exercice puis le semblable."""
        return [("exercice", self.ex["enonce"]), ("semblable", self.ex["similaire"]["enonce"])]

    @staticmethod
    def q(en, qid):
        return next(q for q in en["questions"] if q["id"] == qid)

    def identite(self, a, b, quoi, cond=None):
        """a ≡ b (expressions sympy) : simplification exacte, puis contrôle numérique sur des points du domaine."""
        d = sp.simplify(a - b)
        exact = d == 0
        pts = [sp.Rational(k, 7) for k in range(-40, 41, 3)]
        num = True
        for p in pts:
            if cond is not None and not cond(p):
                continue
            v = complex(sp.N((a - b).subs(x, p)))
            if abs(v) > 1e-9:
                num = False
        self.check(exact or num, quoi + f" (écart {d})")

    def dans(self, texte, morceau, quoi):
        self.check(norm(morceau) in norm(texte), f"{quoi} : « {morceau} » absent de « {texte[:120]}… »")

    def valeur(self, q, attendu_exact, quoi):
        r = q["reponse"]
        self.check(r["type"] == "valeur", quoi + " : réponse de type valeur")
        v = float(attendu_exact)
        tol = r.get("tolerance", 0.001)
        self.check(abs(r["valeur"] - v) <= tol * max(abs(v), 1e-12) + (1e-12 if v == 0 else 0),
                   f"{quoi} : valeur {r['valeur']} ≠ {v}")
        lu = lire_nombre(r["attendu"])
        self.check(lu is not None and abs(lu - v) <= tol * max(abs(v), 1e-12) + (1e-12 if v == 0 else 0),
                   f"{quoi} : l'attendu se lit {lu}, pas {v}")

    def signe(self, e, intervalle, s, quoi):
        """e de signe s (+1 / −1) sur l'intervalle ouvert (sympy Interval) : solveset + points tests."""
        if s > 0:
            mauvais = sp.solveset(sp.Le(e, 0), x, intervalle)
        else:
            mauvais = sp.solveset(sp.Ge(e, 0), x, intervalle)
        self.check(mauvais == sp.S.EmptySet, f"{quoi} : contre-exemples {mauvais}")

    def bareme(self):
        for nom, en in self.parts():
            tot = sum(q.get("points", 0) for q in en["questions"])
            self.check(all(0.25 <= q.get("points", 0) <= 2 and (q["points"] * 4) % 1 == 0 for q in en["questions"]),
                       f"{nom} : points entre 0,25 et 2, par quarts")
            yield nom, tot

    def moments(self):
        for deck in ("explication",):
            for a in self.ex[deck]["activities"]:
                for s in a["slides"]:
                    url = s["visual"]["url"]
                    ms = moments_de(url)
                    self.check(ms is not None, f"{s['id']} : vue absente {url}")
                    for p in s["concentration"].get("pointage", []):
                        if p.get("commande") == "play_until":
                            self.check(ms and p["parametres"]["moment"] in ms,
                                       f"{s['id']} : moment « {p['parametres']['moment']} » absent de {url}")

    def rapport(self):
        tots = dict(self.bareme())
        self.moments()
        etat = "OK" if not self.ko else "ÉCHEC"
        print(f"{self.id} : {etat} — {self.ok} contrôles justes, {len(self.ko)} faux ; barème {tots}")
        for k in self.ko:
            print("   ✗", k)
        return not self.ko


def moments_de(url):
    """Les moments nommés d'une vue de simulation (K.marque / decrire, ou les lignes `m` de calculs-vues.js)."""
    path, _, qs = url.partition("?")
    vue = qs.split("vue=")[1].split("&")[0] if "vue=" in qs else None
    f = PUB / path.lstrip("/")
    if not f.exists():
        return None
    s = f.read_text(encoding="utf-8")
    if f.name == "calculs.html":
        js = (f.parent / "calculs-vues.js").read_text(encoding="utf-8")
        js = js[js.find("{", js.find("window.CALCULS")):]
        d = json.JSONDecoder().raw_decode(js)[0]
        return {l["m"] for l in d[vue].get("lignes", []) if l.get("m")} if vue in d else None
    debuts = [(m.start(), m.group(1)) for m in re.finditer(r"\n\s*([a-z0-9_]+):\s*\{\s*\n\s*titre:", s)]
    for i, (p, nom) in enumerate(debuts):
        if nom == vue:
            fin = debuts[i + 1][0] if i + 1 < len(debuts) else len(s)
            blk = s[p:fin]
            ms = set(re.findall(r"marque\('([a-z0-9_]+)'", blk))
            ms |= set(re.findall(r"moment:\s*'([a-z0-9_]+)'", blk))
            d = blk.find("decrire")
            if d >= 0:
                ms |= set(re.findall(r"\n\s*([a-z0-9_]+):\s*['`]", blk[d:blk.find("}", d)]))
            return ms or set(re.findall(r"marque\('([a-z0-9_]+)'", s))
    return None


def lin(a, b):
    """a·x + b écrit comme dans le sujet : « −3x + 1 », « 3x − 2 », « x + 1 »."""
    a, b = sp.nsimplify(a), sp.nsimplify(b)
    ta = {1: "x", -1: "−x"}.get(a, f"{a}x".replace("-", "−"))
    if b == 0:
        return ta
    return f"{ta} {'+' if b > 0 else '−'} {abs(b)}"


def fonction(en, nom="f"):
    """La fonction de l'énoncé, relue deux fois : dans l'intro (« f(x) = … ») et dans la figure ; les deux doivent coïncider."""
    m = re.search(nom + r"\(x\) = ([^,;]+?)(?:,| sur | pour |\. |\.$| \()", en["intro"])
    e_intro = expr(m.group(1)) if m else None
    e_fig = expr(en["figures"][0]["elements"][0]["expr"].replace("**", "^")) if en.get("figures") else None
    return e_intro, e_fig


# ================================================================== math_ex_ch2_derivation_8
def v_ch2_derivation_8(V):
    for nom, en in V.parts():
        lettre = "f" if nom == "exercice" else "g"
        fi, ff = fonction(en, lettre)
        V.check(fi is not None, f"{nom} : fonction lue dans l'intro")
        V.identite(fi, ff, f"{nom} : intro et figure décrivent la même fonction")
        f = fi
        # la droite (Δ) donnée dans l'énoncé
        dm = re.search(r"droite d'équation y = ([^.,]+)", en["intro"])
        d = expr(dm.group(1))
        diff = sp.simplify(f - d)
        # Q1 : limites de la différence et asymptote
        q1 = V.q(en, "1")
        V.check(sp.limit(diff, x, sp.oo) == 0 and sp.limit(diff, x, -sp.oo) == 0, f"{nom} Q1 : lim (f − y) = 0 en ±∞")
        V.dans(q1["reponse"]["attendu"], "asymptote oblique", f"{nom} Q1")
        V.dans(q1["reponse"]["attendu"], f"y = {dm.group(1)}", f"{nom} Q1 : équation de l'asymptote")
        # Q2 : signe de la différence et position
        q2 = V.q(en, "2")
        V.signe(diff, sp.Interval.open(-sp.oo, 0), +1 if nom == "exercice" else -1, f"{nom} Q2 : signe sur ]−∞ ; 0[")
        V.signe(diff, sp.Interval.open(0, sp.oo), -1 if nom == "exercice" else +1, f"{nom} Q2 : signe sur ]0 ; +∞[")
        att = norm(q2["reponse"]["attendu"])
        gauche, droite = ("au-dessus", "endessous") if nom == "exercice" else ("endessous", "au-dessus")
        i_g = att.find(norm("]−∞ ; 0["))
        V.check(att.find(gauche) >= 0 and att.find(droite) >= 0, f"{nom} Q2 : les deux positions sont écrites")
        V.check(sp.solveset(sp.Eq(diff, 0), x, sp.S.Reals) == sp.FiniteSet(0), f"{nom} Q2 : seul point commun en 0")
        # cohérence de l'ordre : la position citée près de ]−∞ ; 0[ est la bonne
        seg = att[att.find("donc"):] if "donc" in att else att
        V.check(seg.find(gauche) < seg.find(droite), f"{nom} Q2 : position sur ]−∞ ; 0[ puis sur ]0 ; +∞[ dans le bon ordre")
        # Q3 : point d'intersection
        sol = sp.solveset(sp.Eq(f, d), x, sp.S.Reals)
        V.check(sol == sp.FiniteSet(0), f"{nom} Q3 : abscisse 0")
        y0 = f.subs(x, 0)
        lettreP = "A" if nom == "exercice" else "B"
        V.dans(V.q(en, "3")["reponse"]["attendu"], f"{lettreP}(0 ; {str(y0).replace('-', '−')})", f"{nom} Q3 : coordonnées")
        # Q4 : la dérivée annoncée et la tangente
        q4 = V.q(en, "4")
        fm = re.search(r"′\(x\) = ([^,]+?), puis", q4["texte"])
        V.identite(sp.diff(f, x), expr(fm.group(1)), f"{nom} Q4 : « montrer que {lettre}′(x) = {fm.group(1)} »")
        p0 = sp.diff(f, x).subs(x, 0)
        T = sp.expand(p0 * x + y0)
        V.dans(q4["reponse"]["attendu"], "y = " + lin(p0, y0), f"{nom} Q4 : tangente")
        # Q5 : la différence avec la tangente, la position, le point d'inflexion
        q5 = V.q(en, "5")
        cm = re.search(r"= ([^,]+?), (?:puis|étudier)", q5["texte"])
        V.identite(f - T, expr(cm.group(1)), f"{nom} Q5 : « vérifier que {lettre}(x) − (tangente) = {cm.group(1)} »")
        V.dans(q5["texte"], "(" + lin(p0, y0) + ")", f"{nom} Q5 : la tangente de la question 4 est reprise")
        s_g = -1 if nom == "exercice" else +1
        V.signe(f - T, sp.Interval.open(-sp.oo, 0), s_g, f"{nom} Q5 : signe de f − T sur ]−∞ ; 0[")
        V.signe(f - T, sp.Interval.open(0, sp.oo), -s_g, f"{nom} Q5 : signe de f − T sur ]0 ; +∞[")
        V.check(sp.diff(f, x, 2).subs(x, 0) == 0 and sp.sign(sp.diff(f, x, 2).subs(x, -sp.Rational(1, 10))) != sp.sign(sp.diff(f, x, 2).subs(x, sp.Rational(1, 10))),
                f"{nom} Q5 : f″ change de signe en 0 (point d'inflexion)")
        V.dans(q5["reponse"]["attendu"], "point d'inflexion", f"{nom} Q5")
    for nom, tot in V.bareme():
        V.check(tot == 3, f"{nom} : barème total 3 (trouvé {tot})")


def coef(a):
    """Coefficient écrit comme dans le sujet : 3/2 → (3/2), −3 → −3."""
    a = sp.nsimplify(a)
    if a.q != 1:
        return ("−" if a < 0 else "") + f"({abs(a.p)}/{a.q})"
    return str(a).replace("-", "−")


def lin2(a, b):
    """« (3/2)x + 3/2 », « (4/3)x + 8/3 »"""
    a, b = sp.nsimplify(a), sp.nsimplify(b)
    tb = str(abs(b))
    return f"{coef(a)}x {'+' if b > 0 else '−'} {tb}"


def apres(texte, debut, fin):
    """Le morceau de `texte` entre `debut` et `fin` (première occurrence)."""
    i = texte.index(debut) + len(debut)
    return texte[i:texte.index(fin, i)]


# ================================================================== math_ex_ch2_derivation_9
def v_ch2_derivation_9(V):
    R = sp.S.Reals
    for nom, en in V.parts():
        L = "f" if nom == "exercice" else "g"
        fi, ff = fonction(en, L)
        V.identite(fi, ff, f"{nom} : intro et figure décrivent la même fonction")
        f = fi
        c = sp.simplify((f - x) ** 2 - x ** 2)   # la constante sous la racine
        r = sp.sqrt(x ** 2 + c)
        V.identite(f, x + r, f"{nom} : f(x) = x + √(x² + c) avec c = {c}")
        q1, q2, q3, q4, q5, q6, q7 = (V.q(en, k) for k in "1234567")
        # Q1
        V.identite(f, expr(apres(q1["texte"], f"{L}(x) = ", ", puis")), f"{nom} Q1 : écriture avec la quantité conjuguée")
        V.check(sp.solveset(r - x <= 0, x, R) == sp.S.EmptySet, f"{nom} Q1 : √(x² + c) − x > 0 sur ℝ")
        V.check(sp.limit(f, x, -sp.oo) == 0, f"{nom} Q1 : lim en −∞ = 0")
        for m in ("y = 0", "asymptote horizontale", "−∞"):
            V.dans(q1["reponse"]["attendu"], m, f"{nom} Q1")
        # Q2
        dm = expr(apres(en["intro"], "droite d'équation y = ", " et"))
        V.check(sp.limit(f - dm, x, sp.oo) == 0 and sp.limit(f - dm, x, -sp.oo) != 0, f"{nom} Q2 : asymptote oblique en +∞ seulement")
        V.identite(f - dm, expr(apres(q2["texte"], "2x = ", ", puis")), f"{nom} Q2 : « montrer que f(x) − 2x = … »")
        V.check(sp.solveset(r + x <= 0, x, R) == sp.S.EmptySet, f"{nom} Q2 : √(x² + c) + x > 0 sur ℝ")
        V.dans(q2["reponse"]["attendu"], "asymptote oblique", f"{nom} Q2")
        # Q3
        V.check(sp.solveset(f - dm <= 0, x, R) == sp.S.EmptySet, f"{nom} Q3 : f − 2x > 0 sur ℝ")
        V.check(sp.solveset(f <= 0, x, R) == sp.S.EmptySet, f"{nom} Q3 : f > 0 sur ℝ")
        V.dans(q3["reponse"]["attendu"], "au-dessus de (Δ)", f"{nom} Q3")
        V.dans(q3["reponse"]["attendu"], "au-dessus de l'axe des abscisses", f"{nom} Q3")
        # Q4
        fp = sp.diff(f, x)
        V.identite(fp, f / r, f"{nom} Q4 : « f′(x) = f(x)/√(x² + c) »")
        V.check(sp.solveset(fp <= 0, x, R) == sp.S.EmptySet, f"{nom} Q4 : f′ > 0 sur ℝ")
        V.dans(q4["reponse"]["attendu"], "strictement croissante", f"{nom} Q4")
        # Q5
        a, b = fp.subs(x, 1), f.subs(x, 1)
        T = sp.expand(a * (x - 1) + b)
        V.dans(q5["reponse"]["attendu"], "= " + lin2(T.coeff(x), T.subs(x, 0)), f"{nom} Q5 : tangente")
        # Q6 : l'identité donnée, puis la position (au-dessus, contact en 1 seulement)
        gauche, droite = q6["texte"].split("Vérifier que ")[1].split(", puis")[0].split(". En")[0].split(" = ")[:2]
        gauche = gauche.replace("pour tout x ∈ ℝ : ", "")
        V.identite(expr(gauche), expr(droite), f"{nom} Q6 : « {gauche} = {droite} »")
        V.identite(expr(gauche), (x ** 2 + c) - (T - x) ** 2, f"{nom} Q6 : l'identité compare bien √(x² + c) et (T − x)")
        borne = sp.solve(T - x, x)[0]
        V.dans(q6["reponse"]["attendu"], f"x < {str(borne).replace('-', '−')}", f"{nom} Q6 : le cas à part")
        V.check(sp.solveset(f - T < 0, x, R) == sp.S.EmptySet and sp.solveset(sp.Eq(f, T), x, R) == sp.FiniteSet(1),
                f"{nom} Q6 : (C) au-dessus de (T), contact seulement en 1")
        V.dans(q6["reponse"]["attendu"], f"A(1 ; {b})", f"{nom} Q6 : le point de contact")
        # Q7 : 0 < f − 2x ≤ M sur [1 ; +∞[
        M = sp.nsimplify(apres(q7["texte"], "2x ≤ ", ".").strip())
        d7 = f - dm
        V.check(sp.solveset(sp.diff(d7, x) >= 0, x, sp.Interval(1, sp.oo)) == sp.S.EmptySet, f"{nom} Q7 : f − 2x décroît sur [1 ; +∞[")
        V.check(d7.subs(x, 1) == M and sp.limit(d7, x, sp.oo) == 0, f"{nom} Q7 : max {d7.subs(x, 1)} = {M} atteint en 1, inf 0")
        V.dans(q7["reponse"]["attendu"], "égalité en x = 1", f"{nom} Q7")
    for nom, tot in V.bareme():
        V.check(tot == 4.5, f"{nom} : barème total 4,5 (trouvé {tot})")


# ================================================================== math_ex_ch2_derivation_10
def v_ch2_derivation_10(V):
    R = sp.S.Reals
    for nom, en in V.parts():
        L = "f" if nom == "exercice" else "g"
        fi, ff = fonction(en, L)
        V.identite(fi, ff, f"{nom} : intro et figure décrivent la même fonction")
        f = fi
        fp = sp.simplify(sp.diff(f, x))
        q1, q2, q3, q4, q5, q6 = (V.q(en, k) for k in "123456")
        # Q1 : la dérivée annoncée
        V.identite(fp, expr(apres(q1["texte"], "′(x) = ", ".")), f"{nom} Q1 : « montrer que {L}′(x) = … »")
        # Q2 : stricte croissance (f′ ≥ 0, nulle en un point isolé), J = ℝ
        V.check(sp.solveset(fp < 0, x, R) == sp.S.EmptySet and sp.solveset(sp.Eq(fp, 0), x, R) == sp.FiniteSet(0),
                f"{nom} Q2 : f′ ≥ 0, nulle seulement en 0")
        V.check(sp.limit(f, x, -sp.oo) == -sp.oo and sp.limit(f, x, sp.oo) == sp.oo, f"{nom} Q2 : limites admises exactes")
        V.dans(q2["reponse"]["attendu"], "= ℝ", f"{nom} Q2 : J = ℝ")
        # Q3 : antécédent, f′ ≠ 0, (f⁻¹)′(b) = 1/f′(a)
        a3 = sp.nsimplify(apres(q3["texte"], f"Calculer {L}(", ")"))
        b3 = sp.nsimplify(apres(q3["texte"], "dérivable en ", " et"))
        v3 = sp.nsimplify(q3["texte"].rsplit("= ", 1)[1].rstrip("."))
        V.check(f.subs(x, a3) == b3 and sp.solveset(sp.Eq(f, b3), x, R) == sp.FiniteSet(a3), f"{nom} Q3 : {L}({a3}) = {b3}, antécédent unique")
        V.check(fp.subs(x, a3) != 0 and 1 / fp.subs(x, a3) == v3, f"{nom} Q3 : 1/{L}′({a3}) = {1 / fp.subs(x, a3)} = {v3}")
        # Q4 : « vérifier que f(a) = b, puis calculer (f⁻¹)′(b) »
        a4 = sp.nsimplify(apres(q4["texte"], f"Vérifier que {L}(", ")"))
        b4 = sp.nsimplify(apres(q4["texte"], ") = ", ","))
        V.check(f.subs(x, a4) == b4, f"{nom} Q4 : {L}({a4}) = {b4}")
        v4 = 1 / fp.subs(x, a4)
        dern = norm(q4["reponse"]["attendu"]).rstrip(".").rsplit("=", 1)[1]
        V.check(sp.nsimplify(dern) == v4, f"{nom} Q4 : (f⁻¹)′({b4}) = {v4}, écrit {dern}")
        V.check(abs(1 / fp.subs(x, b4) - v4) > 1e-6, f"{nom} Q4 : le piège 1/f′(b) donne bien autre chose")
        # Q5 : f(0) = 0, f′(0) = 0
        V.check(f.subs(x, 0) == 0 and fp.subs(x, 0) == 0, f"{nom} Q5 : f(0) = 0 et f′(0) = 0")
        for m in ("n'est pas dérivable en 0", "tangente verticale"):
            V.dans(q5["reponse"]["attendu"], m, f"{nom} Q5")
        # Q6 : tangente à la courbe de f⁻¹ au point d'abscisse b
        b6 = sp.nsimplify(apres(q6["texte"], "abscisse ", "."))
        a6 = list(sp.solveset(sp.Eq(f, b6), x, R))
        V.check(len(a6) == 1, f"{nom} Q6 : antécédent unique de {b6}")
        pente = 1 / fp.subs(x, a6[0])
        Tinv = sp.expand(pente * (x - b6) + a6[0])
        V.dans(q6["reponse"]["attendu"], "= " + lin2(Tinv.coeff(x), Tinv.subs(x, 0)), f"{nom} Q6 : tangente à (C_f⁻¹)")
    for nom, tot in V.bareme():
        V.check(tot == 3, f"{nom} : barème total 3 (trouvé {tot})")


def termes(f, u0, k):
    """Les k + 1 premiers termes de uₙ₊₁ = f(uₙ), en flottants à 60 chiffres (les fractions exactes explosent)."""
    g = sp.lambdify(x, f, "mpmath")
    import mpmath
    mpmath.mp.dps = 60
    u = [mpmath.mpf(sp.Rational(u0).p) / sp.Rational(u0).q]
    for _ in range(k):
        u.append(g(u[-1]))
    return u


# ================================================================== math_ex_ch3_suites_8
def v_ch3_suites_8(V):
    for nom, en in V.parts():
        L = "f" if nom == "exercice" else "g"
        fi, ff = fonction(en, L)
        V.identite(fi, ff, f"{nom} : intro et figure décrivent la même fonction")
        f = fi
        u0 = sp.nsimplify(re.search(r"u₀ = (\d+)", en["intro"]).group(1))
        q1, q2, q3, q4, q5 = (V.q(en, k) for k in "12345")
        # Q1
        V.valeur(q1, f.subs(x, u0), f"{nom} Q1 : u₁ = f(u₀)")
        # Q2 : f croissante sur [0 ; +∞[, f([0 ; b]) ⊂ [0 ; b]
        b = sp.nsimplify(apres(q2["texte"], "⊂ [0 ; ", "]"))
        fp = sp.diff(f, x)
        V.check(sp.solveset(fp <= 0, x, sp.Interval.open(0, sp.oo)) == sp.S.EmptySet, f"{nom} Q2 : f′ > 0 sur ]0 ; +∞[")
        V.check(0 <= f.subs(x, 0) and f.subs(x, b) <= b, f"{nom} Q2 : [f(0) ; f(b)] = [{f.subs(x, 0)} ; {f.subs(x, b)}] ⊂ [0 ; {b}]")
        V.dans(q2["reponse"]["attendu"], f"[{f.subs(x, 0)} ; {f.subs(x, b)}]", f"{nom} Q2 : l'image écrite")
        # Q3 : 0 ≤ uₙ < b (récurrence : f croissante et f(b) = b) ; contrôle numérique sur 60 termes
        b3 = sp.nsimplify(apres(q3["texte"], "uₙ < ", "."))
        V.check(b3 == b and f.subs(x, b) == b and 0 <= u0 < b, f"{nom} Q3 : initialisation et f(b) = b")
        u = termes(f, u0, 60)
        V.check(all(0 <= v < b for v in u), f"{nom} Q3 : 60 premiers termes dans [0 ; {b}[")
        # Q4 : l'identité et le signe de f(x) − x sur [0 ; b[
        V.identite(f - x, expr(apres(q4["texte"], "x = ", ", puis")), f"{nom} Q4 : « {L}(x) − x = … »")
        V.check(sp.solveset(f - x <= 0, x, sp.Interval.Ropen(0, b)) == sp.S.EmptySet, f"{nom} Q4 : f(x) − x > 0 sur [0 ; b[")
        V.check(all(u[k + 1] > u[k] for k in range(60)), f"{nom} Q4 : termes strictement croissants")
        V.dans(q4["reponse"]["attendu"], "strictement croissante", f"{nom} Q4")
        # Q5 : points fixes, celui de [0 ; b], et la limite numérique
        pf = sp.solveset(sp.Eq(f, x), x, sp.S.Reals)
        dans_I = [p for p in pf if 0 <= p <= b]
        V.check(len(pf) == 2 and dans_I == [b], f"{nom} Q5 : points fixes {pf}, un seul dans [0 ; {b}]")
        autre = [p for p in pf if p != b][0]
        V.dans(q5["reponse"]["attendu"], f"{autre} ∉ [0 ; {b}]", f"{nom} Q5 : la solution écartée")
        un = termes(f, u0, 400)[-1]
        V.check(abs(un - b) < 1e-12, f"{nom} Q5 : u₄₀₀ ≈ {un} → {b}")
        V.valeur(q5, b, f"{nom} Q5 : lim uₙ")
    for nom, tot in V.bareme():
        V.check(tot == 2.5, f"{nom} : barème total 2,5 (trouvé {tot})")


# ================================================================== math_ex_ch3_suites_9
def v_ch3_suites_9(V):
    P = sp.Interval.open(0, sp.oo)
    for nom, en in V.parts():
        L = "f" if nom == "exercice" else "g"
        fi, ff = fonction(en, L)
        V.identite(fi, ff, f"{nom} : intro et figure décrivent la même fonction", cond=lambda p: p > 0)
        f = fi
        u0 = sp.nsimplify(re.search(r"u₀ = (\d+)", en["intro"]).group(1))
        q1, q2, q3, q4, q5, q6 = (V.q(en, k) for k in "123456")
        V.valeur(q1, f.subs(x, u0), f"{nom} Q1 : u₁")
        # Q2 : dérivée annoncée, tableau
        fp = sp.diff(f, x)
        V.identite(fp, expr(apres(q2["texte"], "′(x) = ", ", puis")), f"{nom} Q2 : « {L}′(x) = … »", cond=lambda p: p > 0)
        zs = sp.solveset(sp.Eq(fp, 0), x, P)
        V.check(len(zs) == 1, f"{nom} Q2 : f′ s'annule une fois sur ]0 ; +∞[ ({zs})")
        a = list(zs)[0]
        V.check(sp.solveset(fp >= 0, x, sp.Interval.open(0, a)) == sp.S.EmptySet and
                sp.solveset(fp <= 0, x, sp.Interval.open(a, sp.oo)) == sp.S.EmptySet, f"{nom} Q2 : ↘ puis ↗ autour de {a}")
        V.check(f.subs(x, a) == a and sp.limit(f, x, 0, "+") == sp.oo and sp.limit(f, x, sp.oo) == sp.oo,
                f"{nom} Q2 : minimum f({a}) = {f.subs(x, a)}, limites +∞")
        V.dans(q2["reponse"]["attendu"], f"↘ {a} ↗", f"{nom} Q2 : le tableau")
        # Q3 : uₙ > a
        b = sp.nsimplify(apres(q3["texte"], "uₙ > ", "."))
        V.check(b == a and u0 > b, f"{nom} Q3 : borne {b} = point du minimum, u₀ > {b}")
        u = [u0]                                   # convergence quadratique : fractions exactes sur 8 termes
        for _ in range(8):
            u.append(sp.Rational(f.subs(x, u[-1])))
        V.check(all(v > b for v in u), f"{nom} Q3 : 9 termes exacts > {b}")
        # Q4 : identité et décroissance
        V.identite(f - x, expr(apres(q4["texte"], "x = ", ", puis")), f"{nom} Q4 : « {L}(x) − x = … »", cond=lambda p: p > 0)
        V.check(sp.solveset(f - x >= 0, x, sp.Interval.open(b, sp.oo)) == sp.S.EmptySet, f"{nom} Q4 : f(x) − x < 0 pour x > {b}")
        V.check(all(u[k + 1] < u[k] for k in range(8)), f"{nom} Q4 : termes exacts strictement décroissants")
        # Q5 : points fixes et limite
        pf = sp.solveset(sp.Eq(f, x), x, sp.S.Reals - sp.FiniteSet(0))
        V.check(set(pf) == {a, -a}, f"{nom} Q5 : points fixes {pf}")
        V.dans(q5["reponse"]["attendu"], f"−{a} ∉ I", f"{nom} Q5 : la solution écartée")
        V.check(abs(termes(f, u0, 60)[-1] - b) < 1e-30, f"{nom} Q5 : u₆₀ → {b}")
        V.valeur(q5, b, f"{nom} Q5 : lim uₙ")
        # Q6 : uₙ₊₁ − b = (uₙ − b)²/(2uₙ) ≤ (1/2)(uₙ − b) ; 0 < uₙ − b ≤ K(1/2)ⁿ
        idt = apres(q6["texte"], f"uₙ₊₁ − {b} = ", ", puis").replace("uₙ", "x")
        V.identite(f - b, expr(idt), f"{nom} Q6 : « uₙ₊₁ − {b} = {idt} »", cond=lambda p: p > 0)
        V.check(sp.solveset(expr(idt) - (x - b) / 2 > 0, x, sp.Interval.open(b, sp.oo)) == sp.S.EmptySet,
                f"{nom} Q6 : (x − b)²/(2x) ≤ (1/2)(x − b) pour x > b")
        K = sp.nsimplify(re.search(r"uₙ − \d+ ≤ (\d+)\(1/2\)ⁿ", q6["texte"]).group(1))
        V.check(K == u0 - b, f"{nom} Q6 : K = u₀ − ℓ = {u0 - b}")
        V.check(all(0 < u[k] - b <= K / sp.Integer(2) ** k for k in range(9)), f"{nom} Q6 : 0 < uₙ − ℓ ≤ K(1/2)ⁿ sur 9 termes exacts")
        V.dans(q6["reponse"]["attendu"], f"lim uₙ = {b}", f"{nom} Q6 : la limite retrouvée")
    for nom, tot in V.bareme():
        V.check(tot == 3.75, f"{nom} : barème total 3,75 (trouvé {tot})")


# ================================================================== math_ex_ch5_ln_8
def deux_fonctions(en):
    m = re.search(r"g\(x\) = (.+?) et h\(x\) = (.+?)(?:, et|\.|,)", en["intro"])
    return expr(m.group(1)), expr(m.group(2))


def v_ch5_ln_8(V):
    P = sp.Interval.open(0, sp.oo)
    for nom, en in V.parts():
        g, h = deux_fonctions(en)
        els = en["figures"][0]["elements"]
        V.identite(g, expr(els[0]["expr"]), f"{nom} : figure de g = intro", cond=lambda p: p > 0)
        V.identite(h, expr(els[1]["expr"]), f"{nom} : figure de h = intro", cond=lambda p: p > 0)
        q1, q2, q3, q4, q5, q6 = (V.q(en, k) for k in "123456")
        # Q1 : g(1), h(1) : le dernier nombre de chaque morceau
        a, b = q1["reponse"]["attendu"].split(";")
        V.check(lire_nombre(a) == float(g.subs(x, 1)) and lire_nombre(b) == float(h.subs(x, 1)), f"{nom} Q1 : g(1) = {g.subs(x, 1)}, h(1) = {h.subs(x, 1)}")
        # Q2 : g(e)
        V.valeur(q2, g.subs(x, sp.E), f"{nom} Q2 : g(e)")
        # Q3 : g(eʳ) = 0, racine unique, point A(eʳ ; 0)
        r = sp.Integer(dict(zip("²³⁴", "234"))[apres(q3["texte"], "g(e", ")")])
        V.check(sp.simplify(g.subs(x, sp.E ** r)) == 0, f"{nom} Q3 : g(e^{r}) = 0")
        V.check(sp.solveset(sp.Eq(g, 0), x, P) == sp.FiniteSet(sp.E ** r), f"{nom} Q3 : seule racine e^{r}")
        V.dans(q3["reponse"]["attendu"], "A(e" + "²³⁴"[r - 2] + " ; 0)", f"{nom} Q3 : point A")
        # Q4 : dérivées écrites et signes
        rep = q4["reponse"]["attendu"]
        gp = expr(apres(rep, "g′(x) = ", " <"))
        hp = expr(apres(rep, "h′(x) = ", " >"))
        V.identite(gp, sp.diff(g, x), f"{nom} Q4 : g′", cond=lambda p: p > 0)
        V.identite(hp, sp.diff(h, x), f"{nom} Q4 : h′", cond=lambda p: p > 0)
        V.signe(gp, P, -1, f"{nom} Q4 : g′ < 0")
        V.signe(hp, P, +1, f"{nom} Q4 : h′ > 0")
        V.check("décroissante" in apres(rep, "g′", "h′") and "croissante" in rep.split("h′")[1], f"{nom} Q4 : sens annoncés")
        # Q5 : signe de ln, minorant de h sur [1 ; +∞[
        V.signe(sp.log(x), sp.Interval.open(0, 1), -1, f"{nom} Q5 : ln < 0 sur ]0 ; 1[")
        V.signe(sp.log(x), sp.Interval.open(1, sp.oo), +1, f"{nom} Q5 : ln > 0 sur ]1 ; +∞[")
        m = h.subs(x, 1)
        V.dans(q5["reponse"]["attendu"], f"≥ {m} > 0", f"{nom} Q5 : minorant")
        V.check(m > 0, f"{nom} Q5 : h(1) > 0")
        V.signe(sp.diff(h, x), sp.Interval.open(1, sp.oo), +1, f"{nom} Q5 : h croissante sur [1 ; +∞[ donc h ≥ h(1)")
        # Q6 : e < a < e², encadrement de g(a)
        a6 = sp.Integer(apres(q6["texte"], "que e < ", " <"))
        V.check(sp.E < a6 < sp.E ** 2, f"{nom} Q6 : e < {a6} < e²")
        lo, hi = (sp.Integer(v) for v in re.search(r"que (-?\d+) < g\(\d+\) < (-?\d+)", q6["texte"]).groups())
        V.check({lo, hi} == {sp.simplify(g.subs(x, sp.E ** 2)), sp.simplify(g.subs(x, sp.E))}, f"{nom} Q6 : bornes = g(e²), g(e)")
        V.check(lo < g.subs(x, a6).evalf() < hi, f"{nom} Q6 : {lo} < g({a6}) < {hi}")
        V.dans(q6["reponse"]["attendu"], f"1 < ln {a6} < 2", f"{nom} Q6 : encadrement de ln")
    for nom, tot in V.bareme():
        V.check(tot == 3, f"{nom} : barème total 3 (trouvé {tot})")


# ================================================================== math_ex_ch6_complexes_8
SUP = dict(zip("⁰¹²³⁴⁵⁶⁷⁸⁹", "0123456789"))


def cexpr(s, **syms):
    s = re.sub("[⁰¹²³⁴⁵⁶⁷⁸⁹]+", lambda m: "^" + "".join(SUP[c] for c in m.group()), s.replace("−", "-").replace("×", "*"))
    s = s.replace("z₁", "z1").replace("z₂", "z2")
    return parse_expr(s, local_dict={"i": sp.I, "x": x, **syms}, transformations=TR)


def complexe_ecrit(v):
    v = sp.expand(v)
    a, b = sp.re(v), sp.im(v)
    if b == 0:
        return str(a).replace("-", "−")
    ib = {1: "i", -1: "−i"}.get(b, f"{b}i".replace("-", "−"))
    if a == 0:
        return ib
    return f"{a} {'+' if b > 0 else '−'} {ib.lstrip('−')}".replace("-", "−")


def v_ch6_complexes_8(V):
    m, y = sp.symbols("m y", real=True)
    for nom, en in V.parts():
        q1, q2, q3, q4, q5 = (V.q(en, k) for k in "12345")
        # Q1 : puissances de i ; la phrase de chaque exposant finit par la bonne valeur
        rep = q1["reponse"]["attendu"]
        V.dans(rep, "i³ = −i" if "i³ = −i" in rep else "i³ = i² × i = −i", f"{nom} Q1 : i³")
        V.dans(rep, "= 1", f"{nom} Q1 : i⁴ = 1")
        for sup in re.findall(r"i([⁰¹²³⁴⁵⁶⁷⁸⁹]+)", apres(q1["texte"], "déduire ", ".")):
            k = int("".join(SUP[c] for c in sup))
            morceau = next(p for p in re.split(r" ; |\. ", rep) if f"i{sup}" in p)
            V.check(norm(morceau).rstrip(".").endswith("=" + norm(complexe_ecrit(sp.I ** k))), f"{nom} Q1 : i^{k} = {sp.I ** k} dans « {morceau} »")
            V.dans(rep, f"{k} = 4 × {k // 4} + {k % 4}", f"{nom} Q1 : division par 4")
        # Q2 : forme algébrique
        z = sp.expand(cexpr(apres(q2["texte"], "z = ", " sous")))
        V.dans(q2["reponse"]["attendu"], f"= {complexe_ecrit(z)} : Re(z)", f"{nom} Q2 : z = {z}")
        V.dans(q2["reponse"]["attendu"], f"Re(z) = {complexe_ecrit(sp.re(z))} et Im(z) = {complexe_ecrit(sp.im(z))}", f"{nom} Q2 : Re, Im")
        # Q3 : z_m réel / imaginaire pur
        zm = sp.expand(cexpr(apres(q3["texte"], "z_m = ", ". Déterminer"), m=m))
        reel = sorted(sp.solve(sp.im(zm), m))
        pur = sorted(sp.solve(sp.re(zm), m))
        rep = q3["reponse"]["attendu"]
        av, ap = rep.split("imaginaire pur", 1)
        V.check(len(reel) == 1 and f"⇔ m = {complexe_ecrit(reel[0])}" in av.replace("−", "−"), f"{nom} Q3 : réel ⇔ m = {reel}")
        V.dans(ap, " ou ".join(f"m = {complexe_ecrit(v)}" for v in sorted(pur, key=lambda v: -v)), f"{nom} Q3 : imaginaire pur ⇔ m ∈ {pur}")
        V.check(set(reel) <= set(pur) and zm.subs(m, reel[0]) == 0, f"{nom} Q3 : la valeur commune donne z = 0")
        # Q4 : égalité de deux complexes
        g, d = apres(q4["texte"], "tels que ", ".").split(" = ")
        e = sp.expand(cexpr(g, y=y) - cexpr(d, y=y))
        sol = sp.solve([sp.re(e), sp.im(e)], [x, y], dict=True)
        V.check(len(sol) == 1, f"{nom} Q4 : solution unique")
        V.dans(q4["reponse"]["attendu"], f"x = {sol[0][x]}", f"{nom} Q4 : x")
        V.dans(q4["reponse"]["attendu"], f"y = {sol[0][y]}", f"{nom} Q4 : y")
        # Q5 : solutions de l'équation, points
        zz = sp.symbols("z")
        z1 = cexpr(apres(q5["texte"], "z₁ = ", " et"))
        z2 = cexpr(apres(q5["texte"], "z₂ = ", " sont"))
        P = cexpr(apres(q5["texte"], "l'équation ", " = 0"), z=zz)
        V.check(sp.expand(P.subs(zz, z1)) == 0 and sp.expand(P.subs(zz, z2)) == 0, f"{nom} Q5 : z₁, z₂ racines de {P}")
        pts = {e_["t"]: e_["at"] for e_ in en["figures"][0]["elements"] if e_["f"] == "point"}
        for nm, zv in (("M₁", z1), ("M₂", z2)):
            V.dans(q5["reponse"]["attendu"], f"{nm}({sp.re(zv)} ; {sp.im(zv)})", f"{nom} Q5 : {nm}")
            V.check(pts.get(nm) == [sp.re(zv), sp.im(zv)], f"{nom} Q5 : {nm} placé sur la figure")
    for nom, tot in V.bareme():
        V.check(tot == 3, f"{nom} : barème total 3 (trouvé {tot})")


VERIFS = {
    "math_ex_ch6_complexes_8": v_ch6_complexes_8,
    "math_ex_ch5_ln_8": v_ch5_ln_8,
    "math_ex_ch3_suites_9": v_ch3_suites_9,
    "math_ex_ch3_suites_8": v_ch3_suites_8,
    "math_ex_ch2_derivation_10": v_ch2_derivation_10,
    "math_ex_ch2_derivation_9": v_ch2_derivation_9,
    "math_ex_ch2_derivation_8": v_ch2_derivation_8,
}

if __name__ == "__main__":
    ids = sys.argv[1:] or list(VERIFS)
    tout = True
    for i in ids:
        V = Verif(i)
        VERIFS[i](V)
        tout &= V.rapport()
    sys.exit(0 if tout else 1)
