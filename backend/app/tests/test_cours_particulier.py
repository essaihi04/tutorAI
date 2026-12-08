"""Le cours particulier du mode libre, de bout en bout (08/12/2026, l'utilisateur) : une diapositive selon la question,
une seule figure par tour, pas de question orale, le QCM de la diapositive seulement."""
from app.services import enchainement_cours as ec
from app.tests.test_parcours_mode_libre import _envoyer, _run, _seance, banc  # noqa: F401  (fixture)


def _figures(h):
    return [m for m in h.websocket.out if m.get("type") in ("show_media", "whiteboard_schema", "open_simulation",
                                                           "simulation", "show_simulation")
            or (m.get("type") == "ui" and "show_media" in str(m))]


def test_une_question_une_diapositive_une_figure(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        h.websocket.out.clear()
        # le tuteur écrit en plus une autre figure et une question : la séance n'ouvre pas la deuxième figure
        ia.reponses = ["هادي فـ la SVT. شوف la scène: la cellule كتقسم ل deux cellules. <montrer>schema:svt_mitose</montrer> "
                       "نكملو؟ <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="شرح ليا la mitose")
        d = h._diapo
        ouvertes = [m for m in h.websocket.out if "scene:" in str(m) or "schema:" in str(m)]
        cartes1 = [m for m in h.websocket.out if m.get("type") == "reponse_tableau"]
        prompt = ia.prompts[-1] if getattr(ia, "prompts", None) else ""
        h.websocket.out.clear()
        ia.reponses = ["دابا la suite. <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="واخا")
        return d, h._diapo, ouvertes, cartes1, prompt, h._tour_etape
    d, d2, ouvertes, cartes1, prompt, tour = _run(parcours())
    assert d and "mitose" in d["titre"].lower()
    assert not any("schema:svt_mitose" in str(m) for m in ouvertes)          # pas de deuxième figure
    assert bool(cartes1) == bool(d["qcm"])                                     # une carte seulement s'il y a un QCM
    assert d2 and d2["rang"] > d["rang"] and tour in ("explique", "propose_exercice")
    assert "ÉTAPE DU COURS" in prompt and "AUCUNE question" in prompt
    # prod, 08/12 : le dernier bloc de la consigne disait encore « termine toujours par cette question »
    assert "Termine toujours par cette question" not in prompt and "question d'accroche" not in prompt
    # la consigne est courte (plus de protocole du tableau ni de liste de schémas) et finit par le bloc du tour
    consigne = prompt.split("[MESSAGE]")[0].rstrip()
    assert len(consigne) < 30000 and "PROTOCOLE_UI" not in consigne and "══ CE TOUR ══" in consigne
    assert consigne.endswith("rien après elle.") or "FIN DU TOUR" in consigne[-900:]


def test_apres_une_coupure_le_cours_en_cours_est_repris(banc):
    """09/12/2026 (prod) : la connexion rétablie, « ✅ J'ai compris » rouvrait les limites (le mot « compris »)."""
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = ["هادي هي la mitose. <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="شرح ليا la mitose")
        avant = h._competence_du_tour["deck_id"]
        # la connexion tombe : une nouvelle séance reprend la conversation
        h2 = await _seance(subject="Mes matières", reprise=True,
                           historique=[{"role": "user", "content": "شرح ليا la mitose"},
                                       {"role": "assistant", "content": "هادي هي la mitose."}])
        ia.reponses = ["مزيان. <eval>aucune</eval>"]
        await _envoyer(h2, type="text_input", text="✅ J'ai compris")
        return avant, h2._competence_du_tour
    avant, apres = _run(parcours())
    assert avant == "svt_ch3_notion_information_genetique"
    assert apres and apres["deck_id"] == avant, apres and apres["deck_id"]
