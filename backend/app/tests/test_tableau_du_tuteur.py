"""Le tableau propre du tuteur et la diapositive trouvée par un mot rare (11/12/2026, rejeu des 39 séances)."""
import asyncio
import json

from app.services import enchainement_cours as ec, fiche_libre, une_langue


def _dire(morceaux, **k):
    async def flux():
        for m in morceaux:
            yield m

    async def tout():
        return "".join([p async for p in ec.tenir_la_fin(flux(), "نكملو؟", **k)])
    return asyncio.run(tout())


def _nue(ligne: dict) -> dict:
    return {k: v for k, v in ligne.items() if k != "entiere"}


ECRIT = "<tableau>\nDemi-équation MnO4-/Mn2+\n1. MnO4- → Mn2+\n2. 8 H+ à gauche\nMnO4- + 8 H+ + 5 e- = Mn2+ + 4 H2O\n</tableau>"


def test_le_tableau_du_tuteur_traverse_et_devient_un_tableau():
    sortie = _dire(["شوف، كنوازنو بالترتيب. ", "أولا les atomes.\n<tab", ECRIT[4:]], tableau=True)
    assert sortie.index("نكملو؟") < sortie.index("<ui>") and "<tableau>" not in sortie
    p = json.loads(sortie.split("<ui>")[1].split("</ui>")[0])["actions"][0]["payload"]
    assert p["title"] == "Demi-équation MnO4-/Mn2+" and p["lines"][0]["type"] == "title"
    # (12/12/2026) chaque ligne écrite porte « entiere » : la craie courte ne la recoupe pas, puis retire la marque
    assert _nue(p["lines"][-1]) == {"type": "box", "content": "MnO4- + 8 H+ + 5 e- = Mn2+ + 4 H2O"}
    assert [_nue(x) for x in p["lines"][1:3]] == [{"type": "step", "content": "MnO4- → Mn2+"},
                                                  {"type": "step", "content": "8 H+ à gauche"}]


def test_le_tableau_est_ecrit_proprement():
    brut = "<tableau>\nt½ من λ\n$t_{1/2} = \\dfrac{\\ln 2}{\\lambda}$\nλ بنفس l'unité ديال t½\n1. ln 2 ≈ 0,693\nt½ = 0,693/λ\n</tableau>"
    p = json.loads(ec.tableau_en_ui(brut)[4:-5])["actions"][0]["payload"]
    assert p["title"] == "t½ λ"                                             # pas de lettres arabes au tableau
    assert _nue(p["lines"][1]) == {"type": "math", "content": "t_{1/2} = \\dfrac{\\ln 2}{\\lambda}"}
    assert [x["type"] for x in p["lines"]] == ["title", "math", "step", "box"]
    fin = json.loads(ec.tableau_en_ui("<tableau>\nModule\n1. |z| = 2\n2. arg z ≡ π/3 [2π].\n</tableau>")[4:-5])
    assert _nue(fin["actions"][0]["payload"]["lines"][-1]) == {"type": "box", "content": "arg z ≡ π/3 [2π]"}
    assert ec.tableau_en_ui("<tableau>\nعنوان\nسطر بالعربية\n</tableau>") == ""


def test_le_tableau_vient_meme_si_la_reponse_est_coupee():
    phrases = [f"هادي الجملة رقم {i} ديال الشرح. " for i in range(9)]
    sortie = _dire(phrases + ["\n", ECRIT], tableau=True)
    assert sortie.count("الجملة") == ec.PHRASES_MAX and "<ui>" in sortie


def test_sans_permission_pas_de_tableau():
    assert "<ui>" not in _dire(["شوف هاد الشرح. ", ECRIT]) and ec.tableau_en_ui("<tableau>\nseul\n</tableau>") == ""


def test_la_consigne_permet_le_tableau_quand_aucune_diapositive_ne_repond():
    d = next(x for x in ec.diapos_du_cours("phys_ch9_transformations_lentes_rapides") if x["figure"])
    avec = ec.bloc_explication(d, None, question="منين جاو 8 H+", hors_diapo=True, tableau="oui")
    sans = ec.bloc_explication(d, None, question="شنو هو l'oxydant")
    assert "<tableau>" in avec and "pas de tableau <ui>" not in avec and "À retenir" not in avec
    assert "<tableau>" not in sans and "pas de tableau <ui>" in sans
    assert ec.a_ecrire("ما فهمتش منين جاو 8 H+") and not ec.a_ecrire("شنو هي la mitose")


def test_un_mot_rare_du_titre_choisit_la_diapositive():
    q = "شنو كيوقع ف le sarcomère ملي كيتقلص le muscle"
    assert ec.pour_la_demande(fiche_libre.trouver(q), q)["titre"] == "Le sarcomère raccourcit"


def test_la_demi_vie_revient_en_francais():
    assert une_langue.termes_scientifiques_en_francais("الديمي-فيي ديال l'iode") == "la demi-vie ديال l'iode"


def test_le_tableau_vient_meme_si_la_coupe_tombe_au_milieu_de_la_balise():
    """(12/12/2026, rejeu « la courbe ديال ln x ») la cinquième phrase et « <tab » dans le même morceau."""
    phrases = [f"هادي الجملة رقم {i} ديال الشرح. " for i in range(ec.PHRASES_MAX - 1)]
    dernier = f"هادي الجملة رقم {ec.PHRASES_MAX} ديال الشرح. \n\n<tab"
    sortie = _dire(phrases + [dernier, ECRIT[4:]], tableau=True)
    assert "<ui>" in sortie and "<tab" not in sortie.split("<ui>")[0]


def test_une_question_ouverte_ne_recoit_pas_de_non_en_tete():
    """(12/12/2026, rejeu) « كيفاش كتجي la courbe ديال uC ف la charge » : le tuteur commençait par « لا، … »."""
    assert ec.question_ouverte("كيفاش كتجي la courbe ديال uC ف la charge ديال condensateur")
    assert ec.question_ouverte("شرح ليا le cycle de Krebs") and ec.question_ouverte("trace la courbe de f(x) = 1/x")
    assert not ec.question_ouverte("ياك la courbe ديال uC كتهبط ف la charge ؟")
    assert not ec.question_ouverte("واش uC كتفوت E ؟") and not ec.question_ouverte("نكملو")
    dit = ["<eval>aucune</eval>لا، la courbe ديال u C كتطلع بالزربة. ", "من بعد كتبدا تبطا، لا، ما كتفوتش E. "]
    sortie = _dire(dit, sans_non=True)
    assert sortie.startswith("<eval>aucune</eval>la courbe") and "تبطا، لا، ما" in sortie
    assert "لا، la courbe" in _dire(dit)                       # question fermée : le « لا » est une vraie réponse
    d = next(x for x in ec.diapos_du_cours("phys_ch6_dipole_RC") if x["figure"])
    assert "JAMAIS par « لا »" in ec.bloc_explication(d, None, question="كيفاش كتجي la courbe ديال uC")
    assert "S'il affirme quelque chose de faux" in ec.bloc_explication(d, None, question="ياك uC كتفوت E ؟")
