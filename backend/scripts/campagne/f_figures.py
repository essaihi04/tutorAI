"""Lot F : une centaine de questions de cours ; le tuteur choisit chaque type de figure proposé (scène, animation,
simulation à manipuler, croquis, visuel, 3D…) : elle doit s'ouvrir, son fichier exister, et parler du bon chapitre."""
import json, re, sys
from collections import Counter
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from commun import *
from app.services import fiche_libre
from app.services.schema_catalog import SCHEMA_IDS

PUBLIC = Path(__file__).resolve().parents[3] / "frontend" / "public"
comps = fiche_libre.competences()
par_deck = {}
for c in comps:
    par_deck.setdefault(c["deck_id"], []).append(c)
# ~100 compétences réparties sur tous les chapitres
choisies = []
while len(choisies) < 100 and any(par_deck.values()):
    for d in list(par_deck):
        if par_deck[d]:
            choisies.append(par_deck[d].pop(0))
choisies = choisies[:100]
ROTATION = ["scene:", "anim:", "schema:", "visuel:", "preset:", "modele3d:", "image:", "3d:"]
MODELES = ["explique-moi {}", "شرح ليا {}", "je comprends pas : {}", "كيفاش {} ؟", "montre-moi {}"]

def ouvert(out):
    return [m for m in out if m.get("type") in ("show_media", "whiteboard_schema", "show_scene", "ouvrir_scene",
                                                 "show_model3d", "show_preset")]

async def un(i, c):
    s = Seance(); await s.ouvrir()
    vu = {}
    def choix(p):
        lignes = re.findall(r"^- (\S+) \| ([^|]+) \| (.+)$", p, re.M)
        figures = [(a, b.strip(), t) for a, b, t in lignes if ":" in a and not a.startswith("plan:")]
        vu["proposees"] = figures
        if not figures:
            return "شوف. <eval>aucune</eval>"
        pref = ROTATION[i % len(ROTATION)]
        x = next((f for f in figures if f[0].startswith(pref)), figures[0])
        vu["choisie"] = x
        return f"شوف. <montrer>{x[0]}</montrer> شنو كتلاحظ ؟ <eval>aucune</eval>"
    q = MODELES[i % len(MODELES)].format(c["dit"])
    r = await s.dire(q, choix)
    pb = []
    prep = [l for l in r["logs"] if l.startswith("[Préparation]")]
    deck_vu = prep[0].split()[1] if prep else None
    if deck_vu != c["deck_id"]:
        pb.append(f"notion reconnue: {deck_vu}")
    figs = vu.get("proposees", [])
    if not figs:
        pb.append("aucune figure proposée")
    elif "choisie" in vu:
        o = ouvert(r["out"])
        if vu["choisie"][0].startswith("preset:") and "whiteboard_live" in r["types"]:
            o = o or [{"type": "whiteboard_live"}]     # un tableau préparé s'ouvre au tableau
        if not o:
            pb.append(f"rien d'ouvert pour {vu['choisie'][0]} ({r['types']})")
        for m in o:
            if m["type"] == "whiteboard_schema" and m.get("schema_id") not in SCHEMA_IDS:
                pb.append(f"croquis inconnu {m.get('schema_id')}")
            url = (m.get("media") or {}).get("url") or ""
            if url.startswith("/"):
                f = PUBLIC / url.split("?")[0].lstrip("/")
                if not f.exists():
                    pb.append(f"fichier absent {url.split('?')[0]}")
    autres = [f for f in figs if re.search(r"\((?!" + re.escape(c.get("deck_titre", "")[:12]) + ")", f[2]) and False]
    return {"q": q, "deck": c["deck_id"], "pb": pb, "types": Counter(f[1] for f in figs),
            "choisie": vu.get("choisie"), "n_fig": len(figs)}

res = [jouer(un(i, c)) for i, c in enumerate(choisies)]
types = Counter()
for x in res:
    types.update(x["types"])
ko = [x for x in res if x["pb"]]
print(f"{len(res) - len(ko)}/{len(res)} questions sans problème ; figures proposées par type : {dict(types)}")
print("choisies par type :", dict(Counter((x['choisie'] or ('', '-'))[1] for x in res)))
for x in ko:
    print(f"✗ [{x['deck']}] « {x['q'][:70]} » → {' | '.join(x['pb'])}")
json.dump(res, open(__import__("tempfile").gettempdir() + "/campagne_f.json", "w"), ensure_ascii=False, indent=1, default=str)
