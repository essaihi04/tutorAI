"""Vérification indépendante de phys_ex_ch4_segre_10 (énoncé + semblable).

À partir du JSON seulement (figure, données, questions), sans importer le générateur :
 - la figure : axes Z (abscisse) et N (ordonnée), bornes qui contiennent tous les points et carrés, graduations dans
   les bornes ; les carrés stables = une table RÉELLE des noyaux stables légers (retapée ici) ; la bande contient tous
   les carrés ; la droite N = Z ; chaque noyau nommé est placé à (Z, A − Z) ;
 - Q1 : lecture du point X/Y → Z, N, A = Z + N (valeur, lire_nombre, unité), élément par la liste des Z ;
 - Q2 : la paire d'isotopes parmi les noyaux nommés (même Z), « perpendiculaire à l'axe des Z » ;
 - Q3 : au-dessus / au-dessous des carrés de même Z → β⁻ / β⁺, comparé à l'attendu ET aux modes réels ;
 - Q4 : équation β⁺ (Soddy), coordonnées du fils (Z − 1, N + 1), fils sur un carré stable ;
 - Q5 : chaque affirmation évaluée par règle (figure + données réelles) : une seule juste, celle de l'attendu ;
 - barème, corrections numérotées, figure présente dans l'énoncé et le semblable.
Usage : python -X utf8 scripts/exercices/verifications/verifier_phys_ex_ch4_segre_10.py
"""
import json, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "scripts" / "exercices"))
from outils_ex import lire_nombre  # même lecture que juger.ts

EX = json.load(open(RACINE / "frontend/public/media/exercices/phys_ex_ch4_segre_10.json", encoding="utf-8"))
SUP = {c: str(i) for i, c in enumerate("⁰¹²³⁴⁵⁶⁷⁸⁹")}
SUB = {c: str(i) for i, c in enumerate("₀₁₂₃₄₅₆₇₈₉")}
SUB["₋"] = "-"
NUC = re.compile(r"([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([₋₀₁₂₃₄₅₆₇₈₉]+)([A-Z][a-z]?|e)")
EQ = re.compile(r"([⁰¹²³⁴⁵⁶⁷⁸⁹]+[₋₀₁₂₃₄₅₆₇₈₉]+(?:[A-Z][a-z]?|e))\s*→\s*([⁰¹²³⁴⁵⁶⁷⁸⁹]+[₋₀₁₂₃₄₅₆₇₈₉]+(?:[A-Z][a-z]?|e))\s*\+\s*([⁰¹²³⁴⁵⁶⁷⁸⁹]+[₋₀₁₂₃₄₅₆₇₈₉]+(?:[A-Z][a-z]?|e))")
# données réelles retapées : noyaux stables (Z, N) pour Z = 1 … 12 ; modes des radioactifs de l'exercice ; Z des éléments
STABLES_REELS = {(1, 0), (1, 1), (2, 1), (2, 2), (3, 3), (3, 4), (4, 5), (5, 5), (5, 6), (6, 6), (6, 7), (7, 7), (7, 8),
                 (8, 8), (8, 9), (8, 10), (9, 10), (10, 10), (10, 11), (10, 12), (11, 12), (12, 12), (12, 13), (12, 14)}
MODES_REELS = {(14, 6): "β⁻", (15, 8): "β⁺", (24, 11): "β⁻", (16, 7): "β⁻", (17, 9): "β⁺", (28, 12): "β⁻",
               (226, 88): "α", (238, 92): "α"}
Z_REEL = {"C": 6, "N": 7, "O": 8, "F": 9, "Ne": 10, "Na": 11, "Mg": 12, "Ra": 88, "U": 92}
ECHECS = []


def check(nom, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + nom + (f"  [{detail}]" if detail and not ok else ""))
    if not ok:
        ECHECS.append(nom)


def nuc(t):
    a, z, x = NUC.fullmatch(t).groups()
    return int("".join(SUP[c] for c in a)), int("".join(SUB[c] for c in z)), x


def noyaux(t):
    return [nuc("".join(g)) for g in NUC.findall(t)]


