# Vérification indépendante de phys_ex_ch8_rlc_8 (et de son semblable) : tout est recalculé à partir des DONNÉES de
# l'énoncé (E, C, R, L) et de la figure, sans importer le générateur. La résistance r de la bobine n'est pas donnée :
# on la retrouve en ajustant la solution exacte de L·q'' + (R + r)·q' + q/C = 0 sur la courbe tracée, puis on contrôle
# que la courbe EST cette solution, que (T) lui est tangente en M et passe par des nœuds du quadrillage, etc.
# Usage : python -X utf8 scripts/exercices/verifications/verifier_phys_ex_ch8_rlc_8.py   (PASS/FAIL ; code 1 si FAIL)
import json, math, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import lire_nombre

RAC = pathlib.Path(__file__).resolve().parents[3]
EX = json.load(open(RAC / "frontend/public/media/exercices/phys_ex_ch8_rlc_8.json", encoding="utf-8"))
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
        if d.startswith(cle + " ="):
            return nombre(d.split("=")[-1])
    raise KeyError(cle)


def compare(nom, q, v, unite, tol=0.03):
    r = q["reponse"]
    check(f"{nom} : valeur {r['valeur']} vs recalcul {v:.6g}", abs(r["valeur"] - v) <= tol * abs(v))
    lu = lire_nombre(r["attendu"])
    check(f"{nom} : lire_nombre(attendu) = {lu}", lu is not None and abs(lu - v) <= tol * abs(v))
    check(f"{nom} : unité « {r['unite']} »", r["unite"] == unite)


def solution(E, L, C, Rt):
    lam = Rt / (2 * L); w = math.sqrt(1 / (L * C) - lam ** 2)
    return lambda t: E * math.exp(-lam * t) * (math.cos(w * t) + lam / w * math.sin(w * t)), w


