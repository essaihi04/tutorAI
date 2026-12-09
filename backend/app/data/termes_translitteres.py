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
    # ── Hors cours, mais dit en français par tous ──
    "كريسماس": "Noël", "نويل": "Noël",
}

#: longueur à partir de laquelle un mot est reconnu sans son article
LONGUEUR_NUE = 6
