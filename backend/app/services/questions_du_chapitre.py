"""Les questions d'un exercice du national qui portent sur un chapitre (06/12/2026).

Demande de l'utilisateur, après deux essais en mode libre : « exercice de type bac de limites » ouvrait une partie
de problème dont la première question est une récurrence sur une suite (seule la dernière cherche une limite), et
« acide-base » ouvrait un exercice qui commence par une pile. Le câblage relie chaque exercice (ou partie) à
plusieurs chapitres, sans dire quelle question relève de quel chapitre. Ce module le retrouve par le texte de la
question : des mots-marqueurs CHOISIS par chapitre (les titres des chapitres ne suffisent pas : une question
d'acide-base dit « pH », « équivalence », jamais « acido-basique »).

Sert à deux choses : préférer l'exercice qui a le plus de questions du chapitre, et l'ouvrir sur la première.
"""
from __future__ import annotations

from functools import lru_cache
from typing import Iterable, Optional

from app.services.examens_cablage import mots

# Écritures LaTeX des énoncés : « \lim », « \ln », « e^{x} »… deviennent le mot du chapitre.
_ALIAS = {"lim": "limite", "ln": "logarithme", "log": "logarithme", "exp": "exponentielle", "pka": "ka"}

# Chapitres du 1er semestre (cours écrits). Mots seuls, au singulier, sans accents (comme examens_cablage.mots).
_MARQUEURS: dict[str, str] = {
    "math_ch1_limites_continuite": "limite continue continuite asymptote indeterminee prolongement prolongeable "
                                   "intermediaire",
    "math_ch2_derivation_etude_fonctions": "derivee derivable derivabilite variation tangente extremum concavite "
                                           "inflexion convexe concave branche parabolique reciproque",
    "math_ch3_suites_numeriques": "suite recurrence arithmetique geometrique convergente divergente croissante "
                                  "decroissante majoree minoree raison",
    "math_ch4_primitives": "primitive",
    "math_ch5_fonctions_ln": "logarithme logarithmique",
    "math_ch6_nombres_complexes": "complexe affixe module argument conjugue imaginaire trigonometrique",
    "phys_ch1_waves_exemple": "onde celerite retard perturbation propagation corde",
    "phys_ch2_ondes_periodiques": "onde periodique longueur celerite frequence diffraction dispersif dispersion "
                                  "ultrason stroboscope",
    "phys_ch3_ondes_lumineuses": "lumiere lumineuse laser diffraction monochromatique prisme refraction dispersion "
                                 "fente",
    "phys_ch4_radioactivite": "radioactif radioactivite desintegration activite becquerel datation alpha beta "
                              "gamma radioactive",
    "phys_ch5_energie_nucleaire": "liaison nucleon fission fusion mev defaut nucleaire",
    "phys_ch6_dipole_RC": "condensateur capacite rc",
    "phys_ch7_dipole_RL": "bobine inductance rl",
    "phys_ch8_circuit_RLC": "rlc oscillation amortissement pseudo entretien lc",
    "phys_ch9_transformations_lentes_rapides": "lente rapide oxydant reducteur oxydoreduction",
    "phys_ch10_cinetique": "vitesse volumique cinetique suivi demi catalyseur",
    "phys_ch11_transformations_deux_sens": "taux conductivite conductimetrie",
    "phys_ch12_etat_equilibre": "quotient constante equilibre",
    "phys_ch13_acides_bases": "acide base ph ka dosage titrage equivalence indicateur basique acido ammoniac "
                              "hydroxyde oxonium",
    "svt_ch1_reactions_responsables_liberation_energie": "atp glycolyse respiration fermentation mitochondrie "
                                                         "krebs pyruvate pyruvique oxydation phosphorylation",
    "svt_ch2_role_muscle_strie_squelettique": "muscle musculaire myogramme contraction sarcomere myofibrille "
                                              "actine myosine tetanos secousse",
    "svt_ch3_notion_information_genetique": "adn chromosome mitose replication nucleotide chromatide interphase "
                                            "cycle",
    "svt_ch4_relation_gene_proteine": "arn proteine traduction transcription codon ribosome mutation amine",
}


