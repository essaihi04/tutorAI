"""Bilan atomique des équations écrites dans les exercices SVT ch. 1 (C, H, O, coenzyme A) — indépendant des générateurs.
Conventions du cours : ADP, Pi, ATP, GDP, GTP et « énergie » ne sont pas comptés (la phosphorylation est écrite sans eau) ;
NADH,H⁺ porte 2 H de plus que NAD⁺ ; FADH₂ 2 H de plus que FAD ; CoA-H = CoA + H."""
import re
from collections import Counter

_SUB = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")
IGNORES = {"ADP", "Pi", "ATP", "GDP", "GTP", "énergie", "NAD⁺", "NAD+", "FAD"}
SPECIAL = {"NADH,H⁺": Counter(H=2), "NADH,H+": Counter(H=2), "FADH₂": Counter(H=2), "FADH2": Counter(H=2)}
TERME = r"(?:\d+ )?[A-Z][A-Za-z0-9₀-₉⁺,\-]*"
EQ = re.compile(rf"{TERME}(?: \+ {TERME})* → {TERME}(?: \+ {TERME})*")


def atomes(sp):
    if sp in IGNORES:
        return Counter()
    if sp in SPECIAL:
        return Counter(SPECIAL[sp])
    s = sp.translate(_SUB).replace("-", "").replace("CoA", "Q")
    if not re.fullmatch(r"(?:[CHOQ]\d*)+", s):
        raise ValueError(f"espèce inconnue : {sp}")
    c = Counter()
    for el, n in re.findall(r"([CHOQ])(\d*)", s):
        c[el] += int(n or 1)
    return c


def cote(t):
    tot = Counter()
    for terme in t.split(" + "):
        m = re.fullmatch(r"(?:(\d+) )?(.+)", terme.strip())
        k = int(m.group(1) or 1)
        for el, n in atomes(m.group(2)).items():
            tot[el] += k * n
    return tot


def equations(texte):
    return EQ.findall(texte)


def equilibree(eq):
    g, d = eq.split(" → ")
    return cote(g) == cote(d)


def nb(eq, espece, cote_="droite"):
    """coefficient d'une espèce d'un côté (0 si absente)"""
    g, d = eq.split(" → ")
    for terme in (d if cote_ == "droite" else g).split(" + "):
        m = re.fullmatch(r"(?:(\d+) )?(.+)", terme.strip())
        if m.group(2) == espece:
            return int(m.group(1) or 1)
    return 0
