# Correctif de l'agent 6 : énoncés du national (voix ≤ 900 caractères, pointage sur la feuille), national 2021 N joué
# (national.html : moments « cherche », « t_demi », « v1 »), ci_bl_fiche et ci_r2_unites raccourcis.
import os, sys, copy
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'a6'))
from enonces import E  # noqa: E402


def pc(mot, moment):
    return {'mot': mot, 'commande': 'play_until', 'parametres': {'moment': moment}}


def rp(mot, repere):
    return {'mot': mot, 'repere': repere}


def inserer_apres_mot(pointage, mot_ref, nouveaux):
    """Insère `nouveaux` juste après la DERNIÈRE entrée dont le mot est `mot_ref`."""
    i = max(k for k, p in enumerate(pointage) if p.get('mot') == mot_ref)
    pointage[i + 1:i + 1] = nouveaux


def inserer_avant_mot(pointage, mot_ref, nouveaux):
    i = min(k for k, p in enumerate(pointage) if p.get('mot') == mot_ref)
    pointage[i:i] = nouveaux


N6B_M = (
    "السؤال deux point un و deux point deux. فالسؤال اللول لقينا x f égale dix puissance moins trois mole. "
    "ها le montage: le conductimètre فالخليط، و le chronomètre كيبدا. "
    "ف كل date، sigma ديال l'écran كتطير ل le tableau، ومن تما ل le graphe. sigma كتنقص: les ions hydroxyde كيمشيو. "
    "و la courbe ديال le sujet دايزة من les points. "
    "شنو كنقلبو عليه؟ t un demi. "
    "السؤال deux point un، la définition: t un demi، هو الوقت اللي فيه x كتوصل ل x f sur deux، يعني cinq fois dix puissance moins quatre mole. "
    "السؤال deux point deux: شحال كتكون sigma ف هاد الوقت؟ قلب عليها بوحدك قبل ما نكتبوها. "
    "كنعوضو x ف la relation: sigma un demi égale zéro virgule vingt-cinq، moins cent soixante fois cinq fois dix puissance moins quatre، يعني zéro virgule dix-sept siemens par mètre. "
    "دابا نقراو على la courbe: من zéro virgule dix-sept حتى la courbe، ومن تما ل l'axe ديال الوقت. شحال لقيتي؟ "
    "t un demi égale quatre minutes."
)
N6B_F = (
    "Questions deux point un et deux point deux. À la question un, on a trouvé x f égale dix puissance moins trois mole. "
    "Voici le montage : le conductimètre dans le mélange, et le chronomètre qui part de zéro. "
    "À chaque date, sigma lue sur l'écran vole vers le tableau, puis de là vers le graphe. Sigma diminue : les ions hydroxyde disparaissent. "
    "Et la courbe du sujet passe par les points. "
    "Que cherche-t-on ? t un demi. "
    "Question deux point un, la définition : t un demi, c'est la durée au bout de laquelle x atteint x f sur deux, c'est-à-dire cinq fois dix puissance moins quatre mole. "
    "Question deux point deux : combien vaut sigma à cet instant ? Cherche-la toi-même avant qu'on l'écrive. "
    "On remplace x dans la relation : sigma un demi égale zéro virgule vingt-cinq, moins cent soixante fois cinq fois dix puissance moins quatre, c'est-à-dire zéro virgule dix-sept siemens par mètre. "
    "Maintenant on lit sur la courbe : depuis zéro virgule dix-sept jusqu'à la courbe, puis jusqu'à l'axe du temps. Qu'as-tu trouvé ? "
    "t un demi égale quatre minutes."
)


