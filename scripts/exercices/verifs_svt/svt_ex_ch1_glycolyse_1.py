"""Vérif. indépendante de svt_ex_ch1_glycolyse_1 (principal et similaire) : relit le JSON seulement."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _equations_svt import bilan
CONTROLES = 0
# vérité des propositions de restitution, jugée par mots clés (indépendante du générateur)
VERITE = [("dans la matrice", False), ("besoin de dioxygène", False), ("NAD⁺ est réduit en NADH,H⁺", True), ("6 ATP", False),
          ("dans le hyaloplasme", True), ("deux molécules d'acide pyruvique à 3 carbones", True), ("dégage du CO₂", False),
          ("NADH,H⁺ est oxydé en NAD⁺", False)]


def _liste(d, debut):
    l = next(x for x in d if x.startswith(debut))
    return [float(v.replace(",", ".")) for v in l.split(" : ", 1)[1].split(" ; ")]


def _un(en, O, pb, nom):
    global CONTROLES
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    t = [float(x) for x in re.findall(r"\d+", d[0])]
    glu = _liste(d, "Fraction hyaloplasme (sans"); pyr = _liste(d, "Fraction hyaloplasme, acide"); atp = _liste(d, "Fraction hyaloplasme, ATP")
    nadh = _liste(d, "Fraction hyaloplasme, NADH")
    mito = next(x for x in d if x.startswith("Fraction mitochondries"))
    g0m = float(re.search(r"glucose ([\d,]+)", mito).group(1).replace(",", "."))
    # tendances annoncées
    CONTROLES += 4
    if not all(a > b for a, b in zip(glu, glu[1:])): pb.append(f"{nom} : le glucose ne diminue pas")
    if not (pyr[0] == 0 and all(a < b for a, b in zip(pyr, pyr[1:]))): pb.append(f"{nom} : l'acide pyruvique n'augmente pas depuis 0")
    if g0m != glu[0]: pb.append(f"{nom} : glucose initial différent dans les deux fractions")
    if len({len(t), len(glu), len(pyr), len(atp), len(nadh)}) != 1: pb.append(f"{nom} : lignes de longueurs différentes")
    # stœchiométrie à chaque instant : 2 pyruvates, 2 NADH,H⁺, 2 ATP nets par glucose consommé
    for i in range(len(t)):
        c = glu[0] - glu[i]; CONTROLES += 3
        for nomv, v in (("pyruvate", pyr), ("NADH", nadh), ("ATP", atp)):
            if abs(v[i] - 2 * c) > 1e-9: pb.append(f"{nom} : {nomv} à t={t[i]} ≠ 2 × glucose consommé")
    # la figure reprend les données
    tf = O.textes_figure(en["figures"][0]); f = lambda x: (f"{x:g}").replace(".", ",")
    for v in glu + pyr + atp + nadh:
        CONTROLES += 1
        if f(v) not in tf: pb.append(f"{nom} : valeur {f(v)} absente du document 1")
    # Q1
    a1 = qs["1"]["reponse"]["attendu"]; CONTROLES += 3
    if "se déroule dans le hyaloplasme" not in a1: pb.append(f"{nom} Q1 : conclusion")
    if f"de {f(glu[0])} à {f(glu[-1])} mmol/L" not in a1: pb.append(f"{nom} Q1 : valeurs du glucose")
    if f"reste à {f(g0m)}" not in a1: pb.append(f"{nom} Q1 : fraction mitochondries")
    # Q2
    cons = glu[0] - glu[-1]; r = pyr[-1] / cons; q2 = qs["2"]["reponse"]; CONTROLES += 3
    if abs(q2["valeur"] - r) > 1e-9: pb.append(f"{nom} Q2 : valeur {q2['valeur']} ≠ {r}")
    if f"= {f(cons)} mmol/L" not in q2["attendu"] or f"{f(pyr[-1])}/{f(cons)}" not in q2["attendu"]: pb.append(f"{nom} Q2 : calcul écrit")
    if f"{t[-1]:g} min" not in qs["2"]["texte"]: pb.append(f"{nom} Q2 : instant final du texte")
    # Q3
    a3 = qs["3"]["reponse"]["attendu"]; CONTROLES += 3
    if atp[-1] / cons != 2 or nadh[-1] / cons != 2: pb.append(f"{nom} Q3 : données ≠ 2 par glucose")
    if "gain net 4 − 2 = 2 ATP" not in a3 or "2 NAD⁺ réduits en 2 NADH,H⁺" not in a3: pb.append(f"{nom} Q3 : bilan")
    if f"{f(atp[-1])} mmol/L d'ATP" not in a3: pb.append(f"{nom} Q3 : valeur ATP")
    if "au début de la glycolyse, la cellule dépense 2 ATP" not in d[-1]: pb.append(f"{nom} : donnée des 2 ATP dépensés absente")
    # Q4 : équation équilibrée et bien celle de la glycolyse
    a4 = qs["4"]["reponse"]["attendu"]; CONTROLES += 2
    pb += [f"{nom} Q4 : {x}" for x in bilan(a4)]
    if not ("C₆H₁₂O₆" in a4.split("→")[0] and "2 CH₃-CO-COOH" in a4.split("→")[1] and "2 ATP" in a4 and "2 NADH,H⁺" in a4.split("→")[1]):
        pb.append(f"{nom} Q4 : produits ou réactifs")
    # Q5
    props = re.findall(r"([abcd])\) (.*?)(?= [abcd]\) |$)", qs["5"]["texte"]); a5 = qs["5"]["reponse"]["attendu"]
    for l, p in props:
        CONTROLES += 1
        v = [val for k, val in VERITE if k in p]
        if len(v) != 1: pb.append(f"{nom} Q5 : proposition {l} non jugée"); continue
        if f"{l}) {'Vrai' if v[0] else 'Faux'}" not in a5: pb.append(f"{nom} Q5 : {l} mal jugée")
    CONTROLES += 1
    if len(props) != 4: pb.append(f"{nom} Q5 : {len(props)} propositions")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
