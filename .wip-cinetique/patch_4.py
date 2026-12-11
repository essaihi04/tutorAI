"""Correctif de l’agent 4 (11 décembre 2026, « plus de réalisme ») : vitesse.html, temperature.html, demi-reaction.html.
Textes dits réécrits (trop longs) : ci_v6b_espece (1096 → ≤ 900), ci_v6_epuisement (992 → ≤ 900). Ailleurs : pointage,
cartes, légende du visuel seulement."""
V6B_MIXED = "شي مرات le sujet كيعطينا la quantité ولا la concentration ديال réactif ولا produit، ماشي x. شوف la courbe ديال l'eau oxygénée: كتهبط، حيت هي réactif. من le tableau: la quantité d'eau oxygénée égale n zéro moins x، و n zéro ما كيتبدلش، إذن d x sur d t égale moins d n sur d t. إذن v égale moins un sur V، fois d n d'eau oxygénée sur d t. و V ما كيتبدلش، إذن v égale moins d de la concentration sur d t. ول le produit، le diiode: n de I deux égale x، إذن v égale d de la concentration de diiode sur d t، بلا moins. رد البال: ل réactif، ديما moins، باش v تكون موجبة. دابا مثال: la tangente à t égale zéro، كتدوز من vingt millimoles par litre، و zéro ف huit minutes. la pente égale zéro moins vingt، sur huit moins zéro، égale moins deux virgule cinq millimoles par litre et par minute. le résultat: v de zéro égale moins moins deux virgule cinq، يعني deux virgule cinq، نفس القيمة اللي لقينا ب x."
V6B_FR = "Parfois le sujet donne la quantité ou la concentration d'un réactif ou d'un produit, pas x. Regarde la courbe de l'eau oxygénée : elle descend, car c'est un réactif. D'après le tableau : la quantité d'eau oxygénée égale n zéro moins x, et n zéro ne change pas, donc d x sur d t égale moins d n sur d t. Donc v égale moins un sur V, fois d n d'eau oxygénée sur d t. Et V ne change pas, donc v égale moins d de la concentration sur d t. Pour le produit, le diiode : n de I deux égale x, donc v égale d de la concentration de diiode sur d t, sans signe moins. Attention : pour un réactif, toujours le signe moins, pour que v soit positive. Exemple : la tangente à t égale zéro passe par vingt millimoles par litre, et par zéro à huit minutes. La pente égale zéro moins vingt, sur huit moins zéro, égale moins deux virgule cinq millimoles par litre et par minute. Le résultat : v de zéro égale moins moins deux virgule cinq, soit deux virgule cinq, la même valeur que par x."
V6_MIXED = "علاش la vitesse كتنقص؟ شوف على اليمين la courbe ديال la concentration ديال l'eau oxygénée. فالبداية، كاينة deux virgule zéro millimoles sur zéro virgule cent litre، يعني vingt millimoles par litre. من بعد، la concentration كتنقص، وفاللخر كتقرب ل zéro. دابا شوف la loupe على le bécher. فالبداية les entités ديال le réactif كثار، وكيتلاقاو بزاف. من بعد ولاو قلال، وكيتلاقاو قليل. la réaction كتوقع ب des chocs efficaces بين les entités ديال le réactif: entités قلال، إذن moins de chocs efficaces par unité de temps. ونفس الفكرة ف l'instant zéro: plus la concentration initiale est grande، plus la vitesse initiale est grande. مثلا يلا زدنا les ions iodure فالبداية، la tangente à l'origine كتولي طالعة كثر، و le palier هو هو، حيت l'eau oxygénée باقا le réactif limitant. إذن les réactifs كيتسالاو، و la vitesse volumique diminue au cours du temps، car la concentration des réactifs diminue."
V6_FR = "Pourquoi la vitesse diminue ? Regarde à droite la courbe de la concentration de l'eau oxygénée. Au début, il y a deux virgule zéro millimoles sur zéro virgule cent litre, soit vingt millimoles par litre. Ensuite, la concentration diminue, et à la fin elle s'approche de zéro. Maintenant regarde la loupe sur le bécher. Au début, les entités de réactif sont nombreuses, et elles se rencontrent souvent. Plus tard, elles sont peu nombreuses, et elles se rencontrent moins souvent. La réaction se fait par des chocs efficaces entre les entités de réactif : moins d'entités, donc moins de chocs efficaces par unité de temps. Même idée à l'instant zéro : plus la concentration initiale est grande, plus la vitesse initiale est grande. Par exemple, avec plus d'ions iodure au départ, la tangente à l'origine est plus raide, et le palier ne change pas, car l'eau oxygénée reste le réactif limitant. Donc les réactifs s'épuisent, et la vitesse volumique diminue au cours du temps, car la concentration des réactifs diminue."

