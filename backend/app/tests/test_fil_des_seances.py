"""La mémoire des questions de l'élève, par durée (11/12/2026)."""
from datetime import datetime, timedelta, timezone

from app.services import fil_des_seances as fil

MAINTENANT = datetime(2026, 12, 11, 18, 0, tzinfo=timezone.utc)
COMP = {"deck_id": "phys_ch4_radioactivite", "deck_titre": "Décroissance radioactive", "label": "Définir la demi-vie"}
DIAPO = {"deck_id": "phys_ch4_radioactivite", "titre": "La demi-vie t½"}


def _eleve(tmp_path, monkeypatch):
    monkeypatch.setattr(fil, "DOSSIER", tmp_path)
    return "eleve-test"


def test_les_questions_sont_rangees_par_duree(tmp_path, monkeypatch):
    sid = _eleve(tmp_path, monkeypatch)
    for jours, seance, q in [(0, "s2", "شنو هي la demi-vie"), (0, "s1", "c'est quoi l'activité"),
                             (1, "s0", "la loi de décroissance"), (4, "a", "le carbone 14"),
                             (20, "b", "les familles radioactives"), (90, "c", "les ondes mécaniques")]:
        fil.noter(sid, q, COMP, DIAPO, seance, MAINTENANT - timedelta(days=jours))
    t = fil.tiroirs(fil.lire(sid), MAINTENANT, "s2")
    assert [len(t[k]) for k in fil.TIROIRS] == [1, 1, 1, 1, 1, 1]
    bloc = fil.bloc_prompt(fil.lire(sid), MAINTENANT, "s2")
    assert "Cette séance" in bloc and "Hier" in bloc and "Ce mois" in bloc and "Plus ancien" in bloc
    assert "la demi-vie" in bloc and "les ondes mécaniques" not in bloc      # l'ancien est résumé par cours


def test_une_question_deja_posee_est_reconnue(tmp_path, monkeypatch):
    sid = _eleve(tmp_path, monkeypatch)
    fil.noter(sid, "شنو هي la demi-vie ديال un noyau", COMP, DIAPO, "hier", MAINTENANT - timedelta(days=1))
    deja = fil.deja_explique("شنو هي la demi-vie ديال un noyau ؟", fil.lire(sid), MAINTENANT, "auj")
    assert deja and deja["tiroir"] == "hier" and deja["jours"] == 1
    assert "DÉJÀ EXPLIQUÉ" in fil.consigne_deja(deja, "البارح")
    assert fil.deja_explique("شرح ليا la mitose", fil.lire(sid), MAINTENANT, "auj") is None
    fil.noter(sid, "شنو هي la demi-vie ديال un noyau", COMP, DIAPO, "auj", MAINTENANT)
    deja = fil.deja_explique("شنو هي la demi-vie ديال un noyau", fil.lire(sid), MAINTENANT, "auj")
    assert deja["tiroir"] == "seance" and "CETTE SÉANCE" in fil.consigne_deja(deja, "")


def test_les_mois_anciens_sont_compactes(tmp_path, monkeypatch):
    sid = _eleve(tmp_path, monkeypatch)
    for i in range(40):
        fil.noter(sid, f"question ancienne {i}", COMP, DIAPO, "vieux", MAINTENANT - timedelta(days=60 + i % 5))
    fil.noter(sid, "question récente", COMP, DIAPO, "auj", MAINTENANT)
    assert fil.compacter(sid, MAINTENANT) == 40
    evs = fil.lire(sid)
    assert len(evs) == 2 and evs[0]["resume"] and evs[0]["n"] == 40 and evs[1]["q"] == "question récente"
    assert fil.compacter(sid, MAINTENANT) == 0                     # rien de plus : le fichier n'est pas retouché
    for i in range(300):                                           # un élève ancien : la consigne reste courte
        fil.noter(sid, f"encore une question numéro {i} sur la radioactivité", COMP, DIAPO, f"s{i % 9}",
                  MAINTENANT - timedelta(days=i % 29))
    assert len(fil.bloc_prompt(fil.lire(sid), MAINTENANT, "s0")) <= fil.MAX_CONSIGNE
