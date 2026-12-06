"""Vérification indépendante de phys_ex_ch4_isotopes_8 (énoncé + semblable).

Tout est recalculé à partir du TEXTE du JSON (énoncé, données, questions), sans importer le générateur :
composition (N = A − Z), A = Z + N, isotopes (même Z, A différents), écart de neutrons, lecture juger.ts de `attendu`,
barème, figures cohérentes avec les données, données nucléaires réelles (Z de chaque symbole, stable / radioactif).
Usage : python -X utf8 scripts/exercices/verifications/verifier_phys_ex_ch4_isotopes_8.py
"""
import json, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "scripts" / "exercices"))
from outils_ex import lire_nombre  # même lecture que juger.ts

EX = json.load(open(RACINE / "frontend/public/media/exercices/phys_ex_ch4_isotopes_8.json", encoding="utf-8"))
SUP = {c: str(i) for i, c in enumerate("⁰¹²³⁴⁵⁶⁷⁸⁹")}
SUB = {c: str(i) for i, c in enumerate("₀₁₂₃₄₅₆₇₈₉")}
SUB["₋"] = "-"
NUC = re.compile(r"([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([₋₀₁₂₃₄₅₆₇₈₉]+)([A-Z][a-z]?)")
# données réelles, retapées : Z de l'élément ; noyaux stables connus ; radioactifs connus
Z_REEL = {"Sr": 38, "Y": 39, "Cs": 55, "Ba": 56}
STABLES_REELS = {(88, 38), (86, 38), (87, 38), (84, 38), (133, 55), (137, 56), (138, 56), (89, 39)}
RADIO_REELS = {(90, 38): "β⁻", (137, 55): "β⁻", (90, 39): "β⁻"}

ECHECS = []


def check(nom, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + nom + (f"  [{detail}]" if detail and not ok else ""))
    if not ok:
        ECHECS.append(nom)


def noyaux(t):
    return [(int("".join(SUP[c] for c in a)), int("".join(SUB[c] for c in z)), x) for a, z, x in NUC.findall(t)]


def valeur_ok(q, attendue, unite, ou):
    r = q["reponse"]
    check(f"{ou} Q{q['id']} valeur = {attendue}", r["type"] == "valeur" and abs(r["valeur"] - attendue) <= 1e-9, f"{r.get('valeur')}")
    lu = lire_nombre(r["attendu"])
    check(f"{ou} Q{q['id']} lire_nombre(attendu) = {attendue}", lu is not None and abs(lu - attendue) <= r.get("tolerance", 0.03) * abs(attendue), f"lu {lu}")
    check(f"{ou} Q{q['id']} unité « {unite} »", r.get("unite") == unite, r.get("unite"))


