from app.services import fiche_libre, suivi_acquis


def test_la_demande_trouve_sa_competence_dans_les_cours():
    c = fiche_libre.trouver("explique moi le myogramme secousse tétanos", matiere="svt")
    assert c and c["deck_id"].startswith("svt_ch2") and c["cadre"]
    c = fiche_libre.trouver("شرح ليا la glycolyse", matiere="svt")
    assert c and "glycolyse" in c["label"].lower()
    c = fiche_libre.trouver("c'est quoi une onde longitudinale", matiere="pc")
    assert c and "longitudinale" in c["label"].lower()


def test_rien_de_clair_pas_de_competence_devinee():
    assert fiche_libre.trouver("شرح لينا SVT") is None
    assert fiche_libre.trouver("merci") is None


def test_la_preparation_est_courte_et_dans_le_cadre():
    c = fiche_libre.trouver("explique moi le tétanos", matiere="svt")
    bloc = fiche_libre.bloc_prompt("explique moi le tétanos", c, {"statut": "partiel", "echoue": ["table"],
                                                               "reprendre": ["simulation"], "marchent": ["simulation"]})
    assert "Cadre de référence" in bloc and "tétanos" in bloc
    assert "change de méthode" in bloc and "simulation" in bloc
    assert "3 PHRASES" in bloc and "شوف هاد" in bloc
    # 07/12/2026 : + le style de nos profs (environ 850 signes : le commun et la ligne de la matière)
    # 07/12/2026 (soir) : + les émotions que la voix a apprises (≈ 450 signes) et « فين، لفين » (≈ 90)
    assert len(bloc) < 5000


def test_une_reponse_du_mode_libre_nourrit_le_suivi():
    c = fiche_libre.trouver("explique moi le myogramme secousse", matiere="svt")
    e = fiche_libre.evenement_libre(c, "simulation", "Combien de phases ?", "trois", True, 1, "1")
    b = suivi_acquis.bilan([e], suivi_acquis.charger_deck(c["deck_id"]))
    assert b["taux_par_methode"].get("simulation") == 1.0
    comp = next(x for x in b["competences"] if x["id"] == c["id"])
    assert comp["statut"] == "acquis"


def test_une_question_courte_trouve_sa_competence_par_un_seul_mot():
    # 04/12/2026 : « asymptote » était dans huit compétences de maths, toutes sous le seuil ; le profil (le muscle)
    # prenait alors la place.
    comp = fiche_libre.trouver("c'est quoi une asymptote ?")
    assert comp is not None and comp["deck_id"].startswith("math_")
    assert not fiche_libre.demande_vague("c'est quoi une asymptote ?")


def test_seule_une_demande_sans_mot_du_cours_est_vague():
    assert fiche_libre.demande_vague("يلاه أجي")
    assert fiche_libre.demande_vague("ok")
    assert not fiche_libre.demande_vague("explique-moi la secousse musculaire")


def test_une_nouvelle_notion_est_situee_par_la_matiere_et_le_titre_du_cours():
    comp = fiche_libre.trouver("explique-moi la secousse musculaire")
    bloc = fiche_libre.bloc_prompt("explique-moi la secousse musculaire", comp)
    assert "هادي فـ la SVT" in bloc and comp["deck_titre"] in bloc
    assert "SITUER" not in fiche_libre.bloc_prompt("et après ?", comp, nouvelle=False)


def test_une_nouvelle_question_n_est_pas_une_reponse():
    # 05/12/2026 (prod) : après une question du tuteur sur le muscle, ces demandes restaient sur le muscle
    assert fiche_libre.nouvelle_question("الفرق بين transformation rapide و transformation lente")
    assert fiche_libre.nouvelle_question("شرح ليا la glycolyse")
    assert fiche_libre.nouvelle_question("c'est quoi la radioactivité")
    assert not fiche_libre.nouvelle_question("l'ATP")          # une réponse
    assert not fiche_libre.nouvelle_question("علاش ؟")         # relance vague : on reste sur la notion


def test_la_chimie_n_est_pas_tiree_vers_le_muscle_par_le_contexte():
    contexte = "شوف هاد la scène muscle grenouille glycolyse phosphocréatine fibres rapides lentes"
    c = fiche_libre.trouver("الفرق بين transformation rapide و transformation lente", contexte, "")
    assert c and c["deck_id"].startswith("phys_ch9")


def test_le_ph_est_un_mot_du_cours():
    c = fiche_libre.trouver("شنو هو le pH ؟")
    assert c and c["matiere"] == "pc"


def test_le_style_de_nos_profs_suit_la_matiere():
    # 07/12/2026 : skill parler-comme-nos-profs ; le style commun toujours, la fiche de la matière quand on la connaît
    for demande, matiere, attendu in [("شرح ليا la glycolyse", "svt", "EN SVT"),
                                      ("c'est quoi une onde longitudinale", "pc", "EN PHYSIQUE"),
                                      ("c'est quoi une asymptote ?", "", "EN MATHS")]:
        c = fiche_libre.trouver(demande, matiere=matiere)
        bloc = fiche_libre.bloc_prompt(demande, c, {"statut": "non_evalue"})
        assert "STYLE DE NOS PROFS" in bloc and attendu in bloc
        assert "n'y réponds JAMAIS toi-même" in bloc
    assert fiche_libre.style_des_profs(None) == fiche_libre.STYLE_PROFS + " " + fiche_libre.EMOTIONS
    assert fiche_libre.cle_de_matiere({"matiere": "pc", "deck_id": "chem_ch13"}) == "chimie"


