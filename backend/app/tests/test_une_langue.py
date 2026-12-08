"""Une seule langue par groupe de mots dans ce que la voix dit (07/12/2026) : le nom et son adjectif, et les nombres."""
import pytest

from app.services.speech_normalizer import normalize_for_speech
from app.services.une_langue import une_langue


@pytest.mark.parametrize("ecrit, dit", [
    ("فامتحان ألفين و 17", "فامتحان deux mille dix-sept"),
    ("فامتحان ألفين وسبعطاش", "فامتحان deux mille dix-sept"),
    ("خمسة آلاف", "cinq mille"),
    ("واحد و عشرين", "vingt et un"),
    ("هادي هي l'exercice الأول", "هادي هي le premier exercice"),
    ("la question الثانية", "la deuxième question"),
    ("la cellule البنت", "la cellule fille"),
    ("الخلية fille", "la cellule fille"),
    ("les cellules الجديدة", "les nouvelles cellules"),
    ("l'équation الأخيرة", "la dernière équation"),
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
])
def test_ce_qui_est_deja_juste_ne_bouge_pas(texte):
    assert une_langue(texte) == texte


def test_la_voix_recoit_la_phrase_corrigee():
    dit = normalize_for_speech("la question الثانية فالدورة العادية ديال ألفين و 17", "mixed")
    assert "la deuxième question" in dit and "deux mille dix-sept" in dit and "ألفين" not in dit


@pytest.mark.parametrize("ecrit, affiche", [
    ("فامتحان ألفين و 17", "فامتحان 2017"),
    ("فامتحان ألفين وسبعطاش", "فامتحان 2017"),
    ("la question الثانية", "la deuxième question"),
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
    assert "2017" in out and "la deuxième question" in out and "la cellule fille" in out
    assert "الثانية" not in out and "البنت" not in out and "<ui>" not in out
