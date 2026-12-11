# Correctif de l'agent 2 : suivi.html (methodes, prelevement, titrage, mesures) et courbe.html (points, lecture, palier).
# Aucun texte dit ne change : seulement pointage (sur des mots déjà dits), centre, visual.


def apply(deck, S, inserer_avant, inserer_apres):
    def ajoute_apres(d, mot_ref, nouveaux):
        """Insère des entrées de pointage juste après la dernière entrée dont le mot est `mot_ref`."""
        p = d['concentration']['pointage']
        i = max(k for k, e in enumerate(p) if e.get('mot') == mot_ref)
        p[i + 1:i + 1] = nouveaux

    for i in ('ci_o2_methodes', 'ci_p5_choisir'):
        v = S[i]['visual']
        v['alt'] = ("Trois montages peints et animés : une burette sur sa potence qui verse goutte à goutte dans un bécher posé sur "
                    "un agitateur magnétique ; un bécher avec la cellule d'un conductimètre dont l'afficheur défile (σ en S/m) ; un ballon "
                    "fermé où des bulles de H₂ montent du magnésium, relié à un manomètre à afficheur (P en kPa) ; sous chacun "
                    "« V_E → x », « σ → x », « P → x »")

    d = S['ci_m2_trempe']
    d['visual']['alt'] = ("Un grand bécher étiqueté « mélange, 100 mL » qui brunit pendant que le chronomètre tourne ; la pipette y plonge, "
                          "le liquide brun monte jusqu'au trait de jauge (10 mL), puis se vide dans un bécher d'eau glacée avec des glaçons ; "
                          "la teinte du prélèvement reste figée, le grand bécher continue de foncer")

    d = S['ci_m3_titrage']
    ajoute_apres(d, 'كاينة burette', [{'mot': "و l'agitateur magnétique", 'repere': 'agitateur'}])
    d['visual']['caption'] = "Brun → jaune pâle → incolore : à l'équivalence, la burette indique V_E = 12,6 mL"
    d['visual']['alt'] = ("Le montage du titrage : potence, burette graduée étiquetée « S₂O₃²⁻ 0,020 mol/L » dont le niveau descend goutte à "
                          "goutte, bécher du prélèvement brun sur un agitateur magnétique dont le barreau tourne ; la teinte pâlit jusqu'à "
                          "l'incolore ; une loupe sur la graduation montre V_E = 12,6 mL")

    d = S['ci_m3b_calcul']
    d['visual']['alt'] = ("Le montage du titrage à l'équivalence (loupe sur la burette : V_E = 12,6 mL) ; il se range à gauche, l'équation "
                          "du titrage s'écrit à côté, puis V_E vole de la burette vers la relation n(I₂) = C·V_E/2")

    d = S['ci_m3c_calcul']
    v = d['visual']
    v['url'] = '/media/simulations/chimie/cinetique-tableau/suivi.html?vue=titrage&depart=relation'
    v['alt'] = ("Le montage du titrage rangé à gauche ; à côté, le calcul s'écrit ligne par ligne : n(I₂) = C·V_E/2, V_E = 12,6 mL = "
                "12,6·10⁻³ L, n(I₂) = 1,26·10⁻⁴ mol dans le prélèvement, × 10 dans le mélange, x(8 min) = 1,26 mmol")
    # le calcul est écrit sur la scène, ligne par ligne, au mot qui le dit : les cartes qui le répétaient sont retirées
    d['concentration'].pop('centre', None)
    d['concentration']['pointage'] = [
        {'mot': 'la relation: n de I deux', 'commande': 'play_until', 'parametres': {'moment': 'relation'}},
        {'mot': 'la relation: n de I deux', 'repere': 'relation'},
        {'mot': 'la conversion', 'commande': 'play_until', 'parametres': {'moment': 'conversion'}},
        {'mot': 'la conversion', 'repere': 'conversion'},
        {'mot': "l'application numérique", 'commande': 'play_until', 'parametres': {'moment': 'application'}},
        {'mot': "l'application numérique", 'repere': 'application'},
        {'mot': 'إذن كنضربو ف dix', 'commande': 'play_until', 'parametres': {'moment': 'dilution'}},
        {'mot': 'إذن كنضربو ف dix', 'repere': 'dilution'},
        {'mot': 'le résultat: x égale', 'commande': 'play_until', 'parametres': {'moment': 'resultat'}},
        {'mot': 'le résultat: x égale', 'repere': 'resultat'},
        {'mot': 'إذن le mélange فيه dix fois plus', 'repere': 'dilution'},
    ]

    d = S['ci_m1_mesures']
    p = d['concentration']['pointage']
    p.insert(0, {'mot': 'la trempe و le titrage', 'repere': 'station'})
    d['visual']['alt'] = ("Un bécher étiqueté « mélange » qui passe de l'incolore au brun, un chronomètre qui s'arrête à chaque date ; la "
                          "pipette verse un prélèvement dans un tube de l'eau glacée, il est titré à la burette, puis t et x volent dans le "
                          "tableau t (min) | x (mmol) qui se remplit")

    d = S['ci_a4_courbe']
    d['visual']['alt'] = ("Le tableau des mesures à droite ; chaque mesure s'allume et vole vers son point sur le graphe x (mmol) en "
                          "fonction de t (min), les premières lentement, les suivantes plus vite ; puis une courbe lisse bleu clair passe par les points")

    d = S['ci_a5_lecture']
    d['visual']['alt'] = ("La courbe x(t) ; un point jaune avance sur la courbe, le bécher du mélange à côté fonce avec lui et le "
                          "chronomètre suit sa date ; poignée à 8 min, pointillés jusqu'à la courbe puis jusqu'à l'axe des x : 1,26 mmol")

    d = S['ci_a7_palier']
    d['visual']['alt'] = ("La courbe x(t) jusqu'à 40 min ; le bécher du mélange à côté fonce avec le point, puis sa teinte ne change "
                          "plus au palier x_f = 2,0 mmol ; le trait pointillé x_max = 2,0 mmol confondu avec lui ; « x_f = x_max, "
                          "transformation totale »")
    # « x_f = x_max : transformation totale » est écrit sur la scène au même mot : la carte qui le répétait est retirée
    d['concentration'].pop('centre', None)
