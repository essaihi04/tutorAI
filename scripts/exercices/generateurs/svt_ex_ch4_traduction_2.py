# Exercice SVT ch. 4 (relation gène – protéine) — niveau moyen, « comme le bac ».
# Compétence visée : svt_ch4_relation_gene_proteine/C6 (étapes de la traduction, schéma de la synthèse des protéines), avec C5.
# Ce qu'il entraîne : lire un polysome (longueur des chaînes → sens de déplacement des ribosomes, 5′ → 3′) ; exploiter un
# histogramme d'expériences in vitro (comparer chaque tube au tube complet, avec les valeurs, puis déduire les conditions
# de la traduction : ARNt, deux sous-unités, énergie, codon d'initiation) ; décrire initiation, élongation, terminaison ;
# compter acides aminés et liaisons peptidiques d'un ARNm (départ à AUG, arrêt au codon stop : pièges) ; comparer les
# quantités de petites et de grandes sous-unités et expliquer une faible synthèse protéique (ribosome = 2 sous-unités).
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C6 : attendus 2022 N (comparer petites / grandes sous-unités chez le sain puis chez le malade,
#     avec les valeurs en UA ; manque d'une sous-unité → peu de ribosomes fonctionnels → peu de traduction → peu de
#     protéine) ; pièges 2022 N (comparer à l'intérieur de chaque individu) et 2018 R (ne pas confondre transcription et
#     traduction : chercher le ribosome) ;
#   - national 2022 N exercice 1, question 1 (histogramme des sous-unités) et 2018 R restitution (étapes de la
#     traduction) : modèles de forme ; ici une autre situation (cellule mutante privée de GRANDES sous-unités ; similaire :
#     de petites sous-unités, autres valeurs), plus un polysome et une expérience in vitro à cinq tubes ;
#   - banque : svt_ex_ch4_traduction_1 (facile : tableau du code, anticodon, rôle des ribosomes) et _marquage_1 (lieu de la
#     synthèse) : ici les étapes et leurs conditions, à partir de documents.
# Valeurs construites à l'envers : protéines de la cellule mutante = ribosomes complets possibles / normaux.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/relation_gene_proteine-tableau/"
POLY = SIM + "traduction.html?vue=polysome"
TRAD = SIM + "traduction.html?vue=traduction"

# ── données ──
def polysome(cinq_a_gauche, longueurs):
    """Polysome dessiné : ARNm horizontal, 4 ribosomes R1..R4 de gauche à droite, une chaîne d'acides aminés (trait vert épais) sur chacun."""
    L, H = 12.0, 4.6
    g, d = ("5′", "3′") if cinq_a_gauche else ("3′", "5′")
    el = [{"f": "ligne", "pts": [[0.7, 1.0], [11.3, 1.0]], "couleur": "orange"},
          {"f": "texte", "at": [0.35, 1.0], "t": g, "couleur": "vert"}, {"f": "texte", "at": [11.65, 1.0], "t": d, "couleur": "vert"},
          {"f": "texte", "at": [6.0, 0.45], "t": "ARNm", "couleur": "orange", "taille": "petit"}]
    for k, (x, lg) in enumerate(zip([2.4, 4.8, 7.2, 9.6], longueurs)):
        el += [{"f": "ellipse", "c": [x, 1.15], "rx": 0.75, "ry": 0.32, "couleur": "cyan", "remplir": "cyan"},
               {"f": "ellipse", "c": [x, 1.75], "rx": 0.6, "ry": 0.32, "couleur": "bleu", "remplir": "bleu"},
               {"f": "texte", "at": [x + 0.95, 1.4], "t": f"R{k + 1}", "couleur": "blanc", "taille": "petit"}]
        n = int(round(lg / 0.25)); pts = [[round(x + (0.18 if j % 2 else -0.18), 2), round(2.1 + 0.25 * j, 2)] for j in range(n + 1)]
        el.append({"f": "ligne", "pts": pts, "couleur": "vert", "epais": True})
    el.append({"f": "texte", "at": [6.0, H - 0.25], "t": "chaînes d'acides aminés en cours de synthèse", "couleur": "vert", "taille": "petit"})
    return {"type": "schema", "titre": "Document 1 : une structure observée au microscope électronique dans le cytoplasme",
            "legende": "Un ARNm et quatre ribosomes (R1 à R4), chacun portant une chaîne d'acides aminés en cours de synthèse.",
            "cadre": {"l": L, "h": H}, "elements": el}


A = {"cinq_g": True, "long": [0.5, 1.0, 1.5, 2.0],
     "tubes": ["complet", "sans ARNt", "sans petites sous-unités", "sans ATP", "ARNm sans codon AUG"], "rad": [92, 3, 2, 4, 5],
     "arn": "GCU AUG GGA UUC AAA CCC UGG CAU UGA GCA",
     "sous": {"normale": (40, 40), "mutante": (40, 12)}, "manque": "grandes", "prot": (100, 30)}
B = {"cinq_g": False, "long": [2.0, 1.5, 1.0, 0.5],
     "tubes": ["complet", "sans ARNt", "sans grandes sous-unités", "sans ATP", "ARNm sans codon AUG"], "rad": [88, 4, 3, 2, 6],
     "arn": "CCA AUG UCU GAA CGC AAU GGU UUG ACA CAU UAG CCU",
     "sous": {"normale": (36, 36), "mutante": (9, 36)}, "manque": "petites", "prot": (100, 25)}


COND = {"sans ARNt": "des ARNt", "sans petites sous-unités": "des petites sous-unités du ribosome",
        "sans grandes sous-unités": "des grandes sous-unités du ribosome", "sans ATP": "de l'énergie (ATP)",
        "ARNm sans codon AUG": "un codon d'initiation AUG sur l'ARNm"}


def rdit(r):
    return "R " + mots(int(r[1:]))


def calc(D):
    cods = D["arn"].split(); i = cods.index("AUG")
    aa, st = traduire(" ".join(cods[i:]))
    assert st is not None
    D["n_aa"], D["liaisons"], D["stop"], D["aa"] = len(aa), len(aa) - 1, st, aa
    D["avant_aug"] = cods[:i]
    # chaînes : la plus longue près de 3′
    pos3 = 3 if D["cinq_g"] else 0
    assert max(range(4), key=lambda k: D["long"][k]) == pos3
    D["r_long"], D["r_court"] = f"R{pos3 + 1}", f"R{4 - pos3}"
    # sous-unités : protéines = ribosomes complets possibles (le minimum des deux) / normale
    pn, gn = D["sous"]["normale"]; pm, gm = D["sous"]["mutante"]
    assert pn == gn and D["prot"][1] == round(100 * min(pm, gm) / pn)
    assert (gm < pm) == (D["manque"] == "grandes")
    D["ribo_m"] = min(pm, gm)
    # tubes : seul le complet incorpore vraiment
    assert all(v < 0.1 * D["rad"][0] for v in D["rad"][1:])
    return D


calc(A); calc(B)
assert A["n_aa"] == 7 and A["liaisons"] == 6 and B["n_aa"] == 9 and B["liaisons"] == 8


def doc2(D):
    return histogramme("Document 2 : synthèse de protéines dans cinq tubes", "Radioactivité incorporée dans les protéines après 30 min, à 37 °C (UA).",
                       ["tubes"], [(f"T{k + 1}", c, [v]) for k, (c, v) in enumerate(zip(["vert", "cyan", "orange", "rose", "violet"], D["rad"]))],
                       "radioactivité incorporée", "UA", 110, [0, 20, 40, 60, 80, 100])


def doc3(D):
    n, m = D["sous"]["normale"], D["sous"]["mutante"]
    return histogramme("Document 3 : sous-unités des ribosomes dans deux cellules", "Quantités de petites et de grandes sous-unités dans le cytoplasme (UA).",
                       ["cellule normale", "cellule mutante"], [("petites sous-unités", "cyan", [n[0], m[0]]), ("grandes sous-unités", "orange", [n[1], m[1]])],
                       "quantité", "UA", 50, [0, 10, 20, 30, 40, 50])


def donnees(D):
    n, m = D["sous"]["normale"], D["sous"]["mutante"]
    return (["Document 1 : longueur des chaînes portées par R1, R2, R3, R4 (de gauche à droite), en unités arbitraires : " + " ; ".join(fr(x) for x in D["long"]) + " ; extrémité "
             + ("5′ à gauche, 3′ à droite" if D["cinq_g"] else "3′ à gauche, 5′ à droite"),
             "Tubes (ARNm, ribosomes, ARNt, acides aminés radioactifs, ATP, sauf ce qui est indiqué) : "
             + " ; ".join(f"T{k + 1} {t} : {v} UA" for k, (t, v) in enumerate(zip(D["tubes"], D["rad"]))),
             f"Fragment d'ARNm : 5′ {D['arn']} 3′",
             "Codon d'initiation : AUG ; codons stop : UAA, UAG, UGA",
             f"Cellule normale : petites sous-unités {n[0]} UA, grandes sous-unités {n[1]} UA, protéines synthétisées {D['prot'][0]} %",
             f"Cellule mutante : petites sous-unités {m[0]} UA, grandes sous-unités {m[1]} UA, protéines synthétisées {D['prot'][1]} %"])


# ───────────── textes ─────────────
T1 = "Nommer la structure représentée par le document 1, puis déterminer le sens de déplacement des ribosomes sur l'ARNm. Justifier."
T2 = "Comparer la radioactivité incorporée dans les tubes T2 à T5 à celle du tube T1 (document 2), puis déduire les conditions nécessaires à la traduction."
T3 = "Décrire les trois étapes de la traduction."
def T4(D): return (f"Le fragment d'ARNm 5′ {D['arn']} 3′ est traduit à partir de son codon d'initiation. Calculer le nombre de liaisons peptidiques du peptide obtenu.")
T5 = ("Comparer les quantités de petites et de grandes sous-unités dans chaque cellule (document 3), puis expliquer la faible quantité de protéines "
      "synthétisées par la cellule mutante.")


def R1(D):
    return (f"C'est un polysome : plusieurs ribosomes traduisent en même temps le même ARNm. Les chaînes d'acides aminés sont de plus en plus longues "
            f"en allant vers l'extrémité 3′ : {D['r_long']}, le plus proche de 3′, porte la chaîne la plus longue et {D['r_court']}, près de 5′, la plus courte. "
            "Les ribosomes proches de 3′ ont commencé la traduction les premiers et ont lu plus de codons : les ribosomes se déplacent de 5′ vers 3′.")


def R2(D):
    t = D["tubes"]; v = D["rad"]
    return (f"T1 (complet) : {v[0]} UA. La radioactivité est presque nulle dans T2 ({v[1]} UA, {t[1]}), T3 ({v[2]} UA, {t[2]}), "
            f"T4 ({v[3]} UA, {t[3]}) et T5 ({v[4]} UA, {t[4]}) : pas de synthèse de protéines. "
            f"La traduction nécessite donc {', '.join(COND[x] for x in t[1:-1])} et {COND[t[-1]]}.")


R3 = ("Initiation : la petite sous-unité du ribosome se fixe sur l'ARNm et se place au codon AUG ; l'ARNt portant la méthionine s'y fixe par son anticodon, "
      "puis la grande sous-unité s'associe : le ribosome est complet. "
      "Élongation : un ARNt apporte l'acide aminé correspondant au codon suivant ; une liaison peptidique se forme entre les deux acides aminés ; "
      "le ribosome avance d'un codon vers 3′ et l'ARNt libéré quitte le ribosome ; la chaîne s'allonge codon par codon. "
      "Terminaison : le ribosome arrive à un codon stop, qui ne correspond à aucun ARNt ; la chaîne d'acides aminés est libérée et les deux sous-unités se séparent.")


def R4(D):
    return (f"La traduction commence au codon AUG et s'arrête au codon stop {D['stop']} : {D['n_aa']} codons sont traduits, donc {D['n_aa']} acides aminés "
            f"({chaine(D['aa'])}). Nombre de liaisons peptidiques = {D['n_aa']} − 1 = {D['liaisons']}")


def R5(D):
    n, m = D["sous"]["normale"], D["sous"]["mutante"]
    man = "grandes" if D["manque"] == "grandes" else "petites"
    autre = "petites" if man == "grandes" else "grandes"
    return (f"Cellule normale : autant de petites ({n[0]} UA) que de grandes sous-unités ({n[1]} UA). "
            f"Cellule mutante : les {man} sous-unités ({min(m)} UA) sont bien moins nombreuses que les {autre} ({max(m)} UA), soit {min(m)}/{max(m)} = {D['prot'][1]} %. "
            f"Un ribosome fonctionnel est formé d'une petite et d'une grande sous-unité : le manque de {man} sous-unités limite le nombre de ribosomes complets "
            f"→ peu d'ARNm traduits → faible synthèse de protéines ({D['prot'][1]} % de la normale).")


def C1(D):
    return correction([
        ("1 : polysome : plusieurs ribosomes sur un même ARNm", "polysome"),
        (f"chaîne la plus longue sur {D['r_long']} (près de 3′), la plus courte sur {D['r_court']} (près de 5′)", "الأطول"),
        ("les ribosomes se déplacent de 5′ vers 3′", "de cinq prime vers trois prime")],
        f"question un. هادا polysome: بزاف ديال les ribosomes على نفس l'A R N messager. la chaîne الأطول عند {rdit(D['r_long'])}، قريب من trois prime، "
        f"و الأقصر عند {rdit(D['r_court'])}، قريب من cinq prime. اللي قريب من trois prime بدا اللول، و قرا كثر ديال les codons: "
        "إذن les ribosomes كيتحركو de cinq prime vers trois prime.")


def C2(D):
    v = D["rad"]
    return correction([
        (f"2 : T1 : {v[0]} UA ; T2 à T5 : {min(v[1:])} à {max(v[1:])} UA, presque nulle", "presque zéro"),
        (f"pas de traduction : {', '.join(D['tubes'][1:])}", "بلا"),
        (f"conditions : {', '.join(COND[x] for x in D['tubes'][1:])}", "les conditions")],
        f"question deux. ف le tube un، la radioactivité {dit(v[0])} U A. ف les tubes من deux ل cinq، presque zéro، بين {dit(min(v[1:]))} و {dit(max(v[1:]))} U A: ما كاينش traduction. "
        f"بلا A R N de transfert، بلا les {D['tubes'][2].split()[1]} sous-unités، بلا A T P، و بلا codon A U G، ما كتوقعش la traduction. "
        f"إذن les conditions: les A R N de transfert، les {D['tubes'][2].split()[1]} sous-unités، l'énergie، و le codon d'initiation.")


C3 = correction([
    ("3 : initiation : petite sous-unité sur l'ARNm au codon AUG, ARNt-méthionine, puis grande sous-unité", "l'initiation"),
    ("élongation : ARNt suivant, liaison peptidique, le ribosome avance d'un codon vers 3′", "l'élongation"),
    ("terminaison : codon stop, chaîne libérée, sous-unités séparées", "la terminaison")],
    "question trois. l'initiation: la petite sous-unité كتشد ف l'A R N messager، ف le codon A U G، كيجي l'A R N de transfert ديال la méthionine، ومن بعد la grande sous-unité. "
    "l'élongation: كيجي l'A R N de transfert اللي من بعد، كتكون une liaison peptidique، و le ribosome كيتقدم ب codon. "
    "la terminaison: ملي كيوصل ل un codon stop، la chaîne كتخرج، و les deux sous-unités كيتفرقو.")


def C4(D):
    return correction([
        (f"4 : de AUG jusqu'au codon stop {D['stop']} : {D['n_aa']} acides aminés", "acides aminés"),
        (f"liaisons peptidiques = {D['n_aa']} − 1 = {D['liaisons']}", "liaisons peptidiques")],
        f"question quatre. la traduction كتبدا ف A U G، ماشي ف le premier codon، و كتحبس ف {epele(D['stop'])}. كنحسبو {dit(D['n_aa'])} acides aminés. "
        f"بين كل جوج acides aminés كاينة liaison، إذن {dit(D['n_aa'])} moins un، égale {dit(D['liaisons'])} liaisons peptidiques.")


def C5(D):
    m = D["sous"]["mutante"]; man = D["manque"]
    return correction([
        (f"5 : cellule normale : petites = grandes ({D['sous']['normale'][0]} UA)", "la cellule normale"),
        (f"cellule mutante : {man} sous-unités {min(m)} UA, au lieu de {max(m)} UA", "la cellule mutante"),
        ("ribosome fonctionnel = petite + grande sous-unité → peu de ribosomes complets", "ribosome fonctionnel"),
        (f"→ peu de traduction → protéines {D['prot'][1]} %", "قليلة")],
        f"question cinq. ف la cellule normale، les petites و les grandes sous-unités بحال بحال، {dit(D['sous']['normale'][0])} U A. "
        f"ف la cellule mutante، les {man} sous-unités غير {dit(min(m))} U A، بلاصة {dit(max(m))}. "
        f"و le ribosome fonctionnel خاصو petite و grande sous-unité. إذن les ribosomes complets قلال، la traduction قليلة، و les protéines غير {dit(D['prot'][1])} pour cent.")


CLAV1 = clavier(["polysome", "ribosomes", "même ARNm", "chaîne la plus longue", "près de 3′", "près de 5′", "de 5′ vers 3′", "car"],
                ["de 3′ vers 5′", "transcription", "ARN polymérase"])
CLAV2 = clavier(["T1", "UA", "presque nulle", "ARNt", "petite sous-unité", "grande sous-unité", "énergie (ATP)", "codon d'initiation AUG", "donc"],
                ["ADN", "ARN polymérase", "noyau"])
CLAV3 = clavier(["initiation", "élongation", "terminaison", "petite sous-unité", "grande sous-unité", "codon AUG", "ARNt",
                 "liaison peptidique", "avance d'un codon", "codon stop", "chaîne libérée"], ["ARN polymérase", "brin transcrit"])
CLAV4 = clavier(["codon d'initiation AUG", "codon stop", "acides aminés", "liaisons peptidiques", "− 1", "=", "codons traduits", "à partir de AUG"],
                ["tous les codons", "nombre de codons + 1", "le codon stop compte"])
CLAV5 = clavier(["petites sous-unités", "grandes sous-unités", "UA", "autant que", "moins nombreuses", "ribosome fonctionnel",
                 "petite + grande", "→", "faible synthèse"], ["comparer seulement les deux cellules", "ADN muté directement"])

sans_chiffre(C1(A)["parole"], C2(A)["parole"], C3["parole"], C4(A)["parole"], C5(A)["parole"])

EX = {
  "id": "svt_ex_ch4_traduction_2", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "relation_gene_proteine", "cours": "svt_ch4_relation_gene_proteine",
  "titre": "Polysome, tubes et sous-unités : les étapes et les conditions de la traduction", "niveau": "moyen", "duree_min": 30,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Lire un polysome : sens de déplacement des ribosomes", "Déduire d'expériences les conditions de la traduction",
                  "Décrire initiation, élongation et terminaison", "Compter acides aminés et liaisons peptidiques",
                  "Relier les sous-unités du ribosome à la synthèse des protéines"],
  "enonce": {
    "intro": ("Pour étudier la traduction, on réalise trois observations. Le document 1 représente une structure observée au microscope électronique "
              "dans le cytoplasme d'une cellule. Le document 2 présente la radioactivité incorporée dans les protéines de cinq tubes contenant un extrait "
              "acellulaire (ARNm, ribosomes, ARNt, acides aminés radioactifs et ATP), auquel on a retiré à chaque fois un élément. "
              "Le document 3 compare les quantités de petites et de grandes sous-unités des ribosomes chez une cellule normale et une cellule mutante, "
              "qui ne synthétise que 30 % des protéines de la cellule normale."),
    "intro_dit": ("نقراو l'énoncé. le document un فيه structure شفناها ب le microscope électronique ف le cytoplasme. "
                  "le document deux فيه la radioactivité ف les protéines ديال cinq tubes: ف كل tube، حيدنا حاجة وحدة. "
                  "و le document trois كيقارن les petites و les grandes sous-unités ديال les ribosomes، بين cellule normale و cellule mutante، "
                  "اللي كتصاوب غير trente pour cent ديال les protéines."),
    "figures": [polysome(A["cinq_g"], A["long"]), doc2(A), doc3(A)],
    "donnees": donnees(A),
    "questions": [
      Q("1", 0.75, T1,
        "question un: سمي la structure ديال le document un، ومن بعد حدد الاتجاه اللي كيتحركو فيه les ribosomes على l'A R N messager، و برر.",
        phrase(R1(A)), CLAV1,
        [aide("Combien de ribosomes vois-tu sur un seul ARNm ? Comment appelle-t-on cet ensemble ?",
              "شحال من ribosome كتشوف على نفس l'A R N messager؟ شنو كنسميو هاد المجموعة؟"),
         aide("Compare la longueur des chaînes de R1 à R4 : un ribosome qui a lu plus de codons a une chaîne plus longue. De quel côté se trouvent les chaînes longues, 5′ ou 3′ ?",
              "قارن الطول ديال les chaînes من R un ل R quatre: le ribosome اللي قرا كثر ديال les codons، la chaîne ديالو أطول. فين كاينين les chaînes الطوال، جيهة cinq prime ولا trois prime؟")],
        C1(A), "ex_s1", "fa_s1"),
      Q("2", 1, T2,
        "question deux: قارن la radioactivité ديال les tubes من T deux ل T cinq مع T un، ومن بعد استنتج les conditions اللي خاصها la traduction.",
        phrase(R2(A)), CLAV2,
        [aide("T1 contient tout : c'est le témoin. Lis la hauteur de chaque barre et compare-la à celle de T1.",
              "T un فيه كلشي: هو le témoin. قرا الطول ديال كل barre، و قارنو مع T un."),
         aide("Quand un tube ne synthétise presque rien, l'élément qui lui manque est indispensable. Fais la liste de ces éléments.",
              "ملي tube ما كيصاوب تقريبا والو، الحاجة اللي ناقصاه ضرورية. دير la liste ديال هاد الحوايج.")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 1, T3,
        "question trois: وصف les trois étapes ديال la traduction.",
        phrase(R3), CLAV3,
        [aide("Nomme d'abord les trois étapes : comment le ribosome se met-il en place, comment la chaîne s'allonge-t-elle, comment tout s'arrête-t-il ?",
              "سمي اللول les trois étapes: كيفاش كيتركب le ribosome، كيفاش la chaîne كتطول، و كيفاش la traduction كتحبس؟"),
         aide("Pour chaque étape, dis le rôle de la petite et de la grande sous-unité, des ARNt, du codon AUG et du codon stop.",
              "ف كل étape، قول الدور ديال la petite و la grande sous-unité، ديال les A R N de transfert، ديال le codon A U G، و ديال le codon stop.")],
        C3, "ex_s3", "fa_s3"),
      Q("4", 0.5, T4(A),
        "question quatre: la traduction ديال هاد le fragment ديال l'A R N messager كتبدا من le codon d'initiation ديالو. حسب le nombre ديال les liaisons peptidiques ف le peptide.",
        valeur("liaisons peptidiques", A["liaisons"], "liaisons", R4(A), tolerance=0.001), CLAV4,
        [aide("La traduction ne commence pas forcément au premier codon écrit : cherche AUG, puis le premier codon stop après lui.",
              "la traduction ماشي ضروري تبدا ف le premier codon: قلب على A U G، ومن بعد على اللول codon stop من بعدو."),
         aide("Compte les codons de AUG jusqu'avant le stop : ce sont les acides aminés. Une liaison peptidique relie deux acides aminés voisins.",
              "حسب les codons من A U G حتى قبل le stop: هادو هوما les acides aminés. و une liaison peptidique كتربط جوج acides aminés جيران.")],
        C4(A), "ex_s4", "fa_s4"),
      Q("5", 1, T5,
        "question cinq: قارن la quantité ديال les petites و les grandes sous-unités ف كل cellule، ومن بعد فسر علاش la cellule mutante كتصاوب protéines قليلة.",
        phrase(R5(A)), CLAV5,
        [aide("Compare d'abord à l'intérieur de chaque cellule : petites et grandes sous-unités sont-elles en même quantité ? Donne les valeurs.",
              "قارن اللول داخل كل cellule: واش les petites و les grandes sous-unités بحال بحال؟ عطي les valeurs."),
         aide("Un ribosome qui traduit est formé de quelles sous-unités ? Combien de ribosomes complets la cellule mutante peut-elle former au plus ?",
              "le ribosome اللي كيدير la traduction فيه شمن sous-unités؟ شحال من ribosome كامل تقدر la cellule mutante تكون، على الأكثر؟")],
        C5(A), "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : le polysome", "Chaînes longues près de 3′ : les ribosomes avancent de 5′ vers 3′.",
      POLY, "Plusieurs ribosomes sur un même ARNm",
      "شوف: un premier ribosome كيشد ف l'A R N messager جيهة cinq prime، و كيتقدم. من بعد كيجي ribosome آخر، و آخر. "
      "هادا هو le polysome: بزاف ديال les ribosomes على نفس l'A R N messager. اللي قريب من trois prime بدا اللول، إذن la chaîne ديالو هي الأطول. "
      f"ف التمرين، la chaîne الأطول عند {rdit(A['r_long'])}، قريب من trois prime: les ribosomes كيتحركو de cinq prime vers trois prime.",
      [("polysome : plusieurs ribosomes, un même ARNm", "هادا هو le polysome"), ("chaîne la plus longue près de 3′", "هي الأطول"),
       ("déplacement de 5′ vers 3′", "de cinq prime vers trois prime")],
      [{"mot": "un premier ribosome", "commande": "play_until", "parametres": {"moment": "premier_ribosome"}},
       {"mot": "هادا هو le polysome", "commande": "play_until", "parametres": {"moment": "polysome"}},
       {"mot": "هادا هو le polysome", "repere": "polysome"},
       {"mot": "هادا هو le polysome", "cible": "centre:0"},
       {"mot": "هي الأطول", "cible": "centre:1"},
       {"mot": "de cinq prime vers trois prime", "cible": "centre:2"}]),
    diapo_sim("ex_s2", "Question 2 : ce qu'il faut pour traduire", "ARNt, petite et grande sous-unités, énergie, codon AUG.",
      TRAD, "Les acteurs de la traduction",
      "شوف les acteurs: l'A R N messager، le ribosome، les A R N de transfert، و les acides aminés. "
      "la petite sous-unité كتشد ف l'A R N messager، ف le codon A U G. كيجي l'A R N de transfert ديال la méthionine، ومن بعد la grande sous-unité. "
      f"إلا خصات وحدة من هاد الحوايج، ما كاين حتى protéine: ف التمرين، les tubes من deux ل cinq فيهم presque zéro، و T un فيه {dit(A['rad'][0])} U A.",
      [("ARNm + petite et grande sous-unités + ARNt", "les acteurs"), ("départ au codon AUG", "ف le codon A U G"),
       ("un élément manque → pas de protéine", "ما كاين حتى protéine")],
      [{"mot": "شوف les acteurs", "commande": "play_until", "parametres": {"moment": "acteurs"}},
       {"mot": "les acteurs", "cible": "centre:0"},
       {"mot": "la petite sous-unité كتشد", "commande": "play_until", "parametres": {"moment": "petite_sous_unite"}},
       {"mot": "ف le codon A U G", "cible": "centre:1"},
       {"mot": "ديال la méthionine", "commande": "play_until", "parametres": {"moment": "arnt_met"}},
       {"mot": "la grande sous-unité", "commande": "play_until", "parametres": {"moment": "grande_sous_unite"}},
       {"mot": "ما كاين حتى protéine", "cible": "centre:2"}]),
    diapo_sim("ex_s3", "Question 3 : initiation, élongation, terminaison", "Trois étapes, dans le cytoplasme, sur le ribosome.",
      TRAD, "Initiation, élongation, terminaison",
      "l'initiation: la petite sous-unité كتشد ف l'A R N messager، ف A U G، كيجي l'A R N de transfert ديال la méthionine، و la grande sous-unité. "
      "l'élongation: كيجي l'A R N de transfert الثاني، و كتكون la liaison peptidique. le ribosome كيتقدم، codon par codon، vers trois prime. "
      "la terminaison: ملي كيوصل ل un codon stop، la chaîne كتخرج، و les deux sous-unités كيتفرقو.",
      [("initiation : AUG, ARNt-Met, ribosome complet", "l'initiation"), ("élongation : liaison peptidique, avance d'un codon", "l'élongation"),
       ("terminaison : codon stop, chaîne libérée", "la terminaison")],
      [{"mot": "l'initiation", "commande": "play_until", "parametres": {"moment": "petite_sous_unite"}},
       {"mot": "l'initiation", "cible": "centre:0"},
       {"mot": "و la grande sous-unité", "commande": "play_until", "parametres": {"moment": "grande_sous_unite"}},
       {"mot": "l'élongation", "commande": "play_until", "parametres": {"moment": "arnt_2_arrive"}},
       {"mot": "l'élongation", "cible": "centre:1"},
       {"mot": "و كتكون la liaison peptidique", "commande": "play_until", "parametres": {"moment": "liaison_peptidique"}},
       {"mot": "le ribosome كيتقدم", "commande": "play_until", "parametres": {"moment": "avance_codon"}},
       {"mot": "la terminaison", "commande": "play_until", "parametres": {"moment": "codon_stop"}},
       {"mot": "la terminaison", "cible": "centre:2"},
       {"mot": "la chaîne كتخرج", "commande": "play_until", "parametres": {"moment": "chaine_liberee"}},
       {"mot": "كيتفرقو", "commande": "play_until", "parametres": {"moment": "dissociation"}}]),
    diapo_sim("ex_s4", "Question 4 : une liaison entre deux acides aminés", f"{A['n_aa']} acides aminés → {A['liaisons']} liaisons peptidiques.",
      TRAD, "La liaison peptidique, puis le codon stop",
      "شوف: جوج acides aminés، و بيناتهم liaison peptidique وحدة. le ribosome كيتقدم ب codon، و كتزاد liaison أخرى. "
      f"ملي كيوصل ل le codon stop، ما كيتزاد والو. ف التمرين: كنبداو ف A U G، و كنحبسو ف {epele(A['stop'])}: "
      f"{dit(A['n_aa'])} acides aminés، إذن {dit(A['liaisons'])} liaisons peptidiques.",
      [("2 acides aminés : 1 liaison peptidique", "liaison peptidique وحدة"), (f"{A['n_aa']} acides aminés → {A['liaisons']} liaisons", "إذن")],
      [{"mot": "شوف: جوج acides aminés", "commande": "set_time", "parametres": {"time_s": 14.0}},
       {"mot": "liaison peptidique وحدة", "commande": "play_until", "parametres": {"moment": "liaison_peptidique"}},
       {"mot": "liaison peptidique وحدة", "cible": "centre:0"},
       {"mot": "le ribosome كيتقدم ب codon", "commande": "play_until", "parametres": {"moment": "avance_codon"}},
       {"mot": "ملي كيوصل ل le codon stop", "commande": "play_until", "parametres": {"moment": "codon_stop"}},
       {"mot": "إذن", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : un ribosome, deux sous-unités", f"Cellule mutante : {A['ribo_m']} UA de grandes sous-unités → {A['prot'][1]} %.",
      TRAD, "La petite puis la grande sous-unité forment le ribosome",
      "شوف: la petite sous-unité كتشد ف l'A R N messager، و من بعد كتجي la grande sous-unité: جوج بجوج كيكونو le ribosome اللي كيترجم. "
      f"ف la cellule mutante، les grandes sous-unités غير {dit(A['ribo_m'])} U A بلاصة {dit(A['sous']['normale'][1])}: "
      f"إذن les ribosomes complets قلال، و les protéines غير {dit(A['prot'][1])} pour cent.",
      [("ribosome = petite + grande sous-unité", "جوج بجوج"), ("peu de grandes sous-unités → peu de ribosomes → peu de protéines", "قلال")],
      [{"mot": "شوف: la petite sous-unité", "commande": "set_time", "parametres": {"time_s": 5.2}},
       {"mot": "شوف: la petite sous-unité", "commande": "play_until", "parametres": {"moment": "petite_sous_unite"}},
       {"mot": "كتجي la grande sous-unité", "commande": "play_until", "parametres": {"moment": "grande_sous_unite"}},
       {"mot": "جوج بجوج", "cible": "centre:0"},
       {"mot": "قلال", "cible": "centre:1"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : le sens des ribosomes", "سؤال ساهل على le polysome.",
      "Sur un polysome, le ribosome qui porte la chaîne la plus longue est…", ["le plus proche de l'extrémité 3′", "le plus proche de l'extrémité 5′", "au milieu de l'ARNm"], 0, {
        "0": {"juste": rep("برافو! بدا اللول، و قرا كثر ديال les codons: قريب من trois prime.", "Juste : il a commencé le premier et a lu le plus de codons : il est près de 3′.")},
        "1": {"1": rep("لا، جيهة cinq prime كيبداو les ribosomes الجداد. عاود اختار.", "Non : près de 5′ se trouvent les ribosomes qui viennent de commencer. Réessaie."),
              "2": rep("الجواب: قريب من trois prime، حيت les ribosomes كيمشيو de cinq prime vers trois prime.", "Réponse : près de 3′, car les ribosomes vont de 5′ vers 3′.")},
        "2": {"1": rep("لا، la chaîne كتطول كل ما le ribosome كيتقدم. عاود اختار.", "Non : la chaîne s'allonge à mesure que le ribosome avance. Réessaie."),
              "2": rep("الجواب: قريب من trois prime.", "Réponse : le plus proche de 3′.")}},
      "فين كاين le ribosome اللي عندو la chaîne الأطول؟"),
    vf_facile("fa_s2", "Plus facile : les conditions de la traduction", "سؤال ساهل: صحيح ولا خطأ.",
      "Que faut-il pour traduire un ARNm ?", [
        ("Sans ARNt, les acides aminés ne sont pas apportés au ribosome.", True, "Vrai : chaque ARNt apporte un acide aminé."),
        ("La petite sous-unité suffit pour traduire.", False, "Faux : il faut les deux sous-unités, petite et grande."),
        ("La traduction consomme de l'énergie.", True, "Vrai : sans ATP, presque rien n'est synthétisé."),
        ("La traduction commence à n'importe quel codon.", False, "Faux : elle commence au codon d'initiation AUG.")]),
    assoc_facile("fa_s3", "Plus facile : chaque étape et ce qui s'y passe", "نربطو كل étape مع اللي كيوقع فيها.",
      "Relie chaque étape à ce qui s'y passe.", "Relie chaque étape à son événement.",
      [("1", "Initiation"), ("2", "Élongation"), ("3", "Terminaison")],
      [("a", "petite sous-unité au codon AUG, puis grande sous-unité"), ("b", "liaisons peptidiques, le ribosome avance"),
       ("c", "codon stop, chaîne libérée"), ("d", "l'ARN polymérase copie le gène")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : le ribosome se monte au codon AUG.", "برافو: le ribosome كيتركب ف A U G."),
       "1-b": (False, "Ça, c'est l'élongation.", "لا، هادي l'élongation."),
       "1-c": (False, "Ça, c'est la terminaison.", "لا، هادي la terminaison."),
       "1-d": (False, "Ça, c'est la transcription, dans le noyau.", "لا، هادي la transcription."),
       "2-a": (False, "Ça, c'est l'initiation.", "لا، هادي l'initiation."),
       "2-b": (True, "Oui : la chaîne s'allonge codon par codon.", "برافو: la chaîne كتطول codon par codon."),
       "2-c": (False, "Ça, c'est la terminaison.", "لا، هادي la terminaison."),
       "2-d": (False, "Ça, c'est la transcription.", "لا، هادي la transcription."),
       "3-a": (False, "Ça, c'est l'initiation.", "لا، هادي l'initiation."),
       "3-b": (False, "Ça, c'est l'élongation.", "لا، هادي l'élongation."),
       "3-c": (True, "Oui : au codon stop, la chaîne est libérée.", "برافو: ف le codon stop، la chaîne كتخرج."),
       "3-d": (False, "Ça, c'est la transcription.", "لا، هادي la transcription.")},
      ("(1 ; a) (2 ; b) (3 ; c).", "l'initiation، l'élongation، و la terminaison.")),
    qcm_facile("fa_s4", "Plus facile : compter les liaisons", "سؤال ساهل على les liaisons peptidiques.",
      "Un peptide de 5 acides aminés contient…", ["5 liaisons peptidiques", "4 liaisons peptidiques", "6 liaisons peptidiques"], 1, {
        "1": {"juste": rep("برافو! cinq acides aminés، quatre liaisons بيناتهم.", "Juste : 5 acides aminés, 4 liaisons entre eux.")},
        "0": {"1": rep("لا، la liaison كتكون بين جوج. حسب الفراغات بيناتهم. عاود اختار.", "Non : une liaison relie deux acides aminés ; compte les intervalles. Réessaie."),
              "2": rep("الجواب: quatre، cinq moins un.", "Réponse : 4 = 5 − 1.")},
        "2": {"1": rep("لا، كثر من اللازم. عاود اختار.", "Non, c'est trop. Réessaie."),
              "2": rep("الجواب: quatre، cinq moins un.", "Réponse : 4 = 5 − 1.")}},
      "cinq acides aminés: شحال من liaison peptidique؟"),
    qcm_facile("fa_s5", "Plus facile : le ribosome", "سؤال ساهل على le ribosome.",
      "Une cellule a 40 petites sous-unités et 10 grandes sous-unités. Elle peut former au plus…", ["40 ribosomes complets", "10 ribosomes complets", "50 ribosomes complets"], 1, {
        "1": {"juste": rep("برافو! كل ribosome خاصو petite و grande: غير dix.", "Juste : chaque ribosome a une petite et une grande sous-unité : 10 au plus.")},
        "0": {"1": rep("لا، les grandes غير dix. عاود اختار.", "Non : il n'y a que 10 grandes sous-unités. Réessaie."),
              "2": rep("الجواب: dix، حيت les grandes sous-unités غير dix.", "Réponse : 10, limité par les grandes sous-unités.")},
        "2": {"1": rep("لا، ribosome واحد فيه جوج sous-unités. عاود اختار.", "Non : un ribosome est fait de deux sous-unités. Réessaie."),
              "2": rep("الجواب: dix ribosomes complets.", "Réponse : 10 ribosomes complets.")}},
      "quarante petites و dix grandes: شحال من ribosome كامل؟"),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch4_traduction_2_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("Pour étudier la traduction, on réalise trois observations. Le document 1 représente une structure observée au microscope électronique "
                "dans le cytoplasme d'une cellule. Le document 2 présente la radioactivité incorporée dans les protéines de cinq tubes contenant un extrait "
                "acellulaire (ARNm, ribosomes, ARNt, acides aminés radioactifs et ATP), auquel on a retiré à chaque fois un élément. "
                "Le document 3 compare les quantités de petites et de grandes sous-unités des ribosomes chez une cellule normale et une cellule mutante, "
                "qui ne synthétise que 25 % des protéines de la cellule normale."),
      "intro_dit": "نفس التمرين، ب valeurs أخرى: un polysome، cinq tubes، و les sous-unités ديال جوج cellules.",
      "figures": [polysome(B["cinq_g"], B["long"]), doc2(B), doc3(B)],
      "donnees": donnees(B),
      "questions": [
        QS("1", 0.75, T1, phrase(R1(B)), CLAV1, C1(B)),
        QS("2", 1, T2, phrase(R2(B)), CLAV2, C2(B)),
        QS("3", 1, T3, phrase(R3), CLAV3, C3),
        QS("4", 0.5, T4(B), valeur("liaisons peptidiques", B["liaisons"], "liaisons", R4(B), tolerance=0.001), CLAV4, C4(B)),
        QS("5", 1, T5, phrase(R5(B)), CLAV5, C5(B)),
      ]}}
}
assert f"{A['prot'][1]} %" in EX["enonce"]["intro"] and f"{B['prot'][1]} %" in EX["similaire"]["enonce"]["intro"]
ecrire(EX)