def apply(deck, S, inserer_avant, inserer_apres):
    # ── A. Les énoncés : contexte en une phrase de darija, données utiles, questions mot pour mot ; ≤ 900 caractères.
    for i, (m, f, pointage) in E.items():
        d = S[i]
        d['speech_text'] = {**d['speech_text'], 'mixed': m, 'fr': f}
        d['concentration']['pointage'] = copy.deepcopy(pointage)

    # ── C. Deux voix à peine trop longues : une tournure redondante en moins.
    d = S['ci_bl_fiche']
    d['speech_text']['mixed'] = d['speech_text']['mixed'].replace('هادشي اللي خاصك تحفظ، bloc ب bloc.', 'هادشي اللي خاصك تحفظ.').replace('الما بارد بزاف كيبلوكي', 'الما بارد كيبلوكي')
    d['speech_text']['fr'] = d['speech_text']['fr'].replace("Voilà ce qu'il faut retenir, bloc par bloc.", "Voilà ce qu'il faut retenir.")
    d = S['ci_r2_unites']
    d['speech_text']['mixed'] = d['speech_text']['mixed'].replace('و lambda بزاف ديال المرات معطي', 'و lambda غالبا معطي')

    # ── B. National 2021 N joué (national.html) ─────────────────────────────────────────────────────────────────
    # q1 (texte inchangé) : « ce qu'on cherche » au mot de la question, avant le résultat.
    d = S['ci_n6a_tableau']
    c = d['concentration']
    inserer_apres_mot(c['pointage'], "l'état final: كنبدلو x", [pc('دابا سؤال: شكون هو le réactif limitant؟', 'cherche'), rp('دابا سؤال: شكون هو le réactif limitant؟', 'cherche')])
    d['visual']['caption'] = 'National 2021 N, question 1 : le bécher et l’ester versé, puis le tableau d’avancement ligne par ligne'
    d['visual']['alt'] = ('Un bécher étiqueté « Na⁺ + HO⁻, soude » où un flacon « ester » se penche et verse ; un chronomètre de laboratoire part de zéro ; '
                          'à droite, l’équation et le tableau d’avancement qui s’écrit ligne par ligne ; puis « ? » sur les colonnes des réactifs et « x_f = ? », '
                          'enfin la colonne HO⁻ entourée et x_f = 10⁻³ mol')

    # q2 (texte réécrit, 976 → moins de 900 caractères) : la manipulation, la mesure qui vole, ce qu'on cherche, l'élève cherche avant le résultat.
    d = S['ci_n6b_demi']
    d['speech_text'] = {**d['speech_text'], 'mixed': N6B_M, 'fr': N6B_F}
    c = d['concentration']
    c['pointage'] = [
        rp('فالسؤال اللول لقينا', 'rappel'),
        pc('ها le montage', 'montage'), rp('ها le montage', 'conductimetre'),
        rp('و le chronomètre كيبدا', 'chronometre'),
        pc('ف كل date', 'mesures'), rp('ف كل date', 'conductimetre'),
        rp('كتطير ل le tableau', 'tableau'), rp('ومن تما ل le graphe', 'courbe'),
        pc('و la courbe ديال le sujet', 'courbe'),
        pc('شنو كنقلبو عليه؟', 'cherche'), rp('شنو كنقلبو عليه؟', 'cherche'),
        pc('la définition: t un demi', 'definition'), rp('يعني cinq fois dix puissance moins quatre', 'rappel'),
        pc('كنعوضو x ف la relation', 'sigma_demi'), rp('كنعوضو x ف la relation', 'sigma_demi'),
        pc('دابا نقراو على la courbe', 'lecture'), rp('دابا نقراو على la courbe', 'lecture'),
        pc('t un demi égale quatre minutes', 't_demi'), rp('t un demi égale quatre minutes', 't_demi'),
    ]
    c['centre'] = [
        {'texte': 'x(t₁/₂) = x_f/2 = 5·10⁻⁴ mol', 'mot': 'يعني cinq fois dix puissance moins quatre', 'repere': 'rappel'},
        {'texte': 'σ₁/₂ = 0,25 − 160 × 5·10⁻⁴ = 0,17 S·m⁻¹', 'mot': 'كنعوضو x ف la relation', 'repere': 'sigma_demi'},
        {'texte': 't₁/₂ = 4 min', 'mot': 't un demi égale quatre minutes', 'repere': 't_demi'},
    ]
    c['observation']['apres_mot'] = 'قلب عليها بوحدك قبل ما نكتبوها.'
    d['visual']['caption'] = 'National 2021 N, questions 2.1 et 2.2 : le conductimètre lit σ, chaque valeur vole vers le tableau puis le graphe ; puis t₁/₂'
    d['visual']['alt'] = ('Un bécher étiqueté « mélange » avec la cellule du conductimètre à afficheur dont la valeur défile, un chronomètre de laboratoire qui tourne ; '
                          'à chaque date la valeur lue vole de l’écran vers sa case du tableau t, σ puis vers son point du graphe σ(t) ; la courbe passe par les points ; '
                          'puis le montage s’efface, « 2.2 : t₁/₂ = ? », la définition x = x_f/2, σ₁/₂ = 0,17 S·m⁻¹ et la lecture t₁/₂ = 4 min')
    d['screen_content']['bullets'][1] = 'Le conductimètre lit σ à chaque date ; chaque valeur vole vers le tableau, puis vers le graphe σ(t).'

    # q3 (texte inchangé) : « ce qu'on cherche » (v = ? × dσ/dt) dès le numéro de la question.
    c = S['ci_n6c_montrer']['concentration']
    inserer_avant_mot(c['pointage'], 'السؤال deux point trois', [pc('السؤال deux point trois', 'cherche'), rp('السؤال deux point trois', 'cherche')])
    inserer_apres_mot(c['pointage'], 'شوف deux barres', [rp('sigma كتنقص', 'conductimetre')])

    # q4 (texte inchangé) : « v₁ = ? » d'abord ; l'application numérique puis le résultat, chacun à son mot.
    d = S['ci_n6d_vitesse']
    c = d['concentration']
    inserer_avant_mot(c['pointage'], 'السؤال deux point quatre', [pc('السؤال deux point quatre', 'cherche'), rp('السؤال deux point quatre', 'cherche')])
    c['pointage'] += [pc('le résultat: v un égale', 'v1'), rp('le résultat: v un égale', 'v1')]
    c['centre'][-1]['repere'] = 'v1'
