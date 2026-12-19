"""(VPS) Trouve les voix mal dites des cours en ligne de 2e Bac PC (19 décembre 2026).

Demande de l'utilisateur : « certains audios sont mal dits dans les cours, comment les détecter pour les régénérer avec
notre modèle » — seulement les cours de 2e Bac PC.

Pour chaque piste servie (diapositives, réactions, démonstrations, énoncés : pistes_cours.py), on prend le MP3 en ligne
(l'url posée dans le cours), on le transcrit avec MoulSot (/stt de la carte de voix, par le relais 127.0.0.1:8095), puis on
compare à ce que la voix devait dire (texte_parle.parle). Signes relevés :
  - couverture : part des mots attendus entendus ;
  - trou       : 3 mots attendus de suite ou plus, absents ;
  - fin coupée : aucun des 4 derniers mots attendus n'est entendu ;
  - répétition : un groupe de 3 mots entendu plus de fois qu'écrit (boucle du modèle) ;
  - nombres    : suite des nombres entendus ≠ suite écrite (un nombre écrit en arabe se dit en darija, en latin en français :
                 les deux sont ramenés au même mot, donc seule une valeur fausse ou oubliée compte ici) ;
  - débit      : caractères par seconde très loin de la médiane du cours (silence, boucle, phrase sautée) — ne dépend pas
                 de MoulSot.
Pas de Whisper (demande de l'utilisateur, 19/12). Les pistes douteuses passent ensuite par Gemini Hydrogen dans Google AI
Studio, par Chrome, une à la fois (ni API ni lot) : il écoute l'audio, le compare au texte et dit « juste » ou « faute ».
MoulSot se trompe lui aussi (« ln », mots rares, nombres) : il sert à CLASSER, pas à juger (règle du 06/12). La page
d'écoute range les pistes de la plus suspecte à la moins suspecte ; l'oreille de l'utilisateur décide.

Usage, sur le VPS (python du backend : httpx + num2words) :
  cd /opt/moalim && backend/.venv/bin/python scripts/voix/controler_voix_en_ligne.py transcrire [deck ...]
  backend/.venv/bin/python scripts/voix/controler_voix_en_ligne.py douteuses [SEUIL]  # risque ≥ 30 → douteuses.json
  backend/.venv/bin/python scripts/voix/controler_voix_en_ligne.py causes             # où le modèle se trompe → causes.md
  backend/.venv/bin/python scripts/voix/controler_voix_en_ligne.py page [N]      # N pistes les plus suspectes (150)
Dossier de travail : /srv/controle_voix (transcriptions gardées : on peut relancer, seules les nouvelles pistes passent).
La page exporte la liste cochée au format {"<deck>/<type>/<id>": texte} (celui de lot_tcf_vllm.py) pour refaire les voix
en un seul lot vLLM."""
import html, json, os, re, statistics, sys, time, unicodedata
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
from pathlib import Path

# copie hors du dépôt (ex. /srv/controle_voix) : MOALIM=/opt/moalim donne le dépôt à lire
RACINE = Path(os.environ.get("MOALIM") or Path(__file__).resolve().parents[2])
sys.path[:0] = [str(RACINE / "scripts/voix"), str(RACINE / "backend/kaggle_tts")]
from pistes_cours import pistes          # noqa: E402
from texte_parle import parle            # noqa: E402

COURS = RACINE / "backend/data/courses"
MEDIA = Path("/var/www/moalim")
TRAVAIL = Path(os.environ.get("CONTROLE_VOIX", "/srv/controle_voix"))
RELAIS = os.environ.get("RELAIS_VOIX", "http://127.0.0.1:8095")
SITE = "https://moalim.online"
# Cours de 2e Bac PC servis aux élèves : ondes = phys_ch1_waves_exemple (remplace_la_base), puis phys_ch2 … ch13.
# (chem_ch1_kinetics_course_v1, phys_ch1_waves_course_v1 et _mixed_script_v3 sont d'anciennes versions.)
DECKS_2BAC_PC = ["phys_ch1_waves_exemple"] + [f.stem for f in sorted(COURS.glob("phys_ch*.json"))
                                              if f.stem.split("_")[1][2:].isdigit() and f.stem.split("_")[1] != "ch1"]
