#!/usr/bin/env python3
"""Essai de charge de Moalim : de faux élèves, par paliers, avec arrêt automatique (10 décembre 2026).

But : savoir combien d'élèves EN MÊME TEMPS le serveur tient, et ce qui casse en premier.

Ce que font les faux élèves (lecture seule : rien n'est écrit dans le suivi, aucun appel à l'IA, aucune voix) :
  - « site »      : la page d'accueil, la page de connexion et le gros fichier JavaScript du site (servis par nginx) ;
  - « connexion » : se connecter (la vague de 8 h pile) ;
  - « cours »     : ce qu'un élève connecté charge en naviguant : son profil, son contexte, le catalogue des cours,
                    son tableau de bord, une leçon — avec 3 à 8 s de lecture entre deux pages.
Hors essai, volontairement : le tuteur en direct (IA) et la voix (cartes graphiques louées à l'usage, à dimensionner
à part), et tout ce qui écrit des données d'élève.

OÙ LE LANCER : sur le serveur lui-même, contre http://127.0.0.1:8000. De l'extérieur, nginx limite chaque adresse
internet (60 requêtes/s) : on mesurerait la limite, pas la capacité. Lancé sur le serveur, chaque faux élève porte sa
propre adresse (en-tête X-Forwarded-For, que le serveur n'accepte que de 127.0.0.1).

QUAND : hors des heures de cours. L'essai charge le vrai serveur ; il s'arrête seul dès que ça se dégrade.

Compte : un compte d'ESSAI créé dans l'admin (type « Test 24 h »), jamais un vrai élève. Ses identifiants passent par
l'environnement, pas par la ligne de commande :
    export MOALIM_ESSAI_EMAIL=...   MOALIM_ESSAI_MDP=...

Exemples (sur le serveur, avec le Python du backend) :
    cd /opt/moalim && backend/.venv/bin/python scripts/essai_de_charge.py --scenario cours --confirme-hors-heures
    backend/.venv/bin/python scripts/essai_de_charge.py --scenario site --cible-site https://moalim.online --confirme-hors-heures
    backend/.venv/bin/python scripts/essai_de_charge.py --scenario connexion --paliers 5,10,20,40 --confirme-hors-heures

Arrêt automatique d'un palier (et de l'essai) : plus de 5 % d'échecs, 95 % des réponses au-delà de 8 s, /health muet,
ou moins de 150 Mo de mémoire libre sur la machine. Ctrl+C arrête proprement et écrit quand même le rapport.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import os
import random
import re
import statistics
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path

import httpx

PALIERS = "10,25,50,100,200,400,700,1000"
ECHECS_MAX = 0.05        # part d'échecs (hors limite de débit) qui arrête l'essai
P95_MAX_S = 8.0          # au-delà, un élève considère que « ça ne marche pas »
MEMOIRE_MIN_MO = 150
REQUETES_PAR_JETON_MIN = 200   # le serveur accorde 240/min par chemin à un élève connecté : on reste dessous


@dataclass
class Mesures:
    durees: dict[str, list[float]] = field(default_factory=dict)   # par nom de page
    echecs: dict[str, int] = field(default_factory=dict)           # par motif
    limites: int = 0                                               # 429 : limite de débit, pas une panne

    def noter(self, nom: str, duree: float, statut: int | None, erreur: str = "") -> None:
        if statut is not None and 200 <= statut < 400:
            self.durees.setdefault(nom, []).append(duree)
        elif statut == 429:
            self.limites += 1
        else:
            motif = f"{nom} : {statut if statut is not None else erreur}"
            self.echecs[motif] = self.echecs.get(motif, 0) + 1

    @property
    def reussies(self) -> int:
        return sum(len(v) for v in self.durees.values())

    @property
    def nb_echecs(self) -> int:
        return sum(self.echecs.values())

    def centile(self, p: float) -> float:
        toutes = sorted(d for v in self.durees.values() for d in v)
        if not toutes:
            return 0.0
        return toutes[min(len(toutes) - 1, int(len(toutes) * p))]


def adresse_fictive(i: int) -> str:
    """Une adresse privée différente par faux élève (10.x.y.z) : chacun a son propre compteur de débit."""
    return f"10.{(i >> 16) & 255}.{(i >> 8) & 255}.{(i & 255) or 1}"


def memoire_libre_mo() -> float | None:
    try:
        for ligne in Path("/proc/meminfo").read_text().splitlines():
            if ligne.startswith("MemAvailable:"):
                return int(ligne.split()[1]) / 1024
    except OSError:
        pass
    return None


def charge_machine() -> float | None:
    try:
        return os.getloadavg()[0]
    except (AttributeError, OSError):
        return None


async def appeler(client: httpx.AsyncClient, mesures: Mesures, nom: str, methode: str, url: str, **kw) -> httpx.Response | None:
    debut = time.perf_counter()
    try:
        r = await client.request(methode, url, **kw)
        mesures.noter(nom, time.perf_counter() - debut, r.status_code)
        return r
    except (httpx.HTTPError, OSError) as e:
        mesures.noter(nom, time.perf_counter() - debut, None, type(e).__name__)
        return None


# ── Les scénarios ─────────────────────────────────────────────────────────────

async def se_connecter(client: httpx.AsyncClient, api: str, mesures: Mesures, i: int) -> str | None:
    r = await appeler(client, mesures, "connexion", "POST", f"{api}/auth/login",
                      json={"email": os.environ["MOALIM_ESSAI_EMAIL"], "password": os.environ["MOALIM_ESSAI_MDP"]},
                      headers={"X-Forwarded-For": adresse_fictive(i)})
    if r is None or r.status_code != 200:
        return None
    return r.json().get("access_token")


async def eleve_cours(i: int, client: httpx.AsyncClient, api: str, jeton: str, lecon: str | None, fin: float, mesures: Mesures) -> None:
    entetes = {"Authorization": f"Bearer {jeton}", "X-Forwarded-For": adresse_fictive(i)}
    pages = [("profil", "/auth/me"), ("contexte", "/auth/learning-context"), ("catalogue", "/course-player/catalog"),
             ("tableau de bord", "/course-player/tableau-de-bord"), ("profil du cours", "/course-player/profil")]
    if lecon:
        pages.append(("leçon", f"/course-player/lessons/{lecon}"))
    await asyncio.sleep(random.uniform(0, 5))            # les élèves n'arrivent pas tous à la même milliseconde
    while time.monotonic() < fin:
        nom, chemin = random.choice(pages)
        await appeler(client, mesures, nom, "GET", api + chemin, headers=entetes)
        await asyncio.sleep(random.uniform(3, 8))        # il lit la page


async def eleve_site(i: int, client: httpx.AsyncClient, site: str, fichiers: list[str], fin: float, mesures: Mesures) -> None:
    await asyncio.sleep(random.uniform(0, 5))
    while time.monotonic() < fin:
        for nom, chemin in [("accueil", "/"), ("page de connexion", "/login")] + [("fichier du site", f) for f in fichiers]:
            await appeler(client, mesures, nom, "GET", site + chemin)
        await asyncio.sleep(random.uniform(5, 15))


async def eleve_connexion(i: int, client: httpx.AsyncClient, api: str, fin: float, mesures: Mesures) -> None:
    await asyncio.sleep(random.uniform(0, 10))
    while time.monotonic() < fin:
        await se_connecter(client, api, mesures, 100_000 + i)
        await asyncio.sleep(random.uniform(20, 40))      # un élève ne se connecte pas en boucle


# ── L'essai ───────────────────────────────────────────────────────────────────

async def sante(client: httpx.AsyncClient, racine: str) -> bool:
    try:
        return (await client.get(racine + "/health", timeout=10)).status_code == 200
    except (httpx.HTTPError, OSError):
        return False


async def essai(args: argparse.Namespace) -> dict:
    api = args.cible.rstrip("/") + "/api/v1"
    paliers = [int(x) for x in args.paliers.split(",") if x.strip()]
    limites = httpx.Limits(max_connections=max(paliers) + 50, max_keepalive_connections=max(paliers) + 50)
    rapport = {"scenario": args.scenario, "cible": args.cible if args.scenario != "site" else args.cible_site,
               "duree_palier_s": args.duree, "paliers": [], "arret": ""}

    async with httpx.AsyncClient(timeout=30, limits=limites, verify=not args.sans_verif_tls) as client:
        if args.scenario != "site" and not await sante(client, args.cible.rstrip("/")):
            rapport["arret"] = f"{args.cible}/health ne répond pas : essai non lancé"
            return rapport

        jetons: list[str] = []
        lecon = args.lecon
        fichiers: list[str] = []
        prepa = Mesures()
        if args.scenario == "cours":
            # un jeton pour ~30 élèves : chacun fait ~6 requêtes/min, le serveur en accorde 240/min par chemin et par élève
            voulu = args.jetons or max(2, -(-max(paliers) * 7 // REQUETES_PAR_JETON_MIN))
            print(f"Préparation : {voulu} séances du compte d'essai (une toutes les 2 s)…")
            for k in range(voulu):
                j = await se_connecter(client, api, prepa, 200_000 + k)
                if j:
                    jetons.append(j)
                await asyncio.sleep(2)
            if not jetons:
                rapport["arret"] = f"connexion du compte d'essai impossible ({prepa.echecs or 'limite de débit'})"
                return rapport
            print(f"  {len(jetons)} séance(s) ouverte(s)")
            if not lecon:
                r = await client.get(api + "/course-player/catalog", headers={"Authorization": f"Bearer {jetons[0]}"})
                trouve = re.search(r'"lesson_id"\s*:\s*"([^"]+)"', r.text) if r.status_code == 200 else None
                lecon = trouve.group(1) if trouve else None
                print(f"  leçon lue pendant l'essai : {lecon or 'aucune trouvée dans le catalogue (page ignorée)'}")
        if args.scenario == "site":
            r = await client.get(args.cible_site.rstrip("/") + "/")
            fichiers = sorted(set(re.findall(r'(?:src|href)="(/assets/[^"]+\.(?:js|css))"', r.text)))[:3]
            print(f"Fichiers du site chargés par chaque élève : {fichiers or 'aucun trouvé'}")

        for n in paliers:
            mesures = Mesures()
            fin = time.monotonic() + args.duree
            if args.scenario == "cours":
                taches = [eleve_cours(i, client, api, jetons[i % len(jetons)], lecon, fin, mesures) for i in range(n)]
            elif args.scenario == "site":
                taches = [eleve_site(i, client, args.cible_site.rstrip("/"), fichiers, fin, mesures) for i in range(n)]
            else:
                taches = [eleve_connexion(i, client, api, fin, mesures) for i in range(n)]
            print(f"\n▶ {n} élèves pendant {args.duree} s…", flush=True)
            debut = time.monotonic()
            interrompu = False
            try:
                await asyncio.gather(*taches)
            except (asyncio.CancelledError, KeyboardInterrupt):
                interrompu = True
            duree = time.monotonic() - debut

            total = mesures.reussies + mesures.nb_echecs
            part_echecs = mesures.nb_echecs / total if total else 1.0
            vivant = True if args.scenario == "site" else await sante(client, args.cible.rstrip("/"))
            mem, charge = memoire_libre_mo(), charge_machine()
            ligne = {
                "eleves": n, "requetes": total, "par_seconde": round(total / duree, 1) if duree else 0,
                "mediane_s": round(mesures.centile(0.5), 3), "p95_s": round(mesures.centile(0.95), 3), "max_s": round(mesures.centile(1.0), 3),
                "echecs": mesures.nb_echecs, "part_echecs": round(part_echecs, 4), "limites_de_debit_429": mesures.limites,
                "motifs": dict(sorted(mesures.echecs.items(), key=lambda kv: -kv[1])[:5]),
                "par_page_mediane_s": {k: round(statistics.median(v), 3) for k, v in sorted(mesures.durees.items())},
                "sante": vivant, "memoire_libre_mo": round(mem) if mem is not None else None,
                "charge_machine": round(charge, 2) if charge is not None else None,
            }
            rapport["paliers"].append(ligne)
            print(f"  {total} requêtes ({ligne['par_seconde']}/s) · médiane {ligne['mediane_s']} s · 95 % sous {ligne['p95_s']} s · "
                  f"échecs {mesures.nb_echecs} ({part_echecs:.1%}) · limites de débit {mesures.limites}"
                  + (f" · mémoire libre {ligne['memoire_libre_mo']} Mo" if mem is not None else "")
                  + (f" · charge {ligne['charge_machine']}" if charge is not None else ""))

            if interrompu:
                rapport["arret"] = f"arrêté à la main pendant le palier de {n} élèves"
            elif not vivant:
                rapport["arret"] = f"/health ne répond plus après {n} élèves"
            elif part_echecs > ECHECS_MAX:
                rapport["arret"] = f"{part_echecs:.0%} d'échecs à {n} élèves : {ligne['motifs']}"
            elif ligne["p95_s"] > P95_MAX_S:
                rapport["arret"] = f"95 % des réponses au-delà de {P95_MAX_S:.0f} s à {n} élèves"
            elif mem is not None and mem < MEMOIRE_MIN_MO:
                rapport["arret"] = f"mémoire libre à {mem:.0f} Mo après {n} élèves"
            if rapport["arret"]:
                break
            await asyncio.sleep(args.pause)              # le serveur souffle avant le palier suivant
    return rapport


def ecrire_rapport(rapport: dict, dossier: Path) -> Path:
    dossier.mkdir(parents=True, exist_ok=True)
    horodatage = time.strftime("%Y%m%d_%H%M%S")
    (dossier / f"essai_{rapport['scenario']}_{horodatage}.json").write_text(json.dumps(rapport, ensure_ascii=False, indent=2), encoding="utf-8")
    tenus = [p for p in rapport["paliers"] if p["sante"] and p["part_echecs"] <= ECHECS_MAX and p["p95_s"] <= P95_MAX_S]
    lignes = [f"# Essai de charge « {rapport['scenario']} » — {time.strftime('%d/%m/%Y %H:%M')}", "",
              f"Cible : {rapport['cible']} · {rapport['duree_palier_s']} s par palier", "",
              f"**Dernier palier tenu : {tenus[-1]['eleves'] if tenus else 0} élèves en même temps.**",
              f"Arrêt : {rapport['arret'] or 'tous les paliers ont tenu'}", "",
              "| Élèves | Requêtes/s | Médiane | 95 % sous | Échecs | Limites de débit | Mémoire libre | Charge |",
              "|---:|---:|---:|---:|---:|---:|---:|---:|"]
    for p in rapport["paliers"]:
        lignes.append(f"| {p['eleves']} | {p['par_seconde']} | {p['mediane_s']} s | {p['p95_s']} s | {p['echecs']} ({p['part_echecs']:.1%}) | "
                      f"{p['limites_de_debit_429']} | {p['memoire_libre_mo'] if p['memoire_libre_mo'] is not None else '—'} Mo | "
                      f"{p['charge_machine'] if p['charge_machine'] is not None else '—'} |")
    if rapport["paliers"]:
        lignes += ["", "Médiane par page au dernier palier : " + ", ".join(f"{k} {v} s" for k, v in rapport["paliers"][-1]["par_page_mediane_s"].items())]
    chemin = dossier / f"essai_{rapport['scenario']}_{horodatage}.md"
    chemin.write_text("\n".join(lignes) + "\n", encoding="utf-8")
    return chemin


def main() -> int:
    for flux in (sys.stdout, sys.stderr):           # une console qui n'est pas en UTF-8 ne doit pas faire planter l'essai
        try:
            flux.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(description="Essai de charge de Moalim (faux élèves, lecture seule).")
    ap.add_argument("--scenario", choices=["cours", "site", "connexion"], default="cours")
    ap.add_argument("--cible", default="http://127.0.0.1:8000", help="le serveur d'application (sur le serveur lui-même)")
    ap.add_argument("--cible-site", default="https://moalim.online", help="le site servi par nginx (scénario « site »)")
    ap.add_argument("--paliers", default=PALIERS, help=f"nombres d'élèves en même temps (défaut {PALIERS})")
    ap.add_argument("--duree", type=int, default=60, help="secondes par palier")
    ap.add_argument("--pause", type=int, default=15, help="secondes de repos entre deux paliers")
    ap.add_argument("--jetons", type=int, default=0, help="séances du compte d'essai à ouvrir (défaut : calculé)")
    ap.add_argument("--lecon", default="", help="identifiant d'une leçon à lire (défaut : la première du catalogue)")
    ap.add_argument("--rapports", default="rapports_charge", help="dossier des rapports")
    ap.add_argument("--sans-verif-tls", action="store_true")
    ap.add_argument("--confirme-hors-heures", action="store_true", help="obligatoire : l'essai charge le vrai serveur")
    args = ap.parse_args()

    if not args.confirme_hors_heures:
        print("Cet essai charge le vrai serveur. Lance-le hors des heures de cours, avec --confirme-hors-heures.")
        return 2
    if args.scenario in ("cours", "connexion") and not (os.environ.get("MOALIM_ESSAI_EMAIL") and os.environ.get("MOALIM_ESSAI_MDP")):
        print("Il manque le compte d'essai : export MOALIM_ESSAI_EMAIL=… MOALIM_ESSAI_MDP=… (compte « Test 24 h » créé dans l'admin).")
        return 2

    try:
        rapport = asyncio.run(essai(args))
    except KeyboardInterrupt:
        print("\nArrêté à la main avant la fin de la préparation.")
        return 130
    if not rapport["paliers"]:
        print("Essai non lancé :", rapport["arret"])
        return 1
    chemin = ecrire_rapport(rapport, Path(args.rapports))
    print(f"\nArrêt : {rapport['arret'] or 'tous les paliers ont tenu'}\nRapport : {chemin}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
