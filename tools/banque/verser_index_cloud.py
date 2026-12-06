"""Verse l'index de la banque écrit par la session cloud fervent-rubin dans l'index de main (06/12/2026).

Deux sessions ont indexé les 23 cours le même jour, en deux formats :
  - main      : backend/data/banque/index/<deck_id>.json — « existants » (id ou url, competences, methode) et
                « nouveaux » (visuels créés : id, titre, url, methode, competences, notions) ;
  - fervent   : backend/data/banque/<deck_id>.json — « items » (id, competences, methode, approche, origine, ouvrir).
Le code de main (services/banque.py) est gardé ; ce script traduit le second format dans le premier, en AJOUTANT
seulement (rien n'est retiré de main ; un élément déjà indexé reçoit les compétences en plus).

Usage : python tools/banque/verser_index_cloud.py [--ecrire]   (lit les fichiers de fervent à la racine de data/banque)
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "backend"))

from app.services import banque  # noqa: E402

SOURCE = RACINE / "backend" / "data" / "banque"
CIBLE = SOURCE / "index"
METHODE = {"croquis": "croquis", "animation": "animation", "simulation": "manipulable", "scene": "scene",
           "modele3d": "modele3d", "image": "image", "schema": "schema"}


def main(ecrire: bool) -> None:
    connus = {it["id"] for it in banque.banque_fixe()}
    total = {"annotes": 0, "nouveaux": 0, "deja": 0, "competences_ajoutees": 0}
    for f in sorted(SOURCE.glob("*.json")):
        src = json.loads(f.read_text(encoding="utf-8"))
        deck = src.get("deck_id")
        if not deck or not isinstance(src.get("items"), list):
            continue
        cible_f = CIBLE / f"{deck}.json"
        cible = json.loads(cible_f.read_text(encoding="utf-8")) if cible_f.is_file() else {"deck_id": deck,
                                                                                            "titre": src.get("titre", "")}
        existants = cible.setdefault("existants", [])
        nouveaux = cible.setdefault("nouveaux", [])

        def cle_existant(e: dict) -> str:
            return e.get("id") or (banque.ident_de_scene(e["url"]) if e.get("url") else "")

        par_cle = {cle_existant(e): e for e in existants if cle_existant(e)}
        par_cle.update({n["id"]: n for n in nouveaux if n.get("id")})
        par_url = {n.get("url"): n for n in nouveaux if n.get("url")}

        for it in src["items"]:
            comps = [c for c in it.get("competences") or [] if isinstance(c, str)]
            methode = METHODE.get(it.get("methode"), "animation")
            url = (it.get("ouvrir") or {}).get("url")
            ident = it["id"]
            if it.get("origine") == "verse" and url:
                ident = banque.ident_de_scene(url)          # la scène du cours, telle que main l'identifie
            deja = par_cle.get(ident) or (par_url.get(url) if url else None)
            if deja is not None:
                avant = set(deja.get("competences") or [])
                apres = sorted(avant | set(comps))
                total["competences_ajoutees"] += len(apres) - len(avant)
                deja["competences"] = apres
                total["deja"] += 1
                continue
            if ident in connus:
                e = {"id": ident, "competences": comps, "methode": methode}
                if it.get("approche"):
                    e["approche"] = it["approche"]
                existants.append(e)
                par_cle[ident] = e
                total["annotes"] += 1
            elif url:
                n = {"id": it["id"], "titre": it.get("titre") or (it.get("ouvrir") or {}).get("caption", ""),
                     "url": url, "methode": methode, "competences": comps, "notions": it.get("notions") or []}
                if it.get("approche"):
                    n["approche"] = it["approche"]
                nouveaux.append(n)
                par_cle[n["id"]] = n
                par_url[url] = n
                total["nouveaux"] += 1
            else:
                # un croquis créé (schema:…) entre dans la banque par le catalogue des schémas
                e = {"id": ident, "competences": comps, "methode": methode}
                existants.append(e)
                par_cle[ident] = e
                total["annotes"] += 1
        if ecrire:
            cible_f.parent.mkdir(parents=True, exist_ok=True)
            cible_f.write_text(json.dumps(cible, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(total)


if __name__ == "__main__":
    main("--ecrire" in sys.argv)
