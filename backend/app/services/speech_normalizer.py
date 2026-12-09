"""Convert display text into a form that TTS engines can pronounce reliably.

The tutor keeps the original text for the UI.  This module is used only on
the copy sent to a speech provider.  It deliberately expands ambiguous
graphemes (``25%``, ``SVT``, ``m/s²``...) instead of asking a small TTS model
to infer their pronunciation.
"""
from __future__ import annotations

import json
import re
import unicodedata
from datetime import date
from functools import lru_cache
from pathlib import Path
from typing import Any

from num2words import num2words

from app.services.une_langue import une_langue


_DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "tts_pronunciations.json"
_ARABIC_RE = re.compile(r"[\u0600-\u06ff]")
_LATIN_RE = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿ]")
_NUMBER_TOKEN = r"[-+−]?\d{1,3}(?:[ .\u202f]\d{3})*(?:[,.]\d+)?|[-+−]?\d+(?:[,.]\d+)?"

_FR_DIGITS = {
    "0": "zéro", "1": "un", "2": "deux", "3": "trois", "4": "quatre",
    "5": "cinq", "6": "six", "7": "sept", "8": "huit", "9": "neuf",
}
_ARABIC_INDIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
_AR_DIGITS = {
    "0": "صفر", "1": "واحد", "2": "جوج", "3": "ثلاثة", "4": "ربعة",
    "5": "خمسة", "6": "ستة", "7": "سبعة", "8": "ثمانية", "9": "تسعود",
}
_DARIJA_SMALL = {
    0: "صفر", 1: "واحد", 2: "جوج", 3: "ثلاثة", 4: "ربعة",
    5: "خمسة", 6: "ستة", 7: "سبعة", 8: "ثمانية", 9: "تسعود",
    10: "عشرة", 11: "حداش", 12: "طناش", 13: "تلتاش", 14: "ربعتاش",
    15: "خمستاش", 16: "ستاش", 17: "سبعتاش", 18: "تمنتاش", 19: "تسعتاش",
}
_DARIJA_TENS = {
    20: "عشرين", 30: "ثلاثين", 40: "ربعين", 50: "خمسين",
    60: "ستين", 70: "سبعين", 80: "ثمانين", 90: "تسعين",
}
_DARIJA_HUNDREDS = {
    1: "مية", 2: "ميتين", 3: "ثلاثمية", 4: "ربعمية", 5: "خمسمية",
    6: "ستمية", 7: "سبعمية", 8: "ثمانمية", 9: "تسعمية",
}
_FR_MONTHS = (
    "", "janvier", "février", "mars", "avril", "mai", "juin", "juillet",
    "août", "septembre", "octobre", "novembre", "décembre",
)
_AR_MONTHS = (
    "", "يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو", "يوليوز",
    "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر",
)
_SUPERSCRIPT_TRANSLATION = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺", "0123456789-+")
_SUBSCRIPT_TRANSLATION = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")

# ── Formules, sigles et charges : la convention du corpus d'entraînement ──
#
# Le modèle Academy a appris ses prononciations sur les transcriptions
# normalisées par `scripts/normalize_combined_dataset.py` (dépôt DARIJA TTS).
# Ce corpus est donc la RÉFÉRENCE : quand on lui envoie une forme écrite qu'il
# n'a jamais vue à l'entraînement, il improvise, et c'est là que naissent les
# mots mal dits. Les trois tables et les deux fonctions qui suivent
# reproduisent `ELEMENTS`, `ACRONYMES_MOTS`, `epeler()` et
# `developper_formule()` de ce script.
#
# Convention retenue, celle du corpus : lettres latines en capitales (le modèle
# a appris à dire « ache » en voyant « H »), chiffres et signes en FRANÇAIS
# même au milieu d'une phrase en darija. « H3O+ » se dit donc « H trois O
# plus », dans les deux langues.

# Noms des éléments, pour les IONS MONOATOMIQUES seulement : « Ca²⁺ » se dit
# « calcium deux plus » en classe, pas « cé a deux plus ». Épeler un symbole de
# deux lettres ne s'entend pas — le corpus le fait, mais c'est le seul endroit
# où on s'en écarte volontairement, et l'écart est décidé.
#
# Deux limites, tenues exprès :
#  • les symboles d'UNE lettre n'y sont pas. « H plus », « O deux moins » sont
#    ce que dit le professeur, et une lettre seule ne s'entend jamais de
#    travers ;
#  • rien ne s'applique aux formules à plusieurs éléments. « H3O+ » reste
#    « H trois O plus » : personne ne dit « hydrogène trois oxygène plus ».
_NOMS_ELEMENTS = {
    "He": "hélium", "Li": "lithium", "Be": "béryllium", "Ne": "néon",
    "Na": "sodium", "Mg": "magnésium", "Al": "aluminium", "Si": "silicium",
    "Cl": "chlore", "Ar": "argon", "Ca": "calcium", "Sc": "scandium",
    "Ti": "titane", "Cr": "chrome", "Mn": "manganèse", "Fe": "fer",
    "Co": "cobalt", "Ni": "nickel", "Cu": "cuivre", "Zn": "zinc",
    "Ga": "gallium", "Ge": "germanium", "As": "arsenic", "Se": "sélénium",
    "Br": "brome", "Kr": "krypton", "Rb": "rubidium", "Sr": "strontium",
    "Zr": "zirconium", "Nb": "niobium", "Mo": "molybdène", "Ag": "argent",
    "Cd": "cadmium", "In": "indium", "Sn": "étain", "Sb": "antimoine",
    "Te": "tellure", "Xe": "xénon", "Cs": "césium", "Ba": "baryum",
    "Pt": "platine", "Au": "or", "Hg": "mercure", "Pb": "plomb",
    "Bi": "bismuth", "Ra": "radium", "Ac": "actinium", "Th": "thorium",
    "Pa": "protactinium",
}

# Les symboles reconnus dans une formule, dérivés de la table ci-dessus pour
# qu'il n'y ait rien à tenir à jour deux fois.
#
# La liste est volontairement incomplète : « Ce », « Or », « Ni » sont aussi des
# mots français ou de la darija translittérée. Y ajouter un symbole ambigu
# abîmerait des phrases entières — la contrepartie étant qu'un élément rare
# repart en lettres, ce qui ne s'entend pas.
_ELEMENTS_DEUX_LETTRES = frozenset(_NOMS_ELEMENTS)

# Chiffres romains, qui ont la forme d'un sigle sans en être un. Le cours de
# SVT en est plein — « Prophase I », « Anaphase II », « Méiose II » — et les
# épeler donnait « Anaphase I I ». Liste explicite plutôt que règle générale :
# elle ne peut pas se tromper sur un vrai sigle.
_CHIFFRES_ROMAINS = {
    "II": 2, "III": 3, "IV": 4, "VI": 6, "VII": 7, "VIII": 8, "IX": 9,
    "XI": 11, "XII": 12, "XIII": 13, "XIV": 14, "XV": 15, "XVI": 16,
    "XVII": 17, "XVIII": 18, "XIX": 19, "XX": 20,
}

# Sigles qui se disent comme un mot, jamais lettre par lettre.
# Reprise EXACTE de `ACRONYMES_MOTS` du corpus. Ne rien y ajouter au jugé :
# mesuré sur les 9 997 transcriptions du corpus, y mettre « PIB » faisait dire
# « Pib » 183 fois, alors que le professeur épelle « P I B ».
_SIGLES_ECRITS_D_UN_BLOC = frozenset({
    # Corpus v4 (86 h, modèle de la voix du prof depuis le 2026-11-04) : ces sigles y sont écrits
    # d'un bloc en lettres latines — ATP 1 105 fois (97 épelés), ADN 290, ARN 123, pH 189, SVT 75,
    # PC 52, QCM 10 —, jamais en lettres arabes. Le modèle les dit donc bien tels quels ; les
    # épeler ou les translittérer lui donne une forme qu'il n'a jamais entendue.
    "ATP", "ADP", "GTP", "ADN", "ARN", "NADH", "NAD", "FADH", "SVT", "PC", "QCM", "BIOF",
})

_SIGLES_LUS_COMME_MOTS = frozenset({
    "MASI", "SIDA", "OPEP", "OTAN", "ONU", "UNESCO", "OCDE", "SMIG", "SMAG",
    "OPCVM", "ADEME", "AMO", "RAMED",
})

# Le modèle Academy lit caractère par caractère. Un article arabe placé juste
# devant un mot français ("الـ motif", "الـ Hertz") devient donc "al motif"
# et casse le code-switching. Cette sécurité retire uniquement ce préfixe
# devant les mots latins dans la copie envoyée au TTS, jamais dans le texte UI.
#
# « ل » n'y est PLUS : ce n'est pas l'article, c'est la préposition « à, pour »,
# et le professeur du corpus l'emploie couramment devant un mot français —
# 418 occurrences de « ل » suivi d'un mot latin (« نردو البال لـ la banque
# centrale »). L'effacer ne corrigeait aucune prononciation : il retirait un
# mot de la phrase, et « ندوزو لـ le tétanos » devenait « ندوزو le tétanos ».
_ARABIC_ARTICLE_BEFORE_LATIN_RE = re.compile(
    r"(?<![\w\u0600-\u06ff])(?:الـ|ال)\s*(?=[A-Za-zÀ-ÖØ-öø-ÿ])",
)

