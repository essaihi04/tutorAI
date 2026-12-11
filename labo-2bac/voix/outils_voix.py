"""Voix « Bodi » des démonstrations du labo : liste à générer, puis pose des MP3.

Les textes sont dans labo-2bac/voix/<manip>.json (un fichier par manip : id, etape, k = nom de l'étape de la démo,
texte en darija avec les mots techniques, nombres et formules en français, sens). L'audio est généré hors du dépôt
avec le lot Bodi habituel (skill voix-du-cours §3 : lot sans tunnel, Kaggle ou Colab), puis posé ici.

    python -I labo-2bac/voix/outils_voix.py lot [manip…] > lot_labo.json
        liste [{cle: "labo/<manip>/<id>", texte, cours: "labo"}] des phrases qui n'ont pas encore d'audio à jour
        (à donner à lot_sans_tunnel.py / construire_colab.py).
    python -I labo-2bac/voix/outils_voix.py poser <dossier des WAV ou MP3>
        <dossier>/<manip>/<id>.wav (ou .mp3, ou labo/<manip>/<id>.wav) -> labo-2bac/audio/<manip>/<id>.mp3 (64 kb/s,
        ffmpeg), et le fichier de voix reçoit mp3 + mp3_texte (empreinte du texte). Si le texte change ensuite,
        l'empreinte ne correspond plus : la page publiée revient au sous-titre jusqu'à la nouvelle génération.
    python -I labo-2bac/voix/outils_voix.py fiches
        (11/12/2026) recopie dans chaque fichier de voix les phrases dites par la fiche (labo-2bac/fiches/<manip>.json) :
        présentation à l'ouverture, principe, utilité, essentiel, énoncé et explication de chaque question de l'évaluation,
        avec un `role` (et `q` pour une question). Ids stables ; un texte changé perd son MP3 jusqu'à la prochaine génération.
    python -I labo-2bac/voix/outils_voix.py verifier
        contrôle les règles d'écriture (pas de chiffre ni de symbole, pas de mot mi-arabe mi-latin, ids uniques).

Ensuite : python -I scripts/publier_labo.py labo-2bac (copie les MP3 dans frontend/public/labo/audio/).
"""
from __future__ import annotations

import hashlib
import io
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
AUDIO = ICI.parent / "audio"


def empreinte(texte: str) -> str:  # même calcul que scripts/publier_labo.py
    return hashlib.sha1(texte.strip().encode("utf-8")).hexdigest()[:12]


ROLES_FICHE = (("presentation", "presentation_dit", "presentation"), ("principe", "principe_dit", "principe"),
               ("utilite", "utilite_dit", "utilite"), ("essentiel", "essentiel_dit", None))


def fiches() -> None:
    n = 0
    for p in fichiers([]):
        f = ICI.parent / "fiches" / f"{p.stem}.json"
        if not f.is_file():
            continue
        fi, d = lire(f), lire(p)
        voulues = []
        for r, cle, sens in ROLES_FICHE:
            if (fi.get(cle) or "").strip():
                voulues.append({"id": f"{p.stem}_{r}", "role": r, "texte": fi[cle].strip(),
                                "sens": fi.get(sens) if sens else " ".join(fi.get("essentiel") or [])})
        for i, x in enumerate(fi.get("evaluation") or []):
            if (x.get("enonce_dit") or "").strip():
                voulues.append({"id": f"{p.stem}_q{i + 1}e", "role": "eval_enonce", "q": i, "texte": x["enonce_dit"].strip(), "sens": x.get("q", "")})
            if (x.get("explication_dit") or "").strip():
                voulues.append({"id": f"{p.stem}_q{i + 1}x", "role": "eval_explication", "q": i, "texte": x["explication_dit"].strip(), "sens": x.get("explication", "")})
        avant = {ph["id"]: ph for ph in d["phrases"] if ph.get("role")}
        for v in voulues:
            a = avant.get(v["id"])
            if a and a.get("mp3") and a.get("mp3_texte") == empreinte(v["texte"]):
                v["mp3"], v["mp3_texte"] = a["mp3"], a["mp3_texte"]
        d["phrases"] = [ph for ph in d["phrases"] if not ph.get("role")] + voulues
        ecrire(p, d)
        n += len(voulues)
    print(f"{n} phrases de fiche recopiées")


