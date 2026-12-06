"""Vérification indépendante de phys_ex_ch4_soddy_9 (énoncé + semblable).

À partir du TEXTE du JSON seulement (intro, données, questions), sans importer le générateur : lois de Soddy recalculées
(A et Z de chaque noyau fils et de chaque particule), identification par l'extrait du tableau des données, critique de
l'équation de l'élève (Z non conservé), chaque équation écrite dans `attendu` vérifiée (A et Z conservés), type annoncé,
données réelles (modes de désintégration), figure = chaîne de l'intro, barème.
Usage : python -X utf8 scripts/exercices/verifications/verifier_phys_ex_ch4_soddy_9.py
"""
import json, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
EX = json.load(open(RACINE / "frontend/public/media/exercices/phys_ex_ch4_soddy_9.json", encoding="utf-8"))
SUP = {c: str(i) for i, c in enumerate("⁰¹²³⁴⁵⁶⁷⁸⁹")}
SUB = {c: str(i) for i, c in enumerate("₀₁₂₃₄₅₆₇₈₉")}
SUB["₋"] = "-"
NUC = re.compile(r"([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([₋₀₁₂₃₄₅₆₇₈₉]+)([A-Z][a-z]?|e)")
EQ = re.compile(r"((?:[⁰¹²³⁴⁵⁶⁷⁸⁹]+[₋₀₁₂₃₄₅₆₇₈₉]+(?:[A-Z][a-z]?|e)))\s*→\s*((?:[⁰¹²³⁴⁵⁶⁷⁸⁹]+[₋₀₁₂₃₄₅₆₇₈₉]+(?:[A-Z][a-z]?|e)))\s*\+\s*((?:[⁰¹²³⁴⁵⁶⁷⁸⁹]+[₋₀₁₂₃₄₅₆₇₈₉]+(?:[A-Z][a-z]?|e)))")
PARTICULE = {(4, 2): ("He", "α"), (0, -1): ("e", "β⁻"), (0, 1): ("e", "β⁺")}
# données réelles, retapées : (A, Z) → (symbole, mode principal)
REEL = {(222, 86): ("Rn", "α"), (218, 84): ("Po", "α"), (214, 82): ("Pb", "β⁻"), (214, 83): ("Bi", "β⁻"), (214, 84): ("Po", "α"),
        (220, 86): ("Rn", "α"), (216, 84): ("Po", "α"), (212, 82): ("Pb", "β⁻"), (212, 83): ("Bi", "β⁻"), (212, 84): ("Po", "α")}
Z_REEL = {"Pb": 82, "Bi": 83, "Po": 84, "At": 85, "Rn": 86}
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


def equations(t):
    return [tuple(nuc(g) for g in m) for m in EQ.findall(t)]


def conserve(eq):
    (A, Z, _), (A1, Z1, _), (A2, Z2, _) = eq
    return A == A1 + A2, Z == Z1 + Z2


