"""Lecture « comme un élève » des figures d'un exercice RL (u_R / u_b) : outils communs des vérifications
verifier_phys_ex_ch7_rl_8.py et verifier_phys_ex_ch7_rl_9.py. Rien n'est importé des générateurs :
tout est relu dans le JSON (données, figures, réponses)."""
import json, math, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "scripts" / "exercices"))
from outils_ex import lire_nombre  # même lecture que juger.ts

ECHECS = []


def check(nom, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + nom + (f"  [{detail}]" if detail else ""))
    if not ok: ECHECS.append(nom)


def charger(id_):
    return json.load(open(RACINE / "frontend" / "public" / "media" / "exercices" / f"{id_}.json", encoding="utf-8"))


def donnee(enonce, motif):
    """Valeur numérique d'une donnée « X = 8 V » lue dans donnees puis intro."""
    for s in enonce.get("donnees", []) + [enonce["intro"]]:
        m = re.search(motif + r"\s*=\s*(-?\d+(?:,\d+)?)", s)
        if m: return float(m.group(1).replace(",", "."))
    return None


def courbes_de(fig):
    """Les courbes tracées point par point (f = ligne lisse) et les étiquettes « (x) »."""
    cs = [e["pts"] for e in fig["elements"] if e["f"] == "ligne" and e.get("lisse") and len(e["pts"]) > 20]
    et = [e for e in fig["elements"] if e["f"] == "texte" and re.fullmatch(r"\([a-z0-9]\)", e["t"])]
    return cs, et


def interp(c, x):
    for (x0, y0), (x1, y1) in zip(c, c[1:]):
        if x0 <= x <= x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0) if x1 > x0 else y0
    return c[-1][1]


def etiquette(c, ets):
    """L'étiquette la plus proche de la courbe à son abscisse."""
    return min(ets, key=lambda e: abs(interp(c, e["at"][0]) - e["at"][1]))["t"]


def lire_graduation(v, grads):
    """Lecture sur l'axe : la graduation la plus proche (l'élève lit une valeur sur une graduation)."""
    return min(grads, key=lambda g: abs(g - v))


def temps_ou(c, y):
    """Premier instant où la courbe croissante atteint y."""
    for (x0, y0), (x1, y1) in zip(c, c[1:]):
        if (y0 - y) * (y1 - y) <= 0 and y1 != y0: return x0 + (y - y0) * (x1 - x0) / (y1 - y0)
    return None


def croisement(c1, c2):
    for (p, q), (r_, s) in zip(zip(c1, c1[1:]), zip(c2, c2[1:])):
        d0, d1 = p[1] - r_[1], q[1] - s[1]
        if d0 * d1 <= 0 and d0 != d1:
            k = d0 / (d0 - d1)
            return p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])
    return None


def circuit_ok(fig):
    """Schéma de circuit avec générateur (cercle), bobine (arcs), résistor (rect), interrupteur et système d'acquisition."""
    if not fig or fig.get("type") != "schema": return False
    f = [e["f"] for e in fig["elements"]]
    textes = " ".join(e.get("t", "") for e in fig["elements"] if e["f"] == "texte")
    return f.count("cercle") >= 1 and f.count("arc") >= 4 and f.count("rect") >= 2 and "(L, r)" in textes \
        and "entrée Y" in textes and "masse M" in textes and "K" in textes


def comparer(nom, q, attendu, unite, tol=0.03):
    r = q["reponse"]
    ok = r["type"] == "valeur" and abs(r["valeur"] - attendu) <= tol * abs(attendu) and r.get("unite") == unite
    check(f"{nom} : valeur {r.get('valeur')} {r.get('unite')} = recalcul {attendu:.6g} {unite}", ok)
    lu = lire_nombre(r["attendu"])
    check(f"{nom} : lire_nombre(attendu) = {lu}", lu is not None and abs(lu - r["valeur"]) <= 1e-9 * max(1, abs(lu)) + 1e-12)


def points(nom, qs, attendu=None):
    s = sum(q.get("points", 0) for q in qs)
    ok = all(0.25 <= q.get("points", 0) <= 2 for q in qs) and (attendu is None or abs(s - attendu) < 1e-9)
    check(f"{nom} : barème par question dans [0,25 ; 2], total {s}", ok)
    return s


def fin():
    print(f"\n{len(ECHECS)} échec(s)")
    sys.exit(1 if ECHECS else 0)
