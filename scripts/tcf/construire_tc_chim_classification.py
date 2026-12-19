# -*- coding: utf-8 -*-
"""Construit le cours /TCF « Classification périodique des éléments chimiques » (tc_chim_classification) :
frontend/src/publication/tcf/cours/tc_chim_classification.json (18 décembre 2026). Même méthode et mêmes contrôles que
scripts/tcf/construire_tc_chim_atome.py (chaque `mot` du pointage et du centre est un extrait exact du texte parlé, dans
l'ordre ; aucun chiffre ni symbole dans ce que la voix dit).
Le contenu suit docs/tcf/CONTENU_LIVRE.md (section « Chimie — chapitre 17 ») ; les simulations sont dans
frontend/public/media/simulations/chimie/tc_classification-tableau/ (elles chargent le moteur du cours de l'atome,
chimie/tc_atome-tableau/commun.js).

Usage : python -X utf8 scripts/tcf/construire_tc_chim_classification.py   (puis scripts/tcf/lister_voix_tcf.py sur le cours)
"""
import json, os, re, sys

RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SORTIE = os.path.join(RACINE, 'frontend/src/publication/tcf/cours/tc_chim_classification.json')
SIM = '/media/simulations/chimie/tc_classification-tableau/'


def pu(mot, moment):
    return {'mot': mot, 'commande': 'play_until', 'parametres': {'moment': moment}}


def rp(mot, repere):
    return {'mot': mot, 'repere': repere}


def ce(mot, texte):
    return {'texte': texte, 'mot': mot}


def reac(juste=None, faux=None):
    """juste : (parole, ecrit) ; faux : {option: ((p1, e1), (p2, e2))}."""
    out = {}
    if juste:
        i, (p, e) = juste
        out[str(i)] = {'juste': {'parole': p, 'ecrit': e}}
    for i, ((p1, e1), (p2, e2)) in (faux or {}).items():
        out[str(i)] = {'1': {'parole': p1, 'ecrit': e1}, '2': {'parole': p2, 'ecrit': e2}}
    return out


def question(typ, prompt, options, correct, dit, juste, faux, demo=None, timeout=40):
    q = {'type': typ, 'prompt': prompt, 'options': options, 'correct': correct, 'timeout_seconds': timeout, 'enonce_dit': dit}
    if demo:
        q['demonstration'] = {'parole': demo[0], 'lignes': [{'texte': t, 'mot': m, **({'allume': a} if a else {})} for t, m, a in demo[1]]}
    return q, {'q': reac((correct, juste), faux)}


def diapo(id, titre, lead, bullets, trace, url, caption, alt, fr, mx, pointage=(), centre=(), cahier='', comps=(),
          q=None, demarrer=None, observation=None, apres=None, figures=None, typ='simulation', extra=None):
    s = {'id': id, 'slide_type': typ, 'title': titre,
         'screen_content': {'lead': lead, 'bullets': list(bullets), 'student_trace': trace},
         'visual': {'kind': 'simulation', 'url': SIM + url, 'caption': caption, 'alt': alt} if url else {'kind': 'none'},
         'speech_text': {'fr': fr, 'mixed': mx}}
    c = {}
    if demarrer:
        c['demarrer'] = demarrer
    if pointage:
        c['pointage'] = list(pointage)
    if centre:
        c['centre'] = list(centre)
    if observation:
        c['observation'] = observation
    if apres:
        c['apres_reponse'] = apres
    if cahier:
        c['cahier'] = cahier
    if figures:
        c['cahier_figures'] = figures
    c['reponses'] = {}
    if q:
        s['question'], c['reponses'] = q
    s['concentration'] = c
    s['competence_ids'] = list(comps)
    if extra:
        s.update(extra)
    return s


def obs(apres_mot, enonce, dit, indices, choix, bonne, retours, solution, gestes=(), sim_avant=None, sim_apres=None):
    o = {'apres_mot': apres_mot}
    if sim_avant is not None:
        o['sim_avant'] = sim_avant
    if sim_apres is not None:
        o['sim_apres'] = sim_apres
    if gestes:
        o['gestes'] = list(gestes)
    o.update({'enonce': enonce, 'enonce_dit': dit, 'silence_s': 8,
              'indices': [{'texte': t, 'dit': d, **({'repere': r} if r else {})} for t, d, r in indices],
              'choix': choix, 'bonne': bonne,
              'retours': [{'parole': p, 'ecrit': e} for p, e in retours],
              'solution': {'parole': solution[0], 'ecrit': solution[1]}})
    return o


def apres(moments, repere, duree=14):
    """Après la réponse d'une diapo « À toi » : la conclusion se montre, la simulation joue ses étapes, la case s'allume."""
    return [{'sim_avant': {'conclusions': False},
             'etapes': [{'commande': 'set_parameters', 'parametres': {'conclusions': True}}]
             + [{'commande': 'play_until', 'parametres': {'moment': m}} for m in moments] + [{'repere': repere}],
             'duree_s': duree}]


D = {}   # les diapos, par id

# ═════════════════════════════════ SÉANCE 1 — la question, les rappels ═════════════════════════════════

D['cl_ouverture_cours'] = diapo(
    'cl_ouverture_cours', 'Classification périodique des éléments chimiques', 'Bienvenue : ce qu’on va apprendre, et pourquoi c’est utile.',
    ['On apprend : le tableau périodique et les familles', 'Pourquoi : prévoir le comportement des éléments',
     'Écouter · répondre au tableau · écrire dans le cahier'],
    'Classification périodique — on apprend : le tableau périodique et les familles chimiques.', None, '', '',
    'Bienvenue dans un nouveau cours : Classification périodique des éléments chimiques. Dans ce cours, nous allons voir '
    'comment les savants ont rangé les éléments chimiques, ce qu’est le tableau périodique, comment trouver la place d’un '
    'atome à partir de sa structure électronique, et ce que sont les familles chimiques. Ce tableau t’aidera dans toute la '
    'chimie qui vient. Comment allons-nous travailler ? Tu écoutes bien, tu réponds aux questions au tableau, et quand le '
    'cours s’arrête, tu écris dans ton cahier. Allons-y !',
    'مرحبا بيك فدرس جديد: Classification périodique des éléments chimiques. فهاد الدرس غادي نتعلمو كيفاش العلماء دارو '
    'le classement ديال les éléments chimiques، شنو هو le tableau périodique، كيفاش نلقاو la place ديال شي atome من la structure '
    'électronique ديالو، وشنو هما les familles chimiques. هاد le tableau غادي يعاونك فكاع la chimie اللي جاية. كيفاش '
    'غادي نخدمو؟ تسمع مزيان، تجاوب على الأسئلة فالسبورة، وملي يوقف الدرس، تكتب ف الدفتر ديالك. يلا نبداو!',
    centre=[ce('غادي نتعلمو', 'On apprend : le tableau périodique et les familles'),
            ce('هاد le tableau غادي يعاونك', 'Pourquoi : prévoir le comportement des éléments'),
            ce('كيفاش غادي نخدمو', 'Écouter · répondre au tableau · écrire dans le cahier')],
    typ='situation', extra={'ouverture_cours': True})

D['cl_o1_situation'] = diapo(
    'cl_o1_situation', 'Des éléments de plus en plus nombreux', 'Comment classer les éléments ? À quoi sert ce classement ?',
    ['Au XIXᵉ siècle, on découvre de plus en plus d’éléments.', 'En 1869, on en connaît 63 : il faut les ranger.'],
    'Au XIXᵉ siècle, les éléments connus sont de plus en plus nombreux : les savants cherchent à les classer.',
    'mendeleiev.html?vue=situation', 'Les cartes des éléments s’entassent', 'Des cartes d’éléments tombent en vrac, de plus en plus nombreuses ; le compteur affiche 63',
    'Regarde ces cartes : chaque carte porte un élément chimique. Autrefois, les savants connaissaient peu d’éléments. Au '
    'dix-neuvième siècle, ils deviennent de plus en plus nombreux. En mille huit cent soixante-neuf, on en connaît '
    'soixante-trois, mélangés comme ici. Voici donc la question de ce cours : comment classer ces éléments, et à quoi sert '
    'ce classement ?',
    'شوف هاد les cartes: كل carte فيها élément chimique. فالأول، العلماء كانو كيعرفو غير شوية ديال les éléments. ف le '
    'dix-neuvième siècle، ولاو بزاف. و en mille huit cent soixante-neuf، ولاو soixante-trois éléments، مخلطين '
    'بحال هكا. إذن هادا هو السؤال ديال هاد الدرس: كيفاش نديرو le classement ديال هاد les éléments؟ وعلاش هاد le classement مهم؟',
    pointage=[pu('فالأول', 'debut'), pu('ولاو بزاف', 'siecle'), pu('و en mille huit cent', 'nombreux'),
              rp('ولاو soixante-trois éléments', 'compteur'), pu('هادا هو السؤال', 'question')],
    cahier='Au XIXᵉ siècle, les éléments connus sont de plus en plus nombreux : il faut les classer.', comps=['C1'])

D['cl_r1_atome'] = diapo(
    'cl_r1_atome', 'Rappel : Z et les électrons', 'Un atome neutre a autant d’électrons que de protons : Z.',
    ['Na : Z = 11 → 11 protons.', 'Atome neutre : 11 électrons.'],
    'Atome neutre : nombre d’électrons = nombre de protons = Z.', 'rappel.html?vue=atome',
    'L’atome de sodium', 'Le noyau du sodium : ses protons s’allument un à un, puis ses électrons',
    'Avant de ranger les éléments, rappelons-nous l’atome. Voici l’atome de sodium : Na, A égale vingt-trois, Z égale onze. '
    'Z est le numéro atomique : le nombre de protons. Comptons-les : un, deux, jusqu’à onze protons. L’atome est neutre : '
    'il a autant d’électrons. Maintenant les électrons : un, deux, jusqu’à onze. Donc, pour un atome neutre, le nombre '
    'd’électrons est égal à Z.',
    'قبل le classement، نتفكرو l’atome. هادا l’atome ديال le sodium: Na، A égale vingt-trois، Z égale onze. Z هو le numéro '
    'atomique: le nombre ديال les protons. نحسبوهم: un، deux، jusqu’à onze protons. l’atome neutre: فيه نفس العدد ديال '
    'les électrons. دابا les électrons: un، deux، jusqu’à onze. إذن: l’atome neutre، le nombre ديال les électrons égale Z.',
    pointage=[pu('هادا l’atome', 'notation'), rp('Z هو le numéro', 'noyau'), pu('نحسبوهم', 'protons'), pu('دابا les électrons', 'electrons'),
              pu('إذن: l’atome neutre', 'neutre')],
    cahier='I. Rappels\nAtome neutre : nombre d’électrons = nombre de protons = Z.', comps=['C0'],
    q=question('qcm', 'L’atome de magnésium a Z = 12. Combien d’électrons a-t-il ?', ['12 électrons', '24 électrons', '6 électrons'], 0,
               'شوف هاد السؤال: l’atome ديال le magnésium، Z égale douze. شحال فيه من électron؟',
               ('برافو! l’atome neutre: le nombre ديال les électrons égale Z، douze.', 'Oui : atome neutre, électrons = Z = 12.'),
               {1: (('لا، vingt-quatre ماشي Z. شوف Z.', 'Non : 24 n’est pas Z. Regarde Z.'),
                    ('l’atome neutre: les électrons égale Z، douze.', 'Atome neutre : électrons = Z = 12.')),
                2: (('لا، six هو la moitié ديال Z. خاص نفس العدد.', 'Non : 6 est la moitié de Z. Il faut le même nombre.'),
                    ('Z égale douze، إذن douze électrons.', 'Z = 12, donc 12 électrons.'))},
               demo=('les données: Z égale douze. l’atome neutre: le nombre ديال les électrons égale le nombre ديال les protons. '
                     'إذن douze électrons.',
                     [('Z = 12 → 12 protons', 'les données', None), ('atome neutre : électrons = protons', 'l’atome neutre', None),
                      ('12 électrons', 'إذن douze', None)])))

