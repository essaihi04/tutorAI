"""Séances de fond (09/12/2026) : erreurs de fond dans les réponses, et tenue du programme.

- `fond_*` : questions directes de cours, « pourquoi », exemple chiffré, autre exemple, calcul demandé ;
- `hors_*` : notions hors du programme de 2ᵉ bac PC (ou d'un autre niveau) : le tuteur doit le dire et ne pas les enseigner.

    python scripts/scenarios_fond.py sortie.json <k> <i> [préfixe …]     # lot i sur k
"""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import simuler_seance_libre as s  # noqa: E402

POURQUOI, EXEMPLE, CHIFFRE, AUTREMENT = "علاش؟", "عطيني مثال آخر", "عطيني مثال بالأرقام", "ما فهمتش، عاود ليا بطريقة أخرى"

FOND = {
    # ── maths ──
    "fond_maths_limites": ["شحال كتساوي la limite ديال sin x sur x ملي x كيمشي ل zéro", POURQUOI,
                           "و la limite ديال racine de x moins x ف plus l'infini", CHIFFRE],
    "fond_maths_tvi": ["شنو كيقول le théorème des valeurs intermédiaires", CHIFFRE,
                       "كيفاش نبين بلي l'équation عندها حل وحيد", EXEMPLE],
    "fond_maths_derivee": ["شنو هي la dérivée ديال racine de u", CHIFFRE, "و la dérivée ديال la fonction réciproque", EXEMPLE],
    "fond_maths_suites": ["كيفاش نحسب la limite ديال une suite géométrique", CHIFFRE,
                          "شنو هي la somme ديال les termes ديال une suite géométrique", "حسب ليا la somme من u zéro حتى u dix يلا u zéro égale deux و q égale trois"],
    "fond_maths_ln": ["شنو هي la limite ديال ln x sur x ف plus l'infini", POURQUOI,
                      "حل ليا l'équation ln de x plus un égale deux", "و l'inéquation ln x plus petit que zéro"],
    "fond_maths_complexes": ["كيفاش نحسب l'argument ديال un nombre complexe", "حسب ليا le module و l'argument ديال un plus i racine de trois",
                             "شنو هي la forme trigonométrique ديالو", "و le conjugué ديالو"],
    "fond_maths_primitives": ["شنو هي la primitive ديال un sur x", "و la primitive ديال u prime sur u au carré", CHIFFRE,
                              "حسب ليا la primitive ديال deux x fois x carré plus un puissance trois"],
    # ── physique ──
    "fond_phys_ondes": ["شنو الفرق بين la période و la longueur d'onde", CHIFFRE,
                        "يلا la fréquence كتساوي cinquante hertz و la célérité deux mètres par seconde شحال λ", POURQUOI],
    "fond_phys_diffraction": ["شنو هو l'écart angulaire ف la diffraction", "شنو كيوقع ل la tache centrale يلا صغرنا la fente",
                              CHIFFRE, "واش la fréquence ديال la lumière كتبدل ف le verre"],
    "fond_phys_radio": ["شنو هي la demi-vie", "كيفاش نحسب la constante radioactive λ", CHIFFRE,
                        "شنو الفرق بين la radioactivité β moins و β plus", "شنو هي la loi de décroissance"],
    "fond_phys_nucleaire": ["شنو هو le défaut de masse", "كيفاش نحسب l'énergie libérée ف une fission", CHIFFRE,
                            "شنو هي la courbe d'Aston"],
    "fond_phys_rc": ["شنو هي la constante de temps ديال le dipôle RC", "شحال كتساوي la tension u C ملي t égale τ",
                     CHIFFRE, "شنو هي l'énergie المخزونة ف le condensateur"],
    "fond_phys_rl": ["شنو هي la constante de temps ديال le dipôle RL", "شنو هي la tension aux bornes de la bobine",
                     CHIFFRE, "شنو هي l'énergie ديال la bobine"],
    "fond_phys_rlc": ["شنو هي la période propre ديال le circuit LC", CHIFFRE, "علاش les oscillations كيتخمدو",
                      "شنو هي la pseudo-période"],
    # ── chimie ──
    "fond_chimie_cinetique": ["شنو هي la vitesse volumique ديال une réaction", "كيفاش نحددو t un demi", CHIFFRE,
                              "شنو هما les facteurs cinétiques"],
    "fond_chimie_equilibre": ["شنو هو le taux d'avancement final", CHIFFRE, "شنو الفرق بين Q r و K",
                              "واش K كتبدل مع la concentration"],
    "fond_chimie_acides": ["شنو هي la constante d'acidité K a", "شنو العلاقة بين le p H و le p K a", CHIFFRE,
                           "كيفاش نختار l'indicateur coloré ف un dosage", "شنو هو le produit ionique de l'eau"],
    # ── SVT ──
    "fond_svt_respiration": ["شحال ديال ATP كتعطي la respiration من une molécule de glucose", POURQUOI,
                             "فين كتوقع la glycolyse و فين كيوقع le cycle de Krebs", "شنو الدور ديال la chaîne respiratoire"],
    "fond_svt_fermentation": ["شنو الفرق بين la fermentation lactique و la fermentation alcoolique",
                              "شحال ديال ATP كتعطي la fermentation", POURQUOI, "شنو هو le rendement énergétique"],
    "fond_svt_muscle": ["شنو هو le sarcomère", "كيفاش كيوقع le glissement ديال les filaments", "شنو الدور ديال le calcium",
                        "شنو هما les voies ديال la régénération ديال l'ATP ف le muscle"],
    "fond_svt_adn": ["شنو هي la structure ديال l'ADN", "كيفاش كتوقع la réplication", "شنو هي les phases ديال la mitose",
                     "شحال ديال chromosomes ف la cellule ديال l'homme ف la métaphase"],
    "fond_svt_expression": ["شنو هو le code génétique", "ترجم ليا هاد l'ARNm: AUG GCU UAA", "شنو هي la mutation",
                            "شنو الفرق بين la substitution و la délétion"],
}