# « للـ » devant un mot français, c'est « ل » (à, pour) fondu avec
# l'article. On garde la préposition et on retire l'article, comme au-dessus :
# le corpus écrit « ل la banque centrale » 418 fois et n'a QU'UNE
# occurrence de « لل » isolé. « لل relâchement » partait donc au TTS
# sous une forme que le modèle n'a jamais entendue.
_ARABIC_LL_BEFORE_LATIN_RE = re.compile(
    r"(?<![\w\u0600-\u06ff])للـ?\s*(?=[A-Za-zÀ-ÖØ-öø-ÿ])",
)

# ── L'article arabe reste COLLÉ à son nom ────────────────────
#
# Le normaliseur détachait « ال » de chaque nom défini (« التمرين » → « ال
# تمرين »), en pariant qu'Academy lit mieux l'article quand il est son propre
# token. Le corpus d'entraînement dit l'inverse, et c'est lui la référence :
# sur les 9 997 transcriptions de `combined_training_recent`, 12 528 mots
# commencent par un « ال » COLLÉ, contre 72 « ال » isolés (mesure du 20 août
# 2026). Le professeur ne détache jamais l'article ; le modèle n'a donc appris
# à dire que la forme collée.
#
# Détacher, c'était sortir de la distribution d'entraînement sur CHAQUE nom
# défini de CHAQUE phrase. C'est le défaut le plus étendu qu'ait connu la
# chaîne vocale, et le plus discret : aucun mot n'est franchement faux, ils
# sont tous un peu de travers — exactement ce que décrit « la voix ne dit pas
# correctement les phrases ».
#
# Seule exception, juste au-dessus : l'article devant un mot FRANÇAIS, qui
# n'appartient à aucune des deux langues et se retire.

# ── Frontières d'écriture ────────────────────────────────────────
#
# Le tuteur parle en code-switching : darija en alphabet arabe, termes
# scientifiques en français. Trois accidents d'écriture cassent le TTS à cet
# endroit précis, et tous les trois sont invisibles à l'œil.

# 1. La TATWEEL (U+0640), ce trait d'étirement typographique que le modèle
#    colle aux prépositions courtes : « فـ le noyau », « بـ la méthode ». Ce
#    n'est pas une lettre — c'est une décoration. Le TTS, lui, la traite
#    comme un caractère et la prononce, ce qui donne un raclement au milieu
#    du mot. On la retire partout : « فـ » redevient « ف ».
_TATWEEL = "ـ"

# 2. Le collage arabe/latin sans espace : « وla protéine », « فle cytoplasme ».
#    Le moteur voit un seul token hybride qu'il ne sait lire dans aucune des
#    deux langues. Un espace suffit à lui rendre deux mots prononçables ;
#    il ne change rien au sens, et le texte affiché à l'élève n'est pas touché.
_FRONTIERE_ECRITURES = re.compile(
    "(?<=[؀-ۿ])(?=[A-Za-zÀ-ÖØ-öø-ÿ])"
    "|"
    "(?<=[A-Za-zÀ-ÖØ-öø-ÿ])(?=[؀-ۿ])"
)


def _separer_ecritures(text: str) -> str:
    """Rend lisible la frontière entre les deux alphabets."""
    return _FRONTIERE_ECRITURES.sub(" ", text.replace(_TATWEEL, ""))


# ── Le tachkil, et ce qu'il cachait ──────────────────────────────
#
# Voyelles courtes, tanwin, shadda, sukun. Le réflexe devant un mot mal
# prononcé est de les ajouter ; ici elles AGGRAVENT. Le modèle Academy n'a
# jamais vu une seule haraka à l'entraînement (0 sur les 9 997 transcriptions
# de `combined_training_recent`), et son vocabulaire les accepte quand même —
# il énumère tout le bloc arabe Unicode. Elles ne deviennent donc pas
# `[UNK]` : elles deviennent des tokens dont l'embedding n'a jamais été
# ajusté, et le modèle part hors distribution sans que rien ne le signale.
#
# U+0653 (madda) et U+0654 (hamza) ne sont PAS ici : ils composent أ إ آ ؤ ئ,
# que le modèle voit en permanence. Les retirer changerait des lettres.
_TACHKIL = re.compile("[ً-ْٰ]")


def _retirer_tachkil(text: str) -> str:
    """La graphie sans voyelles : celle que le corpus emploie."""
    return _TACHKIL.sub("", text)


# ── Les termes que la voix ne sait pas dire en arabe ─────────────
#
# Enlever le tachkil rend au mot sa graphie d'entraînement — encore faut-il
# que le modèle l'ait entendue. Pour la terminologie scientifique arabe, il ne
# l'a pas : 198 des 226 formes du glossaire officiel sont ABSENTES du corpus
# (mesure du 19 août 2026, cf. `app/data/termes_dits_en_francais.py`). Le
# professeur du corpus nomme ces notions en français ; le tuteur les dit donc
# en français lui aussi. L'affichage, lui, garde ce que le tuteur a écrit.
#
#: Les LETTRES arabes — sans la ponctuation (« ؟ », « ، ») ni les marques,
#: qui appartiennent pourtant au même bloc Unicode.
_LETTRE_ARABE = "ء-غف-يٮ-ۓ"

# Les clitiques collés (و ف ب ك ل + article) sont TRADUITS plutôt que perdus :
# une lettre arabe restée seule devant un mot français se prononce comme un
# NOM de lettre (« ba l'oxygène »), ce que le prompt interdit par ailleurs.
_LIENS_ARABES = {
    "": "", "ال": "",
    "و": "et ", "وال": "et ",
    "ف": "dans ", "فال": "dans ",
    "ب": "avec ", "بال": "avec ",
    "ك": "comme ", "كال": "comme ",
    "ل": "pour ", "لل": "pour ",
}


#: Les clitiques qui font d'un nom nu un ADVERBE, pas un complément.
#:
#: « ب », « ف », « ل », « ك » collés à un nom SANS article forment en darija
#: une locution dont le sens n'a plus rien du nom : « بسرعة » veut dire
#: « vite », pas « avec la vitesse » ; « بطريقة » veut dire « d'une manière »,
#: « كمثال » veut dire « par exemple », « لهنا » veut dire « jusqu'ici »,
#: « بإذن الله » veut dire « si Dieu le veut ». Traduire le nom là-dedans
#: casse la phrase — mesuré sur le corpus : 13 « بطريقة », 8 « كمثال »,
#: 64 « لهنا », 10 « بإذن ».
#:
#: Avec l'article, l'ambiguïté disparaît : « بالطريقة » EST « avec la
#: méthode ». Et « و » n'est pas concerné — c'est une conjonction, elle ne
#: forme aucune locution : « وهنا » est bien « et ici » (186 occurrences).
_CLITIQUES_ADVERBIAUX = frozenset({"ب", "ف", "ل", "ك"})


@lru_cache(maxsize=1)
def _termes_en_francais() -> tuple[re.Pattern[str], dict[str, str], frozenset[str]]:
    """Le motif unique qui reconnaît toute la table, article compris."""
    from app.data.termes_dits_en_francais import (
        TERMES_DITS_EN_FRANCAIS,
        TOLERENT_LA_FORME_NUE,
    )

    noyaux: dict[str, str] = {}
    nues: set[str] = set()
    for arabe, francais in TERMES_DITS_EN_FRANCAIS.items():
        noyaux.setdefault(arabe, francais)
        if arabe.startswith("ال") and arabe in TOLERENT_LA_FORME_NUE:
            # La terminologie scientifique seule perd son article sans perdre
            # son sens : « الأكسجين » et « أكسجين » sont le même mot pour la
            # voix. Ailleurs, le nom nu est un mot courant de la darija et
            # c'est lui qu'on remplaçait par erreur (cf. la table).
            noyaux.setdefault(arabe[2:], francais)
        if not arabe.startswith("ال"):
            nues.add(arabe)
    # Le plus long d'abord : « الانقسام الاختزالي الأول » avant
    # « الانقسام الاختزالي », sinon la division réductionnelle devient
    # « la méiose الأول ».
    alternance = "|".join(
        re.escape(n) for n in sorted(noyaux, key=len, reverse=True)
    )
    liens = "|".join(
        re.escape(l) for l in sorted(_LIENS_ARABES, key=len, reverse=True) if l
    )
    # La frontière est faite de LETTRES, pas du bloc arabe entier : « ؟ » et
    # « ، » en font partie, et les prendre pour des lettres suffisait à ne
    # jamais reconnaître un terme en fin de phrase — « شنو هي مورثة؟ » restait
    # arabe, alors que « شنو هي مورثة » était traduit.
    motif = re.compile(
        rf"(?<![{_LETTRE_ARABE}])(?P<lien>{liens})?"
        rf"(?P<terme>{alternance})"
        rf"(?![{_LETTRE_ARABE}])"
    )
    return motif, noyaux, frozenset(nues)


#: (07/12/2026, l'utilisateur) « il ne doit pas mélanger arabe et français dans deux mots successifs, par exemple le
#: nom et son adjectif » : « التمرين الأول » devenait « l'exercice الأول ». Un nom suivi de son adjectif arabe reste
#: en arabe, tout le groupe.
_ADJECTIFS_ARABES = frozenset((
    "ساهل ساهلة صعيب صعيبة كبير كبيرة صغير صغيرة جديد جديدة مهم مهمة مزيان مزيانة واضح واضحة كامل كاملة "
    "أول أولى ثاني ثانية تالت تالتة ثالث ثالثة أخير أخيرة لاخر لاخرة آخر أخرى خاوي خاوية صحيح صحيحة غالط غالطة "
    "طويل طويلة قصير قصيرة عالي عالية ثابت ثابتة").split())
_MOT_ARABE_SUIVANT = re.compile(rf"\s+([{_LETTRE_ARABE}]+)")


