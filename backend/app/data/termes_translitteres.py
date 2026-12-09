"""Les termes scientifiques français écrits en lettres arabes (09/12/2026).

L'utilisateur, sur une séance réelle : « ici le gène et la transcription doivent être dits en français, et les autres
termes scientifiques doivent toujours être lus en français ». Le tuteur avait écrit « فحالة الترانسكريبسيون كيبان
بحال شجرة دالكريسماس. الجذع هو l'ADN ديال الجين ».

Ce ne sont pas des mots arabes : ce sont les mots FRANÇAIS du cours, translittérés. Nos profs les disent en
français, le bac les exige en français, et la voix les prononce mal en lettres arabes. Ils reviennent donc en
français, À L'ÉCRAN comme dans la voix, et dans les pistes des cours (`speech_normalizer`).

Clé : le mot SANS article (« ترانسكريبسيون »). Valeur : le terme français AVEC son article. Un mot court (moins de
six lettres : « جين », « باز ») n'est reconnu qu'avec son article « ال », pour ne toucher aucun mot de la darija.
"""
from __future__ import annotations

TRANSLITTERATIONS: dict[str, str] = {
    # ── SVT : information génétique, expression ──
    "ترانسكريبسيون": "la transcription", "طرانسكريبسيون": "la transcription", "ترانسكريپسيون": "la transcription",
    "تراديكسيون": "la traduction", "طراديكسيون": "la traduction",
    "ريبليكاسيون": "la réplication",
    "جين": "le gène", "جينات": "les gènes", "جينوم": "le génome",
    "كروموزوم": "le chromosome", "كروموزومات": "les chromosomes", "كروموسوم": "le chromosome",
    "كروموسومات": "les chromosomes", "كروماتين": "la chromatine", "كروماتيد": "la chromatide",
    "نوكليوتيد": "le nucléotide", "نوكليوتيدات": "les nucléotides",
    "بروتين": "la protéine", "بروتينات": "les protéines", "پروتين": "la protéine",
    "بوليميراز": "la polymérase", "پوليميراز": "la polymérase",
    "ريبوزوم": "le ribosome", "ريبوزومات": "les ribosomes",
    "كودون": "le codon", "كودونات": "les codons", "أنتيكودون": "l'anticodon", "انتيكودون": "l'anticodon",
    "موتاسيون": "la mutation", "ميتوز": "la mitose", "ميوز": "la méiose", "أنترفاز": "l'interphase",
    "انترفاز": "l'interphase", "بروفاز": "la prophase", "ميتافاز": "la métaphase", "أنافاز": "l'anaphase",
    "انافاز": "l'anaphase", "تيلوفاز": "la télophase", "أليل": "l'allèle", "أليلات": "les allèles",
    "كاريوتيب": "le caryotype",
    # ── SVT : énergie, muscle ──
    "غلوكوز": "le glucose", "جلوكوز": "le glucose", "گلوكوز": "le glucose", "كليكوز": "le glucose",
    "غليكوليز": "la glycolyse", "جليكوليز": "la glycolyse", "كليكوليز": "la glycolyse",
    "فيرمونتاسيون": "la fermentation", "فيرمنتاسيون": "la fermentation",
    "ريسبيراسيون": "la respiration", "فوسفوريلاسيون": "la phosphorylation", "هيدروليز": "l'hydrolyse",
    "ميتوكوندري": "la mitochondrie", "ميتوكوندريات": "les mitochondries",
    "سيتوبلازم": "le cytoplasme", "هيالوبلازم": "le hyaloplasme", "أنزيم": "l'enzyme", "انزيم": "l'enzyme",
    "أنزيمات": "les enzymes", "انزيمات": "les enzymes", "بيروفات": "le pyruvate", "إيثانول": "l'éthanol",
    "ايثانول": "l'éthanol", "ساركومير": "le sarcomère", "ميوزين": "la myosine",
    "ميوفيبريل": "la myofibrille", "تيتانوس": "le tétanos", "ميوغرام": "le myogramme",
    # ── Physique ──
    "ديفراكسيون": "la diffraction", "ديسبيرسيون": "la dispersion", "فريكانس": "la fréquence",
    "فريكونس": "la fréquence", "بيريود": "la période", "أمبليتيد": "l'amplitude", "ليزر": "le laser",
    "بريزم": "le prisme", "فوتون": "le photon", "إلكترون": "l'électron", "الكترون": "l'électron",
    "إلكترونات": "les électrons", "الكترونات": "les électrons", "بروتون": "le proton", "بروتونات": "les protons",
    "نوترون": "le neutron", "نوترونات": "les neutrons", "نيوترون": "le neutron", "نوكليون": "le nucléon",
    "راديوأكتيفيتي": "la radioactivité", "ديزانتيكراسيون": "la désintégration", "فيسيون": "la fission",
    "فيزيون": "la fusion", "كوندونساتور": "le condensateur", "كوندنساتور": "le condensateur",
    "بوبين": "la bobine", "ريزيستانس": "la résistance", "طونسيون": "la tension", "تونسيون": "la tension",
    "كوران": "le courant", "أنتونسيتي": "l'intensité", "جينيراتور": "le générateur",
    "أوسيلوسكوب": "l'oscilloscope", "اوسيلوسكوب": "l'oscilloscope", "أوسيلاسيون": "l'oscillation",
    # ── Chimie ──
    "أسيد": "l'acide", "اسيد": "l'acide", "باز": "la base", "كاتاليزور": "le catalyseur",
    "كونسونتراسيون": "la concentration", "كونسنتراسيون": "la concentration", "رياكسيون": "la réaction",
    "ترانسفورماسيون": "la transformation", "أفانسمون": "l'avancement", "ايكيليبر": "l'équilibre",
    "إيكيليبر": "l'équilibre", "أوكسيداسيون": "l'oxydation", "ريديكسيون": "la réduction",
    "أوكسيدان": "l'oxydant", "ريديكتور": "le réducteur", "دوزاج": "le dosage", "سوليسيون": "la solution",
    "إيون": "l'ion", "إيونات": "les ions", "مول": "la mole", "موليكيل": "la molécule", "موليكول": "la molécule",
    "أتوم": "l'atome", "اتوم": "l'atome", "إستيريفيكاسيون": "l'estérification", "استيريفيكاسيون": "l'estérification",
    # ── Maths ──
    "فونكسيون": "la fonction", "ديريفي": "la dérivée", "ليميت": "la limite", "تانجونت": "la tangente",
    "بريميتيف": "la primitive", "لوغاريتم": "le logarithme", "كومبليكس": "le nombre complexe",
    "أسامبتوت": "l'asymptote", "اسامبتوت": "l'asymptote", "ريكيرانس": "la récurrence", "كونتينويتي": "la continuité",
    "أنتيغرال": "l'intégrale", "انتيغرال": "l'intégrale",
    # (09/12/2026, audit du mode cours)
    "سيمولاسيون": "la simulation", "سيميلاسيون": "la simulation",
    "هيريديتي": "l'hérédité", "هيريدتي": "l'hérédité", "هيريديتيه": "l'hérédité",
    "دينومينطور": "le dénominateur", "دينوميناتور": "le dénominateur",
    "نوميراطور": "le numérateur", "نوميراتور": "le numérateur",
    "فرمنطاسيون": "la fermentation", "فيرمونتاسيون": "la fermentation",
    "ديفيزيون": "la division", "ديفيزيونات": "les divisions",
    # ── Hors cours, mais dit en français par tous ──
    "كريسماس": "Noël", "نويل": "Noël",
}