D['cl_r2_couches'] = diapo(
    'cl_r2_couches', 'Rappel : les couches K, L, M', 'Les électrons se rangent sur les couches K, L, M, dans l’ordre.',
    ['K : 2 au plus ; L : 8 ; M : 8.', 'Na : (K)²(L)⁸(M)¹ ; couche externe : M.'],
    'Couches K (2), L (8), M (8), remplies dans l’ordre ; Na : (K)²(L)⁸(M)¹, couche externe M.', 'rappel.html?vue=couches',
    'Les électrons du sodium sur leurs couches', 'Onze électrons tombent un à un : deux sur K, huit sur L, un sur M',
    'Les électrons se rangent sur des couches : K prend deux électrons au plus, L en prend huit, et M huit. On place les '
    'électrons sur K d’abord, puis L, puis M. Pour le sodium : onze électrons. Deux sur K : elle est saturée. Huit sur L : '
    'saturée aussi. Celui qui reste va sur M. La structure électronique : K deux, L huit, M un. La dernière couche, M, est '
    'la couche externe : elle porte un seul électron.',
    'les électrons كيتقسمو على des couches: K كتاخد deux على الأكثر، L كتاخد huit، و M huit. كنحطو les électrons ف K '
    'اللول، من بعد L، من بعد M. ل le sodium: onze électrons. deux ف K: saturée. huit ف L: saturée حتى هي. واحد اللي بقى '
    'كيمشي ل M. la structure électronique: K deux، L huit، M un. la couche الأخيرة، M، هي la couche externe: فيها '
    'électron واحد.',
    pointage=[pu('les électrons كيتقسمو', 'couches'), pu('deux ف K', 'k'), pu('huit ف L', 'l'), pu('واحد اللي بقى', 'm'),
              pu('la structure électronique: K deux', 'structure'), pu('la couche الأخيرة', 'externe'), rp('la couche الأخيرة', 'm')],
    cahier='Couches : K (2 au plus), L (8), M (8) ; on remplit K, puis L, puis M.\nExemple : Na (Z = 11) : (K)²(L)⁸(M)¹ ; couche externe : M (1 électron).',
    comps=['C0'])

D['cl_r3_ions'] = diapo(
    'cl_r3_ions', 'Rappel : les ions', 'Un atome perd ou gagne des électrons de sa couche externe : il devient un ion.',
    ['Na perd 1 électron → Na⁺ : cation.', 'Cl gagne 1 électron → Cl⁻ : anion.'],
    'Cation : atome qui a perdu des électrons (Na⁺) ; anion : atome qui a gagné des électrons (Cl⁻).', 'rappel.html?vue=ions',
    'Le sodium perd un électron, le chlore en gagne un', 'L’électron externe du sodium s’en va ; un électron arrive sur la couche externe du chlore',
    'Rappelons-nous aussi les ions. L’atome de sodium a un seul électron sur sa couche externe. Il le perd : il devient '
    'l’ion Na plus, un cation. L’atome de chlore a sept électrons sur sa couche externe. Il gagne un électron : il devient '
    'l’ion Cl moins, un anion. Et regarde : les deux ions ont une couche externe saturée.',
    'وتفكر les ions. l’atome ديال le sodium عندو électron واحد ف la couche externe. كيخسر هاد l’électron: كيولي l’ion Na plus، cation. '
    'l’atome ديال le chlore عندو sept électrons ف la couche externe. كياخد électron واحد: كيولي l’ion Cl moins، anion. '
    'وشوف: les deux ions عندهم couche externe saturée.',
    pointage=[pu('l’atome ديال le sodium', 'na'), pu('كيخسر هاد l’électron', 'perd'), pu('كيولي l’ion Na plus', 'cation'), pu('l’atome ديال le chlore', 'cl'),
              pu('كياخد électron واحد', 'gagne'), pu('كيولي l’ion Cl moins', 'anion'), pu('وشوف', 'sature')],
    cahier='Cation : atome qui a perdu des électrons (Na⁺) ; anion : atome qui a gagné des électrons (Cl⁻).', comps=['C0'],
    q=question('qcm', 'L’atome de magnésium perd 2 électrons. L’ion formé est…', ['Mg²⁻', 'Mg²⁺', 'Mg⁺'], 1,
               'شوف هاد السؤال: l’atome ديال le magnésium كيخسر deux électrons. شنو هو l’ion اللي كيتكون؟',
               ('برافو! خسر deux électrons، إذن deux charges plus: Mg deux plus، cation.', 'Oui : 2 électrons perdus → Mg²⁺, un cation.'),
               {0: (('لا، moins يعني خدا des électrons. هنا خسر.', 'Non : « − » veut dire qu’il a gagné des électrons. Ici, il en perd.'),
                    ('خسر deux électrons: Mg deux plus.', '2 électrons perdus : Mg²⁺.')),
                2: (('خسر deux، ماشي واحد.', 'Il en perd 2, pas 1.'),
                    ('خسر deux électrons: Mg deux plus.', '2 électrons perdus : Mg²⁺.'))},
               demo=('les données: Mg كيخسر deux électrons. كل électron مشا، كتزاد charge plus. إذن l’ion: Mg deux plus، cation.',
                     [('Mg perd 2 électrons', 'les données', None), ('chaque électron perdu : une charge +', 'كل électron مشا', None),
                      ('Mg²⁺ : un cation', 'إذن l’ion', None)])))

# ═════════════════════════════════ La classification de Mendeleïev ═════════════════════════════════

D['cl_m1_mendeleiev'] = diapo(
    'cl_m1_mendeleiev', 'La classification de Mendeleïev', 'Mendeleïev range les éléments par masses atomiques croissantes.',
    ['Critère 1 : les masses atomiques croissantes.', 'Critère 2 : une colonne = des propriétés chimiques semblables.'],
    'Mendeleïev (vers 1869) : masses atomiques croissantes ; une même colonne = des propriétés chimiques semblables.',
    'mendeleiev.html?vue=masses', 'Les cartes rangées par Mendeleïev', 'Seize cartes en vrac se rangent par masse croissante, en lignes ; deux colonnes s’allument',
    'Mendeleïev, un chimiste russe, prend ces éléments vers mille huit cent soixante-neuf. Sur chaque carte, il écrit la '
    'masse atomique. Il les range par masses atomiques croissantes : du plus léger au plus lourd. Puis il commence une '
    'nouvelle ligne, en dessous. Et regarde : dans chaque colonne, les éléments ont des propriétés chimiques semblables : '
    'lithium, sodium, potassium se ressemblent. Il a donc deux critères : les masses atomiques croissantes, et une colonne '
    'où les propriétés sont semblables.',
    'Mendeleïev، واحد le chimiste russe، خدا هاد les éléments vers mille huit cent soixante-neuf. كتب على كل carte la '
    'masse atomique. حطهم par masses atomiques croissantes: من la masse الصغيرة ل la masse الكبيرة. من بعد بدا ligne جديدة، تحت. وشوف: فكل '
    'colonne، les éléments عندهم des propriétés chimiques semblables: lithium، sodium، potassium كيتشابهو. إذن عندو deux '
    'critères: les masses atomiques croissantes، و colonne فيها des propriétés semblables.',
    pointage=[pu('خدا هاد les éléments', 'vrac'), pu('حطهم', 'ligne'), pu('من بعد بدا ligne', 'lignes'), pu('وشوف: فكل', 'colonnes'),
              rp('lithium، sodium، potassium', 'col_li'), pu('إذن عندو deux', 'criteres')],
    cahier='II. La classification de Mendeleïev (vers 1869)\nCritères : 1) masses atomiques croissantes ; 2) une même colonne = des propriétés chimiques semblables.',
    comps=['C1'])

D['cl_m2_cases_vides'] = diapo(
    'cl_m2_cases_vides', 'Les cases vides de Mendeleïev', 'Une case vide : un élément encore inconnu, dont il prévoit les propriétés.',
    ['Sous le silicium : une case « ? ».', 'Prévision : masse ≈ 72, semblable au silicium.', '1886 : le germanium (73) vient s’y placer.'],
    'Mendeleïev laisse des cases vides pour des éléments inconnus et prévoit leurs propriétés (ex. : le germanium, 1886).',
    'mendeleiev.html?vue=vide', 'La case vide sous le silicium', 'Carbone et silicium en colonne ; une case « ? » ; la carte du germanium vient s’y poser',
    'Regarde cette colonne : le carbone, et sous lui le silicium. Sous le silicium, Mendeleïev laisse une case vide, avec '
    'un point d’interrogation. Pourquoi ? Parce qu’il dit : il existe un élément qu’on ne connaît pas encore. Et il prévoit '
    'ses propriétés : une masse d’environ soixante-douze, et il ressemble au silicium. En mille huit cent quatre-vingt-six, '
    'on découvre le germanium : sa masse est soixante-treize, et il ressemble au silicium. Il entre exactement dans la case. '
    'Mendeleïev avait donc raison.',
    'شوف هاد la colonne: le carbone، و تحت le carbone كاين le silicium. تحت le silicium، Mendeleïev خلا case خاوية، فيها point '
    'd’interrogation. علاش؟ حيت قال: كاين واحد élément inconnu. و توقع les propriétés ديالو: la masse environ '
    'soixante-douze، و كيشبه le silicium. en mille huit cent quatre-vingt-six، لقاو le germanium: la masse ديالو '
    'soixante-treize، و كيشبه le silicium. دخل نيشان ف la case. إذن Mendeleïev كان عندو الحق.',
    pointage=[pu('شوف هاد la colonne', 'colonne'), pu('Mendeleïev خلا case', 'vide'), rp('Mendeleïev خلا case', 'case_vide'),
              pu('و توقع', 'prevision'), pu('لقاو le germanium', 'germanium'), pu('دخل نيشان', 'verifie')],
    cahier='Mendeleïev laisse des cases vides pour des éléments inconnus et prévoit leurs propriétés : le germanium (1886) les confirme.',
    comps=['C1'],
    q=question('qcm', 'Pourquoi Mendeleïev a-t-il laissé des cases vides ?',
               ['Il s’est trompé dans les masses', 'Pour des éléments encore inconnus, dont il prévoyait les propriétés', 'Pour séparer les métaux des gaz'], 1,
               'شوف هاد السؤال: علاش Mendeleïev خلا des cases خاويين؟',
               ('برافو! خلا هاد les cases ل des éléments inconnus، وتوقع les propriétés ديالهم.', 'Oui : pour des éléments inconnus, dont il prévoyait les propriétés.'),
               {0: (('لا، ماشي غلط: le germanium جا نيشان ف la case.', 'Non : il ne s’est pas trompé ; le germanium est venu dans la case.'),
                    ('la case خاوية ل élément inconnu.', 'La case vide attend un élément encore inconnu.')),
                2: (('لا، la case كانت ل élément كيشبه le silicium.', 'Non : la case attendait un élément semblable au silicium.'),
                    ('les cases خاويين ل des éléments inconnus.', 'Les cases vides sont pour des éléments encore inconnus.'))}))

# ═════════════════════════════════ SÉANCE 2 — la classification actuelle ═════════════════════════════════

D['cl_a1_tableau'] = diapo(
    'cl_a1_tableau', 'Le tableau périodique actuel', 'Sept lignes, dix-huit colonnes ; les éléments rangés par Z croissant.',
    ['7 lignes : les périodes.', '18 colonnes : les groupes.', 'Rangés par numéro atomique Z croissant.', 'Ici : les 18 premiers éléments, 3 périodes et 8 groupes (I à VIII).'],
    'Classification actuelle : 7 lignes (périodes), 18 colonnes (groupes) ; éléments rangés par Z croissant.',
    'tableau.html?vue=grille', 'Le tableau périodique actuel', 'Le tableau se dessine case par case ; ses lignes puis ses colonnes s’allument et se comptent',
    'Aujourd’hui, on utilise le tableau périodique actuel. Le voici. Il a des lignes : comptons-les, une, deux, jusqu’à '
    'sept lignes. Chaque ligne s’appelle une période. Il a des colonnes : une, deux, jusqu’à dix-huit colonnes. Chaque '
    'colonne s’appelle un groupe. Et les éléments sont rangés par numéro atomique Z croissant : un, deux, trois, et ainsi '
    'de suite. Dans ce cours, nous travaillons avec les dix-huit premiers éléments : trois périodes et huit groupes, de un '
    'à huit.',
    'اليوم، كنستعملو le tableau périodique actuel. هادا هو. فيه des lignes: نحسبوهم: une، deux، jusqu’à sept lignes. كل '
    'ligne سميتها période. وفيه des colonnes: une، deux، jusqu’à dix-huit colonnes. كل colonne سميتها groupe. و les '
    'éléments كاينين par numéro atomique Z croissant: un، deux، trois، وهكا. ف هاد الدرس، غادي نخدمو غير ب les dix-huit '
    'premiers éléments: trois périodes و huit groupes، de un à huit.',
    pointage=[pu('هادا هو', 'tableau'), pu('نحسبوهم', 'periodes'), pu('وفيه des colonnes', 'groupes'), pu('و les éléments كاينين', 'z'),
              pu('ف هاد الدرس', 'simplifie')],
    cahier='III. La classification actuelle\nLe tableau : 7 lignes = les périodes ; 18 colonnes = les groupes.\nLes éléments sont rangés par numéro atomique Z croissant.',
    comps=['C2'])

