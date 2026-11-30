"""(VPS, 21/11/2026) Voix des cours en LOT sur Kaggle, SANS tunnel ni serveur HTTP.
Les kernels « serveur + tunnel cloudflared » sont annulés par Kaggle depuis le 20/11 ; ici le kernel reçoit ses textes,
génère et vérifie chaque voix lui-même (MoulSot, 3 essais au plus par morceau, comme refaire_verifie.py),
écrit les WAV dans /kaggle/working, et s'arrête. On récupère ensuite la sortie.

Usage (env /etc/moalim/backend.env chargé, compte choisi par KAGGLE_USERNAME/KAGGLE_API_TOKEN, PROPRIETAIRE=ferdaous04) :
  python lot_sans_tunnel.py pousser LISTE.json [MAX]     # pousse le kernel <compte>/academy-tts-lot
  python lot_sans_tunnel.py statut
  python lot_sans_tunnel.py recuperer                    # sortie -> att_<deck>/<typ>/<id>.wav + cours.json (hash)
"""
import base64, fcntl, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, wave
sys.path.insert(0, "/opt/moalim/backend")
import app.services.kaggle_tts as K

R = "/srv/corpus_v4/voix_lot"
KERNEL = os.environ.get("KERNEL_LOT", "academy-tts-lot")
U = K.settings.kaggle_username
PROPRIETAIRE = os.environ.get("PROPRIETAIRE", "ferdaous04")
sys.path.insert(0, "/srv/corpus_v4/voix_lot/_stt_tous")
try:
    from texte_parle_depot import prononciation as pron_depot
except ImportError:
    pron_depot = lambda p: p