#: longueur à partir de laquelle un mot est reconnu sans son article
LONGUEUR_NUE = 6

# ── Audit du 09/12/2026 : 864 réponses du tuteur sur les 24 cours, tous les mots en lettres arabes relevés et classés
#    (2 697 formes). Les translittérations vues en plus de la liste du dessus : ────────────────────────────────────
TRANSLITTERATIONS.update({
    "فلش": "la flèche", "فلاش": "la flèche", "فليشة": "la flèche", "كورون": "le courant", "كورانت": "le courant",
    "كربون": "le carbone", "كاربون": "le carbone", "كوبل": "le couple", "كوبلات": "les couples",
    "ريكسيون": "la réaction", "كوندينساتور": "le condensateur", "كوندانساتور": "le condensateur",
    "كورب": "la courbe", "كوربات": "les courbes", "فنتة": "la fente", "أورانيوم": "l'uranium",
    "أيون": "l'ion", "أيونات": "les ions", "موديل": "le modèle", "دريفي": "la dérivée", "فرمتور": "la fermeture",
    "نيكل": "le nickel", "أوكسجين": "l'oxygène", "أكسجين": "l'oxygène", "هيدروجين": "l'hydrogène",
    "بكتيريا": "les bactéries", "دومين": "le domaine", "تيتراج": "le titrage", "فيكتور": "le vecteur",
    "فيكتورات": "les vecteurs", "صودا": "la soude", "بوبينة": "la bobine", "ميكروفون": "le microphone",
    "كاباسيتي": "la capacité", "ليفور": "la levure", "فرمنتاسيون": "la fermentation", "صوديوم": "le sodium",
    "كلور": "le chlore", "رسكرانس": "la récurrence", "كونكلوزيون": "la conclusion",
    "كوندكتيمتري": "la conductimétrie", "بيكر": "le bécher", "ريأكتيفات": "les réactifs",
    "كونسنتراسيونات": "les concentrations", "كونسانتراسيون": "la concentration", "دياميتر": "le diamètre",
    "نيوكلونات": "les nucléons", "كربوهيدرات": "les glucides", "فاكتور": "le facteur", "ميديوم": "le milieu",
    "دياغرام": "le diagramme", "فولطميتر": "le voltmètre", "بورنة": "la borne", "بورنات": "les bornes",
    "مولكول": "la molécule", "دييابازون": "le diapason", "نيكليوتيدات": "les nucléotides", "ماتيار": "la matière",
    "شابتر": "le chapitre", "شابيتر": "le chapitre", "تابلو": "le tableau", "جول": "le joule",
})

