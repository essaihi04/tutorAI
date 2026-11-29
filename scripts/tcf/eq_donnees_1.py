# -*- coding: utf-8 -*-
"""Cours tc_phys_equilibre_deux_forces — ouverture, prérequis, conditions d'équilibre, fil et centre de gravité, ressort.

Les trois diapos de prérequis (force, poids, deux forces qui se compensent) reprennent MOT POUR MOT le texte, le
pointage et la question des diapos mi_r1_force, mi_r2_poids et mi_r3b_compense du cours « Le mouvement et le principe
d'inertie », avec la même simulation (même dessin, même voix : leurs pistes Bodi peuvent être copiées)."""
import copy
import mi_donnees_1 as MI

CACHE = {'conclusions': False}
FORCES = '/media/simulations/physics/tc_mouvement_inertie-tableau/forces.html?vue='
PHET = 'https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_fr.html'


def apres(*moments, duree=7):
    et = [{'commande': 'set_parameters', 'parametres': {'conclusions': True}}]
    et += [{'commande': 'play_until', 'parametres': {'moment': m}} for m in moments]
    return [{'sim_avant': CACHE, 'etapes': et, 'duree_s': duree}]


def repris(mi_id, eq_id, vue):
    d = next(copy.deepcopy(x) for a in MI.ACTIVITES for x in a['diapos'] if x['id'] == mi_id)
    d['id'] = eq_id
    d['vue'] = FORCES + vue
    d['comp'] = ['C1']
    d.pop('cahier', None)
    return d


