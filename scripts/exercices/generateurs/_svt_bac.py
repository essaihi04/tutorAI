# Outils communs aux exercices SVT « comme le bac » (décembre 2026) : code génétique complet, nombres dits en
# français (voix), figures dessinées en code (tableau recréé, histogramme à barres jointives, courbes, brins d'ADN,
# extrait du code génétique) et petits constructeurs de questions.
# Usage dans un générateur :  from _svt_bac import *   (avec _outils : rep, qcm_facile, vf_facile, assoc_facile,
# diapo_sim, correction, aide, valeur, phrase, ecrire).
import re

# ───────────────────────── code génétique ─────────────────────────
L4 = "UCAG"
_AA = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG"
_ABR = {'F': 'Phe', 'L': 'Leu', 'S': 'Ser', 'Y': 'Tyr', '*': 'Stop', 'C': 'Cys', 'W': 'Trp', 'P': 'Pro', 'H': 'His',
        'Q': 'Gln', 'R': 'Arg', 'I': 'Ile', 'M': 'Met', 'T': 'Thr', 'N': 'Asn', 'K': 'Lys', 'V': 'Val', 'A': 'Ala',
        'D': 'Asp', 'E': 'Glu', 'G': 'Gly'}
CODE = {a + b + c: _ABR[_AA[16 * i + 4 * j + k]]
        for i, a in enumerate(L4) for j, b in enumerate(L4) for k, c in enumerate(L4)}
NOMS = {'Met': 'méthionine', 'Phe': 'phénylalanine', 'Gly': 'glycine', 'His': 'histidine', 'Lys': 'lysine',
        'Trp': 'tryptophane', 'Pro': 'proline', 'Asp': 'acide aspartique', 'Leu': 'leucine', 'Thr': 'thréonine',
        'Glu': 'acide glutamique', 'Gln': 'glutamine', 'Cys': 'cystéine', 'Val': 'valine', 'Ser': 'sérine',
        'Tyr': 'tyrosine', 'Arg': 'arginine', 'Ile': 'isoleucine', 'Asn': 'asparagine', 'Ala': 'alanine'}
_CA = {'A': 'U', 'U': 'A', 'C': 'G', 'G': 'C'}
_CADN = {'A': 'T', 'T': 'A', 'C': 'G', 'G': 'C'}


def triplets(seq):
    s = seq.replace(" ", "")
    return [s[i:i + 3] for i in range(0, len(s) - len(s) % 3, 3)]


def arn_du_non_transcrit(brin):
    """brin non transcrit (5′→3′) → ARNm (5′→3′) : T devient U."""
    return " ".join(triplets(brin.replace("T", "U")))


def arn_du_transcrit(brin_3_5):
    """brin transcrit écrit de 3′ vers 5′ → ARNm 5′→3′ (complémentaire, U à la place de T)."""
    return " ".join(triplets("".join({'A': 'U', 'T': 'A', 'C': 'G', 'G': 'C'}[b] for b in brin_3_5.replace(" ", ""))))


def complementaire_adn(brin):
    return " ".join(triplets("".join(_CADN[b] for b in brin.replace(" ", ""))))


def anticodon(c):
    return "".join(_CA[b] for b in c)


def traduire(arn, jusqu_au_stop=True):
    """→ (acides aminés, codon stop rencontré ou None)."""
    out = []
    for c in arn.split():
        a = CODE[c]
        if a == 'Stop':
            return out, c
        out.append(a)
    return out, None


def chaine(aas):
    return " – ".join(aas)


def epele(seq):
    """« AUG CCA » → « A U G، C C A » (les bases une à une, codons séparés)."""
    return "، ".join(" ".join(t) for t in seq.split())


def noms_dits(aas):
    return "، ".join(NOMS[a] for a in aas)


# ───────────────────────── nombres dits en français ─────────────────────────
_U = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize",
      "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"]
