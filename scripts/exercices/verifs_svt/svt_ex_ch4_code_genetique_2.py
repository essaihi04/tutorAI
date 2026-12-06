"""Vérif. indépendante de svt_ex_ch4_code_genetique_2 (et de son similaire) : relit le JSON seulement."""
import re
CONTROLES = 0


def _ok(cond, pb, msg):
    global CONTROLES
    CONTROLES += 1
    if not cond:
        pb.append(msg)


def _un(en, O, pb, nom):
    d = en["donnees"]; qs = {q["id"]: q for q in en["questions"]}
    m = re.search(r"triplets (\d+) à (\d+)", d[0]); n0 = int(m.group(1)); n1 = int(m.group(2))
    bt = {k: re.search(r"3′ ([ACGT ]+) 5′", d[i]).group(1).split() for i, k in enumerate(("N", "m1", "m2"))}
    for k, v in bt.items():
        _ok(len(v) == n1 - n0 + 1, pb, f"{nom} : {k} n'a pas {n1 - n0 + 1} triplets")
    # figure 1 = données
    t1 = " ".join(O.textes_figure(en["figures"][0]))
    for k, v in bt.items():
        _ok(" ".join(v) in t1, pb, f"{nom} : figure 1 ≠ données pour {k}")
    fl = " ".join(e.get("texte", "") for e in en["figures"][0]["elements"] if e.get("f") == "fleche")
    _ok("3′ → 5′" in fl, pb, f"{nom} : orientation du brin transcrit absente de la figure")
    ext = O.extrait_code(d)
    for c, a in ext.items():
        _ok(O.CODE[c] == a, pb, f"{nom} : extrait faux {c} : {a}")
    t2 = O.textes_figure(en["figures"][1])
    for c, a in ext.items():
        i = t2.index(c) if c in t2 else -1
        _ok(i >= 0 and t2[i + 1].replace("codon stop", "Stop") == a, pb, f"{nom} : figure 2 ≠ données pour {c}")
    arn = {k: O.arn_transcrit(" ".join(v)) for k, v in bt.items()}
    tr = {k: O.traduire(v) for k, v in arn.items()}
    # tous les codons à lire (jusqu'au stop) sont dans l'extrait
    for k in arn:
        aa, st = tr[k]
        for c in arn[k][:len(aa) + (1 if st else 0)]:
            _ok(c in ext, pb, f"{nom} : codon {c} ({k}) absent de l'extrait")
    a1 = qs["1"]["reponse"]["attendu"]; c1 = " ".join(l["texte"] for l in qs["1"]["correction"]["lignes"])
    for k in arn:
        _ok(f"5′ {' '.join(arn[k])} 3′" in a1, pb, f"{nom} Q1 : ARNm {k} faux ou absent de l'attendu")
        _ok(f"5′ {' '.join(arn[k])} 3′" in c1, pb, f"{nom} Q1 : ARNm {k} absent de la correction")
    a2 = qs["2"]["reponse"]["attendu"]
    for k in arn:
        _ok(" – ".join(tr[k][0]) in a2, pb, f"{nom} Q2 : acides aminés {k} faux")
    _ok(tr["N"][1] is None and tr["m1"][1] is None and tr["m2"][1] is not None, pb, f"{nom} : stop attendu seulement dans m2")
    i_stop = len(tr["m2"][0]); tri_stop = n0 + i_stop
    _ok(f"{tr['m2'][1]} : codon stop" in a2 and f"triplet {tri_stop}" in a2, pb, f"{nom} Q2 : codon stop ou son triplet absent")
    # m1 : une seule substitution, silencieuse
    fN, f1, f2 = ("".join(bt[k]) for k in ("N", "m1", "m2"))
    diff = [i for i in range(len(fN)) if fN[i] != f1[i]]
    _ok(len(diff) == 1, pb, f"{nom} : m1 n'est pas une substitution unique"); p = diff[0]
    _ok(tr["m1"][0] == tr["N"][0], pb, f"{nom} : m1 non silencieuse")
    a3 = qs["3"]["reponse"]["attendu"]
    for t in (f"triplet {n0 + p // 3}", f"{['1er', '2e', '3e'][p % 3]} nucléotide", "silencieuse", "redondant",
              f"{arn['N'][p // 3]} devient {arn['m1'][p // 3]}"):
        _ok(t in a3, pb, f"{nom} Q3 : « {t} » absent")
    # m2 : délétion d'un nucléotide (comparaison sur la fenêtre)
    q = next(i for i in range(len(fN)) if fN[i] != f2[i])
    _ok(fN[q + 1:] == f2[q:len(fN) - 1], pb, f"{nom} : m2 n'est pas une délétion d'un nucléotide")
    # la base perdue peut être n'importe laquelle d'une suite identique : on prend la 1re position différente
    a4 = qs["4"]["reponse"]["attendu"]
    for t in ("Délétion", f"triplet {n0 + q // 3}", f"({fN[q]})", "Décalage du cadre de lecture", f"triplet {tri_stop}",
              f"{tri_stop} − 1 = {tri_stop - 1}", "non fonctionnelle"):
        _ok(t in a4, pb, f"{nom} Q4 : « {t} » absent")
    # document 3 et données : longueurs cohérentes avec les séquences
    lg = re.search(r"allèle N : (\d+) acides aminés.*allèle m1 : (\d+) acides aminés.*allèle m2 : (\d+) acides aminés, activité (\d+)", " ".join(d))
    nN, n1_, n2, act2 = map(int, lg.groups())
    _ok(n1_ == nN and n2 == tri_stop - 1 and act2 == 0, pb, f"{nom} : longueurs du document 3 incohérentes avec les séquences")
    t3 = O.textes_figure(en["figures"][2])
    _ok(t3.count(str(nN)) == 2 and str(n2) in t3, pb, f"{nom} : figure 3 ≠ données")
    # Q5 : 3 (N + 1)
    r5 = qs["5"]["reponse"]; n5 = int(re.search(r"compte (\d+) acides aminés", qs["5"]["texte"]).group(1))
    _ok(n5 == nN, pb, f"{nom} Q5 : longueur du texte ≠ document 3")
    _ok(r5["valeur"] == 3 * (n5 + 1) and str(3 * (n5 + 1)) in r5["attendu"], pb, f"{nom} Q5 : valeur fausse")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
