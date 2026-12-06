"""Vérification indépendante de phys_ex_ch7_rl_8 (énoncé + semblable) : tout est relu dans le JSON
(données, figures), re-résolu, puis comparé aux réponses. Usage : python -X utf8 <ce fichier> ; code 1 si un FAIL."""
import math, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _lecture_rl import *

EX = charger("phys_ex_ch7_rl_8")


def verifier(nom, en, total):
    Q = {q["id"]: q for q in en["questions"]}
    E, R = donnee(en, r"E"), donnee(en, r"R")
    check(f"{nom} : données E = {E} V, R = {R} Ω lues", E is not None and R is not None)
    check(f"{nom} : figure du circuit dans l'énoncé", circuit_ok(en["figures"][0]))
    sch = en["figures"][0]["elements"]
    pt = {e["t"]: e["at"] for e in sch if e["f"] == "point" and e.get("t")}
    rect_R = [e for e in sch if e["f"] == "rect" and abs(e["de"][0] - e["a"][0]) < 1]  # le résistor (vertical)
    arcs_y = {round(e["c"][1], 2) for e in sch if e["f"] == "arc"}
    okAB = bool(rect_R) and "A" in pt and "B" in pt and pt["A"][1] > rect_R[0]["a"][1] and pt["B"][1] < rect_R[0]["de"][1] \
        and abs(pt["A"][1] - min(arcs_y)) < 0.05 and abs(pt["B"][1] - 0.8) < 0.05
    check(f"{nom} : A entre la bobine et R, B entre R et le générateur (sur le schéma)", okAB)
    a1 = Q["1"]["reponse"]["attendu"]
    check(f"{nom} : Q1 entrée en A, masse en B, aux bornes de R",
          re.search(r"entrée Y est reliée au point A", a1) is not None and re.search(r"masse M au point B", a1) is not None and "dérivation" in a1)

    fig = en["figures"][1]
    ax, ay = fig["axes"]["x"], fig["axes"]["y"]
    check(f"{nom} : unités des axes t (ms), u (V)", ax.get("unite") == "ms" and ay.get("unite") == "V")
    cs, ets = courbes_de(fig)
    cR = [c for c in cs if abs(c[0][1]) < 1e-9][0]
    cB = [c for c in cs if c is not cR][0]
    lR, lB = etiquette(cR, ets), etiquette(cB, ets)
    m = re.search(r"courbe (\(\d\)) représente u_R", Q["2"]["reponse"]["attendu"])
    check(f"{nom} : Q2 la courbe de u_R est {lR} (lue : part de l'origine)", m is not None and m.group(1) == lR)
    check(f"{nom} : u_b(0) sur la figure = E ({cB[0][1]} V)", abs(cB[0][1] - E) < 1e-6 and f"E = {E:g} V" in Q["2"]["reponse"]["attendu"])
    UR = lire_graduation(cR[-1][1], ay["graduations"]); UB = lire_graduation(cB[-1][1], ay["graduations"])
    check(f"{nom} : asymptotes lisibles sur des graduations (U_R = {UR} V, u_b(∞) = {UB} V)",
          abs(cR[-1][1] - UR) < 0.01 * UR and abs(cB[-1][1] - UB) < 0.02 * max(UB, 1))
    Ip = UR / R
    comparer(f"{nom} Q3 I_p", Q["3"], Ip, "A")
    r = E / Ip - R
    comparer(f"{nom} Q4 r", Q["4"], r, "Ω")
    check(f"{nom} : r·I_p = u_b(∞) lue ({r * Ip:.3g} V)", abs(r * Ip - UB) < 1e-6)
    tg = [e for e in fig["elements"] if e["f"] == "ligne" and e.get("trait") == "pointille"][0]["pts"]
    pente = (tg[1][1] - tg[0][1]) / (tg[1][0] - tg[0][0])
    tau = UR / pente                                     # (T) ∩ asymptote
    t63 = temps_ou(cR, 0.63 * UR)
    check(f"{nom} : τ par la tangente {tau:.3g} ms, par 63 % {t63:.3g} ms (accord)", abs(tau - t63) < 0.03 * tau)
    check(f"{nom} : τ sur une graduation de l'axe des temps", any(abs(tau - g) < 1e-6 for g in ax["graduations"]) and tau <= ax["max"] / 4)
    comparer(f"{nom} Q5 τ", Q["5"], tau, "ms")
    L = tau * 1e-3 * (R + r)
    comparer(f"{nom} Q6 L", Q["6"], L, "H")
    ecart = max(max(abs(y - UR * (1 - math.exp(-x / tau))) for x, y in cR), max(abs(y - (E - UR * (1 - math.exp(-x / tau)))) for x, y in cB))
    check(f"{nom} : courbes = formules exactes avec E, R, r, L (écart max {ecart:.1e} V)", ecart < 1e-3)
    check(f"{nom} : axes contiennent E, U_R et 5τ", ay["max"] >= E and ax["max"] >= 5 * tau)
    points(nom, en["questions"], total)


verifier("énoncé", EX["enonce"], 3.5)
verifier("semblable", EX["similaire"]["enonce"], 3.5)
check("mêmes questions énoncé / semblable", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
fin()
