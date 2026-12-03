"""La voix lancée pendant que le LLM écrit : mêmes morceaux que le navigateur, jamais un morceau qui changera."""
import asyncio
import json

from app.services import voix_d_avance as V

PAROLE = ("مزيان، هادشي سؤال زوين. شوف la période T هي المدة اللي كتعاود فيها الحركة راسها. "
          "إذن ila kbrat la longueur L، la période كتكبر حتى هي! حيت T égale deux pi racine de L sur g. "
          "دابا جرب نتا: شنو غادي يوقع؟ خود وقتك... ومن بعد نصححو.")


def test_decouper_comme_le_navigateur():
    # sortie de decouperParole (CourseFocusStage.tsx) exécutée dans Node le 03/12/2026 sur ce texte : à garder égale
    m = V.decouper_parole(PAROLE)
    assert len(m) >= 3
    assert m[0] == "مزيان، هادشي سؤال زوين. شوف la période T هي المدة اللي كتعاود فيها الحركة راسها."
    assert " ".join(m) == " ".join(p.strip() for p in V._PHRASE.findall(PAROLE))
    assert V.decouper_parole("court.") == ["court."]


def test_champ_partiel():
    brut = '{"categorie": "diapo", "parole": "a\\"b\\u00e9 c'
    assert V.champ_partiel(brut, "categorie") == ("diapo", True)
    assert V.champ_partiel(brut, "parole") == ('a"bé c', False)
    assert V.champ_partiel('{"parole": "x\\u00', "parole") == ("x", False)
    assert V.champ_partiel('{"notion": "', "parole") is None


def test_morceaux_definitifs_ne_changent_jamais():
    final = V.decouper_parole(V.parole_propre(PAROLE))
    for n in range(1, len(PAROLE) + 1):
        d = V.morceaux_definitifs(PAROLE[:n], False)
        assert d == final[:len(d)], n
    assert V.morceaux_definitifs(PAROLE, True) == final


def test_voix_lancee_pendant_le_flux(monkeypatch):
    lances = []

    async def synth(texte, langue):
        lances.append(texte)

    import app.services.tts_service as T
    monkeypatch.setattr(T, "synthesize", synth)
    v = V.VoixDAvance("mixed", ("diapo",))
    monkeypatch.setattr(v, "_voix_prete", lambda: True)
    brut = json.dumps({"categorie": "diapo", "notion": "période", "parole": PAROLE, "tableau": []}, ensure_ascii=False)

    async def flux():
        for n in range(1, len(brut) + 1, 7):
            v.nourrir(brut[:n])
        v.nourrir(brut)
        await asyncio.sleep(0)
    asyncio.run(flux())
    assert lances == V.decouper_parole(V.parole_propre(PAROLE))


def test_rien_hors_diapo_ni_voix_endormie(monkeypatch):
    v = V.VoixDAvance("mixed", ("diapo",))
    v.nourrir(json.dumps({"categorie": "prerequis", "parole": PAROLE}, ensure_ascii=False))
    assert v.coupe and v.lances == []
    v = V.VoixDAvance("mixed", ("diapo",))
    monkeypatch.setattr(v, "_voix_prete", lambda: False)
    v.nourrir(json.dumps({"categorie": "diapo", "parole": PAROLE}, ensure_ascii=False))
    assert v.coupe and v.lances == []


def test_synthese_jamais_faite_deux_fois(monkeypatch):
    import app.services.tts_service as T
    appels = []

    async def lent(texte, langue):
        appels.append(texte)
        await asyncio.sleep(0.05)
        return texte

    monkeypatch.setattr(T, "_synthesize", lent)

    async def deux():
        return await asyncio.gather(T.synthesize("x", "mixed"), T.synthesize("x", "mixed"))
    assert asyncio.run(deux()) == ["x", "x"] and appels == ["x"]
    assert T._EN_COURS == {}
