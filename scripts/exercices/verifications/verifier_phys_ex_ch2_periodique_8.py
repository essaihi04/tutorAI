"""Vérification indépendante de phys_ex_ch2_periodique_8 (énoncé ET semblable) : on relit les courbes de la figure 1 et
les données du JSON (sans importer le générateur), on reconnaît les enregistrements périodiques / sinusoïdal, on refait
T, N et λ et on compare aux réponses attendues.
Usage : python -X utf8 scripts/exercices/verifications/verifier_phys_ex_ch2_periodique_8.py [chemin.json]"""
import json, math, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "scripts" / "exercices"))
from outils_ex import lire_nombre  # même lecture que juger.ts

CHEMIN = sys.argv[1] if len(sys.argv) > 1 else str(RACINE / "frontend/public/media/exercices/phys_ex_ch2_periodique_8.json")
EX = json.load(open(CHEMIN, encoding="utf-8"))
ECHECS = []


def check(nom, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + nom + (f"  [{detail}]" if detail else ""))
    if not ok: ECHECS.append(nom)


def analyser(fig):
    """Classe une courbe : 'sinus' (période T), 'periodique' (bosses à intervalles égaux, période T), 'non'."""
    p = fig["elements"][0]["pts"]
    ts, ys = [a for a, _ in p], [b for _, b in p]
    amp = max(abs(y) for y in ys)
    # départs de bosses / passages par zéro en montant
    montees = [ts[i] for i in range(1, len(p)) if ys[i - 1] <= 1e-9 < ys[i]]
    if min(ys) < -0.5 * amp:  # descend sous l'axe : candidate sinusoïde
        T = (montees[-1] - montees[0]) / (len(montees) - 1)
        err = max(abs(y - amp * math.sin(2 * math.pi * t / T)) for t, y in p)
        return ("sinus" if err < 1e-3 else "autre"), T, montees
    ecarts = [round(b - a, 3) for a, b in zip(montees, montees[1:])]
    # formes identiques ?
    def forme(d):
        return [round(y, 3) for t, y in p if d - 0.01 <= t <= d + 10.01]
    identiques = all(forme(d) == forme(montees[0]) for d in montees)
    egaux = len(set(round(e) for e in ecarts)) == 1
    return ("periodique" if identiques and egaux else "non"), (ecarts[0] if egaux else None), ecarts


