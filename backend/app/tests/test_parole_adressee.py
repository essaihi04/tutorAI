"""Le micro ouvert n'écoute que l'élève qui parle au prof (07/12/2026, phrases réelles de la prod)."""
import struct

import pytest

from app.services.parole_adressee import juger, secondes_du_wav


@pytest.mark.parametrize("texte,secondes", [
    ("ماما ماما ماما ماما ماما ماما ماما أنا واركة baby", 12.75),
    ("الراجلة كاينة فالطواليط، قلنا فالوشمة باش تفلان جا، كاينة فالطواليط، يالاه سير.", 6.45),
    ("طوطو طوطو طوطو، مالا فتيت ومالا كياع كولا.", 5.04),
    ("إذ د", 13.82),
    ("هاكا موفاجية اه صدمة تا انا بغيتها ب", 28.7),
    ("ههه، سير سير سير سير سير.", 3.21),
    ("هاري ماجور، خلاص، يلا بابا خوتي، غتجي لك اللخرة، غزيد لك اللخرة، وعندك الكال كال", 19.75),
    ("ماتشالاتش بهاداك السطر، يالاه toilette pipi سير ديال pipi.", 3.76),
])
def test_les_voix_de_la_piece_sont_ecartees(texte, secondes):
    assert juger(texte, secondes)[0] is False


@pytest.mark.parametrize("texte,secondes", [
    ("dans l'examen de deux mille vingt-six, normal.", 3.25),
    ("تشرح لينا عفاك.", 2.88),
    ("كيفاش؟", 2.46),
    ("تلاتة ف ستة هي ثمنطاش.", 3.12),
    ("صفر فاصلة صفر ص", 2.44),
    ("آه.", 1.16),
    ("H trois O plus.", 1.59),
    ("دير ليا exercice ديال ألفين وستة وعشرين.", 2.82),
    ("ماعرفتش علاش، تقدر تشرح ليا كثر.", 3.48),
    ("تبقى فبلاصتها راه جاوبتك كتبقى فبلاصتها.", 2.61),
    ("كنزيدو كنزيدو اه كنزيدو اه", 3.25),
    ("Oui ?", 7.2),   # 08/12/2026, prod : la réponse au prof, écartée comme « voix lointaine »
])
def test_l_eleve_qui_parle_au_prof_passe(texte, secondes):
    assert juger(texte, secondes)[0] is True


def test_duree_lue_dans_l_entete_wav_et_webm_ignore():
    n = 32000 * 2  # 2 s à 16 kHz, 16 bits mono
    entete = (b"RIFF" + struct.pack("<I", 36 + n) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 1, 16000, 32000, 2, 16)
              + b"data" + struct.pack("<I", n))
    assert abs(secondes_du_wav(entete + b"\0" * n) - 2.0) < 0.01
    assert secondes_du_wav(b"\x1aE\xdf\xa3" + b"\0" * 100) == 0.0
