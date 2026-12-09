"""Vérification de la SYNCHRONISATION entre ce que la voix dit et ce que le doigt montre au tableau, en mode cours
(09/12/2026, l'utilisateur : « ajoute une vérification de synchronisation de ce qui est dit avec ce qui est mis en
point sur le tableau »).

Le lecteur (`CourseFocusStage.tsx`, `instant`) pose chaque pointage (`concentration.pointage`, `concentration.centre`)
à l'instant de son `mot` dans le texte dit : par les REPÈRES mesurés dans la piste (`audio.mixed.reperes`,
`scripts/reperes_voix.py`) quand ils existent et valent pour cette piste, sinon par une règle de trois (place du mot
dans le texte × durée), qui se trompe de 1,5 à 2 s sur la darija mêlée de français.

Pour chaque diapositive de chaque cours, le script refait ce calcul et signale :
  - MOT_ABSENT   le `mot` d'un pointage n'est pas dans le texte dit : le doigt part à 0 s, au début de la voix ;
  - MOT_DOUBLE   le `mot` est dit plusieurs fois : le lecteur prend la PREMIÈRE, et le pointage recule dans l'ordre ;
  - ORDRE        les lignes du centre ne sont pas montrées dans l'ordre où elles sont écrites ;
  - CIBLE        `centre:n` ou `ligne:n` vise une ligne qui n'existe pas ;
  - AUTRE_CHOSE  la ligne montrée au tableau et la phrase dite à cet instant n'ont aucun terme en commun ;
  - SERRE        deux gestes à moins de 0,6 s l'un de l'autre (le tuteur fait un geste par seconde) ;
  - FIN          un pointage tombe après la fin de la voix ;
  - SANS_REPERES la piste n'a pas de repères mesurés (ou ils datent d'une autre version de la piste) : règle de trois ;
  - DECALAGE     (avec --mesurer) l'écart entre l'instant du lecteur (règle de trois) et l'instant mesuré dans la
                 piste par ffmpeg dépasse le seuil (1 s) : le doigt arrive avant ou après la parole.

Usage :
    python -X utf8 backend/scripts/verifier_synchronisation.py [cours.json …] [--mesurer] [--public DOSSIER]
                                                                [--sortie f.json] [--seuil 1.0] [--detail]
Sans cours : tous les cours refaits (`backend/data/courses/*_ch*_*.json`). `--mesurer` écoute chaque piste (ffmpeg).
Rien n'est écrit dans les cours. Sortie non nulle s'il reste un défaut grave (MOT_ABSENT, CIBLE, FIN).
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "scripts"))

AVANCE_COMMANDE = 0.9      # CourseFocusStage.tsx : une commande part avant le mot (0,25 s avec des repères)
GRAVES = ("MOT_ABSENT", "CIBLE", "FIN")
LATIN = re.compile(r"[A-Za-zÀ-ÿœŒ]{4,}")
VIDES = {"dans", "avec", "pour", "sans", "plus", "moins", "donc", "comme", "cette", "entre", "sont", "elle", "leur",
         "nous", "vous", "tout", "tous", "mais", "puis", "alors", "quand", "très", "bien", "fait", "faire", "être",
         "avoir", "deux", "trois", "quoi", "quel", "quelle", "même", "aussi", "chaque", "autre", "ainsi", "égale"}


def seconde_du_caractere(reperes, i: int) -> float:
    k = next((j for j in range(len(reperes)) if j == len(reperes) - 1 or reperes[j + 1][0] > i), 0)
    (c0, s0), (c1, s1) = reperes[k], reperes[min(k + 1, len(reperes) - 1)]
    return s0 + ((i - c0) / (c1 - c0)) * (s1 - s0) if c1 > c0 else s0


def reperes_valables(piste: dict, duree: float):
    r = piste.get("reperes")
    if not isinstance(r, list) or len(r) < 2:
        return None
    rd = piste.get("reperes_duree")
    return r if (not rd or not duree or abs(rd - duree) < 0.3) else None


def instant(parole: str, mot: str, duree: float, reperes) -> tuple[float, int]:
    """(seconde, place du mot) comme le lecteur ; place -1 si le mot n'est pas dit."""
    i = parole.find(mot)
    if i < 0 or not duree:
        return 0.0, i
    if reperes:
        return max(0.0, min(seconde_du_caractere(reperes, i), duree) - 0.15), i
    return max(0.0, (i / max(1, len(parole))) * duree - 0.3), i


def termes(texte: str) -> set:
    return {m.lower()[:5] for m in LATIN.findall(texte or "") if m.lower() not in VIDES} | set(re.findall(r"\d+(?:[.,]\d+)?", texte or ""))