@lru_cache(maxsize=None)
def _regle(chapitre: Optional[str]) -> tuple[frozenset, tuple]:
    """(mots seuls, expressions) qui désignent le chapitre ; une expression compte si tous ses mots sont dits
    (« équation » seul est partout ; « équation différentielle » désigne le chapitre)."""
    deck = (chapitre or "").split("/")[0]
    if deck in _MARQUEURS:
        return frozenset(mots(_MARQUEURS[deck])), ()
    from app.services import chapitres_s2
    for ch in chapitres_s2.chapitres():
        if ch["id"] == deck:
            return ch["seuls"], ch["expr"]
    return frozenset(), ()


def marqueurs(chapitre: Optional[str]) -> frozenset:
    """Tous les mots qui servent à désigner le chapitre (vide : chapitre inconnu)."""
    seuls, expr = _regle(chapitre)
    return seuls | frozenset(w for e in expr for w in e)


def _mots_de(texte: Optional[str]) -> set:
    ms = set(mots(texte))
    return ms | {_ALIAS[x] for x in ms if x in _ALIAS}


def _note(ms: set, chapitre: Optional[str]) -> int:
    seuls, expr = _regle(chapitre)
    return len(ms & seuls) + sum(len(e) for e in expr if e <= ms)


def touche(texte: Optional[str], chapitre: Optional[str]) -> bool:
    """La question (son texte) relève du chapitre."""
    return bool(texte) and _note(_mots_de(texte), chapitre) > 0


def indices(questions: Iterable[dict], chapitre: Optional[str]) -> list[int]:
    """Les rangs (dans l'ordre donné) des questions qui relèvent du chapitre."""
    return [i for i, q in enumerate(questions) if touche(q.get("content"), chapitre)]


def chapitre_nomme(demande: Optional[str]) -> Optional[str]:
    """Le chapitre que les mots de la demande désignent le plus (« exercice de limites » → limites et continuité),
    quand le tuteur n'a pas écrit l'identifiant du chapitre dans sa balise. None : aucun mot-marqueur."""
    ms = _mots_de(demande)
    if not ms:
        return None
    from app.services import chapitres_s2
    decks = list(_MARQUEURS) + [ch["id"] for ch in chapitres_s2.chapitres()]
    meilleur, n_max = None, 0
    for d in decks:
        n = _note(ms, d)
        if n > n_max:
            meilleur, n_max = d, n
    return meilleur


# Mots d'une demande d'exercice qui ne disent rien de la notion.
_DEMANDE = frozenset(mots("exercice exercices type bac examen national sujet question donne donner veux voudrais "
                          "bghit biti 3la ala sur propose moi un une de des du la le les en"))


# Noms courts d'un chapitre, en plus des mots de son titre (« pH » pour les acides-bases).
_NOMS = {
    "math_ch1_limites_continuite": "limite continuite lim",
    "math_ch2_derivation_etude_fonctions": "derivation derivee fonction etude",
    "math_ch3_suites_numeriques": "suite",
    "math_ch5_fonctions_ln": "logarithme ln",
    "math_ch6_nombres_complexes": "complexe",
    "phys_ch13_acides_bases": "acide base ph",
    "phys_ch4_radioactivite": "radioactif radioactivite",
    "phys_ch5_energie_nucleaire": "nucleaire",
    "phys_ch10_cinetique": "cinetique",
}


@lru_cache(maxsize=None)
def noms(chapitre: Optional[str]) -> frozenset:
    """Les mots qui NOMMENT le chapitre (son titre, ses noms courts) — pas ses notions."""
    deck = (chapitre or "").split("/")[0]
    from app.services import examens_cablage
    cab = examens_cablage.cablage()
    titre = ((cab.chapitres if cab else {}).get(deck) or {}).get("titre") or ""
    return frozenset(mots(titre)) | frozenset(mots(_NOMS.get(deck, "")))


def seulement_le_chapitre(demande: Optional[str], chapitre: Optional[str]) -> bool:
    """La demande ne fait que nommer le chapitre (« exercice de type bac de limites »), sans notion précise
    (« déchets incinération lixiviat », « myogramme secousse sommation » : le câblage suit ces notions)."""
    ms = set(mots(demande)) - _DEMANDE
    return ms <= noms(chapitre)
