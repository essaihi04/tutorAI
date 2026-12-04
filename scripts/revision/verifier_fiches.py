"""Vérifie les fiches « révision » des cours (4 décembre 2026, plateforme de renforcement).

Décision de l'utilisateur (04/12/2026) : chaque chapitre a deux cours, **complet** et **révision** (l'essentiel de
l'essentiel). La révision est **tirée du complet** : on ne réécrit rien, on marque. Aucune écriture pendant le cours ;
à la fin, un **résumé à compléter** fait des lignes du cahier, où des mots-clés deviennent des trous.

La fiche d'un cours : backend/data/courses/revision/<id du cours>.json
  {
    "deck": "<id du cours>",
    "essentiels": ["<id de diapo>", ...],          # les diapos de la révision, dans l'ordre du cours
    "trous": {"<ligne exacte du cahier>": "<extrait exact de cette ligne, caché dans le résumé>", ...},
    "pieges": {"<mot caché>": ["<confusion classique>", ...], ...}   # facultatif : pièges de la banque de mots
  }
Elle vit à côté du cours, pas dedans : les copies d'attente qui remplaceront les cours servis la gardent.

Contrôles : chaque id existe ; l'ouverture et la fermeture sont gardées ; la révision garde 20 à 45 % des diapos ;
chaque ligne à trou existe dans le cahier d'un bloc ; l'extrait y figure une seule fois, sans être la ligne entière,
en 8 mots au plus ; aucune ligne de titre n'a de trou ; au moins un trou dans chaque bloc gardé par la révision.

Usage : python -X utf8 -I scripts/revision/verifier_fiches.py [--cours DOSSIER] [id…]
  --cours : dossier des cours (défaut backend/data/courses ; en_attente pour vérifier contre les copies d'attente)
Sortie 1 si une fiche a une erreur.
"""
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
FICHES = RACINE / "backend/data/courses/revision"
ROMAIN = re.compile(r"^\s*[IVXL]+\s*[.)\-–—]\s+")
NUMERO = re.compile(r"^\s*\d+\s*[.]\s+")
LETTRE = re.compile(r"^\s*[a-h]\)\s+")


def est_titre(ligne: str) -> bool:
    """Même règle que le lecteur (frontend/src/components/course/memoire/LignesCahier.tsx, formesCahier) : « I. … » ;
    « 1. … » ou « a) … » courts (70 caractères au plus) et sans « : suite » ; « 2. Définition : … » n'est pas un titre."""
    l = ligne.strip()
    if ROMAIN.match(l):
        return True
    for motif in (NUMERO, LETTRE):
        if motif.match(l) and len(l) <= 70 and not re.search(r"[:;]\s*\S", motif.sub("", l)):
            return True
    return False


def verifier(fiche: Path, dossier: Path) -> list[str]:
    f = json.loads(fiche.read_text(encoding="utf-8"))
    deck = f.get("deck") or fiche.stem
    chemin = dossier / f"{deck}.json"
    if not chemin.exists():
        return [f"cours introuvable : {chemin}"]
    d = json.loads(chemin.read_text(encoding="utf-8"))
    diapos = [s for a in d.get("activities", []) for s in a.get("slides", [])]
    ids = [s["id"] for s in diapos]
    err = []
    ess = f.get("essentiels") or []
    for i in ess:
        if i not in ids:
            err.append(f"diapo inconnue : {i}")
    if [i for i in ids if i in ess] != [i for i in ess if i in ids]:
        err.append("essentiels pas dans l'ordre du cours")
    for s in diapos:
        if (s.get("ouverture_cours") or s.get("fermeture_cours")) and s["id"] not in ess:
            err.append(f"ouverture/fermeture non gardée : {s['id']}")
    part = len(ess) / max(1, len(ids))
    if not 0.20 <= part <= 0.45:
        err.append(f"révision = {len(ess)}/{len(ids)} diapos ({part:.0%}) : viser 20 à 45 %")
    blocs = [b for se in d.get("seances", []) for b in se.get("blocs", [])]
    lignes = {}
    for b in blocs:
        for c in b.get("cahier", []):
            lignes.setdefault(c.get("texte", ""), b["id"])
    trous = f.get("trous") or {}
    blocs_a_trou = set()
    for ligne, mot in trous.items():
        if ligne not in lignes:
            err.append(f"ligne absente du cahier : « {ligne[:70]} »")
            continue
        blocs_a_trou.add(lignes[ligne])
        if est_titre(ligne):
            err.append(f"trou dans un titre : « {ligne[:70]} »")
        if not mot or ligne.count(mot) != 1:
            err.append(f"extrait absent ou répété : « {mot} » dans « {ligne[:70]} »")
        elif mot.strip() == ligne.strip():
            err.append(f"l'extrait est la ligne entière : « {ligne[:70]} »")
        elif len(mot.split()) > 8:
            err.append(f"extrait trop long ({len(mot.split())} mots) : « {mot} »")
    mots = set(trous.values())
    for mot, conf in (f.get("pieges") or {}).items():
        if mot not in mots:
            err.append(f"piège pour un mot qui n'est pas caché : « {mot} »")
        if not isinstance(conf, list) or not conf or any(not c or c == mot for c in conf):
            err.append(f"pièges vides ou égaux au mot : « {mot} »")
    for b in blocs:
        if any(i in ess for i in b.get("slide_ids", [])) and b.get("cahier") and b["id"] not in blocs_a_trou:
            err.append(f"bloc gardé sans aucun trou : {b['id']}")
    nl = sum(len(b.get("cahier", [])) for b in blocs)
    print(f"{deck}: révision {len(ess)}/{len(ids)} diapos ({part:.0%}), {len(trous)} trous / {nl} lignes"
          + (f" — {len(err)} erreur(s)" if err else " — ok"))
    return err


if __name__ == "__main__":
    args = sys.argv[1:]
    dossier = RACINE / "backend/data/courses"
    if "--cours" in args:
        k = args.index("--cours")
        dossier = Path(args[k + 1])
        dossier = dossier if dossier.is_absolute() else RACINE / dossier
        del args[k:k + 2]
    fiches = [FICHES / f"{a}.json" for a in args] or sorted(FICHES.glob("*.json"))
    mauvais = 0
    for fi in fiches:
        e = verifier(fi, dossier)
        for x in e:
            print("   ", x)
        mauvais += bool(e)
    sys.exit(1 if mauvais else 0)
