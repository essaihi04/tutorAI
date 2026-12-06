"""Chapitres du programme sans cours écrit (2e semestre surtout), reconnus en mode libre (06/12/2026).

Demande de l'utilisateur : « lier les exercices restants avec les cours du 2e semestre malgré leur absence ; s'ils
sont demandés en mode libre, ils vont être rouverts ». Tous les exercices du national sont câblés sur un chapitre
(data/examens_cablage.json), dont 25 chapitres « *_prog_* » qui n'ont pas encore de cours. Sans ce module, une
demande sur les lois de Newton, les piles ou les intégrales était rapprochée d'un cours du 1er semestre (le mot
« énergie », « réaction », « primitive »…), et l'exercice ouvert venait de ce cours-là.

Chaque chapitre a des mots-clés CHOISIS (les mots tirés automatiquement des exercices étaient trop communs :
« exponentielle », « intégrale », « ester » figurent aussi en rappel dans les cours du 1er semestre) : des mots seuls
et des expressions (tous leurs mots doivent être dits), et des mots qui l'excluent (« équation différentielle » du
dipôle RC reste au cours du dipôle RC). Le titre vient du câblage.
"""
from __future__ import annotations

from functools import lru_cache
from typing import Optional

from app.services import banque

# id du câblage → mots seuls, expressions, exclusions, consigne particulière ; `faible` : le chapitre ne gagne que si
# aucun cours écrit ne correspond aussi (« équation différentielle », « exponentielle » servent aussi au 1er semestre)
_TABLE: dict[str, dict] = {
    # ── SVT ──
    "svt_prog_meiose_fecondation": dict(
        mots="meiose fecondation haploide gamete brassage interchromosomique intrachromosomique crossing chiasma",
        expr=["reproduction sexuee", "cycle chromosomique"]),
    "svt_prog_lois_statistiques": dict(
        mots="mendel mendelien mendelienne monohybridisme dihybridisme echiquier punnett homozygote heterozygote "
             "genotype phenotype recessif recessive codominance drosophile backcross testcross hybride hybridation "
             "lignee croisement", expr=["gene lie", "lie au sexe", "lois statistiques", "transmission caractere",
                                        "caractere hereditaire", "caracteres hereditaires"],
        consigne="avec un échiquier de croisement en ligne `table` au tableau quand il y a un croisement"),
    "svt_prog_genetique_humaine": dict(
        mots="pedigree mucoviscidose hemophilie daltonisme drepanocytose trisomie caryotype phenylcetonurie",
        expr=["genetique humaine", "arbre genealogique", "maladie hereditaire", "groupe sanguin",
              "anomalie chromosomique"]),
    "svt_prog_dechets": dict(
        mots="ordure menagere dechet compost compostage incineration biogaz methanisation lixiviat recyclage "
             "valorisation", expr=["decharge publique", "decharge controlee", "dechet menager"]),
    "svt_prog_pollution": dict(
        mots="pollution polluant eutrophisation pesticide engrais ozone cfc bioaccumulation nitrate",
        expr=["effet serre", "pluie acide", "rechauffement climatique"]),
    "svt_prog_matieres_radioactives": dict(
        mots="tchernobyl fukushima renouvelable renouvelables ionisant ionisants contamination irradiation",
        expr=["energie renouvelable", "dechet radioactif", "dechets radioactifs", "matiere radioactive",
              "matieres radioactives"]),
    "svt_prog_qualite_milieux": dict(
        mots="salubrite bioindicateur ibqs dbo5 dco potabilite potable coliforme macroinvertebre",
        expr=["qualite eau", "qualite milieu"]),
    "svt_prog_chaines_montagnes": dict(
        mots="subduction obduction collision ophiolite lithosphere tectonique benioff accretion peridotite andesite "
             "faille montagne", expr=["chaine montagne", "chaines montagnes", "plaque tectonique"]),
    "svt_prog_metamorphisme_granitisation": dict(
        mots="metamorphisme metamorphique granitisation granite anatexie migmatite gneiss micaschiste schiste "
             "eclogite foliation schistosite isograde sillimanite andalousite disthene", expr=[]),
    # ── Physique-chimie ──
    "pc_prog_piles": dict(mots="pile piles daniell", expr=["pont salin", "evolution spontanee",
                                                           "quantite electricite"]),
    "pc_prog_electrolyse": dict(mots="electrolyse chromage argenture nickelage zingage galvanoplastie cuivrage",
                                expr=["transformation forcee", "transformations forcees"]),
    "pc_prog_esterification": dict(mots="ester esterification", expr=["acide carboxylique", "reaction hydrolyse",
                                                                      "hydrolyse ester"]),
    "pc_prog_controle_evolution": dict(mots="anhydride saponification savon", expr=[]),
    "pc_prog_modulation": dict(mots="modulation demodulation porteuse electromagnetique antenne",
                               expr=["onde electromagnetique", "modulation amplitude"]),
    "pc_prog_lois_newton": dict(
        mots="newton frottement visqueux archimede parachutiste euler galileen",
        expr=["chute libre", "chute verticale", "vitesse limite", "centre inertie", "referentiel galileen",
              "loi newton", "lois newton"]),
    "pc_prog_mouvements_plans": dict(mots="projectile parabolique lorentz deflexion",
                                     expr=["champ uniforme", "mouvement plan", "particule chargee",
                                           "champ electrique uniforme", "champ magnetique"]),
    "pc_prog_satellites": dict(mots="satellite planete kepler orbite gravitation geostationnaire", expr=[]),
    "pc_prog_oscillateurs_mecaniques": dict(mots="pendule ressort raideur torsion",
                                            expr=["oscillateur mecanique", "energie mecanique",
                                                  "energie potentielle", "pendule simple", "pendule elastique",
                                                  "systeme oscillant", "systemes oscillants",
                                                  "systemes mecaniques oscillants"],
                                            sauf="rlc condensateur bobine electrique quantification atome"),
    "pc_prog_atome": dict(mots="quantification bohr", expr=["niveau energie", "niveaux energie", "atome newton",
                                                            "atome quantification", "spectre atome"]),
    # ── Mathématiques ──
    "math_prog_exponentielle": dict(mots="exponentielle exp", expr=["fonction exponentielle"],
                                    sauf="complexe complexes", faible=True),
    "math_prog_integrales": dict(mots="integrale integrales integration",
                                 expr=["calcul integral", "valeur moyenne", "integration par parties"]),
    "math_prog_equations_differentielles": dict(
        mots="", expr=["equation differentielle", "equations differentielles"],
        sauf="rc rl rlc condensateur bobine dipole circuit tension charge decharge courant intensite oscillation "
             "rupture etablissement", faible=True,
        # en physique (RC, RL, RLC : cours du 1er semestre) c'est la question la plus fréquente : un mot de maths
        exige="fonction solution solutions maths mathematiques exponentielle generale primitive reel reels"),
    "math_prog_complexes_2": dict(mots="rotation homothetie", expr=["forme exponentielle", "ecriture complexe"],
                                  faible=True),
    "math_prog_geometrie_espace": dict(mots="sphere vectoriel",
                                       expr=["geometrie espace", "produit scalaire", "produit vectoriel",
                                             "equation cartesienne", "representation parametrique"]),
    "math_prog_probabilites": dict(mots="probabilite probabilites denombrement urne boule tirage esperance "
                                        "binomiale aleatoire arrangement", expr=["loi binomiale",
                                                                                 "variable aleatoire"]),
}

