"""Lot C : 32 questions de cours comme des élèves (français, darija, mélange)."""
import re, sys
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from commun import *

Q = [  # (question, deck attendu)
 ("explique-moi comment lever une forme indéterminée 0 sur 0", "math_ch1_limites_continuite"),
 ("شنو هي asymptote verticale ؟", "math_ch1_limites_continuite"),
 ("كيفاش نحسب la dérivée ديال une fonction composée ؟", "math_ch2_derivation_etude_fonctions"),
 ("c'est quoi un point d'inflexion", "math_ch2_derivation_etude_fonctions"),
 ("كيفاش نبين بلي une suite géométrique ؟", "math_ch3_suites_numeriques"),
 ("explique la récurrence", "math_ch3_suites_numeriques"),
 ("comment trouver une primitive de 1 sur x carré", "math_ch4_primitives"),
 ("شنو هي la dérivée ديال ln x ؟", "math_ch5_fonctions_ln"),
 ("explique-moi le module et l'argument d'un nombre complexe", "math_ch6_nombres_complexes"),
 ("c'est quoi une onde mécanique progressive ?", "phys_ch1_waves_exemple"),
 ("شنو هو le retard temporel ؟", "phys_ch1_waves_exemple"),
 ("explique la diffraction d'une onde", "phys_ch2_ondes_periodiques"),
 ("علاش la lumière كتفرق ف le prisme ؟", "phys_ch3_ondes_lumineuses"),
 ("explique-moi la loi de décroissance radioactive", "phys_ch4_radioactivite"),
 ("شنو هي l'énergie de liaison ؟", "phys_ch5_energie_nucleaire"),
 ("explique-moi la charge du condensateur", "phys_ch6_dipole_RC"),
 ("كيفاش نلقا tau ف la courbe ديال le condensateur ؟", "phys_ch6_dipole_RC"),
 ("c'est quoi l'inductance d'une bobine", "phys_ch7_dipole_RL"),
 ("explique les oscillations libres dans un circuit RLC", "phys_ch8_circuit_RLC"),
 ("c'est quoi une transformation lente et une transformation rapide", "phys_ch9_transformations_lentes_rapides"),
 ("explique le temps de demi-réaction", "phys_ch10_cinetique"),
 ("شنو هو le taux d'avancement final ؟", "phys_ch11_transformations_deux_sens"),
 ("c'est quoi le quotient de réaction Qr", "phys_ch12_etat_equilibre"),
 ("explique-moi le pKa et le dosage acide base", "phys_ch13_acides_bases"),
 ("explique-moi la glycolyse", "svt_ch1_reactions_responsables_liberation_energie"),
 ("شنو الفرق بين la respiration و la fermentation ؟", "svt_ch1_reactions_responsables_liberation_energie"),
 ("explique la contraction musculaire", "svt_ch2_role_muscle_strie_squelettique"),
 ("c'est quoi le sarcomère", "svt_ch2_role_muscle_strie_squelettique"),
 ("explique-moi la mitose", "svt_ch3_notion_information_genetique"),
 ("شنو هي la réplication ديال l'ADN ؟", "svt_ch3_notion_information_genetique"),
 ("explique la traduction et le code génétique", "svt_ch4_relation_gene_proteine"),
 ("كيفاش كتوقع la transcription ؟", "svt_ch4_relation_gene_proteine"),
]
PREF = {"math": "math", "phys_ch1": "phys", "svt": "svt"}

async def un(q, deck):
    s = Seance(); await s.ouvrir()
    r = await s.dire(q, "شوف. <eval>aucune</eval>")
    pb = []
    prep = [l for l in r["logs"] if l.startswith("[Préparation]")]
    vu = prep[0].split()[1] if prep else None
    if vu != deck: pb.append(f"notion: {vu}")
    if {"exam_exercise", "plan_matiere", "ouvrir_exercice"} & set(r["types"]): pb.append(f"ouvre: {r['types']}")
    p = r["prompt"] or ""
    ids = re.findall(r"^- (\S+) \| ", p, re.M)
    mat = deck.split("_")[0]
    etrangers = [i for i in ids if re.search(r"(svt|phys|chem|math)_", i) and not re.search(
        {"math": r"math_", "phys": r"(phys|chem)_", "svt": r"svt_"}[mat], i)]
    if etrangers: pb.append(f"figures d'une autre matière: {etrangers[:3]}")
    if "COMMENT PARLENT NOS PROFS" not in p: pb.append("pas de phrases de profs")
    return pb, ids[:3]

ok = 0
for q, d in Q:
    pb, ids = jouer(un(q, d))
    ok += not pb
    print(("✓ " if not pb else "✗ ") + q[:60] + ("" if not pb else "  →  " + " | ".join(pb)))
print(f"{ok}/{len(Q)}")