#: Les mots ARABES (arabe standard ou darija savante) qui nomment toujours une notion du programme : nos profs les
#: disent en français. Clé : le mot sans article. Avec « ال » → le terme avec son article ; sans → le terme nu
#: (« كل خلية » → « كل cellule »).
TERMES_ARABES: dict[str, str] = {
    # SVT
    "خلية": "la cellule", "خلايا": "les cellules", "نواة": "le noyau", "نوى": "les noyaux", "نوايات": "les noyaux",
    "عضلة": "le muscle", "عضلات": "les muscles", "غشاء": "la membrane", "أغشية": "les membranes",
    "جزيء": "la molécule", "جزيئات": "les molécules", "حويصلة": "la vésicule", "حويصلات": "les vésicules",
    "هيولى": "le hyaloplasme", "كائنات": "les êtres vivants", "انقباض": "la contraction", "طفرة": "la mutation",
    # Physique
    "طاقة": "l'énergie", "موجة": "l'onde", "موجات": "les ondes", "أمواج": "les ondes", "حرارة": "la chaleur",
    "ضوء": "la lumière", "دارة": "le circuit", "مكثف": "le condensateur", "وشيعة": "la bobine",
    "مقاومة": "la résistance", "شحنة": "la charge", "تردد": "la fréquence", "اهتزاز": "l'oscillation",
    "اهتزازات": "les oscillations", "انتشار": "la propagation", "اضطراب": "la perturbation", "منبع": "la source",
    "إشعاع": "le rayonnement", "انحلالات": "les désintégrations", "تناقص": "la décroissance",
    "جسيمة": "la particule", "مفاعل": "le réacteur", "تصادمات": "les chocs", "زمن": "le temps",
    # Chimie
    "تفاعل": "la réaction", "تفاعلات": "les réactions", "محلول": "la solution", "محاليل": "les solutions",
    "تركيز": "la concentration", "تراكيز": "les concentrations", "تركيزات": "les concentrations",
    "حمض": "l'acide", "أحماض": "les acides", "متفاعلات": "les réactifs", "نواتج": "les produits",
    "توازن": "l'équilibre", "خليط": "le mélange", "حجم": "le volume", "حديد": "le fer", "يود": "l'iode",
    "كحول": "l'alcool", "ترسيب": "la précipitation", "كيمياء": "la chimie", "فيزياء": "la physique",
    # Maths
    "دالة": "la fonction", "دوال": "les fonctions", "معادلة": "l'équation", "معادلات": "les équations",
    "متراجحة": "l'inéquation", "مشتقة": "la dérivée", "اشتقاق": "la dérivation", "مقام": "le dénominateur",
    "معامل": "le coefficient", "صيغة": "la formule", "صيغ": "les formules", "جذر": "la racine",
    "جذور": "les racines", "محور": "l'axe", "محاور": "les axes", "أس": "l'exposant", "تناظر": "la symétrie",
    "مماس": "la tangente", "منحنى": "la courbe", "منحنيات": "les courbes", "مثلث": "le triangle",
    # Adjectifs sans ambiguïté
    "سالب": "négatif", "سالبة": "négative", "موجب": "positif", "موجبة": "positive",
    "نووي": "nucléaire", "نووية": "nucléaire",
    # Grandeurs qui ont aussi un sens courant SANS article (« بسرعة » = vite) : reconnues avec « ال » seulement
    "سرعة": "la vitesse", "مسافة": "la distance", "قيمة": "la valeur", "تجربة": "l'expérience",
    "تجارب": "les expériences", "حركة": "le mouvement", "كمية": "la quantité", "زاوية": "l'angle",
    "مدة": "la durée", "وحدة": "l'unité", "صوت": "le son", "عدد": "le nombre",
    "أعداد": "les nombres", "حبل": "la corde", "شاشة": "l'écran", "مجموع": "la somme",
    # (09/12/2026, audit du mode cours) reconnus seulement avec leur article
    "بسط": "le numérateur", "مولد": "le générateur", "مكثف": "le condensateur",
    # deux mots qui n'en font qu'un
    "دالة المشتقة": "la fonction dérivée", "دالة مشتقة": "la fonction dérivée",
}

#: reconnus seulement avec leur article « ال »
ARTICLE_OBLIGATOIRE: frozenset[str] = frozenset({
    "بسط", "مولد", "مكثف",
    "سرعة", "مسافة", "قيمة", "تجربة", "تجارب", "حركة", "كمية", "زاوية", "مدة", "وحدة", "صوت", "عدد", "أعداد",
    "حبل", "شاشة", "مجموع", "أس", "زمن", "حجم", "جذر", "جذور", "ضوء", "حديد", "منبع", "صيغة", "صيغ", "محور",
    "سالب", "سالبة", "موجب", "موجبة", "نووي", "نووية", "مقام", "معامل", "دارة", "يود", "كحول", "خليط", "توازن",
})
#: les adjectifs : jamais d'article ajouté
SANS_ARTICLE: frozenset[str] = frozenset({"سالب", "سالبة", "موجب", "موجبة", "نووي", "نووية"})
