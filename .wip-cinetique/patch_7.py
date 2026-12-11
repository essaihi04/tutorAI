# Accroche de la vie réelle, avant la carte du chapitre (session principale).
MIXED = ("قبل ما نبداو، شوف هاد التجربة ديال الدار. عندنا جوج ديال الكاس، فيهم الما. فالكاس اللول، la température: dix degrés Celsius. "
         "وفالكاس التاني، la température: soixante degrés Celsius. كنحطو ف كل كاس حبة ديال الدوا، من نفس النوع، وكنطلقو le chronomètre. "
         "شوف le gaz اللي كيطلع: فالكاس التاني كيطلع دغيا. vingt secondes كافية، والحبة سالات. "
         "فالكاس اللول، خاص وقت كثر. quatre-vingt-dix secondes باش تسالي الحبة. نفس la transformation، ولكن ماشي نفس الوقت. "
         "مثال آخر: الماكلة برا التلاجة كتولي خايبة ف أيام قليلة. وفالتلاجة كتبقى مزيانة: la transformation كتمشي بشوية. "
         "إذن la transformation chimique كتاخد الوقت، وهاد الوقت نقدرو نقيسو. فهاد الدرس، غادي نتعلمو كيفاش نتبعو une transformation مع الوقت.")
FR = ("Avant de commencer, regarde cette expérience de la maison. Nous avons deux verres d'eau. Dans le premier verre, la température : dix degrés Celsius. "
      "Dans le second verre, la température : soixante degrés Celsius. On met dans chaque verre un comprimé du même type, et on lance le chronomètre. "
      "Regarde le gaz qui se dégage : dans le second verre il se dégage vite. Vingt secondes suffisent, et le comprimé a disparu. "
      "Dans le premier verre, il faut plus de temps. Quatre-vingt-dix secondes pour que le comprimé disparaisse. La même transformation, mais pas la même durée. "
      "Autre exemple : la nourriture hors du réfrigérateur s'abîme en quelques jours. Au réfrigérateur elle reste bonne : la transformation avance lentement. "
      "Donc la transformation chimique prend du temps, et ce temps, on peut le mesurer. Dans ce cours, nous allons apprendre à suivre une transformation au cours du temps.")
def pu(mot, moment): return {"mot": mot, "commande": "play_until", "parametres": {"moment": moment}}
ACCROCHE = {
    "id": "ci_o0_accroche",
    "slide_type": "situation",
    "title": "Une transformation prend du temps",
    "screen_content": {
        "lead": "Le même comprimé, dans l'eau froide et dans l'eau chaude : lequel disparaît le premier ?",
        "bullets": [
            "Le même comprimé effervescent : 20 s dans l'eau à 60 °C, 90 s dans l'eau à 10 °C.",
            "Un aliment s'abîme en quelques jours à 25 °C ; au réfrigérateur (4 °C) il se conserve.",
            "Une transformation chimique prend du temps : on peut suivre son évolution au cours du temps."
        ],
        "student_trace": "Une transformation chimique prend du temps ; cette durée dépend des conditions (température) et se mesure : c'est le suivi temporel."
    },
    "visual": {
        "kind": "simulation",
        "url": "/media/simulations/chimie/cinetique-tableau/accroche.html",
        "caption": "Le même comprimé dans l'eau froide et dans l'eau chaude ; un aliment sur la table et au réfrigérateur",
        "alt": "Deux verres d'eau peints, l'un à 10 °C avec des glaçons, l'autre à 60 °C qui fume ; le même comprimé effervescent y fait des bulles, un chronomètre tourne : 20 s dans l'eau chaude, 90 s dans l'eau froide ; puis une tomate et un verre de lait qui s'abîment sur la table et restent bons au réfrigérateur"
    },
    "speech_text": {"fr": FR, "mixed": MIXED},
    "concentration": {
        "demarrer": "reset",
        "pointage": [
            pu("عندنا جوج ديال الكاس", "verres"),
            {"mot": "فالكاس اللول، la température", "repere": "verre_froid"},
            {"mot": "وفالكاس التاني، la température", "repere": "verre_chaud"},
            pu("كنحطو ف كل كاس", "comprimes"),
            {"mot": "وكنطلقو le chronomètre", "repere": "chronometre"},
            pu("شوف le gaz", "chaud_fini"),
            {"mot": "والحبة سالات", "repere": "duree_chaud"},
            pu("فالكاس اللول، خاص", "froid_fini"),
            pu("مثال آخر", "frigo"),
            pu("الماكلة برا التلاجة", "jours"),
            {"mot": "وفالتلاجة كتبقى", "repere": "frigo"},
            pu("إذن la transformation chimique", "question"),
        ],
        "centre": [
            {"texte": "Même transformation, durées différentes", "mot": "نفس la transformation"},
        ],
    },
    "competence_ids": [],
}
def apply(deck, S, inserer_avant, inserer_apres):
    inserer_apres('ci_ouverture_cours', ACCROCHE)