ACTIVITES = [
  {'id': 'eq_act_prerequis', 'titre': 'Ouverture et prérequis — les forces', 'phase': 'ouverture', 'minutes': 15, 'diapos': [
    {'id': 'eq_ouverture_cours', 'type': 'situation', 'titre': 'Équilibre d’un corps soumis à deux forces',
     'lead': 'Bienvenue : ce qu’on va apprendre, et pourquoi c’est utile.', 'ouverture_cours': True, 'comp': [],
     'fr': 'Bienvenue dans un nouveau cours : l’équilibre d’un corps solide soumis à deux forces, et ses applications. Une lampe suspendue au plafond, un ressort qui s’allonge, un bateau qui flotte, une caisse qui ne glisse pas sur une pente : tous ces corps sont immobiles sous l’action de deux forces. Nous allons apprendre la règle qui les explique, puis nous l’appliquerons quatre fois : le fil, le ressort, la poussée de l’eau et le frottement. Comment allons-nous travailler ? Tu regardes les expériences au tableau, tu écoutes, et tu réponds aux questions. Allons-y !',
     'mixed': 'مرحبا بيك فدرس جديد: l’équilibre d’un corps solide soumis à deux forces، و les applications ديالو. شوف: une lampe معلقة ف السقف، un ressort كيتمد، un bateau كيعوم، و une caisse ما كتزلقش فالطلعة. هادو كاملين واقفين، وعليهم deux forces. غادي نتعلمو القاعدة اللي كتفسرهم، ومن بعد غادي نطبقوها ربعة ديال المرات: le fil، le ressort، la poussée ديال الما، و le frottement. كيفاش غادي نخدمو؟ تشوف التجارب فالسبورة، تسمع مزيان، وتجاوب على الأسئلة. يلا نبداو!',
     'centre': [('Un corps immobile sous deux forces', 'هادو كاملين واقفين'),
                ('Fil · ressort · poussée de l’eau · frottement', 'نطبقوها ربعة ديال المرات'),
                ('Regarder · écouter · répondre au tableau', 'كيفاش غادي نخدمو')]},

    repris('mi_r1_force', 'eq_r1_force', 'force'),
    repris('mi_r2_poids', 'eq_r2_poids', 'poids'),
  ]},

  {'id': 'eq_act_conditions', 'titre': 'Les conditions d’équilibre', 'minutes': 15, 'diapos': [
    repris('mi_r3b_compense', 'eq_r3_compense', 'compense'),

    {'id': 'eq_c1_experience', 'titre': 'Expérience : une plaque tirée par deux fils', 'lead': 'Une plaque très légère, deux fils, deux dynamomètres.',
     'vue': 'conditions.html?vue=plaque', 'demarrer': 'reset', 'comp': ['C2'],
     'fr': 'Une expérience. Voici une plaque de carton très légère : son poids est négligeable. Elle est percée en A et en B, et deux fils la relient à deux dynamomètres fixés sur la table. On la lâche de travers : elle tourne, puis elle s’arrête. Regarde les deux fils : à l’équilibre, ils sont sur la même droite. Lisons les dynamomètres : trois newtons à gauche, trois newtons à droite. Le fil de gauche exerce la force F un en A, le fil de droite la force F deux en B. Conclusion : à l’équilibre, les deux forces ont la même droite d’action et la même intensité.',
     'mixed': 'دابا واحد التجربة. هادي plaque ديال carton خفيفة بزاف: le poids ديالها négligeable. فيها جوج ثقوب، A و B، و deux fils كيربطوها ب deux dynamomètres مثبتين فوق la table. كنطلقوها معوجة: كتدور، ومن بعد كتوقف. شوف les deux fils: ف l’équilibre، كيكونو على نفس la droite. نقراو les dynamomètres: trois newtons على اليسار، و trois newtons على اليمين. الخيط ديال اليسار كيعطي la force F un ف A، والخيط ديال اليمين كيعطي la force F deux ف B. الخلاصة: ف l’équilibre، les deux forces عندهم نفس la droite d’action ونفس l’intensité.',
     'pointage': [('هادي plaque ديال carton', 'm:plaque'), ('كنطلقوها معوجة', 'm:lache'), ('شوف les deux fils', 'm:droite'),
                  ('نقراو les dynamomètres', 'm:lecture'), ('الخيط ديال اليسار', 'm:forces'), ('الخلاصة', 'm:conclusion')],
     'centre': [('Poids de la plaque négligeable', 'négligeable'), ('Même droite ; F₁ = F₂ = 3 N', 'الخلاصة')]},

    {'id': 'eq_c2_conditions', 'titre': 'Les deux conditions d’équilibre', 'lead': 'Somme nulle ET même droite d’action.',
     'vue': 'conditions.html?vue=deux', 'demarrer': 'reset', 'comp': ['C2'],
     'fr': 'Voyons pourquoi les deux fils doivent être alignés. Ici, deux forces de trois newtons, de sens contraires, mais sur deux droites différentes. Leur somme est nulle : vecteur F un plus vecteur F deux égale vecteur nul. Et pourtant, la plaque tourne ! Elle ne s’arrête que lorsque les deux forces sont sur la même droite. Retenons donc les deux conditions d’équilibre d’un solide soumis à deux forces. Première condition : vecteur F un plus vecteur F deux égale vecteur nul. Deuxième condition : les deux forces ont la même droite d’action.',
     'mixed': 'علاش خاص les deux fils يكونو على خط واحد؟ شوف: هنا deux forces ديال trois newtons، sens متعاكسين، ولكن كل وحدة على droite بوحدها. la somme ديالهم nulle: vecteur F un plus vecteur F deux égale vecteur nul. ومع ذلك، la plaque كتدور! وما كتوقف حتى كيوليو les deux forces على نفس la droite. إذن نحفظو les deux conditions d’équilibre ديال solide soumis à deux forces. الشرط اللول: vecteur F un plus vecteur F deux égale vecteur nul. الشرط الثاني: les deux forces عندهم نفس la droite d’action.',
     'pointage': [('هنا deux forces', 'm:forces'), ('la somme ديالهم nulle', 'm:somme'), ('la plaque كتدور', 'm:tourne'),
                  ('وما كتوقف', 'm:arret'), ('الشرط اللول', 'm:condition1'), ('الشرط الثاني', 'm:condition2')],
     'centre': [('1) F⃗₁ + F⃗₂ = 0⃗', 'الشرط اللول'), ('2) même droite d’action', 'الشرط الثاني')],
     'question': {'type': 'vrai_faux', 'prompt': 'Un solide soumis à deux forces dont la somme est nulle est forcément en équilibre.',
                  'correct': 1, 'dit': 'شوف هاد السؤال: solide عليه deux forces، و la somme ديالهم nulle. واش ديما en équilibre؟ vrai ou faux؟',
                  'reactions': {0: (('عاود تفكر فالتجربة: la somme كانت nulle، واش la plaque بقات واقفة؟', 'Repense à l’expérience : la somme était nulle ; la plaque est-elle restée immobile ?'),
                                    ('الجواب faux: خاص حتى الشرط الثاني، نفس la droite d’action. بلاه، la plaque كتدور.', 'Faux : il faut aussi la même droite d’action ; sinon la plaque tourne.')),
                                1: ('برافو! faux، la somme nulle ما كافياش: خاص حتى نفس la droite d’action.', 'Bravo : Faux, la somme nulle ne suffit pas ; il faut aussi la même droite d’action.')}}},
  ]},

  {'id': 'eq_act_fil', 'titre': 'Application 1 — Le fil et le centre de gravité', 'minutes': 20, 'diapos': [
    {'id': 'eq_f1_fil', 'titre': 'Un corps suspendu à un fil', 'lead': 'Le fil est vertical et passe par G.',
     'vue': 'fil.html?vue=boule', 'demarrer': 'reset', 'comp': ['C3'],
     'fr': 'Première application : le fil. Une boule de cinq cents grammes est accrochée à une potence par un fil, au point A. On l’écarte et on la lâche : elle se balance, puis elle s’arrête. À l’équilibre, le fil est vertical. Et la verticale qui passe par A passe aussi par G, le centre de la boule. Sur la boule, deux forces : le poids P, appliqué en G, vers le bas, et la tension T du fil, appliquée en A, vers le haut. Les deux conditions sont vérifiées : P et T sont sur la même droite, le fil, et T égale P.',
     'mixed': 'اللول: le fil. هادي boule، cinq cents grammes، معلقة ف une potence بواحد le fil، ف النقطة A. كنبعدوها وكنطلقوها: كتمشي وتجي، ومن بعد كتوقف. ف l’équilibre، le fil كيكون vertical. و la verticale اللي كتدوز من A كتدوز حتى من G، الوسط ديال la boule. على la boule كاينين deux forces: le poids P، ف G، نحو التحت. و la tension T ديال الخيط، ف A، نحو الفوق. الشرطين متحققين: P و T على نفس la droite، اللي هي le fil، و T égale P.',
     'pointage': [('هادي boule', 'm:boule'), ('كنبعدوها وكنطلقوها', 'm:lache'), ('le fil كيكون vertical', 'm:arret'), ('و la verticale اللي كتدوز', 'm:verticale'),
                  ('le poids P، ف G', 'm:P'), ('و la tension T', 'm:T'), ('الشرطين متحققين', 'm:droite')],
     'centre': [('Le fil vertical passe par G', 'و la verticale اللي كتدوز'), ('P⃗ + T⃗ = 0⃗ ; T = P', 'الشرطين متحققين')]},

    {'id': 'eq_f2_methode', 'titre': 'Méthode : la tension d’un fil', 'lead': 'Une lampe de 1,5 kg suspendue au plafond.',
     'vue': 'fil.html?vue=methode', 'demarrer': 'reset', 'comp': ['C3'],
     'fr': 'Voici la méthode, avec une lampe de un virgule cinq kilogramme suspendue au plafond. Étape un : le système, la lampe. Étape deux : les forces, le poids P et la tension T du fil. Étape trois : la lampe est en équilibre, donc vecteur P plus vecteur T égale vecteur nul, et même droite d’action. Étape quatre : le calcul. T égale P égale m fois g, soit un virgule cinq fois dix : quinze newtons.',
     'mixed': 'دابا la méthode، مع une lampe، un virgule cinq kilogramme، معلقة ف السقف. l’étape une: le système، اللي هو la lampe. l’étape deux: les forces، le poids P و la tension T ديال الخيط. l’étape trois: la lampe en équilibre، إذن vecteur P plus vecteur T égale vecteur nul، ونفس la droite d’action. l’étape quatre: الحساب. T égale P égale m fois g، يعني un virgule cinq fois dix: quinze newtons.',
     'pointage': [('مع une lampe', 'm:lampe'), ('l’étape une', 'm:systeme'), ('l’étape deux', 'm:forces'), ('l’étape trois', 'm:conditions'), ('l’étape quatre', 'm:calcul')],
     'centre': [('1) système 2) forces 3) équilibre 4) calcul', 'l’étape une'), ('T = P = 1,5 × 10 = 15 N', 'T égale P égale')]},

    {'id': 'eq_f3_eleve', 'titre': 'À toi : le pot de fleurs', 'lead': 'Un pot de 3 kg suspendu à une corde, immobile.',
     'vue': 'fil.html?vue=eleve', 'demarrer': 'reset', 'comp': ['C3'],
     'fr': 'À toi : un pot de fleurs de trois kilogrammes est suspendu à une corde, immobile. Quelle est la tension de la corde ?',
     'mixed': 'دابا نتا: un pot de fleurs، trois kilogrammes، معلق ف une corde، وما كيتحركش. شحال هي la tension ديال la corde؟',
     'pointage': [('un pot de fleurs', 'm:pot')],
     'centre': [('m = 3 kg ; g = 10 N/kg', 'un pot de fleurs')],
     'apres_reponse': apres('forces', 'calcul'),
     'question': {'type': 'qcm', 'prompt': 'Un pot de 3 kg est suspendu immobile (g = 10 N/kg). La tension de la corde vaut…',
                  'options': ['3 N', '30 N', '0,3 N'], 'correct': 1,
                  'dit': 'شوف هاد السؤال: شحال هي la tension ديال la corde؟',
                  'demo': ('le système: le pot. les forces: P و T. l’équilibre: T égale P. le calcul: T égale m fois g، trois fois dix، يعني trente newtons.',
                           [('Système : {le pot} ; forces P⃗ et T⃗', 'le système'), ('Équilibre : T = P', 'l’équilibre', 'forces'), ('T = m·g = 3 × 10 = 30 N', 'le calcul', 'calcul')]),
                  'reactions': {0: (('نسيتي g. T égale P، و P égale m fois g. عاود حسب.', 'Tu as oublié g : T = P = m·g.'),
                                    ('الجواب trente newtons: T égale P، trois fois dix.', 'T = P = 3 × 10 = 30 N.')),
                                1: ('برافو! T égale P، trois fois dix، trente newtons.', 'Bravo : T = P = 3 × 10 = 30 N.'),
                                2: (('قسمتي على g. le poids هو m fois g. عاود جرب.', 'Tu as divisé par g : P = m·g.'),
                                    ('الجواب trente newtons، حيت T égale P، trois fois dix.', 'T = P = m·g = 30 N.'))}}},

    {'id': 'eq_g1_suspension', 'titre': 'Le centre de gravité d’une plaque', 'lead': 'Suspendre deux fois, tracer deux verticales.',
     'vue': 'plaque.html?vue=suspension', 'demarrer': 'reset', 'comp': ['C3'],
     'fr': 'Le fil nous donne une méthode pour trouver le centre de gravité d’une plaque de forme quelconque. On la suspend par le trou A à un clou : elle se balance puis s’arrête. Le fil est vertical et passe par G : on trace donc la verticale de A sur la plaque, avec un fil à plomb. Puis on la suspend par le trou B : elle s’arrête, et on trace la verticale de B. Regarde bien.',
     'mixed': 'le fil كيعطينا طريقة باش نلقاو le centre de gravité ديال plaque عندها forme quelconque. كنعلقوها من الثقب A ف واحد المسمار: كتمشي وتجي ومن بعد كتوقف. الخيط vertical وكيدوز من G: إذن كنرسمو la verticale ديال A فوق la plaque، ب le fil à plomb. ومن بعد كنعلقوها من الثقب B: كتوقف، وكنرسمو la verticale ديال B. شوف مزيان.',
     'pointage': [('ديال plaque عندها', 'm:plaque'), ('كنعلقوها من الثقب A', 'm:suspendA'), ('إذن كنرسمو la verticale ديال A', 'm:traceA'),
                  ('كنعلقوها من الثقب B', 'm:suspendB'), ('وكنرسمو la verticale ديال B', 'm:traceB')],
     'centre': [('Suspendue par A, puis par B', 'كنعلقوها من الثقب A')],
     'observation': {'apres_mot': 'شوف مزيان.', 'cacher': True,
                     'gestes': [{'commande': 'play_until', 'parametres': {'moment': 'G'}}, {'repere': 'plaque'}],
                     'enonce': 'Les deux traits se coupent en un point. Quel est ce point ?',
                     'enonce_dit': 'الجوج خطوط كيتقاطعو ف نقطة. شنو هي هاد النقطة؟',
                     'indices': [('Chaque verticale passe par le même point de la plaque.', 'كل verticale كتدوز من نفس النقطة ديال la plaque.', 'plaque'),
                                 ('Lequel ? Celui où s’applique le poids.', 'أشمن نقطة؟ اللي فيها كيتطبق le poids.', None)],
                     'choix': ['Le trou A', 'Le centre de gravité G', 'Un point quelconque'], 'bonne': 1,
                     'retours': [('لا، A غير فين علقناها المرة اللولة. الخط الثاني ما كيدوزش من A.', 'Non : A est seulement le premier point de suspension.'),
                                 ('برافو! هي le centre de gravité G، حيت كل verticale كتدوز منو.', 'Oui : le centre de gravité G, car chaque verticale passe par lui.'),
                                 ('لا، ماشي أي نقطة: كل verticale كتدوز من G، إذن كيتقاطعو ف G.', 'Non : chaque verticale passe par G, elles se coupent donc en G.')],
                     'solution': ('الجوج verticales كيتقاطعو ف le centre de gravité G.', 'Les deux verticales se coupent au centre de gravité G.')}},

    {'id': 'eq_g2_verification', 'titre': 'Vérifier : la pointe du crayon', 'lead': 'Posée sur G, la plaque tient.',
     'vue': 'plaque.html?vue=verification', 'demarrer': 'reset', 'comp': ['C3'],
     'fr': 'Vérifions. La plaque porte maintenant le point G. Posons-la à plat sur la pointe d’un crayon, juste sous G : elle tient en équilibre ! Le poids, appliqué en G, et la réaction de la pointe sont sur la même verticale. Posons-la sur un autre point : elle bascule. Conclusion : G est bien le centre de gravité de la plaque.',
     'mixed': 'نتأكدو. دابا la plaque فيها النقطة G. نحطوها على الراس ديال un crayon، تحت G بالضبط: كتبقى en équilibre! le poids اللي ف G، و la réaction ديال الراس، على نفس la verticale. ودابا نحطوها على نقطة أخرى: كتطيح. الخلاصة: G هو le centre de gravité ديال la plaque.',
     'pointage': [('دابا la plaque', 'm:plaque'), ('فيها النقطة G', 'm:G'), ('نحطوها على الراس', 'm:pose'), ('على نقطة أخرى', 'm:autre'), ('الخلاصة', 'm:conclusion')],
     'centre': [('Sur G : équilibre ; ailleurs : elle bascule', 'كتطيح')],
     'question': {'type': 'qcm', 'prompt': 'Pour trouver le centre de gravité d’une plaque par suspension, il faut la suspendre…',
                  'options': ['une seule fois', 'par deux points différents', 'par son milieu'], 'correct': 1,
                  'dit': 'شوف هاد السؤال: باش نلقاو le centre de gravité ب la suspension، شحال من مرة خاصنا نعلقو la plaque؟',
                  'reactions': {0: (('verticale وحدة كتعطينا خط، ماشي نقطة. شحال خاصنا ديال الخطوط باش نلقاو نقطة؟', 'Une verticale donne une droite, pas un point. Combien de droites faut-il ?'),
                                    ('الجواب: من جوج نقط مختلفين. الجوج verticales كيتقاطعو ف G.', 'Par deux points différents : les deux verticales se coupent en G.')),
                                1: ('برافو! جوج suspensions، جوج verticales، كيتقاطعو ف G.', 'Bravo : deux suspensions, deux verticales qui se coupent en G.'),
                                2: (('ما كنعرفوش الوسط ديال plaque ب forme quelconque: هادشي اللي كنقلبو عليه.', 'On ne connaît pas le milieu d’une plaque quelconque : c’est justement ce qu’on cherche.'),
                                    ('الجواب: من جوج نقط مختلفين، والجوج verticales كيتقاطعو ف G.', 'Par deux points différents : les verticales se coupent en G.'))}}},
  ]},

  {'id': 'eq_act_ressort', 'titre': 'Application 2 — La tension d’un ressort', 'minutes': 30, 'diapos': [
    {'id': 'eq_h1_ressort', 'titre': 'L’allongement d’un ressort', 'lead': 'Δl = l − l₀.',
     'vue': 'ressort.html?vue=allongement', 'demarrer': 'reset', 'comp': ['C4'],
     'fr': 'Deuxième application : le ressort. Voici un ressort à spires non jointives, accroché à une potence, à côté d’une règle. À vide, sa longueur est l zéro égale dix centimètres. On accroche une masse de cent grammes : le ressort s’allonge. Sa longueur devient l égale douze centimètres. L’allongement, c’est delta l égale l moins l zéro : deux centimètres. Sur la masse, deux forces : le poids P vers le bas, et la tension T du ressort vers le haut. À l’équilibre, T égale P égale m fois g, soit un newton.',
     'mixed': 'الثاني: le ressort. هادا un ressort à spires non jointives، معلق ف une potence، وحداه une règle. بلا والو، الطول ديالو l zéro égale dix centimètres. كنعلقو une masse ديال cent grammes: le ressort كيتمد. الطول ديالو كيولي l égale douze centimètres. l’allongement هو delta l égale l moins l zéro، يعني deux centimètres. على la masse كاينين deux forces: le poids P نحو التحت، و la tension T ديال le ressort نحو الفوق. ف l’équilibre، T égale P égale m fois g، يعني un newton.',
     'pointage': [('هادا un ressort', 'm:ressort'), ('كنعلقو une masse', 'm:accroche'), ('كيولي l égale douze', 'm:l'), ('l’allongement هو', 'm:dl'),
                  ('على la masse كاينين', 'm:forces'), ('T égale P égale m fois g', 'm:egal')],
     'centre': [('Δl = l − l₀ = 12 − 10 = 2 cm', 'l’allongement هو'), ('T = P = m·g = 1 N', 'T égale P égale m fois g')]},

    {'id': 'eq_h2_mesures', 'titre': 'Les mesures', 'lead': 'Quatre masses, quatre allongements.',
     'vue': 'ressort.html?vue=mesures', 'demarrer': 'reset', 'comp': ['C4'],
     'fr': 'Faisons des mesures. On accroche cent grammes : T égale un newton, et delta l égale deux centimètres. Deux cents grammes : deux newtons, quatre centimètres. Trois cents grammes : trois newtons, six centimètres. Quatre cents grammes : quatre newtons, huit centimètres. Regarde le tableau : quand la tension double, l’allongement double aussi.',
     'mixed': 'نديرو des mesures. كنعلقو cent grammes: T égale un newton، و delta l égale deux centimètres. deux cents grammes: deux newtons، و quatre centimètres. trois cents grammes: trois newtons، و six centimètres. quatre cents grammes: quatre newtons، و huit centimètres. شوف le tableau: ملي la tension كتضاعف، l’allongement حتى هو كيتضاعف.',
     'pointage': [('نديرو des mesures', 'm:ressort'), ('كنعلقو cent grammes', 'm:m1'), ('deux cents grammes', 'm:m2'), ('trois cents grammes', 'm:m3'),
                  ('quatre cents grammes', 'm:m4'), ('شوف le tableau', 'r:tableau')],
     'centre': [('T et Δl doublent ensemble', 'شوف le tableau')]},

    {'id': 'eq_h3_courbe', 'titre': 'La courbe T = f(Δl)', 'lead': 'Une droite qui passe par l’origine.',
     'vue': 'ressort.html?vue=courbe', 'demarrer': 'reset', 'comp': ['C4'],
     'fr': 'Traçons la tension T en fonction de l’allongement delta l. Les axes : delta l en centimètres, T en newtons. Les quatre points du tableau. Ils sont alignés sur une droite, et cette droite passe par l’origine : T est proportionnelle à delta l. Calculons la pente : delta T égale quatre newtons, pour un allongement de huit centimètres, soit zéro virgule zéro huit mètre. La pente vaut quatre sur zéro virgule zéro huit : cinquante newtons par mètre. Cette pente, on l’appelle k.',
     'mixed': 'نرسمو la tension T en fonction de l’allongement delta l. les axes: delta l ب centimètres، و T ب newtons. les quatre points ديال le tableau. كاينين على une droite، وهاد la droite كتدوز من l’origine: T proportionnelle à delta l. نحسبو la pente: delta T égale quatre newtons، ل allongement ديال huit centimètres، يعني zéro virgule zéro huit mètre. la pente كتساوي quatre sur zéro virgule zéro huit: cinquante newtons par mètre. هاد la pente كنسميوها k.',
     'pointage': [('les axes', 'm:axes'), ('les quatre points', 'm:points'), ('كاينين على une droite', 'm:droite'), ('كتدوز من l’origine', 'm:origine'),
                  ('نحسبو la pente', 'm:pente'), ('cinquante newtons par mètre', 'm:k')],
     'centre': [('T proportionnelle à Δl', 'كتدوز من l’origine'), ('k = 4/0,08 = 50 N/m', 'cinquante newtons par mètre')],
     'question': {'type': 'qcm', 'prompt': 'La courbe T = f(Δl) d’un ressort est…',
                  'options': ['une droite qui passe par l’origine', 'une courbe qui monte de plus en plus vite', 'une droite horizontale'], 'correct': 0,
                  'dit': 'شوف هاد السؤال: la courbe T en fonction de delta l ديال un ressort، كيفاش داير؟',
                  'reactions': {0: ('برافو! une droite كتدوز من l’origine: T proportionnelle à delta l.', 'Bravo : une droite par l’origine, T est proportionnelle à Δl.'),
                                1: (('شوف les points: كاينين كاملين على خط مستقيم. واش كتزيد بالزربة؟', 'Regarde les points : ils sont tous alignés.'),
                                    ('الجواب: une droite كتدوز من l’origine.', 'Une droite qui passe par l’origine.')),
                                2: (('droite horizontale معناها T ما كتبدلش. واش T بقات هي هي؟', 'Horizontale voudrait dire que T ne change pas.'),
                                    ('الجواب: une droite كتدوز من l’origine، T كتزيد مع delta l.', 'Une droite par l’origine : T augmente avec Δl.'))}}},

    {'id': 'eq_h4_raideur', 'titre': 'La loi de Hooke', 'lead': 'T = k·Δl : k est la raideur.',
     'vue': 'ressort.html?vue=raideur', 'demarrer': 'reset', 'comp': ['C4'],
     'fr': 'Comparons deux ressorts. À gauche, k égale cinquante newtons par mètre ; à droite, un ressort plus raide, k égale cent newtons par mètre. On accroche la même masse de deux cents grammes : la même tension de deux newtons. Le premier s’allonge de quatre centimètres, le ressort raide de deux centimètres seulement. C’est la loi de Hooke : T égale k fois delta l. T en newtons, delta l en mètres, et k, la raideur du ressort, en newtons par mètre.',
     'mixed': 'نقارنو جوج ressorts. على اليسار، k égale cinquante newtons par mètre. على اليمين، un ressort أقوى، k égale cent newtons par mètre. كنعلقو نفس la masse، deux cents grammes: نفس la tension، deux newtons. اللول كيتمد ب quatre centimètres، والقوي غير ب deux centimètres. هادي هي la loi de Hooke: T égale k fois delta l. T ب newtons، delta l ب mètres، و k، la raideur ديال le ressort، ب newtons par mètre.',
     'pointage': [('نقارنو جوج ressorts', 'm:ressorts'), ('كنعلقو نفس la masse', 'm:accroche'), ('اللول كيتمد', 'm:compare'), ('هادي هي la loi de Hooke', 'm:loi'), ('T ب newtons', 'm:unites')],
     'centre': [('T = k·Δl', 'هادي هي la loi de Hooke'), ('T en N ; Δl en m ; k en N/m', 'T ب newtons')]},

    {'id': 'eq_h5_phet', 'titre': 'Manipule : masses et ressorts', 'lead': 'Accroche des masses, mesure l’allongement, change la raideur.',
     'vue': PHET, 'comp': ['C4'], 'alt': 'Simulation PhET « Masses et ressorts » (Université du Colorado), en français : l’élève accroche des masses à des ressorts, mesure l’allongement avec une règle et change la raideur.',
     'puces': ['Accroche 100 g, puis 200 g : mesure Δl avec la règle', 'Δl double quand la masse double', 'Raideur plus grande : Δl plus petit'],
     'fr': 'À toi de manipuler, avec la simulation masses et ressorts. Choisis l’écran Intro. Accroche la masse de cent grammes à un ressort, et mets l’amortissement au maximum pour qu’elle s’arrête vite. Avec la règle, mesure l’allongement. Puis accroche deux cents grammes : l’allongement double. Enfin, augmente la raideur du ressort avec son curseur : pour la même masse, il s’allonge moins. C’est exactement la loi de Hooke. Quand tu as fini, passe à la suite.',
     'mixed': 'دابا نتا اللي غادي تخدم، ب la simulation masses et ressorts. ختار l’écran Intro. علق la masse ديال cent grammes ف un ressort، ودير l’amortissement ف الماكسيموم باش توقف بالزربة. ب la règle، قيس l’allongement. من بعد علق deux cents grammes: l’allongement كيتضاعف. وفالأخير، زيد la raideur ديال le ressort ب le curseur ديالها: مع نفس la masse، كيتمد قل. هادي هي la loi de Hooke. ملي تسالي، دوز للي من بعد.'},

    {'id': 'eq_h6_methode', 'titre': 'Méthode : la longueur d’un ressort', 'lead': 'k = 20 N/m, l₀ = 15 cm, m = 200 g.',
     'vue': 'ressort.html?vue=methode', 'demarrer': 'reset', 'comp': ['C4'],
     'fr': 'Voici la méthode. Un ressort de raideur vingt newtons par mètre, de longueur à vide quinze centimètres. On accroche une masse de deux cents grammes. Étape un : le système, la masse. Étape deux : les forces, P et T. Étape trois : l’équilibre, T égale P égale m fois g, zéro virgule deux fois dix, deux newtons. Étape quatre : la loi de Hooke, T égale k fois delta l, donc delta l égale T sur k. Delta l égale deux sur vingt, zéro virgule un mètre, soit dix centimètres. Étape cinq : la longueur, l égale l zéro plus delta l, quinze plus dix, vingt-cinq centimètres.',
     'mixed': 'دابا la méthode. un ressort، la raideur ديالو vingt newtons par mètre، و الطول ديالو بلا والو quinze centimètres. كنعلقو une masse ديال deux cents grammes. l’étape une: le système، اللي هو la masse. l’étape deux: les forces، P و T. l’étape trois: l’équilibre، T égale P égale m fois g، zéro virgule deux fois dix، يعني deux newtons. l’étape quatre: la loi de Hooke، T égale k fois delta l، إذن delta l égale T sur k. delta l égale deux sur vingt، zéro virgule un mètre، يعني dix centimètres. l’étape cinq: الطول، l égale l zéro plus delta l، quinze plus dix، يعني vingt-cinq centimètres.',
     'pointage': [('un ressort، la raideur', 'm:donnees'), ('كنعلقو une masse', 'm:accroche'), ('l’étape une', 'm:systeme'), ('l’étape deux', 'm:forces'),
                  ('l’étape trois', 'm:equilibre'), ('l’étape quatre', 'm:hooke'), ('delta l égale deux sur vingt', 'm:dl'), ('l’étape cinq', 'm:l')],
     'centre': [('T = P = 2 N ; Δl = T/k = 0,1 m', 'l’étape quatre'), ('l = l₀ + Δl = 25 cm', 'l’étape cinq')]},

    {'id': 'eq_h7_eleve', 'titre': 'À toi : la masse inconnue', 'lead': 'k = 40 N/m, l₀ = 10 cm, l = 15 cm : m = ?',
     'vue': 'ressort.html?vue=eleve', 'demarrer': 'reset', 'comp': ['C4'],
     'fr': 'À toi : un ressort de raideur quarante newtons par mètre, de longueur à vide dix centimètres. On accroche une masse inconnue : sa longueur devient quinze centimètres. Quelle est la masse ?',
     'mixed': 'دابا نتا: un ressort، la raideur ديالو quarante newtons par mètre، والطول ديالو بلا والو dix centimètres. كنعلقو une masse ما كنعرفوهاش: ودابا الطول ديالو هو quinze centimètres. شحال هي la masse؟',
     'pointage': [('un ressort، la raideur', 'm:donnees'), ('كنعلقو une masse', 'm:accroche')],
     'centre': [('k = 40 N/m ; l₀ = 10 cm ; l = 15 cm', 'un ressort، la raideur')],
     'apres_reponse': apres('dl', 'T', 'm'),
     'question': {'type': 'qcm', 'prompt': 'k = 40 N/m, l₀ = 10 cm, l = 15 cm (g = 10 N/kg). La masse vaut…',
                  'options': ['200 g', '2 kg', '20 g'], 'correct': 0,
                  'dit': 'شوف هاد السؤال: شحال هي la masse؟',
                  'demo': ('l’allongement: delta l égale quinze moins dix، cinq centimètres، يعني zéro virgule zéro cinq mètre. la loi de Hooke: T égale quarante fois zéro virgule zéro cinq، deux newtons. l’équilibre: P égale T، إذن m égale T sur g، deux sur dix، zéro virgule deux kilogramme، يعني deux cents grammes.',
                           [('Δl = 15 − 10 = 5 cm = 0,05 m', 'l’allongement', 'dl'), ('T = k·Δl = 40 × 0,05 = 2 N', 'la loi de Hooke', 'T'),
                            ('P = T ⇒ m = T/g = 2/10 = 0,2 kg = 200 g', 'l’équilibre', 'm')]),
                  'reactions': {0: ('برافو! T égale deux newtons، و m égale zéro virgule deux kilogramme، يعني deux cents grammes.', 'Bravo : T = 2 N, m = 0,2 kg = 200 g.'),
                                1: (('نسيتي تقسم على g. m égale T sur g.', 'Tu as oublié de diviser par g : m = T/g.'),
                                    ('الجواب deux cents grammes: T égale deux newtons، و m égale deux sur dix.', 'T = 2 N ; m = 2/10 = 0,2 kg = 200 g.')),
                                2: (('شوف delta l: خاصو يكون ب mètres، zéro virgule zéro cinq، ماشي cinq.', 'Δl doit être en mètres : 0,05 m.'),
                                    ('الجواب deux cents grammes: delta l zéro virgule zéro cinq، T deux newtons، m zéro virgule deux kilogramme.', 'Δl = 0,05 m ; T = 2 N ; m = 0,2 kg = 200 g.'))}}},
  ]},
]
