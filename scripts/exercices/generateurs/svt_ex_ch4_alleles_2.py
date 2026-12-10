# Exercice SVT ch. 4 (relation gène – protéine) — niveau moyen, « comme le bac ».
# Compétence visée : svt_ch4_relation_gene_proteine/C1 (caractère, gène, allèle, mutation), avec C5, C7, C2.
# Ce qu'il entraîne : définir caractère héréditaire, gène (locus) et allèle à partir d'un cas réel de variation d'un
# caractère (trois phénotypes) ; compter les allèles d'un gène en comparant des fragments pris AU MÊME LOCUS ; déterminer
# le type de chaque mutation (substitution, ADDITION avec décalage), le nucléotide et le triplet ; passer aux acides aminés
# pour montrer que les allèles donnent des protéines différentes, d'où les variations du caractère ; définir la mutation
# (accidentelle, rare, héréditaire ; substitution, addition, délétion) et montrer qu'elle crée un nouvel allèle.
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C1 : attendus 2018 R (allèle = forme d'un gène au même locus, responsable des variations d'un
#     même caractère ; mutation = modification accidentelle et héréditaire de la séquence ; types et effet possible sur la
#     protéine) ; piège 2018 R (« l'allèle n'est pas le gène ») ; formulation 2023 N (dominance, hors de ce chapitre) ;
#   - national 2018 R (restitution : définitions de l'allèle et de la mutation) et 2022 N exercice 1 (allèle normal /
#     anormal, décalage) : modèles de forme ;
#   - banque : svt_ex_ch4_alleles_1 (pétales, quatre allèles, mutations silencieuse et faux-sens, affirmation d'élève) :
#     ici un autre organisme (escargots ; similaire : insecte), trois phénotypes gradués (activité 100 / 30 / 0 %) et une
#     ADDITION ; svt_ex_ch4_deletion_1 (délétion) : ici l'addition, l'autre mutation à décalage.
# Données construites à l'envers et vérifiées ci-dessous avec le code génétique complet.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/relation_gene_proteine-tableau/"
PAIRE = SIM + "paire_homologues.html?vue=paire"
MUTA = SIM + "paire_homologues.html?vue=mutation"
MUT = SIM + "mutation.html?vue=mutation"
TABLEAU = SIM + "code_genetique.html?vue=tableau"

RANG = {0: "1er", 1: "2e", 2: "3e"}
RANG_DIT = {0: "la première", 1: "la deuxième", 2: "la troisième"}


def jeu(ref7, num0, sub, add):
    """ref7 : 7 triplets du brin non transcrit de l'allèle de référence (le 7e reste caché) ;
    sub = (triplet, rang, base) ; add = (position dans le fragment, base ajoutée)."""
    flat = ref7.replace(" ", ""); assert len(flat) == 21
    i, r, b = sub
    fs = list(flat); fs[3 * i + r] = b; fs = "".join(fs)
    p, bb = add
    fa = flat[:p] + bb + flat[p:]
    d = {"num0": num0}
    d["ref"] = " ".join(triplets(flat)[:6]); d["sub"] = " ".join(triplets(fs)[:6]); d["add"] = " ".join(triplets(fa)[:6])
    for k in ("ref", "sub", "add"):
        d["arn_" + k] = arn_du_non_transcrit(d[k])
        d["aa_" + k], st = traduire(d["arn_" + k]); assert st is None and len(d["aa_" + k]) == 6
    d["tri_sub"], d["r_sub"] = num0 + i, r
    d["avant_sub"], d["apres_sub"] = flat[3 * i + r], b
    d["cod_ref"], d["cod_sub"] = d["arn_ref"].split()[i], d["arn_sub"].split()[i]
    d["aa_r"], d["aa_s"] = d["aa_ref"][i], d["aa_sub"][i]
    assert d["aa_r"] != d["aa_s"], "la substitution doit changer un acide aminé"
    # addition : la première position différente est la position ajoutée (bases voisines différentes de la base ajoutée)
    assert flat[p - 1] != bb and flat[p] != bb
    q = next(k for k in range(18) if d["ref"].replace(" ", "")[k] != d["add"].replace(" ", "")[k]); assert q == p
    d["tri_add"], d["r_add"], d["base_add"] = num0 + p // 3, p % 3, bb
    d["i_add"] = p // 3
    assert all(d["aa_add"][k] == d["aa_ref"][k] for k in range(d["i_add"]))
    assert d["aa_add"][d["i_add"] + 1:] != d["aa_ref"][d["i_add"] + 1:], "le décalage doit changer les acides aminés suivants"
    return d


# ── principal : escargots, gène C (couleur de la coquille), triplets 31 à 36 ──
A = jeu("GCT TTC AAG CCA GGT TGG AAC", 31, (3, 0, "T"), (8, "T"))
assert A["aa_ref"] == ['Ala', 'Phe', 'Lys', 'Pro', 'Gly', 'Trp'] and A["aa_sub"][3] == 'Ser'
assert A["add"] == "GCT TTC AAT GCC AGG TTG" and A["tri_add"] == 33 and A["r_add"] == 2
# ── similaire : insecte, gène Y (couleur des yeux), triplets 52 à 57 ──
B = jeu("CAT GAA TTG ACC GTC AGA TGC", 52, (4, 1, "C"), (7, "C"))
assert B["aa_ref"] == ['His', 'Glu', 'Leu', 'Thr', 'Val', 'Arg'] and B["aa_sub"][4] == 'Ala'
assert B["add"] == "CAT GAA TCT GAC CGT CAG" and B["tri_add"] == 54 and B["r_add"] == 1


def extrait(d, en_plus):
    return list(dict.fromkeys(d["arn_ref"].split() + d["arn_sub"].split() + d["arn_add"].split() + en_plus))


EXT_A = extrait(A, ["UGG", "AAA", "UAA"])
EXT_B = extrait(B, ["CAC", "UAG", "GGA"])

# noms et contexte
CTX_A = {"gene": "C", "car": "la couleur de la coquille", "phen": ("brune", "rose", "jaune"), "al": ("Cb", "Cr", "Cj"),
         "etre": "escargots", "un": "escargot", "enz": "l'enzyme E", "pig": "pigment brun"}
CTX_B = {"gene": "Y", "car": "la couleur des yeux", "phen": ("rouges", "orange", "blancs"), "al": ("Yr", "Yo", "Yb"),
         "etre": "insectes", "un": "insecte", "enz": "l'enzyme V", "pig": "pigment rouge"}


def doc1(c, titre_obj):
    p = c["phen"]
    return tableau(f"Document 1 : trois phénotypes chez les {c['etre']}", f"Le caractère étudié, {c['car']}, présente trois phénotypes dans la population.",
                   ["", f"{titre_obj} {p[0]}", f"{titre_obj} {p[1]}", f"{titre_obj} {p[2]}"],
                   [[f"Activité de {c['enz']} (%)", "100", "30", "0"],
                    [f"Quantité de {c['pig']}", "abondante", "faible", "nulle"]], [4.0, 2.4, 2.4, 2.4])


def doc2(d, c):
    a, p = c["al"], c["phen"]
    return fig_brins(f"Document 2 : un fragment du gène {c['gene']} (brin non transcrit) chez trois {c['etre']}",
                     f"Les trois fragments sont pris au même locus du même chromosome, du triplet {d['num0']} au triplet {d['num0'] + 5}.",
                     [(f"{a[0]} ({p[0]})", d["ref"]), (f"{a[1]} ({p[1]})", d["sub"]), (f"{a[2]} ({p[2]})", d["add"])], d["num0"])


def donnees(d, c, ext):
    a, p = c["al"], c["phen"]
    return ([f"{a[0]} ({p[0]}, allèle de référence), brin non transcrit, triplets {d['num0']} à {d['num0'] + 5} : 5′ {d['ref']} 3′",
             f"{a[1]} ({p[1]}) : 5′ {d['sub']} 3′",
             f"{a[2]} ({p[2]}) : 5′ {d['add']} 3′",
             f"Activité de {c['enz']} : {p[0]} 100 % ; {p[1]} 30 % ; {p[2]} 0 %"]
            + donnees_code(ext))


# ───────────── textes ─────────────
def T1(c): return f"En vous basant sur le document 1, définir le caractère héréditaire étudié, puis définir le gène et l'allèle."
def T2(c): return f"En comparant les trois fragments du document 2, déterminer le nombre d'allèles du gène {c['gene']} présents chez ces {c['etre']}. Justifier."
def T3(c): return f"Comparer les allèles {c['al'][1]} et {c['al'][2]} à l'allèle de référence {c['al'][0]} : déterminer le type de chaque mutation, le nucléotide concerné et le triplet."
def T4(c): return f"En utilisant le document 3, donner la séquence des acides aminés correspondant à chaque fragment, puis expliquer les trois phénotypes de {c['car']}."
def T5(c): return "Définir la mutation et citer ses types, puis montrer, à partir de cet exemple, qu'une mutation est à l'origine d'un nouvel allèle."


def R1(c):
    p = c["phen"]
    return (f"Caractère héréditaire : trait transmis des parents aux descendants ; ici {c['car']}, qui présente trois phénotypes ({p[0]}, {p[1]}, {p[2]}). "
            "Gène : fragment d'ADN situé à un endroit précis (locus) d'un chromosome, qui détermine un caractère héréditaire. "
            "Allèle : une des formes (versions) d'un gène, située au même locus ; les allèles d'un gène sont responsables des variations d'un même caractère.")


def R2(d, c):
    a = c["al"]
    return (f"Trois allèles : les trois fragments appartiennent au même gène {c['gene']} (même locus) mais leurs séquences de nucléotides sont différentes : "
            f"{a[0]}, {a[1]} et {a[2]} sont trois formes du gène {c['gene']}.")


def R3(d, c):
    a = c["al"]
    return (f"{a[1]} : substitution du {RANG[d['r_sub']]} nucléotide du triplet {d['tri_sub']} : {d['avant_sub']} est remplacé par {d['apres_sub']} "
            f"(le nombre de nucléotides ne change pas). "
            f"{a[2]} : addition d'un nucléotide {d['base_add']} au niveau du triplet {d['tri_add']} (il devient le {RANG[d['r_add']]} nucléotide de ce triplet) : "
            "un nucléotide de plus, décalage du cadre de lecture, tous les triplets suivants changent.")


def R4(d, c):
    a, p = c["al"], c["phen"]
    return (f"{a[0]} : {chaine(d['aa_ref'])}. {a[1]} : {chaine(d['aa_sub'])} ({d['aa_r']} remplacé par {d['aa_s']}). "
            f"{a[2]} : {chaine(d['aa_add'])} (acides aminés changés à partir du triplet {d['tri_add']}). "
            f"Les trois allèles codent trois protéines différentes : {c['enz']} est active à 100 % ({p[0]}), peu active, 30 % ({p[1]}), inactive, 0 % ({p[2]}). "
            f"La quantité de {c['pig']} dépend de l'enzyme : les allèles sont responsables des variations du caractère.")


def R5(c):
    a = c["al"]
    return ("Mutation : modification accidentelle (spontanée ou provoquée), rare et héréditaire, de la séquence des nucléotides de l'ADN. "
            "Types : substitution, addition et délétion d'un ou de plusieurs nucléotides. "
            f"Ici, une substitution a formé l'allèle {a[1]} et une addition l'allèle {a[2]} à partir de {a[0]} : chaque mutation a créé un nouvel allèle du gène {c['gene']}, transmis aux descendants.")


def C1(c):
    return correction([
        (f"1 : caractère héréditaire : {c['car']} (trois phénotypes)", "le caractère"),
        ("gène : fragment d'ADN, à un locus d'un chromosome, qui détermine un caractère", "le gène"),
        ("allèle : une forme d'un gène, au même locus ; variations du caractère", "l'allèle")],
        f"question un. le caractère héréditaire هو حاجة كتورث من الوالدين ل الولاد: هنا {c['car']}، و فيه trois phénotypes. "
        "le gène هو جزء من l'A D N، ف بلاصة محددة ف le chromosome، le locus، و كيحدد le caractère. "
        "l'allèle هو شكل من les formes ديال le gène، ف نفس le locus. les allèles هوما اللي كيعطيو les variations ديال نفس le caractère.")


def C2(d, c):
    return correction([
        (f"2 : même gène {c['gene']}, même locus", "نفس le locus"),
        ("trois séquences différentes", "trois séquences"),
        (f"donc trois allèles : {', '.join(c['al'])}", "trois allèles")],
        f"question deux. les trois fragments ف نفس le locus، ديال نفس le gène. ولكن عندهم trois séquences مختلفة. إذن عندنا trois allèles ديال le gène {c['gene']}.")


def C3(d, c):
    a = c["al"]
    return correction([
        (f"3 : {a[1]} : substitution, {RANG[d['r_sub']]} nucléotide du triplet {d['tri_sub']} : {d['avant_sub']} → {d['apres_sub']}", "substitution"),
        (f"{a[2]} : addition d'un nucléotide {d['base_add']} au triplet {d['tri_add']}", "addition"),
        ("addition : décalage du cadre de lecture", "décalage du cadre de lecture")],
        f"question trois. ف l'allèle {epele(a[1])}، ف le triplet {dit(d['tri_sub'])}، {RANG_DIT[d['r_sub']]} base، {d['avant_sub']}، تبدلات ب {d['apres_sub']}: هادي substitution. "
        f"ف l'allèle {epele(a[2])}، تزاد nucléotide {d['base_add']} ف le triplet {dit(d['tri_add'])}: هادي addition، و كتدير décalage du cadre de lecture، كاع les triplets اللي من بعد كيتبدلو.")


def C4(d, c):
    a, p = c["al"], c["phen"]
    return correction([
        (f"4 : {a[0]} : {chaine(d['aa_ref'])}", "l'allèle de référence"),
        (f"{a[1]} : {chaine(d['aa_sub'])} ; {a[2]} : {chaine(d['aa_add'])}", "les autres"),
        (f"trois protéines différentes : activité 100 %, 30 %, 0 %", "trois protéines"),
        ("allèles → protéines différentes → variations du caractère", "les variations")],
        f"question quatre. l'allèle de référence كيعطي: {noms_dits(d['aa_ref'])}. les autres: ف {epele(a[1])}، {NOMS[d['aa_r']]} ولات {NOMS[d['aa_s']]}، "
        f"و ف {epele(a[2])}، كاع les acides aminés تبدلو من le triplet {dit(d['tri_add'])}. عندنا trois protéines مختلفة: l'activité cent، trente، و zéro pour cent. "
        f"إذن la quantité ديال le pigment كتبدل، و هادو هوما les variations ديال le caractère.")


def C5(c):
    a = c["al"]
    return correction([
        ("5 : mutation : modification accidentelle, rare et héréditaire de la séquence des nucléotides", "la mutation"),
        ("types : substitution, addition, délétion", "substitution، addition، و délétion"),
        (f"ici : substitution → {a[1]} ; addition → {a[2]} : nouveaux allèles", "nouvel allèle")],
        "question cinq. la mutation هي تغيير accidentel، rare، و héréditaire، ف la séquence ديال les nucléotides ديال l'A D N. "
        "les types ديالها: substitution، addition، و délétion. "
        f"هنا، la substitution عطات l'allèle {epele(a[1])}، و l'addition عطات l'allèle {epele(a[2])}: كل mutation كتعطي nouvel allèle.")


CLAV1 = clavier(["caractère héréditaire", "trois phénotypes", "gène", "fragment d'ADN", "locus", "chromosome", "allèle",
                 "forme d'un gène", "variations d'un même caractère"], ["l'allèle est le gène", "protéine", "un chromosome entier"])
CLAV2 = clavier(["même gène", "même locus", "séquences différentes", "trois allèles", "formes du gène", "car", "donc", "nucléotides"],
                ["trois gènes", "un seul allèle", "trois locus"])
CLAV3 = clavier(["substitution", "addition", "délétion", "nucléotide", "triplet", "remplacé par", "décalage du cadre de lecture",
                 "nombre de nucléotides"], ["mutation silencieuse", "inversion", "duplication du gène"])
CLAV4 = clavier(["acides aminés", "–", "remplacé par", "protéines différentes", "activité", "%", "pigment", "variations du caractère", "→"],
                ["mêmes protéines", "codon stop"])
CLAV5 = clavier(["mutation", "modification accidentelle", "rare", "héréditaire", "séquence des nucléotides", "substitution", "addition",
                 "délétion", "nouvel allèle"], ["toujours provoquée", "modifie la protéine directement", "non héréditaire"])

sans_chiffre(C1(CTX_A)["parole"], C2(A, CTX_A)["parole"], C3(A, CTX_A)["parole"], C4(A, CTX_A)["parole"], C5(CTX_A)["parole"])
# valeurs citées dans les explications animées
assert A["arn_ref"].split()[0] == "GCU" and CODE["GCU"] == "Ala" and len(A["arn_ref"].split()) == 6

EX = {
  "id": "svt_ex_ch4_alleles_2", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "relation_gene_proteine", "cours": "svt_ch4_relation_gene_proteine",
  "titre": "Coquilles brunes, roses ou jaunes : un gène, trois allèles", "niveau": "moyen", "duree_min": 30,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Définir caractère héréditaire, gène et allèle", "Compter les allèles d'un gène au même locus",
                  "Déterminer une substitution et une addition (nucléotide, triplet)", "Relier les allèles aux variations d'un caractère",
                  "Définir la mutation et ses types"],
  "enonce": {
    "intro": ("Dans une population d'escargots, la couleur de la coquille est un caractère héréditaire : elle peut être brune, rose ou jaune. "
              "Elle dépend de la quantité d'un pigment brun fabriqué par une enzyme E, codée par un gène C. Le document 1 compare les trois phénotypes. "
              "Le document 2 présente un fragment du brin non transcrit du gène C chez trois escargots (un de chaque couleur), pris au même locus ; "
              "l'allèle Cb (brun) sert de référence. Le document 3 donne un extrait du tableau du code génétique."),
    "intro_dit": ("نقراو l'énoncé. عند واحد la population ديال les escargots، la couleur ديال la coquille caractère héréditaire: brune، rose، ولا jaune. "
                  "كتبع la quantité ديال un pigment brun، اللي كتصاوبو l'enzyme E، و هاد l'enzyme كيحددها le gène C. "
                  "le document un كيقارن les trois phénotypes. le document deux فيه un fragment ديال le gène C عند trois escargots، ف نفس le locus. "
                  "و le document trois فيه جزء من le code génétique."),
    "figures": [doc1(CTX_A, "coquille"), doc2(A, CTX_A), fig_code("Document 3 : extrait du tableau du code génétique", EXT_A)],
    "donnees": donnees(A, CTX_A, EXT_A),
    "questions": [
      Q("1", 0.75, T1(CTX_A),
        "question un: استعمل le document un، و عرف le caractère héréditaire اللي كندرسو، ومن بعد عرف le gène و l'allèle.",
        phrase(R1(CTX_A)), CLAV1,
        [aide("Le caractère, c'est ce qu'on observe et qui se transmet : qu'observe-t-on sur les escargots du document 1 ? Combien de formes ?",
              "le caractère هو اللي كنشوفو و كيدوز ل الولاد: شنو كنشوفو عند les escargots ف le document un؟ شحال من شكل؟"),
         aide("Le gène est un fragment d'ADN placé à un endroit précis (locus) du chromosome. Un allèle est une forme de ce gène : à quoi servent ses différentes formes ?",
              "le gène جزء من l'A D N ف بلاصة محددة، le locus. l'allèle شكل من les formes ديال le gène: شنو كيديرو هاد les formes المختلفة؟")],
        C1(CTX_A), "ex_s1", "fa_s1"),
      Q("2", 0.5, T2(CTX_A),
        "question deux: قارن les trois fragments ديال le document deux، و حدد شحال من allèle ديال le gène C كاين عند هاد les escargots، و برر.",
        phrase(R2(A, CTX_A)), CLAV2,
        [aide("Les trois fragments sont-ils pris au même endroit du même gène ? Relis la légende du document 2.",
              "واش les trois fragments من نفس البلاصة ديال نفس le gène؟ عاود قرا la légende ديال le document deux."),
         aide("Compare-les deux à deux : combien de séquences différentes vois-tu ? Chaque séquence différente du même gène est une forme de ce gène.",
              "قارن les séquences جوج ب جوج: شحال من séquence مختلفة كتشوف؟ كل séquence مختلفة ديال نفس le gène هي شكل ديالو.")],
        C2(A, CTX_A), "ex_s2", "fa_s2"),
      Q("3", 1, T3(CTX_A),
        "question trois: قارن l'allèle C r و l'allèle C j مع l'allèle de référence C b: حدد نوع كل mutation، le nucléotide، و le triplet.",
        phrase(R3(A, CTX_A)), CLAV3,
        [aide("Compare triplet par triplet. Pour Cr, un seul triplet diffère : quelle lettre a changé ? Pour Cj, à partir de quel triplet tout change ?",
              "قارن triplet par triplet. ف C r، غير triplet واحد مختلف: شمن حرف تبدل؟ ف C j، من شمن triplet كلشي كيتبدل؟"),
         aide("Dans Cj, regarde les lettres qui suivent : sont-elles celles de Cb, décalées d'une place ? Un nucléotide a-t-il été remplacé, ajouté ou perdu ?",
              "ف C j، شوف الحروف اللي من بعد: واش هوما ديال C b، تحركو ب بلاصة وحدة؟ واش nucléotide تبدل، تزاد، ولا ضاع؟")],
        C3(A, CTX_A), "ex_s3", "fa_s3"),
      Q("4", 1, T4(CTX_A),
        "question quatre: استعمل le document trois، و عطي la séquence ديال les acides aminés ديال كل fragment، ومن بعد فسر les trois phénotypes ديال la couleur ديال la coquille.",
        phrase(R4(A, CTX_A)), CLAV4,
        [aide("Brin non transcrit : remplace T par U pour avoir l'ARNm, puis lis chaque codon dans le document 3.",
              "brin non transcrit: بدل T ب U باش تلقى l'A R N messager، ومن بعد قرا كل codon ف le document trois."),
         aide("Les trois séquences d'acides aminés sont-elles identiques ? Relie chacune à l'activité de l'enzyme E (document 1), puis à la quantité de pigment.",
              "واش les trois séquences بحال بحال؟ ربط كل وحدة ب l'activité ديال l'enzyme E ف le document un، ومن بعد ب la quantité ديال le pigment.")],
        C4(A, CTX_A), "ex_s4", "fa_s4"),
      Q("5", 0.75, T5(CTX_A),
        "question cinq: عرف la mutation و عطي les types ديالها، ومن بعد بين، ب هاد l'exemple، بلي la mutation هي اللي كتعطي un nouvel allèle.",
        phrase(R5(CTX_A)), CLAV5,
        [aide("Une mutation touche la séquence des nucléotides de l'ADN : est-elle fréquente ? volontaire ? transmise aux descendants ?",
              "la mutation كتمس la séquence ديال les nucléotides: واش كتوقع بزاف؟ واش بالقصد؟ واش كتورث ل الولاد؟"),
         aide("Tu as trouvé deux types dans la question 3 ; quel est le troisième ? Puis : d'où viennent les allèles Cr et Cj ?",
              "لقيتي جوج types ف la question trois؛ شنو هو الثالث؟ ومن بعد: منين جاو l'allèle C r و l'allèle C j؟")],
        C5(CTX_A), "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : caractère, gène, allèle", "Gène : à un locus. Allèles : ses formes, au même locus.",
      PAIRE, "Une paire de chromosomes homologues : le locus et les deux allèles",
      "شوف l'exemple ديال الدرس. هادي paire ديال chromosomes homologues. le gène كاين ف بلاصة محددة: هادا هو le locus. "
      "ف le chromosome ديال الأب، كاين un allèle. و ف le chromosome ديال الأم، كاين un allèle آخر، ف نفس le locus. "
      "يقدرو يكونو بحال بحال، ولا مختلفين. les allèles هما les formes ديال le gène، و كيعطيو les variations ديال نفس le caractère: "
      "ف التمرين ديالنا، la couleur ديال la coquille.",
      [("gène : à un locus précis du chromosome", "هادا هو le locus"), ("allèle : une forme du gène, au même locus", "ف نفس le locus"),
       ("allèles → variations d'un même caractère", "les variations")],
      [{"mot": "هادي paire ديال chromosomes homologues", "commande": "play_until", "parametres": {"moment": "paire"}},
       {"mot": "هادا هو le locus", "commande": "play_until", "parametres": {"moment": "locus"}},
       {"mot": "هادا هو le locus", "repere": "locus"},
       {"mot": "هادا هو le locus", "cible": "centre:0"},
       {"mot": "ف le chromosome ديال الأب", "commande": "play_until", "parametres": {"moment": "allele_pere"}},
       {"mot": "و ف le chromosome ديال الأم", "commande": "play_until", "parametres": {"moment": "allele_mere"}},
       {"mot": "ف نفس le locus", "cible": "centre:1"},
       {"mot": "ولا مختلفين", "commande": "play_until", "parametres": {"moment": "deux_alleles_differents"}},
       {"mot": "les variations", "cible": "centre:2"}]),
    diapo_sim("ex_s2", "Question 2 : compter les allèles", "Même locus, séquences différentes : autant d'allèles que de séquences.",
      PAIRE, "Deux allèles identiques, deux allèles différents",
      "عند individu واحد، جوج allèles ف نفس le locus: يقدرو يكونو identiques، ولا différents. "
      "ولكن ف la population، le gène يقدر يكون عندو كثر من جوج allèles. ف التمرين، les trois fragments ف نفس le locus، و عندهم trois séquences مختلفة: إذن trois allèles.",
      [("même locus + séquences différentes = allèles différents", "ولا différents"), ("trois séquences → trois allèles", "إذن trois allèles")],
      [{"mot": "عند individu واحد", "commande": "set_time", "parametres": {"time_s": 9.0}},
       {"mot": "يقدرو يكونو identiques", "commande": "play_until", "parametres": {"moment": "deux_alleles_identiques"}},
       {"mot": "ولا différents", "commande": "play_until", "parametres": {"moment": "deux_alleles_differents"}},
       {"mot": "ولا différents", "cible": "centre:0"},
       {"mot": "إذن trois allèles", "cible": "centre:1"}]),
    diapo_sim("ex_s3", "Question 3 : substitution et addition", f"Cr : substitution au triplet {A['tri_sub']} ; Cj : addition au triplet {A['tri_add']}.",
      MUT, "Substitution, puis mutation avec décalage du cadre de lecture",
      f"شوف l'exemple ديال الدرس. nucléotide كيتبدل ب واحد آخر: هادي la substitution. و codon واحد اللي تبدل. "
      f"ف التمرين، ف C r، ف le triplet {dit(A['tri_sub'])}، C ولات T. "
      "دابا حالة أخرى: nucléotide كيضيع. من البلاصة ديالو، جميع les codons كيتبدلو: هادا هو le décalage du cadre de lecture. "
      f"ف l'addition، nucléotide كيتزاد، و نفس الشي كيوقع: décalage. ف C j، تزاد T ف le triplet {dit(A['tri_add'])}، و كاع اللي من بعد تبدل.",
      [("substitution : un nucléotide remplacé", "هادي la substitution"), ("délétion ou addition : décalage du cadre de lecture", "هادا هو le décalage du cadre de lecture"),
       (f"Cj : T ajouté au triplet {A['tri_add']}", "تزاد T")],
      [{"mot": "شوف l'exemple", "commande": "set_time", "parametres": {"time_s": 4.6}},
       {"mot": "هادي la substitution", "commande": "play_until", "parametres": {"moment": "substitution"}},
       {"mot": "هادي la substitution", "repere": "base_mutee"},
       {"mot": "هادي la substitution", "cible": "centre:0"},
       {"mot": "و codon واحد اللي تبدل", "commande": "play_until", "parametres": {"moment": "codon_change"}},
       {"mot": "دابا حالة أخرى", "commande": "set_time", "parametres": {"time_s": 19.0}},
       {"mot": "nucléotide كيضيع", "commande": "play_until", "parametres": {"moment": "deletion"}},
       {"mot": "هادا هو le décalage du cadre de lecture", "commande": "play_until", "parametres": {"moment": "decalage"}},
       {"mot": "هادا هو le décalage du cadre de lecture", "cible": "centre:1"},
       {"mot": "تزاد T", "cible": "centre:2"}]),
    diapo_sim("ex_s4", "Question 4 : trois allèles, trois protéines", f"Cb : {chaine(A['aa_ref'])}",
      TABLEAU, "L'ARNm de l'allèle Cb lu dans le tableau du code génétique",
      f"هادا l'A R N messager ديال l'allèle C b: غير T ولات U. ناخدو le premier codon، G C U. الحرف اللول كيعطي السطر. الحرف الثاني كيعطي العمود. "
      f"والحرف الثالث كيعطي la case: l'alanine. les codons اللي من بعد بنفس الطريقة. "
      f"ف C r، غير acide aminé واحد تبدل، و ف C j، بزاف. trois protéines مختلفة، و trois activités: cent، trente، و zéro pour cent.",
      [("1re lettre : ligne ; 2e : colonne ; 3e : case", "والحرف الثالث كيعطي la case"), (chaine(A["aa_ref"]), "بنفس الطريقة"),
       ("trois protéines : 100 %, 30 %, 0 %", "trois protéines مختلفة")],
      [{"mot": "هادا l'A R N messager", "commande": "set_parameters", "parametres": {"arnm": A["arn_ref"]}},
       {"mot": "هادا l'A R N messager", "commande": "play_until", "parametres": {"moment": "tableau"}},
       {"mot": "ناخدو le premier codon", "commande": "play_until", "parametres": {"moment": "premier_codon"}},
       {"mot": "الحرف اللول كيعطي السطر", "commande": "play_until", "parametres": {"moment": "ligne"}},
       {"mot": "الحرف الثاني كيعطي العمود", "commande": "play_until", "parametres": {"moment": "colonne"}},
       {"mot": "والحرف الثالث كيعطي la case", "commande": "play_until", "parametres": {"moment": "case"}},
       {"mot": "والحرف الثالث كيعطي la case", "cible": "centre:0"},
       {"mot": "بنفس الطريقة", "commande": "play_until", "parametres": {"moment": "codons_suivants"}},
       {"mot": "بنفس الطريقة", "cible": "centre:1"},
       {"mot": "trois protéines مختلفة", "cible": "centre:2"}]),
    diapo_sim("ex_s5", "Question 5 : la mutation crée un nouvel allèle", "Mutation : accidentelle, rare, héréditaire ; substitution, addition, délétion.",
      MUTA, "Une mutation crée un nouvel allèle",
      "شوف l'exemple ديال الدرس. nucléotide واحد تبدل ف le gène: هادا allèle جديد. "
      "la mutation هي تغيير ف la séquence ديال les nucléotides ديال l'A D N. rare، spontanée ولا provoquée، و héréditaire: كتورث ل الولاد. "
      "ف التمرين، la substitution عطات C r، و l'addition عطات C j.",
      [("mutation : modification de la séquence de l'ADN", "la mutation هي تغيير"), ("rare, spontanée ou provoquée, héréditaire", "héréditaire"),
       ("substitution → Cr ; addition → Cj", "ف التمرين")],
      [{"mot": "شوف l'exemple", "commande": "set_time", "parametres": {"time_s": 9.0}},
       {"mot": "nucléotide واحد تبدل", "commande": "play_until", "parametres": {"moment": "nucleotide_change"}},
       {"mot": "nucléotide واحد تبدل", "repere": "nucleotide_mute"},
       {"mot": "هادا allèle جديد", "commande": "play_until", "parametres": {"moment": "nouvel_allele"}},
       {"mot": "la mutation هي تغيير", "commande": "play_until", "parametres": {"moment": "definition"}},
       {"mot": "la mutation هي تغيير", "cible": "centre:0"},
       {"mot": "héréditaire", "commande": "play_until", "parametres": {"moment": "proprietes"}},
       {"mot": "héréditaire", "cible": "centre:1"},
       {"mot": "ف التمرين", "cible": "centre:2"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    assoc_facile("fa_s1", "Plus facile : chaque mot et sa définition", "نربطو كل كلمة مع التعريف ديالها.",
      "Relie chaque mot à sa définition.", "Relie chaque mot à sa définition.",
      [("1", "Caractère"), ("2", "Gène"), ("3", "Allèle")],
      [("a", "trait héréditaire observable (couleur de la coquille)"), ("b", "fragment d'ADN à un locus, qui détermine un caractère"),
       ("c", "une forme d'un gène, au même locus"), ("d", "le chromosome entier")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : le caractère, c'est ce qu'on observe et qui se transmet.", "برافو: le caractère هو اللي كنشوفو و كيدوز ل الولاد."),
       "1-b": (False, "Ça, c'est le gène, dans l'ADN.", "لا، هادا le gène."),
       "1-c": (False, "Ça, c'est l'allèle.", "لا، هادا l'allèle."),
       "1-d": (False, "Le chromosome porte des gènes ; ce n'est pas le caractère.", "لا، le chromosome كيهز les gènes."),
       "2-a": (False, "Le gène est dans l'ADN ; il détermine le caractère.", "لا، le gène ف l'A D N."),
       "2-b": (True, "Oui : le gène est un fragment d'ADN placé à un locus.", "برافو: le gène جزء من l'A D N ف un locus."),
       "2-c": (False, "Ça, c'est une forme du gène : un allèle.", "لا، هادا l'allèle."),
       "2-d": (False, "Un gène n'est qu'une petite partie du chromosome.", "لا، le gène غير جزء صغير من le chromosome."),
       "3-a": (False, "L'allèle est dans l'ADN ; le caractère se voit.", "لا، l'allèle ف l'A D N."),
       "3-b": (False, "Ça, c'est le gène ; l'allèle en est une forme.", "لا، هادا le gène، و l'allèle شكل ديالو."),
       "3-c": (True, "Oui : un allèle est une forme d'un gène, au même locus.", "برافو: l'allèle شكل ديال le gène ف نفس le locus."),
       "3-d": (False, "L'allèle n'est qu'une version d'un gène.", "لا، l'allèle غير شكل ديال le gène.")},
      ("(1 ; a) (2 ; b) (3 ; c).", "le caractère، le gène، و l'allèle.")),
    qcm_facile("fa_s2", "Plus facile : combien d'allèles ?", "سؤال ساهل.",
      "Au même locus d'un gène, on trouve dans une population quatre séquences différentes. Ce gène a…", ["quatre allèles", "quatre gènes", "un seul allèle"], 0, {
        "0": {"juste": rep("برافو! نفس le gène، نفس le locus، quatre séquences: quatre allèles.", "Juste : même gène, même locus, quatre séquences : quatre allèles.")},
        "1": {"1": rep("لا، نفس le locus: نفس le gène. عاود اختار.", "Non : même locus, donc même gène. Réessaie."),
              "2": rep("الجواب: quatre allèles ديال نفس le gène.", "Réponse : quatre allèles d'un même gène.")},
        "2": {"1": rep("لا، les séquences مختلفة. عاود اختار.", "Non, les séquences sont différentes. Réessaie."),
              "2": rep("الجواب: quatre allèles، حيت quatre séquences مختلفة.", "Réponse : quatre allèles, car quatre séquences différentes.")}},
      "quatre séquences ف نفس le locus: شحال من allèle؟"),
    vf_facile("fa_s3", "Plus facile : reconnaître la mutation", "سؤال ساهل: صحيح ولا خطأ.",
      "Référence : GCT TTC AAG… ; allèle X : GCT TTC AAT G… ; allèle Y : GCT TTC AGG…", [
        ("Chez Y, une lettre est remplacée par une autre : substitution.", True, "Vrai : A est remplacé par G, le nombre de nucléotides ne change pas."),
        ("Chez X, un nucléotide T a été ajouté : addition.", True, "Vrai : les lettres de la référence suivent, décalées d'une place."),
        ("Une addition ne change qu'un seul codon.", False, "Faux : elle décale le cadre de lecture, tous les codons suivants changent."),
        ("Une délétion ajoute un nucléotide.", False, "Faux : une délétion enlève un nucléotide.")]),
    qcm_facile("fa_s4", "Plus facile : un acide aminé changé", "سؤال ساهل على le code.",
      "CCA code Pro et UCA code Ser. Si le codon CCA devient UCA, la protéine…", ["reste la même", "a Ser à la place de Pro", "s'arrête"], 1, {
        "1": {"juste": rep("برافو! la proline تبدلات ب la sérine: protéine مختلفة.", "Juste : Pro est remplacé par Ser : la protéine change.")},
        "0": {"1": rep("لا، شوف: الجوج ما كيعطيوش نفس l'acide aminé. عاود اختار.", "Non : les deux codons ne codent pas le même acide aminé. Réessaie."),
              "2": rep("الجواب: Ser ف البلاصة ديال Pro.", "Réponse : Ser à la place de Pro.")},
        "2": {"1": rep("لا، U C A ماشي codon stop. عاود اختار.", "Non, UCA n'est pas un codon stop. Réessaie."),
              "2": rep("الجواب: Ser ف البلاصة ديال Pro.", "Réponse : Ser à la place de Pro.")}},
      "C C A ولا U C A: شنو كيوقع ل la protéine؟"),
    qcm_facile("fa_s5", "Plus facile : la mutation", "سؤال ساهل على la mutation.",
      "Une mutation est…", ["une modification rare et héréditaire de la séquence de l'ADN", "un changement du caractère sans changement de l'ADN",
                             "toujours provoquée par un produit chimique"], 0, {
        "0": {"juste": rep("برافو! تغيير ف la séquence ديال l'A D N، rare، و héréditaire.", "Juste : modification rare et héréditaire de la séquence de l'ADN.")},
        "1": {"1": rep("لا، la mutation كتمس l'A D N اللول. عاود اختار.", "Non : la mutation touche d'abord l'ADN. Réessaie."),
              "2": rep("الجواب: تغيير rare و héréditaire ف la séquence ديال l'A D N.", "Réponse : modification rare et héréditaire de la séquence de l'ADN.")},
        "2": {"1": rep("لا، تقدر تكون spontanée. عاود اختار.", "Non : elle peut être spontanée. Réessaie."),
              "2": rep("الجواب: تغيير rare و héréditaire ف l'A D N، spontané ولا provoqué.", "Réponse : modification rare et héréditaire de l'ADN, spontanée ou provoquée.")}},
      "شنو هي la mutation؟"),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch4_alleles_2_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("Chez une espèce d'insectes, la couleur des yeux est un caractère héréditaire : ils peuvent être rouges, orange ou blancs. "
                "Elle dépend de la quantité d'un pigment rouge fabriqué par une enzyme V, codée par un gène Y. Le document 1 compare les trois phénotypes. "
                "Le document 2 présente un fragment du brin non transcrit du gène Y chez trois insectes, pris au même locus ; l'allèle Yr (rouge) sert de référence. "
                "Le document 3 donne un extrait du tableau du code génétique."),
      "intro_dit": "نفس التمرين، ب des insectes و la couleur ديال العينين. le document un فيه les phénotypes، le document deux les fragments، و le document trois le code génétique.",
      "figures": [doc1(CTX_B, "yeux"), doc2(B, CTX_B), fig_code("Document 3 : extrait du tableau du code génétique", EXT_B)],
      "donnees": donnees(B, CTX_B, EXT_B),
      "questions": [
        QS("1", 0.75, T1(CTX_B), phrase(R1(CTX_B)), CLAV1, C1(CTX_B)),
        QS("2", 0.5, T2(CTX_B), phrase(R2(B, CTX_B)), CLAV2, C2(B, CTX_B)),
        QS("3", 1, T3(CTX_B), phrase(R3(B, CTX_B)), CLAV3, C3(B, CTX_B)),
        QS("4", 1, T4(CTX_B), phrase(R4(B, CTX_B)), CLAV4, C4(B, CTX_B)),
        QS("5", 0.75, T5(CTX_B), phrase(R5(CTX_B)), CLAV5, C5(CTX_B)),
      ]}}
}
ecrire(EX)