def pu(mot, moment): return {"mot": mot, "commande": "play_until", "parametres": {"moment": moment}}
def rp(mot, repere): return {"mot": mot, "repere": repere}

def apply(deck, S, inserer_avant, inserer_apres):
    # ── vitesse.html ────────────────────────────────────────────────
    s = S['ci_v1_pente']; c = s['concentration']
    c['pointage'] = [
        pu("شوف la courbe", "courbe"), rp("شوف la courbe", "courbe"),
        rp("كنحطو واحد le triangle صغير", "triangle"),
        pu("فالبداية، قرب zéro minute", "debut_raide"), rp("le triangle طويل", "poignee_t"), rp("x كيطلع دغيا", "becher"),
        pu("فالوسط، le triangle كيصغار", "milieu"),
        pu("وفاللخر، قرب quarante minutes", "fin_plate"), rp("x تقريبا ما بقاش كيطلع", "becher"),
        pu("إذن x ديما كيزيد", "phrase"), rp("إذن x ديما كيزيد", "phrase"),
    ]
    s['visual']['caption'] = "La manip et la courbe : le bécher étiqueté brunit et le chronomètre tourne pendant que le point avance sur x(t) ; un petit triangle Δx en Δt = 4 min : grand au début, presque plat à la fin"
    s['visual']['alt'] = "À gauche, le bécher H₂O₂ + I⁻ qui brunit vite puis de moins en moins, et un chronomètre ; à droite, la courbe x(t) à la craie avec des triangles Δx/Δt de plus en plus plats"

    s = S['ci_v2_definition']; c = s['concentration']
    p = c['pointage']; i = next(k for k, e in enumerate(p) if e.get('repere') == 'morceau_V')
    p.insert(i + 1, rp("V هو le volume ديال le mélange", "becher"))
    s['visual']['caption'] = "v(t) = (1/V)·dx/dt : 1/V renvoie au volume du mélange dans le bécher, dx/dt à la pente de la tangente qui suit le chronomètre"
    s['visual']['alt'] = "La formule v(t) = (1/V)·dx/dt à la craie ; une flèche de 1/V vers le volume V du bécher ; une petite courbe x(t) dont la tangente verte suit le chronomètre ; l'unité mol·L⁻¹·min⁻¹"

    s = S['ci_v3_tangente']; c = s['concentration']
    c['pointage'] = [
        pu("شوف la courbe", "courbe"), rp("شوف la courbe", "courbe"),
        {"mot": "كنختارو la date t égale zéro", "commande": "set_parameters", "parametres": {"t": 0}},
        pu("هادا هو le point", "point"), rp("هادا هو le point", "point_contact"),
        pu("دابا كنرسمو la tangente", "tangente"), rp("دابا كنرسمو la tangente", "tangente"),
        pu("كناخدو deux points", "deux_points"), rp("le point A", "point_A"), rp("le point B", "point_B"),
        pu("la pente égale delta x sur delta t", "formule_pente"), rp("la pente égale delta x sur delta t", "triangle"),
        pu("égale deux virgule zéro moins zéro", "lectures"),
        pu("le résultat", "pente"), rp("le résultat", "pente"),
    ]
    s['visual']['caption'] = "La règle se pose sur la courbe à t = 0 : la tangente passe par A (0 ; 0) et B (8 min ; 2,0 mmol) ; les deux lectures du triangle volent dans pente = Δx/Δt = 0,25 mmol/min"
    s['visual']['alt'] = "Une règle transparente se pose sur la courbe x(t) ; la tangente verte, le triangle Δx/Δt allumé, les lectures 2,0 − 0 et 8 − 0 qui volent dans la fraction, le résultat 0,25 mmol/min encadré"

    s = S['ci_v4_bareme']; c = s['concentration']
    c['pointage'] = [
        pu("اللولة، la relation", "relation"), rp("اللولة، la relation", "relation"),
        pu("الثانية، la pente", "pente"), rp("الثانية، la pente", "pente"),
        pu("الثالثة، l'application numérique", "conversion"), rp("الثالثة، l'application numérique", "conversion"),
        pu("v de zéro égale un sur zéro virgule cent", "application"), rp("v de zéro égale un sur zéro virgule cent", "application"),
        pu("le résultat", "resultat"), rp("le résultat", "resultat"),
        pu("رد البال", "piege"), rp("رد البال", "piege"),
    ]
    s['visual']['caption'] = "Le barème en trois lignes : V = 100 mL lu sur l'étiquette du bécher vole dans la conversion 0,100 L, puis dans v(0) = (1/0,100) × 0,25 = 2,5 mmol·L⁻¹·min⁻¹"
    s['visual']['alt'] = "À gauche, le bécher étiqueté V = 100 mL ; à droite, les lignes du calcul de v(0) qui s'allument une à une ; le piège : V en litres, pas en mL"

    s = S['ci_r1_litres']; c = s['concentration']
    c['pointage'] = [
        pu("السطر اللول", "relation"), rp("السطر اللول", "relation"),
        pu("السطر التاني", "pente"), rp("السطر التاني", "pente"),
        pu("السطر التالت", "conversion"), rp("رد البال، V باللتر", "conversion"),
        pu("إذن un sur zéro virgule cent", "application"), rp("إذن un sur zéro virgule cent", "application"),
        pu("le résultat: deux virgule cinq", "resultat"), rp("le résultat: deux virgule cinq", "resultat"),
        pu("le piège:", "piege"), rp("le piège:", "piege"),
    ]

    s = S['ci_v6b_espece']; c = s['concentration']
    s['speech_text']['mixed'] = V6B_MIXED; s['speech_text']['fr'] = V6B_FR
    s['visual']['url'] = "/media/simulations/chimie/cinetique-tableau/vitesse.html?vue=espece"
    s['visual']['caption'] = "La vitesse à partir de [H₂O₂](t) (réactif, signe moins) ou de [I₂](t) (produit) : la tangente à t = 0 passe par (0 ; 20) et (8 ; 0), pente −2,5, v(0) = 2,5 mmol·L⁻¹·min⁻¹"
    s['visual']['alt'] = "À gauche le bécher et le chronomètre ; à droite, la courbe bleue [H₂O₂] qui descend de 20 mmol/L vers 0 et la courbe orange [I₂] qui monte ; la règle pose la tangente à t = 0, sa pente et v(0) écrits à côté"
    c['centre'] = [
        {"texte": "n(H₂O₂) = n₀ − x ⇒ dx/dt = −dn(H₂O₂)/dt", "mot": "la quantité d'eau oxygénée égale n zéro moins x"},
        {"texte": "v = −(1/V)·dn(H₂O₂)/dt", "mot": "إذن v égale moins un sur V"},
        {"texte": "V constant : v = −d[H₂O₂]/dt = d[I₂]/dt", "mot": "و V ما كيتبدلش"},
    ]
    c['pointage'] = [
        pu("شوف la courbe ديال l'eau oxygénée", "courbe_reactif"), rp("شوف la courbe ديال l'eau oxygénée", "courbe_reactif"),
        pu("ول le produit، le diiode", "produit"), {"mot": "ول le produit، le diiode", "cible": "centre:2"}, rp("n de I deux égale x", "courbe_produit"),
        {"mot": "رد البال: ل réactif", "cible": "centre:1"},
        pu("دابا مثال", "tangente_reactif"), rp("دابا مثال", "tangente_reactif"),
        pu("la pente égale zéro moins vingt", "pente_reactif"), rp("la pente égale zéro moins vingt", "pente_reactif"),
        pu("le résultat: v de zéro", "resultat"), rp("le résultat: v de zéro", "resultat"),
    ]

    s = S['ci_v6_epuisement']; c = s['concentration']
    s['speech_text']['mixed'] = V6_MIXED; s['speech_text']['fr'] = V6_FR
    s['visual']['caption'] = "[H₂O₂] baisse : dans la loupe posée sur le bécher, de moins en moins d'entités de réactif et de chocs efficaces, pendant que la tangente se couche"
    s['visual']['alt'] = "À droite, la courbe de [H₂O₂] qui descend de 20 mmol/L vers 0, le point suit le chronomètre ; à gauche, une loupe sur le bécher : nombreuses entités H₂O₂ et I⁻ et chocs efficaces (étoiles) au début, peu plus tard"
    c['pointage'] = [
        pu("شوف على اليمين la courbe", "courbe_reactif"), rp("شوف على اليمين la courbe", "courbe_reactif"),
        pu("فالبداية، كاينة deux virgule zéro", "debut"),
        pu("من بعد، la concentration كتنقص", "plus_tard"),
        pu("دابا شوف la loupe", "loupe"), rp("دابا شوف la loupe", "loupe"),
        rp("les entités ديال le réactif كثار", "entites"),
        pu("من بعد ولاو قلال", "loupe_plus_tard"),
        rp("la réaction كتوقع ب des chocs efficaces", "legende"),
        pu("إذن les réactifs كيتسالاو", "conclusion"), rp("إذن les réactifs كيتسالاو", "conclusion"),
    ]

    s = S['ci_v7_nulle']; c = s['concentration']
    p = c['pointage']; i = next(k for k, e in enumerate(p) if e.get('repere') == 'palier')
    p.insert(i + 1, rp("x ما بقاش كيتبدل", "becher"))

    # ── temperature.html ─────────────────────────────────────────────
    s = S['ci_v8_temperature']
    s['visual']['caption'] = "Le même mélange à 20 °C et dans un bain-marie à 40 °C : deux béchers étiquetés avec thermomètre et chronomètre ; le chaud brunit plus vite, les deux courbes se tracent ensemble ; tangentes à l'origine trois fois plus raide, même palier ; le curseur θ change la température"
    s['visual']['alt'] = "À gauche, le bécher témoin à 20 °C et le bécher dans un bain-marie fumant à 40 °C, chacun avec son thermomètre et son chronomètre ; à droite, les deux courbes x(t), les tangentes à l'origine, leurs pentes, v(0) et le même palier de 2,0 mmol"
    s = S['ci_h4_comparer']
    s['visual']['caption'] = "Le même mélange à 20 °C et à 40 °C : chaque chronomètre marque t₁/₂ quand son bécher est à mi-teinte, la valeur vole sur l'axe des temps ; même x_f/2 = 1,0 mmol ; t₁/₂ ≈ 5,5 min à 20 °C, 1,8 min à 40 °C"
    s['visual']['alt'] = "Deux béchers (20 °C et bain-marie à 40 °C) avec thermomètres et chronomètres ; leurs courbes x(t) ; l'horizontale x_f/2 et les deux verticales ; les valeurs t₁/₂ des chronomètres volent au pied des verticales"

    # ── demi-reaction.html ───────────────────────────────────────────
    s = S['ci_h1_definition']; c = s['concentration']
    p = c['pointage']; i = next(k for k, e in enumerate(p) if e.get('repere') == 'moitie')
    p[i + 1:i + 1] = [pu("la date اللي كيوصل فيها x", "t_demi_chrono"), rp("la date اللي كيوصل فيها x", "chronometre"), rp("كنسميوها t un demi", "t_demi_chrono")]
    s['visual']['caption'] = "Le bécher brunit et le chronomètre tourne pendant que x(t) se trace ; à mi-teinte (x = x_f/2 = 1,0 mmol), le chronomètre s'arrête sur t₁/₂ ≈ 5,5 min et sa valeur vole sur l'axe des temps ; x(t₁/₂) = x_f/2"
    s['visual']['alt'] = "À gauche, le bécher H₂O₂ + I⁻, un nuancier de teinte et un chronomètre ; à droite, la courbe x(t), le palier x_f = 2,0 mmol, l'horizontale x_f/2 et la verticale t₁/₂ ≈ 5,5 min ; x(t₁/₂) = x_f/2 encadré"
    s = S['ci_h2_lecture']
    s['visual']['caption'] = "Lire t₁/₂ en quatre gestes ; à la verticale, on rejoue la manip : le chronomètre s'arrête à 5,5 min quand le bécher est à mi-teinte, et sa valeur vole sous l'axe des temps"
    s['visual']['alt'] = "La courbe x(t) déjà tracée ; 1) x_f sur le palier, 2) x_f/2 entouré sur l'axe x, 3) horizontale, 4) verticale ; à gauche le bécher, le nuancier et le chronomètre arrêté sur 5,5 min ; t₁/₂ ≈ 5,5 min encadré"
    s = S['ci_h3_pieges']; c = s['concentration']
    p = c['pointage']; i = next(k for k, e in enumerate(p) if e.get('mot') == "والفخ الثاني")
    p.insert(i, rp("خاصنا نتسناو le palier", "becher"))
    s['visual']['caption'] = "À t₁/₂ le chronomètre s'arrête, le bécher est à mi-teinte ; il repart jusqu'à 11 min : le bécher n'a pas encore sa teinte finale, x ≈ 1,5 mmol, pas 2,0 ; la moitié se prend sur x_f, jamais sur l'axe des temps"
    s['visual']['alt'] = "Le bécher et son nuancier à x ≈ 1,5 mmol, le chronomètre sur 11 min ; la courbe x(t), t₁/₂ et 2·t₁/₂ sur l'axe des temps ; en rose « x ≈ 1,5 ≠ 2,0 : pas finie » et une croix au milieu de l'axe des temps"