def verifier(enonce, nom):
    print(f"--- {nom}")
    figs = enonce["figures"]
    lettres = [re.search(r"\((\w)\)", f["titre"]).group(1) for f in figs]
    check(f"{nom} : trois enregistrements (a), (b), (c)", lettres == ["a", "b", "c"], str(lettres))
    nature = {}
    tmax = None
    for L, f in zip(lettres, figs):
        ax = f["axes"]
        check(f"{nom} ({L}) : axe t en ms, y en mm", ax["x"]["unite"] == "ms" and ax["y"]["unite"] == "mm")
        ys = [y for _, y in f["elements"][0]["pts"]]
        ts = [t for t, _ in f["elements"][0]["pts"]]
        check(f"{nom} ({L}) : courbe dans les axes", ax["y"]["min"] <= min(ys) and max(ys) <= ax["y"]["max"]
              and abs(ts[0] - ax["x"]["min"]) < 1e-9 and abs(ts[-1] - ax["x"]["max"]) < 1e-9)
        check(f"{nom} ({L}) : graduations de t régulières jusqu'au bout de l'axe",
              ax["x"]["graduations"][-1] == ax["x"]["max"] and len(set(b - a for a, b in zip(ax["x"]["graduations"], ax["x"]["graduations"][1:]))) == 1)
        tmax = ax["x"]["max"] if tmax is None else tmax
        check(f"{nom} ({L}) : même échelle que les autres", ax["x"]["max"] == tmax)
        nature[L] = analyser(f)
        print(f"     ({L}) → {nature[L][0]}, {nature[L][1]}, {nature[L][2]}")
    periodiques = sorted(L for L, n in nature.items() if n[0] in ("sinus", "periodique"))
    sinus = [L for L, n in nature.items() if n[0] == "sinus"]
    non = [L for L, n in nature.items() if n[0] == "non"]
    check(f"{nom} : exactement un sinusoïdal, un périodique non sinusoïdal, un non périodique",
          len(sinus) == 1 and len(non) == 1 and len(periodiques) == 2)
    qs = {q["id"]: q for q in enonce["questions"]}
    a2 = qs["2"]["reponse"]["attendu"]
    s = sinus[0]
    check(f"{nom} Q2 : l'attendu nomme ({periodiques[0]}) et ({periodiques[1]}) périodiques",
          a2.startswith(f"({periodiques[0]}) et ({periodiques[1]}) correspondent à une onde progressive périodique"), a2[:60])
    check(f"{nom} Q2 : ({non[0]}) non périodique", f"({non[0]}) n'est pas périodique" in a2)
    check(f"{nom} Q2 : ({s}) sinusoïdale", f"({s}) est sinusoïdale" in a2)
    # intervalles cités dans l'attendu
    p_non = nature[non[0]][2]
    check(f"{nom} Q2 : intervalles inégaux cités ({p_non})", all(f"{int(e)} ms" in a2 for e in p_non))
    autre = [L for L in periodiques if L != s][0]
    check(f"{nom} Q2 : période de ({autre}) citée", f"{int(nature[autre][1])} ms" in a2)
    check(f"{nom} Q2 : période de ({s}) citée", f"{int(round(nature[s][1]))} ms" in a2)
    # Q3–Q5
    T_ms = nature[s][1]
    n_per = tmax / T_ms
    check(f"{nom} : un nombre entier de périodes sur l'axe", abs(n_per - round(n_per)) < 1e-9, f"{n_per}")
    v = float(re.search(r"v = ([\d,]+) m/s", " ".join(enonce["donnees"])).group(1).replace(",", "."))
    T = T_ms * 1e-3
    vals = {"3": (T_ms, "ms"), "4": (1 / T, "Hz"), "5": (v * T, "m")}
    for qid, (val, unite) in vals.items():
        r = qs[qid]["reponse"]
        check(f"{nom} Q{qid} : valeur recalculée = réponse", abs(r["valeur"] - val) <= 1e-6 * abs(val), f"{val} vs {r['valeur']}")
        check(f"{nom} Q{qid} : unité {unite}", r.get("unite") == unite)
        check(f"{nom} Q{qid} : lire_nombre(attendu) = valeur", abs(lire_nombre(r["attendu"]) - r["valeur"]) < 1e-9, r["attendu"])
    check(f"{nom} Q3 : « {int(round(n_per))}T = {int(tmax)} ms » écrit", f"{int(round(n_per))}T = {int(tmax)} ms" in qs["3"]["reponse"]["attendu"])
    check(f"{nom} Q1 : définition (identique, intervalles égaux, T et λ)",
          all(m in qs["1"]["reponse"]["attendu"] for m in ("identique à elle-même", "intervalles de temps égaux", "T", "λ")))
    pts_ = [q.get("points") for q in enonce["questions"]]
    check(f"{nom} : points par question entre 0,25 et 2", all(p and 0.25 <= p <= 2 for p in pts_), str(pts_))
    return sum(pts_)


tot = verifier(EX["enonce"], "énoncé")
tot_b = verifier(EX["similaire"]["enonce"], "semblable")
check("barème facile court (≤ 3 points)", tot <= 3, str(tot))
check("même barème pour le semblable", abs(tot - tot_b) < 1e-9, f"{tot} / {tot_b}")
check("mêmes questions dans le semblable", [q["id"] for q in EX["enonce"]["questions"]] == [q["id"] for q in EX["similaire"]["enonce"]["questions"]])
check("figures propres au semblable", EX["similaire"]["enonce"]["figures"] != EX["enonce"]["figures"])
PUB = RACINE / "frontend" / "public"
for sl in EX["explication"]["activities"][0]["slides"]:
    url = sl["visual"]["url"]
    html = (PUB / url.lstrip("/").split("?")[0]).read_text(encoding="utf-8")
    noms = [p["parametres"]["moment"] for p in sl["concentration"]["pointage"] if p.get("commande") == "play_until"]
    reps = [p["repere"] for p in sl["concentration"]["pointage"] if "repere" in p]
    manq = [m for m in noms if not re.search(r"\b" + m + r"\s*:", html)] + [r for r in reps if f"'{r}'" not in html]
    check(f"explication {sl['id']} : moments et repères existent dans {url.split('/')[-1]}", not manq, str(manq))
    nc = len(sl["concentration"]["centre"])
    check(f"explication {sl['id']} : cibles centre:i valides",
          all(int(p["cible"].split(":")[1]) < nc for p in sl["concentration"]["pointage"] if p.get("cible", "").startswith("centre:")))
print(f"\n{'ÉCHEC' if ECHECS else 'TOUT PASSE'} : {len(ECHECS)} échec(s)")
sys.exit(1 if ECHECS else 0)