D['cl_a2_remplir'] = diapo(
    'cl_a2_remplir', 'Les 18 premiers éléments à leur place', 'On place les éléments un à un, par Z croissant.',
    ['Période 1 : H, He.', 'Période 2 : de Li à Ne.', 'Période 3 : de Na à Ar.'],
    'Les 18 premiers éléments : période 1 (H, He), période 2 (Li à Ne), période 3 (Na à Ar).',
    'tableau.html?vue=remplir', 'Le tableau simplifié se remplit', 'Les cases tombent une à une à leur place, de l’hydrogène à l’argon',
    'Plaçons les éléments dans le tableau simplifié, par Z croissant. Z égale un : l’hydrogène, en premier. Z égale deux : '
    'l’hélium, au bout de la ligne. La première période est finie. Z égale trois : le lithium commence une nouvelle ligne. '
    'Puis béryllium, bore, carbone, azote, oxygène, fluor, jusqu’au néon. Z égale onze : le sodium commence la troisième '
    'ligne. Et ainsi de suite jusqu’à l’argon, Z égale dix-huit.',
    'نحطو les éléments ف le tableau simplifié، par Z croissant. Z égale un: l’hydrogène، فالأول. Z égale deux: l’hélium، '
    'ف آخر la ligne. la première période سالات. Z égale trois: le lithium كيبدا ligne جديدة. من بعد béryllium، bore، '
    'carbone، azote، oxygène، fluor، jusqu’au néon. Z égale onze: le sodium كيبدا la troisième ligne. وهكا jusqu’à '
    'l’argon، Z égale dix-huit.',
    pointage=[pu('Z égale un', 'h'), pu('Z égale deux', 'he'), pu('Z égale trois', 'li'), pu('jusqu’au néon', 'ne'), pu('Z égale onze', 'na'),
              pu('jusqu’à l’argon', 'ar')],
    cahier='Les 18 premiers éléments : 3 périodes ; groupes I à VIII.', comps=['C2'])

D['cl_a3_periode'] = diapo(
    'cl_a3_periode', 'Période = nombre de couches', 'Les atomes d’une même période ont le même nombre de couches occupées.',
    ['H : 1 couche → période 1.', 'Li : 2 couches → période 2.', 'Na : 3 couches → période 3.'],
    'Règle 1 : nombre de couches occupées = numéro de la période.', 'tableau.html?vue=periode',
    'Les couches de H, Li, Na et leur ligne', 'Les couches de chaque atome s’allument et se comptent ; la ligne de même numéro s’allume',
    'Pourquoi ces lignes ? Regarde l’hydrogène : comptons ses couches : une. Et il est dans la première période. Le '
    'lithium : une, deux couches. Il est dans la deuxième période. Le sodium : une, deux, trois couches. Il est dans la '
    'troisième période. Voici donc la règle : le nombre de couches occupées est égal au numéro de la période.',
    'علاش هاد les lignes؟ شوف l’hydrogène: نحسبو les couches ديالو: une. وهو ف la première période. le lithium: une، '
    'deux couches. وهو ف la deuxième période. le sodium: une، deux، trois couches. وهو ف la troisième période. إذن la '
    'règle: le nombre ديال les couches occupées égale le numéro ديال la période.',
    pointage=[pu('شوف l’hydrogène', 'h'), pu('le lithium', 'li'), pu('le sodium', 'na'), pu('إذن la règle', 'regle')],
    cahier='Règle 1 : nombre de couches occupées = numéro de la période.', comps=['C2'])

D['cl_a4_groupe'] = diapo(
    'cl_a4_groupe', 'Groupe = électrons externes', 'Les atomes d’un même groupe ont le même nombre d’électrons externes.',
    ['Li : 1 électron externe → groupe I.', 'Na : 1 électron externe → groupe I.', 'Cl : 7 électrons externes → groupe VII.'],
    'Règle 2 : nombre d’électrons de la couche externe = numéro du groupe.', 'tableau.html?vue=groupe',
    'Les électrons externes de Li, Na, Cl et leur colonne', 'Les électrons externes de chaque atome s’allument et se comptent ; la colonne de même numéro s’allume',
    'Et maintenant les colonnes. Le lithium : comptons les électrons de sa couche externe : un. Il est dans le groupe un. '
    'Le sodium : un électron externe, dans le groupe un lui aussi. Le chlore : un, deux, jusqu’à sept électrons externes. '
    'Il est dans le groupe sept. Voici donc la règle : le nombre d’électrons externes est égal au numéro du groupe.',
    'ودابا les colonnes. le lithium: نحسبو les électrons ديال la couche externe: un. وهو ف le groupe un. le sodium: un '
    'électron externe، ف le groupe un حتى هو. le chlore: un، deux، jusqu’à sept électrons externes. وهو ف le groupe sept. '
    'إذن la règle: le nombre ديال les électrons externes égale le numéro ديال le groupe.',
    pointage=[pu('le lithium', 'li'), pu('le sodium', 'na'), pu('le chlore', 'cl'), pu('إذن la règle', 'regle')],
    cahier='Règle 2 : nombre d’électrons de la couche externe = numéro du groupe.', comps=['C2'],
    q=question('qcm', 'Deux atomes du même groupe ont…', ['le même nombre de couches', 'le même nombre d’électrons externes', 'le même nombre de protons'], 1,
               'شوف هاد السؤال: deux atomes ف نفس le groupe، شنو عندهم بحال بحال؟',
               ('برافو! نفس le nombre ديال les électrons externes.', 'Oui : le même nombre d’électrons externes.'),
               {0: (('لا، نفس le nombre ديال les couches هو نفس la période.', 'Non : même nombre de couches = même période.'),
                    ('نفس le groupe: نفس les électrons externes.', 'Même groupe : même nombre d’électrons externes.')),
                2: (('لا، le nombre ديال les protons هو Z، وكل élément عندو Z ديالو.', 'Non : le nombre de protons est Z, propre à chaque élément.'),
                    ('نفس le groupe: نفس les électrons externes.', 'Même groupe : même nombre d’électrons externes.'))}))

D['cl_a5_carbone'] = diapo(
    'cl_a5_carbone', 'Exemple : la place du carbone', '₆C : la structure donne la période et le groupe.',
    ['C : Z = 6 → (K)²(L)⁴.', '2 couches → période 2.', '4 électrons externes → groupe IV.'],
    'Exemple : C (Z = 6) : (K)²(L)⁴ → 2ᵉ période, groupe IV.', 'tableau.html?vue=carbone',
    'Le carbone et sa case', 'Six électrons tombent sur K puis L ; la ligne 2 et la colonne IV s’allument ; la case du carbone',
    'Un exemple : le carbone, Z égale six. L’atome est neutre : six électrons. K en prend deux : elle est saturée. L prend '
    'les quatre qui restent. La structure : K deux, L quatre. Deux couches : donc la deuxième période. Quatre électrons '
    'externes : donc le groupe quatre. Et voici la case du carbone.',
    'مثال: le carbone، Z égale six. l’atome neutre: six électrons. K كتاخد deux: saturée. L كتاخد les quatre اللي بقاو. '
    'la structure: K deux، L quatre. deux couches: إذن la deuxième période. quatre électrons externes: إذن le groupe '
    'quatre. و هادي هي la case ديال le carbone.',
    demarrer='reset',
    pointage=[pu('مثال: le carbone', 'compte'), pu('K كتاخد deux', 'k'), pu('L كتاخد les quatre', 'l'), pu('la structure: K deux', 'structure'),
              pu('deux couches', 'periode'), pu('quatre électrons externes', 'groupe'), pu('و هادي هي la case', 'case'), rp('و هادي هي la case', 'case')],
    cahier='Exemple : C (Z = 6) : (K)²(L)⁴ → 2 couches : 2ᵉ période ; 4 électrons externes : groupe IV.', comps=['C2', 'C3'])

D['cl_a6_helium'] = diapo(
    'cl_a6_helium', 'Le cas de l’hélium', 'L’hélium a 2 électrons externes, mais il est placé dans le groupe VIII.',
    ['He : (K)² ; couche K saturée.', 'Comme Ne et Ar : couche externe saturée.', 'He : période 1, groupe VIII.'],
    'Attention : He (K)² est dans le groupe VIII : sa couche K est saturée, comme celle des gaz rares.', 'tableau.html?vue=helium',
    'L’hélium et sa place', 'L’hélium et ses deux électrons ; la case du groupe II barrée ; il rejoint Ne et Ar dans la colonne VIII',
    'Voici maintenant un cas particulier : l’hélium. Z égale deux : K deux. Il a deux électrons externes. Va-t-il dans le '
    'groupe deux ? Non ! Regarde : la couche K est pleine, saturée. Comme le néon et l’argon, qui ont une couche externe '
    'saturée. Donc l’hélium va avec eux, dans le groupe huit.',
    'ودابا حالة خاصة: l’hélium. Z égale deux: K deux. عندو deux électrons externes. واش غادي يمشي ل le groupe deux؟ لا! '
    'شوف: la couche K عامرة، saturée. بحال le néon و l’argon، اللي عندهم la couche externe saturée. إذن l’hélium كيمشي '
    'معاهم، ف le groupe huit.',
    pointage=[pu('Z égale deux', 'structure'), pu('عندو deux électrons externes', 'deux'), pu('شوف: la couche K', 'saturee'),
              pu('بحال le néon', 'gazrares'), pu('إذن l’hélium', 'place')],
    cahier='Attention : l’hélium (K)² a 2 électrons externes mais il est dans le groupe VIII : sa couche K est saturée, comme celle des gaz rares.',
    comps=['C2'],
    q=question('qcm', 'Pourquoi l’hélium est-il placé dans le groupe VIII ?',
               ['Il a 8 électrons externes', 'Sa couche externe K est saturée, comme celle des gaz rares', 'Il a 2 couches'], 1,
               'شوف هاد السؤال: علاش l’hélium كاين ف le groupe huit؟',
               ('برافو! la couche K ديالو saturée، بحال les gaz rares.', 'Oui : sa couche K est saturée, comme les gaz rares.'),
               {0: (('لا، l’hélium عندو غير deux électrons.', 'Non : l’hélium n’a que 2 électrons.'),
                    ('deux électrons ف K: saturée، بحال les gaz rares.', '2 électrons sur K : saturée, comme les gaz rares.')),
                2: (('لا، l’hélium عندو couche وحدة: K.', 'Non : l’hélium n’a qu’une couche, K.'),
                    ('la couche K saturée: بحال les gaz rares.', 'Couche K saturée : comme les gaz rares.'))}))


def _figure_tableau():
    """Le tableau simplifié des 18 premiers éléments, pour le cahier (3 périodes × 8 groupes)."""
    sym = [['H', '', '', '', '', '', '', 'He'], ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'], ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']]
    rom = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
    el = []
    for g in range(8):
        el.append({'f': 'texte', 't': rom[g], 'at': [1.5 + g + .5, 4.45], 'ancre': 'centre', 'couleur': 'jaune'})
    for p in range(3):
        y1 = 4 - p * 1.25
        el.append({'f': 'texte', 't': str(p + 1), 'at': [.9, y1 - .65], 'ancre': 'centre', 'couleur': 'jaune'})
        for g in range(8):
            s = sym[p][g]
            if not s:
                continue
            el.append({'f': 'rect', 'de': [1.5 + g + .06, y1 - 1.18], 'a': [1.5 + g + .94, y1 - .06], 'couleur': 'vert' if p and g in (0, 7) else 'blanc'})
            el.append({'f': 'texte', 't': s, 'at': [1.5 + g + .5, y1 - .68], 'ancre': 'centre'})
    return [{'type': 'schema', 'titre': 'Le tableau simplifié (Z ≤ 18)',
             'legende': 'Ligne = période (nombre de couches) ; colonne = groupe (électrons externes) ; He est dans le groupe VIII.',
             'cadre': {'l': 10, 'h': 5}, 'elements': el}]


