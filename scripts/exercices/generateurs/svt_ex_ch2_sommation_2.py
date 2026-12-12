# Exercice SVT ch. 2 (rôle du muscle strié squelettique) — niveau moyen, « comme le bac ».
# Compétence visée : svt_ch2_role_muscle_strie_squelettique/C2 (réponse du muscle à l'intensité et à la fréquence ; fatigue),
# avec C9 (décrire, expliquer) et C8 (voie de régénération de l'ATP).
# Ce qu'il entraîne : décrire avec des valeurs la réponse du muscle à des intensités croissantes (seuil, augmentation,
# maximum) ; expliquer par le recrutement des fibres (le muscle garde sa taille : c'est le NOMBRE de fibres qui répondent qui
# change, piège 2026 R) ; décrire une longue série de secousses isolées et nommer la fatigue (amplitude qui diminue,
# relâchement qui s'allonge, piège 2023 R) ; calculer un pourcentage de diminution ; expliquer la fatigue par un histogramme
# (glycogène, phosphocréatine, acide lactique) et le cours (fermentation lactique, 2 ATP par glucose, acide lactique, pH).
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C2 : attendus 2026 R (grandeur que l'on fait varier, réponse mesurée ; taille des fibres / nombre
#     de fibres / taille du muscle) ; pièges 2026 R et 2023 R (ci-dessus) ;
#   - national 2023 R et 2026 R, première partie (restitution sur le recrutement et la fatigue) ; national 2016 N (expliquer
#     la fatigabilité par une chaîne de causes, repris dans la diapositive ms_x2b du cours) : modèle de la question 5 ;
#   - banque : svt_ex_ch2_sommation_1 (recrutement 1–11 mV, puis 5 / 15 / 40 Hz et tétanos) et svt_ex_ch2_voies_atp_1 (course
#     de dix minutes) : ici, d'autres intensités, une série longue à fréquence fixe (fatigue) et un histogramme avant / après.
# Cours : « Signes de la fatigue : l'amplitude diminue, le relâchement s'allonge. Cause : l'acide lactique s'accumule, le pH
# baisse ; la fermentation lactique ne donne que 2 ATP par glucose » (diapositive ms_f7_fatigue).
# Données construites à l'envers puis vérifiées ci-dessous (seuil, maximum, palier, pourcentage).
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/role_muscle_strie_squelettique-tableau/"
INT = SIM + "intensite.html?attente=1"
FAT = SIM + "sommation.html?vue=fatigue&attente=1"
VOIES = SIM + "voies.html?attente=1"


def jeu(I, amp, a1, a30, plateau_n, rel1, rel30, bio, ph):
    seuil = next(i for i, a in zip(I, amp) if a > 0)
    amax = max(amp); imax = next(i for i, a in zip(I, amp) if a == amax)
    assert all(a == 0 for i, a in zip(I, amp) if i < seuil)
    assert all(x < y for i, x, y in zip(I, amp, amp[1:]) if seuil <= i < imax), "augmentation entre le seuil et le maximum"
    assert all(a == amax for i, a in zip(I, amp) if i >= imax) and I.index(imax) < len(I) - 1, "palier au-delà du maximum"
    fat = [a1 if n <= plateau_n else round(a1 - (a1 - a30) * ((n - plateau_n) / (30 - plateau_n)) ** 1.1, 1) for n in range(1, 31)]
    assert fat[-1] == a30 and all(x >= y for x, y in zip(fat, fat[1:])) and fat[plateau_n] < a1
    assert a1 == amax, "la série est faite à l'intensité maximale"
    p = round((a1 - a30) / a1 * 100, 6)
    (g0, g1), (pc0, pc1), (l0, l1) = bio
    assert g1 < g0 and pc1 < pc0 and l1 > l0 and ph[1] < ph[0]
    assert l1 - l0 == 2 * (g0 - g1), "fermentation lactique : 2 acides lactiques par glucose du glycogène"
    return dict(I=I, amp=amp, seuil=seuil, amax=amax, imax=imax, fat=fat, a1=a1, a30=a30, pn=plateau_n, rel1=rel1, rel30=rel30, p=p, bio=bio, ph=ph)


A = jeu([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5], [0, 0, 2, 6, 10, 14, 16, 16, 16], 16, 6, 4, 0.06, 0.15, ((80, 72), (20, 6), (2, 18)), (7.0, 6.4))
assert (A["seuil"], A["imax"], A["amax"], A["p"]) == (1.5, 3.5, 16, 62.5)
B = jeu([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], [0, 0, 0, 3, 8, 13, 18, 20, 20, 20], 20, 9, 5, 0.05, 0.12, ((90, 81), (24, 8), (3, 21)), (7.1, 6.5))
assert (B["seuil"], B["imax"], B["amax"], B["p"]) == (2, 4, 20, 55)


def figs(d):
    f1 = courbes("Document 1 : amplitude de la réponse en fonction de l'intensité", "Excitations isolées d'intensité croissante, appliquées au muscle entier.",
                 "intensité", "V", d["I"][-1] + 0.5, [[i, fr(i)] for i in d["I"]], "amplitude", "mm", d["amax"] + 4, [0, 4, 8, 12, 16, 20] if d["amax"] <= 16 else [0, 5, 10, 15, 20],
                 [([(i, a) for i, a in zip(d["I"], d["amp"])], "cyan", None)])
    f2 = courbes("Document 2 : amplitude de chaque secousse au cours de la série", "30 excitations de même intensité, une par seconde ; chaque point est la hauteur d'une secousse.",
                 "rang de la secousse", "", 31, [1, 5, 10, 15, 20, 25, 30], "amplitude", "mm", d["a1"] + 4, [0, 4, 8, 12, 16, 20] if d["a1"] <= 16 else [0, 5, 10, 15, 20],
                 [([(n, a) for n, a in zip(range(1, 31), d["fat"])], "orange", None)])
    f2b = tableau("Document 2 (suite) : la 1re et la 30e secousse", "Mesures faites sur le myogramme de la série.",
                  ["Secousse", "Amplitude", "Durée du relâchement"],
                  [["1re", f"{fr(d['a1'])} mm", f"{fr(d['rel1'])} s"], ["30e", f"{fr(d['a30'])} mm", f"{fr(d['rel30'])} s"]], [2.6, 3.0, 4.0])
    (g0, g1), (pc0, pc1), (l0, l1) = d["bio"]
    f3 = histogramme("Document 3 : teneurs du muscle avant et après la série (mmol/kg)", f"pH des cellules musculaires : {f"{d['ph'][0]:.1f}".replace('.', ',')} avant, {f"{d['ph'][1]:.1f}".replace('.', ',')} après la série.",
                     ["glycogène", "phosphocréatine", "acide lactique"],
                     [("avant la série", "cyan", [g0, pc0, l0]), ("après la série", "orange", [g1, pc1, l1])],
                     "teneur", "mmol/kg", 100, [0, 20, 40, 60, 80, 100])
    return [f1, f2, f2b, f3]


def donnees(d):
    (g0, g1), (pc0, pc1), (l0, l1) = d["bio"]
    return ["Document 1, intensité (V) : amplitude (mm) — " + " ; ".join(f"{fr(i)} : {fr(a)}" for i, a in zip(d["I"], d["amp"])),
            "Document 2, amplitude des secousses n° 1 à 30 (mm) : " + " ; ".join(fr(a) for a in d["fat"]),
            f"1re secousse : amplitude {fr(d['a1'])} mm, relâchement {fr(d['rel1'])} s ; 30e secousse : amplitude {fr(d['a30'])} mm, relâchement {fr(d['rel30'])} s",
            f"Document 3 (mmol/kg), avant → après : glycogène {fr(g0)} → {fr(g1)} ; phosphocréatine {fr(pc0)} → {fr(pc1)} ; acide lactique {fr(l0)} → {fr(l1)}",
            f"pH des cellules musculaires : {f"{d['ph'][0]:.1f}".replace('.', ',')} avant, {f"{d['ph'][1]:.1f}".replace('.', ',')} après la série",
            "Le muscle est formé de nombreuses fibres qui n'ont pas toutes le même seuil d'excitation ; sa taille ne change pas au cours de l'expérience."]


T1 = "En exploitant le document 1, décrire l'évolution de l'amplitude de la réponse du muscle en fonction de l'intensité de l'excitation, puis déterminer le seuil d'excitation."
def T2(d):
    return f"Expliquer l'augmentation de l'amplitude entre {fr(d['seuil'])} V et {fr(d['imax'])} V, puis sa constance au-delà de {fr(d['imax'])} V."
T3 = "En exploitant le document 2, décrire l'évolution de l'amplitude des secousses et de la durée du relâchement au cours de la série, puis nommer le phénomène observé."
T4 = "Calculer le pourcentage p de diminution de l'amplitude entre la 1re et la 30e secousse."
T5 = "En exploitant le document 3 et vos connaissances, expliquer l'apparition du phénomène observé au cours de la série."


def R1(d):
    return (f"Pour une intensité inférieure à {fr(d['seuil'])} V, l'amplitude est nulle (excitations inefficaces). À partir de {fr(d['seuil'])} V, le muscle répond ({fr(d['amp'][d['I'].index(d['seuil'])])} mm) "
            f"et l'amplitude augmente avec l'intensité jusqu'à {fr(d['amax'])} mm à {fr(d['imax'])} V. Au-delà de {fr(d['imax'])} V, l'amplitude reste constante ({fr(d['amax'])} mm, amplitude maximale). "
            f"Seuil d'excitation : {fr(d['seuil'])} V.")
def R2(d):
    return (f"Le muscle est formé de nombreuses fibres aux seuils différents. Entre {fr(d['seuil'])} V et {fr(d['imax'])} V, plus l'intensité augmente, plus le nombre de fibres excitées augmente "
            f"(recrutement des fibres) : l'amplitude augmente. À partir de {fr(d['imax'])} V, toutes les fibres sont excitées : l'amplitude est maximale et reste constante. "
            "La taille du muscle ne change pas : c'est le nombre de fibres qui répondent qui varie.")
def R3(d):
    return (f"L'amplitude reste de {fr(d['a1'])} mm pendant les {mots(d['pn'])} premières secousses, puis diminue progressivement jusqu'à {fr(d['a30'])} mm à la 30e secousse ; "
            f"la durée du relâchement augmente de {fr(d['rel1'])} s à {fr(d['rel30'])} s. C'est la fatigue musculaire.")
def R4(d):
    return f"p = ({fr(d['a1'])} − {fr(d['a30'])})/{fr(d['a1'])} × 100 = {fr(d['a1'] - d['a30'])}/{fr(d['a1'])} × 100 = {fr(d['p'], 1)} %"
def R5(d):
    (g0, g1), (pc0, pc1), (l0, l1) = d["bio"]
    return (f"Après la série, le glycogène diminue ({fr(g0)} → {fr(g1)} mmol/kg), la phosphocréatine diminue ({fr(pc0)} → {fr(pc1)} mmol/kg) et l'acide lactique augmente "
            f"({fr(l0)} → {fr(l1)} mmol/kg) ; le pH baisse ({f"{d['ph'][0]:.1f}".replace('.', ',')} → {f"{d['ph'][1]:.1f}".replace('.', ',')}). La phosphocréatine diminue fortement et le glucose du glycogène est dégradé par la fermentation lactique, "
            "qui ne donne que 2 ATP par glucose et produit de l'acide lactique : l'acide lactique s'accumule et le pH baisse. Le muscle dispose de moins d'ATP → l'amplitude des secousses diminue "
            "et le relâchement s'allonge : c'est la fatigue musculaire.")


def C1(d):
    i0 = fr(d["seuil"])
    return correction([(f"1 : I < {i0} V : amplitude nulle (excitations inefficaces)", "l'amplitude nulle"),
                       (f"de {i0} V à {fr(d['imax'])} V : l'amplitude augmente jusqu'à {fr(d['amax'])} mm", "l'amplitude كتزاد"),
                       (f"au-delà de {fr(d['imax'])} V : amplitude constante ({fr(d['amax'])} mm)", "l'amplitude ثابتة"),
                       (f"seuil d'excitation : {i0} V", "le seuil")],
                      f"question un. قبل {dit(i0)} volt، l'amplitude nulle: les excitations inefficaces. من {dit(i0)} volt حتى {dit(fr(d['imax']))} volt، l'amplitude كتزاد، حتى {dit(d['amax'])} millimètres. "
                      f"من بعد {dit(fr(d['imax']))} volt، l'amplitude ثابتة. و le seuil هو {dit(i0)} volt.")
def C2(d):
    return correction([("2 : fibres aux seuils différents", "des fibres"),
                       ("l'intensité augmente → le nombre de fibres excitées augmente (recrutement) → l'amplitude augmente", "le recrutement"),
                       (f"à partir de {fr(d['imax'])} V : toutes les fibres répondent, amplitude maximale constante", "toutes les fibres"),
                       ("la taille du muscle ne change pas : c'est le nombre de fibres qui varie", "la taille ديال le muscle")],
                      "question deux. le muscle فيه بزاف ديال des fibres، و كل وحدة عندها le seuil ديالها. كل ما زادت l'intensité، كيزيد le nombre ديال les fibres اللي كيجاوبو: هادا هو le recrutement، و l'amplitude كتزاد. "
                      f"من {dit(fr(d['imax']))} volt، toutes les fibres كيجاوبو، و l'amplitude maximale. la taille ديال le muscle ما كتبدلش: اللي كيتبدل هو le nombre ديال les fibres.")
def C3(d):
    return correction([(f"3 : amplitude constante ({fr(d['a1'])} mm) pendant les {d['pn']} premières secousses", "les premières secousses"),
                       (f"puis diminue jusqu'à {fr(d['a30'])} mm (30e)", "كتنقص"),
                       (f"relâchement : {fr(d['rel1'])} s → {fr(d['rel30'])} s", "le relâchement كيطول"),
                       ("phénomène : la fatigue musculaire", "la fatigue musculaire")],
                      f"question trois. l'amplitude ثابتة، {dit(d['a1'])} millimètres، ف les premières secousses، من بعد كتنقص حتى {dit(fr(d['a30']))} millimètres ف la trentième. "
                      f"و le relâchement كيطول، من {dit(fr(d['rel1']))} حتى {dit(fr(d['rel30']))} seconde. هادي هي la fatigue musculaire.")
def C4(d):
    return correction([(f"4 : p = ({fr(d['a1'])} − {fr(d['a30'])})/{fr(d['a1'])} × 100", "p égale"), (f"p = {fr(d['p'], 1)} %", "pour cent")],
                      f"question quatre. p égale {dit(d['a1'])} moins {dit(fr(d['a30']))}، sur {dit(d['a1'])}، fois cent. p égale {dit(fr(d['p'], 1))} pour cent.")
def C5(d):
    (g0, g1), (pc0, pc1), (l0, l1) = d["bio"]
    return correction([(f"5 : glycogène {fr(g0)} → {fr(g1)} ; phosphocréatine {fr(pc0)} → {fr(pc1)} ; acide lactique {fr(l0)} → {fr(l1)} mmol/kg ; pH {f"{d['ph'][0]:.1f}".replace('.', ',')} → {f"{d['ph'][1]:.1f}".replace('.', ',')}", "le glycogène"),
                       ("phosphocréatine en forte baisse ; glucose dégradé par la fermentation lactique : 2 ATP par glucose", "la fermentation lactique"),
                       ("acide lactique accumulé, pH qui baisse", "l'acide lactique كيتجمع"),
                       ("→ moins d'ATP → amplitude diminue, relâchement plus long : fatigue", "إذن la fatigue")],
                      f"question cinq. le glycogène نقص من {dit(g0)} حتى {dit(g1)}، و la phosphocréatine من {dit(pc0)} حتى {dit(pc1)}، و l'acide lactique طلع من {dit(l0)} حتى {dit(l1)}. "
                      "la phosphocréatine كتنقص بزاف، و le glucose كيتحلل ب la fermentation lactique: غير deux ATP par glucose. و l'acide lactique كيتجمع، و le pH كيهبط. "
                      "le muscle عندو ATP قليل: l'amplitude كتنقص، و le relâchement كيطول. إذن la fatigue.")


CLAV1 = clavier(["amplitude nulle", "excitations inefficaces", "seuil d'excitation", "augmente", "reste constante", "amplitude maximale", "mm", "V"],
                ["diminue", "tétanos"])
CLAV2 = clavier(["nombreuses fibres", "seuils différents", "nombre de fibres excitées", "recrutement des fibres", "toutes les fibres", "amplitude maximale",
                 "taille du muscle constante", "donc"], ["la taille du muscle augmente", "fibres plus grosses"])
CLAV3 = clavier(["amplitude constante", "puis diminue", "durée du relâchement", "augmente", "1re secousse", "30e secousse", "fatigue musculaire", "mm", "s"],
                ["tétanos parfait", "amplitude augmente"])
def CLAV4(d):
    return clavier(["p =", "1re secousse", "30e secousse", "−", "/", "× 100", "%", "="],
                   [f"({fr(d['a1'])} − {fr(d['a30'])})/{fr(d['a30'])}", f"{fr(d['a30'])}/{fr(d['a1'])} × 100"])
CLAV5 = clavier(["glycogène diminue", "phosphocréatine diminue", "acide lactique augmente", "pH baisse", "fermentation lactique", "2 ATP par glucose",
                 "moins d'ATP", "→", "fatigue musculaire"], ["respiration augmente", "38 ATP", "manque de Ca²⁺"])

EX = {
  "id": "svt_ex_ch2_sommation_2", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "role_muscle_strie_squelettique", "cours": "svt_ch2_role_muscle_strie_squelettique",
  "titre": "Plus fort, puis plus longtemps : recrutement des fibres et fatigue du muscle", "niveau": "moyen", "duree_min": 30,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Décrire la réponse du muscle à des intensités croissantes et déterminer le seuil", "Expliquer la réponse par le recrutement des fibres",
                  "Décrire et nommer la fatigue musculaire", "Calculer un pourcentage de diminution", "Expliquer la fatigue à partir d'un document"],
  "enonce": {
    "intro": ("On relie le muscle gastrocnémien d'une grenouille à un myographe. Expérience 1 : on lui applique des excitations isolées d'intensité croissante (document 1). "
              f"Expérience 2 : on lui applique 30 excitations de même intensité ({fr(A['imax'])} V), à raison d'une par seconde ; le document 2 donne l'amplitude de chaque secousse "
              "et compare la 1re et la 30e. Le document 3 compare les teneurs du muscle (isolé, donc mal approvisionné en dioxygène) en glycogène, phosphocréatine et acide lactique avant et après cette série."),
    "intro_dit": ("نقراو l'énoncé. le muscle ديال la grenouille مربوط ب un myographe. التجربة اللولة: des excitations isolées، و l'intensité كتزاد: le document un. "
                  "التجربة الثانية: trente excitations ب نفس l'intensité، وحدة ف كل seconde. le document deux فيه l'amplitude ديال كل secousse. "
                  "و le document trois كيقارن، ف هاد le muscle المعزول اللي فيه شوية ديال le dioxygène، le glycogène، la phosphocréatine، و l'acide lactique، قبل و من بعد la série."),
    "figures": figs(A),
    "donnees": donnees(A),
    "questions": [
      Q("1", 1, T1, "question un: استعمل le document un، و وصف كيفاش كتتبدل l'amplitude مع l'intensité، و من بعد حدد le seuil d'excitation.", phrase(R1(A)), CLAV1,
        [aide("Découpe la courbe en trois parties : où l'amplitude est-elle nulle, où augmente-t-elle, où reste-t-elle la même ?",
              "قسم la courbe على trois parties: فين l'amplitude nulle، فين كتزاد، و فين ثابتة؟"),
         aide("Pour chaque partie, donne les intensités (V) et les amplitudes (mm). Le seuil est la plus petite intensité qui donne une réponse.",
              "ف كل partie، عطي l'intensité و l'amplitude. le seuil هو أصغر intensité اللي كتعطي réponse.")],
        C1(A), "ex_s1", "fa_s1"),
      Q("2", 0.75, T2(A), "question deux: فسر علاش l'amplitude كتزاد بين le seuil و l'intensité maximale، و علاش كتبقى ثابتة من بعد.", phrase(R2(A)), CLAV2,
        [aide("La taille du muscle change-t-elle ? Relis la dernière donnée : de quoi est fait le muscle ?", "واش la taille ديال le muscle كتبدل؟ عاود قرا آخر donnée: le muscle فيه شنو؟"),
         aide("Plus l'intensité est grande, plus elle dépasse le seuil de fibres… Que se passe-t-il quand toutes ont répondu ?",
              "كل ما كبرات l'intensité، كتفوت le seuil ديال fibres كثر. و ملي كيجاوبو كاملين، شنو كيوقع؟")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 0.75, T3, "question trois: استعمل le document deux، و وصف l'amplitude و la durée du relâchement ف la série، و سمي هاد الظاهرة.", phrase(R3(A)), CLAV3,
        [aide("Lis les premiers points, puis les derniers : l'amplitude reste-t-elle la même tout le long ?", "قرا les premiers points، و من بعد اللي ف اللخر: واش l'amplitude بقات بحال بحال؟"),
         aide("Compare aussi la durée du relâchement de la 1re et de la 30e secousse dans le tableau. Quel nom le cours donne-t-il à ces deux signes ?",
              "قارن حتى la durée du relâchement ديال la première و la trentième. شنو السمية ديال هاد جوج علامات ف الدرس؟")],
        C3(A), "ex_s3", "fa_s3"),
      Q("4", 0.5, T4, "question quatre: حسب p، le pourcentage ديال النقص ديال l'amplitude، بين la première و la trentième secousse.",
        valeur("p", A["p"], "%", R4(A), 0.01), CLAV4(A),
        [aide("La diminution est la différence entre l'amplitude de la 1re et celle de la 30e.", "النقص هو الفرق بين l'amplitude ديال la première و ديال la trentième."),
         aide("Divise cette diminution par l'amplitude de départ, puis multiplie par 100.", "قسم هاد النقص على l'amplitude ديال البداية، و ضرب ف cent.")],
        C4(A), "ex_s4", "fa_s4"),
      Q("5", 1, T5, "question cinq: استعمل le document trois و المعلومات ديالك، و فسر علاش بانت هاد الظاهرة ف la série.", phrase(R5(A)), CLAV5,
        [aide("Pour chaque substance du document 3, dis si elle augmente ou diminue, avec les valeurs. Regarde aussi le pH.",
              "لكل substance ف le document trois، قول واش طلعات ولا نقصات، مع les valeurs. و شوف حتى le pH."),
         aide("Glycogène consommé et acide lactique produit : quelle voie régénère l'ATP ? Combien d'ATP par glucose ? Enchaîne avec des flèches jusqu'à l'amplitude.",
              "le glycogène تستهلك و l'acide lactique تكون: شمن voie؟ شحال من ATP par glucose؟ ربط ب des flèches حتى ل l'amplitude.")],
        C5(A), "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : trois parties dans la courbe", f"Nulle avant {fr(A['seuil'])} V, croissante jusqu'à {fr(A['imax'])} V, constante après.", INT, "Des excitations d'intensité croissante",
      "شوف l'exemple ديال الدرس. un، deux و trois millivolts: tracés plats، les excitations inefficaces. ف quatre millivolts، أول réponse صغيرة: هادا هو le seuil. "
      "من بعد، les réponses كيكبرو. ف neuf millivolts، l'amplitude maximale. و من بعد، نفس الطول. "
      f"ف التمرين ديالنا، نفس الأجزاء: le seuil {dit(fr(A['seuil']))} volt، و l'amplitude maximale {dit(A['amax'])} millimètres من {dit(fr(A['imax']))} volt.",
      [("excitations inefficaces", "les excitations inefficaces"), ("seuil : première réponse", "هادا هو le seuil"), ("puis constante", "نفس الطول")],
      [{"mot": "شوف l'exemple", "commande": "play_until", "parametres": {"moment": "inefficace"}},
       {"mot": "les excitations inefficaces", "cible": "centre:0"},
       {"mot": "هادا هو le seuil", "commande": "play_until", "parametres": {"moment": "seuil"}},
       {"mot": "هادا هو le seuil", "cible": "centre:1"},
       {"mot": "les réponses كيكبرو", "commande": "play_until", "parametres": {"moment": "recrutement"}},
       {"mot": "l'amplitude maximale. و", "commande": "play_until", "parametres": {"moment": "amplitude_max"}},
       {"mot": "نفس الطول", "commande": "play_until", "parametres": {"moment": "au_dela"}},
       {"mot": "نفس الطول", "cible": "centre:2"}]),
    diapo_sim("ex_s2", "Question 2 : le recrutement des fibres", "Plus d'intensité → plus de fibres excitées ; toutes excitées → maximum.", INT, "Les fibres excitées s'allument une à une",
      "شوف les fibres. كل ما زادت l'intensité، fibres جداد كيجاوبو: هادا le recrutement. ملي كيجاوبو toutes les fibres، l'amplitude maximale، و ما بقاش اللي يتزاد. "
      "le muscle ما كبرش: غير le nombre ديال les fibres اللي تبدل.",
      [("intensité ↑ → nombre de fibres excitées ↑", "هادا le recrutement"), ("toutes les fibres : maximum", "toutes les fibres"), ("taille du muscle constante", "le muscle ما كبرش")],
      [{"mot": "شوف les fibres", "commande": "play_until", "parametres": {"moment": "seuil"}},
       {"mot": "هادا le recrutement", "commande": "play_until", "parametres": {"moment": "recrutement"}},
       {"mot": "هادا le recrutement", "cible": "centre:0"},
       {"mot": "toutes les fibres", "commande": "play_until", "parametres": {"moment": "amplitude_max"}},
       {"mot": "toutes les fibres", "cible": "centre:1"},
       {"mot": "le muscle ما كبرش", "cible": "centre:2"}]),
    diapo_sim("ex_s3", "Question 3 : la fatigue se voit", "L'amplitude diminue, le relâchement s'allonge : fatigue musculaire.", FAT, "Une longue série de secousses isolées",
      "شوف هاد la série ديال الدرس. ف البداية، كاع les secousses vingt millimètres. من بعد، la fatigue كتبان: les secousses كيقصرو. "
      "ف الأخير، l'amplitude صغيرة بزاف، و le relâchement طويل. قارن la première و la trentième: vingt millimètres و huit millimètres، و le relâchement من zéro virgule zéro cinq حتى zéro virgule treize seconde. "
      "هادي la fatigue musculaire.",
      [("amplitude diminue", "les secousses كيقصرو"), ("relâchement plus long", "le relâchement طويل"), ("fatigue musculaire", "هادي la fatigue musculaire")],
      [{"mot": "ف البداية", "commande": "play_until", "parametres": {"moment": "debut"}},
       {"mot": "la fatigue كتبان", "commande": "play_until", "parametres": {"moment": "fatigue_visible"}},
       {"mot": "les secousses كيقصرو", "cible": "centre:0"},
       {"mot": "ف الأخير", "commande": "play_until", "parametres": {"moment": "fatigue_forte"}},
       {"mot": "le relâchement طويل", "cible": "centre:1"},
       {"mot": "قارن la première", "commande": "play_until", "parametres": {"moment": "comparaison"}},
       {"mot": "هادي la fatigue musculaire", "cible": "centre:2"}]),
    diapo_sim("ex_s4", "Question 4 : le pourcentage de diminution", R4(A), FAT, "La 1re et la 30e secousse, à la même échelle",
      "ف المثال ديال الدرس: vingt moins huit، douze. douze sur vingt، fois cent: soixante pour cent. "
      f"ف التمرين ديالنا: {dit(A['a1'])} moins {dit(A['a30'])}، {dit(A['a1'] - A['a30'])}. {dit(A['a1'] - A['a30'])} sur {dit(A['a1'])}، fois cent: {dit(fr(A['p'], 1))} pour cent.",
      [("p = (A₁ − A₃₀)/A₁ × 100", "fois cent: soixante"), (f"p = {fr(A['p'], 1)} %", "ف التمرين ديالنا")],
      [{"mot": "ف المثال ديال الدرس", "commande": "play_until", "parametres": {"moment": "comparaison"}},
       {"mot": "fois cent: soixante", "cible": "centre:0"},
       {"mot": "ف التمرين ديالنا", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : pourquoi le muscle se fatigue", "Phosphocréatine en forte baisse, fermentation lactique (2 ATP), acide lactique accumulé → moins d'ATP.", VOIES, "Les voies de régénération de l'ATP pendant l'effort",
      "شوف. ف البداية، la phosphocréatine كتهبط: هي اللي كتجدد l'ATP بزربة، و كتنقص بزاف. من بعد، l'acide lactique كيطلع: la fermentation lactique خدات البلاصة. "
      "هاد la voie كتعطي غير deux ATP par glucose، و l'acide lactique كيتجمع، و le pH كيهبط. إذن ATP قليل، و l'amplitude كتنقص: la fatigue.",
      [("phosphocréatine en forte baisse", "la phosphocréatine كتهبط"), ("fermentation lactique : 2 ATP par glucose", "la fermentation lactique خدات البلاصة"), ("moins d'ATP → fatigue", "إذن ATP قليل")],
      [{"mot": "la phosphocréatine كتهبط", "commande": "play_until", "parametres": {"moment": "phosphocreatine"}},
       {"mot": "la phosphocréatine كتهبط", "cible": "centre:0"},
       {"mot": "l'acide lactique كيطلع", "commande": "play_until", "parametres": {"moment": "fermentation_lactique"}},
       {"mot": "la fermentation lactique خدات البلاصة", "cible": "centre:1"},
       {"mot": "إذن ATP قليل", "cible": "centre:2"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : le seuil", "سؤال ساهل على le seuil.", "Aucune réponse à 1 V, une petite réponse à 1,5 V. Le seuil d'excitation est…",
      ["1 V", "1,5 V", "l'intensité qui donne l'amplitude maximale"], 1, {
        "1": {"juste": rep("برافو! le seuil هو أصغر intensité اللي كتعطي réponse: un virgule cinq volt.", "Juste : le seuil est la plus petite intensité efficace, 1,5 V.")},
        "0": {"1": rep("ف un volt ما كاين حتى réponse: هادي inefficace. عاود اختار.", "À 1 V il n'y a pas de réponse : l'excitation est inefficace. Réessaie."),
              "2": rep("الجواب: un virgule cinq volt.", "Réponse : 1,5 V.")},
        "2": {"1": rep("لا، le seuil هو أول réponse، ماشي la réponse الكبيرة. عاود اختار.", "Non : le seuil est la première réponse, pas la plus grande. Réessaie."),
              "2": rep("الجواب: un virgule cinq volt، أول réponse.", "Réponse : 1,5 V, la première réponse.")}},
      "شنو هو le seuil؟"),
    qcm_facile("fa_s2", "Plus facile : ce qui change", "سؤال ساهل على le recrutement.", "Quand l'intensité augmente au-dessus du seuil, ce qui augmente, c'est…",
      ["la taille du muscle", "le nombre de fibres excitées", "la taille de chaque fibre"], 1, {
        "1": {"juste": rep("برافو! le nombre ديال les fibres اللي كيجاوبو: le recrutement.", "Juste : le nombre de fibres excitées augmente : c'est le recrutement.")},
        "0": {"1": rep("لا، la taille ديال le muscle ثابتة. عاود اختار.", "Non : la taille du muscle ne change pas. Réessaie."),
              "2": rep("الجواب: le nombre ديال les fibres excitées.", "Réponse : le nombre de fibres excitées.")},
        "2": {"1": rep("لا، الحجم ديال les fibres ما كيتبدلش. عاود اختار.", "Non : les fibres ne grossissent pas. Réessaie."),
              "2": rep("الجواب: le nombre ديال les fibres excitées.", "Réponse : le nombre de fibres excitées.")}},
      "شنو اللي كيتزاد ملي كتزاد l'intensité؟"),
    vf_facile("fa_s3", "Plus facile : les signes de la fatigue", "سؤال ساهل: صحيح ولا خطأ.", "Une longue série de secousses isolées.", [
        ("Avec la fatigue, l'amplitude des secousses diminue.", True, "Vrai : c'est le premier signe de la fatigue."),
        ("Avec la fatigue, le relâchement devient plus court.", False, "Faux : il s'allonge."),
        ("La fatigue apparaît dès la première secousse.", False, "Faux : les premières secousses gardent la même amplitude."),
        ("Une amplitude qui augmente est un signe de fatigue.", False, "Faux : c'est l'inverse de la fatigue.")]),
    qcm_facile("fa_s4", "Plus facile : le pourcentage", "نتمرنو على le pourcentage.", "L'amplitude passe de 20 mm à 15 mm. Le pourcentage de diminution est…",
      ["5 %", "25 %", "75 %"], 1, {
        "1": {"juste": rep("برافو! cinq sur vingt، fois cent، vingt-cinq pour cent.", "Juste : 5/20 × 100 = 25 %.")},
        "0": {"1": rep("cinq هي la diminution ب les millimètres. قسمها على vingt و ضرب ف cent. عاود اختار.", "5 est la diminution en mm : divise par 20 et multiplie par 100. Réessaie."),
              "2": rep("الجواب: vingt-cinq pour cent.", "Réponse : 25 %.")},
        "2": {"1": rep("هادا هو اللي بقى، ماشي اللي نقص. عاود اختار.", "C'est ce qui reste, pas ce qui a diminué. Réessaie."),
              "2": rep("الجواب: vingt-cinq pour cent.", "Réponse : 25 %.")}},
      "من vingt حتى quinze millimètres: شحال le pourcentage؟"),
    assoc_facile("fa_s5", "Plus facile : la chaîne de la fatigue", "نرتبو les causes ديال la fatigue.",
      "Relie chaque observation à ce qu'elle signifie.", "Relie chaque observation à son explication.",
      [("1", "le glycogène diminue"), ("2", "l'acide lactique augmente"), ("3", "le pH baisse")],
      [("a", "le glucose est dégradé"), ("b", "la fermentation lactique fonctionne"), ("c", "l'acide lactique s'accumule")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : le glycogène fournit le glucose dégradé.", "برافو: le glycogène كيعطي le glucose."),
       "1-b": (False, "Le glycogène renseigne sur le glucose consommé ; c'est l'acide lactique qui signe la fermentation.", "لا، l'acide lactique هو اللي كيبين la fermentation."),
       "1-c": (False, "Le glycogène n'est pas un acide.", "لا، le glycogène ماشي acide."),
       "2-a": (False, "L'acide lactique est un produit : il signe une voie précise.", "لا، l'acide lactique كيبين voie محددة."),
       "2-b": (True, "Oui : l'acide lactique est le produit de la fermentation lactique.", "برافو: l'acide lactique جاي من la fermentation lactique."),
       "2-c": (False, "Il augmente, oui, mais ce qui le montre, c'est la fermentation lactique.", "لا، هو جاي من la fermentation lactique."),
       "3-a": (False, "Le pH baisse à cause d'un acide.", "لا، le pH كيهبط بسبب acide."),
       "3-b": (False, "Le pH baisse parce que l'acide lactique s'accumule.", "لا، بسبب l'acide lactique اللي كيتجمع."),
       "3-c": (True, "Oui : l'acide lactique accumulé fait baisser le pH.", "برافو: l'acide lactique كيتجمع و le pH كيهبط.")},
      ("(1 ; a) (2 ; b) (3 ; c) : glucose dégradé par fermentation lactique, acide lactique accumulé.", "le glucose كيتحلل، la fermentation lactique، و l'acide lactique كيتجمع.")),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch2_sommation_2_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("On relie un autre muscle de grenouille à un myographe. Expérience 1 : excitations isolées d'intensité croissante (document 1). "
                f"Expérience 2 : 30 excitations de même intensité ({fr(B['imax'])} V), une par seconde (document 2). Le document 3 compare les teneurs du muscle (isolé, donc mal approvisionné en dioxygène) avant et après cette série."),
      "intro_dit": "نفس التمرين، ب muscle آخر و valeurs أخرى.",
      "figures": figs(B),
      "donnees": donnees(B),
      "questions": [
        QS("1", 1, T1, phrase(R1(B)), CLAV1, C1(B)),
        QS("2", 0.75, T2(B), phrase(R2(B)), CLAV2, C2(B)),
        QS("3", 0.75, T3, phrase(R3(B)), CLAV3, C3(B)),
        QS("4", 0.5, T4, valeur("p", B["p"], "%", R4(B), 0.01), CLAV4(B), C4(B)),
        QS("5", 1, T5, phrase(R5(B)), CLAV5, C5(B)),
      ]}}
}
ecrire(EX)
