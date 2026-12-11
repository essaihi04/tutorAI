"""Correctif de l'agent 3 (11 décembre 2026, « plus de réalisme ») : conductimétrie (conductimetrie.html) et pression
(pression.html). Textes dits changés : seulement par SCISSION des deux voix trop longues (ci_g5_droite, ci_g5b_rapport),
mot pour mot (aucun mot ajouté ni retiré) ; nouvelles diapositives ci_g5a_expression et ci_g5b_sigma_f.
ci_g4b_tableau reçoit sa scène (vue tableau). Ailleurs : pointage, centre, visual."""
B = '/media/simulations/chimie/cinetique-tableau/'
CO, PR = B + 'conductimetrie.html', B + 'pression.html'


def pu(mot, moment):
    return {"mot": mot, "commande": "play_until", "parametres": {"moment": moment}}


def rp(mot, repere):
    return {"mot": mot, "repere": repere}


def couper(texte, debut_b):
    """Coupe `texte` juste avant `debut_b` (qui doit y être une fois) : (partie A, partie B), sans rien perdre."""
    assert texte.count(debut_b) == 1, debut_b
    i = texte.index(debut_b)
    a, b = texte[:i].rstrip(), texte[i:].strip()
    assert (a + ' ' + b).split() == texte.split()
    return a, b


