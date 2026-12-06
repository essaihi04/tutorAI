"""Vérif. indépendante de svt_ex_ch4_alleles_2 (et de son similaire) : relit le JSON seulement."""
import re
CONTROLES = 0


def _ok(c, pb, msg):
    global CONTROLES
    CONTROLES += 1
    if not c:
        pb.append(msg)


def _un(en, O, pb, nom):
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    n0 = int(re.search(r"triplets (\d+) à (\d+)", d[0]).group(1))
    noms = [re.match(r"(\w+) \(", l).group(1) for l in d[:3]]
    seq = [re.search(r"5′ ([ACGT ]+) 3′", l).group(1).split() for l in d[:3]]
    ref, sub, add = ("".join(s) for s in seq)
    t2 = " ".join(O.textes_figure(en["figures"][1]))
    for s in seq:
        _ok(" ".join(s) in t2, pb, f"{nom} : figure 2 ≠ données")
    ext = O.extrait_code(d)
    for c, a in ext.items():
        _ok(O.CODE[c] == a, pb, f"{nom} : extrait faux {c}")
    # nombre d'allèles = nombre de séquences différentes
    nb = len({" ".join(s) for s in seq})
    _ok(nb == 3 and "Trois allèles" in qs["2"]["reponse"]["attendu"], pb, f"{nom} Q2 : {nb} séquences différentes")
    # substitution
    diff = [i for i in range(18) if ref[i] != sub[i]]
    _ok(len(diff) == 1, pb, f"{nom} : {noms[1]} n'est pas une substitution unique")
    p = diff[0]; a3 = qs["3"]["reponse"]["attendu"]
    for t in (f"{noms[1]} : substitution du {['1er', '2e', '3e'][p % 3]} nucléotide du triplet {n0 + p // 3} : {ref[p]} est remplacé par {sub[p]}",):
        _ok(t in a3, pb, f"{nom} Q3 : « {t} » absent")
    # addition : première différence = nucléotide ajouté, la suite = la référence décalée
    q = next(i for i in range(18) if ref[i] != add[i])
    _ok(add[q + 1:] == ref[q:17], pb, f"{nom} : {noms[2]} n'est pas une addition d'un nucléotide")
    for t in (f"addition d'un nucléotide {add[q]} au niveau du triplet {n0 + q // 3}", f"le {['1er', '2e', '3e'][q % 3]} nucléotide de ce triplet", "décalage du cadre de lecture"):
        _ok(t in a3, pb, f"{nom} Q3 : « {t} » absent")
    # acides aminés
    aa = [O.traduire(O.arn_non_transcrit(" ".join(s))) for s in seq]
    a4 = qs["4"]["reponse"]["attendu"]
    for (x, st), n in zip(aa, noms):
        _ok(st is None, pb, f"{nom} : codon stop inattendu")
        _ok(f"{n} : {' – '.join(x)}" in a4, pb, f"{nom} Q4 : acides aminés de {n} faux")
        for c in O.arn_non_transcrit(" ".join(seq[noms.index(n)])):
            _ok(c in ext, pb, f"{nom} : codon {c} absent de l'extrait")
    _ok(len({tuple(x) for x, _ in aa}) == 3, pb, f"{nom} : les trois protéines ne sont pas différentes")
    _ok(f"{aa[0][0][p // 3]} remplacé par {aa[1][0][p // 3]}" in a4, pb, f"{nom} Q4 : acide aminé substitué mal nommé")
    _ok(f"à partir du triplet {n0 + q // 3}" in a4 and aa[2][0][:q // 3] == aa[0][0][:q // 3] and aa[2][0][q // 3 + 1:] != aa[0][0][q // 3 + 1:],
        pb, f"{nom} Q4 : début du changement (addition) incohérent")
    # activités : document 1 = données = attendu
    act = re.findall(r"(\d+) %", d[3]); t1 = O.textes_figure(en["figures"][0])
    _ok(act == ["100", "30", "0"] and all(v in t1 for v in act), pb, f"{nom} : activités du document 1 incohérentes")
    _ok(all(f"{v} %" in a4 for v in act), pb, f"{nom} Q4 : activités absentes")
    a5 = qs["5"]["reponse"]["attendu"]
    for t in ("héréditaire", "substitution", "addition", "délétion", f"substitution a formé l'allèle {noms[1]}", f"addition l'allèle {noms[2]}"):
        _ok(t in a5, pb, f"{nom} Q5 : « {t} » absent")
    a1 = qs["1"]["reponse"]["attendu"]
    for t in ("locus", "forme", "même caractère"):
        _ok(t in a1, pb, f"{nom} Q1 : « {t} » absent")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
