"""Agent 5 — réponses aux questions du national jouées sur la figure du sujet (figures.html).
Une diapositive par question du sujet ; l'élève cherche le résultat avant qu'on l'écrive ; les résultats des questions
posées à l'élève (p6, n1, n7) sont rejoués après sa réponse (apres_reponse)."""
import os, sys, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a5_textes import T

FIG = '/media/simulations/chimie/cinetique-tableau/figures.html?fig='


def P(*items):
    """items : (mot, moment, repere) ; moment → play_until ; repere → baguette (repere=True : même nom que le moment)."""
    out = []
    for mot, mom, rep in items:
        if mom:
            out.append({'mot': mot, 'commande': 'play_until', 'parametres': {'moment': mom}})
        r = mom if rep is True else rep
        if r:
            out.append({'mot': mot, 'repere': r})
    return out


def texte(d, cle):
    d['speech_text'] = {'fr': T[cle]['fr'], 'mixed': T[cle]['mixed']}


def nouvelle(id_, modele, titre, url, caption, alt, lead, bullets, trace, cahier, pointage, cle=None):
    d = {
        'id': id_, 'slide_type': modele.get('slide_type', 'evaluation'), 'title': titre,
        'screen_content': {'lead': lead, 'bullets': bullets, 'student_trace': trace},
        'visual': {'kind': 'simulation', 'url': url, 'caption': caption, 'alt': alt},
        'speech_text': {'fr': T[cle or id_]['fr'], 'mixed': T[cle or id_]['mixed']},
        'concentration': {'demarrer': 'reset', 'pointage': pointage, 'cahier': cahier},
        'competence_ids': list(modele['competence_ids']),
    }
    return d


def maj(d, titre=None, url=None, caption=None, alt=None, lead=None, bullets=None, trace=None, cahier=None, pointage=None):
    if titre: d['title'] = titre
    v = d['visual']
    if url: v['url'] = url
    if caption: v['caption'] = caption
    if alt: v['alt'] = alt
    sc = d['screen_content']
    if lead is not None: sc['lead'] = lead
    if bullets is not None: sc['bullets'] = bullets
    if trace is not None: sc['student_trace'] = trace
    c = d['concentration']
    if cahier is not None: c['cahier'] = cahier
    if pointage is not None: c['pointage'] = pointage
    c.pop('centre', None)          # la démonstration s'écrit dans la colonne de la figure (plus de cartes en double)


