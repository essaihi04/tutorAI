"""Ce que la voix reçoit pour une formule (08/12/2026, séances simulées relues par matière)."""
import pytest

from app.services.speech_normalizer import normalize_for_speech as dit


@pytest.mark.parametrize("ecrit, attendus, absents", [
    # l'état physique ne se dit pas : nos profs ne le disent jamais en lisant une équation (0 fois sur 2 135 extraits)
    ("Cu²⁺(aq) + 2e⁻ ⇌ Cu(s)", ["deux électrons", "double flèche"], ["aq", "(s)", "deuxième"]),
    (r"$Cu^{2+}_{(aq)} + 2e^- \rightleftharpoons Cu_{(s)}$", ["deux électrons", "double flèche"], ["aq", "puissance"]),
    (r"$I_{2(aq)} + 2e^- \rightleftharpoons 2I^-_{(aq)}$", ["deux électrons", "double flèche"], ["aq", "puissance"]),
    ("CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)", ["double flèche"], ["(aq)", "(l)"]),
    (r"$\dfrac{1}{2}$", ["un sur deux"], ["un deux"]),
    ("خاص x0 = 2 و u2021", ["x zéro", "u deux mille vingt et un"], ["x0", "u2021"]),
    ("x → +∞", ["tend vers"], ["donne"]),
    ("t½ = ln2/λ", ["t un demi", "ln"], ["½"]),
    ("**Exercice** : tau = R·C", ["R fois C"], ["*", "·"]),
    ("Qr = [C]^c·[D]^d / ([A]^a·[B]^b)", ["concentration de C puissance c fois"], ["^", "·"]),
])
def test_la_voix_lit_la_formule(ecrit, attendus, absents):
    lu = dit(ecrit, "mixed")
    for a in attendus:
        assert a in lu, (a, lu)
    for a in absents:
        assert a not in lu, (a, lu)


@pytest.mark.parametrize("phrase", [
    "كل واحد منهم كياخد نسخة",
    "فالورقة كتب: la mitose",
    "النتيجة هي هادي",
    "le condensateur كيتشحن بشوية",
    "هاد التمرين ساهل، والجواب هو",
])
def test_la_darija_de_l_ecole_reste_en_darija(phrase):
    """Avant : « كل un منهم », « dans la feuille كتب », « le résultat هي », « se recharge »."""
    assert dit(phrase, "mixed") == phrase


def test_les_nombres_en_darija_passent_toujours_en_francais():
    assert "deux ATP" in dit("عندنا جوج ATP", "mixed")
    assert "quinze" in dit("خمسة عشر نقطة", "mixed")


def test_une_exponentielle_n_est_pas_une_charge():
    assert "électron" not in dit("N = N0 e^-λt", "mixed") and "électron" not in dit("e^{-t/τ}", "mixed")


def test_les_puissances_entre_parentheses_et_les_nombres_devant_un_symbole():
    """Audit du 09/12/2026 : « dix^(−pH) », « 2 pi racine », « 2u indice n », « 2I moins » restaient illisibles."""
    from app.services.speech_normalizer import normalize_for_speech
    for avant, attendu in (
        ("C égal 10^(−pH)", "puissance  moins pH"),
        ("T zéro égal 2π racine de LC", "deux pi"),
        ("T zéro égal 2 pi racine de LC", "deux pi"),
        ("u indice n plus un égal 2u indice n", "deux u"),
        ("H₂O₂ كيتفاعل مع 2I⁻", "deux I"),
    ):
        dit = normalize_for_speech(avant, "mixed")
        assert attendu.replace("  ", " ") in " ".join(dit.split()), (avant, dit)
        assert "^" not in dit
