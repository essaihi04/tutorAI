"""Vérif. indépendante de svt_ex_ch1_krebs_1 (et de son similaire) : relit le JSON seulement."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _chimie import equations, equilibree, nb
CONTROLES = 0
NOMBRES = {"une": 1, "deux": 2, "trois": 3, "quatre": 4, "cinq": 5, "six": 6, "dix": 10}


def _serie(d, debut):
    l = next(x for x in d if x.startswith(debut))
    return [(int(t), float(v)) for t, v in re.findall(r"(\d+) min : (\d+(?:\.\d+)?)", l)]


def _un(en, O, pb, nom):
    global CONTROLES
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    o2, co2 = _serie(d, "O₂ (µmol/L)"), _serie(d, "CO₂ (µmol/L)")
    m = re.search(r"acide pyruvique à (\d+) min ; substance S .* à (\d+) min", " ".join(d)); tp, ts = int(m.group(1)), int(m.group(2))
    lp = next(x for x in d if x.startswith("Par acide pyruvique"))
    a, k = re.search(r"acétyl-CoA : (\d+) CO₂, (\d+) NADH,H⁺", lp).groups(), re.search(r"Krebs : (\d+) CO₂, (\d+) NADH,H⁺, (\d+) FADH₂, (\d+) ATP", lp).groups()
    tot = {"CO₂": int(a[0]) + int(k[0]), "NADH,H⁺": int(a[1]) + int(k[1]), "FADH₂": int(k[2]), "ATP": int(k[3])}
    fig, tab = en["figures"]
    for coul, s in (("cyan", o2), ("orange", co2)):
        pts = next(p for c, p in O.series(fig) if c == coul); CONTROLES += 1
        if [(int(x), float(y)) for x, y in pts] != s: pb.append(f"{nom} : courbe {coul} ≠ données")
    t2 = O.textes_figure(tab); CONTROLES += 1
    i, j = t2.index("Formation de l'acétyl-CoA"), t2.index("Cycle de Krebs (un tour)")
    if t2[i + 1:i + 5] != [a[0], a[1], "0", "0"] or t2[j + 1:j + 5] != list(k): pb.append(f"{nom} : document 2 ≠ données")
    # tendances par période
    per = lambda s, a_, b_: [v for t, v in s if a_ <= t <= b_]
    T = [t for t, _ in o2]
    av, pen, ap = (0, tp), (tp, ts), (ts, T[-1])
    CONTROLES += 6
    if len(set(per(o2, *av))) != 1 or set(per(co2, *av)) != {0}: pb.append(f"{nom} : avant le pyruvate, O₂ non constant ou CO₂ ≠ 0")
    if not all(x > y for x, y in zip(per(o2, *pen), per(o2, *pen)[1:])): pb.append(f"{nom} : O₂ ne diminue pas entre {tp} et {ts} min")
    if not all(x < y for x, y in zip(per(co2, *pen), per(co2, *pen)[1:])): pb.append(f"{nom} : CO₂ n'augmente pas entre {tp} et {ts} min")
    if len(set(per(o2, *ap))) != 1: pb.append(f"{nom} : O₂ non constant après S")
    if len(set(per(co2, *ap))) != 1: pb.append(f"{nom} : CO₂ non constant après S")
    # cohérence chimique : par acide pyruvique, CO₂ / O₂ = 3 / ((4 + 1) / 2)
    q = tot["CO₂"] / ((tot["NADH,H⁺"] + tot["FADH₂"]) / 2)
    if any(abs(c - q * (o2[0][1] - o)) > 1e-6 for (_, o), (_, c) in zip(o2, co2)): pb.append(f"{nom} : CO₂ formé / O₂ consommé ≠ {q}")
    f = lambda v: str(int(v))
    a1 = qs["1"]["reponse"]["attendu"]; o = dict(o2); c = dict(co2)
    for txt in (f"De 0 à {tp} min", f"reste constant à {f(o[0])} µmol/L", f"diminue de {f(o[tp])} à {f(o[ts])} µmol/L", f"augmente de 0 à {f(c[ts])} µmol/L",
                f"De {ts} à {T[-1]} min", f"reste constant à {f(o[T[-1]])} µmol/L", f"reste constant à {f(c[T[-1]])} µmol/L"):
        CONTROLES += 1
        if txt not in a1: pb.append(f"{nom} Q1 : attendu sans « {txt} »")
    # équations
    e2, e4 = equations(qs["2"]["reponse"]["attendu"]), equations(qs["4"]["reponse"]["attendu"])
    CONTROLES += 2
    if len(e2) != 1 or len(e4) != 1: pb.append(f"{nom} : équations Q2/Q4 introuvables"); return
    for e in e2 + e4:
        CONTROLES += 1
        try:
            if not equilibree(e): pb.append(f"{nom} : non équilibrée : {e}")
        except ValueError as x: pb.append(f"{nom} : {x}")
    CONTROLES += 2
    if nb(e2[0], "CO₂") != int(a[0]) or nb(e2[0], "NADH,H⁺") != int(a[1]) or "CoA" not in e2[0]: pb.append(f"{nom} Q2 : produits ≠ document 2")
    for sp, n in tot.items():
        CONTROLES += 1
        if nb(e4[0], sp) != n: pb.append(f"{nom} Q4 : {sp} = {nb(e4[0], sp)} ≠ {n} (document 2)")
    if nb(e4[0], "NAD⁺", "gauche") != tot["NADH,H⁺"] or nb(e4[0], "FAD", "gauche") != tot["FADH₂"]: pb.append(f"{nom} Q4 : coenzymes oxydés ≠ réduits")
    # Q3
    mt = re.search(r"à partir (?:d'une molécule|de (\w+) molécules) de glucose", qs["3"]["texte"])
    n = 1 if mt.group(1) is None else NOMBRES[mt.group(1)]
    v = n * 2 * (tot["NADH,H⁺"] + tot["FADH₂"]); r = qs["3"]["reponse"]; CONTROLES += 2
    if r["valeur"] != v: pb.append(f"{nom} Q3 : {r['valeur']} ≠ {v}")
    if not r["attendu"].rstrip(" .").endswith(f"= {v}"): pb.append(f"{nom} Q3 : attendu ne finit pas par {v}")
    a5 = qs["5"]["reponse"]["attendu"]
    for txt in (f"({f(c[T[-1]])} µmol/L)", f"({f(o[T[-1]])} µmol/L)", "cycle de Krebs", "NADH,H⁺", "FADH₂", "chaîne respiratoire", "accepteur final", "ATP"):
        CONTROLES += 1
        if txt not in a5: pb.append(f"{nom} Q5 : attendu sans « {txt} »")
    for qq in en["questions"]:
        CONTROLES += 2
        if re.search(r"\d", qq.get("texte_dit", "")): pb.append(f"{nom} Q{qq['id']} : chiffre dans la voix")
        if re.search(r"\d", qq["correction"]["parole"]): pb.append(f"{nom} Q{qq['id']} : chiffre dans la parole")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