def apply(deck, S, inserer_avant, inserer_apres):
    # ── National 2016 R : 2.3.1 (nouvelle) puis 2.3.2 (ci_p4_2016R) ──────────────────────────────────
    o = S['ci_p4_2016R']
    n = nouvelle('ci_p4_sigma', o, '2.3.1 : σ₁/₂ par la relation du sujet — National 2016 R, exercice 1',
        FIG + 'fig_2016R', 'National 2016 R : le conductimètre, puis σ (mS·m⁻¹) en fonction de t (min) ; 2.3.1 écrit à côté',
        'Le conductimètre du sujet (cellule dans le mélange, afficheur qui défile), puis la figure σ(t) du sujet de 250 à 90 mS·m⁻¹ avec la tangente (T), et à droite les lignes de la question 2.3.1 jusqu’à σ₁/₂ = 170 mS·m⁻¹',
        'La courbe σ(t) du sujet et la relation donnée : 2.3.1.',
        ['2016 R : réaction d’un ester avec les ions HO⁻, suivie par conductimétrie ; figure σ(t) en mS·m⁻¹ (de 250 à environ 90), tangente (T) à l’origine.',
         '2.3.1 : relation donnée x = −6,3·10⁻³·σ + 1,57·10⁻³ (σ en S·m⁻¹, x en mol) ; x = x_max/2 = 5·10⁻⁴ mol (x_max = 1,0·10⁻³ mol).',
         '2.3.1 : σ = (1,57·10⁻³ − x)/(6,3·10⁻³) ; σ₁/₂ = 1,07·10⁻³/(6,3·10⁻³) = 0,170 S·m⁻¹ = 170 mS·m⁻¹.'],
        '2016 R, exercice 1 — 2.3.1 : x = −6,3·10⁻³·σ + 1,57·10⁻³ (σ en S·m⁻¹) ; x = x_max/2 = 5·10⁻⁴ mol ; σ = (1,57·10⁻³ − x)/(6,3·10⁻³) = (1,57·10⁻³ − 5·10⁻⁴)/(6,3·10⁻³) = 1,07·10⁻³/(6,3·10⁻³) = 0,170 S·m⁻¹ = 170 mS·m⁻¹.',
        '2.3.1 : x = x_max/2 = 5·10⁻⁴ mol dans la relation du sujet → σ₁/₂ = 0,170 S·m⁻¹ = 170 mS·m⁻¹.',
        P(("شوف le conductimètre", 'montage', True), ("شوف les axes", 'axes', None), ("l'axe vertical", None, 'axe_y'),
          ("و l'axe horizontal", None, 'axe_t'), ("la courbe كتهبط", 'courbe', True), ("و la tangente غادي", 'tangente', True),
          ("le sujet كيعطينا", 'relation', True), ("x max égale un fois", 'x_demi', True), ("كنعزلو sigma", 'isole', True),
          ("le résultat: sigma égale", 'demi', True)))
    inserer_avant('ci_p4_enonce_p2', n)
    texte(o, 'ci_p4_2016R')
    maj(o, titre='2.3.2 : la date lue sur la courbe σ(t) du sujet — National 2016 R, exercice 1',
        url=FIG + 'fig_2016R&depart=demi',
        caption='National 2016 R : de σ = 170 mS·m⁻¹ à la date, graduations comptées une à une',
        alt='La figure σ(t) du sujet : de 170 mS·m⁻¹ sur l’axe jusqu’à la courbe, puis vers l’axe des temps, les graduations de 15 min allumées une à une, t ≈ 17 min écrit à la fin',
        lead='2.3.2 : la date où σ = 170 mS·m⁻¹.',
        bullets=['2.3.2 : on part de σ₁/₂ = 170 mS·m⁻¹ (= 0,170 S·m⁻¹, calculé en 2.3.1), jusqu’à la courbe, puis vers l’axe des temps.',
                 'Une graduation de l’axe des temps = 15 min : la date tombe un peu après 15 min : t₁/₂ ≈ 17 min (vu à la séance 4).',
                 '⚠ σ lue en mS·m⁻¹ sur la figure, à passer en S·m⁻¹ dans la relation.'],
        trace='2016 R — 2.3.2 : σ = 170 mS·m⁻¹ lu sur σ(t) → t₁/₂ ≈ 17 min (une graduation = 15 min).',
        cahier='2.3.2 : σ₁/₂ = 170 mS·m⁻¹ → date lue sur σ(t) : t₁/₂ ≈ 17 min.\nAttention : σ lue en mS·m⁻¹, à convertir en S·m⁻¹.',
        pointage=P(("السؤال deux point trois point deux", None, 'question'), ("انطلق من cent soixante-dix", None, 'demi'),
                   ("نزل عموديا", 'cherche_t', True), ("عد les graduations", 'compte_t', True), ("t égale dix-sept minutes", 'lecture', True)))

    # ── National 2024 N : la question posée (axes, x_f) puis 2 (t₁/₂) ─────────────────────────────────
    o = S['ci_p6_2024N']
    texte(o, 'ci_p6_2024N')
    maj(o, titre='2 : d’abord les axes et x_f — National 2024 N, exercice 1, partie 1',
        caption='National 2024 N : le dosage, puis x (mmol) en fonction de t ; le palier à lire',
        alt='Le dosage du jus d’orange (burette, bécher sur l’agitateur), puis la figure x(t) du sujet : x en mmol, t sur l’axe horizontal, le palier montré en pointillés avec un « ? » sur l’axe ; x_f et l’unité de t ne sont écrits qu’après ta réponse',
        lead='La vitamine C du jus d’orange : lis les axes et le palier.',
        bullets=['2024 N : la vitamine C d’un jus d’orange est oxydée par le dioxygène ; on la dose à différentes dates → courbe x(t).',
                 '⚠ Lire les axes d’abord : x en mmol (graduations de 0,1) ; l’unité de t est écrite sur l’axe.',
                 'Le palier donne x_f : à lire sur l’axe vertical.'],
        trace='2024 N, partie 1 : courbe x(t) obtenue par dosages. Lire l’unité de t et x_f (palier) avant tout calcul.',
        cahier='Attention : lire l’unité de temps de la courbe (s, min ou h) avant de répondre.\nx_f : la hauteur du palier, lue sur l’axe vertical.',
        pointage=P(("وكل مرة كنديرو dosage", 'montage', True), ("شوف les axes", 'axes', None), ("l'axe vertical", None, 'axe_y'),
                   ("و l'axe horizontal", None, 'axe_t'), ("شوف la courbe", 'courbe', True), ("قرا القيمة ديال le palier", 'cherche_palier', True)))
    o['concentration']['apres_reponse'] = [{'etapes': [{'commande': 'play_until', 'parametres': {'moment': 'palier'}}, {'repere': 'palier'}], 'duree_s': 6}]
    n = nouvelle('ci_p6_demi', o, '2 : t₁/₂ sur la courbe du sujet — National 2024 N, exercice 1, partie 1',
        FIG + 'fig_2024N&depart=palier', 'National 2024 N : x_f/2 = 0,25 mmol, puis la date lue (t en heures)',
        'La figure x(t) du sujet, le palier 0,5 mmol écrit ; 0,25 mmol sur l’axe jusqu’à la courbe, la descente vers l’axe des temps avec un « ? », puis 24 h écrit ; à 48 h, x ≈ 0,38 mmol',
        '2 : t₁/₂ à x_f/2, t en heures.',
        ['Palier : x_f ≈ 0,5 mmol ; t en heures.',
         '2 : x_f/2 = 0,25 mmol est atteint à t = 24 h → t₁/₂ = 24 h.',
         'À t = 48 h, x ≈ 0,38 mmol, loin de x_f : la transformation n’est pas finie.'],
        '2024 N — 2 : x_f ≈ 0,5 mmol ; x(t₁/₂) = x_f/2 = 0,25 mmol → t₁/₂ = 24 h ; x(48 h) ≈ 0,38 mmol (pas fini).',
        '2 : x_f ≈ 0,5 mmol ; x_f/2 = 0,25 mmol → t₁/₂ = 24 h.\nUne courbe qui monte encore : la transformation n’est pas finie.',
        P(("لقينا x f environ", None, 'palier'), ("وهاد الخط هو la tangente", 'tangente', True), ("النص ديال zéro virgule cinq", 'demi', True),
          ("ونزل ل l'axe du temps", 'cherche_t', True), ("ف vingt-quatre heures", 'lecture', True), ("وف quarante-huit heures", 'quarante_huit', True)))
    inserer_apres('ci_p6_2024N', n)

    # ── National 2019 R : II.3 (nouvelle, avec l'observation), II.4 (question, ci_n1_aspirine), II.5 (nouvelle) ──
    o = S['ci_n1_aspirine']
    n = nouvelle('ci_n1_xmax', o, 'II.3 : x_max — National 2019 R, exercice 1, partie II',
        FIG + 'fig_2019R', 'Comme au national 2019 R : x(t) en millimoles, le temps en secondes ; II.3 écrit à côté',
        'Les axes x (mmol) de 0 à 3 et t (s) de 0 à 500, une courbe qui monte vers un palier ; à droite les deux hypothèses, puis x_max = 2,8 mmol après ta réponse',
        'Aspirine + HCO₃⁻ : x_max.',
        ['C₉H₈O₄(aq) + HCO₃⁻(aq) → C₉H₇O₄⁻(aq) + CO₂(aq) + H₂O(l) ; n₀(aspirine) = 2,8 mmol ; n₀(HCO₃⁻) = 5 mmol ; V = 10 mL.',
         'II.3 : 2,8 − x_max = 0 → 2,8 mmol ; 5 − x_max = 0 → 5 mmol ; x_max = 2,8 mmol (aspirine limitante).',
         '⚠ Le temps est en secondes.'],
        '2019 R — II.3 : 2,8 − x_max = 0 ou 5 − x_max = 0 ; la plus petite : x_max = 2,8 mmol (aspirine limitante).',
        'II.3 : x_max = la plus petite des valeurs (réactif limitant) : 2,8 mmol, aspirine limitante.',
        P(("شوف le graphe", 'axes', None), ("l'avancement x en fonction", None, 'axe_y'), ("والوقت هنا بالثواني", None, 'axe_t'),
          ("شوف la courbe", 'courbe', None), ("كتقرب من واحد le palier", None, 'courbe'), ("deux hypothèses", 'hyp', True),
          ("ناخدو الصغيرة", 'x_max', True)))
    n['concentration']['observation'] = o['concentration'].pop('observation')     # elle demande x_max : elle suit sa partie
    inserer_avant('ci_n1_enonce_p2', n)
    texte(o, 'ci_n1_aspirine')
    maj(o, titre='II.4 : la vitesse à 100 s sur la tangente du sujet — National 2019 R, exercice 1, partie II',
        url=FIG + 'fig_2019R&depart=x_max',
        caption='Comme au national 2019 R : la tangente (T) à 100 s et ses deux points ; v écrit après ta réponse',
        alt='La figure x(t) du sujet avec x_max = 2,8 mmol ; la tangente verte à 100 s, ses points (0 ; 0,75 mmol) et (75 s ; 1,5 mmol) allumés ; le triangle de la pente et v(100 s) n’apparaissent qu’après ta réponse',
        lead='II.4 : v à 100 s par la tangente (T).',
        bullets=['II.4 : v(t) = (1/V)·dx/dt ; dx/dt = pente de (T) à t = 100 s.',
                 '(T) passe par (0 ; 0,75 mmol) et (75 s ; 1,5 mmol) : à toi la pente, puis v (V = 10 mL).',
                 'Après ta réponse : pente 0,01 mmol/s = 1,0·10⁻⁵ mol/s ; v = 1,0·10⁻³ mol·L⁻¹·s⁻¹.'],
        trace='2019 R — II.4 : v(100 s) = (1/V)·dx/dt ; pente = (1,5 − 0,75)/(75 − 0) = 0,01 mmol/s = 1,0·10⁻⁵ mol/s ; V = 10 mL = 1,0·10⁻² L ; v = 1,0·10⁻⁵/1,0·10⁻² = 1,0·10⁻³ mol·L⁻¹·s⁻¹.',
        cahier='II.4 : v = (1/V)·pente de (T) ; pente = (1,5 − 0,75)/75 = 0,01 mmol·s⁻¹ ; v(100 s) = 1,0·10⁻³ mol·L⁻¹·s⁻¹.\nAttention : t en secondes : v en mol·L⁻¹·s⁻¹ ; V en litres.',
        pointage=P(("السؤال deux point quatre", None, 'question'), ("ها هي la tangente", 'tangente', True), ("v égale un sur V", 'relation_v', True),
                   ("كتدوز من النقطة اللولى", 'point_a', True), ("وكتدوز من النقطة التانية", 'point_b', True)))
    o['concentration']['apres_reponse'] = [{'etapes': [{'commande': 'play_until', 'parametres': {'moment': 'pente'}},
                                                       {'commande': 'play_until', 'parametres': {'moment': 'vitesse'}}, {'repere': 'vitesse'}], 'duree_s': 8}]
    n = nouvelle('ci_n1_demi', o, 'II.5 : t₁/₂ sur la courbe du sujet — National 2019 R, exercice 1, partie II',
        FIG + 'fig_2019R&depart=vitesse', 'Comme au national 2019 R : x_f/2 = 1,4 mmol, puis la date lue en secondes',
        'La figure x(t) du sujet : 1,4 mmol jusqu’à la courbe, la descente vers l’axe des temps avec un « ? », puis t₁/₂ = 70 s écrit à côté',
        'II.5 : t₁/₂ à x_f/2.',
        ['II.5 : transformation totale : x_f = x_max = 2,8 mmol ; x_f/2 = 1,4 mmol.',
         'Du point de la courbe vers l’axe des temps : t₁/₂ = 70 s. ⚠ Le temps est en secondes.'],
        '2019 R — II.5 : x(t₁/₂) = x_f/2 = 1,4 mmol → t₁/₂ = 70 s.',
        'II.5 : x_f = x_max = 2,8 mmol ; x_f/2 = 1,4 mmol → t₁/₂ = 70 s.',
        P(("لقينا v égale", None, 'vitesse'), ("x f sur deux égale un virgule quatre", 'demi', True), ("ونزل ل l'axe du temps", 'cherche_t', True),
          ("t un demi égale soixante-dix", 'lecture', True)))
    inserer_apres('ci_n1_aspirine', n)

    # ── National 2025 R : 3-2 (nouvelle, avec l'observation), puis 3-4 et 3-3 (ci_n2_diminue) ────────────
    o = S['ci_n2_diminue']
    n = nouvelle('ci_n2_vrai', o, '3-2 : la vitesse diminue-t-elle ? — National 2025 R, exercice 1, partie 3',
        FIG + 'fig_2025R', 'Comme au national 2025 R : x(t) jusqu’à 8 min ; 3-2 sur la pente',
        'Les axes x (mmol) de 0 à 0,6 et t (min) de 0 à 8, une courbe qui monte de moins en moins vite ; à droite v = (1/V)·dx/dt, puis les deux pentes comparées après ta réponse',
        'Ester + ions hydroxyde, V = 50 mL : 3-2.',
        ['Un ester avec les ions hydroxyde (réaction étudiée plus tard) ; V = 50 mL ; x_f = x_max = 0,8 mmol, donné par le texte (la figure s’arrête avant le palier).',
         '3-2 : « v diminue au cours du temps » : vrai, v(t) = (1/V)·dx/dt et la pente de la tangente à x(t) diminue (les réactifs s’épuisent).'],
        '2025 R — 3-2 : vrai, v diminue : v(t) = (1/V)·dx/dt et la pente de la tangente à x(t) diminue (les réactifs s’épuisent).',
        '3-2 : la pente de la tangente diminue : v diminue (vrai).',
        P(("شوف le graphe", 'axes', None), ("l'avancement x en fonction", None, 'axe_y'), ("بالدقايق", None, 'axe_t'),
          ("شوف la courbe", 'courbe', None), ("باقي ما وصلاتش", None, 'courbe'), ("v égale un sur V fois d x sur d t", 'relation_v', True),
          ("فالبداية la courbe كتطلع بالزربة", 'pentes', True)))
    n['concentration']['observation'] = o['concentration'].pop('observation')
    inserer_avant('ci_n2_diminue', n)
    texte(o, 'ci_n2_diminue')
    maj(o, titre='3-4 et 3-3 : v à 3 min, puis t₁/₂ — National 2025 R, exercice 1, partie 3',
        url=FIG + 'fig_2025R&depart=pentes',
        caption='Comme au national 2025 R : la tangente (T) au point de 3 min, sa pente, puis t₁/₂',
        alt='La figure x(t) du sujet : la tangente verte au point de 3 min, ses points (0 ; 0,08) et (1 min ; 0,16 mmol), le triangle de la pente ; puis 0,4 mmol jusqu’à la courbe et la date lue ; les lignes du calcul à droite',
        lead='3-4 : v(3 min) ; 3-3 : t₁/₂.',
        bullets=['3-4 : tangente (T) à 3 min par (0 ; 0,08 mmol) et (1 min ; 0,16 mmol) : pente 0,08 mmol/min ; v = 0,08/0,050 = 1,6 mmol·L⁻¹·min⁻¹.',
                 '3-3 : x(t₁/₂) = x_f/2 = 0,4 mmol → t₁/₂ = 4 min.'],
        trace='2025 R — 3-4 : v(3 min) = (1/0,050) × 0,08 = 1,6 mmol·L⁻¹·min⁻¹. 3-3 : x(t₁/₂) = x_f/2 = 0,4 mmol → t₁/₂ = 4 min.',
        cahier='3-4 : v = (1/V)·pente de (T), V en L : v(3 min) = 0,08/0,050 = 1,6 mmol·L⁻¹·min⁻¹.\n3-3 : x_f/2 = 0,4 mmol → t₁/₂ = 4 min.',
        pointage=P(("ها هي la tangente", 'tangente', True), ("كتدوز من zéro virgule zéro huit", 'point_a', True), ("ومن zéro virgule seize", 'point_b', True),
                   ("la pente égale zéro virgule zéro huit", 'pente', True), ("la conversion: V égale", 'an_v', True), ("le résultat: v égale", 'vitesse', True),
                   ("x f sur deux égale zéro virgule quatre", 'demi', True), ("ونزل ل l'axe du temps", 'cherche_t', True), ("t un demi égale quatre minutes", 'lecture', True)))

    # ── National 2017 N : une seule question (2.2), texte raccourci sous 900 caractères ───────────────
    o = S['ci_n3_deux']
    texte(o, 'ci_n3_deux')
    maj(o, titre='2.2 : deux t₁/₂ sur les courbes du sujet — National 2017 N, exercice 1, partie II',
        caption='Comme au national 2017 N : le chauffage à reflux, puis deux courbes x(t), paliers à 0,2 mol et 0,3 mol',
        alt='Le montage du chauffage à reflux, puis les axes x (mol) et t (min), la courbe (1) vers 0,2 mol et la courbe (2) plus raide vers 0,3 mol ; pour chaque courbe, x_f/2 jusqu’à la courbe, la descente vers l’axe des temps avec un « ? », puis la date écrite',
        cahier='2.2 : x_f/2 de CHAQUE courbe, pas x_max/2 : (1) 0,1 mol → 8 min ; (2) 0,15 mol → 2 min.\nLe plus petit t₁/₂ : la transformation la plus rapide.',
        pointage=P(("ب chauffage à reflux", 'montage', True), ("شوف le graphe", 'axes', None), ("l'avancement x بالمول", None, 'axe_y'),
                   ("en fonction du temps t بالدقايق", None, 'axe_t'), ("شوف deux courbes", 'courbe', None), ("la courbe un كتطلع", None, 'courbe'),
                   ("ومن بعد كتبقى ف zéro virgule deux mole", 'paliers', None), ("deux paliers مختلفين", None, 'paliers'),
                   ("ل la courbe un: x f sur deux", 'demi_1', True), ("شنو كتقرا؟", 'cherche_1', True), ("t un demi égale huit minutes", 'lecture_1', True),
                   ("ل la courbe deux: x f sur deux", 'demi_2', True), ("حاول بوحدك", 'cherche_2', True), ("t un demi égale deux minutes", 'lecture_2', True),
                   ("deux minutes صغر", 'conclusion', True)))

    # ── National 2023 N : 3.3 (nouvelle), puis 3.4 et 3.2 (ci_n4_reactif) ─────────────────────────────
    o = S['ci_n4_reactif']
    n = nouvelle('ci_n4_compo', o, '3.3 : la composition à l’équilibre — National 2023 N, exercice 1',
        FIG + 'fig_2023N', 'Comme au national 2023 N : n_a(t) avec et sans catalyseur, palier à 0,3 mol ; 3.3 à côté',
        'Les axes n_a (mol) de 0 à 1,0 et t (h) de 0 à 30, deux courbes qui descendent de 0,9 mol vers le même palier 0,3 mol ; à droite n_a = n₀ − x, x_f = 0,6 mol et la composition',
        'n(acide) descend : la composition à l’équilibre.',
        ['Acide éthanoïque + méthanol (estérification, étudiée plus tard) : n₀(acide) = n₀(méthanol) = 0,9 mol ; courbes n_a(t) C₁ et C₂, même palier 0,3 mol.',
         '3.3 : courbe d’un réactif (elle descend) : n_a = n₀ − x ; x_f = 0,9 − 0,3 = 0,6 mol ; à l’équilibre : acide 0,3 mol, méthanol 0,3 mol, ester 0,6 mol, eau 0,6 mol.'],
        '2023 N — 3.3 : n_a = n₀ − x ; x_f = 0,9 − 0,3 = 0,6 mol ; acide 0,3 ; méthanol 0,3 ; ester 0,6 ; eau 0,6 mol.',
        '3.3 : courbe d’un réactif : n_a = n₀ − x, donc x_f = n₀ − n_a(palier) = 0,6 mol.\n3.3 : acide 0,3 mol ; méthanol 0,3 mol ; ester 0,6 mol ; eau 0,6 mol.',
        P(("شوف le graphe", 'axes', None), ("la quantité ديال l'acide n A", None, 'axe_y'), ("en fonction du temps t بالساعات", None, 'axe_t'),
          ("شوف les courbes", 'courbe', True), ("بجوج كيوقفو ف نفس le palier", 'palier', True), ("السؤال trois point trois", 'relation_na', True),
          ("x f égale zéro virgule six mole", 'xf', True), ("فالتوازن", 'composition', True)))
    inserer_avant('ci_n4_reactif', n)
    texte(o, 'ci_n4_reactif')
    maj(o, titre='3.4 et 3.2 : t₁/₂ sur C₂, puis le catalyseur — National 2023 N, exercice 1',
        url=FIG + 'fig_2023N&depart=composition',
        caption='Comme au national 2023 N : à t₁/₂, n_a = 0,6 mol sur C₂ ; puis la courbe du catalyseur',
        alt='La figure n_a(t) du sujet : 0,6 mol sur l’axe jusqu’à C₂, la descente vers l’axe des temps avec un « ? », puis t₁/₂ ≈ 3,5 h ; enfin C₁ allumée : le même palier atteint plus tôt',
        lead='3.4 : à t₁/₂, n_a = n₀ − x_f/2 ; 3.2 : le catalyseur.',
        bullets=['3.4 : à t₁/₂ : x = x_f/2 = 0,3 mol, donc n_a = 0,9 − 0,3 = 0,6 mol → t₁/₂ ≈ 3,5 h sur C₂. ⚠ Ni 0,45 mol, ni 0,3 mol.',
                 '3.2 : C₁ atteint le même palier plus tôt : c’est l’expérience avec catalyseur.'],
        trace='2023 N — 3.4 : x(t₁/₂) = x_f/2 = 0,3 mol → n_a(t₁/₂) = 0,9 − 0,3 = 0,6 mol → t₁/₂ ≈ 3,5 h (C₂). 3.2 : catalyseur : C₁ (même palier, atteint plus tôt).',
        cahier='3.4 : à t₁/₂ : n_a = n₀ − x_f/2 = 0,6 mol → t₁/₂(C₂) ≈ 3,5 h.\n3.2 : même palier atteint plus tôt : C₁, le catalyseur.',
        pointage=P(("ف t un demi، x égale x f sur deux", 'x_demi', True), ("إذن n A égale zéro virgule neuf", 'demi', True),
                   ("سير من zéro virgule six", 'cherche_t', True), ("نقراو على la courbe C deux", 'lecture', True),
                   ("السؤال trois point deux", 'cherche_cat', True), ("و la courbe C un كتوصل", 'catalyseur', True)))

    # ── National 2025 N : texte inchangé (voix refaite) ; la figure et le pointage seulement ───────────
    o = S['ci_n5_trois']
    maj(o, caption='Comme au national 2025 N : trois courbes x(t), (a) la plus rapide, le même x_f ; les réponses 2-2, 2-3, 2-4 à côté',
        alt='Les axes x (mmol) de 0 à 140, graduations 26,6 et 53,2, et t (min) de 0 à 270 ; trois courbes (a), (b), (c) qui montent vers le même palier 133 mmol ; à droite les conditions des trois expériences puis les réponses ; sur (b), 66,5 mmol jusqu’à la courbe, la descente vers l’axe des temps, puis t₁/₂ ≈ 90 min',
        pointage=P(("l'expérience un ب teta un", 'conditions', True), ("شوف le graphe", 'axes', None), ("l'avancement x en millimole", None, 'axe_y'),
                   ("en fonction du temps t بالدقايق", None, 'axe_t'), ("شوف trois courbes", 'courbe', None), ("a كتطلع بالزربة كثر", None, 'courbe'),
                   ("إذن a هي l'expérience trois", 'experiences', True), ("x f égale cent trente-trois millimoles", 'palier', True),
                   ("x f sur deux égale soixante-six virgule cinq", 'demi', True), ("نقراو: t un demi", 'cherche_t', True),
                   ("égale quatre-vingt-dix minutes", 'lecture', True)))

    # ── National 2018 R : les données (nouvelle), 2.2.1 (question, ci_n7_conductance), 2.2.2 (nouvelle) ──
    o = S['ci_n7_conductance']
    n = nouvelle('ci_n7_donnees', o, '2.2.1 : les données, x_max et la courbe G(t) — National 2018 R, exercice 1',
        FIG + 'fig_2018R', 'Comme au national 2018 R : le conductimètre, puis la conductance G(t) en millisiemens',
        'Le conductimètre du sujet (cellule dans le mélange, afficheur qui défile pendant que la courbe se trace), x_max = C₀·V₀ écrit à côté, puis les axes G (mS) de 0 à 25 et t (min) de 0 à 65, la courbe qui descend de 25 mS vers 9 mS',
        'On lit G en mS : d’abord les données.',
        ['Un ester avec les ions hydroxyde : C₀ = 10⁻² mol·L⁻¹, V₀ = 0,1 L → x_max = C₀·V₀ = 10⁻³ mol (transformation totale : x_f = x_max).',
         'La figure donne la conductance G en mS, en fonction de t en minutes.'],
        '2018 R : x_f = x_max = C₀·V₀ = 10⁻² × 0,1 = 10⁻³ mol ; G(t) en mS.',
        '2.2.1 : x_max = C₀·V₀ = 10⁻³ mol (transformation totale : x_f = x_max).',
        P(("شوف l'expérience", 'montage', True), ("إذن x max égale", 'donnees', True), ("شوف le graphe", 'axes', None),
          ("la conductance G ب le millisiemens", None, 'axe_y'), ("en fonction du temps t بالدقايق", None, 'axe_t'), ("شوف la courbe", 'courbe', True)))
    inserer_avant('ci_n7_conductance', n)
    texte(o, 'ci_n7_conductance')
    maj(o, titre='2.2.1 : G₁/₂ par la relation du sujet — National 2018 R, exercice 1',
        url=FIG + 'fig_2018R&depart=courbe',
        caption='Comme au national 2018 R : la relation du sujet, x = x_f/2, G isolé ; G₁/₂ écrit après ta réponse',
        alt='La figure G(t) du sujet ; à droite la relation x = −6,3·10⁻²·G + 1,57·10⁻³, x = x_f/2 = 5·10⁻⁴ mol, G isolé et « G₁/₂ = ? » ; après ta réponse, 17 mS sur l’axe jusqu’à la courbe',
        lead='2.2.1 : G₁/₂ par la relation (G en S).',
        bullets=['Relation donnée : x = −6,3·10⁻²·G + 1,57·10⁻³ (G en S, x en mol) ; la figure donne G en mS.',
                 '2.2.1 : x = x_f/2 = 5·10⁻⁴ mol ; on isole G : G = (1,57·10⁻³ − x)/(6,3·10⁻²) ; à toi G₁/₂.',
                 'Après ta réponse : G₁/₂ = 1,07·10⁻³/(6,3·10⁻²) = 0,017 S = 17 mS. ⚠ G (conductance) en S, σ en S/m : G = k·σ.'],
        trace='2018 R — 2.2.1 : x(t₁/₂) = x_f/2 = 5·10⁻⁴ mol ; G₁/₂ = (1,57·10⁻³ − 5·10⁻⁴)/6,3·10⁻² = 0,017 S = 17 mS. ⚠ G lue en mS, relation en S.',
        cahier='2.2.1 : x = x_f/2 dans la relation G(x) du sujet → G₁/₂ = 0,017 S = 17 mS.\nAttention : G lue en mS, relation en S.',
        pointage=P(("السؤال deux point deux point un", None, 'question'), ("le sujet كيعطينا la relation", 'relation', True),
                   ("ف t un demi، x égale x f sur deux", 'x_demi', True), ("اللول، كنعزلو G", 'isole', True)))
    o['concentration']['apres_reponse'] = [{'etapes': [{'commande': 'play_until', 'parametres': {'moment': 'demi'}}, {'repere': 'demi'}], 'duree_s': 6}]
    n = nouvelle('ci_n7_lecture', o, '2.2.2 : t₁/₂ lu sur la courbe G(t) du sujet — National 2018 R, exercice 1',
        FIG + 'fig_2018R&depart=demi', 'Comme au national 2018 R : de G₁/₂ = 17 mS à la date, graduations comptées une à une',
        'La figure G(t) du sujet : 17 mS jusqu’à la courbe, la descente vers l’axe des temps avec un « ? », les graduations de 15 min allumées une à une, puis t₁/₂ ≈ 17 min',
        '2.2.2 : t₁/₂ sur G(t).',
        ['2.2.2 : G₁/₂ = 17 mS sur l’axe, jusqu’à la courbe, puis vers l’axe des temps.',
         'Une graduation de l’axe des temps = 15 min : t₁/₂ ≈ 17 min.'],
        '2018 R — 2.2.2 : G = 17 mS lu sur G(t) → t₁/₂ ≈ 17 min.',
        '2.2.2 : G₁/₂ = 17 mS → t₁/₂ lu sur G(t) ≈ 17 min.',
        P(("لقينا G un demi", None, 'demi'), ("ومن تما نزل", 'cherche_t', True), ("كل graduation", 'compte_t', True),
          ("نقراو على la courbe", 'lecture', True)))
    inserer_apres('ci_n7_conductance', n)

    # ── National 2017 R : 1 (nouvelle : la trempe, avec la vignette) puis 5 (ci_n8_trempe) ───────────
    o = S['ci_n8_trempe']
    n = nouvelle('ci_n8_eau', o, '1 : pourquoi l’eau glacée ? — National 2017 R, exercice 1, deuxième partie',
        FIG + 'fig_2017R', 'Comme au national 2017 R : les tubes au bain-marie, la trempe dans l’eau glacée, le dosage',
        'Les tubes scellés dans le bain-marie à 100 °C ; un tube passe dans l’eau glacée ; puis le dosage de l’acide restant à la burette ; à côté, la réponse à la question 1',
        'Le tube dans l’eau glacée, puis le dosage.',
        ['Acide éthanoïque + éthanol (estérification, étudiée plus tard) : n₀ = 0,6 mol de chacun, tubes scellés à 100 °C.',
         'À chaque date, on verse le contenu d’un tube dans l’eau glacée, puis on dose l’acide restant.',
         '1 : trempe : le refroidissement brusque (et la dilution) bloque la réaction ; on dose l’acide présent à cette date. ⚠ Écrire « bloquer la réaction », pas seulement « refroidir ».'],
        '2017 R — 1 : eau glacée (trempe) : le refroidissement brusque (et la dilution) bloque la réaction ; on dose l’acide présent à cette date ; écrire « bloquer la réaction », pas seulement « refroidir ».',
        '1 : trempe : le refroidissement brusque bloque la réaction ; on dose le réactif restant à cette date.',
        P(("ف des tubes ف cent degrés Celsius", 'montage', True), ("وكنخويو داكشي", 'glace', True), ("من بعد كنديرو le dosage", 'dosage', True),
          ("هادي la trempe", 'trempe', True)))
    inserer_avant('ci_n8_enonce_p2', n)
    texte(o, 'ci_n8_trempe')
    maj(o, titre='5 : la composition à l’équilibre — National 2017 R, exercice 1, deuxième partie',
        url=FIG + 'fig_2017R&depart=trempe',
        caption='Comme au national 2017 R : la quantité d’acide dosée après trempe, de 0,6 mol (texte du sujet) au palier 0,2 mol',
        alt='La figure n(t) du sujet : n (mol) de 0 à 0,6, t (h) de 0 à 200, la courbe qui descend vers un palier 0,2 mol ; la flèche x_f entre 0,6 et 0,2 mol ; à droite x_f = 0,4 mol et la composition',
        lead='5 : le palier d’un réactif donne x_f.',
        bullets=['5 : palier n(acide) = 0,2 mol → x_f = 0,6 − 0,2 = 0,4 mol.',
                 'Alcool : 0,6 − 0,4 = 0,2 mol ; ester = eau = x_f = 0,4 mol.'],
        trace='2017 R — 5 : état final : n(acide) = 0,2 mol → x_f = 0,6 − 0,2 = 0,4 mol ; alcool : 0,6 − 0,4 = 0,2 mol ; ester = eau = 0,4 mol.',
        cahier='5 : palier d’un réactif : x_f = n₀ − n(palier) = 0,6 − 0,2 = 0,4 mol.\n5 : acide 0,2 mol ; alcool 0,2 mol ; ester 0,4 mol ; eau 0,4 mol.',
        pointage=P(("شوف le graphe", 'axes', None), ("la quantité ديال l'acide n", None, 'axe_y'), ("en fonction du temps t بالساعات", None, 'axe_t'),
                   ("شوف la courbe", 'courbe', True), ("وكتبقى ف zéro virgule deux mole", 'palier', True), ("شحال تفاعل من l'acide", 'cherche_xf', True),
                   ("إذن x f égale", 'x_f', True), ("la composition finale", 'composition', True)))

    # ── National 2016 R (fin) : ci_p4_2016R garde ses exercices de fin de cours ; ci_p6, n1, n7 gardent question et exercices.
