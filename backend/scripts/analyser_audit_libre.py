"""Analyse de l'audit « dix élèves par cours » : termes en lettres arabes, mémoire du lendemain, fidélité à la
diapositive, ce qui est dit par rapport à ce qui est au tableau, tenue du cours particulier."""
import collections
import json
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
d = {}
for f in sys.argv[1:]:
    d.update(json.load(open(f, encoding="utf-8")))

AR = re.compile(r"[ء-ي]+")
FR = re.compile(r"[A-Za-zÀ-ÿŒœ]{4,}")
NB = re.compile(r"\d+(?:[.,]\d+)?")
CLIT = re.compile(r"^(?:وال|فال|بال|كال|لل|دال|ال|و|ف|ب|ل|د)(?=.{3,})")
NOMBRES_FR = {"zéro": 0, "deux": 2, "trois": 3, "quatre": 4, "cinq": 5, "six": 6, "sept": 7, "huit": 8, "neuf": 9, "dix": 10}


def tours(j):
    return [t for t in j if "tuteur" in t]


def texte(t):
    return re.sub(r"<[^>]+>", " ", t.get("affiche") or t.get("tuteur") or "")


seances = {k: v for k, v in d.items() if k.startswith("cours:")}
tt = [(k, t) for k, v in seances.items() for t in tours(v)]
print(f"{len(seances)} séances, {len(tt)} tours, {len({k.split(':')[1] for k in seances})} cours")
cassees = [k for k, v in seances.items() if v and "erreur_seance" in v[0]] + [
    f"{k} ({t['eleve'][:25]}) {t['erreur'][:80]}" for k, v in seances.items() for t in v if "erreur" in t]
print("séances cassées :", len(cassees), cassees[:6])

# 1. tenue du cours particulier
c = collections.Counter(str(t["tour"]) for _, t in tt)
print("\n== TOURS ==", dict(c))
sortis = [(k, t) for k, t in tt if t["tour"] is None]
par = collections.Counter(k.split(":")[2] for k, _ in sortis)
print("tours hors cours particulier, par élève :", dict(par))
for k, t in sortis[:14]:
    print("   ", k.split(":", 1)[1][:52], "|", t["eleve"][:44], "|", t["ouvert"][:1])

# 2. mots en lettres arabes : fréquence (sans le mot de liaison collé)
mots = collections.Counter()
ex = {}
for k, t in tt:
    for w in AR.findall(texte(t)):
        n = CLIT.sub("", w)
        mots[n] += 1
        ex.setdefault(n, texte(t)[max(0, texte(t).find(w) - 30): texte(t).find(w) + 40].replace("\n", " "))
