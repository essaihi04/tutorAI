"""Correctif de l'agent 1 (11 décembre 2026, « plus de réalisme ») : rappels (prerequis.html) et tableau d'avancement
(avancement.html, limitant.html). Aucun texte dit n'est changé : seulement pointage, centre, visual (+ demarrer de ci_z4b)."""
B = '/media/simulations/chimie/cinetique-tableau/'


def pu(mot, moment):
    return {"mot": mot, "commande": "play_until", "parametres": {"moment": moment}}


def rp(mot, repere):
    return {"mot": mot, "repere": repere}


def inserer(pointage, apres_mot, nouveaux, avant=False):
    """Insère `nouveaux` juste après (ou avant) la dernière entrée dont le mot est `apres_mot`."""
    idx = [i for i, p in enumerate(pointage) if p.get('mot') == apres_mot]
    assert idx, apres_mot
    i = idx[0] if avant else idx[-1] + 1
    pointage[i:i] = nouveaux


def apply(deck, S, inserer_avant, inserer_apres):
    # ── La mole : la balance pèse, la masse vole vers n = m/M ; l'éprouvette pour un liquide ──
    d = S['ci_z1_mole']; c = d['concentration']
    c['pointage'] += [pu("مثلا الما: M égale dix-huit", 'eau'), rp("مثلا الما: M égale dix-huit", 'eau'),
                      pu("ويلا كان شي liquide", 'liquide'), rp("ويلا كان شي liquide", 'liquide')]
    # la scène écrit maintenant l'exemple de l'eau, m = ρ·V et les 36 mL : il reste la relation qu'elle n'écrit pas
    c['centre'] = [{"texte": "Liquide : n = ρ·V/M", "mot": "n égale rho fois V sur M"}]
    d['visual'].update(caption="On pèse : la balance affiche m, puis n = m/M",
                       alt="Des molécules d’eau à la loupe, une boîte de douze œufs comptés un à un, une caisse « la mole » où volent les molécules ; un bécher d’eau posé sur une balance dont l’afficheur monte à 36,0 g, la masse qui vole vers n = m/M = 36/18 = 2,0 mol ; une éprouvette de 36 mL d’eau, m = ρ·V")

    d = S['ci_z2_concentration']
    d['visual'].update(caption="La même quantité dans deux fioles jaugées : C = n/V",
                       alt="Des cristaux bleus sur un verre de montre tombent dans une fiole jaugée de 100 mL complétée au trait (bleu, étiquette C = 20 mmol/L), puis la même quantité dans une fiole de 200 mL, bleu plus pâle (C = 10 mmol/L) ; C = n/V et n = C·V à la craie")

    d = S['ci_z3_ion']
    d['visual'].update(caption="Un électron perdu ou gagné : l’ion",
                       alt="Trois atomes (noyau de protons roses et neutrons gris, électrons bleu ciel) : le sodium perd un électron (Na⁺), le chlore en gagne un (Cl⁻), l’hydrogène perd le sien (H⁺, un proton seul) ; un bécher d’eau salée où les ions Na⁺ et Cl⁻ bougent entre deux électrodes et une lampe qui s’allume")

    d = S['ci_z4_equation']
    d['visual'].update(caption="L’équation, une recette : les coefficients donnent les proportions",
                       alt="L’équation à la craie ; sous chaque espèce, son coefficient allumé à son tour au-dessus de ses molécules peintes ; les réactifs vont à la flèche, un éclair, I₂ et deux H₂O apparaissent ; puis trois fois la recette, et un œuf avec deux verres de lait")

    # ── Les couples : diapositive SANS visuel jusqu'ici → le bécher réel de l'exemple A et l'échange d'électrons à la loupe ──
    d = S['ci_z4b_couples']; c = d['concentration']
    d['visual'] = {"kind": "simulation", "url": B + "prerequis.html?vue=couples",
                   "caption": "I⁻ cède ses électrons, H₂O₂ les capte : le mélange brunit",
                   "alt": "Sur la paillasse, un bécher d’eau oxygénée H₂O₂ versé dans un bécher d’iodure de potassium acidifié : le mélange incolore jaunit puis brunit. Une loupe montre H₂O₂, deux H⁺ et deux ions iodure portant chacun un électron bleu ciel ; les électrons passent des I⁻ à H₂O₂ : I₂ et deux H₂O se forment. À côté s’écrivent Ox + n e⁻ ⇌ Red, les couples H₂O₂/H₂O et I₂/I⁻, les deux demi-équations alignées, les 2 e⁻ barrés, puis l’équation bilan"}
    c['demarrer'] = 'reset'
    c['pointage'] = [
        pu("قبل l'équation", 'flacons'), rp("قبل l'équation", 'flacons'),
        pu("oxydant plus n électrons donne réducteur", 'general'), rp("oxydant plus n électrons donne réducteur", 'general'),
        pu("فالمثال ديالنا عندنا deux couples", 'melange'), rp("فالمثال ديالنا عندنا deux couples", 'becher'),
        pu("اللول: eau oxygénée sur eau", 'couple_1'), rp("اللول: eau oxygénée sur eau", 'couple_1'),
        pu("l'eau oxygénée هي l'oxydant", 'capte'), rp("l'eau oxygénée هي l'oxydant", 'capte'),
        pu("eau oxygénée plus deux H plus plus deux électrons", 'demi_1'), rp("eau oxygénée plus deux H plus plus deux électrons", 'demi_1'),
        pu("التاني: diiode sur ion iodure", 'couple_2'), rp("التاني: diiode sur ion iodure", 'couple_2'),
        pu("l'ion iodure هو le réducteur", 'cede'), rp("l'ion iodure هو le réducteur", 'cede'),
        pu("deux ions iodure donnent diiode plus deux électrons", 'demi_2'), rp("deux ions iodure donnent diiode plus deux électrons", 'demi_2'),
        pu("l'ion iodure عطا deux électrons", 'echange'), rp("l'ion iodure عطا deux électrons", 'echange'),
        pu("كنجمعو الجوج", 'somme'), rp("كنجمعو الجوج", 'somme'),
        pu("le résultat: eau oxygénée", 'bilan'), rp("le résultat: eau oxygénée", 'bilan'),
        rp("بطريقة أخرى: l'ion iodure كيعطي", 'loupe'),
    ]
    # la scène écrit maintenant Ox + n e⁻ ⇌ Red, les deux demi-équations et le bilan : une seule carte reste
    c['centre'] = [{"texte": "Électrons cédés = électrons captés : 2 e⁻", "mot": "نفس العدد"}]

    d = S['ci_z6_gaz']
    d['visual'].update(caption="Les chocs des molécules font la pression",
                       alt="Un ballon fermé peint, des molécules qui rebondissent sur la paroi avec de petits éclairs, un manomètre à afficheur vert (1013 hPa) relié au ballon, dont la valeur et la jauge montent quand on ajoute du gaz, P·V = n·R·T à la craie")

    d = S['ci_z5_pente']; c = d['concentration']
    c['pointage'] += [pu("بطريقة أخرى: يلا كبرنا", 'loupe'), rp("بطريقة أخرى: يلا كبرنا", 'loupe')]
    d['visual'].update(caption="De la pente d’une droite à la tangente d’une courbe",
                       alt="Des axes t (min), x (mmol) ; une droite et son triangle Δt, Δx ; puis la courbe x(t) et sa tangente orange en un point ; une loupe montre que, de très près, la courbe se confond avec sa tangente")

    # ── Le tableau d'avancement : le mélange réel qui brunit sous le tableau, les quantités volent vers les cases ──
    alt_tab = "Le tableau d’avancement à la craie (équation, état initial, en cours, état final) ; dessous, la paillasse : le bécher d’eau oxygénée (2,0 mmol) versé dans le bécher d’iodure de potassium acidifié (10,0 mmol) ; le mélange incolore jaunit puis brunit, et les quantités volent du bécher vers les cases de chaque ligne"
    d = S['ci_a1_tableau']
    d['concentration']['pointage'].append(rp("بطريقة أخرى: l'état initial هو la photo ديال le bécher", 'melange'))
    d['visual'].update(caption="Le mélange de l’exemple A et son tableau d’avancement", alt=alt_tab)
    d = S['ci_a1b_en_cours']
    d['concentration']['pointage'].append(rp("بطريقة أخرى: كل مرة كنديرو la recette", 'melange'))
    d['visual'].update(caption="Le mélange jaunit puis brunit : x avance, ligne par ligne", alt=alt_tab)

    d = S['ci_a2_limitant']
    d['visual'].update(caption="x avance : les colonnes de H₂O₂ et de I⁻ baissent, celle de I₂ (brun) monte ; H₂O₂ est vide la première à x = 2,0 mmol, la plus petite des deux hypothèses ; le curseur n₀(I⁻) change le réactif limitant",
                       alt="Trois colonnes de verre graduées (H₂O₂ et I⁻ incolores, I₂ brun) dont le liquide baisse ou monte quand x avance, les deux hypothèses de x_max écrites et marquées sur l’axe des x, puis la colonne de H₂O₂ vide (« épuisé ») et la réaction qui s’arrête")

    d = S['ci_a3_lien']
    inserer(d['concentration']['pointage'], "ف le bécher", [rp("ملي كنديرو le titrage", 'titrage')], avant=True)
    d['visual'].update(caption="On titre le diiode du mélange : n(I₂) = x",
                       alt="Le tableau d’avancement avec la colonne I₂ entourée, « n(I₂) = x » à la craie ; le mélange brun, une pipette qui prélève, la burette de thiosulfate au-dessus d’un bécher sur l’agitateur : le brun disparaît et n(I₂) vole vers la colonne I₂ ; « on mesure n(I₂) → on connaît x »")

    d = S['ci_a6_composition']
    d['concentration']['pointage'].insert(0, rp("شنو كاين ف le mélange", 'melange'))
    inserer(d['concentration']['pointage'], "نحطو la date", [rp("نحطو la date", 'chronometre')])
    d['visual'].update(caption="À 8 min : le chronomètre, x lu sur la courbe, puis les valeurs qui volent dans la ligne « en cours »",
                       alt="Le tableau d’avancement ; dessous, le mélange à la teinte de 8 min et un chronomètre qui tourne jusqu’à 8 min ; à droite, la courbe x(t) avec le point lu 1,26 mmol ; les valeurs 0,74 ; 7,48 ; 1,26 mmol volent du point vers la ligne « en cours », puis la vérification")

    # cartes du centre que la scène écrit désormais elle-même (à la craie, au mot) : retirées pour ne pas doubler
    for i in ('ci_z2_concentration', 'ci_z5_pente', 'ci_z6_gaz', 'ci_a3_lien', 'ci_a6_composition'):
        S[i]['concentration'].pop('centre', None)
