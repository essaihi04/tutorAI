"""Les pistes à dire du CÂBLAGE DU LABO (10 décembre 2026), et leur pose.

À la fin de l'explication (une seule diapositive par manip), le tuteur annonce qu'il y a une manip au labo, ce qu'on y
fait, et montre le bouton (components/course/ManipDuLabo.tsx) : `invitation.parole` de chaque lien de backend/data/labo_cablage.json.
Chaque piste : (dossier, id, texte, poser(url, duree_ms, hash, version)), comme `pistes_cours.pistes`.
  invitations : <manip>__<cours>  (ex. physique-rc__phys_ch6_dipole_RC)

Usage :
  python -X utf8 scripts/voix/pistes_labo.py liste            -> liste du lot sans tunnel (stdout, JSON)
  python -X utf8 scripts/voix/pistes_labo.py controle         -> règles d'écriture de la voix (nombres, termes, longueur)
  python -X utf8 scripts/voix/pistes_labo.py poser VERSION    -> WAV du VPS (att_labo_cablage/invitations/<piste>.wav)
        convertis en MP3 dans frontend/public/media/audio/labo_cablage/invitations/, `invitation.audio` posé.
Voix : Bodi v8.1, lot sans tunnel (jamais le kernel à tunnel).
"""
import hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
FICHIER = RACINE / "backend" / "data" / "labo_cablage.json"
LOT = "labo_cablage"
R = "/srv/corpus_v4/voix_lot"
H = lambda t: hashlib.sha256(t.encode("utf-8")).hexdigest()  # noqa: E731


def identifiant(lien):
    return f"{lien['manip'].removesuffix('.html')}__{lien['cours']}"


def _poser(inv):
    def f(url, ms, h, v):
        inv["audio"] = url
        inv["audio_hash"] = h
    return f


def pistes(doc):
    for lien in doc.get("liens") or []:
        inv = lien.get("invitation") or {}
        if (inv.get("parole") or "").strip():
            yield ("invitations", identifiant(lien), inv["parole"].strip(), _poser(inv))


def controle(doc):
    """Les règles de la voix : pas de chiffre ni de symbole (tout s'écrit en mots), pas de nombre darija collé à un mot
    français, pas de terme scientifique en lettres arabes connues, une à trois phrases courtes."""
    fautes = []
    colle = re.compile(r"(جوج|تلاتة|ربعة|خمسة|ستة|سبعة|تمنية|تسعود|عشرة)\s+[A-Za-zÀ-ÿ]")
    translit = re.compile(r"كوندونساتور|بوبين|أوسيلوسكوب|ميتوز|بيروفات|ليفور|دوزاج|بي اش")
    for _, i, t, _ in pistes(doc):
        if re.search(r"[0-9=/×·τλθσ₀-₉²]", t):
            fautes.append((i, "chiffre ou symbole : à écrire en mots"))
        if colle.search(t):
            fautes.append((i, "nombre darija collé à un mot français"))
        if translit.search(t):
            fautes.append((i, "terme scientifique en lettres arabes"))
        if len(t) > 260:
            fautes.append((i, f"trop long ({len(t)} caractères)"))
    return fautes


def poser(v):
    doc = json.loads(FICHIER.read_text(encoding="utf-8"))
    voulues = list(pistes(doc))
    T = Path(tempfile.mkdtemp())
    liste = "\n".join(f"att_{LOT}/{d}/{i}.wav\natt_{LOT}/{d}/cours.json" for d, i, _, _ in voulues)
    tar = subprocess.run(["ssh", "moalim-vps", f"cd {R} && sort -u | tar -cf - -T - 2>/dev/null"], input=liste.encode(), capture_output=True)
    subprocess.run(["tar", "-xf", "-", "-C", str(T)], input=tar.stdout)
    posees, refus = 0, []
    for d, i, texte, pose in voulues:
        wav = T / f"att_{LOT}" / d / f"{i}.wav"
        idx_f = wav.parent / "cours.json"
        idx = {x["id"]: x["hash"] for x in json.loads(idx_f.read_text(encoding="utf-8"))} if idx_f.is_file() else {}
        if not wav.is_file() or idx.get(i) != H(texte):
            refus.append(i)
            continue
        rel = f"media/audio/{LOT}/{d}/{i}_v{v}.mp3"
        dest = RACINE / "frontend" / "public" / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-ac", "1", "-codec:a", "libmp3lame", "-q:a", "5", str(dest)], check=True)
        pose("/" + rel, 0, H(texte), v)
        posees += 1
    FICHIER.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    subprocess.run(["rm", "-rf", str(T)])
    print(LOT, ":", posees, "posées en v%d" % v, "|", len(refus), "sans voix", refus[:8])


if __name__ == "__main__":
    doc = json.loads(FICHIER.read_text(encoding="utf-8"))
    if sys.argv[1] == "liste":
        print(json.dumps([{"cle": f"{LOT}/{d}/{i}", "texte": t, "cours": LOT} for d, i, t, _ in pistes(doc)], ensure_ascii=False))
    elif sys.argv[1] == "controle":
        f = controle(doc)
        print(len(list(pistes(doc))), "pistes |", len(f), "fautes")
        for x in f:
            print("  ", *x)
        sys.exit(1 if f else 0)
    elif sys.argv[1] == "poser":
        poser(int(sys.argv[2]))