def dans_polygone(x, y, poly):
    c = False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[i - 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def verifier(en, ou, lettre_attendue):
    qs = {q["id"]: q for q in en["questions"]}
    check(f"{ou} questions 1 … 5", list(qs) == ["1", "2", "3", "4", "5"])
    figs = en.get("figures", [])
    check(f"{ou} une figure", len(figs) == 1 and figs[0]["type"] == "courbe")
    f = figs[0]
    ax, ay = f["axes"]["x"], f["axes"]["y"]
    check(f"{ou} axes : Z en abscisse, N en ordonnée", ax["nom"] == "Z" and ay["nom"] == "N")
    check(f"{ou} graduations dans les bornes", all(ax["min"] <= g <= ax["max"] for g in ax["graduations"])
          and all(ay["min"] <= g <= ay["max"] for g in ay["graduations"]))
    els = f["elements"]
    carres = {(round((e["de"][0] + e["a"][0]) / 2), round(e["a"][1] - 0.3)) for e in els if e["f"] == "rect"}
    check(f"{ou} carrés stables = noyaux stables réels (Z ≤ {ax['max']})",
          carres == {s for s in STABLES_REELS if s[0] <= ax["max"] and s[1] <= ay["max"]}, str(sorted(carres ^ STABLES_REELS)))
    check(f"{ou} carrés dans les bornes", all(ax["min"] <= z <= ax["max"] and ay["min"] <= n <= ay["max"] for z, n in carres))
    bande = [e for e in els if e["f"] == "ligne" and e.get("ferme")]
    check(f"{ou} bande de la vallée tracée", len(bande) == 1)
    poly = bande[0]["pts"]
    check(f"{ou} la bande contient tous les carrés", all(dans_polygone(z, n + 1e-3 if n == 0 else n, poly) for z, n in carres))
    check(f"{ou} bande dans les bornes", all(ax["min"] <= x <= ax["max"] and ay["min"] <= y <= ay["max"] for x, y in poly))
    nz = [e for e in els if e["f"] == "courbe"]
    check(f"{ou} droite N = Z (pointillé)", len(nz) == 1 and nz[0]["expr"] == "x" and nz[0].get("trait") == "pointille")
    points = {e["t"]: tuple(e["at"]) for e in els if e["f"] == "point"}
    check(f"{ou} points dans les bornes", all(ax["min"] <= z <= ax["max"] and ay["min"] <= n <= ay["max"] for z, n in points.values()))
    # chaque noyau nommé est à sa place
    for t, (z, n) in points.items():
        if noyaux(t):
            A, Z, X = noyaux(t)[0]
            check(f"{ou} point {t} en (Z, N) = ({Z}, {A - Z})", (z, n) == (Z, A - Z) and Z_REEL[X] == Z)
    textes = [e for e in els if e["f"] == "texte" and noyaux(e["t"])]
    for e in textes:
        A, Z, X = noyaux(e["t"])[0]
        check(f"{ou} étiquette {e['t']} : noyau stable (carré)", (Z, A - Z) in carres)
    # liste des Z (données)
    ztab = {int(z): x for z, x in re.findall(r"(\d+) ([A-Z][a-z]?)", en["donnees"][0])}
    check(f"{ou} liste des Z réelle", all(Z_REEL[x] == z for z, x in ztab.items()))
    inconnu = [t for t in points if not noyaux(t)][0]
    Zi, Ni = points[inconnu]
    Ai, Xi = Zi + Ni, ztab[Zi]
    # Q1
    r = qs["1"]["reponse"]
    check(f"{ou} Q1 valeur A = {Ai}", r["valeur"] == Ai and r["unite"] == "nucléons")
    check(f"{ou} Q1 lire_nombre(attendu) = {Ai}", lire_nombre(r["attendu"]) == Ai, str(lire_nombre(r["attendu"])))
    check(f"{ou} Q1 lecture Z = {Zi}, N = {Ni}, symbole", f"Z = {Zi}" in r["attendu"] and f"N = {Ni}" in r["attendu"]
          and (Ai, Zi, Xi) in noyaux(r["attendu"]))
    # Q2 : isotopes parmi les noyaux nommés (points + étiquettes)
    nommes = [noyaux(t)[0] for t in points if noyaux(t)] + [noyaux(e["t"])[0] for e in textes]
    paires = [(a, b) for i, a in enumerate(nommes) for b in nommes[i + 1:] if a[1] == b[1]]
    check(f"{ou} Q2 une seule paire d'isotopes", len(paires) == 1, str(paires))
    att2 = qs["2"]["reponse"]["attendu"]
    check(f"{ou} Q2 attendu : la paire, même Z, perpendiculaire à l'axe des Z",
          set(noyaux(att2.split(":")[0])) == set(paires[0]) and "perpendiculaire à l'axe des Z" in att2 and f"Z = {paires[0][0][1]}" in att2)
    # Q3 : position par rapport aux carrés de même Z
    att3 = qs["3"]["reponse"]["attendu"]
    morceaux = [m.strip() for m in att3.split(". ") if m.strip()]
    etudies = noyaux(qs["3"]["texte"])
    noms = [t for t in points]
    check(f"{ou} Q3 trois noyaux étudiés", len(morceaux) == 3)
    for k, t in enumerate(noms):
        z, n = points[t]
        ns = [nn for zz, nn in carres if zz == z]
        prevu = "β⁻" if n > max(ns) else "β⁺" if n < min(ns) else "stable"
        A = z + n
        reel = MODES_REELS.get((A, z))
        seg = [m for m in morceaux if m.startswith(t) or (not noyaux(t) and m.startswith(t + " "))]
        check(f"{ou} Q3 {t} : lu {prevu}, réel {reel}", prevu == reel)
        check(f"{ou} Q3 {t} : attendu dit {prevu} et N = {n}", seg and prevu in seg[0] and f"N = {n}" in seg[0]
              and ("au-dessus" in seg[0]) == (prevu == "β⁻"), seg[0] if seg else "absent")
    check(f"{ou} Q3 texte cite les deux noyaux nommés", {(a, z) for a, z, _ in etudies} == {(z + n, z) for t, (z, n) in points.items() if noyaux(t)})
    # Q4 : β⁺ de l'inconnu
    att4 = qs["4"]["reponse"]["attendu"]
    eqs = [tuple(nuc(g) for g in m) for m in EQ.findall(att4)]
    fin = eqs[-1]
    check(f"{ou} Q4 équation finale conservée", fin[0][:2] == (Ai, Zi) and fin[0][0] == fin[1][0] + fin[2][0] and fin[0][1] == fin[1][1] + fin[2][1], str(fin))
    check(f"{ou} Q4 particule = positon (β⁺)", fin[2] == (0, 1, "e") and "β⁺" in att4)
    zf, nf = Zi - 1, Ni + 1
    check(f"{ou} Q4 fils ({zf}, {nf}) écrit et nommé", f"({zf}, {nf})" in att4 and fin[1] == (Ai, zf, ztab[zf]))
    check(f"{ou} Q4 fils sur un carré stable", (zf, nf) in carres and "stable" in att4.split(f"({zf}, {nf})")[1])
    # Q5 : chaque affirmation évaluée
    lignes = [l for l in qs["5"]["texte"].split("\n")[1:] if l.strip()]
    stables_hors_NZ = any(z != n for z, n in carres)
    verdicts = {}
    for l in lignes:
        lettre, txt = l[0], l[3:]
        v = None
        if "isotopes" in txt:
            v = "perpendiculaire à l'axe des Z" in txt                       # isotopes : même Z → verticale
            if "parallèle à l'axe des Z" in txt or "perpendiculaire à l'axe des N" in txt:
                v = False
        elif "Tous les noyaux stables" in txt:
            v = not stables_hors_NZ
        elif "au-dessus" in txt:
            v = "trop de neutrons" in txt and "β⁻" in txt
        elif "au-dessous" in txt:
            v = "trop de protons" in txt and "β⁺" in txt
        elif "lourds stables" in txt:
            v = "égal" not in txt                                              # lourds stables : N > Z
        elif "α" in txt:
            (A, Z, X), = noyaux(txt)
            v = Z > 82 and MODES_REELS.get((A, Z)) == "α" and Z_REEL[X] == Z
        verdicts[lettre] = v
    justes = [k for k, v in verdicts.items() if v]
    check(f"{ou} Q5 toutes les affirmations évaluées", None not in verdicts.values() and len(verdicts) == 4, str(verdicts))
    check(f"{ou} Q5 une seule juste : {lettre_attendue}", justes == [lettre_attendue], str(verdicts))
    check(f"{ou} Q5 attendu commence par {lettre_attendue}", qs["5"]["reponse"]["attendu"].startswith(lettre_attendue + "."))
    # barème, corrections
    tot = sum(q.get("points", 0) for q in en["questions"])
    check(f"{ou} barème total = 3", abs(tot - 3.0) < 1e-9, str(tot))
    check(f"{ou} corrections numérotées", all(q["correction"]["lignes"][0]["texte"].startswith(q["id"]) for q in en["questions"]))


verifier(EX["enonce"], "énoncé", "C")
verifier(EX["similaire"]["enonce"], "semblable", "A")
check("semblable : mêmes ids", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
check("semblable : figure tracée avec ses propres points",
      EX["enonce"]["figures"][0]["elements"] != EX["similaire"]["enonce"]["figures"][0]["elements"])
# explication : le curseur des simulations est bien placé sur les noyaux de l'énoncé
sl = {s["id"]: s for s in EX["explication"]["activities"][0]["slides"]}
check("ex10_1 : curseur sur X (8, 7)", "noyau_Z=8&noyau_N=7" in sl["ex10_1"]["visual"]["url"])
check("ex10_3 : curseur sur ¹⁴₆C (6, 8)", "noyau_Z=6&noyau_N=8" in sl["ex10_3"]["visual"]["url"])
check("ex10_4 : curseur sur X (8, 7)", "noyau_Z=8&noyau_N=7" in sl["ex10_4"]["visual"]["url"])
html = (RACINE / "frontend/public/media/simulations/physics/radioactivite-tableau/segre.html").read_text(encoding="utf-8")
for m in ("axes", "droite_N_egal_Z", "ligne_isotopes", "zone_beta_moins", "zone_beta_plus", "zone_alpha", "fleches", "legers", "lourds"):
    check(f"moment « {m} » existe dans segre.html", f"['{m}'," in html)
print(f"\n{len(ECHECS)} échec(s)")
sys.exit(1 if ECHECS else 0)