def verifier_diapo(s: dict, mesures: dict | None, seuil: float) -> list[dict]:
    conc = s.get("concentration") or {}
    parole = str(((s.get("speech_text") or {}).get("mixed")) or "").strip()
    piste = ((s.get("audio") or {}).get("mixed")) or {}
    duree = (piste.get("duration_ms") or 0) / 1000
    pointage, centre = conc.get("pointage") or [], conc.get("centre") or []
    if not parole or not duree or not (pointage or centre):
        return []
    reperes = reperes_valables(piste, duree)
    mesure = (mesures or {}).get(s.get("id"))
    out = []

    def defaut(code, texte, **k):
        out.append({"code": code, "diapo": s.get("id"), "titre": s.get("title"), "detail": texte, **k})

    if not reperes:
        defaut("SANS_REPERES", "repères d'une autre version de la piste" if piste.get("reperes") else "piste jamais mesurée")
    # `ligne:n` : la n-ième ligne du TABLEAU de la diapositive (`screen_content.table.rows`)
    lignes = len(((s.get("screen_content") or {}).get("table") or {}).get("rows") or [])
    gestes = []
    precedent = -1
    for n, p in enumerate(pointage):
        mot = str(p.get("mot") or "")
        t, i = instant(parole, mot, duree, reperes)
        quoi = p.get("commande") or p.get("repere") or p.get("cible") or "visuel"
        if i < 0:
            defaut("MOT_ABSENT", f"pointage {n} ({quoi}) : « {mot[:50]} » n'est pas dans le texte dit")
            continue
        if parole.count(mot) > 1 and i < precedent:
            defaut("MOT_DOUBLE", f"pointage {n} ({quoi}) : « {mot[:40]} » est dit {parole.count(mot)} fois, le lecteur prend la première")
        precedent = max(precedent, i)
        if p.get("commande"):
            t = max(0.0, t - (0.25 if reperes else AVANCE_COMMANDE))
        if t > duree - 0.2:
            defaut("FIN", f"pointage {n} ({quoi}) à {t:.1f} s, la voix finit à {duree:.1f} s")
        cible = str(p.get("cible") or "")
        if ":" in cible:
            genre, num = cible.split(":", 1)
            total = len(centre) if genre == "centre" else lignes if genre == "ligne" else None
            if total is not None and (not num.isdigit() or int(num) >= total):
                defaut("CIBLE", f"pointage {n} vise {cible}, il n'y a que {total} ligne(s)")
        gestes.append((t, n, quoi, i, mot))
        if mesure and not reperes:
            vrai = max(0.0, min(seconde_du_caractere(mesure, i), duree) - 0.15) - (0.25 if p.get("commande") else 0)
            if abs(t - vrai) > seuil:
                defaut("DECALAGE", f"pointage {n} ({quoi}) : le doigt à {t:.1f} s, le mot « {mot[:30]} » dit à {vrai:.1f} s",
                       ecart=round(t - vrai, 2))
    # les gestes trop serrés (commandes et repères : la main du tuteur)
    mains = sorted(g for g in gestes if not str(g[2]).startswith(("centre", "ligne", "visuel")))
    for a, b in zip(mains, mains[1:]):
        if b[0] - a[0] < 0.6 and a[4] != b[4]:
            defaut("SERRE", f"« {a[2]} » puis « {b[2]} » à {b[0] - a[0]:.1f} s d'écart ({a[0]:.1f} s)")
    # les lignes du centre : dans l'ordre, et la phrase dite parle de la ligne montrée
    temps = []
    for n, c in enumerate(centre):
        mot = str((c or {}).get("mot") or "")
        t, i = instant(parole, mot, duree, reperes)
        if i < 0:
            defaut("MOT_ABSENT", f"ligne du centre {n} « {str(c.get('texte'))[:40]} » : « {mot[:50]} » n'est pas dans le texte dit")
            continue
        temps.append((n, t))
        ecrit, dit = termes(str(c.get("texte") or "")), termes(parole[max(0, i - 60): i + len(mot) + 160])
        # une ligne de calcul (chiffres, « = ») est dite en mots : elle ne se compare pas aux termes écrits
        calcul = bool(re.search(r"[\d=≈×/]", str(c.get("texte") or "")))
        if not calcul and len(ecrit) >= 2 and len(dit) >= 2 and not (ecrit & dit):
            defaut("AUTRE_CHOSE", f"ligne {n} « {str(c.get('texte'))[:50]} » montrée pendant « {parole[i:i + 70]} »")
        if mesure and not reperes:
            vrai = max(0.0, min(seconde_du_caractere(mesure, i), duree) - 0.15)
            if abs(t - vrai) > seuil:
                defaut("DECALAGE", f"ligne du centre {n} : écrite à {t:.1f} s, « {mot[:30]} » dit à {vrai:.1f} s", ecart=round(t - vrai, 2))
    for (n0, t0), (n1, t1) in zip(temps, temps[1:]):
        if t1 < t0 - 0.05:
            defaut("ORDRE", f"la ligne {n1} est montrée à {t1:.1f} s, avant la ligne {n0} ({t0:.1f} s)")
    return out