json.dump({"frequence": mots.most_common(), "exemple": ex}, open("mots_arabes.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"\n== MOTS ARABES == {len(mots)} formes, {sum(mots.values())} occurrences → mots_arabes.json")

# 3. le lendemain : la même notion redemandée
print("\n== LENDEMAIN (notion expliquée hier, redemandée aujourd'hui) ==")
n = rappel = qcm_repose = meme = 0
for k, v in seances.items():
    if not k.endswith("04_lendemain"):
        continue
    passe = next((t["passe"] for t in v if "passe" in t), {})
    acc = next((t["accueil"] for t in v if "accueil" in t), "")
    ts = tours(v)
    if not ts:
        continue
    n += 1
    t0 = ts[0]
    dit_rappel = bool(re.search(r"شفنا|rappel|قلنا|البارح|من قبل|تفكر|عاود", texte(t0)))
    rappel += dit_rappel
    faite = t0.get("diapo_id") in (passe.get("faites") or [])
    meme += faite
    repose = any(t.get("carte") and t.get("diapo_id") in (passe.get("faites") or []) for t in ts)
    qcm_repose += repose
    if n <= 5 or not dit_rappel or repose:
        print(f"  {k.split(':')[1][:34]:34} rappel={dit_rappel} diapo_deja_faite={faite} qcm_reposé={repose} | {len(texte(t0))} car.")
        if n <= 3:
            print("     accueil :", acc[:150])
            print("     tuteur  :", texte(t0).strip()[:260].replace("\n", " "))
print(f"  → {n} séances : rappel dit {rappel}, première diapo déjà faite hier {meme}, QCM déjà réussi reposé {qcm_repose}")

# 4. fidélité : nombres dits absents de la diapositive ; 5. dit / tableau
print("\n== FIDÉLITÉ ET TABLEAU (tours « explique ») ==")
inv = []
couv = []
sans_fig = 0
ex_t = [(k, t) for k, t in tt if t["tour"] == "explique" and t.get("diapo_id")]
for k, t in ex_t:
    source = " ".join(str(x) for x in (t.get("diapo_dit"), t.get("diapo_trace"), " ".join(t.get("diapo_points") or []),
                                       t.get("diapo_legende"), t.get("diapo")) if x)
    src_nb = set(NB.findall(source.replace(",", ".")))
    dits = [x for x in NB.findall(texte(t).replace(",", ".")) if x not in src_nb and x not in ("1", "2", "3")]
    lettres = {w for w in FR.findall(source.lower())}
    if dits:
        inv.append((k, t, dits))
    ecrit = {w for w in FR.findall(" ".join(str(x) for x in (t.get("diapo_trace"), " ".join(t.get("diapo_points") or []),
                                                               t.get("diapo_legende")) if x).lower())}
    if ecrit:
        dit = {w for w in FR.findall(texte(t).lower())}
        couv.append((len(ecrit & dit) / len(ecrit), k, t))
    if not t.get("figure"):
        sans_fig += 1
print(f"  {len(ex_t)} tours d'explication ; {sans_fig} sans figure à ouvrir")
print(f"  nombres dits absents de la diapositive : {len(inv)} tours")
for k, t, dits in inv[:10]:
    print("    ", k.split(":", 1)[1][:44], "|", (t["diapo"] or "")[:34], "|", dits[:5])
if couv:
    couv.sort(key=lambda x: x[0])
    moy = sum(x[0] for x in couv) / len(couv)
    bas = [x for x in couv if x[0] < 0.25]
    print(f"  mots écrits au tableau repris par le tuteur : {moy:.0%} en moyenne ; {len(bas)} tours sous 25 %")
    for p, k, t in couv[:8]:
        print(f"     {p:.0%}", k.split(":", 1)[1][:44], "|", (t["diapo"] or "")[:40])

# 6. défauts relevés par le simulateur
cd = collections.Counter()
for k, t in tt:
    for x in (t.get("defauts") or []) + (t.get("envoi") or []):
        cd["darija sous 55 %" if "darija" in x and "%" in x else re.split(r"[(«:]", x)[0].strip()[:42]] += 1
print("\n== DÉFAUTS ==")
for x, v in cd.most_common(14):
    print("  ", v, x)

# 7. ce qui est écrit pour les autres modes
ch = sum(1 for v in seances.values() for t in v if t.get("change"))
print(f"\n== DOSSIER == séances qui changent ce que voit le mode cours : {ch}/{len(seances)}")
lac = [(k, v) for k, v in seances.items() if k.endswith("03_lacune")]
ok = 0
for k, v in lac:
    passe = next((t["passe"] for t in v if "passe" in t), {})
    ts = tours(v)
    if ts and ts[0].get("diapo_id") == passe.get("diapo"):
        ok += 1
    elif ts:
        print("   reprise ailleurs :", k.split(":")[1][:36], "| attendu", passe.get("diapo"), "| ouvert", ts[0].get("diapo_id"), "|", ts[0]["tour"])
print(f"   lacune : reprise à la diapositive ratée {ok}/{len(lac)}")

# 8. la scène : réglée et montrée pendant qu'il parle
sc = [(k, t) for k, t in tt if t["tour"] == "explique" and t.get("figure") and t.get("gestes_prevus")]
avec = [x for x in sc if x[1].get("gestes")]
regl = sum(1 for _, t in sc if any(not g.startswith("highlight") for g in t.get("gestes") or []))
doigt = sum(1 for _, t in sc if any(g.startswith("highlight") for g in t.get("gestes") or []))
print()
print("== SCÈNE ==", len(sc), "explications avec une scène à gestes ; gestes envoyés dans", len(avec),
      "; réglage ou moment dans", regl, "; doigt dans", doigt)
for k, t in [x for x in sc if not x[1].get("gestes")][:6]:
    print("   sans geste :", k.split(":", 1)[1][:46], "|", (t["diapo"] or "")[:40])

# 9. ancrage : la réponse parle-t-elle de SA diapositive ? (termes français de la réponse présents sur la diapositive)
def _stems(x):
    return {m[:6] for m in re.findall(r"[a-zà-ÿœ]{4,}", (x or "").lower())}
faibles = []
vals = []
for k, t in ex_t:
    src = _stems(" ".join(str(x) for x in (t.get("diapo"), t.get("diapo_dit"), t.get("diapo_trace"),
                                              " ".join(t.get("diapo_points") or []), t.get("diapo_legende"), t.get("eleve")) if x))
    dit = _stems(texte(t))
    if len(dit) < 3:
        continue
    a = len(dit & src) / len(dit)
    vals.append(a)
    if a < 0.34:
        faibles.append((a, k, t))
print()
print("== ANCRAGE ==", len(vals), "explications ; part moyenne des termes du tuteur présents sur sa diapositive :",
      round(100 * sum(vals) / max(1, len(vals))), "% ;", len(faibles), "réponses sous 34 % (parlent sans doute d'autre chose)")
par_eleve = collections.Counter(t["eleve"][:12] for _, _, t in faibles)
print("   après quoi :", dict(par_eleve.most_common(6)))
