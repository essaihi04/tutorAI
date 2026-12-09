"""Une seule langue par groupe de mots dans ce que la voix dit (07/12/2026) : le nom et son adjectif, et les nombres."""
import pytest

from app.services.speech_normalizer import normalize_for_speech
from app.services.une_langue import une_langue


@pytest.mark.parametrize("ecrit, dit", [
    ("فامتحان ألفين و 17", "فامتحان deux mille dix-sept"),
    ("فامتحان ألفين وسبعطاش", "فامتحان deux mille dix-sept"),
    ("خمسة آلاف", "cinq mille"),
    ("واحد و عشرين", "vingt et un"),
    ("la cellule البنت", "la cellule fille"),
    ("الخلية fille", "la cellule fille"),
    ("la courbe الحمرا", "la courbe rouge"),
    ("la limite المختلفة", "la limite différente"),
    ("عندنا أربع myogrammes", "عندنا quatre myogrammes"),
    ("la réaction الكيميائية", "la réaction chimique"),
    ("la session العادية", "la session normale"),
])
def test_une_seule_langue(ecrit, dit):
    assert une_langue(ecrit) == dit


@pytest.mark.parametrize("texte", [
    "واحد السؤال",            # « واحد » article
    "السؤال الثاني",           # tout en darija : déjà d'une seule langue
    "l'énergie كبيرة",         # attribut (sans article) : « est grande »
    "شوف la courbe دابا",
    "la première question",
    # 08/12/2026 : « comme les profs » (ordre, كامل, آخر, taille, جديد…) reste en darija
    "la partie اللولة",
    "la question الثانية",
    "l'équation كاملة",
    "huit mitochondries كبار",
    "un brin جديد",
    "les cellules الجديدة",
])
def test_ce_qui_est_deja_juste_ne_bouge_pas(texte):
    assert une_langue(texte) == texte


def test_la_voix_recoit_la_phrase_corrigee():
    dit = normalize_for_speech("la cellule البنت فالدورة العادية ديال ألفين و 17", "mixed")
    assert "la cellule fille" in dit and "deux mille dix-sept" in dit and "ألفين" not in dit


@pytest.mark.parametrize("ecrit, affiche", [
    ("فامتحان ألفين و 17", "فامتحان 2017"),
    ("فامتحان ألفين وسبعطاش", "فامتحان 2017"),
    ("la courbe الحمرا", "la courbe rouge"),
    ("عندنا جوج طرق", "عندنا جوج طرق"),          # un comptage tout en darija reste permis à l'écrit
])
def test_l_ecrit_du_chat(ecrit, affiche):
    assert une_langue(ecrit, ecrit=True) == affiche


def test_le_chat_corrige_meme_quand_le_texte_arrive_par_morceaux():
    from app.websockets.session_handler import _StreamTagFilter
    texte = ("شوف، فامتحان ألفين و 17 كانت la question الثانية صعيبة. "
             + "هادي جملة طويلة باش نفوتو الحد ونشوفو واش التقطيع كيحترم الجملة، " * 4
             + "من بعد la cellule البنت كتشبه الأم. <ui>{\"a\":1}</ui> عندنا جوج طرق.")
    f, acc, out = _StreamTagFilter(), "", ""
    for i in range(0, len(texte), 7):
        acc += texte[i:i + 7]
        out += f.feed(acc)
    out += f.flush(acc)
    assert "2017" in out and "la question الثانية" in out and "la cellule fille" in out
    assert "البنت" not in out and "<ui>" not in out


def test_les_termes_scientifiques_reviennent_en_francais():
    """09/12/2026, séance réelle : « الترانسكريبسيون », « الجين », « دالكريسماس » écrits en lettres arabes."""
    from app.services.une_langue import une_langue
    t = ("فحالة الترانسكريبسيون كيبان بحال شجرة دالكريسماس. الجذع هو l'ADN ديال الجين، وكاينة une پوليميراز. "
         "فالميتوز الكروموزومات كيتقسمو. الجينات مهمين.")
    for ecrit in (True, False):
        r = une_langue(t, ecrit=ecrit)
        assert "فحالة la transcription" in r and "شجرة ديال Noël" in r and "ديال le gène" in r
        assert "une polymérase" in r and "ف la mitose les chromosomes" in r and "les gènes مهمين" in r
        assert "ترانسكريبسيون" not in r and "الجين" not in r
    # un mot court sans article n'est pas touché ; la darija ordinaire non plus
    assert une_langue("جين واحد", ecrit=True) == "جين واحد"
    assert une_langue("هاد الشي باز، والدرس ساهل", ecrit=True) == "هاد الشي باز، والدرس ساهل"


def test_les_mots_simples_de_tous_les_jours():
    """09/12/2026, l'utilisateur : « au lieu de ما بأس, c'est mieux de dire واخا نكملو »."""
    from app.services.une_langue import une_langue
    assert une_langue("لا، ما بأس. خلينا نبسطو", ecrit=True) == "واخا. خلينا نبسطو"
    assert une_langue("مابأس، نكملو", ecrit=True) == "واخا، نكملو"
    assert une_langue("ما عليك، هادي نعاودوها", ecrit=True) == "واخا، هادي نعاودوها"
    assert une_langue("ما بقاش عندنا الوقت", ecrit=True) == "ما بقاش عندنا الوقت"


def test_les_mots_arabes_du_programme_reviennent_en_francais():
    """Audit du 09/12/2026 (864 réponses, 24 cours) : « الخلية », « النواة », « الدالة », « التفاعل »… dits en arabe."""
    from app.services.une_langue import une_langue
    cas = {
        "الخلية هي أصغر جزء حي": "la cellule هي أصغر جزء حي",
        "كل خلية فيها النواة": "كل cellule فيها le noyau",
        "فالتفاعل كتنقص السرعة": "ف la réaction كتنقص la vitesse",
        "الدالة المشتقة ديال ln": "la fonction dérivée ديال ln",
        "عدد سالب": "عدد سالب",                                   # sans article : pas touché
        "العدد السالب": "le nombre négatif",
        "ions الصوديوم": "ions sodium",
        "كيمشي بسرعة": "كيمشي بسرعة",                             # « vite »
        "وحدة بوحدة": "وحدة بوحدة",
        "هاد الدرس ساهل والتمرين حتى هو": "هاد الدرس ساهل والتمرين حتى هو",
    }
    for avant, apres in cas.items():
        assert une_langue(avant, ecrit=True) == apres, (avant, une_langue(avant, ecrit=True))
