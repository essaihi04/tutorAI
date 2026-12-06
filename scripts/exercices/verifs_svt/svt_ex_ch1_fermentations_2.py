"""Vérif. indépendante de svt_ex_ch1_fermentations_2 (et de son similaire) : relit le JSON seulement."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _chimie import equations, equilibree, nb
CONTROLES = 0


def _serie(d, debut):
    l = next(x for x in d if x.startswith(debut))
    return [(float(t), float(v)) for t, v in re.findall(r"(\d+) h : (\d+(?:,\d+)?)", l.replace(",", "."))]


def _un(en, O, pb, nom):
    global CONTROLES
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    ga, lac = _serie(d, "Milieu A, glucose"), _serie(d, "Milieu A, acide lactique")
    gb, eth = _serie(d, "Milieu B, glucose"), _serie(d, "Milieu B, éthanol")
    co2 = re.findall(r"milieu ([AB]) (\d+) mmol/L", next(x for x in d if x.startswith("CO₂")))
    co2 = {k: int(v) for k, v in co2}
    # figures = données
    fa, fb, tb = en["figures"]
    for fig, attendu in ((fa, {"cyan": ga, "orange": lac}), (fb, {"cyan": gb, "vert": eth})):
        for coul, pts in O.series(fig):
            CONTROLES += 1
            if [(float(x), float(y)) for x, y in pts] != attendu.get(coul):
                pb.append(f"{nom} : courbe {coul} de « {fig['titre']} » ≠ données")
        CONTROLES += 1
        if fig["axes"]["y"]["max"] < max(v for s in attendu.values() for _, v in s):
            pb.append(f"{nom} : un point sort de l'axe y")
    t = O.textes_figure(tb); CONTROLES += 1
    if str(co2["B"]) not in t or "0" not in t:
        pb.append(f"{nom} : tableau CO₂ ≠ données")
    # tendances
    mono = lambda s, sgn: all(sgn * (b[1] - a[1]) > 0 for a, b in zip(s, s[1:]))
    for s, sgn, n in ((ga, -1, "glucose A"), (gb, -1, "glucose B"), (lac, 1, "lactique"), (eth, 1, "éthanol")):
        CONTROLES += 1
        if not mono(s, sgn): pb.append(f"{nom} : {n} n'évolue pas dans un seul sens")
    # stœchiométrie : 2 produits par glucose consommé, à chaque instant ; CO₂ = éthanol
    for g, p, n in ((ga, lac, "A"), (gb, eth, "B")):
        for (t1, gv), (_, pv) in zip(g, p):
            CONTROLES += 1
            if abs(pv - 2 * (g[0][1] - gv)) > 1e-9: pb.append(f"{nom} : milieu {n} à {t1} h, produit ≠ 2 × glucose consommé")
    CONTROLES += 2
    if co2["A"] != 0 or co2["B"] != eth[-1][1]: pb.append(f"{nom} : CO₂ incohérent avec l'éthanol (1 CO₂ par éthanol)")
    f = lambda x: str(int(x)) if x == int(x) else str(x).replace(".", ",")
    a1 = qs["1"]["reponse"]["attendu"]
    for txt in (f"diminue de {f(ga[0][1])} à {f(ga[-1][1])}", f"augmente de 0 à {f(lac[-1][1])}", f"diminue de {f(gb[0][1])} à {f(gb[-1][1])}", f"augmente de 0 à {f(eth[-1][1])}"):
        CONTROLES += 1
        if txt not in a1: pb.append(f"{nom} Q1 : attendu sans « {txt} »")
    a2 = qs["2"]["reponse"]["attendu"]; CONTROLES += 2
    if not re.search(r"Milieu A : fermentation lactique", a2) or not re.search(r"Milieu B : fermentation alcoolique", a2):
        pb.append(f"{nom} Q2 : déduction inversée ou absente")
    if f"{co2['B']} mmol/L" not in a2: pb.append(f"{nom} Q2 : valeur du CO₂ absente")
    # équations
    eqs = equations(qs["3"]["reponse"]["attendu"]) + [e for l in qs["5"]["correction"]["lignes"] for e in equations(l["texte"])]
    CONTROLES += 1
    if len(eqs) < 5: pb.append(f"{nom} : {len(eqs)} équations trouvées (5 attendues)")
    for e in eqs:
        CONTROLES += 1
        try:
            if not equilibree(e): pb.append(f"{nom} : équation non équilibrée : {e}")
        except ValueError as x:
            pb.append(f"{nom} : {x} dans {e}")
    l3 = [e for e in eqs if "C₆H₁₂O₆" in e]
    CONTROLES += 2
    if not all(nb(e, "ATP") == 2 for e in l3): pb.append(f"{nom} Q3 : une fermentation sans 2 ATP")
    if not any(nb(e, "CO₂") == 2 and nb(e, "CH₃-CH₂-OH") == 2 for e in l3) or not any(nb(e, "CH₃-CHOH-COOH") == 2 and nb(e, "CO₂") == 0 for e in l3):
        pb.append(f"{nom} Q3 : produits des fermentations faux")
    # Q4 : valeur recalculée
    r = qs["4"]["reponse"]; v = eth[-1][1] / (gb[0][1] - gb[-1][1]); CONTROLES += 2
    if abs(r["valeur"] - v) > 1e-9: pb.append(f"{nom} Q4 : valeur {r['valeur']} ≠ {v}")
    if f"{f(eth[-1][1])}/{f(gb[0][1] - gb[-1][1])} = {f(v)}" not in r["attendu"]: pb.append(f"{nom} Q4 : calcul écrit ≠ données")
    a5 = qs["5"]["reponse"]["attendu"]
    for txt in ("hyaloplasme", "2 ATP", "NAD⁺", "éthanal", "acide pyruvique", "CO₂", "résidu organique"):
        CONTROLES += 1
        if txt not in a5: pb.append(f"{nom} Q5 : attendu sans « {txt} »")
    # aucune voix ne dit de chiffre
    for q in en["questions"]:
        for k in ("texte_dit",):
            CONTROLES += 1
            if re.search(r"\d", q.get(k, "")): pb.append(f"{nom} Q{q['id']} : chiffre dans la voix")
        CONTROLES += 1
        if re.search(r"\d", q["correction"]["parole"]): pb.append(f"{nom} Q{q['id']} : chiffre dans la parole")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
