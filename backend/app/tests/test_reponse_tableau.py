"""La réponse de l'élève ouverte au tableau (services/reponse_tableau.py)."""
from app.services import reponse_tableau as rt, tag_decoder
from app.services.tts_service import clean_for_tts


def test_qcm_balise():
    ia = ('هاد la glycolyse كتوقع فين؟ <reponse_tableau>{"forme":"qcm","choix":["le cytoplasme",'
          '"la mitochondrie","le noyau","Je ne sais pas"]}</reponse_tableau>')
    carte = rt.lire(ia, "هاد la glycolyse كتوقع فين؟")
    assert carte == {"forme": "qcm", "question": "هاد la glycolyse كتوقع فين؟",
                     "choix": ["le cytoplasme", "la mitochondrie", "le noyau"]}


def test_vrai_faux_et_ecrit():
    assert rt.lire('… <reponse_tableau>{"forme":"vrai_faux"}</reponse_tableau>',
                   "شوف. la glycolyse كتعطي deux ATP، صحيح ولا خطأ؟")["forme"] == "vrai_faux"
    carte = rt.lire('<reponse_tableau>{"forme":"ecrit"}</reponse_tableau>', "شحال كتساوي f prime ديال x؟")
    assert carte["forme"] == "ecrit" and carte["question"].startswith("شحال")


def test_balise_tolerante():
    # sans JSON, sans fermeture, synonymes
    assert rt.lire("<reponse_tableau>ecrit", "شنو هي la période؟")["forme"] == "ecrit"
    assert rt.lire('<reponse_tableau>{"forme":"vrai ou faux"}</reponse_tableau>', "x؟")["forme"] == "vrai_faux"
    # un QCM sans choix devient une case à écrire
    assert rt.lire('<reponse_tableau>{"forme":"qcm","choix":["un"]}</reponse_tableau>', "x؟")["forme"] == "ecrit"
    assert rt.lire('<reponse_tableau>{"forme":"dessin"}</reponse_tableau>', "x؟") is None


def test_deduite():
    sugg = [{"label": "Positif"}, {"label": "Négatif"}, {"label": "Je ne sais pas"}]
    carte = rt.lire("…", "دابا، شنو هي la signe ديال f prime؟", sugg)
    assert carte["forme"] == "qcm" and carte["choix"] == ["Positif", "Négatif"] and carte["deduite"]
    assert rt.lire("…", "شحال كتساوي la limite؟")["forme"] == "ecrit"
    # pas de question, ou un simple contrôle : rien
    assert rt.lire("…", "مزيان، هادا هو la période.") is None
    assert rt.lire("…", "شرحت ليك la période. واش فهمتي؟") is None
    assert rt.lire("…", "C'est clair ?") is None


def test_balise_jamais_dite_ni_affichee():
    ia = 'شحال؟ <reponse_tableau>{"forme":"ecrit"}</reponse_tableau>'
    assert "forme" not in clean_for_tts(ia)
    assert "forme" not in tag_decoder.retirer_balises(ia)
    assert "reponse_tableau" in tag_decoder.BALISES


def test_notation_rendue_en_formule():
    ia = ('<reponse_tableau>{"forme":"qcm","choix":["u_{n+1} = u_n + q","$u_{n+1} = q u_n$",'
          '"le noyau","كتنقص"]}</reponse_tableau>')
    assert rt.lire(ia, "x؟")["choix"] == ["$u_{n+1} = u_n + q$", "$u_{n+1} = q u_n$", "le noyau", "كتنقص"]


def test_latex_dans_le_json():
    ia = r'<reponse_tableau>{"forme":"qcm","choix":["$\frac{1}{x}$","$\infty$","$q\,u_n$"]}</reponse_tableau>'
    assert rt.lire(ia, "x؟")["choix"] == [r"$\frac{1}{x}$", r"$\infty$", r"$q\,u_n$"]
    deja = r'<reponse_tableau>{"forme":"qcm","choix":["$\frac{1}{x}$","deux"]}</reponse_tableau>'
    assert rt.lire(deja, "x؟")["choix"] == [r"$\frac{1}{x}$", "deux"]