def verifier(en, ou, total_attendu):
    qs = {q["id"]: q for q in en["questions"]}
    check(f"{ou} questions 1, 2, 3, 4", list(qs) == ["1", "2", "3", "4"])
    texte_donnees = " ".join(en["donnees"]) + " " + en["intro"]
    # données réelles
    for A, Z, X in noyaux(texte_donnees):
        check(f"{ou} Z réel de {X} ({Z})", Z_REEL.get(X) == Z)
    for d in en["donnees"]:
        for A, Z, X in noyaux(d):
            if "stable" in d and "radioactif" not in d:
                check(f"{ou} {A}{X} réellement stable", (A, Z) in STABLES_REELS)
            if "radioactif" in d:
                check(f"{ou} {A}{X} réellement radioactif", (A, Z) in RADIO_REELS)
    # Q1 : composition
    (A, Z, X), = noyaux(qs["1"]["texte"])
    valeur_ok(qs["1"], A - Z, "neutrons", ou)
    check(f"{ou} Q1 attendu cite Z = {Z} protons", f"Z = {Z} protons" in qs["1"]["reponse"]["attendu"])
    # Q2 : A = Z + N, symbole
    m = re.search(r"contient (\d+) protons et (\d+) neutrons", qs["2"]["texte"])
    zp, nn = int(m.group(1)), int(m.group(2))
    m2 = re.search(r"(\d+) protons et (\d+) neutrons", en["intro"])
    check(f"{ou} Q2 composition = celle de l'intro", m2 and (int(m2.group(1)), int(m2.group(2))) == (zp, nn))
    valeur_ok(qs["2"], zp + nn, "nucléons", ou)
    sym = noyaux(qs["2"]["reponse"]["attendu"])
    check(f"{ou} Q2 symbole écrit (A = {zp + nn}, Z = {zp})", len(sym) == 1 and sym[0][:2] == (zp + nn, zp), str(sym))
    check(f"{ou} Q2 élément de Z = {zp}", sym and Z_REEL.get(sym[0][2]) == zp)
    # Q3 : isotopes
    trois = noyaux(qs["3"]["texte"])
    paires = [(a, b) for i, a in enumerate(trois) for b in trois[i + 1:] if a[1] == b[1] and a[0] != b[0]]
    check(f"{ou} Q3 une seule paire d'isotopes", len(paires) == 1, str(paires))
    att = qs["3"]["reponse"]["attendu"]
    a, b = paires[0]
    premiere = att.split(":")[0]
    check(f"{ou} Q3 attendu nomme la paire", set(noyaux(premiere)) == {a, b}, premiere)
    intrus = [n for n in trois if n not in (a, b)][0]
    check(f"{ou} Q3 intrus de même A mais Z différent", any(intrus[0] == p[0] for p in (a, b)) and intrus[1] != a[1])
    check(f"{ou} Q3 attendu : intrus « n'est pas un isotope »", "n'est pas un isotope" in att and f"Z = {intrus[1]} ≠ {a[1]}" in att)
    check(f"{ou} Q3 même Z = {a[1]} cité", f"Z = {a[1]}" in att)
    # Q4 : écart de neutrons
    n1, n2 = noyaux(qs["4"]["texte"])
    valeur_ok(qs["4"], (n1[0] - n1[1]) - (n2[0] - n2[1]), "neutrons", ou)
    check(f"{ou} Q4 deux isotopes", n1[1] == n2[1])
    # Q2 → Q3 : le noyau de Q3 qui n'est pas dans Q1 / Q4 est celui de Q2
    check(f"{ou} Q3 contient le noyau trouvé en Q2", (zp + nn, zp) in [(n[0], n[1]) for n in trois])
    # barème
    tot = sum(q.get("points", 0) for q in en["questions"])
    check(f"{ou} barème total = {total_attendu}", abs(tot - total_attendu) < 1e-9, str(tot))
    check(f"{ou} points entre 0,25 et 2", all(0.25 <= q.get("points", 0) <= 2 for q in en["questions"]))
    # figure : présente, noyaux et composition = ceux des données
    figs = en.get("figures", [])
    check(f"{ou} figure présente", len(figs) == 1)
    tf = " ".join(e.get("t", "") for e in figs[0]["elements"] if e.get("f") == "texte")
    nd = {n for d in en["donnees"] for n in noyaux(d)}
    check(f"{ou} figure : les noyaux écrits sont ceux des données", set(noyaux(tf)) <= nd and len(noyaux(tf)) == 2, tf)
    check(f"{ou} figure : composition {zp} protons, {nn} neutrons", f"{zp} protons, {nn} neutrons" in tf)
    # corrections commencent par le numéro
    check(f"{ou} corrections numérotées", all(q["correction"]["lignes"][0]["texte"].startswith(q["id"]) for q in en["questions"]))


# explication : les valeurs dites sont celles que montrent les simulations (lues dans leur HTML)
import importlib.util
_sp = importlib.util.spec_from_file_location("tp", RACINE / "backend/kaggle_tts/texte_parle.py")
_tp = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_tp)
SIMD = RACINE / "frontend/public/media/simulations/physics/radioactivite-tableau"
html = (SIMD / "noyau.html").read_text(encoding="utf-8")
m = re.search(r"Co60: \{ X: 'Co', A: (\d+), Z: (\d+)", html)
ac, zc = int(m.group(1)), int(m.group(2))
sl = {s["id"]: s for s in EX["explication"]["activities"][0]["slides"]}
check("explication ex8_1 : exemple cobalt 60 de noyau.html", "noyau=Co60" in sl["ex8_1"]["visual"]["url"]
      and _tp.nombre_fr(zc) + " protons" in sl["ex8_1"]["speech_text"]["mixed"]
      and _tp.nombre_fr(ac - zc) + " neutrons" in sl["ex8_1"]["speech_text"]["mixed"])
check("explication ex8_2 : carbone 14 de la vue atome (6 protons, 8 neutrons)", "six protons" in sl["ex8_2"]["speech_text"]["mixed"]
      and "huit neutrons" in sl["ex8_2"]["speech_text"]["mixed"] and "les 6 protons" in html and "les 8 neutrons" in html)
for s in sl.values():
    u = s["visual"]["url"].split("?")[0]
    check(f"explication {s['id']} : simulation existante", (RACINE / "frontend/public" / u.lstrip("/")).exists())

verifier(EX["enonce"], "énoncé", 1.75)
verifier(EX["similaire"]["enonce"], "semblable", 1.75)
check("semblable : mêmes ids de questions", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
check("semblable : autres données", EX["enonce"]["donnees"] != EX["similaire"]["enonce"]["donnees"])
print(f"\n{len(ECHECS)} échec(s)")
sys.exit(1 if ECHECS else 0)