def apply(deck, S, inserer_avant, inserer_apres):
    # ── ci_g1_cellule : la scène est la même, en grand ; la carte G = k·σ reste (une seule) ──
    d = S['ci_g1_cellule']
    d['visual'].update(caption="La cellule plongée dans la soude ; l’afficheur du conductimètre donne G",
                       alt="Un bécher étiqueté « soude », une cellule à deux plaques plongée dedans et reliée par un fil au conductimètre ; l’afficheur monte jusqu’à 2,49 mS ; à la craie G = k·σ, k constante de cellule, σ en S/m ; des ions Na⁺ et HO⁻ bougent dans la solution")

    # ── ci_g2_ions : deux montages réels, compte-gouttes, afficheur qui monte ──
    d = S['ci_g2_ions']
    d['visual'].update(alt="Deux béchers sur la paillasse, chacun avec sa cellule et son conductimètre : à gauche « eau », l’afficheur indique 0,01 mS ; à droite « Na⁺ + HO⁻ », 2,49 mS ; un compte-gouttes verse des ions Na⁺ + Cl⁻ dans l’eau et l’afficheur de gauche monte à 1,26 mS")

    S['ci_g1_cellule']['concentration'].pop('centre', None)   # G = k·σ est écrit par la scène au même mot
    # ── ci_g3_formule : même déroulé (la question ne bouge pas) ; ses deux cartes sont écrites par la scène ──
    S['ci_g3_formule']['concentration'].pop('centre', None)

    # ── ci_g4_descend : l’équation est écrite par la scène au mot « المعادلة » (plus de carte) ──
    d = S['ci_g4_descend']; c = d['concentration']
    c['pointage'] = [
        pu("فهاد le bécher", 'melange'), rp("فهاد le bécher", 'becher'),
        pu("المعادلة", 'equation'), rp("المعادلة", 'equation'),
        pu("شوف l'afficheur: sigma كتهبط", 'descend'), rp("شوف l'afficheur: sigma كتهبط", 'afficheur'),
        rp("le chronomètre كيدور", 'chrono'),
        pu("نشوفو ب la loupe", 'loupe'), rp("نشوفو ب la loupe", 'loupe'),
        rp("كل ion hydroxyde", 'ion_ho'),
        pu("وكيجي فبلاصتو ion acétate", 'remplace'), rp("وكيجي فبلاصتو ion acétate", 'ion_acetate'),
        pu("و les ions sodium؟", 'na_spectateur'), rp("و les ions sodium؟", 'ion_na'),
        pu("وفاللخر، sigma f", 'final'), rp("وفاللخر، sigma f", 'courbe'),
    ]
    c.pop('centre', None)
    d['visual'].update(caption="σ descend sur l’afficheur ; chaque lecture vole vers la courbe σ(t)",
                       alt="Le bécher de l’exemple B étiqueté « mélange », sur un agitateur, cellule plongée ; un flacon d’ester est versé dans la soude ; l’afficheur du conductimètre descend de 0,249 à 0,091 S/m pendant qu’un chronomètre tourne ; chaque valeur lue vole vers son point de la courbe σ(t) ; une loupe montre les ions HO⁻ remplacés un à un par des CH₃COO⁻, les Na⁺ inchangés ; l’équation écrite en haut")

    # ── ci_g4b_tableau : NOUVELLE scène (avant : aucun visuel) ──
    d = S['ci_g4b_tableau']; c = d['concentration']
    d['visual'] = {"kind": "simulation", "url": CO + "?vue=tableau",
                   "caption": "100 mL de soude : n₀(HO⁻) = 1,0 mmol ; HO⁻ limitant",
                   "alt": "Un bécher de 100 mL de soude sur un agitateur, étiqueté « Na⁺ + HO⁻ » et « 1,0·10⁻² mol/L » ; une loupe montre quatre Na⁺ et quatre HO⁻. À la craie : n₀(HO⁻) = [HO⁻]₀·V, V = 100 mL = 0,100 L, n₀(HO⁻) = 1,0·10⁻² × 0,100 = 1,0 mmol. Un flacon d’ester est versé en excès ; le tableau d’avancement se remplit ligne par ligne (initial, en cours, final) pendant que, dans la loupe, les HO⁻ sont remplacés un à un par des CH₃COO⁻ ; HO⁻ limitant : x_max = n₀(HO⁻) = 1,0 mmol ; Na⁺ : n₀"}
    c['demarrer'] = 'reset'
    c['pointage'] = [
        pu("فالبداية: la soude", 'soude'), rp("فالبداية: la soude", 'becher'),
        pu("n zéro ديال les ions hydroxyde égale", 'n0'), rp("n zéro ديال les ions hydroxyde égale", 'calcul'),
        pu("la conversion", 'conversion'),
        pu("l'application numérique", 'application'),
        pu("يعني une millimole", 'resultat'),
        pu("شوف le tableau", 'ester'), rp("شوف le tableau", 'tableau'),
        pu("les ions hydroxyde: n zéro moins x", 'en_cours'), rp("les ions hydroxyde: n zéro moins x", 'ligne_en_cours'),
        pu("l'ion acétate و l'éthanol: x", 'produits'), rp("l'ion acétate و l'éthanol: x", 'loupe'),
        pu("هوما le réactif limitant", 'final'), rp("هوما le réactif limitant", 'ligne_finale'),
        pu("إذن x max égale n zéro", 'xmax'), rp("إذن x max égale n zéro", 'xmax'),
        pu("و les ions sodium ما كيتفاعلوش", 'sodium'), rp("و les ions sodium ما كيتفاعلوش", 'sodium'),
        pu("بطريقة أخرى", 'remplace'), rp("بطريقة أخرى", 'loupe'),
    ]
    c.pop('centre', None)   # la scène écrit tout le calcul et le tableau
    d['screen_content'].pop('table', None)

    # ── ci_g5_droite (1332 caractères) → ci_g5a_expression (la relation) + ci_g5_droite (la droite) ──
    d = S['ci_g5_droite']
    ma, mb = couper(d['speech_text']['mixed'], "دابا نرسمو sigma en fonction de x.")
    fa, fb = couper(d['speech_text']['fr'], "Traçons sigma en fonction de x.")
    sc = d['screen_content']
    nouvelle = {
        "id": "ci_g5a_expression", "slide_type": d.get('slide_type', 'explanation'),
        "title": "σ en fonction de x : la relation",
        "screen_content": {
            "lead": "Pourquoi σ change-t-elle avec x ?",
            "bullets": sc['bullets'][:4],
            "student_trace": "Exemple B : σ = λ(Na⁺)·[Na⁺] + λ(HO⁻)·[HO⁻] + λ(CH₃COO⁻)·[CH₃COO⁻] ; tableau : [Na⁺] = n₀/V, [HO⁻] = (n₀ − x)/V, [CH₃COO⁻] = x/V ; donc σ = σ₀ − (λ(HO⁻) − λ(CH₃COO⁻))·x/V avec σ₀ = (λ(Na⁺) + λ(HO⁻))·n₀/V (V en m³).",
        },
        "visual": {"kind": "simulation", "url": CO + "?vue=expression",
                   "caption": "Trois ions dans la solution ; leurs concentrations ; σ(x)",
                   "alt": "Le bécher de l’exemple B sur l’agitateur, cellule plongée, l’afficheur indique 0,170 S/m ; une loupe montre trois sortes d’ions, Na⁺, HO⁻ et CH₃COO⁻, comptés 1, 2, 3 ; à côté s’écrivent [Na⁺] = n₀/V, [HO⁻] = (n₀ − x)/V, [CH₃COO⁻] = x/V, puis σ = σ₀ − (λ(HO⁻) − λ(CH₃COO⁻))·x/V"},
        "speech_text": {"fr": fa, "mixed": ma},
        "concentration": {
            "demarrer": "reset",
            "pointage": [
                pu("فالمحلول كاينين trois ions", 'trois_ions'), rp("فالمحلول كاينين trois ions", 'loupe'),
                pu("la concentration de sodium égale n zéro sur V", 'conc_na'), rp("la concentration de sodium égale n zéro sur V", 'conc_na'),
                pu("la concentration d'hydroxyde égale n zéro moins x", 'conc_ho'), rp("la concentration d'hydroxyde égale n zéro moins x", 'conc_ho'),
                pu("و la concentration d'acétate égale x sur V", 'conc_ac'), rp("و la concentration d'acétate égale x sur V", 'conc_ac'),
                pu("إذن sigma égale sigma zéro", 'relation'), rp("إذن sigma égale sigma zéro", 'relation'),
            ],
            "centre": [
                {"texte": "σ = λ(Na⁺)·[Na⁺] + λ(HO⁻)·[HO⁻] + λ(CH₃COO⁻)·[CH₃COO⁻]", "mot": "la formule: sigma égale lambda sodium"},
                {"texte": "σ = (λ(Na⁺) + λ(HO⁻))·n₀/V − (λ(HO⁻) − λ(CH₃COO⁻))·x/V", "mot": "من بعد كنجمعو"},
                {"texte": "σ₀ = (λ(Na⁺) + λ(HO⁻))·n₀/V", "mot": "ف x égale zéro"},
            ],
            "cahier": "σ = λ(Na⁺)·[Na⁺] + λ(HO⁻)·[HO⁻] + λ(CH₃COO⁻)·[CH₃COO⁻] ; [Na⁺] = n₀/V, [HO⁻] = (n₀ − x)/V, [CH₃COO⁻] = x/V.\nσ = σ₀ − (λ(HO⁻) − λ(CH₃COO⁻))·x/V (V en m³).",
        },
        "competence_ids": list(d['competence_ids']),
    }
    inserer_avant('ci_g5_droite', nouvelle)
    d['speech_text'] = {**d['speech_text'], 'fr': fb, 'mixed': mb}
    d['title'] = "σ en fonction de x : une droite"
    d['screen_content'] = {
        "lead": "σ en fonction de x : quelle courbe ?",
        "bullets": [
            "σ = σ₀ − (λ(HO⁻) − λ(CH₃COO⁻))·x/V : σ est une fonction affine de x.",
            "Graphe σ(x) : de (0 ; σ₀ = 0,249 S/m) à (x_max = 1,0 mmol ; σ_f = 0,091 S/m).",
            "Une droite qui descend car λ(HO⁻) > λ(CH₃COO⁻) : chaque mmol de HO⁻ consommée fait baisser σ de la même quantité.",
        ],
        "student_trace": "σ = σ₀ − (λ(HO⁻) − λ(CH₃COO⁻))·x/V : σ(x) est une droite qui descend de (0 ; σ₀ = 0,249 S/m) à (x_max = 1,0 mmol ; σ_f = 0,091 S/m), car λ(HO⁻) > λ(CH₃COO⁻).",
    }
    c = d['concentration']
    c['pointage'] = [
        pu("دابا نرسمو sigma en fonction de x", 'axes'),
        rp("l'axe horizontal", 'axe_x'), rp("و l'axe vertical", 'axe_sigma'),
        pu("هادي النقطة اللولة", 'point_initial'), rp("هادي النقطة اللولة", 'point_initial'),
        pu("هادي النقطة الثانية", 'point_final'), rp("هادي النقطة الثانية", 'point_final'),
        pu("خط مستقيم", 'droite'), rp("خط مستقيم", 'droite'),
        pu("ها هي la relation", 'relation'), rp("ها هي la relation", 'relation'),
    ]
    c['centre'] = [{"texte": "σ(x) : droite de (0 ; σ₀) à (x_max ; σ_f)", "mot": "خط مستقيم"}]
    d['visual'].update(caption="Chaque couple (x ; σ) vole vers le graphe : une droite de σ₀ à σ_f",
                       alt="À gauche le bécher de l’exemple B et l’afficheur du conductimètre ; chaque couple (x ; σ) lu part de l’afficheur et se pose sur le graphe σ (S/m) en fonction de x (mmol) : (0 ; 0,249), (1,0 ; 0,091), puis les points intermédiaires, alignés sur une droite qui descend ; la relation σ = σ₀ − (λ(HO⁻) − λ(CH₃COO⁻))·x/V écrite au-dessus")

    # ── ci_g5b_rapport (1179 caractères) → ci_g5b_sigma_f (σ_f) + ci_g5b_rapport (x en fonction de σ) ──
    d = S['ci_g5b_rapport']
    ma, mb = couper(d['speech_text']['mixed'], "دابا جوج فروقات من la relation:")
    fa, fb = couper(d['speech_text']['fr'], "Maintenant deux différences tirées de la relation")
    sc = d['screen_content']
    nouvelle = {
        "id": "ci_g5b_sigma_f", "slide_type": d.get('slide_type', 'explanation'),
        "title": "σ_f : la conductivité à l’état final",
        "screen_content": {
            "lead": "Que vaut σ à la fin de la réaction ?",
            "bullets": sc['bullets'][:2],
            "student_trace": "État final (x_max = n₀) : [HO⁻]_f = 0 ; [Na⁺] = [CH₃COO⁻]_f = 10 mol/m³ ; σ_f = λ(Na⁺)·[Na⁺] + λ(CH₃COO⁻)·[CH₃COO⁻]_f = 5,01·10⁻³ × 10 + 4,09·10⁻³ × 10 = 0,091 S/m.",
        },
        "visual": {"kind": "simulation", "url": CO + "?vue=droite&depart=relation",
                   "caption": "À l’état final : plus de HO⁻, σ_f = 0,091 S/m",
                   "alt": "La droite σ(x) de l’exemple B, de (0 ; 0,249) à (1,0 mmol ; 0,091) ; le bécher à l’état final : dans la solution, les ions Na⁺ et CH₃COO⁻ seulement ; à la craie [Na⁺] = [CH₃COO⁻] = 10 mol/m³, σ_f = 5,01·10⁻³ × 10 + 4,09·10⁻³ × 10 = 0,0501 + 0,0409 = 0,091 S/m"},
        "speech_text": {"fr": fa, "mixed": ma},
        "concentration": {
            "demarrer": "reset",
            "pointage": [
                rp("دابا sigma f", 'point_final'),
                pu("بقاو غير les ions sodium و les ions acétate", 'etat_final'), rp("بقاو غير les ions sodium و les ions acétate", 'etat_final'),
                pu("l'application numérique", 'sigma_f_an'),
                pu("égale zéro virgule zéro quatre-vingt-onze siemens par mètre", 'sigma_f'),
            ],
            "centre": [{"texte": "σ_f = λ(Na⁺)·[Na⁺] + λ(CH₃COO⁻)·[CH₃COO⁻]", "mot": "إذن sigma f égale lambda sodium"}],
            "cahier": "État final : [HO⁻] = 0 ; σ_f = λ(Na⁺)·[Na⁺] + λ(CH₃COO⁻)·[CH₃COO⁻]_f = 0,091 S/m.",
        },
        "competence_ids": list(d['competence_ids']),
    }
    inserer_avant('ci_g5b_rapport', nouvelle)
    d['speech_text'] = {**d['speech_text'], 'fr': fb, 'mixed': mb}
    d['title'] = "x = x_max·(σ₀ − σ)/(σ₀ − σ_f)"
    d['screen_content'] = {"lead": "Comment tirer x de σ, sans connaître V ?", "bullets": sc['bullets'][2:],
                           "student_trace": "σ₀ − σ = (λ(HO⁻) − λ(CH₃COO⁻))·x/V et σ₀ − σ_f = (λ(HO⁻) − λ(CH₃COO⁻))·x_max/V ; on divise : x = x_max·(σ₀ − σ)/(σ₀ − σ_f)."}
    d['visual'] = {"kind": "simulation", "url": CO + "?vue=droite&depart=sigma_f",
                   "caption": "De σ à x : x = x_max·(σ₀ − σ)/(σ₀ − σ_f)",
                   "alt": "La droite σ(x) de (0 ; σ₀) à (x_max ; σ_f), σ_f = 0,091 S/m écrit dessous ; la relation x = x_max·(σ₀ − σ)/(σ₀ − σ_f) s’écrit dans un cadre à côté de la droite"}
    c = d['concentration']
    c['pointage'] = [
        pu("إذن x égale x max، fois", 'inverse'), rp("إذن x égale x max، fois", 'inverse'),
        rp("يلا sigma égale sigma zéro، x égale zéro", 'point_initial'),
        rp("ويلا sigma égale sigma f، x égale x max", 'point_final'),
    ]
    c['centre'] = [
        {"texte": "σ₀ − σ = (λ(HO⁻) − λ(CH₃COO⁻))·x/V", "mot": "دابا جوج فروقات من la relation"},
        {"texte": "(σ₀ − σ)/(σ₀ − σ_f) = x/x_max", "mot": "كنقسمو وحدة على الأخرى"},
    ]
    c['cahier'] = "(σ₀ − σ)/(σ₀ − σ_f) = x/x_max, donc x = x_max·(σ₀ − σ)/(σ₀ − σ_f) : σ = σ₀ → x = 0 ; σ = σ_f → x = x_max."

    # ── ci_g6_calcul : la lecture de l’afficheur vole dans la formule ; le calcul s’écrit au mot ──
    d = S['ci_g6_calcul']; c = d['concentration']
    p = c['pointage']
    i = next(k for k, e in enumerate(p) if e.get('mot') == "ونحطو هاد النقطة")
    p[i:i] = [pu("l'application numérique: x égale", 'application'), pu("les différences: un virgule zéro", 'differences'),
              pu("le résultat: x égale", 'resultat')]
    c.pop('centre', None)   # la scène écrit la lecture, le calcul et le résultat
    d['visual'].update(alt="À gauche la courbe σ(t) qui descend, une poignée sur t = 10 min et la lecture 0,170 S/m ; en haut à droite l’afficheur du conductimètre et le chronomètre à 10 min ; la valeur de l’afficheur vole dans x = x_max·(σ₀ − σ)/(σ₀ − σ_f) ; x = 1,0 × 0,079/0,158 = 0,50 mmol ; le point (10 min ; 0,50 mmol) se pose sur la courbe x(t)")

    # ── ci_p1_ballon : ballon étiqueté, ruban mangé, bulles, manomètre, P(t) par les lectures ; l’équation écrite par la scène ──
    d = S['ci_p1_ballon']; c = d['concentration']
    c['pointage'] = [
        pu("شوف le montage", 'montage'), rp("واحد le ballon", 'ballon'), rp("ب واحد le bouchon", 'bouchon'),
        rp("ومربوط ب le manomètre", 'manometre'),
        pu("دابا نحطو le ruban", 'ruban'), rp("دابا نحطو le ruban", 'ruban'),
        pu("كيخرجو des bulles", 'bulles'), rp("كيخرجو des bulles", 'bulles'),
        pu("la pression كتطلع", 'monte'), rp("شوف l'afficheur", 'afficheur'),
        pu("هادا le palier", 'palier'), rp("هادا le palier", 'courbe'),
        pu("المعادلة", 'equation'), rp("المعادلة", 'equation'),
    ]
    c.pop('centre', None)
    d['visual'].update(caption="Le ruban de magnésium disparaît, P monte puis palier",
                       alt="Un ballon étiqueté « acide chlorhydrique » posé sur son valet, bouché et relié par un tube au manomètre ; un ruban de magnésium tombe dans l’acide, raccourcit, des bulles de dihydrogène montent et des molécules H₂ s’accumulent au-dessus du liquide ; l’afficheur du manomètre monte de 101,3 à 103,8 kPa pendant qu’un chronomètre tourne ; chaque lecture vole vers son point de la courbe P(t), qui monte jusqu’au palier 103,8 kPa ; l’équation écrite en bas")

    # ── ci_p2_relation : l’air (P₀), le H₂ qui s’ajoute, puis les relations au mot (la question ne bouge pas) ──
    d = S['ci_p2_relation']; c = d['concentration']
    c['pointage'] = [
        pu("فالبداية، le ballon فيه l'air", 'air'), rp("فالبداية، le ballon فيه l'air", 'ballon'),
        pu("P égale P zéro plus P de H deux", 'pression_h2'), rp("P égale P zéro plus P de H deux", 'pression_h2'),
        pu("la loi des gaz parfaits", 'gaz_parfait'), rp("la loi des gaz parfaits", 'gaz_parfait'),
        pu("ومن le tableau d'avancement", 'hydrogene'), rp("n de H deux égale x", 'ligne_h2'),
        pu("إذن: x égale P moins P zéro", 'relation'), rp("إذن: x égale P moins P zéro", 'relation'),
        pu("x max égale P max moins P zéro", 'xmax'), rp("x max égale P max moins P zéro", 'xmax'),
        pu("كنقسمو", 'rapport'), rp("كنقسمو", 'rapport'),
        pu("رد البال للوحدات", 'unites'), rp("رد البال للوحدات", 'unites'),
        rp("نعاود نقرا", 'relation'),
    ]
    c.pop('centre', None)   # la scène écrit les quatre relations
    d['visual'].update(caption="L’air garde P₀ ; le H₂ formé ajoute P(H₂) = P − P₀",
                       alt="À gauche le ballon fermé relié au manomètre : d’abord des molécules d’air (N₂, O₂) et 101,3 kPa ; puis des molécules H₂ s’ajoutent et l’afficheur monte à 103,8 kPa. À la craie : P = P₀ + P(H₂), P(H₂)·V = n(H₂)·R·T, la ligne « en cours » du tableau (n(H₂) = x), x = (P − P₀)·V/(R·T), x_max = (P_max − P₀)·V/(R·T), x = x_max·(P − P₀)/(P_max − P₀), et le piège des unités en rose")

    # ── ci_p3_volume : l’éprouvette se remplit bulle par bulle ; 24 mL vole dans x = V(H₂)/V_m ──
    d = S['ci_p3_volume']; c = d['concentration']
    c['pointage'] = [
        pu("شوف le montage", 'montage'), rp("une éprouvette graduée", 'eprouvette'), rp("واحد la cuve", 'cuve'),
        pu("le dihydrogène كيدخل", 'gaz'),
        pu("كنقراو le volume", 'lecture'), rp("على la graduation", 'graduation'),
        pu("والعلاقة: x égale V de H deux", 'relation'), rp("والعلاقة: x égale V de H deux", 'relation'),
        pu("فاللخر، x égale une millimole", 'application'), rp("فاللخر، x égale une millimole", 'application'),
    ]
    c.pop('centre', None)   # la scène écrit x = V(H₂)/V_m et l’application
    d['visual'].update(caption="Le gaz chasse l’eau de l’éprouvette : V(H₂) = 24 mL, x = V(H₂)/V_m",
                       alt="Le ballon d’acide chlorhydrique où le magnésium réagit, relié par un tube à une éprouvette graduée retournée sur une cuve à eau ; les bulles de dihydrogène montent une à une et le niveau de l’eau descend de 0 à 24 mL pendant qu’un chronomètre tourne ; la lecture V(H₂) = 24 mL s’allume puis vole dans x = 24·10⁻³ L/24 L/mol = 1,0 mmol ; x = V(H₂)/V_m et V_m = 24 L/mol dans un cadre")