MORCEAU_S = 30          # au-delà de ~50 s MoulSot écourte sa transcription (fausses « fins coupées », essai RC du 19/12)


# ── où est la voix servie de chaque piste ───────────────────────────────────────────────────────────────────────
def url_servie(poser):
    """La fonction « poser » de pistes_cours garde l'objet de la piste dans sa fermeture : on y lit l'url posée."""
    for c in poser.__closure__ or ():
        o = c.cell_contents
        if not isinstance(o, dict):
            continue
        a = o.get("audio")
        if isinstance(a, dict) and isinstance(a.get("mixed"), dict):
            return a["mixed"].get("url")
        if poser.__qualname__.startswith("_enonce"):
            return o.get("enonce_audio")
        if isinstance(a, str):
            return a
    return None


def toutes_les_pistes(decks):
    for deck in decks:
        m = json.load(open(COURS / f"{deck}.json", encoding="utf-8"))
        for typ, ident, texte, poser in pistes(m):
            url = url_servie(poser)
            if url and url.startswith("/media/"):
                yield {"cle": f"{deck}/{typ}/{ident}", "deck": deck, "type": typ, "id": ident, "texte": texte,
                       "url": url.split("?")[0]}


# ── transcription MoulSot ───────────────────────────────────────────────────────────────────────────────────────
def jeton():
    return json.load(open("/root/vllm_essai/vast_conf.json"))["jeton"]


_BR = {1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],      # MPEG-1 couche III (kbit/s)
       2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]}          # MPEG-2 / 2.5
_SR = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def trames(octets):
    """Trames MP3 (couche III) : [(position en octets, début en s)] et durée totale — sans ffmpeg (absent du VPS)."""
    i, t, out = 0, 0.0, []
    if octets[:3] == b"ID3":
        i = 10 + ((octets[6] & 127) << 21 | (octets[7] & 127) << 14 | (octets[8] & 127) << 7 | (octets[9] & 127))
    n = len(octets)
    while i + 4 <= n:
        h = octets[i:i + 4]
        v, br, sr = (h[1] >> 3) & 3, h[2] >> 4, (h[2] >> 2) & 3
        if h[0] != 0xFF or (h[1] & 0xE0) != 0xE0 or v == 1 or ((h[1] >> 1) & 3) != 1 or br in (0, 15) or sr == 3:
            i += 1          # pas une entête : on cherche la suivante
            continue
        rate = _SR[v][sr]
        ech = 1152 if v == 3 else 576
        taille = (144 if v == 3 else 72) * _BR[1 if v == 3 else 2][br] * 1000 // rate + ((h[2] >> 1) & 1)
        out.append((i, t))
        t += ech / rate
        i += taille
    return out, t


def morceaux(octets):
    """Le /stt ne lit que 60 s : un MP3 plus long est coupé en morceaux de MORCEAU_S, sur des bords de trame."""
    tr, d = trames(octets)
    if d <= MORCEAU_S + 3:
        return [octets], d
    bords = [0]
    for pos, t in tr:
        if t >= len(bords) * MORCEAU_S:
            bords.append(pos)
    bords.append(len(octets))
    return [octets[a:b] for a, b in zip(bords, bords[1:]) if b - a > 2000], d


def stt(client, H, octets):
    for essai in range(60):         # carte en veille : le relais répond 503 pendant le réveil (~1 min), MoulSot après
        try:
            r = client.post(RELAIS + "/stt", params={"langue": "mixed"}, content=octets, headers=H, timeout=120)
            if r.status_code == 200:
                return r.json()["texte"]
            if r.status_code == 422:
                return ""
            if essai % 6 == 0:
                print("  stt", r.status_code, r.text[:80], flush=True)
        except Exception as e:  # noqa: BLE001
            if essai % 6 == 0:
                print("  stt", repr(e)[:80], flush=True)
        time.sleep(5)
    return None


