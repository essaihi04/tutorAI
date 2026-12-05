"""Assemble docs/banque-visuels-rapport.md à partir des index (backend/data/banque/) et des fiches par cours
(docs/banque-visuels/<deck_id>.md).    python tools/banque/rapport.py"""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
INDEX = RACINE / "backend" / "data" / "banque"
FICHES = RACINE / "docs" / "banque-visuels"
SORTIE = RACINE / "docs" / "banque-visuels-rapport.md"


COMMUN = """## La méthode de l'élève (par matière, récente)

`suivi_acquis.methodes_par_matiere` calcule, dans UNE matière (maths, physique-chimie, SVT), la réussite de
chaque méthode sur les réponses jugées ; le poids d'un essai est divisé par deux chaque fois que cinq essais plus
récents de la même matière viennent après lui (`DEMI_VIE_ESSAIS`). `methodes_ratees_sur` donne les méthodes dont
le dernier essai sur la compétence a échoué. `fiche_libre.bloc_prompt` dit au tuteur la méthode à essayer d'abord
(« ce qui marche le mieux avec lui en maths, ces derniers temps ») ou, si elle a déjà échoué sur cette
compétence, une autre approche ; `banque.candidats` met cette méthode en tête et recule celles qui ont échoué.
Le visuel montré est compté avec sa méthode (croquis, animation, simulation, scène). Tests :
`backend/app/tests/test_methode_par_matiere.py`.

## Ce qui reste, pour tous les cours

- **Kit craie partagé** : ✅ corrigé le 5 décembre 2026 — les 13 `exposants.js` (maths/commun, physique, chimie)
  envoient une chaîne qui contient `⟦num|dén⟧` au kit, qui écrit la fraction puis chaque étage avec ses exposants ;
  un exposant est mesuré petit (plus de trou devant une fraction). Les contournements locaux de math ch2 et ch5 sont
  retirés. Reste : l'indice après un prime (« f'_d ») ; `K.titre` écrit les titres en cyan alors que la charte les
  veut jaunes ; le prime « ′ » ne s'affiche pas à la craie (écrire « ’ ») ; `Etats` lit « t (s) » comme un état solide.
- **Lexique commun** : ✅ versés le 5 décembre 2026 dans `shared/lexique/` (fiches dans `docs/lexique-visuel/`) :
  plan complexe, nom de vecteur, angle orienté, codage (`Lexique.maths`) ; positon et particule α (`Lexique`) ;
  haut-parleur, falaise, vibreur (`Lexique.physique.ondes`) ; salle, laser, faisceau, fente, écran, éventail, figure
  de diffraction (`Lexique.physique.lumiere`) ; burette (`Lexique.chimie`). Les pages de la banque appellent le
  lexique. Restent dessinés seulement en SVG dans les croquis (le lexique peint sur canvas) : le rayonnement γ
  (phys ch4) et le prisme (phys ch3). Les pages des cours qui gardent leur copie locale sont à brancher.
- **Pas de barre « / » au tableau** : les divisions écrites à la craie dans la banque sont des fractions `⟦num|dén⟧`
  (`node tools/banque/barres-de-calcul.mjs <urls>` relève celles qui restent ; les unités « mol/L », « m/s » sont
  permises). Les pages de calcul des six cours de maths en gardent (≈ 226 lignes dans les `calculs-vues.js` écrits
  par le build des cours, dont les sources ne sont pas dans ce dépôt).
- **Anciens schémas à refaire ou retirer** (écartés de l'index : hors programme, courbes à la main ou texte trop
  petit) : `phys_rlc`, `phys_dipole_rc`, `chem_radioactivite`, `chem_acides_bases`, `math_suites`, `math_exp_ln`,
  `svt_transcription_traduction`, `svt_adn_structure` (couleurs des bases contraires au lexique), `svt_mitose`,
  `svt_croquis_myogrammes`, `svt_chaine_respiratoire`, `svt_cycle_krebs`, `svt_croquis_chaine_respiratoire` ;
  `math_croquis_asymptotes` et `math_croquis_tvi` (courbes de Bézier) restent reliés mais seraient à redessiner.
- **Dépendances** : beaucoup de pages de la banque chargent les scripts du dossier `*-tableau` de leur cours
  (`commun.js`, `exposants.js`…) : déplacer ou renommer ce dossier les casserait.
- **Vérification visuelle** : la machine était saturée pendant le travail ; certaines scènes versées ont été
  ouvertes par échantillon seulement, et quelques retouches finales n'ont pas été recapturées (signalé dans la
  fiche de chaque cours). Les manques par compétence sont listés dans chaque fiche ci-dessous.
"""


def main() -> None:
    lignes, total = [], Counter()
    fiches = []
    for f in sorted(INDEX.glob("*.json"), key=lambda p: (p.stem.split("_")[0], int(''.join(c for c in p.stem.split("_")[1] if c.isdigit()) or 0))):
        d = json.loads(f.read_text(encoding="utf-8"))
        items = d.get("items") or []
        o = Counter(it.get("origine", "?") for it in items)
        comps = d.get("competences") or []
        cles = [c["id"] for c in comps if c.get("cle")]
        diff = [c["id"] for c in comps if c.get("difficile")]
        par_comp: dict[str, set] = {}
        for it in items:
            for c in it.get("competences") or []:
                par_comp.setdefault(c, set()).add(it.get("methode"))
        couvertes = sum(1 for c in comps if len(par_comp.get(c["id"], ())) >= 2)
        lignes.append(f"| {d['deck_id']} | {', '.join(cles)} | {', '.join(diff)} | {o['existant']} | "
                      f"{o['verse']} | {o['cree']} | {len(items)} | {couvertes}/{len(comps)} |")
        total.update(o)
        total["items"] += len(items)
        fiche = FICHES / f"{d['deck_id']}.md"
        if fiche.exists():
            texte = fiche.read_text(encoding="utf-8").strip()
            # les titres de la fiche descendent d'un niveau sous celui du cours
            texte = "\n".join(("#" + l if l.startswith("#") else l) for l in texte.splitlines())
            fiches.append(texte)
    SORTIE.write_text("\n".join([
        "# Banque des visuels du tuteur — rapport (04–05/12/2026)",
        "",
        "Chaque cours a son index `backend/data/banque/<deck_id>.json` : chaque visuel y est relié aux compétences "
        "du cours et à sa méthode (croquis, animation, simulation, scène). En mode libre, `banque.candidats` fait "
        "passer devant les visuels de la compétence du tour, en propose au moins deux méthodes, met en tête la "
        "méthode qui marche avec l'élève dans la matière (essais récents plus lourds) et recule celle qui a déjà "
        "échoué sur cette compétence.",
        "",
        "« Avant » = visuels qui existaient déjà dans la banque et collent à une compétence (reliés) ; « versés » = "
        "scènes des diapositives du cours ajoutées à la banque ; « créés » = nouveaux croquis, animations et "
        "simulations. Dernière colonne : compétences qui ont au moins deux méthodes.",
        "",
        "| Cours | Clés | Difficiles | Avant (reliés) | Versés | Créés | Total | ≥ 2 méthodes |",
        "|---|---|---|---|---|---|---|---|",
        *lignes,
        f"| **Total** | | | {total['existant']} | {total['verse']} | {total['cree']} | {total['items']} | |",
        "",
        COMMUN,
        "",
        *[x + "\n" for x in fiches],
    ]) + "\n", encoding="utf-8")
    print(f"{SORTIE} : {total['items']} visuels indexés ({total['existant']} reliés, {total['verse']} versés, {total['cree']} créés)")


if __name__ == "__main__":
    main()