def fichiers(noms: list[str]) -> list[Path]:
    tous = sorted(p for p in ICI.glob("*.json"))
    return [p for p in tous if not noms or p.stem in noms]


def lire(p: Path) -> dict:
    return json.loads(io.open(p, encoding="utf-8").read())


def ecrire(p: Path, d: dict) -> None:
    io.open(p, "w", encoding="utf-8", newline="\n").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")


def lot(noms: list[str]) -> None:
    out = []
    for p in fichiers(noms):
        for ph in lire(p)["phrases"]:
            if ph.get("mp3") and ph.get("mp3_texte") == empreinte(ph["texte"]) and (ICI.parent / ph["mp3"]).is_file():
                continue
            out.append({"cle": f"labo/{p.stem}/{ph['id']}", "texte": ph["texte"], "cours": "labo"})
    json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
    print(f"\n{len(out)} phrases à générer", file=sys.stderr)


def poser(dossier: Path) -> None:
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg introuvable")
    n = 0
    for p in fichiers([]):
        d = lire(p); change = False
        for ph in d["phrases"]:
            src = next((c for c in (dossier / p.stem / f"{ph['id']}.{e}" for e in ("wav", "mp3", "flac"))
                        if c.is_file()), None) or next((c for c in (dossier / "labo" / p.stem / f"{ph['id']}.{e}"
                                                                   for e in ("wav", "mp3", "flac")) if c.is_file()), None)
            if not src:
                continue
            dest = AUDIO / p.stem / f"{ph['id']}.mp3"
            dest.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-ac", "1", "-b:a", "64k", str(dest)], check=True)
            ph["mp3"] = f"audio/{p.stem}/{ph['id']}.mp3"; ph["mp3_texte"] = empreinte(ph["texte"]); change = True; n += 1
        if change:
            ecrire(p, d)
    print(f"{n} MP3 posés dans {AUDIO}")


AR = re.compile(r"[؀-ۿ]"); LAT = re.compile(r"[A-Za-zÀ-ÿ]")
INTERDIT = re.compile(r"[0-9=/×%°µ₀-₉⁰-⁹⁺⁻→<>*#_]")
DIACR = re.compile(r"[ً-ْ]")


def verifier() -> None:
    fautes = 0
    for p in fichiers([]):
        d = lire(p); ids = set()
        for ph in d["phrases"]:
            t = ph["texte"]
            pb = []
            if ph["id"] in ids: pb.append("id en double")
            ids.add(ph["id"])
            if INTERDIT.search(t): pb.append("chiffre ou symbole : " + "".join(sorted(set(INTERDIT.findall(t)))))
            if DIACR.search(t): pb.append("tashkil")
            for mot in re.findall(r"[^\s،,.;:!?«»()'’-]+", t):
                if AR.search(mot) and LAT.search(mot): pb.append("mot mi-arabe mi-latin : " + mot)
            if "إلا" in t: pb.append("« إلا » : écrire « يلا »")
            if "السخانة" in t or "سخانة" in t: pb.append("« السخانة » : écrire « الحرارة »")
            for m in pb:
                print(f"{p.stem}/{ph['id']} : {m}"); fautes += 1
    print(f"{fautes} problème(s)")
    sys.exit(1 if fautes else 0)


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in ("lot", "poser", "verifier", "fiches"):
        sys.exit(__doc__)
    if sys.argv[1] == "lot": lot(sys.argv[2:])
    elif sys.argv[1] == "poser": poser(Path(sys.argv[2]))
    elif sys.argv[1] == "fiches": fiches()
    else: verifier()
