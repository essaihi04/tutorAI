"""Vérification indépendante de phys_ex_ch1_ressort_8 (énoncé ET semblable) : on relit les DONNÉES du JSON (donnees,
figure 1) sans importer le générateur, on refait chaque calcul et on compare aux réponses attendues.
Usage : python -X utf8 scripts/exercices/verifications/verifier_phys_ex_ch1_ressort_8.py [chemin.json]"""
import json, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "scripts" / "exercices"))
from outils_ex import lire_nombre  # même lecture que juger.ts

CHEMIN = sys.argv[1] if len(sys.argv) > 1 else str(RACINE / "frontend/public/media/exercices/phys_ex_ch1_ressort_8.json")
EX = json.load(open(CHEMIN, encoding="utf-8"))
ECHECS = []


def check(nom, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + nom + (f"  [{detail}]" if detail else ""))
    if not ok: ECHECS.append(nom)


def num(s):
    return float(s.replace(",", ".").replace("−", "-"))


def donnee(donnees, motif):
    for d in donnees:
        m = re.search(motif, d)
        if m: return num(m.group(1))
    raise KeyError(motif)


def lire_figure(fig):
    """Règle : textes numériques sous la règle → correspondance abscisse du dessin ↔ x (m). Points S, Q, F. Spires."""
    reg = [(e["at"][0], num(e["t"])) for e in fig["elements"] if e["f"] == "texte" and re.fullmatch(r"[\d,]+", e["t"])]
    reg.sort()
    (X0, x0), (X1, x1) = reg[0], reg[-1]
    k = (x1 - x0) / (X1 - X0)
    conv = lambda X: x0 + (X - X0) * k
    # la règle est linéaire : chaque étiquette tombe à sa place
    lin = all(abs(conv(X) - x) < 1e-6 for X, x in reg)
    pts = {e["t"]: conv(e["at"][0]) for e in fig["elements"] if e["f"] == "point"}
    spires = sorted(conv(e["pts"][0][0]) for e in fig["elements"]
                    if e["f"] == "ligne" and e.get("couleur") == "cyan" and e["pts"][0][0] == e["pts"][1][0])
    return lin, pts, spires, reg


