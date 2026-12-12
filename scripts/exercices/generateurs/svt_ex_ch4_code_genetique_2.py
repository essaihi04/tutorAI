# Exercice SVT ch. 4 (relation gène – protéine) — niveau difficile (« Supérieur »), « comme le bac ».
# Compétence visée : svt_ch4_relation_gene_proteine/C5 (code génétique : ARNm → acides aminés), avec C4, C7, C8.
# Ce qu'il entraîne, au-dessus du national mais dans sa forme : ARNm à partir du BRIN TRANSCRIT écrit 3′ → 5′
# (complémentarité, A en face de T donne U, orientation 5′ → 3′ de l'ARNm) pour TROIS allèles ; lecture du tableau du
# code (1re, 2e, 3e lettre : piège 2026 R) ; mutation silencieuse expliquée par la redondance du code ; délétion d'un
# nucléotide → décalage du cadre de lecture → codon stop prématuré → protéine courte (longueur confrontée au tableau des
# protéines) → non fonctionnelle → caractère ; calcul du nombre de nucléotides codants (3N + 3 avec le codon stop).
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C5 : formulations 2026 R, 2025 R, 2023 N ; attendus 2026 R (ARNm normal et muté, séquences
#     lues dans le tableau, type de mutation + rang + numéro du triplet, conséquence) ; pièges 2026 R (ordre de lecture du
#     tableau) et 2025 N (brin transcrit / non transcrit) ;
#   - national 2022 N exercice 1 (allèle anormal avec décalage, documents 2 et 3) et 2025 N exercice 2 (substitution au
#     triplet 149) : modèles de structure ; ici une autre situation (bactéries résistantes à l'ampicilline, enzyme
#     pénicillinase ; similaire : levures et galactose), d'autres séquences, d'autres numéros de triplets ;
#   - banque : svt_ex_ch4_deletion_1 (mucoviscidose, CFTR), _non_sens_1 (Duchenne), _substitution_1 (PCU),
#     _code_genetique_1 (brin non transcrit, poissons) : situations différentes ; ici trois allèles à la fois, brin
#     transcrit, et une mutation silencieuse à côté d'une délétion.
# Données construites à l'envers (ARNm choisi, puis brins dérivés) et vérifiées ci-dessous avec le code génétique complet.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/relation_gene_proteine-tableau/"
BRINS = SIM + "transcription.html?vue=brins"
TABLEAU = SIM + "code_genetique.html?vue=tableau"
PROP = SIM + "code_genetique.html?vue=proprietes"
MUT = SIM + "mutation.html?vue=mutation"
CODONS = SIM + "code_genetique.html?vue=codons"

_COMP_ARN_ADN = {'A': 'T', 'U': 'A', 'C': 'G', 'G': 'C'}


def brin_transcrit(arn):
    """ARNm 5′→3′ → brin transcrit écrit 3′→5′ (complémentaire, base à base)."""
    return " ".join(triplets("".join(_COMP_ARN_ADN[b] for b in arn.replace(" ", ""))))


def jeu(arn9, num0, sil, dele, n_aa):
    """arn9 : 9 codons de l'ARNm normal (le 9e reste caché, il complète la fenêtre après la délétion) ;
    sil = (indice du triplet, rang, nouvelle base ARN) ; dele = (indice du triplet, rang) ; n_aa = longueur de la protéine normale."""
    cods = arn9.split(); assert len(cods) == 9
    flat = "".join(cods)
    i, r, b = sil
    f1 = list(flat); f1[3 * i + r] = b; f1 = "".join(f1)
    j, s = dele
    f2 = flat[:3 * j + s] + flat[3 * j + s + 1:]
    d = {"num0": num0, "n_aa": n_aa}
    d["arn_N"] = " ".join(triplets(flat)[:8]); d["arn_m1"] = " ".join(triplets(f1)[:8]); d["arn_m2"] = " ".join(triplets(f2)[:8])
    for k in ("N", "m1", "m2"):
        d["bt_" + k] = brin_transcrit(d["arn_" + k])
        assert arn_du_transcrit(d["bt_" + k]) == d["arn_" + k]
        d["aa_" + k], d["stop_" + k] = traduire(d["arn_" + k])
    assert d["stop_N"] is None and d["stop_m1"] is None and len(d["aa_N"]) == 8
    assert d["aa_m1"] == d["aa_N"] and d["arn_m1"] != d["arn_N"], "m1 doit être silencieuse"
    assert d["stop_m2"] is not None, "m2 doit faire apparaître un codon stop dans la fenêtre"
    d["i_sil"], d["r_sil"] = i, r
    d["tri_sil"] = num0 + i
    d["cod_sil_N"], d["cod_sil"] = d["arn_N"].split()[i], d["arn_m1"].split()[i]
    d["bt_sil_N"], d["bt_sil"] = d["bt_N"].split()[i], d["bt_m1"].split()[i]
    d["i_del"], d["r_del"], d["tri_del"] = j, s, num0 + j
    d["base_del_bt"] = d["bt_N"].split()[j][s]               # nucléotide perdu, lu sur le brin transcrit
    d["i_stop"] = len(d["aa_m2"]); d["tri_stop"] = num0 + d["i_stop"]
    assert d["arn_m2"].split()[d["i_stop"]] == d["stop_m2"]
    d["long_m2"] = d["tri_stop"] - 1                         # triplet 1 = AUG (acide aminé n° 1) ; le stop ne code rien
    d["nt"] = 3 * n_aa + 3
    # vérifier que la mutation m2 est bien une délétion d'UN nucléotide sur le brin transcrit
    bt, bt2 = d["bt_N"].replace(" ", ""), d["bt_m2"].replace(" ", "")
    p = 3 * j + s
    assert bt[:p] == bt2[:p] and bt[p + 1:24] == bt2[p:23]
    # piège : lire le brin transcrit en changeant seulement T en U (sans complémentarité)
    d["pieges"] = [t.replace("T", "U") for t in d["bt_N"].split()[:3]]
    return d


RANG = {0: "1er", 1: "2e", 2: "3e"}
RANG_DIT = {0: "le premier", 1: "le deuxième", 2: "le troisième"}

# ── principal : pénicillinase (bactéries résistantes à l'ampicilline), triplets 61 à 68 ──
A = jeu("GCA CUG AAG UCA GCU GUA AGC CCU GGA", 61, (4, 2, "C"), (2, 2), 286)
assert A["aa_N"] == ['Ala', 'Leu', 'Lys', 'Ser', 'Ala', 'Val', 'Ser', 'Pro']
assert A["arn_m2"] == "GCA CUG AAU CAG CUG UAA GCC CUG" and A["tri_stop"] == 66 and A["long_m2"] == 65 and A["nt"] == 861
assert A["tri_sil"] == 65 and A["tri_del"] == 63 and A["base_del_bt"] == "C"
# ── similaire : enzyme G des levures (utilisation du galactose), triplets 140 à 147 ──
B = jeu("UCC GAA CGC UUA CAU GUG ACU CCA GGG", 140, (3, 0, "C"), (2, 0), 412)
assert B["arn_m2"] == "UCC GAA GCU UAC AUG UGA CUC CAG" and B["tri_stop"] == 145 and B["long_m2"] == 144 and B["nt"] == 1239
assert B["aa_N"][3] == "Leu" and B["cod_sil"] == "CUA"


def extrait(d, en_plus):
    cods = []
    for k in ("N", "m1"):
        cods += d["arn_" + k].split()
    cods += d["arn_m2"].split()[:d["i_stop"] + 1]
    cods += d["pieges"] + en_plus
    return list(dict.fromkeys(cods))


EXT_A = extrait(A, ["UGA", "AUG"])
EXT_B = extrait(B, ["UAA", "GGA"])
for d, ext in ((A, EXT_A), (B, EXT_B)):
    for k in ("N", "m1"):
        assert all(c in ext for c in d["arn_" + k].split())
    assert all(c in ext for c in d["arn_m2"].split()[:d["i_stop"] + 1])


def doc1(d, nom_prot, carac, val_n, val_m):
    return fig_brins(f"Document 1 : brin transcrit d'un fragment de trois allèles du gène de {nom_prot}",
                     f"Brin transcrit écrit de 3′ vers 5′, du triplet {d['num0']} au triplet {d['num0'] + 7} (le triplet 1 correspond au codon d'initiation AUG).",
                     [("allèle N", d["bt_N"]), ("allèle m1", d["bt_m1"]), ("allèle m2", d["bt_m2"])], d["num0"], sens="3′ → 5′")


def doc2(ext):
    return fig_code("Document 2 : extrait du tableau du code génétique", ext)


def doc3(d, carac, etats):
    return tableau("Document 3 : protéines produites et caractère", f"Protéine codée par chacun des trois allèles et {carac[0]}.",
                   ["", "allèle N", "allèle m1", "allèle m2"],
                   [["Longueur (acides aminés)", str(d["n_aa"]), str(d["n_aa"]), str(d["long_m2"])],
                    ["Activité de l'enzyme (%)", "100", "100", "0"],
                    [carac[1], etats[0], etats[0], etats[1]]], [4.4, 2.2, 2.2, 2.2])


def donnees(d, ext, carac, etats):
    return ([f"Allèle N (brin transcrit, triplets {d['num0']} à {d['num0'] + 7}) : 3′ {d['bt_N']} 5′",
             f"Allèle m1 (brin transcrit, mêmes triplets) : 3′ {d['bt_m1']} 5′",
             f"Allèle m2 (brin transcrit, mêmes triplets) : 3′ {d['bt_m2']} 5′"]
            + donnees_code(ext)
            + [f"Protéine de l'allèle N : {d['n_aa']} acides aminés, activité 100 % ; allèle m1 : {d['n_aa']} acides aminés, activité 100 % ; "
               f"allèle m2 : {d['long_m2']} acides aminés, activité 0 %",
               f"{carac[1]} : allèle N {etats[0]} ; allèle m1 {etats[0]} ; allèle m2 {etats[1]}",
               "Le triplet 1 du gène correspond au codon d'initiation AUG (méthionine, acide aminé n° 1)."])


# ───────────── textes ─────────────
T1 = "En vous basant sur le document 1, donner la séquence de l'ARNm (orientée de 5′ vers 3′) correspondant au fragment de chacun des trois allèles. Justifier."
T2 = "En utilisant le document 2, donner la séquence des acides aminés correspondant à chacun des trois fragments d'ARNm."
def T3(nom): return f"Comparer l'allèle m1 à l'allèle N, puis expliquer pourquoi {nom} produite par m1 est aussi active que celle de N (document 3)."
def T4(nom, carac): return (f"Comparer l'allèle m2 à l'allèle N (type de mutation, nucléotide, triplet), puis expliquer la longueur de la protéine "
                            f"produite par m2 (document 3) et l'origine génétique de {carac}.")
def T5(d, nom): return (f"{nom[0].upper() + nom[1:]} normale compte {d['n_aa']} acides aminés. Calculer le nombre de nucléotides de la partie de l'ARNm qui est traduite, "
                        "du codon d'initiation jusqu'au codon stop inclus.")


def R1(d):
    return (f"Le brin transcrit est complémentaire de l'ARNm (A → U, T → A, C → G, G → C) ; écrit de 3′ vers 5′, il donne un ARNm orienté de 5′ vers 3′. "
            f"N : 5′ {d['arn_N']} 3′ ; m1 : 5′ {d['arn_m1']} 3′ ; m2 : 5′ {d['arn_m2']} 3′.")


def R2(d):
    return (f"N : {chaine(d['aa_N'])}. m1 : {chaine(d['aa_m1'])}. "
            f"m2 : {chaine(d['aa_m2'])}, puis {d['stop_m2']} : codon stop (arrêt de la traduction au triplet {d['tri_stop']}).")


def R3(d, nom):
    return (f"Substitution du {RANG[d['r_sil']]} nucléotide du triplet {d['tri_sil']} : {d['bt_sil_N']} devient {d['bt_sil']} sur le brin transcrit ; "
            f"le codon {d['cod_sil_N']} devient {d['cod_sil']}. Les deux codons codent le même acide aminé, {d['aa_N'][d['i_sil']]} (le code génétique est redondant) : "
            f"la séquence des acides aminés ne change pas, {nom} a la même structure, donc la même activité (100 %) : mutation silencieuse.")


def R4(d, nom, cons, phen):
    return (f"Délétion du {RANG[d['r_del']]} nucléotide ({d['base_del_bt']}) du triplet {d['tri_del']} du brin transcrit. "
            f"Décalage du cadre de lecture : les codons changent à partir du triplet {d['tri_del']} et un codon stop {d['stop_m2']} apparaît au triplet {d['tri_stop']}. "
            f"La traduction s'arrête : la protéine ne compte que {d['tri_stop']} − 1 = {d['long_m2']} acides aminés (au lieu de {d['n_aa']}), ce qui correspond au document 3. "
            f"Cette protéine courte est non fonctionnelle (activité 0 %) → {cons} → {phen}.")


def R5(d):
    return f"Codons traduits : {d['n_aa']} codons d'acides aminés + 1 codon stop ; nombre de nucléotides = 3 × ({d['n_aa']} + 1) = {d['nt']}"


def C1(d):
    return correction([
        ("1 : brin transcrit complémentaire de l'ARNm : A → U, T → A, C → G, G → C ; ARNm de 5′ vers 3′", "complémentaire"),
        (f"N : 5′ {d['arn_N']} 3′", "l'allèle N"),
        (f"m1 : 5′ {d['arn_m1']} 3′", "l'allèle m un"),
        (f"m2 : 5′ {d['arn_m2']} 3′", "l'allèle m deux")],
        f"question un. هادا brin transcrit: l'A R N messager complémentaire معاه. قدام A، U. قدام T، A. قدام C، G. قدام G، C. "
        f"و le brin مكتوب de trois prime vers cinq prime، إذن l'A R N messager كيتكتب de cinq prime vers trois prime. "
        f"l'allèle N كيعطي: {epele(d['arn_N'][:11])}، و الباقي بنفس الطريقة. l'allèle m un، تبدل غير codon واحد. "
        f"l'allèle m deux، كلشي تبدل من le triplet {dit(d['tri_del'])}.")


def C2(d):
    return correction([
        (f"2 : N : {chaine(d['aa_N'])}", "l'allèle N كيعطي"),
        (f"m1 : {chaine(d['aa_m1'])} (identique à N)", "نفس الشي"),
        (f"m2 : {chaine(d['aa_m2'])}, puis {d['stop_m2']} : codon stop", "codon stop")],
        f"question deux. l'allèle N كيعطي: {noms_dits(d['aa_N'])}. l'allèle m un كيعطي نفس الشي. "
        f"l'allèle m deux كيعطي: {noms_dits(d['aa_m2'])}، و من بعد {' '.join(d['stop_m2'])}: codon stop، la traduction كتحبس.")


def C3(d, nom_dit):
    return correction([
        (f"3 : substitution, {RANG[d['r_sil']]} nucléotide du triplet {d['tri_sil']} : codon {d['cod_sil_N']} → {d['cod_sil']}", "substitution"),
        (f"{d['cod_sil_N']} et {d['cod_sil']} codent {d['aa_N'][d['i_sil']]} : code génétique redondant", "redondant"),
        ("même séquence d'acides aminés → même protéine → même activité : mutation silencieuse", "mutation silencieuse")],
        f"question trois. ف le triplet {dit(d['tri_sil'])}، {RANG_DIT[d['r_sil']]} nucléotide تبدل: هادي substitution. "
        f"le codon {' '.join(d['cod_sil_N'])} ولا {' '.join(d['cod_sil'])}، و الجوج كيعطيو {NOMS[d['aa_N'][d['i_sil']]]}: le code génétique redondant. "
        f"نفس les acides aminés، إذن {nom_dit} ما تبدلاتش، و l'activité بقات cent pour cent: mutation silencieuse.")


def C4(d, cons_dit, phen_dit):
    return correction([
        (f"4 : délétion du nucléotide {d['base_del_bt']} ({RANG[d['r_del']]} du triplet {d['tri_del']})", "délétion"),
        (f"décalage du cadre de lecture → codon stop {d['stop_m2']} au triplet {d['tri_stop']}", "décalage du cadre de lecture"),
        (f"protéine de {d['tri_stop']} − 1 = {d['long_m2']} acides aminés (document 3)", "acides aminés بلاصة"),
        (f"protéine courte non fonctionnelle (0 %) → {phen_dit[1]}", "non fonctionnelle")],
        f"question quatre. ف le triplet {dit(d['tri_del'])}، nucléotide واحد ضاع: هادي délétion. "
        f"l'A R N messager كيتقرا ديما تلاتة تلاتة، إذن كاين décalage du cadre de lecture، و كيبان codon stop ف le triplet {dit(d['tri_stop'])}. "
        f"la protéine فيها غير {dit(d['long_m2'])} acides aminés بلاصة {dit(d['n_aa'])}، بحال ف le document trois. "
        f"la protéine قصيرة و non fonctionnelle، {cons_dit}، و {phen_dit[0]}.")


def C5(d):
    return correction([
        (f"5 : {d['n_aa']} codons pour les acides aminés + 1 codon stop = {d['n_aa'] + 1} codons", "codon stop"),
        (f"nombre de nucléotides = 3 × {d['n_aa'] + 1} = {d['nt']}", "fois trois")],
        f"question cinq. كل acide aminé عندو codon، و كنزيدو le codon stop: {dit(d['n_aa'])} plus un، égale {dit(d['n_aa'] + 1)} codons. "
        f"كل codon فيه trois nucléotides: {dit(d['n_aa'] + 1)} fois trois، égale {dit(d['nt'])} nucléotides.")


CLAV1 = clavier(["brin transcrit", "complémentaire", "A → U", "T → A", "C → G", "G → C", "5′", "3′", "ARNm", "allèle m1"],
                ["T → U seulement", "3′ … 5′ pour l'ARNm", "T"])
CLAV2 = clavier(["codon", "acide aminé", "–", "codon stop", "arrêt de la traduction", "1re lettre : ligne", "2e lettre : colonne", "3e lettre : case"],
                ["Stop comme acide aminé", "anticodon", "lire à partir de 3′"])
CLAV3 = clavier(["substitution", "triplet", "codon", "même acide aminé", "code génétique redondant", "même séquence", "même activité", "mutation silencieuse"],
                ["délétion", "faux-sens", "décalage du cadre de lecture"])
CLAV4 = clavier(["délétion", "nucléotide", "triplet", "décalage du cadre de lecture", "codon stop", "protéine courte", "acides aminés",
                 "non fonctionnelle", "→", "document 3"], ["substitution", "mutation silencieuse", "addition"])
CLAV5 = clavier(["codon", "3 nucléotides par codon", "codon stop", "acides aminés", "+ 1", "×", "=", "nucléotides"],
                ["3 × N seulement", "N / 3", "4 nucléotides par codon"])

NOM_A, NOM_B = "la pénicillinase", "l'enzyme G"
CARAC_A = ("la résistance des bactéries à l'ampicilline", "Bactéries sur milieu à ampicilline")
ETATS_A = ("résistantes (colonies)", "sensibles (aucune colonie)")
CARAC_B = ("la croissance des levures sur galactose", "Levures sur milieu à galactose")
ETATS_B = ("croissance", "pas de croissance")

sans_chiffre(C1(A)["parole"], C2(A)["parole"], C3(A, "")["parole"], C4(A, "", ("", ""))["parole"], C5(A)["parole"])

# valeurs citées dans les explications animées
assert A["bt_N"].split()[:6] == ["CGT", "GAC", "TTC", "AGT", "CGA", "CAT"] and A["arn_N"].split()[0] == "GCA" and CODE["GCA"] == "Ala"
assert (A["cod_sil_N"], A["cod_sil"]) == ("GCU", "GCC")

PH_A = ("les bactéries ما كيبقاوش résistantes، و ما كاين حتى colonie", "bactéries sensibles à l'ampicilline (aucune colonie)")
PH_B = ("les levures ما كيكبروش على le galactose", "pas de croissance sur galactose")

EX = {
  "id": "svt_ex_ch4_code_genetique_2", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "relation_gene_proteine", "cours": "svt_ch4_relation_gene_proteine",
  "titre": "Trois allèles d'une pénicillinase : brin transcrit, code génétique et protéine courte", "niveau": "difficile", "duree_min": 40,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Passer du brin transcrit (3′ → 5′) à l'ARNm (5′ → 3′)", "Traduire trois ARNm avec le code génétique, jusqu'au codon stop",
                  "Expliquer une mutation silencieuse par la redondance du code", "Expliquer une délétion : décalage, codon stop, protéine courte",
                  "Calculer le nombre de nucléotides traduits"],
  "enonce": {
    "intro": ("Certaines bactéries résistent à un antibiotique, l'ampicilline, grâce à une enzyme, la pénicillinase, qui détruit cet antibiotique. "
              "On étudie trois allèles du gène de cette enzyme : l'allèle N (bactéries résistantes) et deux allèles mutés, m1 et m2. "
              "Le document 1 présente le brin transcrit d'un fragment de ces trois allèles, écrit de 3′ vers 5′ ; le document 2 donne un extrait du tableau "
              "du code génétique ; le document 3 présente la protéine produite par chaque allèle et le comportement des bactéries sur un milieu contenant de l'ampicilline."),
    "intro_dit": ("نقراو l'énoncé. بعض les bactéries كيقاومو un antibiotique، l'ampicilline، بفضل une enzyme، la pénicillinase، اللي كتهرس هاد l'antibiotique. "
                  "كنقارنو trois allèles ديال le gène ديال هاد l'enzyme: l'allèle N، و جوج allèles mutés، m un و m deux. "
                  "le document un فيه le brin transcrit، مكتوب de trois prime vers cinq prime. le document deux فيه جزء من le code génétique. "
                  "و le document trois فيه la protéine ديال كل allèle، و شنو كيوقع ل les bactéries ف milieu فيه l'ampicilline."),
    "figures": [doc1(A, "la pénicillinase", None, None, None), doc2(EXT_A), doc3(A, CARAC_A, ETATS_A)],
    "donnees": donnees(A, EXT_A, CARAC_A, ETATS_A),
    "questions": [
      Q("1", 1, T1,
        "question un: استعمل le document un، وعطي la séquence ديال l'A R N messager، de cinq prime vers trois prime، ديال كل allèle، وبرر.",
        phrase(R1(A)), CLAV1,
        [aide("Le document 1 donne le brin TRANSCRIT : l'ARNm n'a pas la même séquence, il lui est complémentaire. Quelle base de l'ARN en face de A ? de T ?",
              "le document un فيه le brin transcrit: l'A R N messager ماشي نفس la séquence، هو complémentaire معاه. شمن base قدام A؟ و قدام T؟"),
         aide("Le brin est écrit de 3′ vers 5′ : l'ARNm écrit en face, base par base, va donc de 5′ vers 3′. Fais-le triplet par triplet pour les trois allèles.",
              "le brin مكتوب de trois prime vers cinq prime، إذن l'A R N messager اللي قدامو كيمشي de cinq prime vers trois prime. دير triplet par triplet، ل les trois allèles.")],
        C1(A), "ex_s1", "fa_s1"),
      Q("2", 1, T2,
        "question deux: استعمل le document deux، وعطي la séquence ديال les acides aminés ديال كل fragment.",
        phrase(R2(A)), CLAV2,
        [aide("Cherche chaque codon de tes ARNm dans le document 2, dans l'ordre de 5′ vers 3′.",
              "قلب على كل codon ف le document deux، بالترتيب، من cinq prime ل trois prime."),
         aide("Pour m2, arrête-toi dès que tu lis un codon stop : il ne donne aucun acide aminé, et ce qui suit n'est pas traduit.",
              "ف m deux، حبس ملي تلقى codon stop: ما كيعطي حتى acide aminé، و ما كاين حتى traduction ديال اللي من بعدو.")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 0.75, T3(NOM_A),
        "question trois: قارن l'allèle m un مع l'allèle N، ومن بعد فسر علاش l'enzyme ديال m un عندها نفس l'activité ديال N.",
        phrase(R3(A, NOM_A)), CLAV3,
        [aide("Quel triplet diffère entre N et m1 ? Écris le codon de l'ARNm avant et après.",
              "شمن triplet مختلف بين N و m un؟ كتب le codon ديال l'A R N messager قبل و من بعد."),
         aide("Cherche les deux codons dans le document 2 : donnent-ils le même acide aminé ? Que devient alors la protéine ?",
              "قلب على الجوج codons ف le document deux: واش كيعطيو نفس l'acide aminé؟ إذن شنو كيوقع ل la protéine؟")],
        C3(A, "la pénicillinase"), "ex_s3", "fa_s3"),
      Q("4", 1.25, T4(NOM_A, "la sensibilité des bactéries m2 à l'ampicilline"),
        "question quatre: قارن l'allèle m deux مع l'allèle N. ومن بعد فسر la longueur ديال la protéine ديال m deux، و l'origine génétique ديال la sensibilité ديال les bactéries ل l'ampicilline.",
        phrase(R4(A, NOM_A, "l'ampicilline n'est pas détruite", "bactéries sensibles (aucune colonie)")), CLAV4,
        [aide("Compte les nucléotides : m2 en a-t-il un de moins que N ? Trouve le premier triplet où les deux brins diffèrent.",
              "حسب les nucléotides: واش m deux ناقص عليه واحد؟ قلب على اللول triplet فين الجوج brins كيختلفو."),
         aide("L'ARNm est lu trois par trois depuis le début : après le nucléotide perdu, tous les codons changent. Où apparaît le codon stop ? Le triplet 1 est AUG, acide aminé n° 1.",
              "l'A R N messager كيتقرا تلاتة تلاتة من البداية: من بعد le nucléotide اللي ضاع، كاع les codons كيتبدلو. فين كيبان le codon stop؟ و le triplet un هو A U G، l'acide aminé numéro un.")],
        C4(A, "l'ampicilline ما كتهرسش", PH_A), "ex_s4", "fa_s4"),
      Q("5", 0.5, T5(A, NOM_A),
        f"question cinq: la pénicillinase normale فيها {dit(A['n_aa'])} acides aminés. حسب le nombre ديال les nucléotides ديال la partie ديال l'A R N messager اللي كتترجم، من le codon d'initiation حتى le codon stop.",
        valeur("nombre de nucléotides", A["nt"], "nucléotides", R5(A), tolerance=0.001), CLAV5,
        [aide("Chaque acide aminé correspond à un codon. Le codon stop est lu aussi, mais ne donne pas d'acide aminé : combien de codons en tout ?",
              "كل acide aminé عندو codon. و le codon stop كيتقرا حتى هو، ولكن ما كيعطي حتى acide aminé: شحال من codon ف المجموع؟"),
         aide("Un codon = trois nucléotides : multiplie le nombre de codons par trois.",
              "codon فيه trois nucléotides: ضرب le nombre ديال les codons ف trois.")],
        C5(A), "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : du brin transcrit à l'ARNm", f"N : 3′ {A['bt_N']} 5′ → 5′ {A['arn_N']} 3′",
      BRINS, "Le brin transcrit de l'allèle N et l'ARNm construit en face",
      f"شوف le brin transcrit ديالنا، لتحت: {epele(' '.join(A['bt_N'].split()[:6]))}، lu de trois prime vers cinq prime. "
      f"دابا l'A R N messager كيتبنى قدام le brin transcrit، base ب base. قدام C، كنحطو G. قدام G، كنحطو C. قدام T، كنحطو A. وقدام A، كنحطو U، ماشي T. "
      f"إذن l'A R N messager، de cinq prime à trois prime، كيبدا ب {epele(A['arn_N'][:7])}. ومن بعد كيطلع تحت le brin non transcrit: نفس الحروف، غير T ولات U.",
      [("en face de A : U (pas de T dans l'ARN)", "قدام A، كنحطو U"), (f"ARNm N : 5′ {A['arn_N']} 3′", "إذن l'A R N messager"), ("brin non transcrit = ARNm, T → U", "غير T ولات U")],
      [{"mot": "شوف le brin transcrit ديالنا", "commande": "set_parameters", "parametres": {"brin_transcrit": " ".join(A["bt_N"].split()[:6])}},
       {"mot": "شوف le brin transcrit ديالنا", "commande": "play_until", "parametres": {"moment": "trois_lignes"}},
       {"mot": "شوف le brin transcrit ديالنا", "repere": "ligne_transcrit"},
       {"mot": "كيتبنى قدام le brin transcrit", "commande": "play_until", "parametres": {"moment": "chemin_transcrit"}},
       {"mot": "قدام A، كنحطو U", "cible": "centre:0"},
       {"mot": "إذن l'A R N messager", "repere": "ligne_arnm"},
       {"mot": "إذن l'A R N messager", "cible": "centre:1"},
       {"mot": "كيطلع تحت le brin non transcrit", "commande": "play_until", "parametres": {"moment": "t_devient_u"}},
       {"mot": "غير T ولات U", "cible": "centre:2"}]),
    diapo_sim("ex_s2", "Question 2 : lire le tableau jusqu'au codon stop", f"m2 : {chaine(A['aa_m2'])}, puis {A['stop_m2']} : arrêt.",
      TABLEAU, "L'ARNm de l'allèle N lu dans le tableau du code génétique",
      f"هادا l'A R N messager ديال l'allèle N. ناخدو le premier codon، G C A. الحرف اللول كيعطي السطر. الحرف الثاني كيعطي العمود. والحرف الثالث كيعطي la case: l'alanine. "
      f"les codons اللي من بعد بنفس الطريقة. ف l'allèle m deux، كنقراو حتى نوصلو ل U A A: codon stop، ما كيعطي حتى acide aminé، و la traduction كتحبس.",
      [("1re lettre : ligne ; 2e : colonne ; 3e : case", "والحرف الثالث كيعطي la case"), (f"N : {chaine(A['aa_N'][:7])} …", "بنفس الطريقة"),
       (f"m2 : arrêt au codon {A['stop_m2']}", "codon stop")],
      [{"mot": "هادا l'A R N messager", "commande": "set_parameters", "parametres": {"arnm": " ".join(A["arn_N"].split()[:7])}},
       {"mot": "هادا l'A R N messager", "commande": "play_until", "parametres": {"moment": "tableau"}},
       {"mot": "هادا l'A R N messager", "repere": "arnm"},
       {"mot": "ناخدو le premier codon", "commande": "play_until", "parametres": {"moment": "premier_codon"}},
       {"mot": "الحرف اللول كيعطي السطر", "commande": "play_until", "parametres": {"moment": "ligne"}},
       {"mot": "الحرف الثاني كيعطي العمود", "commande": "play_until", "parametres": {"moment": "colonne"}},
       {"mot": "والحرف الثالث كيعطي la case", "commande": "play_until", "parametres": {"moment": "case"}},
       {"mot": "والحرف الثالث كيعطي la case", "cible": "centre:0"},
       {"mot": "بنفس الطريقة", "commande": "play_until", "parametres": {"moment": "codons_suivants"}},
       {"mot": "بنفس الطريقة", "cible": "centre:1"},
       {"mot": "codon stop", "cible": "centre:2"}]),
    diapo_sim("ex_s3", "Question 3 : un autre codon, le même acide aminé", f"{A['cod_sil_N']} → {A['cod_sil']} : toujours {A['aa_N'][A['i_sil']]}.",
      PROP, "Le code génétique est redondant",
      "le code redondant: بزاف ديال les codons كيعطيو نفس l'acide aminé. شوف: six cases ل la leucine. "
      f"ف التمرين، G C U و G C C، deux codons، و الجوج كيعطيو l'alanine. la séquence ديال les acides aminés ما تبدلاتش، إذن la pénicillinase بقات بحال بحال، و l'activité cent pour cent.",
      [(f"{A['cod_sil_N']} et {A['cod_sil']} → {A['aa_N'][A['i_sil']]}", "deux codons"), ("même protéine, même activité : mutation silencieuse", "l'activité cent pour cent")],
      [{"mot": "le code redondant", "commande": "play_until", "parametres": {"moment": "redondance"}},
       {"mot": "six cases ل la leucine", "repere": "codons_leu"},
       {"mot": "deux codons", "cible": "centre:0"},
       {"mot": "l'activité cent pour cent", "cible": "centre:1"}]),
    diapo_sim("ex_s4", "Question 4 : la délétion décale la lecture", f"Délétion au triplet {A['tri_del']} → stop au triplet {A['tri_stop']} → {A['long_m2']} acides aminés.",
      MUT, "Une délétion : décalage du cadre de lecture",
      f"شوف l'exemple ديال الدرس: nucléotide كيضيع. l'A R N messager ديما كيتقرا تلاتة تلاتة، من البداية. من البلاصة اللي ضاع فيها الحرف، جميع les codons كيتبدلو. "
      f"هادا هو le décalage du cadre de lecture. ف التمرين ديالنا، C ضاع ف le triplet {dit(A['tri_del'])}، و ف le triplet {dit(A['tri_stop'])} بان U A A، codon stop. "
      f"la protéine فيها غير {dit(A['long_m2'])} acides aminés: قصيرة و non fonctionnelle.",
      [("un nucléotide perdu : décalage du cadre de lecture", "هادا هو le décalage du cadre de lecture"),
       (f"stop au triplet {A['tri_stop']} : {A['long_m2']} acides aminés", "قصيرة و non fonctionnelle")],
      [{"mot": "شوف l'exemple", "commande": "set_time", "parametres": {"time_s": 19.0}},
       {"mot": "nucléotide كيضيع", "commande": "play_until", "parametres": {"moment": "deletion"}},
       {"mot": "nucléotide كيضيع", "repere": "base_mutee"},
       {"mot": "ديما كيتقرا تلاتة تلاتة", "repere": "arcs_lecture"},
       {"mot": "جميع les codons كيتبدلو", "repere": "acide_amine_change"},
       {"mot": "هادا هو le décalage du cadre de lecture", "commande": "play_until", "parametres": {"moment": "decalage"}},
       {"mot": "هادا هو le décalage du cadre de lecture", "cible": "centre:0"},
       {"mot": "قصيرة و non fonctionnelle", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : trois nucléotides par codon", f"3 × ({A['n_aa']} + 1) = {A['nt']} nucléotides.",
      CODONS, "Trois lettres pour un acide aminé",
      f"l'A R N messager فيه quatre lettres، و كاينين vingt acides aminés. حرف واحد ما يكفيش، جوج حروف ما يكفيوش: quatre fois quatre fois quatre، égale soixante-quatre. "
      f"إذن un codon فيه trois nucléotides. l'A R N messager كيتقسم ل des codons. ف التمرين: {dit(A['n_aa'])} codons ل les acides aminés، plus le codon stop، "
      f"égale {dit(A['n_aa'] + 1)} codons، fois trois، égale {dit(A['nt'])} nucléotides.",
      [("un codon = trois nucléotides", "إذن un codon فيه trois nucléotides"), (f"3 × ({A['n_aa']} + 1) = {A['nt']}", "plus le codon stop")],
      [{"mot": "l'A R N messager فيه quatre lettres", "commande": "play_until", "parametres": {"moment": "vingt_acides_amines"}},
       {"mot": "quatre fois quatre fois quatre", "commande": "play_until", "parametres": {"moment": "quatre_seize_soixante_quatre"}},
       {"mot": "إذن un codon فيه trois nucléotides", "commande": "play_until", "parametres": {"moment": "un_codon"}},
       {"mot": "إذن un codon فيه trois nucléotides", "cible": "centre:0"},
       {"mot": "كيتقسم ل des codons", "commande": "play_until", "parametres": {"moment": "decoupage_codons"}},
       {"mot": "plus le codon stop", "cible": "centre:1"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : le brin transcrit", "نتمرنو على le brin transcrit.",
      "Le brin transcrit 3′ TAC GGA 5′ donne l'ARNm…", ["5′ UAC GGA 3′", "5′ AUG CCU 3′", "5′ ATG CCT 3′"], 1, {
        "1": {"juste": rep("برافو! complémentaire: قدام T، A. قدام A، U. قدام C، G. قدام G، C.", "Juste : l'ARNm est complémentaire du brin transcrit : 5′ AUG CCU 3′.")},
        "0": {"1": rep("هادي غير T ولات U: هادا كيصلح ل le brin non transcrit. عاود اختار.", "Tu as seulement remplacé T par U : c'est la règle du brin NON transcrit. Réessaie."),
              "2": rep("الجواب: A U G، C C U، complémentaire ديال le brin transcrit.", "Réponse : 5′ AUG CCU 3′ (complémentaire du brin transcrit).")},
        "2": {"1": rep("قريب! ولكن l'A R N ما فيه حتى T. عاود اختار.", "Presque : un ARN ne contient pas de T. Réessaie."),
              "2": rep("الجواب: A U G، C C U. ف l'A R N، U ف البلاصة ديال T.", "Réponse : 5′ AUG CCU 3′ : U à la place de T.")}},
      "le brin transcrit T A C، G G A، شنو l'A R N messager ديالو؟"),
    qcm_facile("fa_s2", "Plus facile : jusqu'au codon stop", "سؤال ساهل على le codon stop.",
      "L'ARNm 5′ GCA CUG UAA GCC 3′ donne…", ["Ala – Leu – Stop – Ala", "Ala – Leu, puis arrêt", "Ala – Leu – Ala"], 1, {
        "1": {"juste": rep("برافو! U A A codon stop: la traduction كتحبس، و ما كاين حتى traduction ديال G C C.", "Juste : UAA est un codon stop ; GCC n'est pas traduit.")},
        "0": {"1": rep("stop ماشي acide aminé، و من بعدو ما كاين حتى traduction. عاود اختار.", "« Stop » n'est pas un acide aminé, et rien n'est traduit après. Réessaie."),
              "2": rep("الجواب: Ala، Leu، ومن بعد arrêt.", "Réponse : Ala – Leu, puis arrêt.")},
        "2": {"1": rep("لا، la traduction كتحبس ف U A A: G C C ما كيتقراش. عاود اختار.", "Non : la traduction s'arrête à UAA ; GCC n'est pas lu. Réessaie."),
              "2": rep("الجواب: Ala، Leu، ومن بعد arrêt ف U A A.", "Réponse : Ala – Leu, puis arrêt au codon UAA.")}},
      "G C A، C U G، U A A، G C C: شنو كيعطيو؟"),
    vf_facile("fa_s3", "Plus facile : la mutation silencieuse", "سؤال ساهل: صحيح ولا خطأ.",
      f"Allèle m1 : le codon {A['cod_sil_N']} devient {A['cod_sil']}.", [
        (f"{A['cod_sil_N']} et {A['cod_sil']} codent tous les deux l'alanine.", True, "Vrai : le code génétique est redondant."),
        ("La séquence des acides aminés de m1 est différente de celle de N.", False, "Faux : un codon a changé, mais pas l'acide aminé."),
        ("L'activité de l'enzyme de m1 est de 100 %.", True, "Vrai : même protéine, même activité (document 3)."),
        ("Toute mutation change la protéine.", False, "Faux : une mutation silencieuse ne change pas la séquence des acides aminés.")]),
    assoc_facile("fa_s4", "Plus facile : la chaîne des conséquences", "نرتبو شنو كيوقع من بعد la délétion.",
      "Relie chaque étape à ce qui se passe chez m2.", "Relie chaque niveau à son changement chez m2.",
      [("1", "Brin transcrit"), ("2", "ARNm"), ("3", "Protéine"), ("4", "Bactérie")],
      [("a", "un nucléotide en moins"), ("b", "décalage, codon stop prématuré"), ("c", f"{A['long_m2']} acides aminés, inactive"), ("d", "sensible à l'ampicilline")],
      {"1": "a", "2": "b", "3": "c", "4": "d"},
      {"1-a": (True, "Oui : la délétion enlève un nucléotide du brin.", "برافو: nucléotide واحد ضاع."),
       "1-b": (False, "Les codons sont dans l'ARNm.", "لا، les codons ف l'A R N messager."),
       "1-c": (False, "Les acides aminés sont dans la protéine.", "لا، les acides aminés ف la protéine."),
       "1-d": (False, "C'est le caractère de la bactérie.", "لا، هادا le caractère."),
       "2-a": (False, "Le nucléotide est perdu dans l'ADN ; l'ARNm en est la copie.", "لا، الحرف ضاع ف l'A D N."),
       "2-b": (True, "Oui : les codons changent et un codon stop apparaît tôt.", "برافو: décalage، و codon stop بكري."),
       "2-c": (False, "Ça, c'est la protéine.", "لا، هادي la protéine."),
       "2-d": (False, "Ça, c'est le caractère.", "لا، هادا le caractère."),
       "3-a": (False, "La protéine est faite d'acides aminés.", "لا، la protéine فيها des acides aminés."),
       "3-b": (False, "Le codon stop est dans l'ARNm.", "لا، le codon stop ف l'A R N messager."),
       "3-c": (True, "Oui : protéine courte, activité 0 %.", "برافو: protéine قصيرة، و l'activité zéro."),
       "3-d": (False, "Ça, c'est le caractère.", "لا، هادا le caractère."),
       "4-a": (False, "Le caractère se voit sur la bactérie.", "لا، le caractère هو la sensibilité."),
       "4-b": (False, "Le caractère se voit sur la bactérie.", "لا، le caractère هو la sensibilité."),
       "4-c": (False, "Ça, c'est la protéine.", "لا، هادي la protéine."),
       "4-d": (True, "Oui : l'ampicilline n'est plus détruite, la bactérie meurt.", "برافو: l'ampicilline ما بقاتش كتهرس، و la bactérie كتموت.")},
      ("ADN → ARNm → protéine → caractère : (1 ; a) (2 ; b) (3 ; c) (4 ; d).", "l'A D N، l'A R N messager، la protéine، و le caractère.")),
    qcm_facile("fa_s5", "Plus facile : compter les nucléotides", "سؤال ساهل على les codons.",
      "Un peptide de 10 acides aminés est codé par un ARNm. Combien de nucléotides, du codon d'initiation au codon stop inclus ?", ["30", "33", "13"], 1, {
        "1": {"juste": rep("برافو! dix codons، plus le codon stop، égale onze، fois trois، égale trente-trois.", "Juste : (10 + 1) × 3 = 33 nucléotides.")},
        "0": {"1": rep("قريب! ولكن نسيتي le codon stop. عاود اختار.", "Presque : tu as oublié le codon stop. Réessaie."),
              "2": rep("الجواب: trente-trois. onze codons، fois trois.", "Réponse : 33 = (10 + 1) × 3.")},
        "2": {"1": rep("لا، كل codon فيه trois nucléotides، ماشي واحد. عاود اختار.", "Non : chaque codon compte trois nucléotides. Réessaie."),
              "2": rep("الجواب: trente-trois. onze codons، fois trois.", "Réponse : 33 = (10 + 1) × 3.")}},
      "peptide فيه dix acides aminés: شحال من nucléotide؟"),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch4_code_genetique_2_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("Des levures poussent sur un milieu où le galactose est le seul sucre grâce à une enzyme G. On étudie trois allèles du gène de cette enzyme : "
                "l'allèle N et deux allèles mutés, m1 et m2. Le document 1 présente le brin transcrit d'un fragment de ces trois allèles, écrit de 3′ vers 5′ ; "
                "le document 2 donne un extrait du tableau du code génétique ; le document 3 présente la protéine produite par chaque allèle et la croissance des levures sur galactose."),
      "intro_dit": "نفس التمرين، ب des levures و le galactose. le document un فيه le brin transcrit ديال les trois allèles، le document deux فيه le code génétique، و le document trois فيه les protéines.",
      "figures": [doc1(B, "l'enzyme G", None, None, None), doc2(EXT_B), doc3(B, CARAC_B, ETATS_B)],
      "donnees": donnees(B, EXT_B, CARAC_B, ETATS_B),
      "questions": [
        QS("1", 1, T1, phrase(R1(B)), CLAV1, C1(B)),
        QS("2", 1, T2, phrase(R2(B)), CLAV2, C2(B)),
        QS("3", 0.75, T3(NOM_B), phrase(R3(B, NOM_B)), CLAV3, C3(B, "l'enzyme G")),
        QS("4", 1.25, T4(NOM_B, "l'absence de croissance des levures m2 sur galactose"),
           phrase(R4(B, NOM_B, "le galactose n'est pas utilisé", "pas de croissance sur galactose")), CLAV4,
           C4(B, "le galactose ما كيتستعملش", PH_B)),
        QS("5", 0.5, T5(B, NOM_B), valeur("nombre de nucléotides", B["nt"], "nucléotides", R5(B), tolerance=0.001), CLAV5, C5(B)),
      ]}}
}
ecrire(EX)