def transcrire(decks):
    import httpx
    TRAVAIL.mkdir(parents=True, exist_ok=True)
    fichier = TRAVAIL / "transcriptions.json"
    deja = json.load(open(fichier, encoding="utf-8")) if fichier.exists() else {}
    P = [p for p in toutes_les_pistes(decks) if deja.get(p["cle"], {}).get("url") != p["url"]]
    print(f"{len(P)} pistes à transcrire ({len(deja)} déjà faites) dans {len(decks)} cours", flush=True)
    H = {"Authorization": "Bearer " + jeton()}
    client = httpx.Client()
    t0, fait = time.time(), [0]

    def une(p):
        f = MEDIA / p["url"].lstrip("/")
        if not f.exists():
            p.update(stt=None, duree=0, absent=True)
            return p
        parts, d = morceaux(f.read_bytes())
        textes = [stt(client, H, o) for o in parts]
        p.update(stt=None if None in textes else " ".join(textes), duree=round(d, 2))
        return p

    # MoulSot tourne dans UN processus sur la carte (une demande à la fois, ~8x le temps réel) et le /stt abandonne
    # après 30 s d'attente : 3 demandes en parallèle gardent la file pleine sans dépasser ce délai.
    with ThreadPoolExecutor(3) as ex:
        for p in ex.map(une, P):
            if p.get("stt") is not None or p.get("absent"):
                deja[p["cle"]] = p
            fait[0] += 1
            if fait[0] % 50 == 0:
                print(f"  {fait[0]}/{len(P)} en {time.time() - t0:.0f} s", flush=True)
                json.dump(deja, open(fichier, "w", encoding="utf-8"), ensure_ascii=False)
    json.dump(deja, open(fichier, "w", encoding="utf-8"), ensure_ascii=False)
    manque = sum(1 for p in P if p.get("stt") is None and not p.get("absent"))
    print(f"FIN en {time.time() - t0:.0f} s ; sans transcription : {manque}", flush=True)


# ── comparaison ─────────────────────────────────────────────────────────────────────────────────────────────────
# Même forme des deux côtés (texte et MoulSot écrivent différemment le même son) : hamza, ta marbouta, et ث ذ ظ que
# MoulSot écrit à la façon de l'arabe classique (« الثاني » pour « التاني »).
_AR = str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي", "ـ": None,
                     "ث": "ت", "ذ": "د", "ظ": "ض"})
_NB = set("zero un une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt "
          "trente quarante cinquante soixante cent cents mille million millions virgule".split())
_AR_FR = {"واحد": "un", "وحده": "un", "جوج": "deux", "زوج": "deux", "اثنين": "deux", "تلاته": "trois", "ثلاثه": "trois",
          "ربعه": "quatre", "اربعه": "quatre", "خمسه": "cinq", "سته": "six", "سبعه": "sept", "تمنيه": "huit",
          "ثمانيه": "huit", "تسعه": "neuf", "عشره": "dix", "حداش": "onze", "طناش": "douze", "تلطاش": "treize",
          "ربعطاش": "quatorze", "خمسطاش": "quinze", "سطاش": "seize", "عشرين": "vingt", "تلاتين": "trente",
          "ربعين": "quarante", "خمسين": "cinquante", "ستين": "soixante", "ميه": "cent", "ميا": "cent", "مائه": "cent",
          "الف": "mille", "صفر": "zero"}


def chiffres_en_mots(x):
    from num2words import num2words
    x = str(x).replace("%", " pour cent ")
    x = re.sub(r"(?<=\d)[,.](?=\d)", " virgule ", x)
    return re.sub(r"\d+", lambda m: " " + num2words(int(m.group()), lang="fr") + " ", x)


