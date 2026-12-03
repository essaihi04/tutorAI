"""(VPS, 03/12/2026) serveur.py de l'ESSAI Modal : même construction que la prod (construire_kernel), voix v8 + MoulSot
v7-profs, sans tunnel ni annonce ; jeton d'essai dans /root/.moalim_modal_jeton (lu par le banc, jamais affiché)."""
import os, secrets, sys
from pathlib import Path
os.environ.update(KAGGLE_TTS_MODELE="academy-v8-poids-voix", KAGGLE_STT_MODELE="moulsot_v7",
                  KAGGLE_STT_SOURCE="academy-moulsot-v7-profs", KAGGLE_TTS_SOCLE="academy-tts-socle")
sys.path.insert(0, "/opt/moalim/backend")
from app.services import kaggle_tts as K
J = Path("/root/.moalim_modal_jeton")
if not J.exists():
    J.write_text(secrets.token_urlsafe(32)); J.chmod(0o600)
D = Path("/srv/tmp_modal/direct"); D.mkdir(parents=True, exist_ok=True)
K.construire_kernel(D, "modal", "essai", J.read_text().strip())
s = (D / "serveur.py").read_text(encoding="utf-8")
remplacements = [
    ("/kaggle/input", "/kin"), ("/kaggle/working", "/root/kw"),
    ('"qa": f"{WORK}/qa"', '"qa": "/opt/qa"'),
    ("sh(f\"mkdir -p {dest} && cp -r '{local[0]}'/. {dest}/\")", "dest = local[0]   # lu dans le volume, sans copie"),
    ('ok = sh(f"pip -q install', 'ok = os.path.isdir(STT["qa"] + "/qwen_asr") or sh(f"pip -q install'),
    ("threading.Thread(target=ouvrir_tunnel, daemon=True).start()", "pass   # Modal : adresse HTTPS fixe, pas de tunnel"),
    ("def annoncer(etat, **extra):\n", "def annoncer(etat, **extra):\n    return\n"),
    ('URL = {"v": None}', 'URL = {"v": "modal"}   # Modal : pas de tunnel, sinon arrêt 60 s après le démarrage'),
    ('uvicorn.run(app, host="127.0.0.1", port=8000', 'uvicorn.run(app, host="0.0.0.0", port=8000'),
]
for a, b in remplacements:
    n = s.count(a)
    assert n >= 1 or a == "/kaggle/working", f"motif absent : {a[:60]}"
    s = s.replace(a, b)
if os.environ.get("DIRECT_PALIERS"):
    s = s.replace("PALIERS = (35, 80, 150, 200)", "PALIERS = (" + os.environ["DIRECT_PALIERS"] + ")")
if os.environ.get("DIRECT_FP16"):
    s = s.replace('"fp16": false', '"fp16": true')
s = s.replace('"veille_s": 300', '"veille_s": 86400').replace('"duree_max_s": 10800', '"duree_max_s": 86400')
(D / "serveur.py").write_text(s, encoding="utf-8")
import re
print("CONF :", re.search(r"CONF = json.loads\((.*?)\)\n", s).group(1)[:400].replace(J.read_text().strip(), "…"))
