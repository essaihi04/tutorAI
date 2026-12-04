"""Reprend dans une copie d'attente les voix actuelles du cours servi (4 décembre 2026).
Les copies d'attente de la phase 2 (27/11) gardent les chemins de voix de leur départ ; le cours servi a reçu depuis
des voix refaites (v21, v22 du 03/12). Pour chaque piste de la copie dont le texte est le même que dans le cours servi
(même id, ou même texte dans le même dossier), la voix du cours servi est recopiée. Les pistes nouvelles ou changées
ne sont pas touchées (elles attendent leur voix, scripts/voix/pistes_changees.py).
Usage : python -X utf8 -I scripts/voix/attente_reprendre_voix.py [--ecrire] [deck…]   (sans deck : toutes les copies)"""
import copy, json, os, sys
from pathlib import Path
ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))
from pistes_cours import pistes

RACINE = ICI.parents[1]
COURS = RACINE / "backend/data/courses"


def _cible(poser):
    """(objet, clé) où la fonction `poser` de pistes_cours écrit la voix."""
    cells = dict(zip(poser.__code__.co_freevars, (c.cell_contents for c in poser.__closure__ or ())))
    nom = poser.__qualname__
    if nom.startswith("_poser_diapo"):
        return cells["s"], "audio"            # dict {"mixed": {...}} : on ne recopie que "mixed"
    if nom.startswith("_poser_audio"):
        return cells["obj"], "audio"
    if nom.startswith("_enonce"):
        return cells["obj"], "enonce_audio"
    raise ValueError(nom)


def _lire(obj, cle, diapo):
    v = obj.get(cle)
    return (v or {}).get("mixed") if diapo else v


def reprendre(deck, ecrire):
    servi = json.load(open(COURS / f"{deck}.json", encoding="utf-8"))
    chemin = COURS / "en_attente" / f"{deck}.json"
    attente = json.load(open(chemin, encoding="utf-8"))
    par_id, par_texte = {}, {}
    for d, i, t, poser in pistes(servi):
        o, k = _cible(poser)
        v = _lire(o, k, d == "mixed")
        if v:
            par_id[(d, i)] = (t, v)
            par_texte.setdefault((d, t), v)
    n = 0
    for d, i, t, poser in pistes(attente):
        o, k = _cible(poser)
        avant = par_id.get((d, i))
        v = avant[1] if avant and avant[0] == t else par_texte.get((d, t))
        if not v or _lire(o, k, d == "mixed") == v:
            continue
        if d == "mixed":
            o.setdefault("audio", {})["mixed"] = copy.deepcopy(v)
        else:
            o[k] = v
        n += 1
    print(f"{deck}: {n} voix reprises du cours servi")
    if ecrire and n:
        texte = json.dumps(attente, ensure_ascii=False, indent=2) + "\n"
        chemin.write_text(texte, encoding="utf-8")
    return n


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    decks = args or sorted(p.stem for p in (COURS / "en_attente").glob("*.json"))
    total = sum(reprendre(d, "--ecrire" in sys.argv) for d in decks)
    print("total", total)