def mots(x):
    x = chiffres_en_mots(x).lower().translate(_AR)
    x = "".join(c for c in unicodedata.normalize("NFD", x) if unicodedata.category(c) != "Mn")
    out = []
    for w in re.findall(r"[a-z]+|[ء-ي]+", x.replace("-", " ").replace("'", " ")):
        if w == "de":
            out.append("d")                 # « dé q sur dé t » écrit, « d q sur d t » entendu
        elif re.fullmatch(r"[b-df-hj-np-tv-xz]{2,4}", w):
            out.extend(w)                   # sigles et grandeurs collés : « RC » = « R C », « dq » = « d q »
        else:
            out.append(w)
    return out


def nombres(ms):
    # « un / une » sont presque toujours l'article : on ne les compte pas
    return [w for w in (_AR_FR.get(w, w) for w in ms) if w in _NB and w not in ("un", "une")]


def repetitions(attendu, entendu, n=3, ecart=6):
    """Boucle du modèle : un groupe de n mots entendu deux fois À LA SUITE (débuts à moins de `ecart` mots), plus souvent
    qu'écrit. Un groupe qui revient loin dans la piste est une reprise normale du texte, pas une boucle."""
    def positions(ms):
        c = {}
        for k in range(len(ms) - n + 1):
            c.setdefault(tuple(ms[k:k + n]), []).append(k)
        return c
    a, e = positions(attendu), positions(entendu)
    colle = "".join(attendu)
    out = []
    for g, ks in e.items():
        proches = sum(1 for x, y in zip(ks, ks[1:]) if y - x < ecart)
        ecrit = sum(1 for x, y in zip(a.get(g, []), a.get(g, [])[1:]) if y - x < ecart)
        if proches > ecrit and len(ks) > max(len(a.get(g, [])), colle.count("".join(g))):
            out.append(" ".join(g))
    return out


def noter(p, debit_median):
    att, ent = mots(parle(p["texte"])), mots(p["stt"] or "")
    sm = SequenceMatcher(None, att, ent, autojunk=False)
    vu = [False] * len(att)
    for b in sm.get_matching_blocks():
        for k in range(b.a, b.a + b.size):
            vu[k] = True
    trous, k = [], 0
    while k < len(att):
        if not vu[k]:
            j = k
            while j < len(att) and not vu[j]:
                j += 1
            if j - k >= 3:
                trous.append(" ".join(att[k:j]))
            k = j
        else:
            k += 1
    couverture = sum(vu) / max(1, len(att))
    fin = len(att) >= 6 and not any(vu[-4:])
    rep = repetitions(att, ent)
    na, ne = nombres(att), nombres(ent)
    faute_nb = na != ne
    # règle « tel qu'écrit » : un nombre écrit en français (lettres latines) se dit en français
    lat_a = [w for w in att if w in _NB and w not in ("un", "une")]
    lat_e = [w for w in ent if w in _NB and w not in ("un", "une")]
    darija = len(lat_e) < len(lat_a) and any(w in _AR_FR for w in ent) and not any(w in _AR_FR for w in att)
    debit = len(parle(p["texte"])) / p["duree"] if p["duree"] else 0
    ecart = debit / debit_median if debit_median and debit else 1
    debit_bizarre = ecart < 0.6 or ecart > 1.6
    risque = (100 * (1 - couverture) + 12 * len(trous) + 25 * fin + 20 * min(3, len(rep))
              + (10 if faute_nb else 0) + (15 if darija else 0) + (20 if debit_bizarre else 0))
    signes = []
    if fin:
        signes.append("fin coupée")
    if trous:
        signes.append("trou : « " + " | ".join(trous[:3]) + " »")
    if rep:
        signes.append("répète : « " + " | ".join(rep[:3]) + " »")
    if faute_nb:
        signes.append(f"nombres écrits {' '.join(na) or '—'} / entendus {' '.join(ne) or '—'}")
    if darija:
        signes.append("nombre écrit en français mais dit en darija")
    if debit_bizarre:
        signes.append(f"débit {ecart:.1f}× la médiane du cours " + ("(trop lent : silence ou boucle ?)" if ecart < 1
                                                                       else "(trop rapide : phrase sautée ?)"))
    return dict(p, couverture=round(couverture, 2), risque=round(risque, 1), signes=signes)


