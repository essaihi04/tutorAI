"""(VPS, 24/11/2026) Pose dans att_<deck>/<typ>/ la sortie d un lot Colab (zip de /content/kw : voix/ + rapport.json),
comme lot_sans_tunnel.py recuperer. Usage : python3 poser_colab.py DOSSIER_DEZIPPE"""
import fcntl, json, os, shutil, sys
R = "/srv/corpus_v4/voix_lot"
d = sys.argv[1]
rap = json.load(open(f"{d}/rapport.json", encoding="utf-8"))
n, fautes = 0, {}
for cle, r in rap.items():
    src = f"{d}/voix/{cle}.wav"
    if not os.path.isfile(src):
        continue
    reste = [x for nt in r["notes"] for x in nt["reste"]]
    if reste: fautes[cle] = reste
    deck, typ, i = cle.split("/", 2)
    dd = f"{R}/att_{deck}/{typ}"
    os.makedirs(dd, exist_ok=True)
    shutil.copyfile(src, f"{dd}/{i}.wav")
    with open(f"{dd}/.verrou", "w") as v:
        fcntl.flock(v, fcntl.LOCK_EX)
        f = f"{dd}/cours.json"
        idx = json.load(open(f)) if os.path.isfile(f) else []
        idx = [e for e in idx if e["id"] != i] + [{"id": i, "hash": r["hash"]}]
        json.dump(idx, open(f + ".part", "w"), ensure_ascii=False, indent=1)
        os.replace(f + ".part", f)
    n += 1
nom = os.path.basename(d.rstrip("/"))
json.dump(fautes, open(f"{R}/fautes_colab_{nom}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("POSEES :", n, "/", len(rap), "| encore fautives après 3 prises :", len(fautes), "->", f"fautes_colab_{nom}.json")
