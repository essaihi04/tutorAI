"""Vérification INDÉPENDANTE des exercices SVT « comme le bac » (décembre 2026).

Chaque exercice a son module scripts/exercices/verifs_svt/<id>.py avec une fonction verifier(ex, outils) -> [problèmes].
Le module relit SEULEMENT le JSON publié (énoncé, données, figures, réponses, corrections, similaire) et recalcule tout
depuis les données de l'énoncé : séquences traduites avec la table du code génétique écrite ICI (pas celle des
générateurs), valeurs recalculées, tendances décrites retrouvées dans les points des figures, correction cohérente.
Usage : python -X utf8 scripts/exercices/verifier_svt_bac.py [id ...]   → « OK » ou la liste des problèmes ; code 1 si échec.
"""
import importlib.util, json, re, sys
from pathlib import Path

R = Path(__file__).resolve().parents[2]
D = R / "frontend" / "public" / "media" / "exercices"
V = Path(__file__).resolve().parent / "verifs_svt"

# ── table du code génétique, écrite case par case (indépendante de _svt_bac.py) ──
_TABLE = """
UUU Phe UUC Phe UUA Leu UUG Leu UCU Ser UCC Ser UCA Ser UCG Ser UAU Tyr UAC Tyr UAA Stop UAG Stop UGU Cys UGC Cys UGA Stop UGG Trp
CUU Leu CUC Leu CUA Leu CUG Leu CCU Pro CCC Pro CCA Pro CCG Pro CAU His CAC His CAA Gln CAG Gln CGU Arg CGC Arg CGA Arg CGG Arg
AUU Ile AUC Ile AUA Ile AUG Met ACU Thr ACC Thr ACA Thr ACG Thr AAU Asn AAC Asn AAA Lys AAG Lys AGU Ser AGC Ser AGA Arg AGG Arg
GUU Val GUC Val GUA Val GUG Val GCU Ala GCC Ala GCA Ala GCG Ala GAU Asp GAC Asp GAA Glu GAG Glu GGU Gly GGC Gly GGA Gly GGG Gly
"""
_m = _TABLE.split()
CODE = dict(zip(_m[0::2], _m[1::2]))
assert len(CODE) == 64


class Outils:
    CODE = CODE

    @staticmethod
    def triplets(s):
        s = re.sub(r"[^ACGTU]", "", s)
        return [s[i:i + 3] for i in range(0, len(s) - len(s) % 3, 3)]

    @staticmethod
    def arn_non_transcrit(s):
        return [t.replace("T", "U") for t in Outils.triplets(s)]

    @staticmethod
    def arn_transcrit(s_3_5):
        c = {"A": "U", "T": "A", "C": "G", "G": "C"}
        return Outils.triplets("".join(c[b] for b in re.sub(r"[^ACGT]", "", s_3_5)))

    @staticmethod
    def traduire(codons):
        out = []
        for c in codons:
            if CODE[c] == "Stop":
                return out, c
            out.append(CODE[c])
        return out, None

    @staticmethod
    def nombre(t):
        """premier nombre d'un texte (virgule décimale)"""
        m = re.search(r"-?\d+(?:[.,]\d+)?", t)
        return float(m.group(0).replace(",", ".")) if m else None

    @staticmethod
    def textes_figure(fig):
        return [e["t"] for e in fig.get("elements", []) if e.get("f") == "texte"]

    @staticmethod
    def series(fig):
        """les lignes brisées d'une figure : [(couleur, [(x, y)])]"""
        return [(e.get("couleur"), [tuple(p) for p in e["pts"]]) for e in fig.get("elements", []) if e.get("f") == "ligne" and e.get("epais")]

    @staticmethod
    def barres(fig):
        """rectangles remplis d'un histogramme : [(couleur, x0, x1, hauteur)]"""
        return [(e.get("couleur"), e["de"][0], e["a"][0], e["a"][1]) for e in fig.get("elements", []) if e.get("f") == "rect" and e.get("remplir") and e["de"][1] == 0]

    @staticmethod
    def extrait_code(donnees):
        """« Extrait du code génétique : UCU : Ser ; … » → {codon: aa}"""
        for l in donnees:
            if l.startswith("Extrait du code génétique"):
                return {c: a.strip().replace("codon stop", "Stop") for c, a in re.findall(r"([ACGU]{3}) : ([^;]+)", l)}
        return {}

    @staticmethod
    def structure(ex):
        pb = []
        qs, sq = ex["enonce"]["questions"], ex["similaire"]["enonce"]["questions"]
        if [q["id"] for q in qs] != [q["id"] for q in sq]:
            pb.append("similaire : questions différentes du principal")
        for q in qs + sq:
            if q.get("points") is None:
                pb.append(f"Q{q['id']} : pas de barème")
        for q in qs:
            for a in q["aides"]:
                if q["reponse"]["attendu"][:40] in a["texte"]:
                    pb.append(f"Q{q['id']} : une aide donne la réponse")
        return pb


def main(ids):
    if not ids:
        ids = sorted(p.stem for p in V.glob("svt_ex_*.py"))
    echecs = 0
    for i in ids:
        sp = importlib.util.spec_from_file_location(i, V / f"{i}.py"); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
        ex = json.load(open(D / f"{i}.json", encoding="utf-8"))
        pb = Outils.structure(ex) + m.verifier(ex, Outils)
        n = getattr(m, "CONTROLES", "?")
        if pb:
            echecs += 1
            print(f"ÉCHEC {i}"); [print("   ", p) for p in pb]
        else:
            print(f"OK    {i}  ({n} contrôles)")
    sys.exit(1 if echecs else 0)


if __name__ == "__main__":
    main(sys.argv[1:])
