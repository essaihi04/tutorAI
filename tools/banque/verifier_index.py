"""Vérifie l'index de banque d'un cours (contrat : backend/data/banque/README.md).

    python tools/banque/verifier_index.py <deck_id> [<deck_id> …]     (ou « tous »)

Contrôle : forme du JSON, compétences existantes dans le cours, schémas présents dans les fichiers TypeScript,
pages présentes dans frontend/public, au moins deux méthodes par compétence clé ou difficile.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
INDEX = RACINE / "backend" / "data" / "banque"
COURS = RACINE / "backend" / "data" / "courses" / "en_attente"
PUBLIC = RACINE / "frontend" / "public"
SCHEMAS = RACINE / "frontend" / "src" / "components" / "session" / "schemas"
METHODES = {"croquis", "animation", "simulation", "scene", "modele3d", "image"}
PREFIXES = ("schema:", "preset:", "modele3d:", "scene:", "anim:", "sim:")


def ids_schemas() -> set[str]:
    ids = set()
    for p in list(SCHEMAS.glob("schemas_*.ts")) + list(SCHEMAS.glob("cours/*.ts")):
        ids |= set(re.findall(r"\bid:\s*'([^']+)',\s*(?://[^\n]*\s*)*title:", p.read_text(encoding="utf-8")))
    return ids


def ids_presets() -> set[str]:
    t = (RACINE / "backend" / "app" / "services" / "scientific_presets.py").read_text(encoding="utf-8")
    return set(re.findall(r'^\s{4}"([a-z0-9_\-]+)":\s*\{', t, re.M))


def cours(deck_id: str) -> dict:
    for p in COURS.glob("*.json"):
        d = json.loads(p.read_text(encoding="utf-8"))
        if deck_id in (d.get("stable_id"), d.get("id")):
            return d
    return {}


def verifier(deck_id: str, schemas: set[str], presets: set[str]) -> list[str]:
    f = INDEX / f"{deck_id}.json"
    if not f.exists():
        return [f"{f} absent"]
    try:
        d = json.loads(f.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return [f"JSON invalide : {e}"]
    err = []
    c = cours(deck_id)
    comp_ids = {x["id"] for x in c.get("competences") or []}
    if d.get("deck_id") != deck_id:
        err.append("deck_id différent du nom du fichier")
    if d.get("matiere") not in ("maths", "pc", "svt"):
        err.append("matiere doit valoir maths, pc ou svt")
    declarees = {x.get("id"): x for x in d.get("competences") or []}
    for cid in comp_ids - set(declarees):
        err.append(f"compétence {cid} du cours non décrite dans « competences »")
    vus, par_comp = set(), {}
    for it in d.get("items") or []:
        i = str(it.get("id") or "")
        if not i.startswith(PREFIXES):
            err.append(f"{i!r} : préfixe inconnu")
        if i in vus:
            err.append(f"{i} en double")
        vus.add(i)
        if it.get("methode") not in METHODES:
            err.append(f"{i} : methode {it.get('methode')!r} inconnue")
        if not it.get("competences"):
            err.append(f"{i} : aucune compétence")
        for cid in it.get("competences") or []:
            if cid not in comp_ids:
                err.append(f"{i} : compétence {cid} absente du cours")
            par_comp.setdefault(cid, set()).add(it.get("methode"))
        if i.startswith("schema:") and i[7:] not in schemas:
            err.append(f"{i} : schéma introuvable dans les fichiers TypeScript")
        if i.startswith("preset:") and i[7:] not in presets:
            err.append(f"{i} : preset introuvable")
        if i.startswith(("scene:", "anim:", "sim:")):
            o = it.get("ouvrir") or {}
            url = str(o.get("url") or "")
            if not url.startswith("/media/"):
                err.append(f"{i} : ouvrir.url manquante")
            elif not (PUBLIC / url.split("?")[0].lstrip("/")).exists():
                err.append(f"{i} : {url.split('?')[0]} absent de frontend/public")
            if not it.get("titre"):
                err.append(f"{i} : titre manquant")
            if it.get("type") not in ("scene", "simulation"):
                err.append(f"{i} : type doit valoir scene ou simulation")
    for cid, x in declarees.items():
        if (x.get("cle") or x.get("difficile")) and len(par_comp.get(cid, set())) < 2:
            err.append(f"compétence {cid} clé/difficile : {len(par_comp.get(cid, set()))} méthode(s), il en faut 2")
    return err


def main() -> int:
    args = sys.argv[1:] or ["tous"]
    if args == ["tous"]:
        args = sorted(p.stem for p in INDEX.glob("*.json"))
    schemas, presets = ids_schemas(), ids_presets()
    code = 0
    for deck in args:
        err = verifier(deck, schemas, presets)
        print(f"{deck} : {'OK' if not err else str(len(err)) + ' problème(s)'}")
        for e in err:
            print("  -", e)
        code |= bool(err)
    return code


if __name__ == "__main__":
    sys.exit(main())