def morceaux(texte):   # identique à refaire_verifie.py
    if len(texte) <= 330:
        return [texte]
    coupes = [mt.end() for mt in re.finditer(r"[.!?؟:]\s+", texte)]
    n = -(-len(texte) // 320)
    bornes = sorted({min(coupes, key=lambda c: abs(c - len(texte) * k / n)) for k in range(1, n)}) if coupes else []
    return [x for x in (texte[a:b].strip() for a, b in zip([0] + bornes, bornes + [len(texte)])) if x]


LOT = r'''
# ── 4. LOT (sans tunnel ni HTTP) ──
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from texte_parle import parle
TACHES = json.loads(base64.b64decode("__TACHES_B64__").decode("utf-8"))
OUT = "/kaggle/working/voix"
os.makedirs(OUT, exist_ok=True)
PRET.set()
for _ in range(120):
    if STT["etat"] in ("pret", "echec", "absent"):
        break
    time.sleep(5)
say("STT :", STT["etat"], "— taches :", len(TACHES))


def toks(s):
    return re.findall(r"[\w'’]+", parle(s).lower())


def reps(t, maxn=5):
    out = []
    for n in range(1, maxn + 1):
        i = 0
        while i + 2 * n <= len(t):
            g = t[i:i + n]
            k = 1
            while t[i + k * n:i + (k + 1) * n] == g:
                k += 1
            if k >= (3 if n == 1 else 2) and len(" ".join(g)) > 2:
                out.append(" ".join(g))
                i += k * n
            else:
                i += 1
    return out


def fin_dite(stt, texte):
    import difflib
    fin = [x for x in toks(texte) if len(x) > 2][-10:]
    vus = [x for x in toks(stt) if len(x) > 2]
    if not fin:
        return True
    ok = sum(1 for x in fin if x in vus or difflib.get_close_matches(x, vus, 1, 0.75))
    return ok >= len(fin) / 2


# ── contrôle des nombres (24/11/2026) : la suite des nombres entendue doit être celle du texte, et aucun nombre
# écrit en français ne doit être entendu en darija. MoulSot écrit souvent en chiffres (« 22 », « 6,02 », « 37% »).
try:
    from num2words import num2words as _n2w
except ImportError:
    subprocess.run([sys.executable, "-m", "pip", "-q", "install", "num2words"], capture_output=True)
    from num2words import num2words as _n2w
import difflib as _dl, unicodedata as _ud
_NB = set("zero un une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt trente "
          "quarante cinquante soixante cent cents mille million millions virgule".split())
_AR = set("واحد وحدة جوج زوج اثنين تلاتة ثلاثة ربعة اربعة خمسة ستة سبعة تمنية ثمانية تسعة عشرة عشرين تلاتين ربعين "
          "خمسين ستين سبعين تمانين تسعين مية ميا مائة الف صفر حداش طناش تلطاش ربعطاش خمسطاش سطاش".split())   # sans hamza : _mots l'enlève


def _chiffres(t):
    t = str(t).replace("%", " pour cent ")
    t = re.sub(r"(?<=\d)[,.](?=\d)", " virgule ", t)
    t = re.sub(r"(?<!\d)0+(?=\d)", lambda m: " zéro" * len(m.group()) + " ", t)
    return re.sub(r"\d+", lambda m: " " + _n2w(int(m.group()), lang="fr") + " ", t)


def _mots(t):
    t = "".join(c for c in _ud.normalize("NFD", _chiffres(t).lower()) if _ud.category(c) != "Mn")
    return re.findall(r"[\w']+", t.replace("-", " "))


_AR_FR = {"واحد": "un", "وحدة": "un", "جوج": "deux", "زوج": "deux", "اثنين": "deux", "تلاتة": "trois", "ثلاثة": "trois",
          "ربعة": "quatre", "اربعة": "quatre", "خمسة": "cinq", "ستة": "six", "سبعة": "sept", "تمنية": "huit", "ثمانية": "huit",
          "تسعة": "neuf", "عشرة": "dix", "حداش": "onze", "طناش": "douze", "تلطاش": "treize", "ربعطاش": "quatorze",
          "خمسطاش": "quinze", "سطاش": "seize", "عشرين": "vingt", "تلاتين": "trente", "ربعين": "quarante", "خمسين": "cinquante",
          "ستين": "soixante", "مية": "cent", "ميا": "cent", "مائة": "cent", "الف": "mille", "صفر": "zero"}


def _nombres(t):   # un nombre dit en darija compte comme son équivalent français (le cas « darija » est relevé à part)
    out = []
    for w in _mots(t):
        w = _AR_FR.get(w, w)
        if w in _NB:
            out.append(w.replace("cents", "cent").replace("une", "un").replace("millions", "million"))
    return out


def fautes_nombres(stt, texte):
    a, b = _nombres(texte), _nombres(stt)
    out = []
    if a != b:
        m = _dl.SequenceMatcher(None, a, b, autojunk=False)
        if max(len(a), len(b)) - sum(x.size for x in m.get_matching_blocks()):
            out.append("NOMBRES " + " ".join(a) + " / " + " ".join(b))
    ar_t = {w for w in _mots(texte) if w in _AR}
    dits = sorted({w for w in _mots(stt) if w in _AR} - ar_t)
    if dits and a:
        out.append("DARIJA " + " ".join(dits))
    return out


def defauts(stt, texte):
    deja = set(reps(toks(texte)))
    return ([g for g in reps(toks(stt)) if g not in deja] + ([] if fin_dite(stt, texte) else ["FIN MANQUANTE"])
            + fautes_nombres(stt, texte))


def lancer(texte, langue, options=None):
    travaux = [Travail(p, langue, options) for p in phrases(texte)]
    for t in travaux:
        TRAVAUX.put(t)
    return travaux


def tts(x, langue="ma"):
    travaux = lancer(x, langue, {"pas_flow": 10, "controle_nombres": False})   # le lot contrôle lui-même (3 prises)
    for t in travaux:
        t.fini.wait(600)
    return b"".join(t.pcm for t in travaux)


def stt(pcm):
    if STT["etat"] != "pret" or not pcm:
        return None
    w = np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768
    n = int(len(w) * 16000 / SR)
    w16 = np.interp(np.linspace(0, len(w) - 1, n), np.arange(len(w)), w).astype(np.float32)
    e = threading.Event(); box = {}
    class _E:
        pass
    o = _E(); o.fini = e; o.texte = ""
    with VERROU:
        COMPTEUR[0] += 1
        tid = COMPTEUR[0]
        STT_EN_COURS[tid] = o
    STT_ENTREE.put((tid, w16.tobytes(), "mixed"))
    e.wait(120)
    return o.texte


RAPPORT = {}


_NB_FR = (r"(?:zéro|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|"
          r"vingt|trente|quarante|cinquante|soixante|cent|cents|mille)\b")
_AR_PUIS_NB = re.compile(r"([\u0600-\u06FF]+[\u0600-\u06FF،:.]*)\s+(?=" + _NB_FR + ")")


def coupe_d(dit):
    """« D » : coupé juste avant le premier nombre français qui suit un mot arabe (None s'il n'y en a pas)."""
    m = _AR_PUIS_NB.search(dit)   # seulement le premier, comme dans l essai écouté (24/11/2026)
    if not m:
        return None
    return [x for x in (dit[:m.end(1)].strip(), dit[m.end():].strip()) if x]


def variante_c(dit):
    """« C » : un point entre le mot arabe et le premier nombre français qui le suit."""
    return _AR_PUIS_NB.sub(lambda m: m.group(1).rstrip("،:.") + ". ", dit, count=1)


def prise(dit, langue, strategie):
    if strategie == "D":
        parts = coupe_d(dit)
        if parts:
            souffle = b"\x00\x00" * int(0.12 * SR)
            return souffle.join(tts(x, langue) for x in parts), "D"
    if strategie == "C":
        v = variante_c(dit)
        if v != dit:
            return tts(v, langue), "C"
    return tts(dit, langue), "normal"


def une(t):
    cle = t["cle"]
    try:
        pcms, notes = [], []
        for brut, dit in t["morceaux"]:
            meilleur, strategie = None, "normal"
            for essai in range(3):
                p, faite = prise(dit, t.get("langue", "ma"), strategie)
                s = stt(p)
                b = defauts(s, brut) if s is not None else []
                if meilleur is None or len(b) < len(meilleur[1]):
                    meilleur = (p, b, s, faite)
                if not b:
                    break
                # un nombre faux : on change de façon de dire (D puis C), sinon simple nouvelle prise
                if any(x.startswith(("NOMBRES", "DARIJA")) for x in b):
                    strategie = {"normal": "D", "D": "C"}.get(strategie, "normal")
            pcms.append(meilleur[0])
            notes.append({"morceau": brut[:60], "essais": essai + 1, "reste": meilleur[1], "stt": meilleur[2],
                          "strategie": meilleur[3]})
        pause = b"\x00\x00" * int(0.3 * SR)
        pcm = pause.join(pcms)
        if not pcm:
            raise RuntimeError("synthese vide")
        d = os.path.join(OUT, os.path.dirname(cle))
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(OUT, cle + ".wav"), "wb") as f:
            f.write(entete_wav(len(pcm)) + pcm)
        RAPPORT[cle] = {"hash": t["hash"], "notes": notes}
        say("ok", cle, [n["reste"] for n in notes])
    except Exception as e:
        say("ECHEC", cle, repr(e)[:150])
    with VERROU:
        json.dump(RAPPORT, open("/kaggle/working/rapport.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)


with ThreadPoolExecutor(2) as pool:
    list(pool.map(une, TACHES))
say(f"FIN {len(RAPPORT)}/{len(TACHES)} en {time.time() - T0:.0f} s")
sys.stdout.flush()
os._exit(0)
'''


def env_kaggle():
    return {**os.environ, "KAGGLE_USERNAME": U, "KAGGLE_API_TOKEN": K.settings.kaggle_api_token}


def kaggle(*a, timeout=300):
    r = subprocess.run([sys.executable, "-m", "kaggle", *a], capture_output=True, text=True, timeout=timeout,
                       env=env_kaggle())
    return (r.stdout + r.stderr).strip()


def pousser(liste, maxi=None):
    L = json.load(open(liste, encoding="utf-8"))
    if isinstance(L, list):   # phrases du tableau pour le cache vocal : [{cle: "cache/<md5>", texte, langue}]
        items = [(t["cle"], t["texte"]) for t in L][: int(maxi) if maxi else None]
        taches = [({"cle": t["cle"], "hash": hashlib.sha256(t["texte"].encode("utf-8")).hexdigest(),
                    "morceaux": [[x, pron_depot(x)] for x in morceaux(t["texte"].strip())]} if t.get("cours") else
                   {"cle": t["cle"], "hash": "", "langue": t["langue"], "morceaux": [[t["texte"], t["texte"]]]})
                  for t in L][: int(maxi) if maxi else None]
    else:
        items = list(L.items())[: int(maxi)] if maxi else list(L.items())
        taches = [{"cle": k, "hash": hashlib.sha256(v.encode("utf-8")).hexdigest(),
                   "morceaux": [[x, pron_depot(x)] for x in morceaux(v.strip())]} for k, v in items]
    d = Path(tempfile.mkdtemp(prefix="kaggle_lot_"))
    try:
        K.construire_kernel(d, "lot", "lot", "lot", KERNEL)
        meta = json.loads((d / "kernel-metadata.json").read_text(encoding="utf-8"))
        stt = K.settings.kaggle_stt_source   # « compte/kernel » : poids MoulSot sur un autre compte, gardés tels quels
        meta["kernel_sources"] = [s if (s == stt and "/" in stt) else s.replace(f"{U}/", f"{PROPRIETAIRE}/", 1)
                                  for s in meta["kernel_sources"]]
        (d / "kernel-metadata.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
        s = (d / "serveur.py").read_text(encoding="utf-8")
        s = s.replace("threading.Thread(target=ouvrir_tunnel, daemon=True).start()", "", 1)
        if os.environ.get("TEMPERATURE_LOT"):   # 25/11/2026 : essai de température (0,75 par défaut)
            s = s.replace("temperature=0.75", "temperature=" + os.environ["TEMPERATURE_LOT"])
        s = s.replace('def annoncer(etat, **extra):\n', 'def annoncer(etat, **extra):\n    return\n', 1)
        coupe = s.index("# ── 4. Serveur HTTP ──")
        b64 = base64.b64encode(json.dumps(taches, ensure_ascii=False).encode("utf-8")).decode()
        s = s[:coupe] + LOT.replace("__TACHES_B64__", b64)
        assert "ouvrir_tunnel, daemon" not in s and "uvicorn.run" not in s
        (d / "serveur.py").write_text(s, encoding="utf-8")
        print(len(taches), "taches,", sum(len(v) for _, v in items), "car. ; kernel", meta["id"], meta["kernel_sources"])
        print(kaggle("kernels", "push", "-p", str(d), "-t", str(4 * 3600)))
    finally:
        shutil.rmtree(d, ignore_errors=True)


def recuperer():
    d = tempfile.mkdtemp(prefix="kaggle_lot_sortie_")
    print(kaggle("kernels", "output", f"{U}/{KERNEL}", "-p", d, timeout=1800)[-300:])
    rap = json.load(open(f"{d}/rapport.json", encoding="utf-8"))
    n = 0
    for cle, r in rap.items():
        src = f"{d}/voix/{cle}.wav"
        if not os.path.isfile(src):
            continue
        if cle.startswith("cache/"):   # cache vocal du backend (phrases du tableau)
            dest = f"/opt/moalim/backend/data/tts_cache/{cle[6:]}.wav"
            shutil.copyfile(src, dest)
            shutil.chown(dest, "moalim", "moalim")
            n += 1
            continue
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
        print("ok", cle, [x["reste"] for x in r["notes"]])
    print("POSEES DANS att_ :", n, "/", len(rap), "— sortie brute :", d)


from pathlib import Path
if __name__ == "__main__":
    c = sys.argv[1]
    if c == "pousser":
        pousser(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
    elif c == "statut":
        print(kaggle("kernels", "status", f"{U}/{KERNEL}"))
    elif c == "recuperer":
        recuperer()