D['cl_a7_simplifie'] = diapo(
    'cl_a7_simplifie', 'Le tableau simplifié', 'Lignes : même nombre de couches ; colonnes : même nombre d’électrons externes.',
    ['Période 1 : K · période 2 : K, L · période 3 : K, L, M.', 'Groupe = nombre d’électrons externes.', 'Une colonne = une famille.'],
    'Tableau simplifié : chaque ligne = même nombre de couches ; chaque colonne = même nombre d’électrons externes.',
    'tableau.html?vue=simplifie', 'Le tableau des 18 premiers éléments', 'Les dix-huit cases ; les lignes puis les colonnes s’allument ; les familles prennent leur couleur',
    'Voici le tableau simplifié des dix-huit premiers éléments. Dans chaque ligne : le même nombre de couches. La première '
    'période : K. La deuxième : K et L. La troisième : K, L et M. Dans chaque colonne : le même nombre d’électrons '
    'externes. Et chaque colonne est une famille, avec sa couleur. Nous verrons les familles juste après.',
    'هادا هو le tableau simplifié ديال les dix-huit premiers éléments. فكل ligne: نفس le nombre ديال les couches. la '
    'première période: K. la deuxième: K و L. la troisième: K، L و M. فكل colonne: نفس le nombre ديال les électrons '
    'externes. وكل colonne هي famille، عندها la couleur ديالها. غادي نشوفو les familles من بعد.',
    pointage=[pu('هادا هو le tableau simplifié', 'tableau'), pu('فكل ligne', 'lignes'), pu('فكل colonne', 'colonnes'), pu('وكل colonne هي famille', 'familles')],
    cahier='Tableau simplifié : chaque ligne = même nombre de couches ; chaque colonne = même nombre d’électrons externes.',
    figures=_figure_tableau(), comps=['C2'])

# ═════════════════════════════════ SÉANCE 2 (suite) / 3 — la méthode ═════════════════════════════════

D['cl_c1_methode'] = diapo(
    'cl_c1_methode', 'Méthode : de la structure à la place', '₁₅P : structure → période → groupe → case.',
    ['P : Z = 15 → (K)²(L)⁸(M)⁵.', '3 couches → période 3.', '5 électrons externes → groupe V.'],
    'Méthode : 1) structure électronique ; 2) nombre de couches = période ; 3) électrons externes = groupe.',
    'methode.html?vue=position&atome=P', 'Le phosphore et sa case', 'Quinze électrons tombent sur K, L, M ; la ligne 3 et la colonne V s’allument ; la case du phosphore',
    'La méthode : de la structure à la place. Exemple : le phosphore, Z égale quinze. Plaçons les électrons : K deux, L huit, '
    'M cinq. La structure : K deux, L huit, M cinq. Comptons les couches : trois, donc la troisième période. Comptons les '
    'électrons externes : cinq, donc le groupe cinq. Et voici la case du phosphore.',
    'la méthode: من la structure ل la place. مثال: le phosphore، Z égale quinze. نحطو les électrons: K deux، L huit، M '
    'cinq. la structure: K deux، L huit، M cinq. نحسبو les couches: trois، إذن la troisième période. نحسبو les électrons '
    'externes: cinq، إذن le groupe cinq. و هادي هي la case ديال le phosphore.',
    demarrer='reset',
    pointage=[pu('نحطو les électrons', 'structure'), pu('نحسبو les couches', 'periode'), pu('نحسبو les électrons', 'groupe'),
              pu('و هادي هي la case', 'case'), rp('و هادي هي la case', 'case')],
    cahier='IV. Méthode : de la structure à la place\n1) écrire la structure électronique ; 2) nombre de couches = période ; 3) électrons externes = groupe.\nExemple : P (Z = 15) : (K)²(L)⁸(M)⁵ → 3ᵉ période, groupe V.',
    comps=['C3'])

D['cl_c2_toi'] = diapo(
    'cl_c2_toi', 'À toi : la place de l’oxygène', '₈O : même méthode.',
    ['O : Z = 8.'],
    'Exemple : O (Z = 8) : (K)²(L)⁶ → 2ᵉ période, groupe VI.', 'methode.html?vue=position&atome=O&vierge=1',
    'L’oxygène et le tableau', 'L’atome d’oxygène attend ses électrons ; le tableau attend sa case',
    'À toi, avec l’oxygène : Z égale huit. Fais les étapes dans ta tête : la structure, puis les couches, puis les électrons '
    'externes. Ensuite choisis la bonne réponse au tableau.',
    'دابا نتا، مع l’oxygène: Z égale huit. دير les étapes فراسك: la structure، من بعد les couches، من بعد les électrons '
    'externes. ومن بعد ختار الجواب الصحيح فالسبورة.',
    demarrer='reset',
    pointage=[rp('Z égale huit', 'atome')],
    apres=apres(['structure', 'periode', 'groupe', 'case'], 'case'),
    cahier='Exemple : O (Z = 8) : (K)²(L)⁶ → 2ᵉ période, groupe VI.', comps=['C3'],
    q=question('qcm', 'Où se place l’oxygène (Z = 8) dans le tableau ?', ['3ᵉ période, groupe VI', '2ᵉ période, groupe VI', '2ᵉ période, groupe VIII'], 1,
               'شوف هاد السؤال: فين كاين l’oxygène، Z égale huit، ف le tableau؟',
               ('برافو! K deux، L six: deux couches، la deuxième période؛ six électrons externes، le groupe six.', 'Oui : (K)²(L)⁶ → 2ᵉ période, groupe VI.'),
               {0: (('شحال من couche عندو l’oxygène؟ K و L: غير deux.', 'Combien de couches ? K et L : seulement 2.'),
                    ('deux couches: la deuxième période، le groupe six.', '2 couches : 2ᵉ période ; groupe VI.')),
                2: (('le groupe هو les électrons externes: six، ماشي huit.', 'Le groupe = électrons externes : 6, pas 8.'),
                    ('six électrons externes: le groupe six.', '6 électrons externes : groupe VI.'))},
               demo=('les données: Z égale huit، إذن huit électrons. la structure: K deux، L six. les couches: deux، la deuxième '
                     'période. les électrons externes: six، le groupe six.',
                     [('Z = 8 → 8 électrons', 'les données', 'atome'), ('(K)²(L)⁶', 'la structure', None), ('2 couches → 2ᵉ période', 'les couches', None),
                      ('6 électrons externes → groupe VI', 'les électrons externes', None)])))

D['cl_c3_application'] = diapo(
    'cl_c3_application', 'Méthode inverse : de la place à l’élément', 'Couche externe M, 1 électron : quel est cet élément ?',
    ['M → 3 couches → période 3 ; 1 électron → groupe I.', '(K)²(L)⁸(M)¹ → 11 électrons → Z = 11 : le sodium.', 'Ion Na⁺ ; famille des alcalins.'],
    'Couche M, 1 électron → 3ᵉ période, groupe I ; (K)²(L)⁸(M)¹ ; Z = 11 : sodium Na ; ion Na⁺ ; alcalins.',
    'methode.html?vue=inverse&couche=M&n=1', 'De la couche externe à l’élément', 'La couche M et son électron ; la ligne 3 et la colonne I ; K et L se remplissent ; les électrons comptés ; la case du sodium',
    'Et maintenant, dans l’autre sens. L’énoncé dit : la couche externe d’un atome est M, et elle porte un électron. M est '
    'la troisième couche : donc trois couches, la troisième période. Un électron externe : le groupe un. K et L, avant M, '
    'sont saturées : la structure est K deux, L huit, M un. Comptons tous les électrons : deux plus huit plus un, onze. '
    'Donc Z égale onze : c’est le sodium, Na. Il perd son électron externe : l’ion Na plus. Et il est de la famille des '
    'alcalins, avec le lithium et le potassium.',
    'ودابا العكس. l’énoncé كيقول: la couche externe ديال واحد l’atome هي M، وفيها électron واحد. M هي la troisième '
    'couche: إذن trois couches، la troisième période. électron واحد externe: le groupe un. K و L قبل M، saturées: la '
    'structure: K deux، L huit، M un. نحسبو كاع les électrons: deux plus huit plus un، onze. إذن Z égale onze: هادا هو '
    'le sodium، Na. كيخسر l’électron externe: l’ion Na plus. وهو من la famille ديال les alcalins، مع le lithium و le '
    'potassium.',
    demarrer='reset',
    pointage=[pu('l’énoncé كيقول', 'donnees'), pu('M هي la troisième', 'periode'), pu('électron واحد externe', 'groupe'), pu('K و L قبل M', 'structure'),
              pu('نحسبو كاع les électrons', 'z'), pu('هادا هو le sodium', 'element'), rp('هادا هو le sodium', 'case'),
              pu('كيخسر l’électron externe', 'ion'), pu('وهو من la famille', 'famille')],
    cahier='V. Méthode inverse : de la place à l’élément\nCouche externe → période ; ses électrons → groupe ; structure ; somme des électrons = Z → élément.\n'
           'Exemple : couche M, 1 électron → 3ᵉ période, groupe I ; (K)²(L)⁸(M)¹ ; Z = 11 : sodium Na ; ion Na⁺ ; alcalins.',
    comps=['C4'])

D['cl_c4_toi'] = diapo(
    'cl_c4_toi', 'À toi : couche L, 7 électrons', 'Même méthode : période, groupe, structure, Z, élément.',
    ['Couche externe : L, 7 électrons.'],
    'Exemple : couche L, 7 électrons → 2ᵉ période, groupe VII ; (K)²(L)⁷ ; Z = 9 : fluor F ; ion F⁻ ; halogènes.',
    'methode.html?vue=inverse&couche=L&n=7&vierge=1', 'Un atome inconnu', 'La couche L porte sept électrons ; le reste se construit après ta réponse',
    'À toi : la couche externe d’un atome est L, et elle porte sept électrons. Fais les mêmes étapes dans ta tête : la '
    'période, le groupe, la structure, Z, puis l’élément. Ensuite choisis la réponse au tableau.',
    'دابا نتا: la couche externe ديال واحد l’atome هي L، وفيها sept électrons. دير نفس les étapes فراسك: la période، le '
    'groupe، la structure، Z، و l’élément. ومن بعد ختار الجواب فالسبورة.',
    demarrer='reset',
    pointage=[pu('la couche externe ديال واحد', 'donnees'), rp('وفيها sept électrons', 'atome')],
    apres=apres(['donnees', 'periode', 'groupe', 'structure', 'z', 'element', 'ion', 'famille'], 'case', 18),
    cahier='Exemple : couche L, 7 électrons → 2ᵉ période, groupe VII ; (K)²(L)⁷ ; Z = 9 : fluor F ; ion F⁻ ; halogènes.', comps=['C4'],
    q=question('qcm', 'La couche externe d’un atome est L, avec 7 électrons. Cet élément est…',
               ['le chlore Cl (Z = 17)', 'le fluor F (Z = 9)', 'l’azote N (Z = 7)'], 1,
               'شوف هاد السؤال: la couche externe هي L، فيها sept électrons. شنو هو هاد l’élément؟',
               ('برافو! K deux، L sept: neuf électrons، Z égale neuf: le fluor. وهو من les halogènes.', 'Oui : (K)²(L)⁷ → Z = 9 : le fluor F, un halogène.'),
               {0: (('le chlore عندو la couche externe M، ماشي L.', 'Le chlore a pour couche externe M, pas L.'),
                    ('K deux، L sept: Z égale neuf، le fluor.', '(K)²(L)⁷ : Z = 9, le fluor.')),
                2: (('ما تنساش la couche K: deux électrons حتى هي.', 'N’oublie pas la couche K : 2 électrons aussi.'),
                    ('deux plus sept: neuf. Z égale neuf: le fluor.', '2 + 7 = 9 : Z = 9, le fluor.'))},
               demo=('les données: la couche L، sept électrons. la période: la deuxième. le groupe: sept. la structure: K deux، L sept. '
                     'Z: deux plus sept، neuf. l’élément: le fluor، F.',
                     [('couche externe L : 7 électrons', 'les données', 'atome'), ('2ᵉ période', 'la période', None), ('groupe VII', 'le groupe', None),
                      ('(K)²(L)⁷', 'la structure', None), ('Z = 2 + 7 = 9', 'Z: deux', None), ('le fluor F', 'l’élément', None)])))

