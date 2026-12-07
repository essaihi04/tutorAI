"""07/12/2026 (l'utilisateur) : « ici » se dit « هنا » ; un nom et son adjectif ne changent pas de langue."""
from app.services.speech_normalizer import normalize_for_speech as parle


def test_hna_reste_en_darija_et_ici_devient_hna():
    assert "هنا" in parle("هنا عندنا la courbe.", "mixed")
    p = parle("شوف ici، la quantité كاتضعف.", "mixed")
    assert "ici" not in p and "هنا" in p
    assert "ici" in parle("Ici, la quantité double.", "mixed").lower()        # phrase toute en français : gardé


def test_donc_et_ensuite_ne_remplacent_plus_la_darija():
    p = parle("إذن الجواب صحيح، ومن بعد نكملو.", "mixed")
    assert "إذن" in p and "donc" not in p and "ensuite" not in p


def test_nom_et_adjectif_dans_la_meme_langue():
    p = parle("هادا هو التمرين الأول.", "mixed")
    assert "التمرين الأول" in p and "l'exercice" not in p
    p = parle("السؤال الثاني ساهل.", "mixed")
    assert "السؤال الثاني" in p
    p = parle("شوف التمرين مزيان.", "mixed")
    assert "التمرين مزيان" in p
    assert "l'exercice" in parle("حل التمرين ف الكراس.", "mixed")      # sans adjectif : traduit comme avant
