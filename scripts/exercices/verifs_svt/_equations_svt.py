"""Bilan d'atomes des équations écrites dans les réponses SVT (outil des vérifs indépendantes, sans rien des générateurs).
Espèces : formules brutes (C₆H₁₂O₆, CH₃-CO-COOH, H₂O, O₂, CO₂…) comptées en C, H, O ; NAD⁺ / NADH,H⁺ (NADH,H⁺ = NAD⁺ + 2 H) ;
ADP, Pi, ATP comptés à part (une phosphorylation : ADP + Pi → ATP ; une hydrolyse : ATP + H₂O → ADP + Pi)."""
import re
_SUB = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")


def _atomes(f):
    f = f.translate(_SUB).replace("-", "")
    n = {"C": 0, "H": 0, "O": 0}
    for el, k in re.findall(r"([CHO])(\d*)", f):
        n[el] += int(k or 1)
    return n


def membre(txt):
    tot = {"C": 0, "H": 0, "O": 0, "NAD": 0, "ADP": 0, "Pi": 0, "ATP": 0, "energie": 0}
    for terme in [t.strip() for t in txt.split(" + ")]:
        m = re.match(r"^(\d+)\s+(.*)$", terme)
        k, esp = (int(m.group(1)), m.group(2)) if m else (1, terme)
        esp = esp.strip()
        if esp.startswith("NADH,H"):
            tot["NAD"] += k; tot["H"] += 2 * k
        elif esp.startswith("NAD"):
            tot["NAD"] += k
        elif esp in ("ADP", "Pi", "ATP"):
            tot[esp] += k
        elif esp.startswith("énergie"):
            tot["energie"] += 1
        else:
            for e, v in _atomes(esp).items():
                tot[e] += k * v
    return tot


def bilan(eq):
    """→ liste de problèmes ([] si l'équation est équilibrée)."""
    g, d = eq.split("→")
    G, D = membre(g), membre(d.split("(")[0])
    pb = []
    hyd = G["ATP"] - D["ATP"]
    if hyd > 0:          # hydrolyse : l'eau consommée passe dans ADP + Pi (non comptés en atomes)
        D["H"] += 2 * hyd; D["O"] += hyd
    for e in ("C", "H", "O", "NAD"):
        if G[e] != D[e]:
            pb.append(f"{e} : {G[e]} à gauche, {D[e]} à droite")
    adp = abs(G["ADP"] - D["ADP"]); pi = abs(G["Pi"] - D["Pi"]); atp = abs(D["ATP"] - G["ATP"])
    if not (adp == pi == atp):
        pb.append(f"ADP/Pi/ATP non équilibrés ({adp}, {pi}, {atp})")
    return pb
