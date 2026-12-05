"""La craie du mode libre ne porte que des mots-clés (05/12/2026, retour du prof sur « Respiration cellulaire »)."""
import asyncio

from app.services import banque
from app.services.craie_courte import (
    CONSIGNE_CRAIE, MAX_LIGNES, MAX_MOTS, compter_mots, raccourcir_contenu, raccourcir_lignes,
)
from app.services.llm_service import LIBRE_MODE_PROMPT

PARAGRAPHE = ("Glycolyse : Dans le cytoplasme, le glucose (C6) est coupé en 2 acides pyruviques (C3). "
              "Bilan : 2 ATP et 2 NADH,H+.")


def test_compter_mots_ignore_fleches_et_compte_une_formule_pour_un():
    assert compter_mots("Glycolyse → cytoplasme : glucose → 2 pyruvates, 2 ATP") == 7
    assert compter_mots("Bilan : $C_6H_{12}O_6 + 6 O_2 \\to 6 CO_2$") == 2


def test_une_ligne_courte_passe_telle_quelle():
    assert raccourcir_contenu("Glycolyse → cytoplasme : glucose → 2 pyruvates, 2 ATP") == [
        "Glycolyse → cytoplasme : glucose → 2 pyruvates, 2 ATP"]


def test_le_paragraphe_vu_par_le_prof_devient_des_mots_cles():
    morceaux = raccourcir_contenu(PARAGRAPHE)
    assert morceaux == ["Glycolyse : Dans le cytoplasme", "Bilan : 2 ATP et 2 NADH,H+"]
    assert all(compter_mots(m) <= MAX_MOTS for m in morceaux)


def test_phrase_longue_sans_intitule_garde_sa_premiere_proposition_ou_est_coupee():
    assert raccourcir_contenu("Le pyruvate entre dans la matrice, puis il est oxydé complètement en CO2 "
                              "par une série de réactions") == ["Le pyruvate entre dans la matrice"]
    coupe = raccourcir_contenu("un deux trois quatre cinq six sept huit neuf dix onze douze treize")
    assert coupe == ["un deux trois quatre cinq six sept huit neuf dix …"]


def test_le_tableau_est_borne_en_lignes_et_en_mots_sans_toucher_formules_ni_figures():
    lignes = [
        {"type": "title", "content": "Respiration cellulaire"},
        {"type": "text", "content": PARAGRAPHE},
        {"type": "math", "content": "C_6H_{12}O_6 + 6O_2 \\to 6CO_2 + 6H_2O"},
        {"type": "scientific", "content": "", "scientific": {"engine": "preset"}},
        {"type": "text", "content": "Krebs → matrice : CO2, NADH"},
        {"type": "text", "content": "Chaîne → membrane interne : O2 → H2O, 32 ATP"},
        {"type": "box", "content": "À retenir : 36 à 38 ATP par glucose"},
        {"type": "text", "content": "Ligne de trop"},
    ]
    sortie, retouches = raccourcir_lignes(lignes)
    ecrites = [l for l in sortie if l["type"] not in ("scientific",)]
    assert len(ecrites) == MAX_LIGNES
    assert all(compter_mots(l["content"]) <= MAX_MOTS for l in sortie if l["type"] != "math")
    assert any(l["type"] == "scientific" for l in sortie), "la figure n'est jamais écartée"
    assert sortie[2] == {"type": "text", "content": "Bilan : 2 ATP et 2 NADH,H+"}
    assert retouches >= 2
    assert all(l["content"] != "Ligne de trop" for l in sortie)


def test_les_consignes_du_mode_libre_donnent_les_memes_bornes():
    assert f"au plus {MAX_LIGNES} lignes" in CONSIGNE_CRAIE and f"au plus {MAX_MOTS} mots" in CONSIGNE_CRAIE
    assert "au plus 6 lignes écrites" in LIBRE_MODE_PROMPT and "au plus 10 mots par ligne" in LIBRE_MODE_PROMPT
    assert CONSIGNE_CRAIE in banque.bloc_prompt([])


def test_le_garde_fou_s_applique_au_tableau_envoye_en_mode_libre():
    from app.websockets.session_handler import SessionHandler

    envoyes = []

    class WS:
        async def send_json(self, message):
            envoyes.append(message)

    EnLibre = type("EnLibre", (SessionHandler,), {"session_mode": "libre"})
    handler = EnLibre.__new__(EnLibre)
    handler.websocket = WS()
    handler._remember_mode = lambda *_: None
    asyncio.run(handler._send_board_or_live("Respiration", [
        {"type": "title", "content": "Respiration cellulaire"},
        {"type": "text", "content": PARAGRAPHE},
    ]))
    ecrit = [s["line"]["content"] for s in envoyes[0]["steps"] if s.get("action") == "write"]
    assert ecrit == ["Respiration cellulaire", "Glycolyse : Dans le cytoplasme", "Bilan : 2 ATP et 2 NADH,H+"]
