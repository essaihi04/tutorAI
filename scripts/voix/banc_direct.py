"""(VPS, 03/12/2026) Banc de latence de l'essai Modal : démarrage à froid, premier son de la voix, transcription MoulSot."""
import json, time, requests, glob, os, sys
APP = sys.argv[1] if len(sys.argv) > 1 else "moalim-voix-direct"
URL = f"https://zouhairessaihi04--{APP}-voix." + (sys.argv[2] if len(sys.argv) > 2 else "us-east") + ".modal.run"
OUT = f"/root/banc/{APP}"
J = open("/root/.moalim_modal_jeton").read().strip()
H = {"Authorization": f"Bearer {J}", "Content-Type": "application/json"}
res = {}
t0 = time.time()
r = requests.get(URL + "/health", timeout=900)
res["froid_port_s"] = round(time.time() - t0, 1)
print("health", r.status_code, r.text[:200], "après", res["froid_port_s"], "s", flush=True)
while True:
    h = requests.get(URL + "/health", timeout=60).json()
    if h.get("stt") in ("pret", "echec", "absent"):
        break
    time.sleep(2)
res["froid_stt_s"] = round(time.time() - t0, 1)
print("stt", h.get("stt"), "après", res["froid_stt_s"], "s", flush=True)
PHRASES = ["مزيان، هادشي صحيح. دابا نشوفو السؤال الجاي.",
           "إذن ln de deux تقريبا zéro virgule soixante-neuf، و ln de trois تقريبا un virgule dix.",
           "la période T égale deux pi racine de L sur g، يعني quand la longueur augmente، la période كتكبر حتى هي. شوف المنحنى."]
os.makedirs(OUT, exist_ok=True)
res["tts"] = []
for tour in (1, 2):
    for k, p in enumerate(PHRASES):
        t = time.time(); premier = None; n = 0
        with requests.post(URL + "/tts/stream", headers=H, json={"texte": p, "langue": "ma"}, stream=True, timeout=300) as rr:
            data = b""
            for ch in rr.iter_content(4096):
                data += ch
                if premier is None and len(data) > 44 + 4800:
                    premier = time.time() - t
        total = time.time() - t
        duree = (len(data) - 44) / 2 / 24000
        open(f"{OUT}/p{k}_t{tour}.wav", "wb").write(data)
        res["tts"].append({"tour": tour, "phrase": k, "premier_son_s": round(premier or total, 2), "total_s": round(total, 2), "audio_s": round(duree, 2)})
        print(res["tts"][-1], flush=True)
ex = sorted(glob.glob("/srv/corpus_v4/v8/kaggle/yt/clips/**/*.*", recursive=True))[:1] + [f"{OUT}/p1_t1.wav"]
res["stt"] = []
for f in ex:
    t = time.time()
    rr = requests.post(URL + "/stt?langue=mixed", headers={"Authorization": f"Bearer {J}"}, data=open(f, "rb").read(), timeout=120)
    d = rr.json() if rr.ok and rr.text.startswith("{") else {"erreur": rr.status_code, "txt": rr.text[:200]}
    d["aller_retour_s"] = round(time.time() - t, 2); d["fichier"] = os.path.basename(f)
    res["stt"].append(d); print(d, flush=True)
json.dump(res, open(f"{OUT}/resultats.json", "w"), ensure_ascii=False, indent=1)
