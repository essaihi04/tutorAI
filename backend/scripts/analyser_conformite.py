"""Conformité voix / diapositive / doigt sur un relevé de `scenarios_conformite.py` (09/12/2026).

    python scripts/analyser_conformite.py releve.json [releve2.json …] > bilan.txt
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import profils_simules  # noqa: E402
from app.services import enchainement_cours as ec  # noqa: E402

VIDES = set("""avec dans pour mais donc cette comme plus moins entre sont elle elles nous vous leur leurs deux trois
quatre point points autre autres alors aussi tout tous toute toutes sans sous vers chez être avoir fait faire même
quand celle celui ceux dont très bien ici voici voilà exemple rappel puis après avant chaque quel quelle une des les
est que qui par sur aux ses son ces pas ne se on il du de la le un et ou en au à""".split())


def mots(t: str) -> set:
    return {m for m in re.findall(r"[a-zà-ÿœ]{5,}", (t or "").lower()) if m not in VIDES}


def racines(ms) -> set:
    return {m[:6] for m in ms}


def nombres(t: str) -> set:
    t = (t or "").replace(" ", "").replace(" ", "")
    out = set()
    for n in re.findall(r"\d+(?:[.,]\d+)?", t):
        n = n.replace(",", ".")
        out.add(n.rstrip("0").rstrip(".") if "." in n else n)
    return out


EN_MOTS = {"zéro": "0", "un": "1", "une": "1", "deux": "2", "trois": "3", "quatre": "4", "cinq": "5", "six": "6",
           "sept": "7", "huit": "8", "neuf": "9", "dix": "10", "douze": "12", "vingt": "20", "cent": "100", "mille": "1000",
           "جوج": "2", "تلاتة": "3", "ربعة": "4", "خمسة": "5", "ستة": "6", "سبعة": "7", "تمنية": "8", "تسعود": "9", "عشرة": "10"}

DIAPOS = {d["id"]: d for deck in profils_simules.tous_les_decks() for d in ec.diapos_du_cours(deck)}


def placer(d: dict, texte: str) -> list:
    """Pour chaque geste : (mot, repère, dit à sa place ?, dit mais ailleurs ?) — même règle que `ec.gestes_du_tour`."""
    t = re.sub(r"<[^>]+>", " ", texte or "").lower()
    out, depuis = [], 0
    for g in d.get("gestes") or []:
        idx, ailleurs = -1, False
        for m in re.findall(r"[a-zà-ÿœ0-9']{4,}", (g.get("mot") or "").lower()):
            idx = t.find(m, depuis)
            if idx >= 0:
                break
            ailleurs = ailleurs or t.find(m) >= 0
        if idx < 0 and g.get("repere"):
            idx = t.find(g["repere"].replace("_", " ").lower(), depuis)
        if idx >= 0:
            depuis = idx
        out.append((g.get("mot") or "", g.get("repere") or g.get("commande") or "", idx >= 0, ailleurs and idx < 0))
    return out


def main(fichiers: list) -> None:
    tours = []
    for f in fichiers:
        for nom, journal in json.load(open(f, encoding="utf-8")).items():
            for i, t in enumerate(journal):
                if "eleve" in t and "erreur" not in t:
                    tours.append((nom, i, t))
    c = Counter()
    ex = {k: [] for k in ("doigt_non_dit", "doigt_ordre", "sans_geste", "point_non_dit", "nombre_hors_diapo",
                          "hors_sujet", "ecrit_non_lu", "rien_a_l_ecran")}
    par_matiere = {}
    for nom, i, t in tours:
        c["tours"] += 1
        d = DIAPOS.get(t.get("diapo_id") or "")
        if t.get("tour") != "explique" or not d:
            c["tours hors explication de diapositive"] += 1
            continue
        c["explications"] += 1
        mat = d["deck_id"].split("_")[0]
        pm = par_matiere.setdefault(mat, Counter())
        pm["explications"] += 1
        dit = t.get("affiche") or ""
        voix = " ".join(t.get("voix") or [])
        # 1. le doigt et la scène
        if d["figure"]:
            c["avec scène"] += 1
            if not any("show_media" in o for o in t.get("ouvert") or []):
                c["scène pas ouverte à ce tour"] += 1
            if d["gestes"]:
                c["avec gestes prévus"] += 1
                if not (t.get("gestes") or []):
                    c["gestes prévus mais aucun envoyé"] += 1
                    ex["sans_geste"].append(f"{nom}#{i} {d['id']}")
                pl = placer(d, dit)
                n_dits = sum(1 for p in pl if p[2])
                c["gestes"] += len(pl)
                c["gestes dont le mot est dit"] += n_dits
                c["gestes dont le mot est dit, mais pas dans l'ordre"] += sum(1 for p in pl if p[3])
                pm["gestes"] += len(pl)
                pm["gestes dits"] += n_dits
                if n_dits == len(pl):
                    c["tours où chaque geste tombe sur son mot"] += 1
                if n_dits * 2 < len(pl):
                    c["tours où moins de la moitié des gestes tombent sur leur mot"] += 1
                    ex["doigt_non_dit"].append(
                        f"{nom}#{i} {d['id']} : {n_dits}/{len(pl)} — non dits : "
                        + " ; ".join(f"« {p[0]} » → {p[1]}" for p in pl if not p[2])[:260])
                for p in pl:
                    if p[3]:
                        ex["doigt_ordre"].append(f"{nom}#{i} {d['id']} : « {p[0]} » → {p[1]}")
                c["_car"] += len(re.sub(r"<[^>]+>", " ", dit))
        else:
            c["sans scène (texte seul)"] += 1
            if not (t.get("ouvert") or t.get("carte")):
                c["sans scène et rien d'ouvert à l'écran"] += 1
                ex["rien_a_l_ecran"].append(f"{nom}#{i} {d['id']} « {d['titre']} »")
        # 2. ce que la diapositive écrit, est-ce dit ?
        r_dit = racines(mots(dit))
        for p in [x for x in ([d["trace"]] + list(d["points"])) if x and mots(x)]:
            c["lignes écrites"] += 1
            pm["lignes"] += 1
            m = racines(mots(p))
            if len(m & r_dit) / len(m) >= 0.34:
                c["lignes écrites dont il parle"] += 1
                pm["lignes dites"] += 1
            else:
                ex["point_non_dit"].append(f"{nom}#{i} {d['id']} : « {p[:150]} »")
        # 3. ce qu'il dit, est-ce sur la diapositive ?
        ecrit = " ".join([d["titre"], d["trace"], d["legende"], d["parle"]] + list(d["points"]))
        r_ecrit = racines(mots(ecrit)) | racines(mots(t.get("eleve") or ""))
        md = mots(dit)
        if md:
            hors = [m for m in md if m[:6] not in r_ecrit]
            c["_mots"] += len(md)
            c["_mots_hors"] += len(hors)
            if len(hors) / len(md) > 0.6:
                c["tours où il parle surtout d'autre chose que la diapositive"] += 1
                ex["hors_sujet"].append(f"{nom}#{i} {d['id']} « {d['titre']} » : {sorted(hors)[:12]}")
        n_ecrits = nombres(ecrit) | nombres(t.get("eleve") or "") | {EN_MOTS[m] for m in re.findall(r"[\w']+", ecrit.lower()) if m in EN_MOTS}
        inconnus = sorted({n for n in nombres(dit) if n not in ("0", "1", "2")} - n_ecrits)
        if inconnus:
            c["tours avec un nombre dit qui n'est pas sur la diapositive"] += 1
            pm["nombres hors diapo"] += 1
            m = re.search(r".{0,60}" + re.escape(inconnus[0]) + r".{0,50}", dit)
            ex["nombre_hors_diapo"].append(f"{nom}#{i} {d['id']} : {inconnus[:8]} — « " + (m.group(0) if m else "").replace("\n", " ") + " »")
        # 4. « c'est écrit » : la phrase citée est-elle sur la diapositive ?
        for q in re.findall(r"(?:كتب|مكتوب|نقرا|كنقراو)[^:]{0,25}:\s*([^\n.؟]{15,200})", dit):
            c["phrases annoncées comme écrites"] += 1
            mq = racines(mots(q))
            if mq and len(mq & racines(mots(d["trace"] + " " + " ".join(d["points"])))) / len(mq) < 0.6:
                c["phrases annoncées comme écrites, absentes de la diapositive"] += 1
                ex["ecrit_non_lu"].append(f"{nom}#{i} {d['id']} : dit « {q[:140]} » / écrit « {d['trace'][:140]} »")
        # 5. la voix : même texte que la bulle ?
        if voix:
            mv, ma = racines(mots(voix)), racines(mots(dit))
            if ma and len(ma - mv) / len(ma) > 0.15:
                c["tours où la voix ne dit pas tout ce qui est écrit dans la bulle"] += 1
    print("=== COMPTES ===")
    for k, v in c.items():
        if not k.startswith("_"):
            print(f"{v:5d}  {k}")
    if c["_mots"]:
        print(f"      mots français dits absents de la diapositive (texte, voix préparée, demande) : {100 * c['_mots_hors'] // c['_mots']} %")
    if c["avec gestes prévus"]:
        print(f"      durée moyenne estimée d'une réponse avec gestes : {c['_car'] / c['avec gestes prévus'] / ec.CARACTERES_PAR_SECONDE:.0f} s")
    print("\n=== PAR MATIÈRE ===")
    for m, pm in sorted(par_matiere.items()):
        print(m, dict(pm))
    for k, v in ex.items():
        print(f"\n=== {k} ({len(v)}) ===")
        for ligne in v[:14]:
            print(" -", ligne)


if __name__ == "__main__":
    main(sys.argv[1:])