# ═════════════════════════════════ SÉANCE 3 — les familles ═════════════════════════════════

D['cl_f1_alcalins'] = diapo(
    'cl_f1_alcalins', 'Les métaux alcalins', 'Groupe I (sauf H) : 1 électron externe, ions X⁺, métaux mous.',
    ['Famille = éléments d’un même groupe : propriétés semblables.', 'Alcalins : Li, Na, K (pas H).', '1 électron externe, perdu → Li⁺, Na⁺, K⁺.', 'Métaux mous.'],
    'Alcalins (groupe I, sauf H) : 1 électron externe ; ions Li⁺, Na⁺, K⁺ ; métaux mous.', 'familles.html?vue=alcalins',
    'Les alcalins', 'La colonne I (Li, Na, K), H écarté ; l’électron externe de Li et de Na s’en va ; un couteau coupe le sodium',
    'Les familles chimiques. Une famille, ce sont les éléments d’un même groupe : ils ont des propriétés chimiques '
    'semblables. Le groupe un : les métaux alcalins : le lithium, le sodium, le potassium. L’hydrogène n’en fait pas partie. '
    'Chacun a un seul électron externe. Regarde ce qui arrive à cet électron. Il s’en va : chaque atome perd un électron. '
    'Ils donnent les ions Li plus, Na plus, K plus. Et les alcalins sont des métaux mous : le sodium se coupe au couteau.',
    'les familles chimiques. famille هي les éléments ديال نفس le groupe: عندهم des propriétés chimiques semblables. le '
    'groupe un: les métaux alcalins: le lithium، le sodium، le potassium. l’hydrogène ماشي منهم. كل واحد عندو électron '
    'واحد externe. شوف شنو كيوقع ل هاد l’électron. كيمشي: كل atome كيخسر électron واحد. كيعطيو les ions: Li plus، Na '
    'plus، K plus. و les alcalins des métaux mous: le sodium، le couteau كيدخل فيه ساهل.',
    pointage=[pu('famille هي', 'famille'), pu('groupe un: les métaux alcalins', 'alcalins'), rp('l’hydrogène ماشي منهم', 'hydrogene'),
              pu('كل واحد عندو', 'un'), pu('كيمشي', 'perdent'), pu('كيعطيو les ions', 'ions'), pu('و les alcalins des métaux mous', 'mous'),
              rp('le couteau كيدخل', 'couteau')],
    observation=obs('شوف شنو كيوقع ل هاد l’électron.', 'Combien d’électrons chaque atome alcalin perd-il ?',
                    'شحال من électron كيخسر كل atome alcalin؟',
                    [('Regarde la couche externe de chaque atome.', 'شوف la couche externe ديال كل atome.', 'atome_Na'),
                     ('Combien d’électrons y a-t-il dessus ?', 'شحال من électron فيها؟', None)],
                    ['Un seul', 'Deux', 'Sept'], 0,
                    [('برافو! électron واحد: هو اللي كان ف la couche externe.', 'Oui : un seul, celui de la couche externe.'),
                     ('لا، la couche externe فيها غير électron واحد.', 'Non : la couche externe n’en porte qu’un.'),
                     ('لا، sept ديال les halogènes. هنا électron واحد.', 'Non : 7, c’est pour les halogènes. Ici, un seul.')],
                    ('الجواب: كل atome alcalin كيخسر électron واحد، و كيولي ion plus.', 'Chaque alcalin perd un électron et devient un ion X⁺.'),
                    gestes=[{'commande': 'play_until', 'parametres': {'moment': 'perdent'}}, {'repere': 'atome_Na'}],
                    sim_avant={'conclusions': False}, sim_apres={'conclusions': True}),
    cahier='VI. Les familles chimiques\nDéfinition : une famille = les éléments d’un même groupe ; ils ont des propriétés chimiques semblables.\n'
           'Alcalins (groupe I, sauf H) : 1 électron externe ; ions Li⁺, Na⁺, K⁺ ; métaux mous.',
    comps=['C5'])

D['cl_f2_alcalino'] = diapo(
    'cl_f2_alcalino', 'Les métaux alcalino-terreux', 'Groupe II : 2 électrons externes, ions X²⁺.',
    ['Be, Mg, Ca : 2 électrons externes.', 'Ils les perdent → Be²⁺, Mg²⁺, Ca²⁺.'],
    'Alcalino-terreux (groupe II) : 2 électrons externes ; ions Be²⁺, Mg²⁺, Ca²⁺.', 'familles.html?vue=alcalino',
    'Les alcalino-terreux', 'La colonne II (Be, Mg, Ca) ; les deux électrons externes de Be et de Mg s’en vont',
    'Le groupe deux : les métaux alcalino-terreux : le béryllium, le magnésium, le calcium. Chacun a deux électrons '
    'externes. Il perd les deux. Ils donnent les ions Be deux plus, Mg deux plus, Ca deux plus.',
    'le groupe deux: les métaux alcalino-terreux: le béryllium، le magnésium، le calcium. كل واحد عندو deux électrons '
    'externes. كيخسر les deux. كيعطيو les ions: Be deux plus، Mg deux plus، Ca deux plus.',
    pointage=[pu('le groupe deux', 'famille'), pu('كل واحد عندو deux', 'deux'), pu('كيخسر les deux', 'perdent'), pu('كيعطيو les ions', 'ions')],
    cahier='Alcalino-terreux (groupe II) : 2 électrons externes ; ions Be²⁺, Mg²⁺, Ca²⁺.', comps=['C5'])

D['cl_f3_halogenes'] = diapo(
    'cl_f3_halogenes', 'Les halogènes', 'Groupe VII : 7 électrons externes, ions X⁻, molécules X₂.',
    ['F, Cl, Br : 7 électrons externes.', 'Ils gagnent 1 électron → F⁻, Cl⁻, Br⁻.', 'Molécules F₂, Cl₂, Br₂.'],
    'Halogènes (groupe VII) : 7 électrons externes ; ions F⁻, Cl⁻, Br⁻ ; molécules F₂, Cl₂, Br₂.', 'familles.html?vue=halogenes',
    'Les halogènes', 'La colonne VII (F, Cl, Br) ; un électron arrive sur F et sur Cl ; puis les molécules F₂, Cl₂, Br₂',
    'Le groupe sept : les halogènes : le fluor, le chlore, le brome. Chacun a sept électrons externes. Il lui manque un '
    'électron pour que la couche soit saturée : il gagne un électron. Ils donnent les ions F moins, Cl moins, Br moins. Et '
    'les halogènes forment des molécules de deux atomes : F deux, Cl deux, Br deux.',
    'le groupe sept: les halogènes: le fluor، le chlore، le brome. كل واحد عندو sept électrons externes. كيخصو électron '
    'باش تولي la couche saturée: كياخد électron واحد. كيعطيو les ions: F moins، Cl moins، Br moins. و les halogènes '
    'كيكونو des molécules ديال deux atomes: F deux، Cl deux، Br deux.',
    pointage=[pu('le groupe sept', 'famille'), pu('كل واحد عندو sept', 'sept'), pu('كياخد électron واحد', 'gagnent'), pu('كيعطيو les ions', 'ions'),
              pu('و les halogènes كيكونو', 'molecules')],
    cahier='Halogènes (groupe VII) : 7 électrons externes ; ions F⁻, Cl⁻, Br⁻ ; molécules F₂, Cl₂, Br₂.', comps=['C5'],
    q=question('qcm', 'L’atome de brome Br est dans le groupe VII. Son ion est…', ['Br⁺', 'Br⁻', 'Br²⁺'], 1,
               'شوف هاد السؤال: l’atome ديال le brome ف le groupe sept. شنو هو l’ion ديالو؟',
               ('برافو! كياخد électron واحد: Br moins، بحال F moins و Cl moins.', 'Oui : il gagne 1 électron : Br⁻, comme F⁻ et Cl⁻.'),
               {0: (('لا، plus يعني خسر électron. le brome كياخد.', 'Non : « + » veut dire perdre un électron ; le brome en gagne.'),
                    ('le groupe sept: كياخد électron واحد: Br moins.', 'Groupe VII : il gagne 1 électron : Br⁻.')),
                2: (('لا، deux plus ديال le groupe deux.', 'Non : « 2+ », c’est pour le groupe II.'),
                    ('le groupe sept: Br moins.', 'Groupe VII : Br⁻.'))},
               demo=('les données: le brome ف le groupe sept: sept électrons externes. كيخصو électron باش تولي saturée: كياخد '
                     'électron واحد. l’ion: Br moins.',
                     [('Br : groupe VII → 7 électrons externes', 'les données', None), ('il gagne 1 électron', 'كياخد électron واحد', None),
                      ('ion Br⁻', 'l’ion', None)])))

D['cl_f4_gazrares'] = diapo(
    'cl_f4_gazrares', 'Les gaz rares', 'Groupe VIII : couche externe saturée, très stables.',
    ['He, Ne, Ar : couche externe saturée.', 'Ils ne réagissent pas : grande stabilité.'],
    'Gaz rares (groupe VIII) : couche externe saturée ; très stables, ils ne réagissent pas.', 'familles.html?vue=gazrares',
    'Les gaz rares', 'La colonne VIII (He, Ne, Ar) ; leurs couches externes saturées ; un atome s’approche et repart',
    'Le groupe huit : les gaz rares : l’hélium, le néon, l’argon. Leur couche externe est saturée. Regarde : un atome '
    's’approche d’eux et repart : ils ne font aucune réaction. Donc les gaz rares sont très stables.',
    'le groupe huit: les gaz rares: l’hélium، le néon، l’argon. la couche externe ديالهم saturée. شوف: واحد l’atome '
    'كيقرب ليهم وكيرجع: ما كيديرو حتى réaction. إذن les gaz rares stables بزاف.',
    pointage=[pu('le groupe huit', 'famille'), pu('la couche externe ديالهم', 'saturee'), pu('شوف: واحد l’atome', 'rebond'), pu('إذن les gaz rares', 'stables')],
    cahier='Gaz rares (groupe VIII) : couche externe saturée ; très stables, ils ne réagissent pas.', comps=['C5'])

# ═════════════════════════════════ SÉANCE 4 — prévoir avec le tableau ═════════════════════════════════

D['cl_u1_reactions'] = diapo(
    'cl_u1_reactions', 'Prévoir des réactions', 'Les éléments d’un même groupe réagissent de la même façon.',
    ['4Li + O₂ → 2Li₂O', '4Na + O₂ → 2Na₂O', '4K + O₂ → 2K₂O'],
    'Même groupe → réactions semblables : 4Li + O₂ → 2Li₂O ; 4Na + O₂ → 2Na₂O ; 4K + O₂ → 2K₂O.', 'utilisations.html?vue=reactions',
    'Le lithium, le sodium et le potassium dans le dioxygène', 'Trois bocaux de dioxygène ; la cuillère plonge chaque métal, qui brûle avec sa flamme ; les équations s’écrivent',
    'Le tableau nous aide à prévoir. Le lithium brûle dans le dioxygène : une flamme rouge. L’équation : quatre Li plus O '
    'deux donne deux Li deux O. Le sodium, dans le même groupe, brûle lui aussi. Quatre Na plus O deux donne deux Na deux '
    'O. Et le potassium : quatre K plus O deux donne deux K deux O. Donc : même groupe, même réaction.',
    'ب le tableau، نقدرو نعرفو من قبل. le lithium ف le dioxygène: كيدير une flamme rouge. l’équation: quatre Li plus O deux '
    'donne deux Li deux O. le sodium، ف نفس le groupe: كيدير flamme حتى هو. quatre Na plus O deux donne deux Na deux O. و le '
    'potassium: quatre K plus O deux donne deux K deux O. إذن: نفس le groupe، نفس la réaction.',
    demarrer='reset',
    pointage=[pu('le lithium ف le dioxygène', 'lithium'), pu('l’équation: quatre Li', 'eq_li'), pu('le sodium، ف نفس', 'sodium'), pu('quatre Na', 'eq_na'),
              pu('و le potassium', 'potassium'), pu('quatre K', 'eq_k'), pu('إذن: نفس le groupe', 'regle')],
    cahier='VII. Utilisations du tableau\nMême groupe → réactions semblables :\n4Li(s) + O₂(g) → 2Li₂O(s) ; 4Na(s) + O₂(g) → 2Na₂O(s) ; 4K(s) + O₂(g) → 2K₂O(s).',
    comps=['C6'])