_D = {2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante"}


def _cent(n):
    if n < 20:
        return _U[n]
    d, u = divmod(n, 10)
    if d in (7, 9):
        base = "soixante" if d == 7 else "quatre-vingt"
        r = 10 + u
        if d == 7 and u == 1:
            return "soixante et onze"
        return base + "-" + _U[r]
    if d == 8:
        return "quatre-vingts" if u == 0 else "quatre-vingt-" + _U[u]
    if u == 0:
        return _D[d]
    if u == 1:
        return _D[d] + " et un"
    return _D[d] + "-" + _U[u]


def _mille(n):
    c, r = divmod(n, 100)
    if c == 0:
        return _cent(r)
    tete = "cent" if c == 1 else _U[c] + (" cents" if r == 0 else " cent")
    return tete if r == 0 else tete + " " + _cent(r)


def mots(n):
    """Entier → mots français (« 441 » → « quatre cent quarante et un »)."""
    n = int(n)
    if n < 0:
        return "moins " + mots(-n)
    if n < 1000:
        return _mille(n)
    m, r = divmod(n, 1000)
    tete = "mille" if m == 1 else _mille(m).replace("quatre-vingts", "quatre-vingt").replace(" cents", " cent") + " mille"
    return tete if r == 0 else tete + " " + _mille(r)


def dit(x):
    """Nombre écrit (« 4,75 », 12, 0.025) → mots (« quatre virgule soixante-quinze »)."""
    s = str(x).replace(".", ",").replace("−", "-")
    if "," not in s:
        return mots(int(s))
    e, d = s.split(",")
    zeros = len(d) - len(d.lstrip("0"))
    reste = d.lstrip("0")
    return mots(int(e or 0)) + " virgule " + " ".join(["zéro"] * zeros + ([mots(int(reste))] if reste else []))


def fr(x, dec=2):
    """1.5 → « 1,5 » ; 2.0 → « 2 »."""
    s = f"{x:.{dec}f}"
    if "." in s:
        s = s.rstrip("0").rstrip(".")
    return s.replace(".", ",")


# ───────────────────────── figures ─────────────────────────
def tableau(titre, legende, entetes, lignes, larg, hl=0.9):
    """Tableau recréé (schema à cadre). Une cellule peut être une liste de deux lignes de texte."""
    L = sum(larg); n = len(lignes) + 1; H = n * hl
    el = [{"f": "rect", "de": [0, 0], "a": [L, H], "couleur": "blanc"},
          {"f": "rect", "de": [0, H - hl], "a": [L, H], "couleur": "jaune", "remplir": "jaune"}]
    for i in range(1, n):
        el.append({"f": "ligne", "pts": [[0, round(H - i * hl, 3)], [L, round(H - i * hl, 3)]], "couleur": "faible"})
    x = 0
    for w in larg[:-1]:
        x += w
        el.append({"f": "ligne", "pts": [[round(x, 3), 0], [round(x, 3), H]], "couleur": "faible"})
    for r, ligne in enumerate([entetes] + lignes):
        x = 0
        for c, (cel, w) in enumerate(zip(ligne, larg)):
            yc = H - (r + 0.5) * hl
            txt = cel if isinstance(cel, list) else [cel]
            for k, t in enumerate(txt):
                dy = 0 if len(txt) == 1 else (0.2 if k == 0 else -0.22)
                el.append({"f": "texte", "at": [round(x + w / 2, 3), round(yc + dy, 3)], "t": str(t), "taille": "petit",
                           "couleur": "jaune" if r == 0 else ("blanc" if c == 0 else "cyan")})
            x += w
    return {"type": "schema", "titre": titre, "legende": legende, "cadre": {"l": round(L, 2), "h": round(H, 2)}, "elements": el}


def histogramme(titre, legende, groupes, series, ynom, yunite, ymax, ygrad, ratio=0.6, valeurs=True):
    """Histogramme à barres JOINTIVES (règle SVT du projet) : dans chaque groupe, les barres des séries se touchent ;
    un espace sépare les groupes. groupes = ["avant", "après"] ; series = [(nom, couleur, [v_groupe0, v_groupe1, ..])]."""
    ns = len(series); larg = 1.0; pas = ns * larg + 1.0
    el, grads = [], []
    for g, nomg in enumerate(groupes):
        x0 = 0.8 + g * pas
        grads.append([round(x0 + ns * larg / 2, 3), nomg])
        for s, (noms, coul, vals) in enumerate(series):
            v = vals[g]; xa = x0 + s * larg
            el.append({"f": "rect", "de": [round(xa, 3), 0], "a": [round(xa + larg, 3), v], "couleur": coul, "remplir": coul})
            if valeurs:
                el.append({"f": "texte", "at": [round(xa + larg / 2, 3), round(v + ymax * 0.035, 3)], "t": fr(v), "couleur": coul, "taille": "petit"})
    xmax = round(0.8 + len(groupes) * pas - 0.2, 3)
    if ns > 1:
        for s, (noms, coul, _) in enumerate(series):
            y = ymax * (0.95 - 0.08 * s)
            el.append({"f": "rect", "de": [round(xmax - 3.4, 3), round(y - ymax * 0.025, 3)], "a": [round(xmax - 3.0, 3), round(y + ymax * 0.025, 3)], "couleur": coul, "remplir": coul})
            el.append({"f": "texte", "at": [round(xmax - 2.9, 3), round(y, 3)], "t": noms, "couleur": coul, "taille": "petit", "ancre": "gauche"})
    return {"type": "courbe", "titre": titre, "legende": legende, "ratio": ratio,
            "axes": {"x": {"min": 0, "max": xmax, "nom": "", "graduations": grads},
                     "y": {"min": 0, "max": ymax, "nom": ynom, "unite": yunite, "graduations": ygrad}},
            "elements": el}


def courbes(titre, legende, xnom, xunite, xmax, xgrad, ynom, yunite, ymax, ygrad, series, ratio=0.6, points=True, ymin=0):
    """series = [(pts [(x, y)], couleur, texte_au_bout | None)] ; tracés en lignes brisées lissées, points de mesure."""
    el = []
    for pts, coul, txt in series:
        el.append({"f": "ligne", "pts": [[x, y] for x, y in pts], "couleur": coul, "epais": True, "lisse": True})
        if points:
            el += [{"f": "point", "at": [x, y], "couleur": coul} for x, y in pts]
        if txt:
            x, y = pts[-1]
            el.append({"f": "texte", "at": [x, round(y + (ymax - ymin) * 0.05, 3)], "t": txt, "couleur": coul, "taille": "petit", "ancre": "droite"})
    return {"type": "courbe", "titre": titre, "legende": legende, "ratio": ratio,
            "axes": {"x": {"min": 0, "max": xmax, "nom": xnom, "unite": xunite, "graduations": xgrad},
                     "y": {"min": ymin, "max": ymax, "nom": ynom, "unite": yunite, "graduations": ygrad}},
            "elements": el}


def fig_brins(titre, legende, lignes, num_depart, sens="5′ → 3′", marque=None):
    """Fragments d'ADN alignés en triplets numérotés. lignes = [(nom, "TAC GGA ...")] ; marque = indice (0..) d'un
    triplet à encadrer (la différence n'est PAS marquée par défaut : l'élève la trouve)."""
    n = max(len(s.split()) for _, s in lignes)
    pas = 1.25; x0 = 3.4
    L = x0 + n * pas + 0.9; H = 1.0 + 0.85 * len(lignes) + 0.6
    el = [{"f": "texte", "at": [0.1, H - 0.45], "t": "n° du triplet", "couleur": "faible", "taille": "petit", "ancre": "gauche"}]
    for j in range(n):
        el.append({"f": "texte", "at": [round(x0 + j * pas, 3), H - 0.45], "t": str(num_depart + j), "couleur": "jaune", "taille": "petit"})
    for i, (nom, s) in enumerate(lignes):
        y = round(H - 1.25 - i * 0.85, 3)
        el.append({"f": "texte", "at": [0.1, y], "t": nom, "couleur": "orange", "taille": "petit", "ancre": "gauche"})
        for j, t in enumerate(s.split()):
            el.append({"f": "texte", "at": [round(x0 + j * pas, 3), y], "t": t, "couleur": "blanc"})
    if marque is not None:
        el.append({"f": "rect", "de": [round(x0 + marque * pas - 0.55, 3), 0.55], "a": [round(x0 + marque * pas + 0.55, 3), H - 0.75], "couleur": "rouge", "trait": "pointille"})
    el.append({"f": "fleche", "de": [x0 - 0.4, 0.3], "a": [round(x0 + (n - 1) * pas + 0.4, 3), 0.3], "couleur": "vert", "texte": "sens de lecture " + sens, "pos": "s"})
    return {"type": "schema", "titre": titre, "legende": legende, "cadre": {"l": round(L, 2), "h": round(H, 2)}, "elements": el}


def fig_code(titre, codons, legende="Extrait du tableau du code génétique : codons de l'ARNm et acides aminés correspondants."):
    """Extrait du code génétique recréé en tableau (deux colonnes codon | acide aminé)."""
    cods = list(dict.fromkeys(codons)); n = len(cods); par = (n + 1) // 2
    h = par * 0.6 + 1.0
    els = []
    for col in range(2):
        x0 = 0.3 + col * 5.1
        els += [{"f": "rect", "de": [x0, 0.2], "a": [x0 + 4.7, round(h - 0.2, 2)], "couleur": "faible"},
                {"f": "texte", "at": [x0 + 1.0, round(h - 0.55, 2)], "t": "codon", "couleur": "cyan", "taille": "petit"},
                {"f": "texte", "at": [x0 + 3.2, round(h - 0.55, 2)], "t": "acide aminé", "couleur": "cyan", "taille": "petit"},
                {"f": "ligne", "pts": [[x0, round(h - 0.85, 2)], [x0 + 4.7, round(h - 0.85, 2)]], "couleur": "faible"},
                {"f": "ligne", "pts": [[x0 + 2.0, 0.2], [x0 + 2.0, round(h - 0.2, 2)]], "couleur": "faible"}]
    for i, c in enumerate(cods):
        col, r = divmod(i, par); x0 = 0.3 + col * 5.1; y = round(h - 1.2 - r * 0.6, 2)
        a = CODE[c]
        els.append({"f": "texte", "at": [x0 + 1.0, y], "t": c, "couleur": "blanc"})
        els.append({"f": "texte", "at": [x0 + 3.2, y], "t": "codon stop" if a == 'Stop' else a, "couleur": "rouge" if a == 'Stop' else "vert"})
    return {"type": "schema", "titre": titre, "cadre": {"l": 10.4, "h": round(h, 2)}, "legende": legende, "elements": els}


def donnees_code(codons):
    cods = list(dict.fromkeys(codons))
    lignes = ["Extrait du code génétique : " + " ; ".join(f"{c} : {'codon stop' if CODE[c] == 'Stop' else CODE[c]}" for c in cods)]
    noms = sorted({CODE[c] for c in cods if CODE[c] != 'Stop'})
    lignes.append("Abréviations : " + " ; ".join(f"{a} = {NOMS[a]}" for a in noms))
    return lignes


# ───────────────────────── constructeurs ─────────────────────────
def Q(id_, points, texte, texte_dit, reponse, clavier, aides, correction, explication, facile):
    return {"id": id_, "points": points, "texte": texte, "texte_dit": texte_dit, "reponse": reponse, "clavier": clavier,
            "aides": aides, "correction": correction, "explication": explication, "facile": facile}


def QS(id_, points, texte, reponse, clavier, correction):
    """Question du similaire : réponse, clavier, correction seulement."""
    return {"id": id_, "points": points, "texte": texte, "reponse": reponse, "clavier": clavier, "correction": correction}


def clavier(aides, pieges):
    assert 8 <= len(aides) <= 14, f"clavier : {len(aides)} aides (8 à 14)"
    assert 2 <= len(pieges) <= 5, f"clavier : {len(pieges)} pièges (2 à 5)"
    for a in aides:
        assert len(a.split()) <= 6, f"aide trop longue : {a}"
    return {"aides": aides, "pieges": pieges}


def sans_chiffre(*textes):
    """Contrôle local : aucune voix ne dit un chiffre."""
    for t in textes:
        assert not re.search(r"\d", t), f"chiffre dans une voix : {t[:80]}"
