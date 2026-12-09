# Exercice SVT ch. 1 (réactions responsables de la libération de l'énergie) — niveau moyen, « comme le bac ».
# Compétence visée : svt_ch1_reactions_responsables_liberation_energie/C5 (bilan des oxydations dans la matrice :
# acétyl-CoA, cycle de Krebs), avec C9 (décrire un enregistrement, expliquer), C6 (chaîne respiratoire), C8 (bilan).
# Ce qu'il entraîne : décrire un enregistrement (O₂ et CO₂) par périodes bornées par les ajouts, avec valeurs ; écrire la
# formation de l'acétyl-CoA ; exploiter un tableau de produits par étape pour compter les coenzymes réduits par glucose
# (le × 2) ; écrire l'équation bilan des oxydations matricielles d'un acide pyruvique ; EXPLIQUER l'effet d'un inhibiteur
# du cycle de Krebs par une chaîne de causes (enzyme bloquée → plus de décarboxylations ni de RH₂ → chaîne respiratoire non
# alimentée → O₂ non réduit → plus d'ATP), comme l'attend le barème (2024 R).
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C5 : formulation 2024 R (« expliquer l'effet de l'entraînement sur la vitesse de production de
#     l'ATP ») ; pièges 2024 R (rester dans la description quand on demande « expliquer ») et 2023 R (NAD⁺ est réduit, FAD
#     est réduit dans le cycle de Krebs) ; attendus 2024 R (activité des enzymes du cycle de Krebs → RH₂ → chaîne respiratoire) ;
#   - national 2024 R exercice 1 (enzymes CS, SDH, MDH et vitesse de production d'ATP) et nationaux « mitochondries isolées »
#     (2016 R, 2019 N, 2020 R) : modèles de forme ; ici une autre situation (inhibiteur d'une enzyme du cycle, O₂ et CO₂) ;
#   - banque : svt_ex_ch1_bilan_energetique_1 (38 ATP, rendement), _mitochondries_1 (glucose ou pyruvate), _glucose_marque_1
#     (carbone 14), _chaine_respiratoire_1, _conditions_mitochondrie_1 (cyanure, ADP) : aucun ne porte sur un inhibiteur du
#     cycle de Krebs ni sur l'équation bilan matricielle.
# Données construites à l'envers : par acide pyruvique, 3 CO₂ et 5 RH₂ (4 NADH,H⁺ + 1 FADH₂) → 2,5 O₂ réduits ; on a donc
# choisi CO₂ produit = 1,2 × O₂ consommé à chaque instant (3/2,5), et des paliers exacts après l'inhibiteur.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/reactions_responsables_liberation_energie-tableau/"
EXAO = SIM + "exao.html?vue=mitochondries&depart=0"
PYR = SIM + "pyruvate.html?depart=0"
CPT = SIM + "compteur.html?depart=0"
KREBS = SIM + "krebs.html?depart=0"
CHAINE = SIM + "chaine.html?depart=0"

ETAPES = {"acétyl-CoA": {"CO₂": 1, "NADH,H⁺": 1, "FADH₂": 0, "ATP": 0}, "Krebs": {"CO₂": 2, "NADH,H⁺": 3, "FADH₂": 1, "ATP": 1}}
PAR_PYR = {k: ETAPES["acétyl-CoA"][k] + ETAPES["Krebs"][k] for k in ETAPES["Krebs"]}
assert PAR_PYR == {"CO₂": 3, "NADH,H⁺": 4, "FADH₂": 1, "ATP": 1}


def jeu(T, t_pyr, t_s, o2_0, pente, n_glu):
    """pente : O₂ consommé (µmol/L) par intervalle de mesure entre l'ajout du pyruvate et celui de S."""
    o2, co2 = [], []
    for t in T:
        k = sum(1 for a, b in zip(T, T[1:]) if a >= t_pyr and b <= min(t, t_s))
        o2.append(o2_0 - pente * k); co2.append(round(1.2 * pente * k))
    d = {"T": T, "t_pyr": t_pyr, "t_s": t_s, "o2": o2, "co2": co2, "n": n_glu}
    i_p, i_s = T.index(t_pyr), T.index(t_s)
    assert len(set(o2[:i_p + 1])) == 1 and len(set(o2[i_s:])) == 1 and all(a > b for a, b in zip(o2[i_p:i_s + 1], o2[i_p + 1:i_s + 1]))
    assert all(abs(c - 1.2 * (o2_0 - o)) < 1e-9 for c, o in zip(co2, o2))
    d["nadh"] = 2 * PAR_PYR["NADH,H⁺"] * n_glu; d["fadh"] = 2 * PAR_PYR["FADH₂"] * n_glu
    d["total"] = d["nadh"] + d["fadh"]
    return d


A = jeu([0, 2, 4, 6, 8, 10, 12, 14], 2, 8, 240, 30, 1)
assert A["o2"] == [240, 240, 210, 180, 150, 150, 150, 150] and A["co2"][-1] == 108 and A["total"] == 10
B = jeu([0, 3, 5, 7, 9, 11, 13], 3, 9, 220, 25, 3)
assert B["o2"][-1] == 145 and B["co2"][-1] == 90 and B["total"] == 30


def figures(d):
    T = d["T"]
    fig = courbes("Document 1 : O₂ et CO₂ dans la suspension de mitochondries",
                  f"Acide pyruvique ajouté à t = {d['t_pyr']} min ; substance S ajoutée à t = {d['t_s']} min.",
                  "t", "min", T[-1] + 1, T, "concentration", "µmol/L", 260, [0, 50, 100, 150, 200, 250],
                  [(list(zip(T, d["o2"])), "cyan", "O₂"), (list(zip(T, d["co2"])), "orange", "CO₂")])
    for t, txt in ((d["t_pyr"], "acide pyruvique"), (d["t_s"], "S")):
        fig["elements"].append({"f": "fleche", "de": [t, 255], "a": [t, 235], "couleur": "jaune", "texte": txt, "pos": "n"})
    tab = tableau("Document 2 : produits formés dans la matrice, pour un acide pyruvique", "Mesures sur des mitochondries isolées.",
                  ["Étape", "CO₂", "NADH,H⁺", "FADH₂", "ATP"],
                  [["Formation de l'acétyl-CoA", *[str(ETAPES["acétyl-CoA"][k]) for k in ("CO₂", "NADH,H⁺", "FADH₂", "ATP")]],
                   ["Cycle de Krebs (un tour)", *[str(ETAPES["Krebs"][k]) for k in ("CO₂", "NADH,H⁺", "FADH₂", "ATP")]]],
                  [4.6, 1.4, 1.6, 1.4, 1.4])
    return [fig, tab]


def donnees(d):
    f = lambda v: " ; ".join(f"{t} min : {x}" for t, x in zip(d["T"], v))
    return [f"O₂ (µmol/L) : {f(d['o2'])}", f"CO₂ (µmol/L) : {f(d['co2'])}",
            f"Ajouts : acide pyruvique à {d['t_pyr']} min ; substance S (inhibiteur d'une enzyme du cycle de Krebs) à {d['t_s']} min",
            "Par acide pyruvique : formation de l'acétyl-CoA : 1 CO₂, 1 NADH,H⁺ ; un tour du cycle de Krebs : 2 CO₂, 3 NADH,H⁺, 1 FADH₂, 1 ATP"]


EQ_ACE = "CH₃-CO-COOH + CoA-H + NAD⁺ → CH₃-CO-CoA + CO₂ + NADH,H⁺"
EQ_MAT = "CH₃-CO-COOH + 4 NAD⁺ + FAD + ADP + Pi + 3 H₂O → 3 CO₂ + 4 NADH,H⁺ + FADH₂ + ATP"


def R1(d):
    o, c, T = d["o2"], d["co2"], d["T"]; ip, i_s = T.index(d["t_pyr"]), T.index(d["t_s"])
    return (f"De 0 à {d['t_pyr']} min (avant l'acide pyruvique) : O₂ reste constant à {o[0]} µmol/L et il n'y a pas de CO₂ (0 µmol/L). "
            f"De {d['t_pyr']} à {d['t_s']} min (après l'ajout d'acide pyruvique) : O₂ diminue de {o[ip]} à {o[i_s]} µmol/L tandis que le CO₂ augmente de 0 à {c[i_s]} µmol/L. "
            f"De {d['t_s']} à {T[-1]} min (après l'ajout de S) : O₂ reste constant à {o[-1]} µmol/L et le CO₂ reste constant à {c[-1]} µmol/L.")


def C1(d):
    o, c, T = d["o2"], d["co2"], d["T"]; ip, i_s = T.index(d["t_pyr"]), T.index(d["t_s"])
    return correction([
        (f"1 : 0 à {d['t_pyr']} min : O₂ constant ({o[0]} µmol/L), CO₂ nul", "قبل l'acide pyruvique"),
        (f"{d['t_pyr']} à {d['t_s']} min : O₂ diminue de {o[ip]} à {o[i_s]} µmol/L ; CO₂ augmente de 0 à {c[i_s]} µmol/L", "من بعد l'acide pyruvique"),
        (f"{d['t_s']} à {T[-1]} min : O₂ constant ({o[-1]}) et CO₂ constant ({c[-1]})", "من بعد la substance S")],
        f"question un. قبل l'acide pyruvique، entre zéro et {dit(d['t_pyr'])} minutes، le dioxygène ثابت، {dit(o[0])} micromoles par litre، و ما كاينش C O deux. "
        f"من بعد l'acide pyruvique، entre {dit(d['t_pyr'])} et {dit(d['t_s'])} minutes، le dioxygène كينقص من {dit(o[ip])} حتى ل {dit(o[i_s])}، "
        f"و C O deux كيزيد من zéro حتى ل {dit(c[i_s])}. من بعد la substance S، الجوج كيوليو ثابتين: le dioxygène {dit(o[-1])}، و C O deux {dit(c[-1])}.")


R2 = f"Dans la matrice, l'acide pyruvique subit une décarboxylation et une oxydation (déshydrogénation) et se fixe au coenzyme A : {EQ_ACE}."
C2 = correction([
    ("2 : lieu : matrice de la mitochondrie", "ف la matrice"),
    (f"{EQ_ACE}", "l'acétyl-CoA"),
    ("décarboxylation (CO₂) + oxydation : NAD⁺ réduit en NADH,H⁺", "NAD plus كيتنقص")],
    "question deux. ف la matrice، l'acide pyruvique كيطلق C O deux: décarboxylation. و كيعطي deux hydrogènes ل NAD plus: NAD plus كيتنقص و كيولي NADH. "
    "و اللي بقى كيتشد ف le coenzyme A، و كيعطي l'acétyl-CoA.")


def R3(d):
    n = d["n"]; g = "un glucose" if n == 1 else f"{n} glucoses"
    return (f"Un glucose donne 2 acides pyruviques. Pour {g} : NADH,H⁺ = {n} × 2 × (1 + 3) = {d['nadh']} ; FADH₂ = {n} × 2 × 1 = {d['fadh']} ; "
            f"coenzymes réduits = {d['nadh']} + {d['fadh']} = {d['total']}")


def C3(d):
    n = d["n"]
    return correction([
        ("3 : 1 glucose → 2 acides pyruviques : tout × 2", "fois deux"),
        (f"NADH,H⁺ : {n} × 2 × (1 + 3) = {d['nadh']} ; FADH₂ : {n} × 2 × 1 = {d['fadh']}", "NADH"),
        (f"total : {d['nadh']} + {d['fadh']} = {d['total']} coenzymes réduits", "le total")],
        f"question trois. glucose واحد كيعطي deux acides pyruviques: إذن كلشي fois deux. لكل acide pyruvique، un NADH ف l'acétyl-CoA، و trois ف le cycle de Krebs، و un FADH deux. "
        f"ل {mots(n)} glucose{'s' if n > 1 else ''}: {dit(d['nadh'])} NADH، و {dit(d['fadh'])} FADH deux. le total: {dit(d['total'])} coenzymes réduits.")


R4 = f"Équation bilan des oxydations matricielles d'un acide pyruvique : {EQ_MAT}."
C4 = correction([
    ("4 : par acide pyruvique : 1 + 2 = 3 CO₂ ; 1 + 3 = 4 NADH,H⁺ ; 1 FADH₂ ; 1 ATP", "trois C O deux"),
    (f"{EQ_MAT}", "l'équation")],
    "question quatre. نجمعو les deux étapes: un plus deux، trois C O deux. un plus trois، quatre NADH. و un FADH deux، و un A T P. "
    "l'équation: l'acide pyruvique، plus quatre NAD plus، plus FAD، plus A D P و phosphate، plus trois H deux O، كيعطي trois C O deux، quatre NADH، un FADH deux، و un A T P.")


def R5(d):
    return (f"Après l'ajout de S (t = {d['t_s']} min), le CO₂ ne varie plus ({d['co2'][-1]} µmol/L) et le dioxygène n'est plus consommé ({d['o2'][-1]} µmol/L). "
            "S bloque une enzyme du cycle de Krebs : l'acétyl-CoA n'est plus utilisé et le coenzyme A n'est plus libéré, donc les décarboxylations (formation de l'acétyl-CoA et cycle de Krebs) s'arrêtent : plus de CO₂ ; les déshydrogénations s'arrêtent aussi, donc il ne se forme plus "
            "de NADH,H⁺ ni de FADH₂. La chaîne respiratoire de la membrane interne n'est plus alimentée en électrons : le dioxygène, accepteur final, n'est plus réduit "
            "en eau, d'où l'arrêt de la consommation d'O₂. Le flux de protons s'arrête et l'ATP synthase ne phosphoryle plus l'ADP : la production d'ATP s'arrête.")


C5 = correction([
    ("5 : S bloque le cycle de Krebs → plus de décarboxylations → CO₂ constant", "plus de décarboxylations"),
    ("→ plus de NADH,H⁺ ni de FADH₂ formés", "ما بقاوش NADH"),
    ("→ chaîne respiratoire non alimentée → O₂ (accepteur final) non réduit → O₂ constant", "la chaîne respiratoire"),
    ("→ plus de gradient de protons → plus d'ATP formé", "ما بقاش A T P")],
    "question cinq. la substance S كتحبس enzyme ديال le cycle de Krebs: plus de décarboxylations، إذن C O deux كيبقى ثابت. "
    "و ما بقاوش NADH و FADH deux كيتكونو. la chaîne respiratoire ما بقاتش كتوصلها les électrons، و le dioxygène، l'accepteur final، ما بقاش كيتنقص: هادا علاش le dioxygène ثابت. "
    "ما بقاش le gradient ديال les protons، و ما بقاش A T P.")

CLAV1 = clavier(["de 0 à … min", "avant l'ajout", "après l'ajout de S", "reste constant à", "diminue de … à …", "augmente de 0 à …", "µmol/L", "tandis que"],
                ["le dioxygène augmente", "le CO₂ diminue"])
CLAV2 = clavier(["matrice", "CH₃-CO-COOH", "CoA-H", "NAD⁺", "CH₃-CO-CoA", "CO₂", "NADH,H⁺", "décarboxylation", "oxydation", "→"],
                ["hyaloplasme", "NADH,H⁺ + NAD⁺", "FADH₂"])
CLAV3 = clavier(["2 acides pyruviques", "× 2", "1 + 3", "NADH,H⁺", "FADH₂", "coenzymes réduits", "total", "="],
                ["sans le × 2", "4 + 1 = 5"])
CLAV4 = clavier(["CH₃-CO-COOH", "4 NAD⁺", "FAD", "ADP + Pi", "3 H₂O", "3 CO₂", "4 NADH,H⁺", "FADH₂", "ATP", "→"],
                ["6 CO₂", "4 NADH,H⁺ → 4 NAD⁺", "O₂"])
CLAV5 = clavier(["S bloque le cycle de Krebs", "plus de décarboxylations", "plus de NADH,H⁺ ni FADH₂", "chaîne respiratoire", "accepteur final",
                 "O₂ non réduit", "plus d'ATP", "→", "donc"], ["S bloque la glycolyse", "le dioxygène est produit"])

T1 = "En exploitant le document 1, décrire l'évolution de la concentration du dioxygène et du CO₂ dans la suspension, avant puis après chaque ajout."
T2 = "Écrire la réaction de formation de l'acétyl-CoA à partir de l'acide pyruvique, en précisant son lieu et les deux transformations que subit l'acide pyruvique."
T3 = lambda d: (f"En utilisant le document 2, calculer le nombre total de coenzymes réduits (NADH,H⁺ et FADH₂) formés dans la matrice à partir "
                f"{'d’une molécule' if d['n'] == 1 else 'de ' + mots(d['n']) + ' molécules'} de glucose.").replace("’", "'")
T4 = "En utilisant le document 2, écrire l'équation bilan des oxydations qui se déroulent dans la matrice pour un acide pyruvique."
T5 = "Expliquer l'effet de la substance S sur la production de CO₂, sur la consommation du dioxygène et sur la production d'ATP."

sans_chiffre(C1(A)["parole"], C2["parole"], C3(A)["parole"], C3(B)["parole"], C4["parole"], C5["parole"])

EX = {
  "id": "svt_ex_ch1_krebs_1", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "reactions_responsables_liberation_energie", "cours": "svt_ch1_reactions_responsables_liberation_energie",
  "titre": "Un inhibiteur du cycle de Krebs : bilan des oxydations dans la matrice", "niveau": "moyen", "duree_min": 30,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Décrire un enregistrement par périodes, avec valeurs", "Écrire la formation de l'acétyl-CoA",
                  "Compter les coenzymes réduits formés dans la matrice", "Écrire l'équation bilan des oxydations matricielles",
                  "Expliquer l'effet d'un inhibiteur du cycle de Krebs"],
  "enonce": {
    "intro": ("On place des mitochondries isolées dans un milieu riche en dioxygène, contenant de l'ADP et du Pi. On mesure les concentrations de dioxygène et de CO₂ "
              f"(document 1) : on ajoute de l'acide pyruvique à t = {A['t_pyr']} min, puis une substance S, qui bloque une enzyme du cycle de Krebs, à t = {A['t_s']} min. "
              "Le document 2 donne les produits formés dans la matrice pour un acide pyruvique."),
    "intro_dit": ("نقراو l'énoncé. حطينا des mitochondries isolées ف milieu فيه le dioxygène، و A D P، و phosphate. قسنا le dioxygène و C O deux، ف le document un. "
                  f"زدنا l'acide pyruvique ف {dit(A['t_pyr'])} minutes، و من بعد la substance S، اللي كتحبس enzyme ديال le cycle de Krebs، ف {dit(A['t_s'])} minutes. "
                  "le document deux فيه شنو كيتكون ف la matrice، لكل acide pyruvique."),
    "figures": figures(A),
    "donnees": donnees(A),
    "questions": [
      Q("1", 0.75, T1, "question un: استعمل le document un، و صف l'évolution ديال le dioxygène و C O deux، قبل و من بعد كل زيادة.",
        phrase(R1(A)), CLAV1,
        [aide("Découpe l'enregistrement en trois périodes, bornées par les deux ajouts (flèches jaunes).", "قسم l'enregistrement ل trois périodes: قبل الزيادة اللولة، بين الزيادة اللولة و الزيادة الثانية، و من بعد الزيادة الثانية."),
         aide("Pour chaque période, une phrase par courbe : constante à …, diminue de … à …, augmente de … à …, avec l'unité.",
              "لكل période، جملة لكل courbe: ثابتة، كتنقص من حتى ل، ولا كتزيد، مع l'unité.")],
        C1(A), "ex_s1", "fa_s1"),
      Q("2", 0.75, T2, "question deux: كتب la réaction ديال تكوين l'acétyl-CoA من l'acide pyruvique، و حدد فين، و جوج تحولات اللي كيوقعو ل l'acide pyruvique.",
        phrase(R2), CLAV2,
        [aide("L'acide pyruvique a 3 carbones, l'acétyle 2 : où part le troisième ? Et que reçoit le NAD⁺ ?", "l'acide pyruvique فيه trois carbones، و l'acétyle فيه deux: فين مشى الثالث؟ و شنو كياخد NAD plus؟"),
         aide("Écris : acide pyruvique + CoA-H + NAD⁺ → … puis vérifie C, H et O des deux côtés.", "كتب: l'acide pyruvique، plus CoA H، plus NAD plus، كيعطي... و تأكد من les atomes ف الجوج جهات.")],
        C2, "ex_s2", "fa_s2"),
      Q("3", 0.75, T3(A), "question trois: استعمل le document deux، و حسب le nombre total ديال les coenzymes réduits، NADH و FADH deux، اللي كيتكونو ف la matrice من glucose واحد.",
        valeur("coenzymes réduits", A["total"], "", R3(A), 0.001), CLAV3,
        [aide("Combien d'acides pyruviques un glucose donne-t-il ? Le document 2 est écrit pour UN acide pyruvique.", "glucose واحد شحال كيعطي ديال acide pyruvique؟ و le document deux مكتوب ل acide pyruvique واحد."),
         aide("Additionne les NADH,H⁺ des deux étapes et le FADH₂, puis multiplie par le nombre d'acides pyruviques.", "جمع les NADH ديال les deux étapes و FADH deux، و من بعد ضرب ف le nombre ديال les acides pyruviques.")],
        C3(A), "ex_s3", "fa_s3"),
      Q("4", 1, T4, "question quatre: استعمل le document deux، و كتب l'équation bilan ديال les oxydations اللي كيوقعو ف la matrice، ل acide pyruvique واحد.",
        phrase(R4), CLAV4,
        [aide("Additionne les deux lignes du document 2 : combien de CO₂, de NADH,H⁺, de FADH₂ et d'ATP au total ?", "جمع les deux lignes ديال le document deux: شحال من C O deux، NADH، FADH deux، و A T P؟"),
         aide("Chaque NADH,H⁺ vient d'un NAD⁺, le FADH₂ d'un FAD, l'ATP d'un ADP + Pi. L'eau apporte les O qui manquent : vérifie les atomes.",
              "كل NADH جاي من NAD plus، و FADH deux من FAD، و l'A T P من A D P و phosphate. و l'eau كتجيب les oxygènes الناقصين.")],
        C4, "ex_s4", "fa_s4"),
      Q("5", 1.25, T5, "question cinq: فسر l'effet ديال la substance S على C O deux، على le dioxygène، و على l'A T P.",
        phrase(R5(A)), CLAV5,
        [aide("D'où vient le CO₂ dans la matrice ? Que se passe-t-il si le cycle de Krebs est bloqué ?", "منين جاي C O deux ف la matrice؟ شنو كيوقع إلا تحبس le cycle de Krebs؟"),
         aide("Enchaîne jusqu'à l'ATP : plus de NADH,H⁺ et FADH₂ → chaîne respiratoire → dioxygène → protons → ATP synthase.",
              "ربط حتى ل l'A T P: ما كاينش NADH و FADH deux، la chaîne respiratoire، le dioxygène، les protons، l'A T P synthase.")],
        C5, "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : trois périodes, deux ajouts", f"O₂ : {A['o2'][0]} → {A['o2'][-1]} µmol/L entre {A['t_pyr']} et {A['t_s']} min ; CO₂ : 0 → {A['co2'][-1]} ; puis paliers.",
      EXAO, "Des mitochondries isolées consomment le dioxygène quand on ajoute l'acide pyruvique",
      "شوف des mitochondries isolées. ملي كنزيدو l'acide pyruvique، le dioxygène كيبدا ينقص: les mitochondries كيخدمو. "
      f"ف التمرين ديالنا، le dioxygène كينقص من {dit(A['o2'][0])} حتى ل {dit(A['o2'][-1])}، و C O deux كيزيد حتى ل {dit(A['co2'][-1])}. "
      "و من بعد la substance S، الجوج كيوليو ثابتين: palier.",
      [("acide pyruvique ajouté : O₂ ↓, CO₂ ↑", "le dioxygène كيبدا ينقص"), ("après S : O₂ et CO₂ constants", "palier")],
      [{"mot": "شوف des mitochondries isolées", "commande": "play_until", "parametres": {"moment": "ajout_pyruvate", "duree_s": 1.6}},
       {"mot": "le dioxygène كيبدا ينقص", "commande": "play_until", "parametres": {"moment": "pyruvate_ajoute"}},
       {"mot": "le dioxygène كيبدا ينقص", "cible": "centre:0"},
       {"mot": "palier", "commande": "play_until", "parametres": {"moment": "palier_final", "duree_s": 1.6}},
       {"mot": "palier", "cible": "centre:1"}]),
    diapo_sim("ex_s2", "Question 2 : de l'acide pyruvique à l'acétyl-CoA", EQ_ACE,
      PYR, "Dans la matrice : décarboxylation, déshydrogénation, coenzyme A",
      "l'acide pyruvique كيدخل ل la matrice. اللول، كيطلق C O deux: هادي la décarboxylation. "
      "من بعد، كيعطي deux hydrogènes ل NAD plus، اللي كيولي NADH: هادي la déshydrogénation، يعني oxydation. "
      "و l'acétyle كيتشد ف le coenzyme A: هادا هو l'acétyl-CoA.",
      [("décarboxylation : CO₂", "هادي la décarboxylation"), ("oxydation : NAD⁺ → NADH,H⁺", "هادي la déshydrogénation"), (EQ_ACE, "هادا هو l'acétyl-CoA")],
      [{"mot": "كيدخل ل la matrice", "commande": "play_until", "parametres": {"moment": "entre_dans_matrice"}},
       {"mot": "هادي la décarboxylation", "commande": "play_until", "parametres": {"moment": "decarboxylation"}},
       {"mot": "هادي la décarboxylation", "cible": "centre:0"},
       {"mot": "هادي la déshydrogénation", "commande": "play_until", "parametres": {"moment": "deshydrogenation"}},
       {"mot": "هادي la déshydrogénation", "cible": "centre:1"},
       {"mot": "هادا هو l'acétyl-CoA", "commande": "play_until", "parametres": {"moment": "acetyl_coa"}},
       {"mot": "هادا هو l'acétyl-CoA", "cible": "centre:2"}]),
    diapo_sim("ex_s3", "Question 3 : compter, puis multiplier par deux", "Matrice, par glucose : 2 × (1 + 3) = 8 NADH,H⁺ ; 2 × 1 = 2 FADH₂ ; total 10.",
      CPT, "Le compteur des transporteurs réduits",
      "le compteur كيحسب. la glycolyse كتعطي deux acides pyruviques. كل acide pyruvique كيعطي un NADH ف l'acétyl-CoA. "
      "و le cycle de Krebs كيدور deux fois: كل tour، trois NADH و un FADH deux. "
      "ف la matrice بوحدها: huit NADH، و deux FADH deux. le total: dix coenzymes réduits.",
      [("× 2 : deux acides pyruviques", "deux acides pyruviques"), ("8 NADH,H⁺ + 2 FADH₂ = 10", "le total")],
      [{"mot": "la glycolyse كتعطي", "commande": "play_until", "parametres": {"moment": "glycolyse_comptee", "duree_s": 1.2}},
       {"mot": "deux acides pyruviques", "cible": "centre:0"},
       {"mot": "un NADH ف l'acétyl-CoA", "commande": "play_until", "parametres": {"moment": "acetyl_compte", "duree_s": 1.2}},
       {"mot": "كيدور deux fois", "commande": "play_until", "parametres": {"moment": "krebs_fois_deux", "duree_s": 3}},
       {"mot": "huit NADH", "commande": "play_until", "parametres": {"moment": "compte_nadh", "duree_s": 2.6}},
       {"mot": "و deux FADH deux", "commande": "play_until", "parametres": {"moment": "compte_fadh", "duree_s": 1}},
       {"mot": "le total", "cible": "centre:1"}]),
    diapo_sim("ex_s4", "Question 4 : un tour du cycle, puis le bilan", EQ_MAT,
      KREBS, "Un tour du cycle de Krebs : 2 CO₂, 3 NADH,H⁺, 1 FADH₂, 1 ATP",
      "l'acétyl-CoA كيدخل ف le cycle. كيطلق C O deux و NADH، مرتين. من بعد كيعطي un A T P، و un FADH deux، و NADH الثالث. "
      "و كيرجع le composé ديال البداية. زيد عليهم l'acétyl-CoA: trois C O deux، quatre NADH، un FADH deux، و un A T P لكل acide pyruvique.",
      [("un tour : 2 CO₂ + 3 NADH,H⁺ + FADH₂ + ATP", "و كيرجع le composé"), ("+ acétyl-CoA : 3 CO₂, 4 NADH,H⁺", "لكل acide pyruvique")],
      [{"mot": "l'acétyl-CoA كيدخل", "commande": "play_until", "parametres": {"moment": "acetyl_entre"}},
       {"mot": "كيطلق C O deux و NADH", "commande": "play_until", "parametres": {"moment": "co2_et_nadh_2", "duree_s": 2.2}},
       {"mot": "un A T P", "commande": "play_until", "parametres": {"moment": "atp"}},
       {"mot": "و un FADH deux", "commande": "play_until", "parametres": {"moment": "fadh2"}},
       {"mot": "و NADH الثالث", "commande": "play_until", "parametres": {"moment": "nadh_3"}},
       {"mot": "و كيرجع le composé", "commande": "play_until", "parametres": {"moment": "retour_4c", "duree_s": 3}},
       {"mot": "و كيرجع le composé", "cible": "centre:0"},
       {"mot": "لكل acide pyruvique", "commande": "play_until", "parametres": {"moment": "equation_tour"}},
       {"mot": "لكل acide pyruvique", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : sans Krebs, la chaîne s'arrête", "S → plus de CO₂, plus de NADH,H⁺ → chaîne non alimentée → O₂ non réduit → plus d'ATP.",
      CHAINE, "La chaîne respiratoire est alimentée par les NADH,H⁺ de la matrice",
      "شوف، NADH جاي من la matrice، و كيعطي les électrons ل la chaîne respiratoire. les électrons كيدوزو، و ف الأخير le dioxygène كياخدهم و كيولي l'eau. "
      "هاد المرور كيضخ les protons، و les protons كيعطيو l'A T P. "
      "مع la substance S، le cycle de Krebs واقف: ما كاينش NADH. إذن ما كاينش les électrons، le dioxygène ما كيتستهلكش، و ما كاينش A T P.",
      [("NADH,H⁺ → électrons → O₂ → ATP", "و كيولي l'eau"), ("S : pas de NADH,H⁺ → O₂ non consommé → pas d'ATP", "مع la substance S")],
      [{"mot": "NADH جاي من la matrice", "commande": "play_until", "parametres": {"moment": "taxi_arrive", "duree_s": 1.2}},
       {"mot": "و كيعطي les électrons", "commande": "play_until", "parametres": {"moment": "taxi_decharge"}},
       {"mot": "les électrons كيدوزو", "commande": "play_until", "parametres": {"moment": "electrons_passent"}},
       {"mot": "و كيولي l'eau", "commande": "play_until", "parametres": {"moment": "o2_recoit"}},
       {"mot": "و كيولي l'eau", "cible": "centre:0"},
       {"mot": "هاد المرور كيضخ les protons", "commande": "play_until", "parametres": {"moment": "protons_pompes"}},
       {"mot": "كيعطيو l'A T P", "commande": "play_until", "parametres": {"moment": "atp_forme"}},
       {"mot": "مع la substance S", "cible": "centre:1"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : lire l'enregistrement", "نتمرنو على قراءة la courbe.",
      f"Entre {A['t_pyr']} et {A['t_s']} min, la concentration du dioxygène…", ["augmente", f"diminue de {A['o2'][0]} à {A['o2'][-1]} µmol/L", "reste constante"], 1, {
        "1": {"juste": rep("برافو! le dioxygène كينقص: les mitochondries كيستهلكوه.", "Juste : le dioxygène diminue, il est consommé par les mitochondries.")},
        "0": {"1": rep("قرا la courbe ديال le dioxygène، من اليسار ل اليمين. عاود اختار.", "Relis la courbe du dioxygène de gauche à droite. Réessaie."),
              "2": rep("الجواب: كينقص. les mitochondries كيستهلكو le dioxygène.", "Réponse : il diminue, consommé par les mitochondries.")},
        "2": {"1": rep("كيبقى ثابت غير قبل l'acide pyruvique و من بعد S. عاود اختار.", "Il n'est constant qu'avant l'acide pyruvique et après S. Réessaie."),
              "2": rep("الجواب: كينقص بين الزيادة اللولة و الزيادة الثانية.", "Réponse : il diminue entre les deux ajouts.")}},
      "le dioxygène بين الزيادة اللولة و الزيادة الثانية: كيزيد، كينقص، ولا ثابت؟"),
    vf_facile("fa_s2", "Plus facile : la formation de l'acétyl-CoA", "سؤال ساهل: صحيح ولا خطأ.",
      EQ_ACE, [
        ("Cette réaction se déroule dans la matrice.", True, "Vrai : l'acide pyruvique entre dans la matrice."),
        ("Elle libère un CO₂ : c'est une décarboxylation.", True, "Vrai : l'acide pyruvique perd un carbone sous forme de CO₂."),
        ("NAD⁺ est oxydé en NADH,H⁺.", False, "Faux : NAD⁺ reçoit des hydrogènes : il est réduit."),
        ("Elle consomme du dioxygène.", False, "Faux : le dioxygène n'intervient qu'au bout de la chaîne respiratoire.")]),
    qcm_facile("fa_s3", "Plus facile : le × 2", "سؤال ساهل على الحساب.",
      "Un acide pyruvique donne 4 NADH,H⁺ dans la matrice. Un glucose en donne donc…", ["4", "8", "10"], 1, {
        "1": {"juste": rep("برافو! glucose واحد كيعطي deux acides pyruviques: quatre fois deux، huit.", "Juste : 2 acides pyruviques × 4 = 8.")},
        "0": {"1": rep("نسيتي fois deux. glucose واحد شحال كيعطي ديال acide pyruvique؟ عاود اختار.", "Tu as oublié le × 2. Combien d'acides pyruviques par glucose ? Réessaie."),
              "2": rep("الجواب: huit، quatre fois deux.", "Réponse : 8 = 4 × 2.")},
        "2": {"1": rep("dix فيها حتى NADH ديال la glycolyse، و هي ماشي ف la matrice. عاود اختار.", "10 compte aussi la glycolyse, qui n'est pas dans la matrice. Réessaie."),
              "2": rep("الجواب: huit ف la matrice.", "Réponse : 8 dans la matrice.")}},
      "glucose واحد، شحال ديال NADH ف la matrice؟"),
    assoc_facile("fa_s4", "Plus facile : les produits d'un acide pyruvique", "نربطو كل produit مع le nombre ديالو.",
      "Pour un acide pyruvique oxydé dans la matrice, relie chaque produit à son nombre.", "Relie chaque produit à son nombre.",
      [("1", "CO₂"), ("2", "NADH,H⁺"), ("3", "FADH₂")],
      [("a", "3"), ("b", "4"), ("c", "1")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : 1 (acétyl-CoA) + 2 (Krebs) = 3 CO₂.", "برافو: un plus deux، trois C O deux."),
       "1-b": (False, "4, c'est le nombre de NADH,H⁺.", "لا، quatre هو ديال NADH."),
       "1-c": (False, "Le cycle de Krebs aussi libère du CO₂ : 1 + 2.", "لا، حتى le cycle de Krebs كيطلق C O deux."),
       "2-a": (False, "3, c'est seulement le cycle ; ajoute celui de l'acétyl-CoA.", "لا، زيد NADH ديال l'acétyl-CoA."),
       "2-b": (True, "Oui : 1 + 3 = 4 NADH,H⁺.", "برافو: un plus trois، quatre NADH."),
       "2-c": (False, "Il y en a dans les deux étapes : 1 + 3.", "لا، كاين ف les deux étapes."),
       "3-a": (False, "Un seul FADH₂ par tour.", "لا، FADH deux واحد ف كل tour."),
       "3-b": (False, "Un seul FADH₂ par tour.", "لا، FADH deux واحد."),
       "3-c": (True, "Oui : 1 FADH₂, formé dans le cycle de Krebs.", "برافو: FADH deux واحد، ف le cycle de Krebs.")},
      ("(1 ; a) (2 ; b) (3 ; c) : 3 CO₂, 4 NADH,H⁺, 1 FADH₂.", "trois C O deux، quatre NADH، و un FADH deux.")),
    qcm_facile("fa_s5", "Plus facile : pourquoi le dioxygène n'est plus consommé ?", "سؤال ساهل على la substance S.",
      "Après l'ajout de S, le dioxygène n'est plus consommé parce que…",
      ["S détruit le dioxygène", "la chaîne respiratoire ne reçoit plus de NADH,H⁺ ni de FADH₂", "la glycolyse s'arrête dans la mitochondrie"], 1, {
        "1": {"juste": rep("برافو! بلا NADH، la chaîne ما كتخدمش، و le dioxygène ما كيتستهلكش.", "Juste : sans NADH,H⁺ ni FADH₂, la chaîne s'arrête et l'O₂ n'est plus réduit.")},
        "0": {"1": rep("لا، le dioxygène باقي كاين: la courbe ثابتة. عاود اختار.", "Non, le dioxygène est toujours là : la courbe est constante. Réessaie."),
              "2": rep("الجواب: la chaîne respiratoire ما بقاتش كتوصلها NADH.", "Réponse : la chaîne respiratoire n'est plus alimentée en NADH,H⁺ et FADH₂.")},
        "2": {"1": rep("la glycolyse ماشي ف la mitochondrie، و حنا عطينا l'acide pyruvique. عاود اختار.", "La glycolyse n'a pas lieu dans la mitochondrie, et on a donné l'acide pyruvique. Réessaie."),
              "2": rep("الجواب: ما بقاوش NADH و FADH deux، و la chaîne واقفة.", "Réponse : plus de NADH,H⁺ ni FADH₂, la chaîne est à l'arrêt.")}},
      "علاش le dioxygène ما بقاش كيتستهلك؟"),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch1_krebs_1_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("On place des mitochondries isolées dans un milieu riche en dioxygène, contenant de l'ADP et du Pi. On mesure les concentrations de dioxygène et de CO₂ "
                f"(document 1) : on ajoute de l'acide pyruvique à t = {B['t_pyr']} min, puis une substance S, qui bloque une enzyme du cycle de Krebs, à t = {B['t_s']} min. "
                "Le document 2 donne les produits formés dans la matrice pour un acide pyruvique."),
      "intro_dit": "نفس التمرين، ب des temps و des valeurs أخرى.",
      "figures": figures(B),
      "donnees": donnees(B),
      "questions": [
        QS("1", 0.75, T1, phrase(R1(B)), CLAV1, C1(B)),
        QS("2", 0.75, T2, phrase(R2), CLAV2, C2),
        QS("3", 0.75, T3(B), valeur("coenzymes réduits", B["total"], "", R3(B), 0.001), CLAV3, C3(B)),
        QS("4", 1, T4, phrase(R4), CLAV4, C4),
        QS("5", 1.25, T5, phrase(R5(B)), CLAV5, C5),
      ]}}
}
ecrire(EX)
