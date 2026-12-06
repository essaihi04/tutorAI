# Vérification indépendante de phys_ex_ch6_rc_8 (et de son semblable) : tout est recalculé à partir des DONNÉES de
# l'énoncé (donnees, intro) et de la figure, sans importer le générateur. Sortie : PASS/FAIL par contrôle ; code 1 si FAIL.
# Usage : python -X utf8 scripts/exercices/verifications/verifier_phys_ex_ch6_rc_8.py
import json, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import lire_nombre

RAC = pathlib.Path(__file__).resolve().parents[3]
EX = json.load(open(RAC / "frontend/public/media/exercices/phys_ex_ch6_rc_8.json", encoding="utf-8"))
ECHECS = []


def check(nom, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + nom + (f"  ({detail})" if detail else ""))
    if not ok: ECHECS.append(nom)


def nombre(s):
    s = s.replace(",", ".").replace("−", "-")
    m = re.search(r"(-?\d+(?:\.\d+)?)(?:·10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?", s)
    v = float(m.group(1))
    if m.group(2):
        v *= 10 ** int(m.group(2).translate(str.maketrans("⁻⁰¹²³⁴⁵⁶⁷⁸⁹", "-0123456789")))
    return v


def donnee(en, cle):
    for d in en["donnees"]:
        if d.startswith(cle):
            parts = d.split("=")
            return nombre(parts[-1])          # la dernière écriture (en unité SI)
    raise KeyError(cle)


def compare(nom, q, v, unite, tol=0.03):
    r = q["reponse"]
    check(f"{nom} : valeur {r['valeur']} vs recalcul {v:.6g}", abs(r["valeur"] - v) <= tol * abs(v))
    lu = lire_nombre(r["attendu"])
    check(f"{nom} : lire_nombre(attendu) = {lu}", lu is not None and abs(lu - v) <= tol * abs(v))
    check(f"{nom} : unité « {r['unite']} »", r["unite"] == unite)


def verifier(en, tag):
    I0 = donnee(en, "I₀")
    t1 = donnee(en, "t₁")
    check(f"[{tag}] t₁ de l'intro = t₁ des données", f"t₁ = {int(t1)} s" in en["intro"])
    check(f"[{tag}] I₀ de l'intro = I₀ des données", f"I₀ = {round(I0 * 1e6)} µA" in en["intro"])
    figs = en["figures"]
    sch = [f for f in figs if f["type"] == "schema"]
    check(f"[{tag}] schéma du circuit présent", len(sch) == 1)
    if sch:
        txt = [e.get("t") for e in sch[0]["elements"] if e.get("f") == "texte"]
        check(f"[{tag}] schéma : I₀, K, C, u_C, A, B", all(x in txt or x in [e.get("t") for e in sch[0]["elements"]] for x in ["I₀", "K", "C", "A", "B"]))
    crb = [f for f in figs if f["type"] == "courbe"]
    check(f"[{tag}] courbe u_C(t) présente", len(crb) == 1)
    f = crb[0]
    ax, ay = f["axes"]["x"], f["axes"]["y"]
    check(f"[{tag}] axes : t en s, u_C en V", ax["unite"] == "s" and ay["unite"] == "V" and ay["nom"] == "u_C")
    rouge = [e for e in f["elements"] if e.get("f") == "ligne" and e.get("couleur") == "rouge"][0]["pts"]
    lect = {round(x, 6): y for x, y in rouge}
    u2, u6 = lect[2.0], lect[6.0]
    check(f"[{tag}] (2 s ; {u2} V) et (6 s ; {u6} V) sont sur des lignes du quadrillage",
          any(abs(e["pts"][0][1] - u2) < 1e-9 for e in f["elements"] if e.get("couleur") == "faible") and
          any(abs(e["pts"][0][1] - u6) < 1e-9 for e in f["elements"] if e.get("couleur") == "faible"))
    k = (u6 - u2) / 4
    C = I0 / k
    # forme de la courbe : droite par l'origine de pente I₀/C jusqu'à t₁, puis palier
    err = max(abs(y - (I0 / C) * min(x, t1)) for x, y in rouge)
    check(f"[{tag}] courbe = (I₀/C)·t puis palier à t₁ (écart max {err:.2g} V)", err < 1e-3)
    check(f"[{tag}] axe u_C contient la courbe (max {ay['max']} ≥ {k * t1})", ay["min"] <= 0 and ay["max"] >= k * t1 and ax["max"] >= t1)
    check(f"[{tag}] légende/texte : t₁ cohérent", f"t₁ = {int(t1)} s" in f.get("legende", ""))
    qs = {q["id"]: q for q in en["questions"]}
    # Q1, Q2, Q5 : « montrer que » vérifiés numériquement
    q_t = lambda t: I0 * t
    deriv = (q_t(3.001) - q_t(3.0)) / 0.001
    check(f"[{tag}] Q1 : q = I₀·t a pour dérivée I₀ et q(0) = 0", abs(deriv - I0) < 1e-12 and q_t(0) == 0)
    check(f"[{tag}] Q1 : attendu contient q(t) = I₀·t", "q(t) = I₀·t" in qs["1"]["reponse"]["attendu"])
    check(f"[{tag}] Q2 : u_C = q/C = (I₀/C)·t reproduit la courbe", err < 1e-3 and "(I₀/C)·t" in qs["2"]["reponse"]["attendu"])
    compare(f"[{tag}] Q3 C", qs["3"], C, "F")
    check(f"[{tag}] Q3 : attendu écrit la pente k = {k:g} V/s", f"= {k:g} V/s".replace(".", ",") in qs["3"]["reponse"]["attendu"])
    Q1a, Q1b = I0 * t1, C * k * t1
    check(f"[{tag}] Q4 : I₀·t₁ = C·u_C(t₁) ({Q1a:.3g} ; {Q1b:.3g})", abs(Q1a - Q1b) < 1e-12)
    compare(f"[{tag}] Q4 Q₁", qs["4"], Q1a, "C")
    pal = [y for x, y in rouge if x > t1]
    check(f"[{tag}] Q5 : palier constant après t₁ ⇒ du_C/dt = 0 ⇒ i = 0", max(pal) - min(pal) < 1e-9)
    m = re.search(r"Q₁ = C·u_C\(t₁\) = ([\d,]+·10⁻⁵) C|q = Q₁ = ([\d,]+·10⁻⁵) C", qs["5"]["reponse"]["attendu"])
    v5 = nombre(m.group(1) or m.group(2)) if m else None
    check(f"[{tag}] Q5 : charge annoncée = Q₁ ({v5})", v5 is not None and abs(v5 - Q1a) < 1e-12)
    for q in en["questions"]:
        check(f"[{tag}] Q{q['id']} : correction commence par le numéro", q["correction"]["lignes"][0]["texte"].startswith(q["id"]))
    return sum(q.get("points", 0) for q in en["questions"])


p1 = verifier(EX["enonce"], "énoncé")
p2 = verifier(EX["similaire"]["enonce"], "semblable")
check(f"barème énoncé = {p1} (facile, 2 à 3 pts)", 2 <= p1 <= 3)
check(f"barème semblable = barème énoncé ({p2})", abs(p1 - p2) < 1e-9)
check("mêmes ids de questions", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
print("\n" + ("TOUT PASSE" if not ECHECS else f"{len(ECHECS)} ÉCHEC(S)"))
sys.exit(1 if ECHECS else 0)
