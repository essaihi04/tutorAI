"""Vérif. indépendante de svt_ex_ch4_traduction_2 (et de son similaire) : relit le JSON seulement."""
import re
CONTROLES = 0


def _ok(c, pb, msg):
    global CONTROLES
    CONTROLES += 1
    if not c:
        pb.append(msg)


def _un(en, O, pb, nom):
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    f1, f2, f3 = en["figures"]
    # ── document 1 : polysome ──
    tx = [e for e in f1["elements"] if e.get("f") == "texte"]
    x5 = next(e["at"][0] for e in tx if e["t"] == "5′"); x3 = next(e["at"][0] for e in tx if e["t"] == "3′")
    ribos = {e["t"]: e["at"][0] for e in tx if re.fullmatch(r"R\d", e["t"])}
    chaines = []
    for _, pts in O.series(f1):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        xm = sum(xs) / len(xs); r = min(ribos, key=lambda k: abs(ribos[k] - 0.95 - xm))
        chaines.append((r, max(ys) - min(ys)))
    _ok(len(chaines) == 4 and len({r for r, _ in chaines}) == 4, pb, f"{nom} : document 1 sans une chaîne par ribosome")
    lg = dict(chaines)
    long_r = max(lg, key=lg.get); court_r = min(lg, key=lg.get)
    proche3 = min(ribos, key=lambda k: abs(ribos[k] - x3)); proche5 = min(ribos, key=lambda k: abs(ribos[k] - x5))
    _ok(long_r == proche3 and court_r == proche5, pb, f"{nom} : les chaînes longues ne sont pas près de 3′ dans le dessin")
    # croissance régulière de 5′ vers 3′
    ordre = sorted(ribos, key=lambda k: abs(ribos[k] - x5))
    _ok(all(lg[a] < lg[b] for a, b in zip(ordre, ordre[1:])), pb, f"{nom} : longueurs non croissantes de 5′ vers 3′")
    vals = [float(v.replace(",", ".")) for v in re.search(r"arbitraires : ([\d,; ]+) ;", d[0]).group(1).split(" ; ")]
    _ok(all(abs(vals[int(r[1]) - 1] - lg[r]) < 0.15 for r in lg), pb, f"{nom} : longueurs des données ≠ dessin")
    a1 = qs["1"]["reponse"]["attendu"]
    _ok("polysome" in a1 and "de 5′ vers 3′" in a1 and f"{long_r}, le plus proche de 3′" in a1 and f"{court_r}, près de 5′" in a1,
        pb, f"{nom} Q1 : attendu incohérent avec le dessin")
    # ── document 2 : histogramme des tubes ──
    br = sorted(O.barres(f2), key=lambda b: b[1])
    h = [b[3] for b in br]
    _ok(all(abs(b1[2] - b2[1]) < 1e-9 for b1, b2 in zip(br, br[1:])), pb, f"{nom} : barres du document 2 non jointives")
    tubes = re.findall(r"T(\d) ([^:]+) : (\d+) UA", d[1])
    _ok([int(v) for _, _, v in tubes] == h, pb, f"{nom} : valeurs des tubes ≠ histogramme")
    _ok(h[0] == max(h) and all(v < 0.1 * h[0] for v in h[1:]), pb, f"{nom} : T1 n'est pas le seul tube actif")
    a2 = qs["2"]["reponse"]["attendu"]
    for k, (n, t, v) in enumerate(tubes):
        _ok(f"T{n} ({v} UA, {t.strip()})" in a2 or (k == 0 and f"T1 (complet) : {v} UA" in a2), pb, f"{nom} Q2 : tube T{n} mal cité")
    for t, mot in (("sans ARNt", "ARNt"), ("sans petites sous-unités", "petites sous-unités"), ("sans grandes sous-unités", "grandes sous-unités"),
                   ("sans ATP", "ATP"), ("sans codon AUG", "AUG")):
        present = any(t in x[1] for x in tubes)
        _ok(present == (f"nécessite donc" in a2 and mot in a2.split("nécessite donc")[1]), pb, f"{nom} Q2 : condition « {mot} » non déduite des tubes")
    # ── Q4 : liaisons peptidiques ──
    seq = re.search(r"5′ ([ACGU ]+) 3′", qs["4"]["texte"]).group(1).split()
    _ok(f"5′ {' '.join(seq)} 3′" in d[2], pb, f"{nom} Q4 : séquence du texte ≠ données")
    aa, st = O.traduire(seq[seq.index("AUG"):])
    r4 = qs["4"]["reponse"]
    _ok(st is not None and r4["valeur"] == len(aa) - 1 and f"{len(aa)} − 1 = {len(aa) - 1}" in r4["attendu"] and " – ".join(aa) in r4["attendu"],
        pb, f"{nom} Q4 : {len(aa)} acides aminés, valeur {r4['valeur']}")
    # ── document 3 : sous-unités ──
    b3 = sorted(O.barres(f3), key=lambda b: b[1])
    _ok(len(b3) == 4 and abs(b3[0][2] - b3[1][1]) < 1e-9 and abs(b3[2][2] - b3[3][1]) < 1e-9, pb, f"{nom} : document 3 mal dessiné")
    pn, gn, pm, gm = (b[3] for b in b3)
    dn = list(map(int, re.findall(r"(\d+) ", d[4])[:2])); dm = list(map(int, re.findall(r"(\d+) ", d[5])[:2]))
    _ok(dn == [pn, gn] and dm == [pm, gm], pb, f"{nom} : données du document 3 ≠ histogramme")
    prot = int(re.search(r"protéines synthétisées (\d+) %", d[5]).group(1))
    _ok(pn == gn and prot == round(100 * min(pm, gm) / pn), pb, f"{nom} : protéines {prot} % ≠ ribosomes complets possibles")
    _ok(f"{prot} %" in en["intro"], pb, f"{nom} : intro ≠ document 3")
    man = "petites" if pm < gm else "grandes"
    a5 = qs["5"]["reponse"]["attendu"]
    _ok(f"les {man} sous-unités ({min(pm, gm)} UA)" in a5 and f"{min(pm, gm)}/{max(pm, gm)} = {prot} %" in a5 and f"({pn} UA)" in a5,
        pb, f"{nom} Q5 : attendu incohérent avec le document 3")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
