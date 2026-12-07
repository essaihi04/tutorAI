"""Découpe de l'ouverture prononcée pendant que le LLM écrit encore.

Se tromper ici s'entend immédiatement : une coupe trop tôt fait dire au prof
une phrase tronquée, une coupe trop tard lui fait avaler tout le paragraphe et
supprime le gain de latence qu'on cherchait.
"""
from app.websockets.session_handler import SessionHandler as S


coupe = S._fin_de_premiere_phrase


def test_trop_court_on_attend_la_suite():
    """Sous 30 caractères, la phrase ne porte rien : on laisse le LLM écrire."""
    assert coupe("Salam Zouhair !") == 0


def test_premiere_phrase_seulement():
    """Deux phrases écrites : seule la première part en synthèse."""
    texte = ("Salam Zouhair, on commence par la genetique. "
             "Ensuite on verra les croisements.")
    assert texte[:coupe(texte)] == "Salam Zouhair, on commence par la genetique."


def test_pas_de_coupe_au_milieu_d_un_nombre():
    """« 12.5 » n'est pas une fin de phrase : il faut un blanc derrière."""
    texte = "On calcule la moyenne des notes obtenues : 12.5 puis 14.5 au total."
    assert texte[:coupe(texte)] == "On calcule la moyenne des notes obtenues :"


def test_deux_points_comptent_comme_une_frontiere():
    """Le prof annonce souvent par « … voici : » — l'intonation s'y prête."""
    texte = "La genetique au 2BAC PC, c'est deux grandes parties : la classique et la moleculaire."
    assert texte[:coupe(texte)] == "La genetique au 2BAC PC, c'est deux grandes parties :"


def test_phrase_sans_ponctuation_n_est_pas_coupee():
    """Plutôt aucune ouverture qu'une ouverture coupée en plein milieu."""
    assert coupe("a" * 400) == 0


def test_ouverture_bornee():
    """Au-delà de la fenêtre, on renonce plutôt que de tout prononcer."""
    texte = "mot " * 100 + "fin."
    assert coupe(texte) == 0


def test_darija_en_caracteres_arabes():
    """La langue d'enseignement doit se découper comme le français."""
    texte = "واخا Zouhair, hadchi mouhim bezzaf f BAC. Nbdaw daba b chi mital."
    assert texte[:coupe(texte)] == "واخا Zouhair, hadchi mouhim bezzaf f BAC."


# ── 07/12/2026 : la voix anticipée ne doit pas attendre la fin de la ligne du chat ──

def test_point_d_interrogation_arabe_est_une_frontiere():
    texte = "واش فهمتي شنو هي الدالة الأسية فهاد الدرس؟ دابا نشوفو مثال."
    assert texte[:coupe(texte)] == "واش فهمتي شنو هي الدالة الأسية فهاد الدرس؟"


def test_le_texte_brut_arrive_avant_la_fin_de_ligne():
    """Une réplique du mode libre = un paragraphe sans retour à la ligne, puis le tableau. Le chat attend la fin
    de la ligne ; la voix, elle, doit voir la première phrase dès qu'elle est écrite."""
    from app.websockets.session_handler import _StreamTagFilter
    f = _StreamTagFilter()
    reponse = ("مزيان، الدالة الأسية هي exp(x)، المشتقة ديالها هي راسها. شوف الكورب ديالها "
               '<ui>{"board":{"lines":["exp\' = exp"]}}</ui>')
    acc, coupe_vue = "", 0
    for i in range(0, len(reponse), 3):
        acc = reponse[: i + 3]
        f.feed(acc)
        if not coupe_vue and coupe(f.brut):
            coupe_vue = len(acc)
    assert coupe_vue and coupe_vue < reponse.index("<ui>")       # avant le tableau, donc avant la fin
    f.flush(reponse)
    assert "<ui>" not in f.brut and "board" not in f.brut       # les blocs d'affichage ne sont jamais dits


def test_voix_modal_en_reveil_autorise_la_voix_anticipee(monkeypatch):
    """La voix Modal se réveille : la première phrase lui est confiée tout de suite (elle attend le réveil),
    au lieu d'attendre le dernier jeton du LLM."""
    import app.services.tts_service as voix
    from app.services.kaggle_tts import pilote
    monkeypatch.setattr(voix.settings, "academy_tts_stream", 1)
    monkeypatch.setattr(voix, "_academy_is_available", lambda: False)
    monkeypatch.setattr(type(pilote), "voix_modal_en_reveil", lambda self: True)
    assert voix.tts_service.academy_stream_ready() is True
    monkeypatch.setattr(type(pilote), "voix_modal_en_reveil", lambda self: False)
    assert voix.tts_service.academy_stream_ready() is False
