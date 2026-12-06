"""Vérif. indépendante de svt_ex_ch1_atp_1 (principal et similaire) : relit le JSON seulement."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _equations_svt import bilan
CONTROLES = 0
# ce que le cours associe à chaque fraction (lieu → étape qui y phosphoryle l'ADP)
ETAPE = {"hyaloplasme": "glycolyse", "matrice": "cycle de Krebs", "membrane interne": "ATP synthase"}


def _un(en, O, pb, nom):
    global CONTROLES
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    stock = float(re.search(r"contient ([\d,]+) g", d[0]).group(1).replace(",", "."))
    jour = float(re.search(r"([\d,]+) kg d'ATP", d[1]).group(1).replace(",", "."))
    n = jour * 1000 / stock
    t1 = O.textes_figure(en["figures"][0]); CONTROLES += 1
    if f"{stock:g} g" not in t1 or f"{jour:g} kg" not in t1: pb.append(f"{nom} : document 1 ≠ données")
    # Q1 : hydrolyse équilibrée, 30,5 kJ
    a1 = qs["1"]["reponse"]["attendu"]; CONTROLES += 3
    pb += [f"{nom} Q1 : {x}" for x in bilan(a1)]
    if not a1.startswith("ATP + H₂O →"): pb.append(f"{nom} Q1 : ce n'est pas une hydrolyse")
    if "30,5 kJ" not in a1: pb.append(f"{nom} Q1 : énergie")
    # Q2
    q2 = qs["2"]["reponse"]; CONTROLES += 2
    if abs(q2["valeur"] - n) > 1e-9: pb.append(f"{nom} Q2 : {q2['valeur']} ≠ {n}")
    if f"= {n:g}" not in q2["attendu"]: pb.append(f"{nom} Q2 : résultat écrit")
    # Q3 : phosphorylation équilibrée, énergie du glucose, n cité
    a3 = qs["3"]["reponse"]["attendu"]; eq = re.search(r"ADP \+ Pi \+ énergie → ATP", a3); CONTROLES += 3
    if not eq: pb.append(f"{nom} Q3 : phosphorylation absente")
    else: pb += [f"{nom} Q3 : {x}" for x in bilan(eq.group(0))]
    if "glucose" not in a3: pb.append(f"{nom} Q3 : origine de l'énergie")
    if f"{n:g} fois" not in a3: pb.append(f"{nom} Q3 : nombre de régénérations")
    # Q4 / Q5 : fractions
    fr_ = {}
    for l in d:
        m = re.match(r"ATP formé \(UA\) — (.*) : ([\d,]+)$", l)
        if m: fr_[m.group(1)] = float(m.group(2).replace(",", "."))
    t2 = " ".join(O.textes_figure(en["figures"][1]))
    for k, v in fr_.items():
        CONTROLES += 1
        if f"{v:g}" not in O.textes_figure(en["figures"][1]): pb.append(f"{nom} : document 2 sans la valeur {v:g}")
    pos = {k: v for k, v in fr_.items() if v > 0}
    lieux = {next(l for l in ETAPE if l in k): v for k, v in pos.items()}
    CONTROLES += 2
    if set(lieux) != set(ETAPE): pb.append(f"{nom} : fractions positives {list(pos)}")
    tot = sum(fr_.values())
    if tot % 38 or lieux.get("membrane interne", 0) != 17 * lieux.get("hyaloplasme", -1) or lieux["matrice"] != lieux["hyaloplasme"]:
        pb.append(f"{nom} : proportions incompatibles avec 2 + 2 + 34 = 38 ATP")
    a4 = qs["4"]["reponse"]["attendu"].lower()
    for l, e in ETAPE.items():
        CONTROLES += 1
        m = re.search(re.escape(l) + r"[^;]*?\(([\d,]+) ua\)[^;]*?: ([^;]+)", a4)
        if not m or float(m.group(1).replace(",", ".")) != lieux[l] or e.lower() not in m.group(2):
            pb.append(f"{nom} Q4 : {l} mal décrit")
    CONTROLES += 1
    if "membrane externe ne forme pas" not in a4: pb.append(f"{nom} Q4 : membrane externe")
    a5 = qs["5"]["reponse"]["attendu"]; CONTROLES += 2
    if lieux["hyaloplasme"] > 0 and "fausse" not in a5: pb.append(f"{nom} Q5 : jugement")
    if f"({lieux['hyaloplasme']:g} UA)" not in a5: pb.append(f"{nom} Q5 : valeur du hyaloplasme")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