def _suivi_d_un_adjectif(m: "re.Match[str]") -> bool:
    s = _MOT_ARABE_SUIVANT.match(m.string, m.end())
    if not s:
        return False
    mot = s.group(1)
    if m.group("terme").startswith("ال") and mot.startswith("ال") and len(mot) > 3:
        return True                      # « السؤال الثاني », « الطريقة الساهلة » : accord de l'article
    return mot in _ADJECTIFS_ARABES or (mot.startswith("ال") and mot[2:] in _ADJECTIFS_ARABES)


def _dire_les_termes_en_francais(text: str) -> str:
    """Remplace la terminologie scientifique arabe par son nom français."""
    if not _ARABIC_RE.search(text):
        return text
    motif, noyaux, formes_nues = _termes_en_francais()

    def remplacer(m: re.Match[str]) -> str:
        lien = m.group("lien") or ""
        terme = m.group("terme")
        if lien in _CLITIQUES_ADVERBIAUX and terme in formes_nues:
            return m.group(0)
        if _suivi_d_un_adjectif(m):
            return m.group(0)
        # « واحد le brassage », « واحد السؤال » : ici واحد est l'article « un », pas le nombre.
        # Le prof le dit ainsi (corpus v4) ; « un le brassage » ne veut rien dire.
        if terme == "واحد" and _WAHED_ARTICLE_RE.match(m.string, m.end()):
            return m.group(0)
        return _LIENS_ARABES[lien] + noyaux[terme]

    text = motif.sub(remplacer, text)
    # « خمسة ألف » -> « cinq mille » : tous les nombres se disent en français.
    return _MILLE_ARABE_RE.sub(lambda m: f"{m.group(1)} mille", text)


_WAHED_ARTICLE_RE = re.compile(r"\s+(?:le|la|les|l['’]|une?|des|ال)", re.I)
_MILLE_ARABE_RE = re.compile(
    r"\b(un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\s+(?:ألف|آلاف|الاف)(?![؀-ۿ])")


def _ouvrir_pause_apres_deux_points(text: str) -> str:
    """Le deux-points d'annonce mérite une respiration, pas celui d'un ratio.

    Appliqué TÔT, tant que les chiffres sont encore des chiffres : plus loin
    dans la chaîne, « 1:2 » est déjà devenu « un:deux » et le garde-fou
    numérique ne voit plus rien à protéger. Une heure (« 14:30 ») doit elle
    aussi rester intacte, sinon `_replace_times` ne la reconnaît plus.
    """
    return re.sub(r"(?<!\d):(?!\d)(?=\S)", ": ", text)


# Formules que le modèle laisse parfois passer dans le canal oral malgré les
# consignes. Elles sont reformulées en phrases, plutôt que de laisser le TTS
# lire « N égal 1 slash T ».
_KNOWN_SPOKEN_FORMULAS = (
    (re.compile(r"(?i)(?<!\w)(?:la\s+fréquence\s+est\s+)?N\s*=\s*1\s*/\s*T(?!\w)"),
     "la fréquence est égale à un sur la période"),
    (re.compile(r"(?i)(?<!\w)(?:la\s+vitesse\s+est\s+)?v\s*=\s*λ\s*(?:×|x|\*)\s*N(?!\w)"),
     "la vitesse est égale à la longueur d'onde fois la fréquence"),
    (re.compile(r"(?i)(?<!\w)(?:la\s+tension\s+est\s+)?U\s*=\s*R\s*(?:×|x|\*)\s*I(?!\w)"),
     "la tension est égale à la résistance fois l'intensité"),
)

# Longest symbols must be matched first.  Values are (singular, plural).
_UNITS_FR = {
    "mol·L⁻¹": ("mole par litre", "moles par litre"),
    "mol.L⁻¹": ("mole par litre", "moles par litre"),
    "mol/L": ("mole par litre", "moles par litre"),
    "km/h": ("kilomètre par heure", "kilomètres par heure"),
    "m/s²": ("mètre par seconde carrée", "mètres par seconde carrée"),
    "m/s2": ("mètre par seconde carrée", "mètres par seconde carrée"),
    "m/s": ("mètre par seconde", "mètres par seconde"),
    "g/L": ("gramme par litre", "grammes par litre"),
    "mg/L": ("milligramme par litre", "milligrammes par litre"),
    "°C": ("degré Celsius", "degrés Celsius"),
    "°F": ("degré Fahrenheit", "degrés Fahrenheit"),
    "kHz": ("kilohertz", "kilohertz"), "MHz": ("mégahertz", "mégahertz"),
    "GHz": ("gigahertz", "gigahertz"), "hPa": ("hectopascal", "hectopascals"),
    "km": ("kilomètre", "kilomètres"), "cm": ("centimètre", "centimètres"),
    "mm": ("millimètre", "millimètres"), "nm": ("nanomètre", "nanomètres"),
    "µm": ("micromètre", "micromètres"), "μm": ("micromètre", "micromètres"),
    "kg": ("kilogramme", "kilogrammes"), "mg": ("milligramme", "milligrammes"),
    "mL": ("millilitre", "millilitres"), "kJ": ("kilojoule", "kilojoules"),
    "kW": ("kilowatt", "kilowatts"), "mV": ("millivolt", "millivolts"),
    "mA": ("milliampère", "milliampères"), "Hz": ("hertz", "hertz"),
    "Pa": ("pascal", "pascals"), "mol": ("mole", "moles"),
    # ── Électricité : le dipôle RC, le RL, le RLC ──
    # Manquaient toutes, et le tableau les écrit à chaque exercice de
    # physique : « τ = 1 ms » sortait « tau égal un M S ». Un symbole n'est
    # remplacé qu'APRÈS un nombre (cf. `_replace_units`), donc « C = 1 µF »
    # ne touche pas au « C » du condensateur.
    "ms": ("milliseconde", "millisecondes"),
    "µs": ("microseconde", "microsecondes"),
    "μs": ("microseconde", "microsecondes"),
    "ns": ("nanoseconde", "nanosecondes"),
    "kΩ": ("kilohm", "kilohms"), "MΩ": ("mégohm", "mégohms"),
    "mF": ("millifarad", "millifarads"),
    "µF": ("microfarad", "microfarads"),
    "μF": ("microfarad", "microfarads"),
    "nF": ("nanofarad", "nanofarads"),
    "pF": ("picofarad", "picofarads"),
    "mH": ("millihenry", "millihenrys"),
    "µA": ("microampère", "microampères"),
    "μA": ("microampère", "microampères"),
    "kV": ("kilovolt", "kilovolts"), "kN": ("kilonewton", "kilonewtons"),
    "m": ("mètre", "mètres"), "s": ("seconde", "secondes"),
    "L": ("litre", "litres"), "g": ("gramme", "grammes"),
    "J": ("joule", "joules"), "W": ("watt", "watts"),
    "V": ("volt", "volts"), "A": ("ampère", "ampères"),
    "F": ("farad", "farads"), "H": ("henry", "henrys"),
    "N": ("newton", "newtons"),
    "Ω": ("ohm", "ohms"),
}
_UNITS_AR = {
    key: (singular, plural) for key, (singular, plural) in {
        "mol·L⁻¹": ("مول لكل لتر", "مولات لكل لتر"),
        "mol.L⁻¹": ("مول لكل لتر", "مولات لكل لتر"),
        "mol/L": ("مول لكل لتر", "مولات لكل لتر"),
        "km/h": ("كيلومتر فالساعة", "كيلومترات فالساعة"),
        "m/s²": ("متر فالثانية مربعة", "أمتار فالثانية مربعة"),
        "m/s2": ("متر فالثانية مربعة", "أمتار فالثانية مربعة"),
        "m/s": ("متر فالثانية", "أمتار فالثانية"),
        "g/L": ("غرام فاللتر", "غرامات فاللتر"),
        "mg/L": ("ميليغرام فاللتر", "ميليغرامات فاللتر"),
        "°C": ("درجة مئوية", "درجات مئوية"),
        "km": ("كيلومتر", "كيلومترات"), "cm": ("سنتيمتر", "سنتيمترات"),
        "mm": ("مليمتر", "مليمترات"), "kg": ("كيلوغرام", "كيلوغرامات"),
        "mg": ("ميليغرام", "ميليغرامات"), "mL": ("ميليلتر", "ميليلترات"),
        "Hz": ("هرتز", "هرتز"), "mol": ("مول", "مولات"),
        "kHz": ("كيلوهرتز", "كيلوهرتز"), "MHz": ("ميغاهرتز", "ميغاهرتز"),
        "GHz": ("غيغاهرتز", "غيغاهرتز"), "hPa": ("هيكتوباسكال", "هيكتوباسكالات"),
        "nm": ("نانومتر", "نانومترات"), "µm": ("ميكرومتر", "ميكرومترات"),
        "μm": ("ميكرومتر", "ميكرومترات"), "kJ": ("كيلوجول", "كيلوجولات"),
        "kW": ("كيلوواط", "كيلوواطات"), "mV": ("ميليفولت", "ميليفولتات"),
        "mA": ("ميلي أمبير", "ميلي أمبيرات"), "Pa": ("باسكال", "باسكالات"),
        "°F": ("درجة فهرنهايت", "درجات فهرنهايت"),
        "m": ("متر", "أمتار"), "s": ("ثانية", "ثواني"),
        "L": ("لتر", "لترات"), "g": ("غرام", "غرامات"),
        "J": ("جول", "جولات"), "W": ("واط", "واطات"),
        "V": ("فولت", "فولتات"), "A": ("أمبير", "أمبيرات"),
        "Ω": ("أوم", "أومات"),
    }.items()
}