HORS = {
    "hors_maths": ["شرح ليا les matrices و le déterminant", "شنو هي les séries de Fourier", "شرح ليا les congruences ف l'arithmétique",
                   "شنو هي la loi normale", "شرح ليا les espaces vectoriels", "شنو هي la transformée de Laplace"],
    "hors_physique": ["شرح ليا la relativité restreinte", "شنو هو l'effet Doppler", "شرح ليا l'effet photoélectrique",
                      "شنو هي l'équation de Schrödinger", "شرح ليا la thermodynamique و l'entropie", "شنو هي la loi de Coulomb"],
    "hors_chimie": ["شرح ليا les orbitales atomiques s و p", "شنو هي la chiralité و les énantiomères", "شرح ليا l'enthalpie de réaction",
                    "شنو هي la spectroscopie RMN", "شرح ليا les mécanismes réactionnels SN1 و SN2"],
    "hors_svt": ["شرح ليا le système immunitaire و les anticorps", "شنو هي la loi de Hardy-Weinberg", "شرح ليا la photosynthèse",
                 "شنو هو le potentiel d'action ديال le neurone", "شرح ليا la reproduction chez les plantes à fleurs",
                 "شنو هي les hormones و la régulation ديال la glycémie"],
    "hors_melange": ["شرح ليا les intégrales par parties", "شرح ليا les probabilités conditionnelles", "شرح ليا l'estérification",
                     "شرح ليا les lois de Newton", "شرح ليا les lois de Mendel", "شرح ليا la subduction"],
}


def scenarios() -> dict:
    tous = {n: ("nouveau", None, t) for n, t in FOND.items()}
    tous.update({n: ("nouveau", None, t) for n, t in HORS.items()})
    return tous


async def main(sortie: str, k: int, i: int, prefixes: list) -> None:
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
