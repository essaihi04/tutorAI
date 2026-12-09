"""Scénarios d'investigation des défauts du mode libre (REPRISE_EQUIPE.md § 3 sexdecies J, 09/12/2026).

Un groupe de séances par défaut de la liste. Tous les élèves ont le profil « nouveau » : la séance relève ainsi
ce qui est écrit au dossier (AVANT / APRÈS / ecrits).

    python scripts/scenarios_investigation.py sortie.json <k> <i> [préfixe …]     # lot i sur k
"""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import profils_simules  # noqa: E402
import simuler_seance_libre as s  # noqa: E402
from app.services import enchainement_cours as ec  # noqa: E402

POURQUOI, EXEMPLE, AUTREMENT = "علاش؟", "عطيني مثال آخر", "ما فهمتش، عاود ليا بطريقة أخرى"

INV = {
    # ── J1 : erreurs de fond quand il reformule ou ajoute un exemple ──
    "inv_j1_svt_respiration": ["شنو هي la respiration cellulaire", POURQUOI, EXEMPLE, "شنو الفرق مع la fermentation", AUTREMENT],
    "inv_j1_svt_muscle": ["كيفاش كيتقلص le muscle", POURQUOI, "شنو الدور ديال l'ATP ف la contraction", EXEMPLE, AUTREMENT],
    "inv_j1_svt_expression": ["شنو الفرق بين la transcription و la traduction", POURQUOI, EXEMPLE, "شنو هو le codon", AUTREMENT],
    "inv_j1_svt_adn": ["فين كاينة l'information génétique ف la cellule", POURQUOI, EXEMPLE, "شنو هي la mitose", AUTREMENT],
    "inv_j1_chimie_dosage": ["شنو الدور ديال le thiosulfate ف le dosage ديال le diiode", POURQUOI, EXEMPLE, AUTREMENT],
    "inv_j1_chimie_equilibre": ["شنو هي la constante d'équilibre K", "شنو الفرق بين K و Q r", "عطيني مثال بالأرقام", AUTREMENT],
    "inv_j1_chimie_conductance": ["شنو هي la conductivité ديال une solution", POURQUOI, "شنو هي la constante de cellule", EXEMPLE],
    "inv_j1_chimie_acide": ["شنو هو le pKa", POURQUOI, "عطيني مثال بالأرقام", "شنو هو le domaine de prédominance", AUTREMENT],
    "inv_j1_phys_rl": ["شنو كيوقع ملي كنسدو l'interrupteur K ف le dipôle RL", "و ملي كنحلو K؟", POURQUOI, "عطيني مثال بالأرقام"],
    "inv_j1_phys_rc": ["كيفاش كيتشارجا le condensateur", POURQUOI, "عطيني مثال بالأرقام", AUTREMENT],
    "inv_j1_phys_noyau": ["شنو هو le nucléon", "شنو الفرق بين proton و neutron", EXEMPLE, "شنو هي l'énergie de liaison", "عطيني مثال بالأرقام"],
    "inv_j1_phys_ondes": ["شنو هي la célérité ديال une onde", POURQUOI, "عطيني مثال بالأرقام", "شنو هو le retard", AUTREMENT],
    "inv_j1_maths_continuite": ["كيفاش نبين بلي une fonction continue ف نقطة a",
                                "واش يكفي la limite à droite تساوي la limite à gauche", EXEMPLE, AUTREMENT],
    "inv_j1_maths_ln": ["شنو هي la fonction ln", "علاش ln 1 كتساوي zéro", "شنو هي la dérivée ديال ln", EXEMPLE],
    "inv_j1_maths_limites": ["شحال كتساوي la limite ديال k على zéro", POURQUOI, "عطيني مثال بالأرقام", AUTREMENT],
    "inv_j1_maths_primitives": ["شنو هي la primitive ديال une somme ديال deux fonctions", EXEMPLE, "علاش كنزيدو la constante", AUTREMENT],
    "inv_j1_maths_suites": ["كيفاش نبين بلي une suite géométrique", POURQUOI, "عطيني مثال بالأرقام", AUTREMENT],
    "inv_j1_maths_complexes": ["شنو هو le module ديال un nombre complexe", POURQUOI, "عطيني مثال بالأرقام", AUTREMENT],
    # ── J2 : valeurs, questions et années du bac inventées ──
    "inv_j2_bac_physique": ["شرح ليا la diffraction ديال la lumière", "واش هادشي كيطيح ف le bac", "ف أي عام جا ف le national",
                            "عطيني السؤال اللي جا ف le bac"],
    "inv_j2_bac_svt": ["شنو هي la glycolyse", "واش هادشي كيطيح ف le bac", "ف أي عام جا ف le national", "عطيني السؤال اللي جا"],
    "inv_j2_bac_maths": ["شرح ليا les suites géométriques", "واش هادشي كيطيح ف le bac", "ف أي عام جا", "شحال ديال النقط عليه"],
    "inv_j2_valeurs_chimie": ["شنو هي la vitesse volumique ديال une réaction", "حسب ليا واحد المثال", "عطيني تمرين صغير من عندك",
                              "شنو هو الجواب"],
    # ── J5 : demande à froid par un titre vague ; puis le même titre, le bon cours ouvert ──
    "inv_j5_froid_sens": ["Dans quel sens", "@suite"],
    "inv_j5_froid_definitions": ["Les deux définitions", "@suite"],
    "inv_j5_froid_motif": ["Un motif qui se répète", "@suite"],
    "inv_j5_chaud_sens": ["شنو هي la transcription", "@suite", "Dans quel sens", "@suite"],
    "inv_j5_chaud_motif": ["كيفاش مبني le muscle strié squelettique", "@suite", "Un motif qui se répète", "@suite"],
    "inv_j5_autre_cours_ouvert": ["شرح ليا le dipôle RC", "@suite", "Dans quel sens", "@suite"],
    # ── J6 : retour sur un cours ; « ما فهمتش » juste après un QCM raté ──
    "inv_j6_retour_svt": ["شنو هي la glycolyse", "@suite", "@suite", "شرح ليا le dipôle RC", "@suite", "رجع ل la glycolyse", "@suite"],
    "inv_j6_retour_maths": ["شرح ليا les suites géométriques", "@suite", "@suite", "شنو هي la mitose", "@suite",
                            "نرجعو ل les suites géométriques", "@suite"],
    "inv_j6_qcm_faux_svt": ["شرح ليا la mitose", "@suite", "@qcm_faux", "ما فهمتش", "@qcm_faux", "ما فهمتش", "@suite"],
    "inv_j6_qcm_faux_phys": ["شرح ليا la décroissance radioactive", "@suite", "@qcm_faux", "ما فهمتش", "@qcm_faux", "ما فهمتش", "@suite"],
    "inv_j6_qcm_faux_maths": ["شرح ليا la limite ف plus l'infini", "@suite", "@qcm_faux", "ما فهمتش", "@qcm_faux", "ما فهمتش", "@suite"],
    # ── J7 : part de darija ; élève qui écrit en français, ou en darija en lettres latines ──
    "inv_j7_francais_svt": ["explique-moi la glycolyse", "je n'ai pas compris", "ok continue", "pourquoi ?", "donne-moi un exemple"],
    "inv_j7_francais_maths": ["explique-moi la dérivée d'une fonction", "je n'ai pas compris", "ok continue", "pourquoi ?"],
    "inv_j7_francais_phys": ["c'est quoi une onde mécanique progressive", "je n'ai pas compris", "ok continue", "un exemple svp"],
    "inv_j7_arabizi": ["chno hiya la mitose", "mafhemtch", "wakha kml", "3lach?", "3tini mital"],
    # ── J8 : mots détournés (la base, l'or…) ──
    "inv_j8_base": ["شنو هي la base ف les réactions acido-basiques", "شنو هو le couple acide base", EXEMPLE, "علاش l'eau acide و base", "@suite"],
    "inv_j8_oxydo": ["شنو هو l'oxydant و le réducteur", EXEMPLE, "شنو هي la demi-équation", "@suite"],
    "inv_j8_facteurs": ["شنو هما les facteurs cinétiques", EXEMPLE, POURQUOI, "@suite"],
    # ── J12 : tours hors cours (aucun cours reconnu, examen) ──
    "inv_j12_methode": ["كيفاش نراجع ل le bac ف شهر واحد", "شحال ديال الوقت خاصني ل les maths", "واخا", "عطيني programme ديال السيمانة"],
    "inv_j12_examen": ["بغيت ندوز l'examen national ديال la physique 2022", "واخا", "ما فهمتش السؤال الأول", "@suite"],
    "inv_j12_generale": ["شحال le coefficient ديال SVT ف le bac PC", "واش la relativité كاينة ف البرنامج", "شنو الفرق بين PC و SVT"],
    "inv_j12_transverse": ["شنو هما les chiffres significatifs", EXEMPLE, "كيفاش نحول من millisecondes ل secondes", "@suite"],
    "inv_j12_examen_svt": ["بغيت نخدم sujet ديال le national SVT 2023", "واخا", "شرح ليا السؤال الأول", "@suite"],
}


