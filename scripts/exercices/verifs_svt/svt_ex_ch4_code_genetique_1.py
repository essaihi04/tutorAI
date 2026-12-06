"""Vérif. indépendante de svt_ex_ch4_code_genetique_1 (et de son similaire) : relit le JSON seulement."""
import re
CONTROLES = 0


def _un(enonce, O, pb, nom):
    global CONTROLES
    d = enonce["donnees"]; qs = {q["id"]: q for q in enonce["questions"]}
    m = re.search(r"triplets (\d+) à (\d+)", d[0]); n0, n1 = int(m.group(1)), int(m.group(2))
    norm = re.search(r"5′ ([ACGT ]+) 3′", d[0]).group(1).split()
    mut = re.search(r"5′ ([ACGT ]+) 3′", d[1]).group(1).split()
    CONTROLES += 1
    if len(norm) != n1 - n0 + 1 or len(mut) != len(norm):
        pb.append(f"{nom} : nombre de triplets ≠ numérotation {n0}–{n1}")
    # l'extrait du code (données et figure 3) doit dire vrai
    ext = O.extrait_code(d)
    for c, a in ext.items():
        CONTROLES += 1
        if O.CODE[c] != a:
            pb.append(f"{nom} : extrait faux {c} : {a} (vrai : {O.CODE[c]})")
    t3 = O.textes_figure(enonce["figures"][2])
    for c, a in ext.items():
        CONTROLES += 1
        i = t3.index(c) if c in t3 else -1
        if i < 0 or t3[i + 1].replace("codon stop", "Stop") != a:
            pb.append(f"{nom} : figure 3 ≠ données pour {c}")
    # figure 2 = données
    t2 = O.textes_figure(enonce["figures"][1]); CONTROLES += 1
    if " ".join(norm) not in " ".join(t2) or " ".join(mut) not in " ".join(t2) or str(n0) not in t2 or str(n1) not in t2:
        pb.append(f"{nom} : figure 2 ≠ données (séquences ou numéros)")
    # Q2 : ARNm et acides aminés
    arn_n, arn_m = O.arn_non_transcrit(" ".join(norm)), O.arn_non_transcrit(" ".join(mut))
    aa_n, s1 = O.traduire(arn_n); aa_m, s2 = O.traduire(arn_m)
    for c in arn_n + arn_m:
        CONTROLES += 1
        if c not in ext:
            pb.append(f"{nom} : codon {c} absent de l'extrait : la question 2 est impossible")
    a2 = qs["2"]["reponse"]["attendu"]; c2 = " ".join(l["texte"] for l in qs["2"]["correction"]["lignes"])
    for txt in (" ".join(arn_n), " ".join(arn_m), " – ".join(aa_n), " – ".join(aa_m)):
        CONTROLES += 2
        if txt not in a2: pb.append(f"{nom} Q2 : attendu sans « {txt} »")
        if txt not in c2: pb.append(f"{nom} Q2 : correction sans « {txt} »")
    # Q3 : la différence
    diff = [(i, j) for i, (a, b) in enumerate(zip(norm, mut)) for j in range(3) if a[j] != b[j]]
    CONTROLES += 1
    if len(diff) != 1:
        pb.append(f"{nom} : {len(diff)} nucléotides différents (une substitution attendue)"); return
    i, j = diff[0]; num = n0 + i; rang = ["1er", "2e", "3e"][j]
    a3 = qs["3"]["reponse"]["attendu"]
    for txt in (f"triplet {num}", f"{rang} nucléotide", f"remplacé par {mut[i][j]}", f"{arn_n[i]} devient {arn_m[i]}",
                f"{aa_n[i]} est remplacé par {aa_m[i]}", "substitution"):
        CONTROLES += 1
        if txt not in a3: pb.append(f"{nom} Q3 : attendu sans « {txt} »")
    CONTROLES += 1
    if (aa_n[i] != aa_m[i]) != ("faux-sens" in a3):
        pb.append(f"{nom} Q3 : type (faux-sens) incohérent avec la traduction")
    a4 = qs["4"]["reponse"]["attendu"]
    for txt in (f"triplet {num}", arn_m[i], aa_m[i], "non fonctionnelle"):
        CONTROLES += 1
        if txt not in a4: pb.append(f"{nom} Q4 : attendu sans « {txt} »")
    # Q5 : la mutation annoncée dans le texte
    m5 = re.search(r"triplet (\d+) de ce brin est devenu ([ACGT]{3}) au lieu de ([ACGT]{3})", qs["5"]["texte"])
    k = int(m5.group(1)) - n0; neuf, vieux = m5.group(2), m5.group(3)
    CONTROLES += 1
    if norm[k] != vieux: pb.append(f"{nom} Q5 : le texte cite {vieux}, le brin normal a {norm[k]}")
    c_av, c_ap = vieux.replace("T", "U"), neuf.replace("T", "U")
    for c in (c_av, c_ap):
        CONTROLES += 1
        if c not in ext: pb.append(f"{nom} Q5 : codon {c} absent de l'extrait")
    a5 = qs["5"]["reponse"]["attendu"]; CONTROLES += 2
    if (O.CODE[c_av] == O.CODE[c_ap]) != ("silencieuse" in a5): pb.append(f"{nom} Q5 : conclusion incohérente avec le code")
    if f"{c_av} devient {c_ap}" not in a5: pb.append(f"{nom} Q5 : codons non cités")
    # Q1 : le tableau dit bien que la protéine du groupe muté est non fonctionnelle
    t1 = O.textes_figure(enonce["figures"][0]); CONTROLES += 1
    if "non fonctionnelle" not in t1 or "fonctionnelle" not in t1:
        pb.append(f"{nom} Q1 : le document 1 ne montre pas l'état de la protéine")
    a1 = qs["1"]["reponse"]["attendu"]; CONTROLES += 1
    if a1.count("non fonctionnelle") != 1 or "relation protéine – caractère" not in a1:
        pb.append(f"{nom} Q1 : attendu incomplet")


def verifier(ex, O):
    pb = []
    _un(ex["enonce"], O, pb, "principal")
    _un(ex["similaire"]["enonce"], O, pb, "similaire")
    return pb
