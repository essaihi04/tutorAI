"""Plan du cours, transition, figure du bon cours, simulation réglée sur la parole (08/12/2026, prod)."""
import asyncio

from app.services import fiche_libre, plan_du_cours, simulation_parole
from app.websockets.session_handler import SessionHandler

MUSCLE = "svt_ch2_role_muscle_strie_squelettique"
ADN = "svt_ch3_notion_information_genetique"


def _comp(deck, cid):
    return next(c for c in fiche_libre.competences() if c["deck_id"] == deck and c["id"] == cid)


# ── la notion nommée d'un autre cours fait changer de sujet ──────────────────────────────────────────────────────

def test_la_secousse_musculaire_pendant_l_adn_change_de_cours():
    d = "la secousse musculaire."
    trouvee = fiche_libre.trouver(d, "", "")
    assert trouvee and trouvee["deck_id"] == MUSCLE
    assert not fiche_libre.reste_sur_le_sujet(d, _comp(ADN, "C3"), trouvee, "", None)


def test_une_reponse_courte_reste_sur_le_sujet():
    prec = _comp(ADN, "C3")
    for d in ("آه", "Vrai", "واخا"):
        assert fiche_libre.reste_sur_le_sujet(d, prec, fiche_libre.trouver(d, "", ""), "", None), d


# ── le plan du cours ─────────────────────────────────────────────────────────────────────────────────────────────

def test_suivante_dans_l_ordre_du_cours():
    plan = plan_du_cours.competences_du_cours(MUSCLE)
    assert len(plan) >= 2
    assert plan_du_cours.suivante(plan[0])["id"] == plan[1]["id"]
    assert plan_du_cours.suivante(plan[0], {plan_du_cours.cle(plan[1])}) in (None, *plan[2:])
    assert plan_du_cours.suivante(plan[-1]) is None


def test_veut_avancer():
    for d in ("آه", "واخا نكملو", "y'a pas, passe à autre chose.", "ok"):
        assert plan_du_cours.veut_avancer(d), d
    for d in ("شرح ليا la glycolyse", "la fusion complète, le corps شنو فيه ?", ""):
        assert not plan_du_cours.veut_avancer(d), d


def test_bloc_du_plan_et_transition():
    plan = plan_du_cours.competences_du_cours(MUSCLE)
    bloc = plan_du_cours.bloc_prompt(plan[1], {plan_du_cours.cle(plan[0])}, plan[0])
    assert "PLAN DU COURS" in bloc and "EN COURS" in bloc and "✓ faite" in bloc
    assert "TRANSITION OBLIGATOIRE" in bloc
    assert "TRANSITION" not in plan_du_cours.bloc_prompt(plan[1], (), plan[1])
    autre = plan_du_cours.bloc_prompt(plan[0], (), _comp(ADN, "C3"))
    assert "TRANSITION OBLIGATOIRE" in autre and "du cours" in autre


def test_transition_dite():
    assert plan_du_cours.transition_dite("مزيان، سالينا la secousse. دابا غادي نشوفو la fusion.")
    assert not plan_du_cours.transition_dite("شوف la figure، فيها le tracé. شنو كتلاحظ ؟")


# ── la figure promise sans balise vient de ce que dit le tuteur ──────────────────────────────────────────────────

def test_promesse_sans_balise_jamais_une_figure_d_un_autre_cours():
    h = SessionHandler.__new__(SessionHandler)
    h._items_de_la_banque = lambda: {
        "anim:maths/signe-g": {"_mots": {"signe", "exponentielle", "fonction"}},
        "scene:muscle/sommation-deux": {"_mots": {"muscle", "excitation", "fusion", "secousse"}},
    }
    reponse = "دابا، شوف هاد la scène ديال le cours، les cinq réponses ديال le muscle حسب l'intervalle."
    assert h._figure_la_plus_proche(["anim:maths/signe-g"], reponse, reponse=reponse) is None
    assert h._figure_la_plus_proche(["anim:maths/signe-g", "scene:muscle/sommation-deux"], reponse,
                                    reponse=reponse) == "scene:muscle/sommation-deux"


# ── la simulation montre le cas dit ──────────────────────────────────────────────────────────────────────────────

MANIFESTE = {"capabilities": {"config": {"command_schema": {"play_until": {
    "moment": "s2_apres_la_fin | s2_pendant_relachement | s2_pendant_contraction | s2_pendant_latence | stimulation_2 "
              "(rejoue et se fige)",
    "sens": {
        "s2_apres_la_fin": "S2 tombe après la fin de la 1re secousse : deux secousses isolées identiques",
        "s2_pendant_relachement": "S2 tombe pendant le relâchement : fusion incomplète, deux sommets, le second plus haut",
        "s2_pendant_contraction": "S2 tombe pendant la contraction : fusion complète, un seul sommet, plus haut",
        "s2_pendant_latence": "S2 tombe pendant la latence : une seule secousse, S2 sans effet visible",
    }}}}}}


def test_le_cas_dit_est_le_reglage_pose():
    r = ("شوف، la fusion complète هي ملي la deuxième excitation كتجي فوق la phase de contraction ديال la première. "
         "كاين sommet وحد، وكيكون أعلى بزاف")
    assert simulation_parole.moment_dit(r, MANIFESTE) == "s2_pendant_contraction"
    assert simulation_parole.moment_dit("la fusion incomplète : S2 pendant le relâchement", MANIFESTE) \
        == "s2_pendant_relachement"


def test_trois_cas_enumeres_ne_figent_rien():
    r = "عندك la fusion complète، la fusion incomplète و les secousses isolées."
    assert simulation_parole.moment_dit(r, MANIFESTE) is None
    assert simulation_parole.moment_dit("شوف", {}) is None


def test_bloc_des_reglages_standard():
    bloc = simulation_parole.bloc_prompt(MANIFESTE)
    assert "RÉGLAGES STANDARD" in bloc and "s2_pendant_contraction" in bloc


def test_alignement_envoie_play_until_en_mode_libre():
    class Libre(SessionHandler):
        session_mode = "libre"
    h = Libre.__new__(Libre)
    h.simulation_orchestration = {"muscle_sommation": {"manifest": MANIFESTE}}
    h.conversation_history = []
    h._extract_display_text = lambda t: t
    envoyes = []

    async def envoyer(sid, cmd, params=None, guidance=None):
        envoyes.append((sid, cmd, params))
    h._send_simulation_control = envoyer
    r = "la fusion complète : S2 tombe pendant la contraction, un seul sommet plus haut."
    assert asyncio.run(h._aligner_simulation_sur_la_parole("muscle_sommation", r))
    assert envoyes == [("muscle_sommation", "play_until", {"moment": "s2_pendant_contraction"})]
    pilotee = r + ' <ui>{"actions":[{"type":"simulation","action":"control","payload":{}}]}</ui>'
    envoyes.clear()
    assert not asyncio.run(h._aligner_simulation_sur_la_parole("muscle_sommation", pilotee))