def verifier(en, tag):
    E, C, R, L = donnee(en, "E"), donnee(en, "C"), donnee(en, "R"), donnee(en, "L")
    check(f"[{tag}] données de l'intro = données (E, C, R, L)",
          all(s in en["intro"] for s in [f"E = {E:g} V", f"C = {C * 1e6:g} µF", f"R = {R:g} Ω", f"L = {L:g} H".replace(".", ",")]))
    figs = en["figures"]
    sch = [f for f in figs if f["type"] == "schema"]
    check(f"[{tag}] schéma du circuit présent", len(sch) == 1)
    if sch:
        els = sch[0]["elements"]
        txt = [e.get("t") for e in els] + [e.get("texte") for e in els]
        check(f"[{tag}] schéma : E, C, R, (L, r), inverseur 1/2, flèches u_C u_R u_b, A, B",
              all(x in txt for x in ["E", "C", "R", "(L, r)", "1", "2", "u_C", "u_R", "u_b", "A", "B", "K"]))
    f = [f for f in figs if f["type"] == "courbe"][0]
    ax, ay = f["axes"]["x"], f["axes"]["y"]
    check(f"[{tag}] axes : t en ms, u_C en V", ax["unite"] == "ms" and ay["unite"] == "V" and ay["nom"] == "u_C")
    rouge = [e for e in f["elements"] if e.get("f") == "ligne" and e.get("couleur") == "rouge"][0]["pts"]
    vert = [e for e in f["elements"] if e.get("f") == "ligne" and e.get("couleur") == "vert"][0]["pts"]
    M = [e for e in f["elements"] if e.get("f") == "point" and e.get("t") == "M"][0]["at"]
    check(f"[{tag}] u_C(0) lue = E", abs(rouge[0][1] - E) < 1e-9 and rouge[0][0] == 0)
    check(f"[{tag}] courbe dans le cadre des axes", all(ay["min"] <= y <= ay["max"] for _, y in rouge) and rouge[-1][0] <= ax["max"])
    # ajustement de R + r (la seule inconnue) sur la courbe tracée
    def ecart(Rt):
        u, _ = solution(E, L, C, Rt)
        return max(abs(u(x / 1000) - y) for x, y in rouge)
    lo, hi = R, R + 60
    for _ in range(80):
        a, b = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        if ecart(a) < ecart(b): hi = b
        else: lo = a
    Rt = (lo + hi) / 2
    e = ecart(Rt)
    check(f"[{tag}] la courbe est la solution exacte avec E, L, C donnés et R + r = {Rt:.3f} Ω (écart max {e:.1e} V)", e < 2e-4)
    check(f"[{tag}] r = {Rt - R:.2f} Ω > 0 et régime pseudo-périodique", Rt > R and Rt < 2 * math.sqrt(L / C))
    u, w = solution(E, L, C, Rt)
    du = lambda t: (u(t + 1e-8) - u(t - 1e-8)) / 2e-8          # V/s, t en s
    # tangente (T)
    (x1, y1), (x2, y2) = vert
    s = (y2 - y1) / (x2 - x1)                                   # V/ms
    c = y1 - s * x1
    noeuds = [(k * 0.5, c + s * k * 0.5) for k in range(0, 17) if abs((c + s * k * 0.5) - round(c + s * k * 0.5)) < 1e-6
              and ax["min"] <= k * 0.5 and ay["min"] <= c + s * k * 0.5 <= ay["max"] and x1 <= k * 0.5 <= x2]
    check(f"[{tag}] (T) passe par au moins deux nœuds du quadrillage 0,5 ms × 1 V : {noeuds}", len(noeuds) >= 2)
    tm = M[0] / 1000
    check(f"[{tag}] M est sur la courbe", abs(u(tm) - M[1]) < 1e-3)
    check(f"[{tag}] M est sur (T)", abs(c + s * M[0] - M[1]) < 1e-3)
    check(f"[{tag}] (T) est tangente en M : du_C/dt(t₁) = {du(tm):.1f} V/s ; pente (T) = {s * 1000:.1f} V/s",
          abs(du(tm) - s * 1000) < 1e-3 * abs(s * 1000))
    qs = {q["id"]: q for q in en["questions"]}
    # Q1
    compare(f"[{tag}] Q1 q₀", qs["1"], C * E, "C")
    # Q2-1 : i(0⁺) = 0 : tangente horizontale à t = 0
    check(f"[{tag}] Q2-1 : tangente horizontale à t = 0 (i = C·du_C/dt = {C * du(1e-9):.2e} A)", abs(C * du(1e-9)) < 1e-6)
    # Q2-2 : u_C + u_R + u_b = 0 avec u_R(0⁺) = R·0
    compare(f"[{tag}] Q2-2 u_b(0⁺)", qs["2-2"], -(E + R * 0), "V")
    # Q3 : signe de i sur [t₂ ; t₃] lu dans l'énoncé
    m = re.search(r"t₂ = ([\d,]+) ms et t₃ = ([\d,]+) ms", qs["3"]["texte"])
    t2, t3 = nombre(m.group(1)), nombre(m.group(2))
    seg = [(x, y) for x, y in rouge if t2 <= x <= t3]
    croissant = all(b[1] > a[1] for a, b in zip(seg, seg[1:]))
    check(f"[{tag}] Q3 : u_C croissante sur [{t2} ; {t3}] ms (sur les points tracés) ⇒ i > 0", croissant)
    check(f"[{tag}] Q3 : piège présent : u_C(t₂) = {u(t2 / 1000):.2f} V < 0", u(t2 / 1000) < 0)
    check(f"[{tag}] Q3 : attendu conclut i > 0", "i > 0" in qs["3"]["reponse"]["attendu"])
    # Q4 : i(t₁) = C × pente de (T) lue sur deux nœuds
    (a, ua), (b, ub) = noeuds[0], noeuds[-1]
    pente_lue = (ub - ua) / (b - a) * 1000
    compare(f"[{tag}] Q4 i(t₁)", qs["4"], C * pente_lue, "A")
    check(f"[{tag}] Q4 : i(t₁) = C·du_C/dt exact ({C * du(tm):.4e} A)", abs(C * du(tm) - C * pente_lue) < 1e-3 * abs(C * pente_lue))
    # Q5 : T (du sommet t = 0 au troisième sommet) et T₀ avec π² = 10
    T_vrai = 2 * math.pi / w * 1000
    som = [x for (x0, y0), (x, y), (x2_, y2_) in zip(rouge, rouge[1:], rouge[2:]) if y > y0 and y >= y2_ and y > 0]
    check(f"[{tag}] Q5 : sommets lus sur la courbe {som} ; 2T = {2 * T_vrai:.3f} ms ≈ 8 ms", len(som) >= 2 and abs(som[1] - 8) < 0.1)
    compare(f"[{tag}] Q5 T", qs["5"], 8 / 2, "ms")
    T0 = math.sqrt(40 * L * C) * 1000
    check(f"[{tag}] Q5 : T₀ = √(40·L·C) = {T0:.4f} ms = 4 ms, voisine de T ({T_vrai:.3f} ms)", abs(T0 - 4) < 1e-9 and abs(T_vrai - T0) / T0 < 0.01)
    check(f"[{tag}] axe t contient 2T", ax["max"] >= 2 * T_vrai)
    for q in en["questions"]:
        check(f"[{tag}] Q{q['id']} : correction commence par le numéro", q["correction"]["lignes"][0]["texte"].startswith(q["id"]))
    return sum(q.get("points", 0) for q in en["questions"])


p1 = verifier(EX["enonce"], "énoncé")
p2 = verifier(EX["similaire"]["enonce"], "semblable")
check(f"barème énoncé = {p1} (moyen : 3 à 5 pts)", 3 <= p1 <= 5)
check(f"barème semblable = barème énoncé ({p2})", abs(p1 - p2) < 1e-9)
check("mêmes ids de questions", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
print("\n" + ("TOUT PASSE" if not ECHECS else f"{len(ECHECS)} ÉCHEC(S)"))
sys.exit(1 if ECHECS else 0)
