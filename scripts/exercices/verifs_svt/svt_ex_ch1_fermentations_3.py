"""Vérif. indépendante de svt_ex_ch1_fermentations_3 (et de son similaire) : relit le JSON seulement."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _chimie import equations, equilibree, nb
CONTROLES = 0
PRODUITS = ("acide lactique", "éthanal", "éthanol", "CO₂", "NAD⁺ formé")


def _serie(d, debut):
    l = next(x for x in d if x.startswith(debut))
    return [float(v.replace(",", ".")) for _, v in re.findall(r"(\d+) h : (\d+(?:,\d+)?)", l)]


def _attendu_tube(enz, nadh):
    """ce qu'un extrait doit produire avec de l'acide pyruvique, d'après ses enzymes (raisonnement écrit ici)"""
    lact = "lactate déshydrogénase" in enz and nadh
    decarb = "pyruvate décarboxylase" in enz
    ethol = decarb and "alcool déshydrogénase" in enz and nadh
    return {"acide lactique": lact, "éthanal": decarb and not ethol, "éthanol": ethol, "CO₂": decarb, "NAD⁺ formé": lact or ethol}


def _un(en, O, pb, nom):
    global CONTROLES
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    X, Y = re.search(r"pH, culture (\w+)", d[0]).group(1), re.search(r"pH, culture (\w+)", d[1]).group(1)
    phx, phy = _serie(d, f"pH, culture {X}"), _serie(d, f"pH, culture {Y}")
    cox, coy = _serie(d, f"CO₂ dégagé (mmol/L), culture {X}"), _serie(d, f"CO₂ dégagé (mmol/L), culture {Y}")
    le = next(x for x in d if x.startswith("Enzymes"))
    enz = {X: re.search(rf"{X} : ([^;]+)", le).group(1), Y: re.search(rf"{Y} : (.+)$", le).group(1)}
    fph, fco, fez, ftb = en["figures"]
    for fig, att in ((fph, {"cyan": phx, "orange": phy}), (fco, {"cyan": cox, "orange": coy})):
        for coul, pts in O.series(fig):
            CONTROLES += 1
            if [y for _, y in pts] != att[coul]: pb.append(f"{nom} : courbe {coul} de « {fig['titre']} » ≠ données")
    # tendances
    CONTROLES += 4
    if not all(a > b for a, b in zip(phx, phx[1:])): pb.append(f"{nom} : le pH de {X} ne diminue pas régulièrement")
    if max(phy) - min(phy) > 0.3: pb.append(f"{nom} : le pH de {Y} n'est pas « presque constant »")
    if any(cox): pb.append(f"{nom} : {X} dégage du CO₂")
    if not all(a < b for a, b in zip(coy, coy[1:])): pb.append(f"{nom} : le CO₂ de {Y} n'augmente pas")
    f = lambda v: (str(int(v)) if v == int(v) else str(v)).replace(".", ",")
    a1 = qs["1"]["reponse"]["attendu"]
    for txt in (f"diminue de {f(phx[0])} à {f(phx[-1])}", f"(de {f(phy[0])} à {f(phy[-1])})", f"augmente de 0 à {f(coy[-1])} mmol/L",
                f"{X} possède la lactate déshydrogénase", "fermentation lactique", "fermentation alcoolique"):
        CONTROLES += 1
        if txt not in a1: pb.append(f"{nom} Q1 : attendu sans « {txt} »")
    CONTROLES += 1
    if a1.index("fermentation lactique") > a1.index(f"{Y} possède"): pb.append(f"{nom} Q1 : déduction inversée")
    # document 2 = données
    t2 = O.textes_figure(fez)
    for i, e in enumerate(("lactate déshydrogénase", "pyruvate décarboxylase", "alcool déshydrogénase")):
        k = t2.index(e); CONTROLES += 1
        if (t2[k + 1] == "+") != (e in enz[X]) or (t2[k + 2] == "+") != (e in enz[Y]): pb.append(f"{nom} : document 2 ≠ données pour {e}")
    # document 3 recalculé depuis les enzymes
    t3 = O.textes_figure(ftb)
    tubes = [_attendu_tube(enz[X], True), _attendu_tube(enz[Y], True), _attendu_tube(enz[Y], False)]
    lt = next(x for x in d if x.startswith("Tube 1"))
    CONTROLES += 1
    if f"tube 3 : extrait de {Y} + acide pyruvique, sans NADH,H⁺" not in lt or f"Tube 1 : extrait de {X}" not in lt: pb.append(f"{nom} : contenu des tubes")
    for p in PRODUITS:
        k = t3.index(p)
        for j in range(3):
            CONTROLES += 1
            if (t3[k + 1 + j] == "+") != tubes[j][p]: pb.append(f"{nom} : document 3, {p}, tube {j + 1} incohérent avec les enzymes")
    # équations
    a2, a3 = qs["2"]["reponse"]["attendu"], qs["3"]["reponse"]["attendu"]
    eqs = equations(a2) + equations(a3)
    CONTROLES += 1
    if len(eqs) != 4: pb.append(f"{nom} : {len(eqs)} équations (4 attendues)")
    for e in eqs:
        CONTROLES += 1
        try:
            if not equilibree(e): pb.append(f"{nom} : non équilibrée : {e}")
        except ValueError as x: pb.append(f"{nom} : {x}")
    CONTROLES += 3
    if not any(nb(e, "CH₃-CHOH-COOH") and nb(e, "NADH,H⁺", "gauche") for e in eqs): pb.append(f"{nom} Q2 : réduction de l'acide pyruvique absente")
    if not any(nb(e, "CO₂") and nb(e, "CH₃-CHO") for e in eqs): pb.append(f"{nom} Q2 : décarboxylation absente")
    if not any(nb(e, "CH₃-CH₂-OH") and nb(e, "CH₃-CHO", "gauche") for e in eqs): pb.append(f"{nom} Q2 : réduction de l'éthanal absente")
    gly = [e for e in eqs if "C₆H₁₂O₆" in e]; CONTROLES += 1
    if not gly or nb(gly[0], "NAD⁺", "gauche") != nb(gly[0], "NADH,H⁺") or nb(gly[0], "ATP") != 2: pb.append(f"{nom} Q3 : glycolyse fausse")
    # Q4 : la conséquence découle de l'enzyme retirée
    manque = re.search(r"dépourvu (?:de |d')(.+?)\.", qs["4"]["texte"]).group(1)
    reste = enz[Y].replace(manque, "")
    m = _attendu_tube(reste, True); a4 = qs["4"]["reponse"]["attendu"]
    CONTROLES += 4
    if "lactate déshydrogénase" in reste: pb.append(f"{nom} Q4 : le mutant aurait une autre voie")
    if not m["NAD⁺ formé"] and not ("NAD⁺ s'épuise" in a4 and "glycolyse s'arrête" in a4): pb.append(f"{nom} Q4 : conséquence sur NAD⁺ / glycolyse absente")
    if not m["éthanol"] and "pas d'éthanol" not in a4 and "ni d'éthanol" not in a4: pb.append(f"{nom} Q4 : absence d'éthanol non dite")
    if not m["CO₂"] and "pas de CO₂" not in a4 and "pas d'éthanal, donc pas de CO₂" not in a4: pb.append(f"{nom} Q4 : absence de CO₂ non dite")
    CONTROLES += 1
    if m["CO₂"] and re.search(r"pas de CO₂|ni CO₂", a4, re.I): pb.append(f"{nom} Q4 : le mutant dégage encore du CO₂ (décarboxylase présente)")
    # Q5
    ma = re.search(r"Une mole d'ATP : ([\d,]+) kJ ; une mole de glucose : (\d+) kJ", " ".join(d))
    eatp, eglu = float(ma.group(1).replace(",", ".")), float(ma.group(2))
    r = 2 * eatp / eglu * 100; q5 = qs["5"]["reponse"]; CONTROLES += 2
    if abs(q5["valeur"] - r) > 0.01: pb.append(f"{nom} Q5 : {q5['valeur']} ≠ {r:.3f}")
    if abs(O.nombre(q5["attendu"].split("≈")[-1]) - r) > 0.01: pb.append(f"{nom} Q5 : attendu ≠ calcul")
    for q in en["questions"]:
        CONTROLES += 2
        if re.search(r"\d", q.get("texte_dit", "")): pb.append(f"{nom} Q{q['id']} : chiffre dans la voix")
        if re.search(r"\d", q["correction"]["parole"]): pb.append(f"{nom} Q{q['id']} : chiffre dans la parole")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
