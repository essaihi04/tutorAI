"""Phrases simples et déjà entraînées, avant de générer les voix d'une copie d'attente (4 décembre 2026).
Demande de l'utilisateur : générer les voix « avec des phrases simples, des phrases déjà entraînées ».
Pour chaque piste à mettre en voix (nouvelle ou au texte changé par rapport au cours servi), après l'écriture
de la voix (texte_parle.parle) :
  - MOT : un mot vu moins de 3 fois dans les textes d'entraînement de la voix v8
    (backend/data/voix/frequences_voix_v8.json) ET jamais dit dans un cours servi (donc jamais entendu dans une
    voix déjà acceptée). Remède : le mot courant des profs (fréquence ≥ 10), ou une tournure plus simple.
  - LONGUE : une phrase de plus de 30 mots (entre deux . ! ? ؟). Remède : la couper en phrases courtes.
Usage : python -X utf8 -I scripts/voix/verifier_phrases_v8.py [deck…] [-v]   (sans deck : toutes les copies)
Sortie 0 ; un résumé par cours, et le détail avec -v."""
import glob, json, os, re, sys
from pathlib import Path
ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[1]
sys.path[:0] = [str(ICI), str(RACINE / "backend/kaggle_tts")]
from pistes_cours import pistes
from texte_parle import parle

C = RACINE / "backend/data/courses"
F = json.load(open(RACINE / "backend/data/voix/frequences_voix_v8.json", encoding="utf-8"))["mots"]
MOT = re.compile(r"[ء-ي]+|[a-zà-ÿ'-]+")
PRE = ("وال", "فال", "بال", "لل", "ال", "و", "ف", "ب", "ل")
MAX_MOTS = 30


def freq(w):
    if re.match(r"[ء-ي]", w):
        return max([F.get(w, 0)] + [F.get(w[len(p):], 0) for p in PRE if w.startswith(p) and len(w) - len(p) >= 2])
    return F.get(re.sub(r"^(l|d|qu|n|s|j|c)'", "", w).strip("'-"), 0)


def mots_servis():
    vus = set()
    for f in glob.glob(str(C / "*.json")):
        if '"activities"' not in open(f, encoding="utf-8").read():
            continue
        for _, _, t, _ in pistes(json.load(open(f, encoding="utf-8"))):
            vus.update(MOT.findall(parle(t).lower()))
    return vus


def verifier(deck, vus, detail):
    servi = {(a, i): t for a, i, t, _ in pistes(json.load(open(C / f"{deck}.json", encoding="utf-8")))}
    textes = set(servi.values())
    n = defauts = 0
    for a, i, t, _ in pistes(json.load(open(C / "en_attente" / f"{deck}.json", encoding="utf-8"))):
        if servi.get((a, i)) == t or t in textes:
            continue
        n += 1
        p = parle(t)
        rares = sorted({w for w in MOT.findall(p.lower()) if len(w) > 1 and freq(w) < 3 and w not in vus})
        longues = [s.strip() for s in re.split(r"[.!?؟]", p) if len(s.split()) > MAX_MOTS]
        if rares or longues:
            defauts += 1
            if detail:
                print(f"  {a}/{i}" + (f"  MOT {', '.join(rares)}" if rares else "")
                      + (f"  LONGUE {len(longues)} ({max(len(s.split()) for s in longues)} mots)" if longues else ""))
    print(f"{deck}: {n} pistes à générer, {defauts} à simplifier")
    return defauts


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    decks = args or sorted(Path(p).stem for p in glob.glob(str(C / "en_attente/*.json")))
    vus = mots_servis()
    print("total à simplifier", sum(verifier(d, vus, "-v" in sys.argv) for d in decks))