_MATIERE = {"svt": "svt", "math": "maths", "pc": "pc"}


@lru_cache(maxsize=1)
def chapitres() -> tuple:
    """Les chapitres sans cours, prêts à reconnaître : id, matière, titre, mots, expressions, exclusions."""
    from app.services import examens_cablage
    cab = examens_cablage.cablage()
    titres = {cid: ch.get("titre", "") for cid, ch in (cab.chapitres if cab else {}).items()}
    out = []
    for cid, d in _TABLE.items():
        seuls = frozenset(banque.mots(d.get("mots", "")))
        expr = tuple(frozenset(banque.mots(e)) for e in d.get("expr", []) if banque.mots(e))
        out.append({
            "id": cid, "chapitre": cid, "matiere": _MATIERE[cid.split("_")[0]],
            "titre": titres.get(cid) or cid,
            "seuls": seuls, "expr": expr, "sauf": frozenset(banque.mots(d.get("sauf", ""))),
            "consigne": d.get("consigne", ""), "faible": bool(d.get("faible")),
            "exige": frozenset(banque.mots(d.get("exige", ""))),
            # pour la banque de figures : tous les mots qui désignent le chapitre
            "mots": seuls | frozenset(w for e in expr for w in e),
        })
    return tuple(out)


def reconnaitre(demande: str) -> Optional[dict]:
    """Le chapitre sans cours dont parle la demande (le plus nommé), ou None."""
    m = banque.mots(demande or "")
    if not m:
        return None
    meilleur, note_max = None, 0.0
    for ch in chapitres():
        if m & ch["sauf"] or (ch["exige"] and not m & ch["exige"]):
            continue
        note = len(m & ch["seuls"]) + 1.5 * sum(1 for e in ch["expr"] if e <= m)
        if note > note_max:
            meilleur, note_max = ch, note
    return meilleur