@lru_cache(maxsize=1)
def _load_lexicon() -> dict[str, Any]:
    try:
        data = json.loads(_DATA_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {"fr": {}, "ar": {}}
    return data if isinstance(data, dict) else {"fr": {}, "ar": {}}


def reload_pronunciation_lexicon() -> None:
    """Clear the lexicon cache after an administrator edits its JSON file."""
    _load_lexicon.cache_clear()


def _speech_language(language: str, text: str) -> str:
    if language == "fr":
        return "fr"
    if language in {"ar", "ma", "darija"}:
        return "ar"
    # A mixed segment written mainly in Latin characters generally contains a
    # French scientific explanation, whereas Arabic script calls for Arabic
    # number/unit words.
    return "ar" if len(_ARABIC_RE.findall(text)) > len(_LATIN_RE.findall(text)) else "fr"


def _clean_number_token(raw: str) -> str:
    value = raw.replace("\u202f", "").replace(" ", "").replace("−", "-")
    # A dot between groups of three digits is a thousands separator; otherwise
    # dots and commas are decimal separators in the tutor's corpus.
    if re.fullmatch(r"[-+]?\d{1,3}(?:\.\d{3})+", value):
        value = value.replace(".", "")
    return value.replace(",", ".")


def _darija_integer_words(value: int) -> str:
    """Natural Moroccan forms for the ranges most common in BAC content."""
    if value < 0:
        return f"ناقص {_darija_integer_words(-value)}"
    if value < 20:
        return _DARIJA_SMALL[value]
    if value < 100:
        tens, unit = divmod(value, 10)
        tens_word = _DARIJA_TENS[tens * 10]
        return tens_word if unit == 0 else f"{_DARIJA_SMALL[unit]} و{tens_word}"
    if value < 1000:
        hundreds, rest = divmod(value, 100)
        prefix = _DARIJA_HUNDREDS[hundreds]
        return prefix if rest == 0 else f"{prefix} و{_darija_integer_words(rest)}"
    if value < 1_000_000:
        thousands, rest = divmod(value, 1000)
        if thousands == 1:
            prefix = "ألف"
        elif thousands == 2:
            prefix = "ألفين"
        elif thousands < 11:
            prefix = f"{_darija_integer_words(thousands)} آلاف"
        else:
            prefix = f"{_darija_integer_words(thousands)} ألف"
        return prefix if rest == 0 else f"{prefix} و{_darija_integer_words(rest)}"
    # Very large values are rare in spoken tutoring. num2words still gives a
    # deterministic Arabic form instead of leaving raw digits to the model.
    return num2words(value, lang="ar")


def _number_words(raw: str, lang: str) -> str:
    value = _clean_number_token(raw)
    sign = ""
    if value.startswith(("-", "+")):
        sign, value = value[0], value[1:]
    if not value or not re.fullmatch(r"\d+(?:\.\d+)?", value):
        return raw

    integer, dot, decimal = value.partition(".")
    try:
        spoken = (
            _darija_integer_words(int(integer))
            if lang == "ar"
            else num2words(int(integer), lang="fr")
        )
    except (NotImplementedError, OverflowError, ValueError):
        spoken = " ".join((_AR_DIGITS if lang == "ar" else _FR_DIGITS)[d] for d in integer)

    if dot:
        digits = _AR_DIGITS if lang == "ar" else _FR_DIGITS
        separator = "فاصلة" if lang == "ar" else "virgule"
        spoken = f"{spoken} {separator} {' '.join(digits[d] for d in decimal)}"
    if sign == "-":
        spoken = f"سالب {spoken}" if lang == "ar" else f"moins {spoken}"
    elif sign == "+":
        spoken = f"موجب {spoken}" if lang == "ar" else f"plus {spoken}"
    return spoken.replace(" , ", " ")


def _is_one(raw: str) -> bool:
    try:
        return float(_clean_number_token(raw)) in {1.0, -1.0}
    except ValueError:
        return False


def _replace_lexicon(text: str, lang: str) -> str:
    section = _load_lexicon().get(lang, {})
    if not isinstance(section, dict):
        return text
    entries: list[tuple[str, str]] = []
    for category in ("formulas", "abbreviations", "names"):
        values = section.get(category, {})
        if isinstance(values, dict):
            entries.extend((str(k), str(v)) for k, v in values.items() if k and v)
    for source, spoken in sorted(entries, key=lambda item: len(item[0]), reverse=True):
        flags = re.IGNORECASE if source in section.get("names", {}) else 0
        # Une charge COLLÉE appartient à l'espèce chimique, pas au voisinage :
        # l'entrée « O2 » du lexique avalait « O2-» et laissait le tiret
        # orphelin (« o deux-»). Mais le signe ne compte comme charge que s'il
        # n'ouvre pas un mot : « pH-mètre » et « ADN-polymérase » doivent
        # continuer de passer par le lexique.
        pattern = (
            rf"(?<![\w]){re.escape(source)}"
            rf"(?![\w])(?![+-](?![A-Za-zÀ-ÖØ-öø-ÿ]))"
        )
        text = re.sub(pattern, lambda _m, replacement=spoken: replacement, text, flags=flags)
    return text


def _replace_oral_formula_fragments(text: str, lang: str) -> str:
    """Turn common symbolic relations into complete spoken sentences."""
    for pattern, french_phrase in _KNOWN_SPOKEN_FORMULAS:
        if lang == "ar":
            phrase = {
                "la fréquence est égale à un sur la période":
                    "la fréquence كتساوي واحد على la période",
                "la vitesse est égale à la longueur d'onde fois la fréquence":
                    "la vitesse كتساوي la longueur d'onde ف la fréquence",
                "la tension est égale à la résistance fois l'intensité":
                    "la tension كتساوي la résistance ف l'intensité",
            }.get(french_phrase, french_phrase)
        else:
            phrase = french_phrase
        text = pattern.sub(phrase, text)
    return text


# ── Notation génétique : la casse porte un sens à l'oral ─────────
#
# Dans un génotype, « Aa » et « aa » ne sont pas deux mots à lire tels quels :
# la majuscule indique l'allèle dominant et la minuscule l'allèle récessif.
# Academy peut prononcer les deux formes presque pareil (« a a »), ce qui
# efface précisément la distinction que l'élève doit apprendre.
#
# Cette règle est volontairement CONTEXTUELLE. Une lettre seule reste une
# variable de mathématiques dans « f(x) » et un mot courant comme « le » ne
# doit jamais être transformé simplement parce qu'un autre mot du paragraphe
# parle de génétique.
_GENETIQUE_CONTEXTE_RE = re.compile(
    r"(?i)(?:"
    r"\b(?:g[eèé]ne(?:s)?|g[eèé]n[eèé]tique(?:s)?|g[eèé]notype(?:s)?|"
    r"ph[eèé]notype(?:s)?|all[eè]le(?:s)?|gam[eè]te(?:s)?|zygote(?:s)?|"
    r"croisement(?:s)?|h[eè]r[eè]dit[eè](?:s)?|dominant(?:e|s)?|"
    r"r[eè]cessif(?:ve|s)?|parents?|p[eè]re|m[eè]re|Mendel)\b|"
    r"\b(?:ADN|F[12])\b|"
    r"(?:مورثة|حليل|النمط الوراثي|النمط الظاهري|الأمشاج|اللاقحة|"
    r"سائد|متنحي|التزاوج|الوراثة)"
    r")"
)
_GENETIQUE_PAIRE_RE = re.compile(
    r"(?<!\w)([A-Za-z])([A-Za-z])(?!\w)"
)
_GENETIQUE_PAIRE_SEPAREE_RE = re.compile(
    r"(?<!\w)([A-Za-z])\s*(?P<separator>//|/|\|)\s*([A-Za-z])(?!\w)"
)
_GENETIQUE_LETTRES_LIEES_RE = re.compile(
    r"(?<![\w'’])([A-Za-z])\s+(?P<liaison>et|ou)\s+([A-Za-z])(?![\w'’])",
    flags=re.IGNORECASE,
)
_GENETIQUE_ALLELE_SEULE_RE = re.compile(
    r"(?P<prefix>\b(?:all[eè]le(?:s)?|gam[eè]te(?:s)?|"
    r"g[eè]notype(?:s)?|ph[eè]notype(?:s)?)\s+)"
    r"(?P<lettre>[A-Za-z])\b",
    flags=re.IGNORECASE,
)

# Deux lettres minuscules peuvent aussi être un petit mot français. Ces mots
# ne sont jamais des génotypes ; les paires « aa », « Bb », « ab », etc. ne
# sont pas concernées par cette liste.
_GENETIQUE_PAIRES_QUI_SONT_DES_MOTS = frozenset({
    "au", "ce", "de", "do", "du", "en", "et", "il", "je", "la", "le",
    "ma", "me", "ne", "no", "on", "or", "ou", "sa", "se", "si", "te",
    "tu", "un", "va", "as", "in",
    "ph",   # le pH, écrit « pH » dans le corpus (189 fois) : jamais un génotype
    # unités : « 5 km/h » à côté de « ADN » n'est pas un génotype « k minuscule et m minuscule »
    "km", "cm", "mm", "dm", "nm", "kg", "mg", "ml", "cl", "dl", "ms", "mn", "hz", "kj", "kw", "mv", "mj",
})


def _contexte_genetique(text: str, start: int, end: int) -> bool:
    """Return whether a notation is close enough to a genetics cue."""
    fenetre = text[max(0, start - 140):min(len(text), end + 140)]
    return _GENETIQUE_CONTEXTE_RE.search(fenetre) is not None


def _dire_une_allele(lettre: str) -> str:
    """Make the case of one genetic allele explicit to the speech model."""
    if lettre.isupper():
        return f"{lettre.upper()} majuscule"
    return f"{lettre.lower()} minuscule"


def _dire_une_paire_d_alleles(premiere: str, seconde: str) -> str:
    """Speak a two-letter genotype without losing upper/lower case."""
    if premiere == seconde and premiere.isupper():
        return f"deux {premiere} majuscules"
    if premiere == seconde and premiere.islower():
        return f"deux {premiere} minuscules"
    return f"{_dire_une_allele(premiere)} et {_dire_une_allele(seconde)}"


def _remplacer_notation_genetique(text: str) -> str:
    """Turn raw allele notation into an unambiguous spoken explanation.

    The visible board keeps the scientific notation. This function only runs
    on the copy sent to TTS, so the student still sees ``Aa`` and ``aa`` while
    hearing « A majuscule et a minuscule » and « deux a minuscules ».
    """
    if not _GENETIQUE_CONTEXTE_RE.search(text):
        return text

    def paire_separee(match: re.Match[str]) -> str:
        if not _contexte_genetique(text, match.start(), match.end()):
            return match.group(0)
        return (
            f"{_dire_une_allele(match.group(1))} sur "
            f"{_dire_une_allele(match.group(3))}"
        )

    # A/a and A//a are common ways of writing the two alleles on a chromosome.
    text = _GENETIQUE_PAIRE_SEPAREE_RE.sub(paire_separee, text)

    def lettres_liees(match: re.Match[str]) -> str:
        if not _contexte_genetique(text, match.start(), match.end()):
            return match.group(0)
        return (
            f"{_dire_une_allele(match.group(1))} {match.group('liaison')} "
            f"{_dire_une_allele(match.group(3))}"
        )

    # « A et a » / « A ou a » often appear when the teacher lists gametes.
    text = _GENETIQUE_LETTRES_LIEES_RE.sub(lettres_liees, text)

    def paire_collee(match: re.Match[str]) -> str:
        token = match.group(0)
        if (
            token.lower() in _GENETIQUE_PAIRES_QUI_SONT_DES_MOTS
            or not _contexte_genetique(text, match.start(), match.end())
        ):
            return token
        return _dire_une_paire_d_alleles(match.group(1), match.group(2))

    # Handles Aa, aa, AA, Bb, AB, ab, XY, XX, etc., but only near genetics
    # vocabulary and never for ordinary two-letter words.
    text = _GENETIQUE_PAIRE_RE.sub(paire_collee, text)

    def allele_seule(match: re.Match[str]) -> str:
        return f"{match.group('prefix')}{_dire_une_allele(match.group('lettre'))}"

    # « l'allèle A », « l'allèle a », « les gamètes B » …
    return _GENETIQUE_ALLELE_SEULE_RE.sub(allele_seule, text)


def _replace_standalone_units(text: str, lang: str) -> str:
    """Expand units written without a number, for example ``(Hz)``.

    Les unités COMPOSÉES y passent aussi. « la concentration est en mol/L » n'a
    pas de nombre devant, donc `_replace_units` ne la voyait pas et le repli
    générique la lisait « mol sur L ». Le corpus d'entraînement, lui, développe
    ces unités sans condition — d'où l'alignement.

    Restreint aux symboles composés (une barre ou un point médian) : un « m »
    ou un « L » seul est le plus souvent une grandeur ou une variable, pas une
    unité, et l'étendre casserait les formules.
    """
    replacements = {
        "Hz": "هرتز" if lang == "ar" else "hertz",
        "Hertz": "هرتز" if lang == "ar" else "hertz",
        "kHz": "كيلوهرتز" if lang == "ar" else "kilohertz",
        "MHz": "ميغاهرتز" if lang == "ar" else "mégahertz",
        "GHz": "غيغاهرتز" if lang == "ar" else "gigahertz",
    }
    for source, spoken in replacements.items():
        text = re.sub(rf"(?<![\w]){re.escape(source)}(?![\w])", spoken, text)

    units = _UNITS_AR if lang == "ar" else _UNITS_FR
    composees = [symbole for symbole in units if any(c in symbole for c in "/·.")]
    for symbole in sorted(composees, key=len, reverse=True):
        text = re.sub(
            rf"(?<![\w]){re.escape(symbole)}(?![\w])", units[symbole][1], text
        )
    return text


def _epeler_code(code: str) -> str:
    """« ADN » → « A D N ». Copie de `epeler()` du corpus d'entraînement."""
    morceaux: list[str] = []
    for caractere in code:
        if caractere.isdigit():
            morceaux.append(num2words(int(caractere), lang="fr"))
        elif caractere.isalpha():
            morceaux.append(caractere.upper())
    return " ".join(morceaux)


def _developper_formule(code: str) -> str:
    """« H3O » → « H trois O » ; « C6H12O6 » → « C six H douze O six ».

    Copie de `developper_formule()` du corpus d'entraînement. Les chiffres
    consécutifs forment un seul nombre — « H12 » se dit « H douze », pas
    « H un deux ».
    """
    morceaux: list[str] = []
    i = 0
    while i < len(code):
        caractere = code[i]
        if caractere.isalpha():
            duo = code[i:i + 2]
            if duo in _ELEMENTS_DEUX_LETTRES:
                morceaux.append(_epeler_code(duo))
                i += 2
                continue
            morceaux.append(caractere.upper())
            i += 1
        elif caractere.isdigit():
            j = i
            while j < len(code) and code[j].isdigit():
                j += 1
            morceaux.append(num2words(int(code[i:j]), lang="fr"))
            i = j
        else:
            i += 1
    return " ".join(morceaux)


def _suite_d_elements(code: str) -> str | None:
    """« NaCl » → « N A C L ». `None` si ce n'est pas une suite de symboles.

    Le refus est essentiel : « Newton » commence par « Ne », qui EST un
    élément. Un mot ordinaire finit toujours par une minuscule que la boucle
    ne sait pas consommer, et c'est ce qui le protège de l'épellation.
    """
    morceaux: list[str] = []
    i = 0
    while i < len(code):
        if code[i:i + 2] in _ELEMENTS_DEUX_LETTRES:
            morceaux.append(_epeler_code(code[i:i + 2]))
            i += 2
        elif code[i].isupper():
            morceaux.append(code[i].upper())
            i += 1
        else:
            return None
    return " ".join(morceaux) if len(morceaux) >= 2 else None


# Un jeton candidat : un mot latin, suivi d'une charge ionique éventuelle. Le
# motif attrape TOUS les mots ; c'est `_epeler_formules_et_sigles` qui décide,
# en Python, lesquels sont des formules — une condition lisible valant mieux
# ici qu'une expression rationnelle que personne ne saura relire.
#
# La charge s'écrit de deux façons, et de deux seulement : collée au symbole
# (« Cl-», « Fe3+ ») ou détachée avec son compte (« SO4 2-»). Accepter une
# espace SANS compte suffirait à prendre un tiret de ponctuation pour une
# charge : « Ne - regarde » devenait « néon moins regarde ».
_JETON_LATIN = re.compile(
    r"(?<![\w])([A-Za-z][A-Za-z0-9]*)"        # 1 : le code
    r"(?:\s*(\d+)\s*([+-])|([+-]))?"          # 2,3 : charge comptée · 4 : collée
    r"(?![\w])"
)

# Charge écrite en exposant : « Ca²⁺ », « SO₄²⁻ ». Ramenée en ASCII AVANT
# `_replace_powers`, sans quoi « Ca²⁺ » se disait « Ca au carré » suivi d'un
# « ⁺ » muet : une charge n'est pas une puissance.
#
# Ce qui distingue les deux, c'est la POSITION du signe. Dans une charge il
# termine l'exposant (« ²⁺ ») ; dans une puissance négative il l'ouvre
# (« 10⁻³ »). Sans le garde-fou de fin, « 10⁻³ » devenait « dix-³ » — un
# exposant perdu au milieu d'un calcul de concentration.
#
# L'espace devant la charge est nécessaire elle aussi : sans elle, le chiffre
# de la charge se collait à celui de la formule et « SO₄²⁻ » devenait
# « SO42- », prononcé « S O quarante-deux moins ».
_CHARGE_EXPOSANT = re.compile(
    r"(?<=[A-Za-z0-9])([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])(?![⁰¹²³⁴⁵⁶⁷⁸⁹])"
)


def _ramener_charges_en_ascii(text: str) -> str:
    text = text.translate(_SUBSCRIPT_TRANSLATION)
    return _CHARGE_EXPOSANT.sub(
        lambda m: (" " if m.group(1) else "")
        + m.group(1).translate(_SUPERSCRIPT_TRANSLATION)
        + ("+" if m.group(2) == "⁺" else "-"),
        text,
    )


def _epeler_formules_et_sigles(text: str) -> str:
    """Dit les formules chimiques et les sigles inconnus, à la façon du corpus.

    Ce qui n'est reconnu ni comme formule, ni comme suite d'éléments, ni comme
    sigle repart intact : un mot français ou darija ne doit jamais être épelé.
    """
    def traiter(match: re.Match[str]) -> str:
        code, nombre = match.group(1), match.group(2)
        signe = match.group(3) or match.group(4)

        # « Fe3+ » : le chiffre collé au signe compte les CHARGES, il n'est pas
        # un indice de formule. On le détache quand ce qui reste est un symbole
        # d'élément — « H3O+ » ne finit pas par un chiffre, il n'est donc pas
        # concerné, et « SO4-» non plus puisque « SO » n'est pas un symbole.
        if signe is not None and not nombre:
            tronc = code.rstrip("0123456789")
            if tronc != code and tronc in _NOMS_ELEMENTS:
                code, nombre = tronc, code[len(tronc):]

        # Une charge signe une espèce chimique : « Cl⁻ », « Na⁺ » n'ont qu'un
        # symbole, et sans cette exception ils repartaient bruts alors que le
        # même symbole dans « NaCl » était bien dit.
        espece_chargee = signe is not None and re.fullmatch(r"(?:[A-Z][a-z]?)+", code)

        if code in _CHIFFRES_ROMAINS and not espece_chargee:
            dit = num2words(_CHIFFRES_ROMAINS[code], lang="fr")
        elif code in _SIGLES_ECRITS_D_UN_BLOC and not espece_chargee:
            dit = code
        elif re.fullmatch(r"[A-Z]{2,5}", code) and not espece_chargee:
            dit = code.capitalize() if code in _SIGLES_LUS_COMME_MOTS else _epeler_code(code)
        elif espece_chargee and code in _NOMS_ELEMENTS:
            # Un ion monoatomique se nomme, il ne s'épelle pas.
            dit = _NOMS_ELEMENTS[code]
        elif re.search(r"\d", code) and code[0].isupper():
            dit = _developper_formule(code)
        elif espece_chargee:
            dit = _developper_formule(code)
        else:
            dit = _suite_d_elements(code) if re.fullmatch(r"(?:[A-Z][a-z]?){2,5}", code) else None

        if dit is None:
            return match.group(0)
        if signe is None:
            return dit
        # La charge se dit après le symbole : « calcium deux plus ».
        charge = "plus" if signe == "+" else "moins"
        if nombre:
            charge = f"{num2words(int(nombre), lang='fr')} {charge}"
        return f"{dit} {charge}"

    return _JETON_LATIN.sub(traiter, text)


def _replace_generic_fraction_bar(text: str) -> str:
    """Make a remaining algebraic slash audible as « sur ».

    Unit expressions such as m/s and mol/L are expanded earlier. This rule is
    limited to short alphanumeric formula fragments so URLs and ordinary prose
    are not changed.
    """
    return re.sub(
        r"(?<![\w/])([A-Za-zα-ωΑ-Ω0-9]+)\s*/\s*([A-Za-zα-ωΑ-Ω0-9]+)(?![\w/])",
        r"\1 sur \2",
        text,
    )


def _normalize_sentence_spacing(text: str) -> str:
    """Give the acoustic model visible pauses after punctuation.

    Le modèle acoustique ne respire que là où il voit une ponctuation. Un
    tuteur qui explique enchaîne naturellement des propositions longues ;
    sans marque, elles sortent d'un seul souffle et deviennent
    incompréhensibles pour un élève qui découvre la notion.
    """
    text = re.sub(r"([.!?;،؛。！？])(?=\S)", r"\1 ", text)

    # Une énumération dictée à l'oral est écrite par le modèle avec des
    # retours à la ligne et sans ponctuation finale. Sans point, les éléments
    # se collent : « la période la fréquence la longueur d'onde ».
    text = re.sub(r"([^\s.!?:;،؛])\s*\n+\s*(?=\S)", r"\1. ", text)

    text = re.sub(r"\s+([,;:،؛])", r"\1", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text


def _replace_latex(text: str) -> str:
    text = re.sub(r"\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}", r"\1/\2", text)
    text = re.sub(r"\\sqrt\s*\{([^{}]+)\}", r" racine carrée de \1 ", text)
    text = re.sub(r"\\text\s*\{([^{}]+)\}", r"\1", text)
    text = text.replace(r"\times", "×").replace(r"\cdot", "·")
    text = text.replace(r"\Delta", "Δ").replace(r"\lambda", "λ")
    text = re.sub(r"([A-Za-z])_\{?(\d+)\}?", r"\1\2", text)
    text = re.sub(r"\^\{([^{}]+)\}", r"^\1", text)
    return text.replace("$$", " ").replace("$", " ").replace(r"\[", " ").replace(r"\]", " ").replace(r"\(", " ").replace(r"\)", " ")


def _replace_dates(text: str, lang: str) -> str:
    months = _AR_MONTHS if lang == "ar" else _FR_MONTHS

    def repl(match: re.Match[str]) -> str:
        day, month, year = map(int, match.groups())
        try:
            date(year, month, day)
        except ValueError:
            return match.group(0)
        return f"{_number_words(str(day), lang)} {months[month]} {_number_words(str(year), lang)}"

    return re.sub(r"(?<!\d)(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?!\d)", repl, text)


def _replace_times(text: str, lang: str) -> str:
    def repl(match: re.Match[str]) -> str:
        hour = match.group(1)
        minute = match.group(2) or match.group(3)
        hour_word = _number_words(hour, lang)
        if not minute or int(minute) == 0:
            return f"{hour_word} heures" if lang == "fr" else f"{hour_word} ساعة"
        minute_word = _number_words(minute, lang)
        return f"{hour_word} heures {minute_word}" if lang == "fr" else f"{hour_word} ساعة و {minute_word} دقيقة"

    return re.sub(
        r"(?<!\w)([01]?\d|2[0-3])(?:\s*[hH](?:\s*([0-5]\d))?(?![A-Za-z])|:([0-5]\d))(?!\d)",
        repl,
        text,
    )


#: « 1 s » se dit « une seconde », pas « un seconde ». L'accord se joue sur le
#: nom de l'unité, pas sur son symbole : « ms », « µs » et « s » sont toutes
#: féminines et se reconnaissent à leur singulier.
_UNITES_FEMININES = frozenset({
    "seconde", "milliseconde", "microseconde", "nanoseconde",
    "minute", "heure", "mole", "mole par litre", "tonne",
    "calorie", "kilocalorie",
})


def _replace_units(text: str, lang: str) -> str:
    units = _UNITS_AR if lang == "ar" else _UNITS_FR
    for symbol, (singular, plural) in sorted(units.items(), key=lambda item: len(item[0]), reverse=True):
        pattern = rf"(?<![\w])({_NUMBER_TOKEN})\s*{re.escape(symbol)}(?![\w])"

        def repl(match: re.Match[str], one=singular, many=plural) -> str:
            raw = match.group(1)
            if not _is_one(raw):
                return f"{_number_words(raw, lang)} {many}"
            nombre = _number_words(raw, lang)
            if lang != "ar" and one in _UNITES_FEMININES and nombre == "un":
                nombre = "une"
            return f"{nombre} {one}"

        text = re.sub(pattern, repl, text)
    return text


def _replace_scientific_notation(text: str, lang: str) -> str:
    pattern = rf"(?<!\w)({_NUMBER_TOKEN})\s*(?:×|x|\*)\s*10\s*(?:\^\s*)?([⁻⁺−\-+]?\s*[⁰¹²³⁴⁵⁶⁷⁸⁹\d]+)"

    def repl(match: re.Match[str]) -> str:
        coefficient = _number_words(match.group(1), lang)
        exponent = match.group(2).replace(" ", "").replace("−", "-").translate(_SUPERSCRIPT_TRANSLATION)
        power = _number_words(exponent, lang)
        if lang == "ar":
            return f"{coefficient} في عشرة أس {power}"
        return f"{coefficient} fois dix puissance {power}"

    return re.sub(pattern, repl, text, flags=re.IGNORECASE)


def _replace_powers(text: str, lang: str) -> str:
    def superscript_repl(match: re.Match[str]) -> str:
        base, exponent = match.groups()
        exp = exponent.translate(_SUPERSCRIPT_TRANSLATION)
        if exp == "2":
            return f"{base} au carré" if lang == "fr" else f"{base} مربع"
        if exp == "3":
            return f"{base} au cube" if lang == "fr" else f"{base} مكعب"
        label = "أس" if lang == "ar" else "puissance"
        return f"{base} {label} {_number_words(exp, lang)}"

    text = re.sub(r"([\wα-ωΑ-Ω]+)([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)", superscript_repl, text)

    def caret_repl(match: re.Match[str]) -> str:
        base, exponent = match.groups()
        label = "أس" if lang == "ar" else "puissance"
        return f"{base} {label} {_number_words(exponent, lang)}"

    return re.sub(r"([\wα-ωΑ-Ω]+)\s*\^\s*([-+]?\d+)", caret_repl, text)


def _replace_percentages_and_fractions(text: str, lang: str) -> str:
    percent_label = "فالمية" if lang == "ar" else "pour cent"
    text = re.sub(
        rf"(?<!\w)({_NUMBER_TOKEN})\s*%",
        lambda m: f"{_number_words(m.group(1), lang)} {percent_label}",
        text,
    )
    fraction_label = "على" if lang == "ar" else "sur"
    return re.sub(
        r"(?<![\w/])([-+]?\d+)\s*/\s*(\d+)(?![\w/])",
        lambda m: f"{_number_words(m.group(1), lang)} {fraction_label} {_number_words(m.group(2), lang)}",
        text,
    )


_ARABIC_PERCENTAGE_RE = re.compile(
    r"(?<![\w\u0600-\u06ff])"
    r"(?P<number>[0-9٠-٩]+(?:[,.٫][0-9٠-٩]+)?)\s*"
    r"(?:في\s+المائة|في\s+المئة|بالمائة|بالمئة|"
    r"في\s+المائه|بالمائه)"
    r"(?![\w\u0600-\u06ff])"
)


def _replace_arabic_percentages(text: str) -> str:
    """Say numeric Arabic percentage phrases in French.

    The LLM is instructed to write « cinquante pour cent », but it can still
    emit « 50 في المائة » or Arabic-Indic digits. Normalize both forms before
    the generic number pass so no Arabic percentage reaches the TTS engine.
    """
    def repl(match: re.Match[str]) -> str:
        raw = match.group("number").translate(_ARABIC_INDIC_DIGITS).replace("٫", ".")
        return f"{_number_words(raw, 'fr')} pour cent"

    return _ARABIC_PERCENTAGE_RE.sub(repl, text)


def _replace_ordinals(text: str, lang: str) -> str:
    if lang != "fr":
        return text

    def repl(match: re.Match[str]) -> str:
        value = int(match.group(1))
        suffix = match.group(2).lower()
        if value == 1:
            return "première" if suffix in {"re", "ère"} else "premier"
        try:
            return num2words(value, lang="fr", to="ordinal")
        except (NotImplementedError, ValueError):
            return f"{_number_words(str(value), 'fr')}ième"

    return re.sub(r"(?<!\w)(\d+)\s*(er|re|ère|e|ème)(?!\w)", repl, text, flags=re.IGNORECASE)


def _replace_remaining_numbers(text: str, lang: str) -> str:
    return re.sub(rf"(?<![\w])({_NUMBER_TOKEN})(?![\w])", lambda m: _number_words(m.group(1), lang), text)


def _replace_math_symbols(text: str, lang: str) -> str:
    # Table complétée d'après `SYMBOLES` du corpus d'entraînement : tout ce qui
    # restait ici passait brut au modèle, qui inventait alors une lecture.
    if lang == "ar":
        replacements = {
            "≈": " تقريبا يساوي ", "≠": " لا يساوي ", "≤": " أصغر أو يساوي ",
            "≥": " أكبر أو يساوي ", "=": " يساوي ", "+": " زائد ", "×": " في ",
            "*": " في ", "÷": " على ", "→": " يعطي ", "⇒": " يستلزم ",
            "↔": " يكافئ ", "∈": " ينتمي إلى ", "∉": " لا ينتمي إلى ",
            "⊂": " مشمول في ", "∞": " ما لا نهاية ", "√": " الجذر المربع ل ",
            "∑": " مجموع ", "Σ": " مجموع ", "∫": " تكامل ", "±": " زائد أو ناقص ",
            "‰": " فالألف ", "°C": " درجة سيلزيوس ", "°": " درجة ",
            "Δ": " دلتا ", "∆": " دلتا ", "λ": " لامبدا ",
            "π": " پي ", "µ": " ميكرو ", "μ": " ميكرو ", "α": " ألفا ",
            "β": " بيتا ", "γ": " غاما ", "θ": " تيتا ", "ρ": " رو ",
            "σ": " سيغما ", "ω": " أوميغا ", "Ω": " أوم ",
            "τ": " تاو ", "φ": " في ", "Φ": " في ", "ε": " إبسيلون ",
            "η": " إيتا ", "ν": " نو ", "δ": " دلتا ",
        }
    else:
        replacements = {
            "≈": " environ égal à ", "≠": " différent de ",
            "≤": " inférieur ou égal à ", "≥": " supérieur ou égal à ",
            "=": " égal ", "+": " plus ", "×": " fois ", "*": " fois ",
            "÷": " divisé par ", "→": " donne ", "⇒": " implique ",
            "↔": " équivaut à ", "∈": " appartient à ",
            "∉": " n'appartient pas à ", "⊂": " inclus dans ",
            "∞": " l'infini ", "√": " racine carrée de ", "∑": " somme de ",
            "Σ": " somme de ", "∫": " intégrale de ", "±": " plus ou moins ",
            "‰": " pour mille ", "°C": " degrés Celsius ", "°": " degrés ",
            "Δ": " delta ", "∆": " delta ",
            "λ": " lambda ", "π": " pi ", "µ": " micro ", "μ": " micro ",
            "α": " alpha ", "β": " bêta ", "γ": " gamma ", "θ": " thêta ",
            "ρ": " rho ", "σ": " sigma ", "ω": " oméga ", "Ω": " ohm ",
            # Le dipôle RC écrit « τ » à chaque ligne ; sans entrée ici, la
            # lettre partait telle quelle au TTS, qui l'a passée sous silence.
            "τ": " tau ", "φ": " phi ", "Φ": " phi ", "ε": " epsilon ",
            "η": " êta ", "ν": " nu ", "δ": " delta ",
        }
    for symbol, spoken in replacements.items():
        text = text.replace(symbol, spoken)
    return text


#: (07/12/2026, l'utilisateur) « éliminer ici dans les paroles, le changer en هنا » : dans une phrase en darija,
#: « ici » se dit « هنا ». Une phrase toute en français (la réponse à écrire au bac) le garde.
_ICI_RE = re.compile(r"(?:\b(?:d['’]|par )ici\b|\bici\b)", re.IGNORECASE)
_PROPOSITION_RE = re.compile(r"[^.!?؟،,;:\n]+[.!?؟،,;:\n]*")


def _ici_en_darija(text: str) -> str:
    if "ici" not in text.lower():
        return text

    def prop(m: "re.Match[str]") -> str:
        p = m.group(0)
        if not _ARABIC_RE.search(p):
            return p
        return _ICI_RE.sub(lambda x: "هنا" if x.group(0).lower() == "ici" else "من هنا", p)

    return _PROPOSITION_RE.sub(prop, text)


_ETATS = re.compile(r"\s*\((?:aq|l|s|g)\)")
_DFRAC = re.compile(r"\\[dt]frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}")
_TEND = re.compile(r"(?<=[A-Za-z0-9)])\s*(?:→|\\to\b|\\rightarrow\b)\s*(?=[+\-−]?\s*(?:∞|\\infty|\d|[a-z]\b|l['’]infini))")
_INDICE = re.compile(r"(?<![A-Za-z0-9_^{\\])([A-Za-z])(\d{1,4})(?![A-Za-z0-9,.]\d|[A-Za-z0-9])")
_CONCENTRATION = re.compile(r"\[([A-Za-z][A-Za-z0-9₀-₉⁺⁻+\-]{0,14})\]")


def _formules_pour_la_voix(text: str) -> str:
    r"""(08/12/2026, séances simulées : « vérifier aussi les phrases envoyées ») Ce que la voix recevait sans pouvoir
    le lire : « \dfrac{1}{2} » dit « un deux », « AH(aq) » dit « A H de aq », « x0 », « u2021 », « ⇌ », « · », « x → +∞ »
    dit « x donne plus l'infini ». Ici, avant toutes les autres règles."""
    if chr(92) not in text and not re.search(r"[→⇌·X[(⁻⁺½₀-₉ₙₚⁿᵖ⁰-⁹¹²³*#|↦₍_^]|[A-Za-z]Xd|Xd[a-z]|[ء-ي]Xd|π|Xd ?pi|Xd[A-Zℓ]".replace(
            "X", chr(92)), text):
        return text
    if "**" in text or "__" in text or "#" in text:                 # le gras du markdown se lisait « fois fois »
        text = re.sub(r"X*X*|__".replace("X", chr(92)), "", text)
        text = re.sub(r"^#+Xs*".replace("X", chr(92)), "", text, flags=re.M)
    text = re.sub(r"t½|t₁/₂|t_?X{?1/2X}?".replace("X", chr(92)), "t un demi", text)   # la demi-vie, le temps de demi-réaction
    text = re.sub(r"XblnXs*(?=Xd)".replace("X", chr(92)), "ln ", text)                 # « ln2 » : le 2 se dit
    text = re.sub(r"X|([^|Xn]{1,14})X|".replace("X", chr(92)), r" valeur absolue de X1 ".replace("X", chr(92)), text)
    text = text.replace("↦", " donne ")
    # u₀, xₙ, uₚ·qⁿ⁻ᵖ : indices et exposants en lettres de l'écriture des suites
    text = re.sub(r"(?<=[a-z])([₀₁₂₃₄₅₆₇₈₉]+)", lambda m: m.group(1).translate(str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")),
                  text)
    text = text.replace("ₙ₊₁", " indice n plus un").replace("ₙ", " indice n").replace("ₚ", " indice p")
    text = re.sub(r"([ⁿᵖ⁻⁺¹²³⁰]*[ⁿᵖ][ⁿᵖ⁻⁺¹²³⁰]*)", lambda m: " puissance " + m.group(1).translate(
        str.maketrans({"ⁿ": " n ", "ᵖ": " p ", "⁻": " moins ", "⁺": " plus ", "¹": " un ", "²": " deux ", "³": " trois ",
                       "⁰": " zéro "})).strip() + " ", text)
    # un noyau ²⁰⁸₈₂Pb : « Pb deux cent huit » (le nombre de masse, comme le disent les profs)
    text = re.sub(r"([⁰¹²³⁴⁵⁶⁷⁸⁹]{1,3})\s*[₀₁₂₃₄₅₆₇₈₉]{0,3}\s*([A-Z][a-z]?)(?![a-z])",
                  lambda m: f"{m.group(2)} {m.group(1).translate(str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789'))}", text)
    # « 3x », « 2q », « 2i » : un nombre devant une variable se lit « trois x » (pas les unités : 2s, 5V, 3m)
    text = re.sub(r"(?<![\w.,])(\d+)(?=[xyznqiabkpλ](?![a-zA-Z]))", r"\1 ", text)
    # (09/12/2026, audit des 24 cours) « 10^(−pH) » se lisait « dix^(−pH) », « x^(1/2) » restait tel quel
    text = re.sub(r"@^@(@s*([^()]{1,24}?)@s*@)".replace("@", chr(92)),
                  lambda m: " puissance " + m.group(1).replace("−", " moins ").replace("-", " moins ")
                  .replace("/", " sur ").replace("+", " plus ") + " ", text)

    # « 2 pi », « 2π », « 2u », « 2ℓ », « 2I », « 2cos » : le nombre restait en chiffres devant le symbole
    def _nombre_devant(m: re.Match[str]) -> str:
        try:
            return num2words(int(m.group(1)), lang="fr") + " "
        except Exception:  # noqa: BLE001
            return m.group(0)
    text = re.sub(r"(?<![@w.,])(@d{1,3})@s*(?=(?:π|pi@b|cos@b|sin@b|ln@b|ℓ|u(?![a-z])|I(?![a-z])|[A-Z][a-z]?[⁺⁻₀-₉(]))"
                  .replace("@", chr(92)), _nombre_devant, text)
    text = text.replace("π", " pi ")
    # une lettre arabe collée à un nombre : « ل63 % » → « ل 63 % »
    text = re.sub(r"(?<=[\u0621-\u064A])(?=\d)", " ", text)
    # « bêta ⁻ » : l'exposant seul se dit
    text = re.sub(r"(?<=\s)⁻", "moins", text)

    # la charge d'un ion écrite en LaTeX (Cu^{2+}, I^-) : comme en exposant Unicode, que les règles suivantes lisent
    # (« cuivre deux plus »), et non « cuivre puissance deux plus » ; une exponentielle (e^{-t/τ}) n'est pas touchée
    def _charge(m: re.Match[str]) -> str:
        return m.group(1).translate(str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")) + ("⁺" if m.group(2) == "+" else "⁻")
    text = re.sub(r"@^@{@s*(@d*)@s*([+@-−])@s*@}|@^(@d*)([+@-−])(?![A-Za-z0-9λτ{@@])".replace("@", chr(92)),
                  lambda m: _charge(m) if m.group(2) else
                  m.group(3).translate(str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")) + ("⁺" if m.group(4) == "+" else "⁻"), text)

    # « 2e⁻ » se lisait « deuxième » : ce sont deux électrons
    def _electrons(m: re.Match[str]) -> str:
        n = int(m.group(1) or 1)
        try:
            from num2words import num2words
            mot = num2words(n, lang="fr")
        except Exception:  # noqa: BLE001
            mot = str(n)
        return f" {mot} électron{'s' if n > 1 else ''} "
    text = re.sub(r"(?<![A-Za-z])(@d*)@s*e@s*⁻(?![⁰¹²³⁴⁵⁶⁷⁸⁹])".replace("@", chr(92)), _electrons, text)
    text = re.sub(r"(?<=[A-Za-z₀-₉)])⁻(?![⁰¹²³⁴⁵⁶⁷⁸⁹])", " moins ", text)        # I⁻, HO⁻ : « I moins »
    text = _DFRAC.sub(r"\\frac{\1}{\2}", text)                     # \dfrac, \tfrac : lus comme \frac (« … sur … »)
    # (08/12/2026, l'utilisateur : « il ne sait pas lire (aq) et (s) ; voir comment les profs les disent ») Mesuré sur
    # les 2 135 extraits de chimie et de physique des profs : ils ne disent JAMAIS l'état en lisant une équation
    # (« aq » : 0 fois ; « solide » seulement comme nom). L'état reste écrit au tableau, la voix ne le lit pas —
    # qu'il soit entre parenthèses, en indice LaTeX (Cu_{(s)}, I_{2(aq)}) ou en indice Unicode.
    text = re.sub(r"_@{@s*(@d+)@s*@(?(?:aq|l|s|g)@)?@s*@}".replace("@", chr(92)), r"_{@1}".replace("@", chr(92)), text)
    text = re.sub(r"_@{@s*@(?(?:aq|l|s|g)@)?@s*@}|_@((?:aq|l|s|g)@)".replace("@", chr(92)), "", text)
    text = re.sub(r"@@(?:text|mathrm|textrm)@s*@{@s*@((?:aq|l|s|g)@)@s*@}".replace("@", chr(92)), "", text)
    text = re.sub(r"₍(?:aq|l|s|g)₎", "", text)
    text = _ETATS.sub("", text)                                     # (aq), (l), (s), (g) ne se disent pas
    text = text.replace("⇌", " double flèche ").replace("\\rightleftharpoons", " double flèche ")
    text = _TEND.sub(" tend vers ", text)                           # une limite : « x tend vers plus l'infini »
    text = _CONCENTRATION.sub(r" concentration de \1 ", text)       # [H₃O⁺]
    text = re.sub(r"(?<=concentration de )(\S+)\s*\^\s*\{?([a-z0-9])\}?", r"\1 puissance \2", text)   # [C]^c
    text = re.sub(r"(?<=[A-Za-z0-9)\]}])\s*·\s*(?=[A-Za-z0-9(\[\\])", " fois ", text)
    text = re.sub(r"(?<=[)\]])\s*/\s*(?=[(\[])", " sur ", text)

    def indice(m: re.Match[str]) -> str:
        lettre, n = m.group(1), m.group(2)
        if lettre in "HCONSPKI" and len(n) == 1 and lettre.isupper():
            return m.group(0)                                       # un atome et son nombre : la règle des formules le lit
        try:
            from num2words import num2words
            return f"{lettre} {num2words(int(n), lang='fr')}"
        except Exception:  # noqa: BLE001
            return m.group(0)
    text = _INDICE.sub(indice, text)                                # x0, u0, u2021, t1 → « x zéro », « u deux mille vingt et un »
    text = re.sub(r"(?<=\s)⁻(?=\W|$)", "moins", text)
    text = re.sub(r"(?<=\s)⁺(?=\W|$)", "plus", text)
    return re.sub(r"[ \t]{2,}", " ", text)


def normalize_for_speech(text: str, language: str = "fr") -> str:
    """Return a speakable copy of ``text`` for Academy and cloud TTS engines."""
    if not text:
        return ""
    # NFC keeps semantic superscripts (10⁻³, m/s²) intact. NFKC would flatten
    # them into ambiguous plain characters before we can identify a power.
    text = unicodedata.normalize("NFC", text)
    text = _formules_pour_la_voix(text)
    lang = _speech_language(language, text)
    # The Arabic/Darija voice can be unreliable for school numbers, units and
    # symbolic rules. Keep surrounding Arabic words when needed, but make
    # numeric and methodological elements French for a stable pronunciation.
    numeric_lang = "fr" if lang == "ar" else lang
    # En premier : les règles suivantes reconnaissent des MOTS (unités,
    # abréviations, nombres). Une tatweel ou un collage d'alphabets les fait
    # toutes échouer silencieusement.
    text = _retirer_tachkil(text)
    text = _separer_ecritures(text)
    text = _ici_en_darija(text)
    # (07/12/2026) Une seule langue par groupe : le nom et son adjectif, et chaque nombre (« ألفين و 17 »).
    text = une_langue(text)
    # Avant que l'article ne soit détaché : la table connaît « الأكسجين »,
    # pas « ال أكسجين ».
    text = _dire_les_termes_en_francais(text)
    text = _ouvrir_pause_apres_deux_points(text)
    text = _replace_latex(text)
    text = _replace_oral_formula_fragments(text, numeric_lang)
    # Ne jamais laisser l'article arabe « al » s'accrocher à un terme
    # scientifique français : « la période », pas « الـ période ».
    text = _ARABIC_ARTICLE_BEFORE_LATIN_RE.sub("", text)
    text = _ARABIC_LL_BEFORE_LATIN_RE.sub("ل ", text)
    text = _replace_lexicon(text, lang)
    # « 50 في المائة » and « خمسين في المائة » must both reach the voice as
    # « cinquante pour cent », never as an Arabic percentage expression.
    text = _replace_arabic_percentages(text)
    # In genetics, the case of an allele is meaningful: « Aa » and « aa »
    # must not arrive at the voice as two opaque letter tokens.
    text = _remplacer_notation_genetique(text)
    text = _replace_dates(text, numeric_lang)
    text = _replace_times(text, numeric_lang)
    text = _replace_scientific_notation(text, numeric_lang)
    text = _replace_units(text, numeric_lang)
    text = _replace_standalone_units(text, numeric_lang)
    # Avant les puissances : « Ca²⁺ » est une charge, pas un carré.
    text = _ramener_charges_en_ascii(text)
    text = _replace_powers(text, numeric_lang)
    text = _replace_percentages_and_fractions(text, numeric_lang)
    text = _replace_ordinals(text, numeric_lang)
    # Avant les nombres nus : dans « SO4 2- » le « 2 » est le compte de la
    # charge, pas un nombre du discours. Converti trop tôt, il devenait
    # « deux » et la charge repartait sans son compte.
    text = _epeler_formules_et_sigles(text)
    text = _replace_remaining_numbers(text, numeric_lang)
    text = _replace_math_symbols(text, numeric_lang)
    text = _replace_generic_fraction_bar(text)
    # Braces and stray TeX commands are not meaningful after the known math
    # constructs above have been expanded.
    text = re.sub(r"\\[A-Za-z]+", " ", text)
    text = text.translate(str.maketrans({"{": " ", "}": " ", "_": " "}))
    text = _normalize_sentence_spacing(text)
    text = re.sub(r"\s+([,.;:!?،])", r"\1", text)
    return text.strip()