def test_les_matieres_se_disent_comme_nos_profs():
    # 07/12/2026 : « il dit mathématiques ; normalement les profs disent les maths »
    assert fiche_libre.nom_dit("Mathematiques") == "les maths"
    assert fiche_libre.nom_dit("Mathématiques") == "les maths"
    assert fiche_libre.nom_dit("SVT") == "la SVT"
    assert fiche_libre.nom_dit("sciences de la vie et de la terre (svt)") == "la SVT"
    assert fiche_libre.nom_dit("Anglais") == "Anglais"


def test_on_reste_sur_le_sujet_jusqu_a_ce_que_l_eleve_change():
    # 07/12/2026 (prod) : des réponses à une question sur les suites ouvraient le muscle, les ondes lumineuses, le RLC
    suites = fiche_libre.trouver("suite arithmétique raison premier terme", matiere="maths")
    assert suites and suites["deck_id"].startswith("math_ch3")
    for reponse in ["كيزيد بثلاثة, trois.", "continuer.", "كيفاش؟", "فين غادي نعوض؟ فين غادي نعوض؟",
                    "t'égal deux, t'égal deux.", "le résultat égale deux.", "تلاتة ف ستة هي ثمنطاش.",
                    "deux sur dix-huit هي un sur neuf, هي zéro virgule zéro zéro zéro."]:
        trouvee = fiche_libre.trouver(reponse)
        assert fiche_libre.reste_sur_le_sujet(reponse, suites, trouvee), reponse
    # il change quand il le demande, ou par une vraie nouvelle question sur un autre cours
    for demande, matiere in [("c'est quoi une asymptote ?", ""), ("شرح ليا la glycolyse", "svt"),
                             ("بغيت سؤال آخر", ""), ("on passe à autre chose", "")]:
        trouvee = fiche_libre.trouver(demande, matiere=matiere)
        assert not fiche_libre.reste_sur_le_sujet(demande, suites, trouvee, matiere), demande


def test_changer_de_matiere_sans_notion_ouvre_cette_matiere():
    # 07/12/2026 (prod) : « دوز ليا عافاك ال SVT » restait sur les suites
    c = fiche_libre.premiere_de_la_matiere("svt", "suites numériques glycolyse")
    assert c and c["matiere"] == "svt"
    assert fiche_libre.premiere_de_la_matiere("") is None
    assert "jamais زائد" in fiche_libre.STYLE_MATIERE["maths"]


def test_matiere_nommee_en_lettres_arabes():
    # 07/12/2026 (prod) : « اشرح لنا عفاك اس في تي » passait pour vague, et la scène des suites s'ouvrait
    assert fiche_libre.matiere_nommee("اشرح لنا عفاك اس في تي") == "svt"
    assert fiche_libre.matiere_nommee("نبداو الاس بي تي") == "svt"
    assert fiche_libre.matiere_nommee("شرح لينا الفيزيك") == "pc"
    assert fiche_libre.matiere_nommee("شرح لينا le maths") == "maths"
    assert fiche_libre.matiere_nommee("الماتش") == "maths"
    assert fiche_libre.matiere_nommee("شرح ليا la glycolyse") == ""
    assert fiche_libre.matiere_nommee("مطاط") == ""
    # prod 07/12 (après déploiement) : « SVT » transcrit d'un bloc
    assert fiche_libre.matiere_nommee("الدواب سفيت") == "svt"
    assert fiche_libre.matiere_nommee("نبداو اسفيتي") == "svt"
    assert fiche_libre.matiere_nommee("تسفيتي الدار") == ""


def test_le_mode_libre_n_ouvre_pas_le_circuit_rlc():
    # 07/12/2026 (prod) : en pleine SVT (courbe de l'ADN), « le mode libre » ouvrait le circuit RLC (« libres »)
    prec = next(c for c in fiche_libre.competences() if c["deck_id"].startswith("svt_ch3") and c["id"] == "C3")
    d = ("فوكيل دابا دينو، qu'est-ce que nous avons appris، quand nous avons déployé le mode libre، le mode libre il "
         "commençait jusqu'à huit heures، donc مهم résumé.")
    assert fiche_libre.reste_sur_le_sujet(d, prec, fiche_libre.trouver(d, "", ""), "pc", None)
    # une vraie question de physique change toujours de sujet
    q = "شرح ليا la charge d'un condensateur"
    assert not fiche_libre.reste_sur_le_sujet(q, prec, fiche_libre.trouver(q, "", ""), "", None)


def test_demander_un_dessin_ne_change_pas_de_sujet():
    """08/12/2026 (prod) : « explique avec le dessin » après Zn + Cu²⁺ ouvrait les ondes (« dessin » dans un libellé) ;
    le tuteur parlait du zinc devant la corde. Un mot de méthode ne nomme aucune notion."""
    zn = fiche_libre.trouver("réaction du zinc avec les ions cuivre Cu²⁺")
    assert zn and zn["deck_id"] == "phys_ch9_transformations_lentes_rapides"
    for d in ("explique avec le dessin", "montre moi la figure", "شرح ليا بالرسم", "explique avec une simulation",
              "fais-moi un schéma", "explique avec une animation"):
        assert fiche_libre.trouver(d) is None, d
        assert fiche_libre.reste_sur_le_sujet(d, zn, None), d
    # une demande qui nomme une notion la trouve toujours, avec ou sans mot de méthode
    c = fiche_libre.trouver("explique la glycolyse avec un schéma", matiere="svt")
    assert c and "glycolyse" in c["label"].lower()
    c = fiche_libre.trouver("le tableau d'avancement")
    assert c and c["deck_id"].startswith("phys_ch")