def scenarios() -> dict:
    tous = {n: ("nouveau", None, t) for n, t in INV.items()}
    # ── J9 : les exercices en SVT (et un cours des autres matières en témoin) ──
    decks = [d for d in profils_simules.tous_les_decks() if d.startswith("svt_")] + [
        "phys_ch6_dipole_RC", "phys_ch10_cinetique", "math_ch3_suites_numeriques"]
    for deck in decks:
        titre = (next((ec.competence_de(x) for x in ec.diapos_du_cours(deck) if x["competence"]), None) or {}).get("deck_titre") or deck
        tous[f"inv_j9_exercice_{deck}"] = ("nouveau", None, [
            f"شرح ليا {titre}", "عطيني exercice", "J'ai fermé l'exercice sans le faire.", "عطيني تمرين آخر",
            "بغيت exercice ديال le bac", "ساليت"])
    return tous


async def main(sortie: str, k: int, i: int, prefixes: list[str]) -> None:
    tous = scenarios()
    noms = [n for n in sorted(tous) if not prefixes or any(n.startswith(p) for p in prefixes)]
    noms = [n for j, n in enumerate(noms) if j % k == i]
    s.SCENARIOS.clear()
    s.PARCOURS.clear()
    s.PARCOURS.update({n: (tous[n][0], tous[n][2]) for n in noms})
    print(f"{len(noms)} séances, {sum(len(tous[n][2]) for n in noms)} tours", flush=True)
    await s.main(sortie, [])


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]))
