"""Vérification indépendante de phys_ex_ch7_rl_9 (énoncé + semblable) : tout est relu dans le JSON
(données, figures), re-résolu, puis comparé aux réponses ; les « montrer que » sont vérifiés en symbolique (sympy si
présent) et numériquement sur les courbes. Usage : python -X utf8 <ce fichier> ; code 1 si un FAIL."""
import math, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _lecture_rl import *

EX = charger("phys_ex_ch7_rl_9")


def symbolique():
    try:
        import sympy as sp
    except ImportError:
        print("(sympy absent : vérification symbolique sautée, la numérique reste)"); return
    E, R, r, L, t = sp.symbols("E R r L t", positive=True)
    tau = L / (R + r); i = E / (R + r) * (1 - sp.exp(-t / tau))
    ub = L * sp.diff(i, t) + r * i; uR = R * i
    check("symb. : u_R + u_b = E pour tout t (i solution)", sp.simplify(uR + ub - E) == 0)
    ubinf, uRinf = sp.limit(ub, t, sp.oo), sp.limit(uR, t, sp.oo)
    check("symb. : u_b(∞) = r·E/(R + r) et u_R(∞) = R·E/(R + r)", sp.simplify(ubinf - r * E / (R + r)) == 0 and sp.simplify(uRinf - R * E / (R + r)) == 0)
    check("symb. : r = R·u_b(∞)/u_R(∞)", sp.simplify(R * ubinf / uRinf - r) == 0)
    # en P : u_R = u_b et u_R + u_b = E ⇒ u_R = E/2 ⇒ i = E/(2R)
    uP = sp.symbols("uP"); sol = sp.solve(sp.Eq(uP + uP, E), uP)[0]
    check("symb. : en P, i(t_P) = E/(2R)", sp.simplify(sol / R - E / (2 * R)) == 0)


def verifier(nom, en, total):
    Q = {q["id"]: q for q in en["questions"]}
    R = donnee(en, r"R")
    check(f"{nom} : donnée R = {R} Ω lue ; E, L, r inconnues", R is not None and any("E, L et r inconnues" in d for d in en["donnees"]))
    check(f"{nom} : figure du circuit dans l'énoncé", circuit_ok(en["figures"][0]))
    a1 = Q["1"]["reponse"]["attendu"]
    check(f"{nom} : Q1 image de i = u_R, entrée R–bobine, masse R–générateur",
          "u_R = R·i" in a1 and "entrée Y au point commun de R et de la bobine" in a1 and "masse M au point commun de R et du générateur" in a1)
    fig = en["figures"][1]
    ax, ay = fig["axes"]["x"], fig["axes"]["y"]
    check(f"{nom} : unités t (ms), u (V) ; aucune tangente tracée", ax.get("unite") == "ms" and ay.get("unite") == "V"
          and not any(e.get("trait") == "pointille" for e in fig["elements"]))
    cs, ets = courbes_de(fig)
    cR = [c for c in cs if abs(c[0][1]) < 1e-9][0]; cB = [c for c in cs if c is not cR][0]
    lR = etiquette(cR, ets)
    m = re.search(r"courbe (\([a-z]\)), qui part de l'origine, est u_R", Q["2"]["reponse"]["attendu"])
    check(f"{nom} : Q2 u_R est la courbe {lR}", m is not None and m.group(1) == lR)
    E = lire_graduation(cB[0][1], ay["graduations"])
    check(f"{nom} : E lue = u_b(0) = {E} V, écrite dans la réponse Q2", abs(cB[0][1] - E) < 1e-6 and f"E = {E:g} V" in Q["2"]["reponse"]["attendu"])
    check(f"{nom} : u_R + u_b = E en tout point des courbes", max(abs(p[1] + q[1] - E) for p, q in zip(cR, cB)) < 1e-3)
    UR = lire_graduation(cR[-1][1], ay["graduations"]); UB = lire_graduation(cB[-1][1], ay["graduations"])
    check(f"{nom} : asymptotes sur des graduations (u_R(∞) = {UR} V, u_b(∞) = {UB} V)",
          abs(cR[-1][1] - UR) < 0.01 * UR and abs(cB[-1][1] - UB) < 0.02 * UB)
    Ip = UR / R; r_pouillet = E / Ip - R; r_rapport = R * UB / UR
    check(f"{nom} : 3-1 numérique : u_b(∞)/u_R(∞) = r/R (r = {r_pouillet:.4g} Ω par I_p = E/(R + r))", abs(r_pouillet - r_rapport) < 1e-6)
    check(f"{nom} : 3-1 numérique : u_b(∞) = r·E/(R + r), u_R(∞) = R·E/(R + r)",
          abs(UB - r_rapport * E / (R + r_rapport)) < 1e-9 and abs(UR - R * E / (R + r_rapport)) < 1e-9)
    comparer(f"{nom} Q3-2 r", Q["3-2"], r_rapport, "Ω")
    t63 = temps_ou(cR, 0.63 * UR); tau = round(t63 * 2) / 2      # lecture à la demi-milliseconde
    check(f"{nom} : τ lu par 63 % : {t63:.3g} ms → {tau} ms (graduation)", any(abs(tau - g) < 1e-9 for g in ax["graduations"]))
    L = tau * 1e-3 * (R + r_rapport)
    comparer(f"{nom} Q4 L", Q["4"], L, "H")
    ecart = max(abs(y - UR * (1 - math.exp(-x / tau))) for x, y in cR)
    check(f"{nom} : courbe u_R = formule exacte avec les valeurs retrouvées (écart {ecart:.1e} V)", ecart < 1e-3)
    tP, uP = croisement(cR, cB)
    Pfig = [e for e in fig["elements"] if e["f"] == "point" and e.get("t") == "P"][0]["at"]
    check(f"{nom} : P (figure) au croisement des courbes, u_P = {uP:.4g} V = E/2", abs(uP - E / 2) < 1e-3
          and abs(Pfig[0] - tP) < 0.05 and abs(Pfig[1] - uP) < 1e-3 and any(abs(E / 2 - g) < 1e-9 for g in ay["graduations"]))
    iP = (E / 2) / R
    check(f"{nom} : 5 « montrer que » i(t_P) = E/(2R) = {iP:g} A, écrit dans l'attendu",
          abs(uP / R - E / (2 * R)) < 1e-4 and f"{iP:g}".replace(".", ",") + " A" in Q["5"]["reponse"]["attendu"])
    comparer(f"{nom} Q5 E_m", Q["5"], 0.5 * L * iP ** 2, "J")
    check(f"{nom} : axes contiennent E et 5τ", ay["max"] >= E and ax["max"] >= 5 * tau)
    points(nom, en["questions"], total)


symbolique()
verifier("énoncé", EX["enonce"], 4.5)
verifier("semblable", EX["similaire"]["enonce"], 4.5)
check("mêmes questions énoncé / semblable", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
fin()
