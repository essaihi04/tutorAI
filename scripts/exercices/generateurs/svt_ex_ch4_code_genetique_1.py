# Exercice SVT ch. 4 (relation gène – protéine) — niveau moyen, « comme le bac ».
# Compétence visée : svt_ch4_relation_gene_proteine/C5 (utiliser le code génétique : ARNm → acides aminés), avec C2, C4, C7, C8.
# Ce qu'il entraîne (structure du national, 17 sessions sur 20) : relation protéine – caractère à partir d'un tableau ;
# ARNm à partir du BRIN NON TRANSCRIT (T → U, pas de complémentarité : piège 2025 N) ; lecture du tableau du code
# génétique (1re lettre, 2e, 3e : piège 2026 R) ; type de mutation, nucléotide, rang dans le triplet, numéro du triplet ;
# origine génétique (gène → ARNm → protéine → caractère) ; mutation silencieuse (redondance du code).
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C5 : formulations 2026 R, 2025 R, 2023 N ; attendus 2026 R (ARNm normal et muté à partir du brin
#     non transcrit, séquences lues dans le tableau, type de mutation + rang + numéro du triplet, conséquence) ;
#   - national 2025 N exercice 2 (ALD : documents 2 et 3, substitution au triplet 149) et 2022 N exercice 1 (allèle
#     normal / anormal, brin non transcrit) : modèles de structure ; ici une autre situation (poissons d'élevage, protéine
#     de transport du pigment), d'autres séquences, d'autres numéros de triplets ;
#   - exercices de la banque déjà écrits (svt_ex_ch4_substitution_1, _alleles_1, _traduction_1) : situations différentes.
# Données construites à l'envers puis vérifiées ci-dessous avec le code génétique complet (aucune valeur recopiée à la main).
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/relation_gene_proteine-tableau/"
ALBI = SIM + "documents.html?vue=albinisme"
TABLEAU = SIM + "code_genetique.html?vue=tableau"
MUT = SIM + "mutation.html?vue=mutation"
BILAN = SIM + "schema_bilan.html?vue=schema"
PROP = SIM + "code_genetique.html?vue=proprietes"


def jeu(normal, i_mut, base_mut, i_sil, base_sil, num0):
    """Construit un jeu de données complet à partir du brin non transcrit normal (5′→3′)."""
    t = normal.split()
    def change(i, rang, b):
        tt = list(t); c = list(tt[i]); c[rang] = b; tt[i] = "".join(c); return " ".join(tt)
    rang_m = next(r for r in range(3) if base_mut[r] is not None)
    mute = change(i_mut, rang_m, base_mut[rang_m])
    rang_s = next(r for r in range(3) if base_sil[r] is not None)
    sil = change(i_sil, rang_s, base_sil[rang_s])
    d = {"normal": normal, "mute": mute, "sil": sil, "num0": num0}
    for k in ("normal", "mute", "sil"):
        d["arn_" + k] = arn_du_non_transcrit(d[k])
        d["aa_" + k], stop = traduire(d["arn_" + k])
        assert stop is None and len(d["aa_" + k]) == len(t), k
    d.update(i_mut=i_mut, rang_m=rang_m, tri_m=num0 + i_mut, i_sil=i_sil, rang_s=rang_s, tri_s=num0 + i_sil)
    d["avant"], d["apres"] = t[i_mut][rang_m], mute.split()[i_mut][rang_m]
    d["cod_n"], d["cod_m"] = d["arn_normal"].split()[i_mut], d["arn_mute"].split()[i_mut]
    d["aa_n"], d["aa_m"] = d["aa_normal"][i_mut], d["aa_mute"][i_mut]
    assert d["aa_n"] != d["aa_m"], "la mutation doit être faux-sens"
    assert d["aa_sil"] == d["aa_normal"] and d["sil"] != d["normal"], "la seconde mutation doit être silencieuse"
    d["cod_s_n"], d["cod_s"] = d["arn_normal"].split()[i_sil], d["arn_sil"].split()[i_sil]
    # piège : l'élève qui écrit le complémentaire du brin non transcrit trouve des codons… présents dans l'extrait
    d["pieges"] = complementaire_adn(normal).replace("T", "U").split()[:3]
    return d


RANG = {0: "1er", 1: "2e", 2: "3e"}
RANG_DIT = {0: "le premier", 1: "le deuxième", 2: "le troisième"}

# ── Données de l'exercice (poissons d'élevage) ──
A = jeu("TCT TAC GGC AAA GAC TTC CGT", 4, (None, "T", None), 4, (None, None, "T"), 112)
assert A["aa_normal"] == ['Ser', 'Tyr', 'Gly', 'Lys', 'Asp', 'Phe', 'Arg'] and A["aa_mute"][4] == 'Val' and A["tri_m"] == 116
EXT_A = list(dict.fromkeys(A["arn_normal"].split() + [A["cod_m"], A["cod_s"]] + A["pieges"] + ["GCC", "UAA"]))
# ── Données du similaire (bactéries et lactose) ──
B = jeu("ACC GAA TGG CAT CTG GCA AAC", 3, (None, "G", None), 3, (None, None, "C"), 203)
assert B["aa_normal"] == ['Thr', 'Glu', 'Trp', 'His', 'Leu', 'Ala', 'Asn'] and B["aa_mute"][3] == 'Arg' and B["tri_m"] == 206
EXT_B = list(dict.fromkeys(B["arn_normal"].split() + [B["cod_m"], B["cod_s"]] + B["pieges"] + ["GUA", "UAG"]))
for d, ext in ((A, EXT_A), (B, EXT_B)):
    for k in ("arn_normal", "arn_mute", "arn_sil"):
        assert all(c in ext for c in d[k].split()), "codon absent de l'extrait"
    assert any(c in ext and c not in d["arn_normal"].split() for c in d["pieges"]), "pas de codon-piège dans l'extrait"


def doc1(sujet):
    if sujet == "A":
        return tableau("Document 1 : deux lignées de poissons", "Les deux lignées sont élevées dans les mêmes conditions et reçoivent la même nourriture riche en pigment orange.",
                       ["", "Lignée orange", "Lignée blanche"],
                       [["Pigment orange dans la nourriture", "présent", "présent"],
                        ["Protéine P (transport du pigment)", "fonctionnelle", "non fonctionnelle"],
                        ["Pigment dans les cellules de la peau", "abondant", "absent"],
                        ["Couleur des écailles", "orange", "blanche"]], [4.6, 2.7, 2.7])
    return tableau("Document 1 : deux souches de bactéries", "Les deux souches sont cultivées sur un milieu où le lactose est le seul sucre.",
                   ["", "Souche Lac+", "Souche Lac−"],
                   [["Lactose dans le milieu", "présent", "présent"],
                    ["Enzyme L (coupe le lactose)", "fonctionnelle", "non fonctionnelle"],
                    ["Glucose formé dans la cellule", "oui", "non"],
                    ["Colonies après 24 h", "nombreuses", "aucune"]], [4.6, 2.7, 2.7])


def doc2(d, quoi):
    return fig_brins(f"Document 2 : fragments du brin non transcrit des deux allèles du gène de {quoi}",
                     "Brin non transcrit, du triplet " + str(d["num0"]) + " au triplet " + str(d["num0"] + 6) + ".",
                     [("allèle normal", d["normal"]), ("allèle muté", d["mute"])], d["num0"])


def donnees(d, ext, quoi):
    return ([f"Allèle normal (brin non transcrit, triplets {d['num0']} à {d['num0'] + 6}) : 5′ {d['normal']} 3′",
             f"Allèle muté (brin non transcrit, mêmes triplets) : 5′ {d['mute']} 3′"]
            + donnees_code(ext))


# ───────────── textes des questions (communs au principal et au similaire) ─────────────
def T1(prot):
    return f"En se basant sur le document 1, montrer la relation protéine – caractère."
def T2():
    return "En se basant sur les documents 2 et 3, donner la séquence de l'ARNm et la séquence des acides aminés correspondant au fragment de chacun des deux allèles."
def T3():
    return "En comparant les deux fragments, déterminer le type de la mutation : préciser le nucléotide changé, son rang dans le triplet et le numéro du triplet."
def T4(car):
    return f"Expliquer l'origine génétique {car}."
def T5(d, qui="un troisième individu"):
    return (f"Chez {qui}, le triplet {d['tri_s']} de ce brin est devenu {d['sil'].split()[d['i_sil']]} au lieu de "
            f"{d['normal'].split()[d['i_sil']]}. En utilisant le document 3, préciser la conséquence de cette mutation sur la protéine et sur le caractère. Justifier.")


def R1(d, prot, car_n, car_m, sub, grp):
    return (f"Chez la {grp} {car_n['nom']}, {prot} est fonctionnelle : {car_n['phen']}. Chez la {grp} {car_m['nom']}, {prot} est non fonctionnelle : {car_m['phen']}. "
            "Un changement de la protéine entraîne un changement du caractère : d'où la relation protéine – caractère.")


def R2(d):
    return (f"Allèle normal : ARNm 5′ {d['arn_normal']} 3′ ; acides aminés : {chaine(d['aa_normal'])}. "
            f"Allèle muté : ARNm 5′ {d['arn_mute']} 3′ ; acides aminés : {chaine(d['aa_mute'])}. "
            "(Brin non transcrit : on remplace T par U.)")


def R3(d):
    return (f"Mutation par substitution : le {RANG[d['rang_m']]} nucléotide du triplet {d['tri_m']}, {d['avant']}, est remplacé par {d['apres']} "
            f"(brin non transcrit). Le codon {d['cod_n']} devient {d['cod_m']} et l'acide aminé {d['aa_n']} est remplacé par {d['aa_m']} : mutation faux-sens.")


def R4(d, prot, car_m, cons):
    return (f"Substitution {d['avant']} → {d['apres']} au triplet {d['tri_m']} de l'allèle → codon {d['cod_n']} remplacé par {d['cod_m']} dans l'ARNm "
            f"→ {d['aa_n']} remplacé par {d['aa_m']} dans la protéine → {prot} non fonctionnelle → {cons} → {car_m}. "
            "Le gène détermine la protéine, la protéine détermine le caractère.")


def R5(d, car_n):
    return (f"Le codon {d['cod_s_n']} devient {d['cod_s']} : d'après le document 3, les deux codons codent le même acide aminé, "
            f"{d['aa_sil'][d['i_sil']]} (le code génétique est redondant). La séquence des acides aminés ne change pas : la protéine reste fonctionnelle "
            f"et le caractère reste normal ({car_n}) : mutation silencieuse.")


def C1(prot, sub, phen, grp):
    return correction([
        (f"1 : {grp} normale : {prot} fonctionnelle → {sub[0]} → {phen[0]}", "fonctionnelle"),
        (f"{grp} mutante : {prot} non fonctionnelle → {sub[1]} → {phen[1]}", "non fonctionnelle"),
        ("changement de la protéine → changement du caractère : relation protéine – caractère", "relation protéine caractère")],
        f"question un. عند la {grp} normale، la protéine fonctionnelle، إذن {sub[2]}. و عند la {grp} الأخرى، la protéine non fonctionnelle، إذن {sub[3]}. "
        "la protéine تبدلات، و le caractère تبدل: d'où la relation protéine caractère.")


def C2(d):
    return correction([
        (f"2 : brin non transcrit : T remplacé par U", "T كتولي U"),
        (f"allèle normal : ARNm {d['arn_normal']} → {chaine(d['aa_normal'])}", "l'allèle normal"),
        (f"allèle muté : ARNm {d['arn_mute']} → {chaine(d['aa_mute'])}", "l'allèle muté")],
        f"question deux. هادا brin non transcrit: l'A R N messager عندو نفس la séquence، غير T كتولي U. "
        f"l'allèle normal كيعطي: {noms_dits(d['aa_normal'])}. "
        f"l'allèle muté كيعطي نفس الشي، غير ف le codon numéro {dit(d['tri_m'])}: {NOMS[d['aa_m']]} ف البلاصة ديال {NOMS[d['aa_n']]}.")


def C3(d):
    return correction([
        (f"3 : substitution du {RANG[d['rang_m']]} nucléotide du triplet {d['tri_m']} : {d['avant']} remplacé par {d['apres']}", "substitution"),
        (f"codon {d['cod_n']} → {d['cod_m']} ; {d['aa_n']} → {d['aa_m']}", f"le codon {' '.join(d['cod_n'])}"),
        ("acide aminé changé : mutation faux-sens", "faux-sens")],
        f"question trois. ف le triplet {dit(d['tri_m'])}، {RANG_DIT[d['rang_m']]} nucléotide، {d['avant']}، تبدل ب {d['apres']}: هادي substitution. "
        f"le codon {' '.join(d['cod_n'])} ولا {' '.join(d['cod_m'])}، و {NOMS[d['aa_n']]} تبدلات ب {NOMS[d['aa_m']]}: mutation faux-sens.")


def C4(d, cons_dit, car_dit):
    return correction([
        (f"4 : substitution au triplet {d['tri_m']} → codon {d['cod_m']} au lieu de {d['cod_n']}", "la substitution"),
        (f"→ {d['aa_m']} au lieu de {d['aa_n']} → protéine non fonctionnelle", "protéine non fonctionnelle"),
        ("→ caractère muté : le gène détermine la protéine, qui détermine le caractère", "le gène كيحدد la protéine")],
        f"question quatre. la substitution ف le gène كتبدل le codon ف l'A R N messager، و le codon كيبدل l'acide aminé ف la protéine. "
        f"la protéine non fonctionnelle، {cons_dit}، و {car_dit}. le gène كيحدد la protéine، و la protéine كتحدد le caractère.")


def C5(d, car_dit):
    return correction([
        (f"5 : codon {d['cod_s_n']} → {d['cod_s']} : même acide aminé ({d['aa_sil'][d['i_sil']]})", "نفس l'acide aminé"),
        ("code génétique redondant : la protéine ne change pas", "le code génétique redondant"),
        ("mutation silencieuse : caractère normal", "mutation silencieuse")],
        f"question cinq. le codon {' '.join(d['cod_s_n'])} ولا {' '.join(d['cod_s'])}. ف le document trois، الجوج كيعطيو نفس l'acide aminé، "
        f"{NOMS[d['aa_sil'][d['i_sil']]]}: le code génétique redondant. la protéine ما تبدلاتش، و {car_dit}: هادي mutation silencieuse.")


CLAV1 = clavier(["protéine P", "fonctionnelle", "non fonctionnelle", "pigment", "cellules de la peau", "couleur des écailles",
                 "lignée orange", "lignée blanche", "d'où la relation protéine – caractère", "→"], ["l'ADN est non fonctionnel", "la nourriture change"])
CLAV1B = clavier(["enzyme L", "fonctionnelle", "non fonctionnelle", "lactose", "glucose", "colonies",
                  "souche Lac+", "souche Lac−", "d'où la relation protéine – caractère", "→"], ["le milieu change", "le lactose est absent"])
CLAV2 = clavier(["ARNm", "5′", "3′", "T remplacé par U", "–", "allèle normal", "allèle muté", "brin non transcrit", "codon", "acides aminés"],
                ["complémentaire du brin non transcrit", "T", "Stop"])
CLAV3 = clavier(["mutation par substitution", "nucléotide", "rang dans le triplet", "triplet n°", "remplacé par", "codon",
                 "acide aminé", "faux-sens"], ["délétion", "addition", "décalage du cadre de lecture"])
CLAV4 = clavier(["substitution", "triplet", "codon", "ARNm", "acide aminé", "protéine non fonctionnelle", "caractère", "→",
                 "le gène détermine la protéine"], ["l'environnement", "délétion"])
CLAV5 = clavier(["codon", "même acide aminé", "code génétique redondant", "protéine inchangée", "fonctionnelle", "caractère normal",
                 "mutation silencieuse", "car"], ["mutation faux-sens", "codon stop", "le caractère change"])

PROT_A = "la protéine P"
SUB_A = ("le pigment est transporté dans les cellules de la peau", "le pigment n'entre pas dans les cellules",
         "le pigment كيدخل ل les cellules ديال la peau، و les écailles orange", "le pigment ما كيدخلش، و les écailles بيض")
PHEN_A = ("écailles orange", "écailles blanches")
CAR_N_A = {"nom": "orange", "phen": "le pigment est transporté dans les cellules de la peau, écailles orange"}
CAR_M_A = {"nom": "blanche", "phen": "le pigment n'entre pas dans les cellules, écailles blanches"}
PROT_B = "l'enzyme L"
SUB_B = ("le lactose est coupé en glucose et galactose", "le lactose n'est pas utilisé",
         "le lactose كيتقطع، و les bactéries كيتكاثرو", "le lactose ما كيتقطعش، و ما كاين حتى colonie")
PHEN_B = ("colonies nombreuses", "aucune colonie")
CAR_N_B = {"nom": "Lac+", "phen": "le lactose est coupé en glucose et galactose, colonies nombreuses"}
CAR_M_B = {"nom": "Lac−", "phen": "le lactose n'est pas utilisé, aucune colonie"}

# les explications animées citent les valeurs du jeu A : on les vérifie ici
assert A["arn_normal"].split()[0] == "UCU" and CODE["UCU"] == "Ser"
assert (A["normal"].split()[A["i_mut"]], A["mute"].split()[A["i_mut"]]) == ("GAC", "GTC")
assert (A["cod_s_n"], A["cod_s"]) == ("GAC", "GAU") and A["aa_normal"][A["i_sil"]] == "Asp"
sans_chiffre(C2(A)["parole"], C3(A)["parole"], C5(A, "")["parole"])

EX = {
  "id": "svt_ex_ch4_code_genetique_1", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "relation_gene_proteine", "cours": "svt_ch4_relation_gene_proteine",
  "titre": "Des poissons blancs : du brin d'ADN à la protéine, avec le code génétique", "niveau": "moyen", "duree_min": 30,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Montrer la relation protéine – caractère", "Passer du brin non transcrit à l'ARNm puis aux acides aminés avec le code génétique",
                  "Déterminer le type d'une mutation (nucléotide, rang, triplet)", "Expliquer l'origine génétique d'un caractère", "Reconnaître une mutation silencieuse"],
  "enonce": {
    "intro": ("Dans un élevage de poissons, la plupart des individus ont des écailles orange ; une lignée a des écailles blanches. La couleur orange est due à un pigment "
              "apporté par la nourriture et transporté dans les cellules de la peau par une protéine P. Le document 1 compare les deux lignées. "
              "Le document 2 présente un fragment du brin non transcrit des deux allèles du gène qui code la protéine P, et le document 3 un extrait du tableau du code génétique."),
    "intro_dit": ("نقراو l'énoncé. ف واحد l'élevage ديال الحوت، بزاف ديال الحوت عندو des écailles orange، و واحد la lignée عندها des écailles blanches. "
                  "la couleur orange جاية من un pigment ف الماكلة، و la protéine P هي اللي كتدخلو ل les cellules ديال la peau. "
                  "le document un كيقارن بين les deux lignées. le document deux فيه un fragment ديال le brin non transcrit ديال les deux allèles. "
                  "و le document trois فيه جزء من le tableau du code génétique."),
    "figures": [doc1("A"), doc2(A, "la protéine P"), fig_code("Document 3 : extrait du tableau du code génétique", EXT_A)],
    "donnees": donnees(A, EXT_A, "protéine P"),
    "questions": [
      Q("1", 0.5, T1(PROT_A),
        "question un: استعمل le document un، وبين la relation protéine caractère.",
        phrase(R1(A, PROT_A, CAR_N_A, CAR_M_A, SUB_A, "lignée")), CLAV1,
        [aide("Compare les deux colonnes ligne par ligne : qu'est-ce qui est pareil (la nourriture) et qu'est-ce qui change ?",
              "قارن les deux colonnes ligne par ligne: شنو اللي بحال بحال، و شنو اللي تبدل؟"),
         aide("Écris une chaîne pour chaque lignée : état de la protéine P → pigment dans les cellules → couleur des écailles. Puis conclus.",
              "كتب chaîne لكل lignée: la protéine P، من بعد le pigment ف les cellules، من بعد la couleur. ومن بعد استنتج.")],
        C1(PROT_A, SUB_A, PHEN_A, "lignée"), "ex_s1", "fa_s1"),
      Q("2", 1, T2(),
        "question deux: استعمل le document deux و le document trois. وعطي la séquence ديال l'A R N messager، و la séquence ديال les acides aminés، ديال le fragment ديال كل allèle.",
        phrase(R2(A)), CLAV2,
        [aide("Le document 2 donne le brin NON transcrit : il a la même séquence que l'ARNm. Que change-t-on pour écrire un ARN ?",
              "le document deux فيه le brin non transcrit: عندو نفس la séquence ديال l'A R N messager. شنو خاصك تبدل باش تكتب A R N؟"),
         aide("Remplace chaque T par U, puis cherche chaque codon dans le document 3 : 1re lettre, 2e lettre, 3e lettre, sans changer l'ordre.",
              "بدل كل T ب U، ومن بعد قلب على كل codon ف le document trois، الحرف اللول، الثاني، الثالث، بلا ما تبدل الترتيب.")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 0.75, T3(),
        "question trois: قارن les deux fragments، وحدد نوع la mutation: شمن nucléotide تبدل، la position ديالو ف le triplet، و le numéro ديال le triplet.",
        phrase(R3(A)), CLAV3,
        [aide("Compare les deux fragments triplet par triplet : un seul triplet diffère. Lequel (lis son numéro au-dessus) ?",
              "قارن les deux fragments triplet par triplet: غير triplet واحد اللي مختلف. شمن واحد؟ قرا le numéro ديالو لفوق."),
         aide("Dans ce triplet, quelle lettre a changé et à quelle place (1re, 2e ou 3e) ? Le nombre de nucléotides change-t-il ? Puis regarde l'acide aminé.",
              "ف هاد le triplet، شمن حرف تبدل، و فين، اللول، الثاني ولا الثالث؟ واش le nombre ديال les nucléotides تبدل؟ ومن بعد شوف l'acide aminé.")],
        C3(A), "ex_s3", "fa_s3"),
      Q("4", 1, T4("de la couleur blanche des écailles"),
        "question quatre: فسر l'origine génétique ديال la couleur blanche ديال les écailles.",
        phrase(R4(A, PROT_A, "écailles blanches", "le pigment n'est pas transporté dans les cellules de la peau")), CLAV4,
        [aide("Pars de l'ADN et descends niveau par niveau : gène, ARNm, protéine, puis ce qui se passe dans la cellule, puis le caractère.",
              "بدا من l'A D N و نزل niveau par niveau: le gène، l'A R N messager، la protéine، من بعد la cellule، و من بعد le caractère."),
         aide("Réutilise tes réponses 1, 2 et 3 : chaque flèche relie un niveau au suivant.",
              "استعمل الأجوبة ديال الأسئلة un، deux و trois: كل flèche كتربط niveau مع اللي من بعدو.")],
        C4(A, "le pigment ما كيدخلش ل les cellules", "les écailles كيوليو بيض"), "ex_s4", "fa_s4"),
      Q("5", 0.75, T5(A),
        f"question cinq: عند individu ثالث، le triplet {dit(A['tri_s'])} تبدل. استعمل le document trois، وقول شنو la conséquence ديال هاد la mutation على la protéine و على le caractère، وبرر.",
        phrase(R5(A, "écailles orange")), CLAV5,
        [aide("Écris le codon de l'ARNm avant et après la mutation, puis cherche les deux dans le document 3.",
              "كتب le codon ديال l'A R N messager قبل و من بعد la mutation، و قلب على الجوج ف le document trois."),
         aide("Deux codons différents peuvent-ils donner le même acide aminé ? Si l'acide aminé ne change pas, que devient la protéine ?",
              "واش جوج codons مختلفين يقدرو يعطيو نفس l'acide aminé؟ إلا ما تبدلش l'acide aminé، شنو كيوقع ل la protéine؟")],
        C5(A, "les écailles كيبقاو orange"), "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : la relation protéine – caractère", "Protéine fonctionnelle → pigment dans les cellules → écailles orange.",
      ALBI, "Le tableau de l'albinisme : enzyme, pigment, phénotype",
      "شوف l'exemple ديال الدرس، l'albinisme. السطر اللول، l'enzyme: fonctionnelle ولا non fonctionnelle. السطر الثاني، le pigment: كاين ولا ما كاينش. السطر الثالث، le phénotype. "
      "ف التمرين ديالنا، نفس الطريقة: la protéine P fonctionnelle، le pigment كيدخل ل les cellules، و les écailles orange. la protéine P non fonctionnelle، le pigment ما كيدخلش، و les écailles بيض. "
      "D'où la relation protéine caractère.",
      [("protéine fonctionnelle → pigment → orange", "les écailles orange"), ("protéine non fonctionnelle → pas de pigment → blanc", "les écailles بيض"),
       ("d'où la relation protéine – caractère", "D'où la relation")],
      [{"mot": "شوف l'exemple", "commande": "play_until", "parametres": {"moment": "reaction"}},
       {"mot": "السطر اللول، l'enzyme", "commande": "play_until", "parametres": {"moment": "ligne_enzyme"}},
       {"mot": "السطر الثاني، le pigment", "commande": "play_until", "parametres": {"moment": "ligne_pigment"}},
       {"mot": "السطر الثالث، le phénotype", "commande": "play_until", "parametres": {"moment": "ligne_phenotype"}},
       {"mot": "les écailles orange", "cible": "centre:0"},
       {"mot": "les écailles بيض", "cible": "centre:1"},
       {"mot": "D'où la relation", "commande": "play_until", "parametres": {"moment": "tableau"}},
       {"mot": "D'où la relation", "cible": "centre:2"}]),
    diapo_sim("ex_s2", "Question 2 : T devient U, puis le tableau", f"ARNm normal : {A['arn_normal']} → {chaine(A['aa_normal'])}",
      TABLEAU, "L'ARNm de l'allèle normal lu dans le tableau du code génétique",
      f"اللول، le brin non transcrit: عندو نفس la séquence ديال l'A R N messager، غير T كتولي U. هادا l'A R N messager ديال l'allèle normal. "
      f"ناخدو le premier codon، U C U. الحرف اللول كيعطي السطر. الحرف الثاني كيعطي العمود. والحرف الثالث كيعطي la case: la sérine. "
      f"les codons اللي من بعد بنفس الطريقة: {noms_dits(A['aa_normal'][1:])}. ف l'allèle muté، غير le codon {' '.join(A['cod_m'])} اللي تبدل: كيعطي {NOMS[A['aa_m']]}.",
      [("brin non transcrit : T → U", "غير T كتولي U"), ("1re lettre : ligne ; 2e : colonne ; 3e : case", "والحرف الثالث كيعطي la case"),
       (chaine(A['aa_normal']), "بنفس الطريقة")],
      [{"mot": "اللول، le brin non transcrit", "commande": "set_parameters", "parametres": {"arnm": A["arn_normal"]}},
       {"mot": "غير T كتولي U", "cible": "centre:0"},
       {"mot": "هادا l'A R N messager", "commande": "play_until", "parametres": {"moment": "tableau"}},
       {"mot": "هادا l'A R N messager", "repere": "arnm"},
       {"mot": "ناخدو le premier codon", "commande": "play_until", "parametres": {"moment": "premier_codon"}},
       {"mot": "الحرف اللول كيعطي السطر", "commande": "play_until", "parametres": {"moment": "ligne"}},
       {"mot": "الحرف الثاني كيعطي العمود", "commande": "play_until", "parametres": {"moment": "colonne"}},
       {"mot": "والحرف الثالث كيعطي la case", "commande": "play_until", "parametres": {"moment": "case"}},
       {"mot": "والحرف الثالث كيعطي la case", "cible": "centre:1"},
       {"mot": "بنفس الطريقة", "commande": "play_until", "parametres": {"moment": "codons_suivants"}},
       {"mot": "بنفس الطريقة", "cible": "centre:2"}]),
    diapo_sim("ex_s3", "Question 3 : une substitution faux-sens", f"Triplet {A['tri_m']} : {A['avant']} → {A['apres']} ; {A['aa_n']} → {A['aa_m']}.",
      MUT, "Comparer triplet par triplet l'allèle normal et l'allèle muté",
      f"شوف l'exemple ديال الدرس. لفوق l'allèle normal، لتحت l'allèle muté. كنقارنو triplet ب triplet. هنا G A G ولات G T G: حرف واحد تبدل. "
      f"le codon G U G كيعطي la valine، ف البلاصة ديال l'acide glutamique. هادي mutation faux-sens. "
      f"ف التمرين ديالنا، ف le triplet {dit(A['tri_m'])}، G A C ولات G T C، و {NOMS[A['aa_n']]} تبدلات ب {NOMS[A['aa_m']]}.",
      [("un seul nucléotide changé : substitution", "حرف واحد تبدل"), (f"triplet {A['tri_m']}, 2e nucléotide : A → T ; Asp → Val", f"ف le triplet {dit(A['tri_m'])}")],
      [{"mot": "شوف l'exemple", "commande": "set_time", "parametres": {"time_s": 9.4}},
       {"mot": "لفوق l'allèle normal", "repere": "allele_normal"},
       {"mot": "لتحت l'allèle muté", "repere": "allele_mute"},
       {"mot": "هنا G A G ولات G T G", "commande": "play_until", "parametres": {"moment": "faux_sens_evt"}},
       {"mot": "حرف واحد تبدل", "repere": "codon_mute"},
       {"mot": "حرف واحد تبدل", "cible": "centre:0"},
       {"mot": "هادي mutation faux-sens", "commande": "play_until", "parametres": {"moment": "faux_sens"}},
       {"mot": "هادي mutation faux-sens", "repere": "type_mutation"},
       {"mot": f"ف le triplet {dit(A['tri_m'])}", "cible": "centre:1"}]),
    diapo_sim("ex_s4", "Question 4 : du gène au caractère", "Gène muté → ARNm → protéine non fonctionnelle → écailles blanches.",
      BILAN, "Du gène à la protéine, puis au caractère",
      "ف le noyau، le gène كاين ف l'A D N. la transcription كتعطي l'A R N messager. كيخرج من un pore nucléaire. ف le cytoplasme، la traduction كتعطي la protéine. "
      "عند la lignée blanche، le codon تبدل، l'acide aminé تبدل، و la protéine P non fonctionnelle: le pigment ما كيدخلش ل les cellules. "
      "هادا هو le caractère: les écailles بيض. le gène كيحدد la protéine، و la protéine كتحدد le caractère.",
      [("codon changé → acide aminé changé → protéine P non fonctionnelle", "la protéine P non fonctionnelle"), ("pigment absent → écailles blanches", "هادا هو le caractère")],
      [{"mot": "ف le noyau", "commande": "play_until", "parametres": {"moment": "gene"}},
       {"mot": "كاين ف l'A D N", "repere": "gene"},
       {"mot": "la transcription كتعطي", "commande": "play_until", "parametres": {"moment": "arnm"}},
       {"mot": "كيخرج من un pore nucléaire", "commande": "play_until", "parametres": {"moment": "pore"}},
       {"mot": "la traduction كتعطي la protéine", "commande": "play_until", "parametres": {"moment": "proteine"}},
       {"mot": "la traduction كتعطي la protéine", "repere": "proteine"},
       {"mot": "la protéine P non fonctionnelle", "cible": "centre:0"},
       {"mot": "هادا هو le caractère", "commande": "play_until", "parametres": {"moment": "caractere"}},
       {"mot": "هادا هو le caractère", "repere": "caractere"},
       {"mot": "هادا هو le caractère", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : le code est redondant", f"{A['cod_s_n']} et {A['cod_s']} : tous deux {A['aa_normal'][A['i_sil']]}.",
      PROP, "Plusieurs codons pour un même acide aminé",
      f"le code redondant: بزاف ديال les codons كيعطيو نفس l'acide aminé. شوف: six cases ل la leucine. "
      f"ف التمرين، G A C و G A U، deux codons، و الجوج كيعطيو l'acide aspartique. la protéine ما تبدلاتش، و les écailles كيبقاو orange: mutation silencieuse.",
      [(f"{A['cod_s_n']} et {A['cod_s']} → {A['aa_normal'][A['i_sil']]}", "deux codons"), ("protéine inchangée : mutation silencieuse", "mutation silencieuse")],
      [{"mot": "le code redondant", "commande": "play_until", "parametres": {"moment": "redondance"}},
       {"mot": "six cases ل la leucine", "repere": "codons_leu"},
       {"mot": "deux codons", "cible": "centre:0"},
       {"mot": "mutation silencieuse", "cible": "centre:1"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : protéine et caractère", "سؤال ساهل على la relation protéine caractère.",
      "Chez la lignée blanche, les écailles sont blanches parce que…",
      ["la nourriture ne contient pas de pigment", "la protéine P est non fonctionnelle : le pigment n'entre pas dans les cellules", "les cellules de la peau sont absentes"], 1, {
        "1": {"juste": rep("برافو! la protéine P non fonctionnelle، le pigment ما كيدخلش، و les écailles بيض.", "Juste : protéine P non fonctionnelle → pas de pigment dans les cellules → écailles blanches.")},
        "0": {"1": rep("شوف le document un: الماكلة بحال بحال ف les deux lignées. عاود اختار.", "Regarde le document 1 : la nourriture est la même pour les deux lignées. Réessaie."),
              "2": rep("الجواب: la protéine P non fonctionnelle. الماكلة فيها le pigment ف الجوج.", "Réponse : la protéine P est non fonctionnelle ; la nourriture contient le pigment dans les deux cas.")},
        "2": {"1": rep("لا، les cellules كاينين. شوف شنو اللي تبدل ف le tableau. عاود اختار.", "Non, les cellules sont là. Regarde ce qui change dans le tableau. Réessaie."),
              "2": rep("الجواب: la protéine P non fonctionnelle، إذن le pigment ما كيدخلش.", "Réponse : la protéine P est non fonctionnelle, le pigment n'entre pas.")}},
      "علاش les écailles بيض عند la lignée blanche؟"),
    qcm_facile("fa_s2", "Plus facile : du brin non transcrit à l'ARNm", "نتمرنو على le brin non transcrit.",
      "Le brin non transcrit 5′ TAC GGC 3′ correspond à l'ARNm…", ["5′ AUG CCG 3′", "5′ UAC GGC 3′", "5′ TAC GGC 3′"], 1, {
        "1": {"juste": rep("برافو! نفس la séquence، غير T ولات U.", "Juste : même séquence que le brin non transcrit, avec U à la place de T.")},
        "0": {"1": rep("هادا هو le complémentaire. le brin non transcrit عندو نفس la séquence ديال l'A R N messager. عاود اختار.", "Ça, c'est le complémentaire. Le brin non transcrit a la même séquence que l'ARNm. Réessaie."),
              "2": rep("الجواب: U A C، G G C. نفس la séquence، غير T ولات U.", "Réponse : 5′ UAC GGC 3′ (T remplacé par U).")},
        "2": {"1": rep("قريب! ولكن l'A R N ما فيه حتى T. عاود اختار.", "Presque : un ARN ne contient pas de T. Réessaie."),
              "2": rep("الجواب: U A C، G G C. ف l'A R N، T كتولي U.", "Réponse : 5′ UAC GGC 3′ : dans l'ARN, U remplace T.")}},
      "le brin non transcrit T A C، G G C، شنو l'A R N messager ديالو؟"),
    vf_facile("fa_s3", "Plus facile : reconnaître la mutation", "سؤال ساهل: صحيح ولا خطأ، على la mutation.",
      f"Triplet {A['tri_m']} : GAC (allèle normal) → GTC (allèle muté).", [
        ("Un seul nucléotide est remplacé par un autre : c'est une substitution.", True, "Vrai : le nombre de nucléotides ne change pas, A est remplacé par T."),
        ("Le nucléotide changé est le 1er du triplet.", False, "Faux : G et C ne changent pas ; c'est le 2e nucléotide (A → T)."),
        ("L'acide aminé change : Asp devient Val.", True, "Vrai : GAC code Asp, GUC code Val : mutation faux-sens."),
        ("Il y a un décalage du cadre de lecture.", False, "Faux : un décalage vient d'une délétion ou d'une addition, pas d'une substitution.")]),
    assoc_facile("fa_s4", "Plus facile : les niveaux, dans l'ordre", "نرتبو les niveaux من le gène حتى le caractère.",
      "Relie chaque niveau à ce qui change chez la lignée blanche.", "Relie chaque niveau à son changement.",
      [("1", "Gène (ADN)"), ("2", "ARNm"), ("3", "Protéine P"), ("4", "Caractère")],
      [("a", "GAC remplacé par GTC"), ("b", "GAC remplacé par GUC"), ("c", "Asp remplacé par Val : non fonctionnelle"), ("d", "écailles blanches")],
      {"1": "a", "2": "b", "3": "c", "4": "d"},
      {"1-a": (True, "Oui : dans l'ADN, le triplet GAC devient GTC.", "برافو: ف l'A D N، G A C ولات G T C."),
       "1-b": (False, "Pas de U dans l'ADN : c'est l'ARNm.", "لا، l'A D N ما فيه حتى U. هادا l'A R N messager."),
       "1-c": (False, "Les acides aminés sont dans la protéine, pas dans le gène.", "لا، les acides aminés ف la protéine."),
       "1-d": (False, "La couleur est le caractère, pas le gène.", "لا، la couleur هي le caractère."),
       "2-a": (False, "L'ARNm contient U, pas T.", "لا، l'A R N messager فيه U ماشي T."),
       "2-b": (True, "Oui : le codon GAC devient GUC.", "برافو: le codon G A C ولا G U C."),
       "2-c": (False, "L'ARNm porte des codons ; les acides aminés sont dans la protéine.", "لا، l'A R N messager فيه des codons."),
       "2-d": (False, "La couleur est le caractère.", "لا، هادا le caractère."),
       "3-a": (False, "La protéine est faite d'acides aminés, pas de nucléotides.", "لا، la protéine فيها des acides aminés."),
       "3-b": (False, "Le codon est dans l'ARNm.", "لا، le codon ف l'A R N messager."),
       "3-c": (True, "Oui : un acide aminé changé, la protéine P devient non fonctionnelle.", "برافو: acide aminé تبدل، و la protéine non fonctionnelle."),
       "3-d": (False, "La couleur vient après la protéine : c'est le caractère.", "لا، la couleur هي le caractère."),
       "4-a": (False, "Le caractère se voit : c'est la couleur.", "لا، le caractère هو la couleur."),
       "4-b": (False, "Le caractère se voit : c'est la couleur.", "لا، le caractère هو la couleur."),
       "4-c": (False, "Ça, c'est la protéine.", "لا، هادي la protéine."),
       "4-d": (True, "Oui : le caractère, ce sont les écailles blanches.", "برافو: le caractère هو les écailles بيض.")},
      ("Gène → ARNm → protéine → caractère : (1 ; a) (2 ; b) (3 ; c) (4 ; d).", "le gène، l'A R N messager، la protéine، و le caractère.")),
    qcm_facile("fa_s5", "Plus facile : deux codons, un acide aminé", "سؤال ساهل على le code redondant.",
      "GAC et GAU codent tous les deux Asp. Une mutation qui change GAC en GAU…",
      ["ne change pas la protéine : mutation silencieuse", "change Asp en un autre acide aminé", "arrête la traduction"], 0, {
        "0": {"juste": rep("برافو! نفس l'acide aminé، la protéine ما تبدلاتش: mutation silencieuse.", "Juste : même acide aminé, protéine inchangée : mutation silencieuse.")},
        "1": {"1": rep("لا، شوف: الجوج كيعطيو l'acide aspartique. عاود اختار.", "Non : les deux codent Asp. Réessaie."),
              "2": rep("الجواب: la protéine ما تبدلاتش، mutation silencieuse.", "Réponse : la protéine ne change pas : mutation silencieuse.")},
        "2": {"1": rep("لا، G A U ماشي codon stop. عاود اختار.", "Non, GAU n'est pas un codon stop. Réessaie."),
              "2": rep("الجواب: mutation silencieuse، حيت الجوج كيعطيو نفس l'acide aminé.", "Réponse : mutation silencieuse, les deux codons donnent le même acide aminé.")}},
      "G A C ولا G A U: شنو كيوقع ل la protéine؟"),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch4_code_genetique_1_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("Une souche de bactéries (Lac+) se multiplie sur un milieu où le lactose est le seul sucre ; une souche mutante (Lac−) n'y forme aucune colonie. "
                "Le lactose est coupé en glucose et galactose par une enzyme L. Le document 1 compare les deux souches ; le document 2 présente un fragment du brin non transcrit "
                "des deux allèles du gène de l'enzyme L ; le document 3 donne un extrait du tableau du code génétique."),
      "intro_dit": "نفس التمرين، ب des bactéries و le lactose. le document un كيقارن les deux souches، le document deux فيه les fragments، و le document trois فيه جزء من le code génétique.",
      "figures": [doc1("B"), doc2(B, "l'enzyme L"), fig_code("Document 3 : extrait du tableau du code génétique", EXT_B)],
      "donnees": donnees(B, EXT_B, "enzyme L"),
      "questions": [
        QS("1", 0.5, T1(PROT_B), phrase(R1(B, PROT_B, CAR_N_B, CAR_M_B, SUB_B, "souche")), CLAV1B,
           C1(PROT_B, SUB_B, PHEN_B, "souche")),
        QS("2", 1, T2(), phrase(R2(B)), CLAV2, C2(B)),
        QS("3", 0.75, T3(), phrase(R3(B)), CLAV3, C3(B)),
        QS("4", 1, T4("de l'incapacité de la souche Lac− à utiliser le lactose"),
           phrase(R4(B, PROT_B, "aucune colonie (Lac−)", "le lactose n'est pas coupé en glucose et galactose")), CLAV4,
           C4(B, "le lactose ما كيتقطعش", "ما كاين حتى colonie")),
        QS("5", 0.75, T5(B, "une troisième souche"), phrase(R5(B, "colonies nombreuses")), CLAV5, C5(B, "les colonies كيبقاو")),
      ]}}
}
ecrire(EX)
