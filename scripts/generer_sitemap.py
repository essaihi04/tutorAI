"""Écrit frontend/public/sitemap.xml à partir des pages publiques du dépôt.

- une page = un fichier HTML réel, avec sa balise canonical ; les écrans de l'application (connexion, inscription…) n'y
  sont pas : ils affichent la même page que l'accueil tant que le JavaScript ne tourne pas ;
- `lastmod` = date du dernier commit qui a touché la page (aujourd'hui si elle est modifiée et pas encore commitée) ;
- labo : seulement les manips du 2ᵉ Bac proposées au sommaire (`labo/manips.json`).

Usage : python -I scripts/generer_sitemap.py   (après avoir ajouté ou modifié une page publique)
"""
from __future__ import annotations

import datetime as dt
import json
import subprocess
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
FRONT = RACINE / "frontend"
SITE = "https://moalim.online/"


def date(f: Path) -> str:
    git = lambda *a: subprocess.run(["git", "-C", str(RACINE), *a, "--", str(f)], capture_output=True, text=True, check=True).stdout.strip()
    return dt.date.today().isoformat() if git("status", "--porcelain") else git("log", "-1", "--format=%cs")


def pages() -> list[tuple[str, Path]]:
    pub = FRONT / "public"
    manips = json.loads((pub / "labo" / "manips.json").read_text(encoding="utf-8"))["manips"]
    return [
        ("", FRONT / "index.html"),
        ("programme-2-bac-pc.html", pub / "programme-2-bac-pc.html"),
        ("cours-ondes/", FRONT / "cours-ondes.html"),
        ("labo/", pub / "labo" / "index.html"),
        *((f"labo/{m['fichier']}", pub / "labo" / m["fichier"]) for m in manips),
        *((n, pub / n) for n in ("about.html", "contact.html", "mentions-legales.html")),
        ("blog/", pub / "blog" / "index.html"),
        *((f"blog/{f.name}", f) for f in sorted((pub / "blog").glob("*.html")) if f.name != "index.html"),
    ]


def main() -> None:
    lignes = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for adresse, f in pages():
        if f'rel="canonical" href="{SITE}{adresse}"' not in f.read_text(encoding="utf-8-sig"):
            raise SystemExit(f"{f} : canonical absente ou différente de {SITE}{adresse}")
        lignes.append(f"  <url><loc>{SITE}{adresse}</loc><lastmod>{date(f)}</lastmod></url>")
    (FRONT / "public" / "sitemap.xml").write_text("\n".join([*lignes, "</urlset>", ""]), encoding="utf-8", newline="\n")
    print(len(lignes) - 2, "pages")


if __name__ == "__main__":
    main()