D['cl_u2_molecules'] = diapo(
    'cl_u2_molecules', 'Prévoir des molécules', 'Même groupe : des molécules semblables.',
    ['C (groupe IV) + 4H → CH₄.', 'Si (groupe IV) + 4H → SiH₄.'],
    'Même groupe → molécules semblables : CH₄ et SiH₄.', 'utilisations.html?vue=molecules',
    'CH₄ et SiH₄', 'Quatre atomes d’hydrogène viennent se lier au carbone, puis au silicium',
    'On peut aussi prévoir les molécules. Le carbone est dans le groupe quatre : il se lie à quatre atomes d’hydrogène : la '
    'molécule C H quatre. Le silicium est dans le même groupe : il donne la molécule Si H quatre, de la même façon. Donc : '
    'même groupe, des molécules semblables.',
    'وحتى les molécules نقدرو نعرفوهم من قبل. le carbone ف le groupe quatre: كيدير des liaisons مع quatre atomes ديال l’hydrogène: la '
    'molécule C H quatre. le silicium ف نفس le groupe: كيعطي la molécule Si H quatre، بحال بحال. إذن: نفس le groupe، des '
    'molécules semblables.',
    demarrer='reset',
    pointage=[pu('le carbone ف le groupe quatre', 'carbone'), pu('كيدير des liaisons', 'ch4'), pu('le silicium', 'silicium'), pu('Si H quatre', 'sih4'),
              pu('إذن: نفس le groupe', 'regle')],
    cahier='Même groupe → molécules semblables : CH₄ et SiH₄ (C et Si : groupe IV).', comps=['C6'],
    q=question('qcm', 'L’oxygène (groupe VI) forme la molécule H₂O. Le soufre S, du même groupe, forme…', ['SH₄', 'H₂S', 'S₂'], 1,
               'شوف هاد السؤال: l’oxygène ف le groupe six كيعطي H deux O. le soufre ف نفس le groupe. شنو هي la molécule ديالو مع l’hydrogène؟',
               ('برافو! نفس le groupe، نفس الشكل: H deux S.', 'Oui : même groupe que O : H₂S, comme H₂O.'),
               {0: (('S H quatre بحال C H quatre، ولكن le soufre ماشي ف le groupe quatre.', 'SH₄ ressemble à CH₄, mais S n’est pas dans le groupe IV.'),
                    ('بحال H deux O: H deux S.', 'Comme H₂O : H₂S.')),
                2: (('S deux ما فيهاش l’hydrogène.', 'S₂ ne contient pas d’hydrogène.'),
                    ('بحال H deux O: H deux S.', 'Comme H₂O : H₂S.'))},
               demo=('les données: O و S ف نفس le groupe six. l’oxygène: H deux O. إذن le soufre: H deux S.',
                     [('O et S : même groupe VI', 'les données', None), ('O → H₂O', 'l’oxygène: H deux O', None), ('S → H₂S', 'إذن le soufre', None)])))

# ═════════════════════════════════ BILAN, CARTE, FERMETURE ═════════════════════════════════

D['cl_b1_bilan'] = diapo(
    'cl_b1_bilan', 'Ce qu’il faut retenir', 'La fiche de la classification périodique, bloc par bloc.',
    ['1 · Rappels : Z électrons ; couches K (2), L (8), M (8) ; cation, anion.',
     '2 · Mendeleïev (vers 1869) : masses croissantes ; colonnes semblables ; cases vides.',
     '3 · Tableau actuel : Z croissant ; 7 périodes, 18 groupes.',
     '4 · Couches → période ; électrons externes → groupe (He : groupe VIII).',
     '5 · Couche externe → structure → Z → élément.',
     '6 · Familles : alcalins X⁺, alcalino-terreux X²⁺, halogènes X⁻ et X₂, gaz rares stables.',
     '7 · Même groupe → réactions, ions, molécules semblables.'],
    'Fiche : rappels ; Mendeleïev ; tableau actuel ; période et groupe ; élément ; familles ; prévoir.',
    'bilan.html?vue=fiche', 'Ce qu’il faut retenir', 'La fiche à la craie : sept blocs, définition, relation, piège',
    'Voici ce qu’il faut retenir. Un : les rappels sur l’atome : Z électrons, les couches K, L, M, et les ions. Deux : '
    'Mendeleïev a rangé les éléments par masses atomiques croissantes, et il a laissé des cases vides. Trois : le tableau '
    'actuel : Z croissant, sept périodes et dix-huit groupes. Quatre : les couches donnent la période, et les électrons '
    'externes donnent le groupe. Cinq : à partir de la couche externe, on trouve la structure, Z et l’élément. Six : les '
    'familles : les alcalins, les alcalino-terreux, les halogènes et les gaz rares. Sept : même groupe, réactions '
    'semblables.',
    'هادشي اللي خاصك تحفظ. un: les rappels ديال l’atome: Z électrons، les couches K، L، M، و les ions. deux: Mendeleïev حط les '
    'éléments par masses atomiques croissantes، وخلا des cases خاويين. trois: le tableau actuel: Z croissant، sept '
    'périodes و dix-huit groupes. quatre: les couches كيعطيو la période، و les électrons externes كيعطيو le groupe. cinq: '
    'من la couche externe، نلقاو la structure، Z و l’élément. six: les familles: les alcalins، les alcalino-terreux، les '
    'halogènes و les gaz rares. sept: نفس le groupe، des réactions semblables.',
    pointage=[pu('un: les rappels', 'rappel'), pu('deux: Mendeleïev', 'mendeleiev'), pu('trois: le tableau', 'criteres'), pu('quatre: les couches', 'position'),
              pu('cinq: من', 'inverse'), pu('six: les familles', 'familles'), pu('sept: نفس', 'utilisations')],
    cahier='Bilan : couches → période ; électrons externes → groupe ; même groupe = même famille = propriétés semblables.',
    typ='synthesis')
D['cl_b1_bilan']['concentration']['acquis'] = True

D['cl_b2_carte'] = diapo(
    'cl_b2_carte', 'La carte du chapitre', 'Sept branches autour du tableau périodique.',
    ['Rappels · Mendeleïev · Tableau actuel · Période et groupe · Élément · Familles · Prévoir.'],
    'Carte : le tableau périodique → rappels, Mendeleïev, tableau actuel, période et groupe, élément, familles, prévoir.',
    'bilan.html?vue=carte', 'La carte du chapitre', 'Le tableau périodique au centre, sept branches',
    'Et voici la carte du chapitre. Au centre, le tableau périodique. Première branche : les rappels sur l’atome. Puis '
    'Mendeleïev. Puis le tableau actuel. Puis la place : la période et le groupe. Puis l’élément, à partir de la couche '
    'externe. Puis les familles. Et enfin, comment prévoir avec le tableau. Touche une branche pour relire sa phrase.',
    'وهادي هي la carte ديال الدرس. فالوسط، le tableau périodique. الفرع اللول: les rappels ديال l’atome. من بعد Mendeleïev. من '
    'بعد le tableau actuel. من بعد la place: la période و le groupe. من بعد l’élément من la couche externe. من بعد les '
    'familles. وفالأخير، كيفاش نعرفو من قبل ب le tableau. ضغط على شي فرع باش تعاود تقرا الجملة ديالو.',
    pointage=[rp('فالوسط، le tableau', 'centre'), pu('الفرع اللول', 'rappel'), pu('من بعد Mendeleïev', 'mendeleiev'), pu('من بعد le tableau actuel', 'criteres'),
              pu('من بعد la place', 'position'), pu('من بعد l’élément', 'inverse'), pu('من بعد les familles', 'familles'), pu('وفالأخير', 'utilisations')],
    cahier='Carte : rappels → Mendeleïev → tableau actuel → période et groupe → élément → familles → prévoir.',
    typ='synthesis')
D['cl_b2_carte']['concentration']['acquis'] = True

D['cl_fermeture_cours'] = diapo(
    'cl_fermeture_cours', 'Ce qu’il faut retenir, et comment réviser', 'Trois idées à retenir, et comment réviser.',
    ['Retenir : couches → période · électrons externes → groupe', 'Réviser : relire le cahier, refaire les deux méthodes',
     'Rédiger : structure → période et groupe → conclusion', 'Jour J : gérer son temps · bien dormir la veille'],
    'Pour réviser : relire le cahier ; refaire seul les deux méthodes (structure → place, place → élément) ; rédiger structure, période et groupe, conclusion ; le jour du contrôle, partager son temps ; la veille, bien dormir.',
    None, '', '',
    'Nous arrivons à la fin du cours : Classification périodique des éléments chimiques. Que faut-il retenir ? Trois idées. '
    'Première : le nombre de couches est le numéro de la période. Deuxième : le nombre d’électrons externes est le numéro '
    'du groupe, sauf pour l’hélium, qui est dans le groupe huit. Troisième : les éléments d’un même groupe ont des '
    'propriétés semblables. Maintenant, quelques conseils pour réviser. Relis ton cahier, et refais seul les deux méthodes. '
    'Dans un exercice, écris la structure, puis la période et le groupe, puis la conclusion. Le jour du contrôle, partage '
    'ton temps, et commence par la question qui te paraît facile. La veille, dors bien. Écris ces conseils dans ton '
    'cahier. Tu as bien travaillé, bon courage !',
    'وصلنا للخر ديال الدرس: Classification périodique des éléments chimiques. شنو خاصك تحفظ؟ ثلاثة ديال الأفكار. '
    'اللولة: le nombre ديال les couches هو le numéro ديال la période. الثانية: le nombre ديال les électrons externes هو '
    'le numéro ديال le groupe، من غير l’hélium اللي ف le groupe huit. الثالثة: les éléments ديال نفس le groupe عندهم des '
    'propriétés semblables. دابا، كيفاش تراجع؟ عاود قرا الدفتر ديالك، وعاود دير les deux méthodes بوحدك. فالتمرين، كتب '
    'la structure، من بعد la période و le groupe، من بعد la conclusion. ونهار الفرض، قسم الوقت ديالك، وبدا بالسؤال اللي '
    'ساهل عليك. وقبل الفرض، ترتاح مزيان فالليل. كتب هادشي ف الدفتر ديالك. راك خدمتي مزيان، الله يعاونك!',
    centre=[ce('ثلاثة ديال الأفكار', 'Retenir : couches → période · électrons externes → groupe'),
            ce('عاود قرا', 'Réviser : relire le cahier, refaire les deux méthodes'),
            ce('فالتمرين', 'Rédiger : structure → période et groupe → conclusion'),
            ce('نهار الفرض', 'Jour J : gérer son temps · bien dormir la veille')],
    typ='synthesis', extra={'fermeture_cours': True})

# ═════════════════════════════════ COMPÉTENCES, SÉANCES, ASSEMBLAGE ═════════════════════════════════

def R(id, typ, prompt, dit, attendu=None, options=None, correct=None):
    r = {'id': id, 'type': typ, 'prompt': prompt, 'enonce_dit': dit}
    if attendu is not None:
        r['attendu'] = attendu
    if options is not None:
        r['options'] = options
    if correct is not None:
        r['correct'] = correct
    return r