def verifier(enonce, nom):
    print(f"--- {nom}")
    d = enonce["donnees"]
    t1 = donnee(d, r"t₁ = ([\d,]+) s")
    SM = donnee(d, r"SM = ([\d,]+) m")
    longueur = donnee(d, r"Longueur du ressort : ([\d,]+) m")
    fig = enonce["figures"][0]
    check(f"{nom} : la date de la figure est celle des données", f"t₁ = {str(t1).replace('.', ',')} s" in fig["titre"].replace(",0 s", " s"), fig["titre"])
    lin, pts, spires, reg = lire_figure(fig)
    check(f"{nom} : règle linéaire, de 0 à la longueur du ressort", lin and abs(reg[0][1]) < 1e-9 and abs(reg[-1][1] - longueur) < 1e-9, str(reg))
    check(f"{nom} : S à l'origine de la règle", abs(pts["S"]) < 1e-6, f"S = {pts['S']:.3f}")
    xF, xQ = round(pts["F"], 3), round(pts["Q"], 3)
    grads = [x for _, x in reg]
    check(f"{nom} : F et Q tombent sur des graduations lisibles", min(abs(xF - g) for g in grads) < 1e-6 and min(abs(xQ - g) for g in grads) < 1e-6, f"xQ = {xQ}, xF = {xF}")
    # spires : régulières hors de [Q, F], serrées à l'avant (côté F), écartées à l'arrière (côté Q)
    ecarts = [(spires[i] + spires[i + 1]) / 2 for i in range(len(spires) - 1)], [spires[i + 1] - spires[i] for i in range(len(spires) - 1)]
    repos = [e for m, e in zip(*ecarts) if m < xQ - 0.02 or m > xF + 0.02]
    pas = sum(repos) / len(repos)
    check(f"{nom} : spires au repos régulières hors de la zone [Q, F]", max(abs(e - pas) for e in repos) < 1e-3, f"pas = {pas:.4f} m")
    avant = [e for m, e in zip(*ecarts) if xQ + 0.5 * (xF - xQ) < m < xF]
    arriere = [e for m, e in zip(*ecarts) if xQ < m < xQ + 0.5 * (xF - xQ)]
    check(f"{nom} : compression à l'avant (près de F), dilatation à l'arrière (près de Q)",
          min(avant) < 0.8 * pas and max(arriere) > 1.2 * pas, f"min avant {min(avant):.4f}, max arrière {max(arriere):.4f}")
    check(f"{nom} : spires jamais croisées", all(e > 0 for e in ecarts[1]))
    check(f"{nom} : M est sur le ressort", 0 < SM <= longueur)
    # calculs refaits
    v = xF / t1
    L = xF - xQ
    th = L / v
    tau = SM / v
    t2 = tau + th
    attendus = {"4": (v, "m/s"), "5": (th, "s"), "6": (t2, "s")}
    qs = {q["id"]: q for q in enonce["questions"]}
    for qid, (val, unite) in attendus.items():
        r = qs[qid]["reponse"]
        check(f"{nom} Q{qid} : valeur recalculée = réponse", abs(r["valeur"] - val) <= 1e-9 + 1e-6 * abs(val), f"{val} vs {r['valeur']}")
        check(f"{nom} Q{qid} : unité {unite}", r.get("unite") == unite, str(r.get("unite")))
        check(f"{nom} Q{qid} : lire_nombre(attendu) = valeur", abs(lire_nombre(r["attendu"]) - r["valeur"]) < 1e-9, r["attendu"])
        check(f"{nom} Q{qid} : tolérance raisonnable", 0 < r.get("tolerance", 0.03) <= 0.05)
    # les étapes intermédiaires écrites dans l'attendu
    a4, a5, a6 = qs["4"]["reponse"]["attendu"], qs["5"]["reponse"]["attendu"], qs["6"]["reponse"]["attendu"]
    f = lambda x: (f"{x:.3f}".rstrip("0").rstrip(".")).replace(".", ",")
    check(f"{nom} Q4 : SF lu = {f(xF)} m dans l'attendu", f"SF = {f(xF)} m" in a4)
    check(f"{nom} Q5 : L = {f(L)} m dans l'attendu", f"= {f(L)} m" in a5)
    check(f"{nom} Q6 : τ = {f(tau)} s dans l'attendu", f"= {f(tau)} s" in a6)
    for qid in ("1", "2", "3"):
        check(f"{nom} Q{qid} : réponse rédigée (phrase)", qs[qid]["reponse"]["type"] == "phrase")
    a1, a2, a3 = (qs[i]["reponse"]["attendu"] for i in ("1", "2", "3"))
    check(f"{nom} Q1 : longitudinale = perturbation parallèle à la propagation", "parallèle" in a1 and "milieu matériel" in a1)
    check(f"{nom} Q2 : exp. 1 longitudinale, exp. 2 transversale",
          a2.index("longitudinale") < a2.index("Expérience 2") < a2.index("transversale"))
    check(f"{nom} Q3 : son longitudinal (compressions/dilatations), ressort 1 D, son 3 D",
          "longitudinale" in a3 and "compressions" in a3 and "une dimension" in a3 and "trois dimensions" in a3)
    pts_ = [q.get("points") for q in enonce["questions"]]
    check(f"{nom} : points par question entre 0,25 et 2", all(p and 0.25 <= p <= 2 for p in pts_), str(pts_))
    return sum(pts_)


tot = verifier(EX["enonce"], "énoncé")
tot_b = verifier(EX["similaire"]["enonce"], "semblable")
check("barème total moyen entre 3 et 5 points", 3 <= tot <= 5, str(tot))
check("même barème pour le semblable", abs(tot - tot_b) < 1e-9, f"{tot} / {tot_b}")
check("mêmes questions dans le semblable", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
check("figure présente dans le semblable", bool(EX["similaire"]["enonce"].get("figures")))
check("le semblable a d'autres données", EX["similaire"]["enonce"]["donnees"] != EX["enonce"]["donnees"])
PUB = RACINE / "frontend" / "public"
for s in EX["explication"]["activities"][0]["slides"]:
    url = s["visual"]["url"]
    html = (PUB / url.lstrip("/").split("?")[0]).read_text(encoding="utf-8")
    dep = re.search(r"depart=(\w+)", url)
    noms = [p["parametres"]["moment"] for p in s["concentration"]["pointage"] if p.get("commande") == "play_until"] + ([dep.group(1)] if dep else [])
    rep_ = [p["repere"] for p in s["concentration"]["pointage"] if "repere" in p]
    manquants = [m for m in noms if not re.search(r"\b" + m + r"\s*:", html)] + \
                [r for r in rep_ if f"'{r}'" not in html and not re.search(r"\b" + r + r"\s*:", html)]
    check(f"explication {s['id']} : moments et repères existent dans {url.split('/')[-1]}", not manquants, str(manquants))
    ncentre = len(s["concentration"]["centre"])
    cibles = [int(p["cible"].split(":")[1]) for p in s["concentration"]["pointage"] if p.get("cible", "").startswith("centre:")]
    check(f"explication {s['id']} : cibles centre:i valides", all(c < ncentre for c in cibles))
print(f"\n{'ÉCHEC' if ECHECS else 'TOUT PASSE'} : {len(ECHECS)} échec(s)")
sys.exit(1 if ECHECS else 0)