def classer():
    T = json.load(open(TRAVAIL / "transcriptions.json", encoding="utf-8"))
    P = [p for p in T.values() if p.get("stt") is not None and p.get("duree")]
    absents = [p["cle"] for p in T.values() if p.get("absent")]
    med = {}
    for p in P:
        med.setdefault(p["deck"], []).append(len(parle(p["texte"])) / p["duree"])
    med = {d: statistics.median(v) for d, v in med.items()}
    R = sorted((noter(p, med[p["deck"]]) for p in P), key=lambda r: -r["risque"])
    G = json.load(open(TRAVAIL / "gemini.json", encoding="utf-8")) if (TRAVAIL / "gemini.json").exists() else {}
    for r in R:
        g = G.get(r["cle"])
        if g and g.get("url") == r["url"]:
            r["gemini"] = g
    json.dump(R, open(TRAVAIL / "rapport.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return R, absents


# ── 2e passe : les pistes douteuses écoutées par Gemini Hydrogen (Google AI Studio) ─────────────────────────────────
# Demande de l'utilisateur (19/12) : MoulSot pour tout, Gemini Hydrogen seulement pour les pistes douteuses ; pas de Whisper.
# Consigne donnée à Gemini Hydrogen dans AI Studio, avec l'audio de la piste (une piste à la fois, dans Chrome).
CONSIGNE = """Tu écoutes la voix d'un professeur marocain qui parle en darija (écrite en lettres arabes) mêlée de français
(écrit en lettres latines). Voici le texte qu'il devait dire, tel qu'écrit :
<<<{texte}>>>
Règle de lecture : un mot ou un nombre écrit en lettres latines se dit en français ; écrit en lettres arabes, il se dit en
darija. Écoute l'audio en entier et compare-le au texte. Une faute, c'est : un mot mal prononcé ou remplacé par un autre,
un mot ou un morceau de phrase oublié, un mot répété ou une boucle, une fin coupée, un nombre faux ou dit dans l'autre
langue, un son étrange (bruit, voix qui déraille, long silence). Un léger accent n'est pas une faute.
Commence ta réponse par l'identifiant {cle}, puis réponds en JSON : {{"verdict": "juste" ou "faute",
"fautes": [{{"attendu": "...", "entendu": "...", "type": "prononciation|oubli|repetition|fin_coupee|nombre|son"}}]}}"""


def douteuses(seuil):
    """Liste des pistes douteuses (risque MoulSot ≥ seuil) pour Gemini Hydrogen dans AI Studio, par Chrome, SANS API ni lot
    (demande de l'utilisateur, 19/12) : une piste à la fois, son audio + sa consigne. Les verdicts relevés vont dans
    gemini.json {cle: {verdict, fautes, url, modele}} ; la page les lit. L'identifiant demandé en tête de la réponse sert
    à vérifier que chaque verdict est rangé sous la bonne piste (réponses décalées du 02/12)."""
    R, _ = classer()
    G = json.load(open(TRAVAIL / "gemini.json", encoding="utf-8")) if (TRAVAIL / "gemini.json").exists() else {}
    D = [{"cle": r["cle"], "url": SITE + r["url"], "texte": r["texte"], "risque": r["risque"], "signes": r["signes"],
          "consigne": CONSIGNE.format(texte=r["texte"], cle=r["cle"])}
         for r in R if r["risque"] >= seuil and G.get(r["cle"], {}).get("url") != r["url"]]
    json.dump(D, open(TRAVAIL / "douteuses.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(D)} pistes douteuses (risque ≥ {seuil}) sans verdict Gemini → {TRAVAIL / 'douteuses.json'}")


# ── où le modèle hallucine : causes communes des fautes (demande de l'utilisateur, 19/12) ───────────────────────────
# But : des règles pour le tuteur en direct et les cours à venir (texte_parle.py, verifier_phrases_v8.py).
# Chaque mot attendu est « raté » s'il n'est pas retrouvé dans ce que MoulSot entend. MoulSot rate aussi des mots bien
# dits : on compare donc des TAUX entre groupes (mot rare / courant, début / fin de phrase…), pas des cas isolés.
def _frequences():
    F = json.load(open(RACINE / "backend/data/voix/frequences_voix_v8.json", encoding="utf-8"))["mots"]
    PRE = ("وال", "فال", "بال", "لل", "ال", "و", "ف", "ب", "ل")

    def freq(w):
        if re.match(r"[ء-ي]", w):
            return max([F.get(w, 0)] + [F.get(w[len(x):], 0) for x in PRE if w.startswith(x) and len(w) - len(x) >= 2])
        return F.get(w, 0)
    return freq


def causes():
    R, _ = classer()
    freq = _frequences()
    groupes, mots_rates, pistes_g = {}, {}, {}

    def compte(g, rate):
        a = groupes.setdefault(g, [0, 0])
        a[0] += 1
        a[1] += rate

    for r in R:
        dit = parle(r["texte"])
        phrases = [mots(x) for x in re.split(r"[.!?؟]+", dit) if mots(x)]
        att = [(w, k, len(ph), j) for j, ph in enumerate(phrases) for k, w in enumerate(ph)]
        ent = mots(r["stt"] or "")
        sm = SequenceMatcher(None, [w for w, *_ in att], ent, autojunk=False)
        vu = [False] * len(att)
        for b in sm.get_matching_blocks():
            for k in range(b.a, b.a + b.size):
                vu[k] = True
        for (w, k, n, j), v in zip(att, vu):
            rate = 0 if v else 1
            f = freq(w)
            compte("mot rare (vu < 3 fois à l'entraînement v8)" if f < 3 else
                   "mot peu vu (3 à 20 fois)" if f <= 20 else "mot courant (> 20 fois)", rate)
            compte("mot français" if re.match(r"[a-z]", w) else "mot darija", rate)
            if w in _NB:
                compte("nombre", rate)
            compte("phrase de plus de 30 mots" if n > 30 else "phrase de 16 à 30 mots" if n > 15
                   else "phrase de 15 mots ou moins", rate)
            compte("dans les 3 derniers mots de la piste" if j == len(phrases) - 1 and k >= n - 3 else "ailleurs", rate)
            m = mots_rates.setdefault(w, [0, 0, f])
            m[0] += 1
            m[1] += rate
        # niveau piste : longueur et signes
        lg = len(dit)
        cl = "piste > 600 car." if lg > 600 else "piste 300-600 car." if lg > 300 else "piste < 300 car."
        a = pistes_g.setdefault(cl, [0, 0, 0, 0])
        a[0] += 1
        a[1] += r["risque"] >= 30
        a[2] += any(x.startswith("répète") for x in r["signes"])
        a[3] += any(x.startswith("fin coupée") for x in r["signes"])
        for f in ((r.get("gemini") or {}).get("fautes") or []):
            t = "Gemini : " + (f.get("type") or "?")
            a2 = pistes_g.setdefault(t, [0, 0, 0, 0])
            a2[0] += 1
    L = ["# Où la voix se trompe — cours de 2e Bac PC", "",
         f"{len(R)} pistes. Taux = part des mots attendus que MoulSot ne retrouve pas (MoulSot rate aussi des mots bien dits :",
         "c'est l'écart entre groupes qui compte).", "", "| groupe | mots | ratés |", "|---|---:|---:|"]
    for g, (n, k) in sorted(groupes.items(), key=lambda x: -x[1][1] / max(1, x[1][0])):
        L.append(f"| {g} | {n} | {100 * k / max(1, n):.1f} % |")
    L += ["", "| pistes | nombre | douteuses (risque ≥ 30) | répétitions | fins coupées |", "|---|---:|---:|---:|---:|"]
    for g, (n, d, rp, fc) in sorted(pistes_g.items()):
        L.append(f"| {g} | {n} | {d} | {rp} | {fc} |")
    pires = sorted(((k / n, n, w, f) for w, (n, k, f) in mots_rates.items() if n >= 5 and k / n >= 0.5), reverse=True)
    L += ["", "## Mots le plus souvent ratés (vus 5 fois ou plus dans les cours, ratés au moins 1 fois sur 2)",
          "Candidats à une règle de prononciation (texte_parle.py) ou à un mot plus courant :", "",
          ]
    for titre, garder in (("Mots français", lambda w: re.match(r"[a-z]", w)),
                          ("Mots darija", lambda w: not re.match(r"[a-z]", w))):
        L += ["", f"### {titre}", "", "| mot | dit dans les cours | raté | vu à l'entraînement |", "|---|---:|---:|---:|"]
        for t, n, w, f in [x for x in pires if garder(x[2])][:60]:
            L.append(f"| {w} | {n} | {100 * t:.0f} % | {f} |")
    # mots darija signalés par Gemini Hydrogen (pistes douteuses écoutées dans AI Studio)
    gd = {}
    for r in R:
        for f in ((r.get("gemini") or {}).get("fautes") or []):
            a = (f.get("attendu") or "").strip()
            if a and re.search(r"[ء-ي]", a):
                gd.setdefault(a, []).append(f.get("entendu") or "")
    if gd:
        L += ["", "### Mots darija mal dits selon Gemini", "", "| attendu | fois | entendu |", "|---|---:|---|"]
        for a, e in sorted(gd.items(), key=lambda x: -len(x[1]))[:60]:
            L.append(f"| {a} | {len(e)} | {' / '.join(sorted(set(e))[:3])} |")
    out = TRAVAIL / "causes.md"
    out.write_text("\n".join(L) + "\n", encoding="utf-8")
    json.dump({"groupes": groupes, "pistes": pistes_g, "mots": {w: v for _, _, w, _ in pires for v in [mots_rates[w]]}},
              open(TRAVAIL / "causes.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\n".join(L[:40]))
    print("…", out)


def ordre(r):
    """Gemini dit « faute » → en haut ; Gemini dit « juste » → en bas ; sinon le risque MoulSot."""
    v = (r.get("gemini") or {}).get("verdict")
    return (0 if v == "faute" else 2 if v == "juste" else 1, -r["risque"])


def avis_gemini(r):
    g = r.get("gemini")
    if not g:
        return ""
    if g.get("verdict") == "juste":
        return '<b class="ok">Gemini : juste</b><br>'
    f = "; ".join(f"{x.get('type', '')} : « {x.get('attendu', '')} » → « {x.get('entendu', '')} »" for x in g.get("fautes") or [])
    return f'<b>Gemini : faute</b><br>{html.escape(f)}<br>'


def page(n):
    R, absents = classer()
    R = sorted(R, key=ordre)
    par_deck = {}
    for r in R[:n]:
        par_deck[r["deck"]] = par_deck.get(r["deck"], 0) + 1
    lignes = []
    for i, r in enumerate(R[:n], 1):
        c = html.escape(r["cle"])
        lignes.append(
            f'<tr data-cle="{c}"><td>{i}<br><input type="checkbox" class="ko" title="à refaire"></td>'
            f'<td><small>{c}</small><br><audio controls preload="none" src="{SITE}{html.escape(r["url"])}"></audio>'
            f'<br><small>{r["duree"]:.0f} s · risque {r["risque"]:.0f} · entendu {100 * r["couverture"]:.0f} %</small></td>'
            f'<td dir="auto">{html.escape(r["texte"])}</td><td dir="auto" class="h">{html.escape(r["stt"])}</td>'
            f'<td class="s">{avis_gemini(r)}{"<br>".join(html.escape(s) for s in r["signes"]) or "—"}'
            f'<br><input class="note" placeholder="ce qui est mal dit"></td></tr>')
    textes = json.dumps({r["cle"]: r["texte"] for r in R[:n]}, ensure_ascii=False).replace("</", "<\\/")
    resume = ", ".join(f"{d} {k}" for d, k in sorted(par_deck.items()))
    out = TRAVAIL / "ecoute_voix_2bac_pc.html"
    out.write_text(f'''<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Voix à écouter — 2e Bac PC</title><style>
:root{{--bg:#fff;--fg:#1d1d1f;--mut:#666;--li:#e5e5e5;--ko:#c62828;--ac:#0b57d0}}
@media (prefers-color-scheme:dark){{:root{{--bg:#16171a;--fg:#eee;--mut:#9a9a9a;--li:#333;--ko:#ff6b6b;--ac:#8ab4f8}}}}
body{{background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,sans-serif;margin:16px;max-width:1400px}}
table{{border-collapse:collapse;width:100%}}th{{text-align:left;color:var(--mut);font-weight:500}}
td{{border-top:1px solid var(--li);padding:8px;vertical-align:top}}td:nth-child(3),td:nth-child(4){{max-width:360px}}
.h,small{{color:var(--mut)}}.s{{color:var(--ko);max-width:280px}}.ok{{color:#1a7f37}}audio{{width:230px}}
tr.coche{{background:color-mix(in srgb,var(--ko) 10%,transparent)}}input.note{{width:100%;margin-top:6px}}
#barre{{position:sticky;top:0;background:var(--bg);padding:8px 0;border-bottom:1px solid var(--li);z-index:1}}
button{{font:inherit;padding:6px 14px;border-radius:8px;border:1px solid var(--ac);background:var(--ac);color:var(--bg);cursor:pointer}}
</style></head><body>
<h1>Voix à écouter — cours de 2e Bac PC</h1>
<p>{len(R)} pistes transcrites par MoulSot et comparées au texte ; voici les {min(n, len(R))} plus suspectes, de la pire à la
moins suspecte ({html.escape(resume)}). MoulSot se trompe lui aussi : c'est votre écoute qui décide. Cochez les pistes mal
dites, notez ce qui est faux, puis « Exporter » : le fichier sert à les refaire avec la voix v8.1 en un seul lot.
{f"<br><b>{len(absents)} pistes sans fichier audio sur le serveur.</b>" if absents else ""}</p>
<div id="barre"><button id="exp">Exporter les pistes cochées</button> <span id="nb">0 cochée</span></div>
<table><tr><th>#</th><th>piste</th><th>texte du cours</th><th>MoulSot entend</th><th>Gemini / signes</th></tr>{"".join(lignes)}</table>
<script>
const T={textes};const K="ecoute_voix_2bac_pc";const S=JSON.parse(localStorage.getItem(K)||"{{}}");
const maj=()=>{{const n=document.querySelectorAll("input.ko:checked").length;document.getElementById("nb").textContent=n+(n>1?" cochées":" cochée");}};
document.querySelectorAll("tr[data-cle]").forEach(tr=>{{const c=tr.dataset.cle,b=tr.querySelector(".ko"),t=tr.querySelector(".note");
 if(S[c]){{b.checked=!!S[c].ko;t.value=S[c].note||"";tr.classList.toggle("coche",b.checked);}}
 const garde=()=>{{S[c]={{ko:b.checked,note:t.value}};localStorage.setItem(K,JSON.stringify(S));tr.classList.toggle("coche",b.checked);maj();}};
 b.onchange=garde;t.oninput=garde;}});maj();
document.getElementById("exp").onclick=()=>{{const L={{}},N={{}};for(const[c,v]of Object.entries(S))if(v.ko&&T[c]){{L[c]=T[c];if(v.note)N[c]=v.note;}}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({{liste:L,notes:N}},null,1)],{{type:"application/json"}}));
 a.download="voix_a_refaire_2bac_pc.json";a.click();}};
</script></body></html>''', encoding="utf-8")
    print(out, f"({min(n, len(R))} pistes sur {len(R)})")


if __name__ == "__main__":
    quoi = sys.argv[1] if len(sys.argv) > 1 else "transcrire"
    if quoi == "transcrire":
        transcrire(sys.argv[2:] or DECKS_2BAC_PC)
    elif quoi == "douteuses":
        douteuses(float(sys.argv[2]) if len(sys.argv) > 2 else 30)
    elif quoi == "causes":
        causes()
    elif quoi == "page":
        page(int(sys.argv[2]) if len(sys.argv) > 2 else 150)
    else:
        sys.exit(__doc__)
