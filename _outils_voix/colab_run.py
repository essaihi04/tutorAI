"""(Colab, 24/11/2026) Lot de voix Bodi v6 + contrôle MoulSot v5 sur le GPU de Colab, avec le même script que les lots Kaggle.
Usage dans une cellule :  !wget -q BASE/colab_run.py -O /content/colab_run.py && python /content/colab_run.py BASE [lot]
Les poids et le script du lot sont lus à l'adresse temporaire BASE (serveur Moalim). Sortie : /content/sortie_<lot>.zip"""
import os, re, sys, subprocess, json, time, urllib.request, shutil

BASE = sys.argv[1].rstrip("/")
LOT = sys.argv[2] if len(sys.argv) > 2 else "essai"
T0 = time.time()
def say(*a): print(f"[{time.time() - T0:6.0f}s]", *a, flush=True)

liste = json.loads(urllib.request.urlopen(f"{BASE}/fichiers.json").read())
for chemin, d in liste.items():               # chemin relatif à /kaggle/input ; url signée Kaggle (temporaire)
    dst = f"/content/kin/{chemin}"
    if os.path.exists(dst + ".ok"): continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    r = subprocess.run(["wget", "-q", "-O", dst, d["url"]])
    assert r.returncode == 0 and os.path.getsize(dst) > 0, f"téléchargement raté : {chemin}"
    open(dst + ".ok", "w").close()
    say("reçu", chemin, round(os.path.getsize(dst) / 1e6), "Mo")
os.makedirs("/content/kw", exist_ok=True)
subprocess.run(["wget", "-q", "-O", f"/content/serveur_{LOT}.py", f"{BASE}/lots/serveur_{LOT}.py"], check=True)
src = open(f"/content/serveur_{LOT}.py", encoding="utf-8").read()   # /kaggle/* est en lecture seule sur Colab
src = src.replace("/kaggle/input", "/content/kin").replace("/kaggle/working", "/content/kw")
open(f"/content/serveur_{LOT}.py", "w", encoding="utf-8").write(src)
say("GPU :", subprocess.run("nvidia-smi --query-gpu=name,memory.total --format=csv,noheader", shell=True,
                            capture_output=True, text=True).stdout.strip())
shutil.rmtree("/content/kw/voix", ignore_errors=True)
import signal
journal = f"/content/journal_{LOT}.log"
with open(journal, "w") as j:
    p = subprocess.Popen([sys.executable, "-u", f"/content/serveur_{LOT}.py"], cwd="/content/kw",
                         stdout=j, stderr=subprocess.STDOUT, start_new_session=True)
vu = 0
while True:
    time.sleep(5)
    txt = open(journal, encoding="utf-8", errors="replace").read()
    for l in re.split(r"[\r\n]+", txt[vu:]):
        if l.strip() and "Sampling" not in l and "pad_token_id" not in l: print(l, flush=True)
    vu = len(txt)
    if "] FIN " in txt or p.poll() is not None:
        break
try: os.killpg(p.pid, signal.SIGKILL)       # le lot et ses processus fils (voix, MoulSot)
except ProcessLookupError: pass
say("lot terminé")
shutil.copy(journal, "/content/kw/journal.log")
z = shutil.make_archive(f"/content/sortie_{LOT}", "zip", "/content/kw")
say("archive", z, round(os.path.getsize(z) / 1e6, 1), "Mo")