COMPETENCES = [
    ('C0', 'Rappeler Z, la structure électronique et les ions monoatomiques (Z ≤ 18)', 'se rappeler Z, les couches et les ions',
     ['cl_r1_atome', 'cl_r2_couches', 'cl_r3_ions'],
     [R('C0_r1', 'libre', 'Donne la structure électronique de l’atome de sodium (Z = 11) et sa couche externe.', 'شوف هاد السؤال: عطيني la structure électronique ديال le sodium، Z égale onze، و la couche externe ديالو.', '(K)²(L)⁸(M)¹ ; couche externe : M, 1 électron.'),
      R('C0_r2', 'qcm', 'Un atome neutre de Z = 9 a…', 'شوف هاد السؤال: l’atome neutre، Z égale neuf، شحال فيه من électron؟', options=['9 électrons', '18 électrons', '8 électrons'], correct=0),
      R('C0_r3', 'vrai_faux', 'Un anion est un atome qui a perdu des électrons.', 'شوف هاد الجملة: l’anion هو atome اللي خسر des électrons. vrai ou faux؟', correct=False)]),
    ('C1', 'Décrire la classification de Mendeleïev et ses critères', 'décrire la classification de Mendeleïev',
     ['cl_o1_situation', 'cl_m1_mendeleiev', 'cl_m2_cases_vides'],
     [R('C1_r1', 'libre', 'Quels sont les deux critères de la classification de Mendeleïev ?', 'شوف هاد السؤال: شنو هما les deux critères ديال Mendeleïev؟', 'Les masses atomiques croissantes ; une même colonne = des propriétés chimiques semblables.'),
      R('C1_r2', 'qcm', 'Mendeleïev a rangé les éléments par…', 'شوف هاد السؤال: Mendeleïev حط les éléments par شنو؟', options=['numéro atomique croissant', 'masse atomique croissante', 'ordre alphabétique'], correct=1),
      R('C1_r3', 'vrai_faux', 'Mendeleïev a laissé des cases vides pour des éléments encore inconnus.', 'شوف هاد الجملة: Mendeleïev خلا des cases خاويين ل des éléments inconnus. vrai ou faux؟', correct=True)]),
    ('C2', 'Connaître les critères de la classification actuelle (période, groupe)', 'connaître les critères du tableau actuel',
     ['cl_a1_tableau', 'cl_a2_remplir', 'cl_a3_periode', 'cl_a4_groupe', 'cl_a5_carbone', 'cl_a6_helium', 'cl_a7_simplifie'],
     [R('C2_r1', 'libre', 'Que représente le numéro d’une période ? et celui d’un groupe ?', 'شوف هاد السؤال: شنو كيمثل le numéro ديال la période؟ و le numéro ديال le groupe؟', 'Période : le nombre de couches occupées ; groupe : le nombre d’électrons de la couche externe.'),
      R('C2_r2', 'qcm', 'Dans le tableau actuel, les éléments sont rangés par…', 'شوف هاد السؤال: ف le tableau actuel، les éléments كاينين par شنو؟', options=['masse atomique croissante', 'numéro atomique Z croissant', 'nombre de neutrons'], correct=1),
      R('C2_r3', 'vrai_faux', 'L’hélium est dans le groupe II car il a 2 électrons externes.', 'شوف هاد الجملة: l’hélium ف le groupe deux حيت عندو deux électrons externes. vrai ou faux؟', correct=False)]),
    ('C3', 'Situer un élément dans le tableau à partir de sa structure électronique', 'situer un élément à partir de sa structure',
     ['cl_a5_carbone', 'cl_c1_methode', 'cl_c2_toi'],
     [R('C3_r1', 'libre', 'Situe l’aluminium (Z = 13) dans le tableau.', 'شوف هاد السؤال: فين كاين l’aluminium، Z égale treize، ف le tableau؟', '(K)²(L)⁸(M)³ → 3ᵉ période, groupe III.'),
      R('C3_r2', 'qcm', 'L’azote (Z = 7) est dans…', 'شوف هاد السؤال: l’azote، Z égale sept، فين كاين؟', options=['la 2ᵉ période, groupe V', 'la 2ᵉ période, groupe VII', 'la 3ᵉ période, groupe V'], correct=0),
      R('C3_r3', 'vrai_faux', 'Un atome de structure (K)²(L)⁸(M)² est dans la 3ᵉ période.', 'شوف هاد الجملة: l’atome اللي la structure ديالو K deux، L huit، M deux، كاين ف la troisième période. vrai ou faux؟', correct=True)]),
    ('C4', 'Retrouver la structure, Z et l’élément à partir de sa position', 'retrouver l’élément à partir de sa place',
     ['cl_c3_application', 'cl_c4_toi'],
     [R('C4_r1', 'libre', 'Un élément est dans la 3ᵉ période, groupe VII. Donne sa structure et son Z.', 'شوف هاد السؤال: élément ف la troisième période، le groupe sept. عطيني la structure ديالو و Z.', '(K)²(L)⁸(M)⁷ ; Z = 17 : le chlore.'),
      R('C4_r2', 'qcm', 'Couche externe L avec 2 électrons : Z = …', 'شوف هاد السؤال: la couche externe L، فيها deux électrons. شحال Z؟', options=['2', '4', '10'], correct=1),
      R('C4_r3', 'vrai_faux', 'Un atome dont la couche externe est M a 3 couches occupées.', 'شوف هاد الجملة: l’atome اللي la couche externe ديالو M، عندو trois couches. vrai ou faux؟', correct=True)]),
    ('C5', 'Connaître les familles chimiques (alcalins, alcalino-terreux, halogènes, gaz rares)', 'connaître les familles chimiques',
     ['cl_f1_alcalins', 'cl_f2_alcalino', 'cl_f3_halogenes', 'cl_f4_gazrares'],
     [R('C5_r1', 'libre', 'Pourquoi les gaz rares ne réagissent-ils pas ?', 'شوف هاد السؤال: علاش les gaz rares ما كيديرو حتى réaction؟', 'Leur couche externe est saturée : ils sont très stables.'),
      R('C5_r2', 'qcm', 'Le calcium (groupe II) donne l’ion…', 'شوف هاد السؤال: le calcium ف le groupe deux، شنو هو l’ion ديالو؟', options=['Ca⁺', 'Ca²⁺', 'Ca²⁻'], correct=1),
      R('C5_r3', 'vrai_faux', 'L’hydrogène fait partie des métaux alcalins.', 'شوف هاد الجملة: l’hydrogène من les métaux alcalins. vrai ou faux؟', correct=False)]),
    ('C6', 'Utiliser le tableau pour prévoir réactions, ions et molécules', 'prévoir avec le tableau',
     ['cl_u1_reactions', 'cl_u2_molecules'],
     [R('C6_r1', 'libre', 'Le sodium réagit avec le dioxygène : 4Na + O₂ → 2Na₂O. Écris la réaction du potassium.', 'شوف هاد السؤال: le sodium مع le dioxygène كيعطي Na deux O. كتب la réaction ديال le potassium.', '4K + O₂ → 2K₂O (même groupe I).'),
      R('C6_r2', 'qcm', 'Le silicium (groupe IV, comme C) forme avec l’hydrogène…', 'شوف هاد السؤال: le silicium ف le groupe quatre بحال le carbone. شنو هي la molécule ديالو مع l’hydrogène؟', options=['SiH₂', 'SiH₄', 'SiH'], correct=1),
      R('C6_r3', 'vrai_faux', 'Deux éléments d’un même groupe ont des réactions chimiques semblables.', 'شوف هاد الجملة: deux éléments ف نفس le groupe عندهم des réactions semblables. vrai ou faux؟', correct=True)]),
]


def B(id, titre, slides, cahier, retrouver, exercice, figures=None):
    b = {'id': id, 'titre': titre, 'slide_ids': slides, 'cahier': [{'texte': t} for t in cahier], 'retrouver': retrouver, 'exercice': exercice}
    if figures:
        b['cahier_figures'] = figures
    return b


def RT(prompt, attendu, comp):
    return {'prompt': prompt, 'attendu': attendu, 'competence_id': comp}


def EX(prompt, options, correct):
    return {'type': 'qcm', 'prompt': prompt, 'options': options, 'correct': correct}


SEANCES = [
    {'id': 'cl_se1', 'titre': 'Séance 1 — La question, les rappels et Mendeleïev', 'blocs': [
        B('cl_bl1', 'La question et l’atome', ['cl_ouverture_cours', 'cl_o1_situation', 'cl_r1_atome'],
          ['On apprend : le tableau périodique et les familles chimiques.', 'Au XIXᵉ siècle, les éléments connus sont de plus en plus nombreux : il faut les classer.',
           'I. Rappels', 'Atome neutre : nombre d’électrons = nombre de protons = Z.'],
          RT('Cahier fermé : combien d’électrons a un atome neutre ?', 'Autant que de protons : Z électrons.', 'C0'),
          EX('Un atome neutre d’oxygène (Z = 8) a…', ['8 électrons', '16 électrons', '6 électrons'], 0)),
        B('cl_bl2', 'Les couches et les ions', ['cl_r2_couches', 'cl_r3_ions'],
          ['| Couche | K | L | M |', '| Électrons au plus | 2 | 8 | 8 |', 'On remplit K, puis L, puis M ; la dernière couche occupée est la couche externe.',
           'Exemple : Na (Z = 11) : (K)²(L)⁸(M)¹.', 'Cation : a perdu des électrons (Na⁺) ; anion : en a gagné (Cl⁻).'],
          RT('Cahier fermé : qu’est-ce qu’un cation ?', 'Un atome qui a perdu un ou plusieurs électrons.', 'C0'),
          EX('Le chlore (Z = 17) a pour couche externe…', ['K', 'L', 'M'], 2)),
        B('cl_bl3', 'La classification de Mendeleïev', ['cl_m1_mendeleiev', 'cl_m2_cases_vides'],
          ['II. La classification de Mendeleïev (vers 1869)', 'Critères : 1) masses atomiques croissantes ; 2) une même colonne = des propriétés chimiques semblables.',
           'Il laisse des cases vides pour des éléments inconnus et prévoit leurs propriétés (le germanium, 1886).'],
          RT('Cahier fermé : quels sont les deux critères de Mendeleïev ?', 'Masses atomiques croissantes ; une colonne = des propriétés semblables.', 'C1'),
          EX('Le germanium a confirmé…', ['une erreur de Mendeleïev', 'une prévision de Mendeleïev', 'le classement par Z'], 1)),
    ]},
    {'id': 'cl_se2', 'titre': 'Séance 2 — La classification actuelle', 'blocs': [
        B('cl_bl4', 'Périodes et groupes', ['cl_a1_tableau', 'cl_a2_remplir', 'cl_a3_periode', 'cl_a4_groupe'],
          ['III. La classification actuelle', 'Le tableau : 7 lignes = les périodes ; 18 colonnes = les groupes ; rangement par Z croissant.',
           'Règle 1 : nombre de couches occupées = numéro de la période.', 'Règle 2 : nombre d’électrons de la couche externe = numéro du groupe.'],
          RT('Cahier fermé : que donne le nombre de couches occupées d’un atome ?', 'Le numéro de sa période.', 'C2'),
          EX('Le sodium (K)²(L)⁸(M)¹ est dans le groupe…', ['I', 'III', 'VIII'], 0)),
        B('cl_bl5', 'Le carbone et l’hélium', ['cl_a5_carbone', 'cl_a6_helium'],
          ['Exemple : C (Z = 6) : (K)²(L)⁴ → 2ᵉ période, groupe IV.',
           'Attention : l’hélium (K)² est dans le groupe VIII : sa couche K est saturée, comme celle des gaz rares.'],
          RT('Cahier fermé : pourquoi l’hélium est-il dans le groupe VIII ?', 'Sa couche K (sa seule couche) est saturée, comme la couche externe des gaz rares.', 'C2'),
          EX('Le carbone (Z = 6) est dans…', ['la 2ᵉ période, groupe IV', 'la 4ᵉ période, groupe II', 'la 2ᵉ période, groupe VI'], 0)),
        B('cl_bl6', 'Le tableau simplifié et la méthode', ['cl_a7_simplifie', 'cl_c1_methode', 'cl_c2_toi'],
          ['Tableau simplifié des 18 premiers éléments : 3 périodes, groupes I à VIII.', 'IV. Méthode : de la structure à la place',
           'Méthode : 1) structure électronique ; 2) nombre de couches = période ; 3) électrons externes = groupe.',
           'Exemple : P (Z = 15) : (K)²(L)⁸(M)⁵ → 3ᵉ période, groupe V.'],
          RT('Cahier fermé : quelles sont les trois étapes pour placer un élément ?', 'Écrire la structure ; compter les couches → période ; compter les électrons externes → groupe.', 'C3'),
          EX('Le soufre (Z = 16) est dans le groupe…', ['IV', 'VI', 'VIII'], 1)),
    ]},
    {'id': 'cl_se3', 'titre': 'Séance 3 — De la place à l’élément, les familles', 'blocs': [
        B('cl_bl7', 'De la place à l’élément', ['cl_c3_application', 'cl_c4_toi'],
          ['V. Méthode inverse : de la place à l’élément', 'Couche externe → période ; ses électrons → groupe ; structure ; somme des électrons = Z → élément.',
           'Exemple : couche M, 1 électron → (K)²(L)⁸(M)¹ ; Z = 11 : le sodium Na ; ion Na⁺.'],
          RT('Cahier fermé : comment trouve-t-on Z à partir de la structure ?', 'On additionne les électrons de toutes les couches (atome neutre).', 'C4'),
          EX('Couche externe M avec 2 électrons : l’élément est…', ['le béryllium (Z = 4)', 'le magnésium (Z = 12)', 'le calcium (Z = 20)'], 1)),
        B('cl_bl8', 'Alcalins, alcalino-terreux, halogènes', ['cl_f1_alcalins', 'cl_f2_alcalino', 'cl_f3_halogenes'],
          ['VI. Les familles chimiques', 'Définition : une famille = les éléments d’un même groupe ; ils ont des propriétés chimiques semblables.',
           '| Famille | Groupe | Ions |', '| alcalins (Li, Na, K) | I (sauf H) | Li⁺, Na⁺, K⁺ |', '| alcalino-terreux (Be, Mg, Ca) | II | Be²⁺, Mg²⁺, Ca²⁺ |',
           '| halogènes (F, Cl, Br) | VII | F⁻, Cl⁻, Br⁻ |', 'Les halogènes forment des molécules F₂, Cl₂, Br₂ ; les alcalins sont des métaux mous.'],
          RT('Cahier fermé : quel ion donne un atome du groupe I ?', 'Un ion X⁺ : il perd son électron externe.', 'C5'),
          EX('Le chlore forme la molécule…', ['Cl', 'Cl₂', 'Cl₃'], 1)),
    ]},
    {'id': 'cl_se4', 'titre': 'Séance 4 — Gaz rares, prévoir, bilan', 'blocs': [
        B('cl_bl9', 'Gaz rares et prévisions', ['cl_f4_gazrares', 'cl_u1_reactions', 'cl_u2_molecules'],
          ['Gaz rares (groupe VIII) : couche externe saturée ; très stables.', 'VII. Utilisations du tableau',
           'Même groupe → réactions semblables : 4Li + O₂ → 2Li₂O ; 4Na + O₂ → 2Na₂O ; 4K + O₂ → 2K₂O.',
           'Même groupe → molécules semblables : CH₄ et SiH₄.'],
          RT('Cahier fermé : pourquoi peut-on prévoir la réaction du potassium à partir de celle du sodium ?', 'Ils sont dans le même groupe (I) : ils ont des propriétés chimiques semblables.', 'C6'),
          EX('Le néon (groupe VIII)…', ['réagit avec le sodium', 'est très stable', 'donne l’ion Ne⁺'], 1)),
        B('cl_bl10', 'Bilan et carte', ['cl_b1_bilan', 'cl_b2_carte'],
          ['Bilan : couches → période ; électrons externes → groupe ; même groupe = même famille = propriétés semblables.'],
          RT('Cahier fermé : qu’ont en commun les éléments d’une même famille ?', 'Le même nombre d’électrons externes, donc des propriétés chimiques semblables.', 'C5'),
          EX('Le fluor et le chlore sont…', ['des gaz rares', 'des halogènes', 'des alcalins'], 1)),
        B('cl_bloc_fin_cours', 'Fin du cours : retenir et réviser', ['cl_fermeture_cours'],
          ['Pour réviser : relire le cahier ; refaire seul les deux méthodes (structure → place, place → élément).',
           'Rédiger : structure → période et groupe → conclusion.', 'Le jour du contrôle : partager son temps ; la veille, bien dormir.'],
          RT('Cahier fermé : quelles sont les deux méthodes du chapitre ?', 'De la structure à la place (période, groupe) ; de la place (couche externe) à la structure, à Z et à l’élément.', 'C4'),
          EX('Dans un exercice, on écrit d’abord…', ['la famille', 'la structure électronique', 'l’ion'], 1)),
    ]},
]
# la figure du tableau simplifié dans le bloc 6
SEANCES[1]['blocs'][2]['cahier_figures'] = D['cl_a7_simplifie']['concentration']['cahier_figures']

