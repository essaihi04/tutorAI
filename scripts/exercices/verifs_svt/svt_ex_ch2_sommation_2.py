"""Vérif. indépendante de svt_ex_ch2_sommation_2 (principal et similaire) : relit le JSON seulement ; les tendances sont
relues dans les POINTS dessinés (courbes, barres), puis comparées aux données et aux réponses."""
import re
CONTROLES = 0
MOTS = {3: "trois", 4: "quatre", 5: "cinq", 6: "six"}
f = lambda x: (f"{x:g}").replace(".", ",")


def _un(en, O, pb, nom):
    global CONTROLES
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}; fig = en["figures"]
    # ── document 1, relu dans la courbe dessinée ──
    pts = O.series(fig[0])[0][1]
    don = [tuple(float(v.replace(",", ".")) for v in c.split(" : ")) for c in d[0].split(" — ")[1].split(" ; ")]
    CONTROLES += 1
    if [tuple(p) for p in pts] != don: pb.append(f"{nom} : courbe 1 ≠ données")
    seuil = next(i for i, a in pts if a > 0); amax = max(a for _, a in pts); imax = next(i for i, a in pts if a == amax)
    CONTROLES += 3
    if any(a != 0 for i, a in pts if i < seuil): pb.append(f"{nom} : réponse avant le seuil")
    if not all(a < b for (i, a), (_, b) in zip(pts, pts[1:]) if seuil <= i < imax): pb.append(f"{nom} : pas d'augmentation régulière")
    if not all(a == amax for i, a in pts if i >= imax) or pts[-1][0] == imax: pb.append(f"{nom} : pas de palier après le maximum")
    a1 = qs["1"]["reponse"]["attendu"]
    for txt in (f"inférieure à {f(seuil)} V, l'amplitude est nulle", f"jusqu'à {f(amax)} mm à {f(imax)} V", f"Au-delà de {f(imax)} V, l'amplitude reste constante",
                f"Seuil d'excitation : {f(seuil)} V"):
        CONTROLES += 1
        if txt not in a1: pb.append(f"{nom} Q1 : « {txt} » absent")
    a2 = qs["2"]["reponse"]["attendu"]
    for txt in (f"Entre {f(seuil)} V et {f(imax)} V", "nombre de fibres excitées augmente", "recrutement", "toutes les fibres", "taille du muscle ne change pas"):
        CONTROLES += 1
        if txt not in a2: pb.append(f"{nom} Q2 : « {txt} » absent")
    # ── document 2 ──
    fat = O.series(fig[1])[0][1]; amps = [a for _, a in fat]
    CONTROLES += 3
    if [n for n, _ in fat] != list(range(1, 31)): pb.append(f"{nom} : rangs 1 à 30 attendus")
    if amps != [float(v.replace(",", ".")) for v in d[1].split(" : ")[1].split(" ; ")]: pb.append(f"{nom} : courbe 2 ≠ données")
    if not all(x >= y for x, y in zip(amps, amps[1:])) or amps[-1] >= amps[0]: pb.append(f"{nom} : l'amplitude ne diminue pas")
    plateau = next(i for i, a in enumerate(amps) if a < amps[0])
    tab = O.textes_figure(fig[2])
    rel = [float(x.replace(",", ".")) for x in re.findall(r"relâchement ([\d,]+) s", d[2])]
    CONTROLES += 3
    if f"{f(amps[0])} mm" not in tab or f"{f(amps[-1])} mm" not in tab or f"{f(rel[0])} s" not in tab or f"{f(rel[1])} s" not in tab:
        pb.append(f"{nom} : tableau du document 2 ≠ courbe ou données")
    if rel[1] <= rel[0]: pb.append(f"{nom} : le relâchement ne s'allonge pas")
    if amps[0] != amax: pb.append(f"{nom} : la série n'est pas faite à l'amplitude maximale annoncée")
    a3 = qs["3"]["reponse"]["attendu"]
    for txt in (f"reste de {f(amps[0])} mm pendant les {MOTS[plateau]} premières", f"jusqu'à {f(amps[-1])} mm à la 30e", f"de {f(rel[0])} s à {f(rel[1])} s", "fatigue musculaire"):
        CONTROLES += 1
        if txt not in a3: pb.append(f"{nom} Q3 : « {txt} » absent")
    # ── Q4 ──
    p = (amps[0] - amps[-1]) / amps[0] * 100; q4 = qs["4"]["reponse"]; CONTROLES += 2
    if abs(q4["valeur"] - p) > 1e-6: pb.append(f"{nom} Q4 : {q4['valeur']} ≠ {p}")
    if not q4["attendu"].endswith(f"= {f(round(p, 1))} %"): pb.append(f"{nom} Q4 : résultat écrit")
    # ── document 3, relu dans les barres ──
    b = O.barres(fig[3]); av = [h for c, x0, x1, h in b if c == "cyan"]; ap = [h for c, x0, x1, h in b if c == "orange"]
    CONTROLES += 2
    # barres jointives : dans chaque groupe, la barre « après » commence où finit la barre « avant »
    ca = [(x0, x1) for c, x0, x1, h in b if c == "cyan"]; co = [(x0, x1) for c, x0, x1, h in b if c == "orange"]
    if any(abs(x1 - y0) > 1e-9 for (_, x1), (y0, _) in zip(ca, co)): pb.append(f"{nom} : barres non jointives")
    if len(av) != 3 or len(ap) != 3: pb.append(f"{nom} : histogramme incomplet"); return
    sens = ["diminue" if y < x else "augmente" for x, y in zip(av, ap)]
    CONTROLES += 1
    if sens != ["diminue", "diminue", "augmente"]: pb.append(f"{nom} : tendances du document 3 : {sens}")
    ph = [float(x.replace(",", ".")) for x in re.findall(r"(\d+,\d+)", fig[3]["legende"])]
    a5 = qs["5"]["reponse"]["attendu"]
    for nomv, x, y, s in zip(("glycogène", "phosphocréatine", "acide lactique"), av, ap, sens):
        CONTROLES += 1
        if f"{nomv} {s} ({f(x)} → {f(y)} mmol/kg)" not in a5: pb.append(f"{nom} Q5 : {nomv} mal décrit")
    CONTROLES += 2
    if ph[1] >= ph[0] or f"pH baisse ({ph[0]:.1f} → {ph[1]:.1f})".replace(".", ",") not in a5: pb.append(f"{nom} Q5 : pH")
    if not all(k in a5 for k in ("fermentation lactique", "2 ATP par glucose", "moins d'ATP", "fatigue")): pb.append(f"{nom} Q5 : chaîne d'explication incomplète")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