def mesurer(public: Path, slides: list[dict]) -> dict:
    """Les repères mesurés dans chaque piste (ffmpeg), sans rien écrire : {id de diapositive: [[caractère, seconde]]}."""
    import reperes_voix

    def une(s):
        piste = ((s.get("audio") or {}).get("mixed")) or {}
        texte = str(((s.get("speech_text") or {}).get("mixed")) or "").strip()
        mp3 = public / str(piste.get("url") or "").split("?")[0].lstrip("/")
        if not texte or not mp3.is_file():
            return s.get("id"), None
        t0, t1, reprises, _ = reperes_voix.pauses(str(mp3))
        rep = reperes_voix.apparier(texte, t0, t1, reprises)
        return s.get("id"), ([list(x) for x in rep] if len(rep) > 2 else None)   # 2 repères = début et fin seulement

    with ThreadPoolExecutor(max_workers=6) as ex:
        return {k: v for k, v in ex.map(une, slides) if v}


def main() -> int:
    args = sys.argv[1:]
    option = lambda nom, d=None: args[args.index(nom) + 1] if nom in args else d  # noqa: E731
    public = Path(option("--public", str(RACINE / "frontend" / "public")))
    seuil = float(option("--seuil", "1.0"))
    sortie = option("--sortie")
    valeurs = {option("--public"), option("--seuil"), option("--sortie")}
    cours = [Path(a) for a in args if not a.startswith("--") and a not in valeurs]
    if not cours:
        cours = [p for p in sorted((RACINE / "backend" / "data" / "courses").glob("*_ch*_*.json"))
                 if "course_v1" not in p.name and "_script_" not in p.name]
    tout, bilan = [], {}
    for f in cours:
        deck = json.loads(f.read_text(encoding="utf-8"))
        slides = [s for a in deck.get("activities", []) for s in a.get("slides", [])]
        mesures = mesurer(public, [s for s in slides if not reperes_valables(((s.get("audio") or {}).get("mixed")) or {},
                                                                              (((s.get("audio") or {}).get("mixed")) or {}).get("duration_ms", 0) / 1000)]) if "--mesurer" in args else None
        defauts = [d for s in slides for d in verifier_diapo(s, mesures, seuil)]
        for d in defauts:
            d["cours"] = f.stem
        c = Counter(d["code"] for d in defauts)
        ecarts = sorted(abs(d["ecart"]) for d in defauts if d["code"] == "DECALAGE")
        avec = sum(1 for s in slides if (s.get("concentration") or {}).get("pointage") or (s.get("concentration") or {}).get("centre"))
        bilan[f.stem] = {"diapos": len(slides), "avec_pointage": avec, **c,
                         "diapos_decalees": len({d["diapo"] for d in defauts if d["code"] == "DECALAGE"}),
                         "pistes_mesurees": len(mesures or {}),
                         "ecart_median": ecarts[len(ecarts) // 2] if ecarts else None, "ecart_max": ecarts[-1] if ecarts else None}
        tout += defauts
        print(f"{f.stem:52s} {len(slides):3d} diapos | " + "  ".join(f"{k} {v}" for k, v in sorted(c.items())) +
              (f" | écart médian {bilan[f.stem]['ecart_median']} s, max {bilan[f.stem]['ecart_max']} s" if ecarts else ""), flush=True)
        if "--detail" in args:
            par = defaultdict(list)
            for d in defauts:
                if d["code"] != "SANS_REPERES":
                    par[d["diapo"]].append(d)
            for sid, ds in par.items():
                print(f"  {sid} — {ds[0]['titre']}")
                for d in ds:
                    print(f"      {d['code']:12s} {d['detail']}")
    total = Counter(d["code"] for d in tout)
    print("\nTOTAL : " + "  ".join(f"{k} {v}" for k, v in sorted(total.items())))
    if sortie:
        Path(sortie).write_text(json.dumps({"bilan": bilan, "defauts": tout}, ensure_ascii=False, indent=1), encoding="utf-8")
    return 1 if any(total.get(g) for g in GRAVES) else 0


if __name__ == "__main__":
    sys.exit(main())