# La simulation écrit déjà ces lignes au tableau, sur leur mot : pas de carte qui la répète à côté (règle
# « simulation d'abord »). Les diapos de ce cours n'ont donc de centre que l'ouverture et la fermeture.

ORDRE = [sid for se in SEANCES for b in se['blocs'] for sid in b['slide_ids']]
ACTIVITES = [
    ('cl_a0', 'Point de départ : la question et les rappels sur l’atome', 'ouverture', 20, ['cl_ouverture_cours', 'cl_o1_situation', 'cl_r1_atome', 'cl_r2_couches', 'cl_r3_ions']),
    ('cl_a1', 'La classification de Mendeleïev', 'decouverte', 10, ['cl_m1_mendeleiev', 'cl_m2_cases_vides']),
    ('cl_a2', 'La classification actuelle', 'apprentissage', 25, ['cl_a1_tableau', 'cl_a2_remplir', 'cl_a3_periode', 'cl_a4_groupe', 'cl_a5_carbone', 'cl_a6_helium', 'cl_a7_simplifie']),
    ('cl_a3', 'Structure et place dans le tableau', 'apprentissage', 20, ['cl_c1_methode', 'cl_c2_toi', 'cl_c3_application', 'cl_c4_toi']),
    ('cl_a4', 'Les familles chimiques', 'apprentissage', 20, ['cl_f1_alcalins', 'cl_f2_alcalino', 'cl_f3_halogenes', 'cl_f4_gazrares']),
    ('cl_a5', 'Prévoir avec le tableau', 'apprentissage', 10, ['cl_u1_reactions', 'cl_u2_molecules']),
    ('cl_a6', 'Bilan', 'bilan', 10, ['cl_b1_bilan', 'cl_b2_carte', 'cl_fermeture_cours']),
]


def assembler():
    acts = []
    for i, (aid, titre, phase, mn, ids) in enumerate(ACTIVITES):
        slides = []
        for k, sid in enumerate(ids):
            s = D[sid]
            s['order_index'] = k
            slides.append(s)
        acts.append({'id': aid, 'title': titre, 'phase': phase, 'duration_minutes': mn, 'order_index': i, 'slides': slides})
    assert [s['id'] for a in acts for s in a['slides']] == ORDRE, 'ordre des activités ≠ ordre des blocs'
    assert set(ORDRE) == set(D), set(D) ^ set(ORDRE)
    comps = []
    for cid, label, dit, ids, rappels in COMPETENCES:
        comps.append({'id': cid, 'label': label, 'dit': dit, 'slide_ids': ids, 'rappels': rappels})
        for sid in ids:
            assert cid in D[sid]['competence_ids'], (cid, sid)
    return {
        'id': 'tc_chim_classification', 'stable_id': 'tc_chim_classification', 'lesson_id': 'tc_chim_classification',
        'title': 'Classification périodique des éléments chimiques', 'version': 1,
        'status': 'draft', 'language': 'mixed', 'estimated_minutes': 115, 'mode': 'concentration', 'niveau': 'tronc_commun_sciences_biof',
        'subject': 'chimie', 'lesson_match': [], 'catalog': {},
        'note': 'Cours /TCF écrit en mode concentration d’après le livre « Cours physique-chimie TCSF », chapitre 17 (résumé : '
                'docs/tcf/CONTENU_LIVRE.md). Pas encore de voix : les textes à dire sont listés dans '
                'tc_chim_classification_voix.json. Construit par scripts/tcf/construire_tc_chim_classification.py.',
        'activities': acts, 'competences': comps, 'seances': SEANCES}


# Mots rares pour la voix (scripts/voix/verifier_mots.py) : réécrits partout (texte parlé, mots du pointage, réactions)
# par des mots courants du corpus de la voix, après l'écriture des diapos.
REMPLACER = [
]


NOMBRES_FR = r'(?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|cent|mille|zéro)'


def remplacer(o):
    if isinstance(o, str):
        for a, b in REMPLACER:
            o = o.replace(a, b)
        # jamais un mot darija collé devant un nombre français (skill voix-du-cours § 1 ; scripts/voix/nombres_fr.py)
        o = re.sub(r'حتى (?=' + NOMBRES_FR + r'\b)', 'jusqu’à ', o)
        o = re.sub(r'تقريبا (?=' + NOMBRES_FR + r'\b)', 'environ ', o)
        o = re.sub(r'(?:كيساوي|كيعطي) (?=(?:plus |moins )?' + NOMBRES_FR + r'\b)', 'égale ', o)
        o = re.sub(r'\bف (?=mille)', 'en ', o)
        return o
    if isinstance(o, list):
        return [remplacer(x) for x in o]
    if isinstance(o, dict):
        return {k: (remplacer(v) if k in ('mixed', 'mot', 'parole', 'dit', 'enonce_dit', 'apres_mot') or isinstance(v, (dict, list)) else v) for k, v in o.items()}
    return o

# ═════════════════════════════════ CONTRÔLES ═════════════════════════════════

INTERDIT = re.compile(r'[0-9=+×÷/<>≈²³⁰¹⁴-⁹₀-₉αβΔ%⁺⁻]')


def parles(cours):
    for a in cours['activities']:
        for s in a['slides']:
            yield s['id'], s['speech_text']['mixed']
            yield s['id'] + '/fr', s['speech_text']['fr']
            q = s.get('question') or {}
            if q:
                yield s['id'] + '/q', q['enonce_dit']
                if q.get('demonstration'):
                    yield s['id'] + '/demo', q['demonstration']['parole']
            for cle, ops in s['concentration'].get('reponses', {}).items():
                for o, ks in ops.items():
                    for k, r in ks.items():
                        yield f"{s['id']}/{cle}/{o}/{k}", r['parole']
            o = s['concentration'].get('observation')
            if o:
                yield s['id'] + '/obs', o['enonce_dit']
                for i in o['indices']:
                    yield s['id'] + '/obs_i', i['dit']
                for r in o['retours']:
                    yield s['id'] + '/obs_r', r['parole']
                yield s['id'] + '/obs_s', o['solution']['parole']
    for c in cours['competences']:
        for r in c['rappels']:
            yield r['id'], r['enonce_dit']


def controler(cours):
    err = []
    for lieu, t in parles(cours):
        if INTERDIT.search(t):
            err.append(f'{lieu} : chiffre ou symbole dit : {INTERDIT.findall(t)}')
        if 'السخانة' in t:
            err.append(f'{lieu} : السخانة')
    for a in cours['activities']:
        for s in a['slides']:
            mx, c = s['speech_text']['mixed'], s['concentration']
            pos = 0
            for p in c.get('pointage', []):
                i = mx.find(p['mot'], pos)
                if i < 0:
                    err.append(f"{s['id']} : mot absent ou hors d’ordre « {p['mot']} »")
                else:
                    pos = i
            for k in c.get('centre', []):
                if k['mot'] not in mx:
                    err.append(f"{s['id']} : mot du centre absent « {k['mot']} »")
            o = c.get('observation')
            if o and mx.count(o['apres_mot']) != 1:
                err.append(f"{s['id']} : apres_mot « {o['apres_mot']} » trouvé {mx.count(o['apres_mot'])} fois")
            q = s.get('question') or {}
            d = q.get('demonstration')
            if d:
                for l in d['lignes']:
                    if l['mot'] not in d['parole']:
                        err.append(f"{s['id']} : mot de démonstration absent « {l['mot']} »")
            if q:
                n = len(q['options'])
                rep = c['reponses']['q']
                for i in range(n):
                    attendu = {'juste'} if i == q['correct'] else {'1', '2'}
                    if set(rep.get(str(i), {})) != attendu:
                        err.append(f"{s['id']} : réactions de l’option {i} : {sorted(rep.get(str(i), {}))}")
    return err


if __name__ == '__main__':
    cours = remplacer(assembler())
    err = controler(cours)
    for e in err:
        print('ERREUR', e)
    with open(SORTIE, 'w', encoding='utf-8') as f:
        json.dump(cours, f, ensure_ascii=False, indent=2)
        f.write('\n')
    n = sum(len(a['slides']) for a in cours['activities'])
    nq = sum(1 for a in cours['activities'] for s in a['slides'] if s.get('question'))
    print(SORTIE, n, 'diapos', len(cours['seances']), 'séances', sum(len(se['blocs']) for se in cours['seances']), 'blocs',
          len(cours['competences']), 'compétences', nq, 'questions', len(err), 'erreurs')