def verifier(en, ou):
    qs = {q["id"]: q for q in en["questions"]}
    check(f"{ou} questions 1, 2, 3-1, 3-2, 4", list(qs) == ["1", "2", "3-1", "3-2", "4"])
    # extrait du tableau (données) : Z → symbole
    ext = {int("".join(SUB[c] for c in z)): x for z, x in re.findall(r"([₀₁₂₃₄₅₆₇₈₉]+)([A-Z][a-z]?)", en["donnees"][0])}
    check(f"{ou} extrait du tableau réel", all(Z_REEL.get(x) == z for z, x in ext.items()), str(ext))
    # chaîne de l'intro : père (premier noyau), puis les trois noyaux suivants
    chaine = noyaux(en["intro"])
    pere = chaine[0]
    check(f"{ou} père dans le tableau réel", (pere[0], pere[1]) in REEL and REEL[(pere[0], pere[1])][0] == pere[2])
    # Q1, Q2 : définition et lois (mots-clés de la rédaction attendue)
    a1 = qs["1"]["reponse"]["attendu"]
    check(f"{ou} Q1 définition complète", all(k in a1 for k in ("spontanée", "noyau instable", "plus stable", "émission d'une particule")))
    a2 = qs["2"]["reponse"]["attendu"]
    check(f"{ou} Q2 lois de Soddy", "nombre de nucléons" in a2 and "nombre de charge" in a2 and "A = A₁ + A₂" in a2 and "Z = Z₁ + Z₂" in a2
          and "masse" not in a2 and "protons" not in a2)
    # Q3-1 : émission α du père → fils
    A, Z = pere[0] - 4, pere[1] - 2
    X = ext.get(Z)
    att = qs["3-1"]["reponse"]["attendu"]
    check(f"{ou} Q3-1 A = {A} et Z = {Z} écrits", f"A = {A}" in att and f"Z = {Z}" in att)
    eqs = equations(att)
    check(f"{ou} Q3-1 équation finale {pere[0]}{pere[2]} → {A}{X} + ⁴₂He", eqs and eqs[-1] == (pere, (A, Z, X), (4, 2, "He")), str(eqs))
    check(f"{ou} Q3-1 équation conservée", eqs and all(conserve(eqs[-1])))
    check(f"{ou} Q3-1 fils réel ({A}{X})", REEL.get((A, Z), ("?",))[0] == X and REEL[(pere[0], pere[1])][1] == "α")
    # le fils de 3-1 se désintègre α en le noyau suivant de l'intro (cohérence de la chaîne)
    suivant = chaine[1]
    check(f"{ou} chaîne : {A}{X} –α→ {suivant[0]}{suivant[2]}", (A - 4, Z - 2) == (suivant[0], suivant[1]) and REEL[(A, Z)][1] == "α")
    # Q3-2 : particule entre deux noyaux donnés
    p, f = noyaux(qs["3-2"]["texte"])[:2]
    Ap, Zp = p[0] - f[0], p[1] - f[1]
    sym, typ = PARTICULE[(Ap, Zp)]
    att = qs["3-2"]["reponse"]["attendu"]
    check(f"{ou} Q3-2 A = {Ap}, Z = {Zp}", f"A = {Ap}" in att and f"Z = {Zp}".replace("-", "−") in att)
    check(f"{ou} Q3-2 type {typ}", typ in att and "électron" in att)
    eqs = equations(att)
    check(f"{ou} Q3-2 équation finale conservée", eqs and all(conserve(eqs[-1])) and eqs[-1][2][:2] == (Ap, Zp), str(eqs))
    check(f"{ou} Q3-2 mode réel de {p[0]}{p[2]} = {typ}", REEL[(p[0], p[1])][1] == typ)
    # Q4 : l'équation de l'élève est fausse (Z), la correction est juste
    eleve, = equations(qs["4"]["texte"])
    okA, okZ = conserve(eleve)
    check(f"{ou} Q4 équation de l'élève : A conservé, Z non conservé", okA and not okZ)
    zdroite = eleve[1][1] + eleve[2][1]
    att = qs["4"]["reponse"]["attendu"]
    check(f"{ou} Q4 attendu : {eleve[1][1]} + {eleve[2][1]} = {zdroite} ≠ {eleve[0][1]}", f"{zdroite} ≠ {eleve[0][1]}" in att)
    Zc = eleve[0][1] - eleve[1][1]
    check(f"{ou} Q4 Z de la particule = {Zc}", f"Z = {Zc}".replace("-", "−") in att)
    eqs = equations(att)
    check(f"{ou} Q4 équation corrigée conservée, particule ⁰₋₁e", eqs and all(conserve(eqs[-1])) and eqs[-1][2] == (0, -1, "e"), str(eqs))
    check(f"{ou} Q4 type β⁻ et mode réel", "β⁻" in att and REEL[(eleve[0][0], eleve[0][1])][1] == "β⁻")
    check(f"{ou} Q4 noyaux de l'élève = fin de la chaîne de l'intro", (eleve[0], eleve[1]) == (chaine[-2], chaine[-1]))
    check(f"{ou} Q3-2 noyaux = milieu de la chaîne de l'intro", (p, f) == (chaine[1], chaine[2]))
    # figure : la chaîne dessinée = la chaîne de l'intro, X inconnu
    fig = en["figures"][0]
    tf = [e["t"] for e in fig["elements"] if e.get("f") == "texte"]
    check(f"{ou} figure : noyaux = père, X ?, puis la suite de l'intro", [noyaux(t)[0] if noyaux(t) else t for t in tf] == [pere, "X ?", chaine[1], chaine[2], chaine[3]], str(tf))
    fl = [e.get("texte") for e in fig["elements"] if e.get("f") == "fleche"]
    check(f"{ou} figure : flèches (1) α, (2) α, (3) x ?, (4)", fl == ["(1) α", "(2) α", "(3) x ?", "(4)"], str(fl))
    # barème
    tot = sum(q.get("points", 0) for q in en["questions"])
    check(f"{ou} barème total = 3,25", abs(tot - 3.25) < 1e-9, str(tot))
    check(f"{ou} corrections numérotées", all(q["correction"]["lignes"][0]["texte"].startswith(q["id"]) for q in en["questions"]))
    # aucune équation fausse dans les corrections (hors citation de l'élève)
    for q in en["questions"]:
        for l in q["correction"]["lignes"]:
            for e in equations(l["texte"]):
                if all(n[2] != "X" for n in e):
                    check(f"{ou} Q{q['id']} correction : {l['texte'][:40]}… conservée", all(conserve(e)))


verifier(EX["enonce"], "énoncé")
verifier(EX["similaire"]["enonce"], "semblable")
check("semblable : mêmes ids", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
check("semblable : autres noyaux", EX["enonce"]["intro"] != EX["similaire"]["enonce"]["intro"])
# explication : les valeurs dites sont celles des simulations
html = (RACINE / "frontend/public/media/simulations/physics/radioactivite-tableau/desintegration.html").read_text(encoding="utf-8")
sl = {s["id"]: s for s in EX["explication"]["activities"][0]["slides"]}
check("ex9_3_1 : polonium 210 → plomb 206 dans la simulation", "eq: ['[210,84]Po → [206,82]Pb + [4,2]He']" in html
      and "deux cent dix égale deux cent six plus quatre" in sl["ex9_3_1"]["speech_text"]["mixed"])
check("ex9_3_2 : carbone 14 → azote 14 dans la simulation", "eq: ['[14,6]C → [14,7]N + [0,-1]e']" in html
      and "six égale sept plus moins un" in sl["ex9_3_2"]["speech_text"]["mixed"])
check("ex9_4 : phosphore 32, Z = 16 soufre dans la simulation", "'Z = 16 : X est le soufre ³²₁₆S'" in html
      and "quinze égale Z moins un" in sl["ex9_4"]["speech_text"]["mixed"])
print(f"\n{len(ECHECS)} échec(s)")
sys.exit(1 if ECHECS else 0)
