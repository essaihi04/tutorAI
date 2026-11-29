# -*- coding: utf-8 -*-
"""Cours tc_phys_equilibre_deux_forces — en-tête, compétences (avec rappels) et blocs (pour l'architecture : le deck
n'a pas de séances, donc pas de cahier de fin de bloc, demande de l'utilisateur du 29/11/2026)."""

ENTETE = {
    'id': 'tc_phys_equilibre_deux_forces', 'stable_id': 'tc_phys_equilibre_deux_forces', 'lesson_id': 'tc_phys_equilibre_deux_forces',
    'title': 'Équilibre d’un corps solide soumis à deux forces : applications', 'version': 1, 'status': 'draft', 'language': 'mixed',
    'estimated_minutes': 120, 'mode': 'concentration', 'niveau': 'tronc_commun_sciences_biof', 'subject': 'physique',
    'lesson_match': ['équilibre d’un corps soumis à deux forces', 'equilibre d\'un corps solide soumis a deux forces', 'deux forces', 'loi de hooke', 'poussée d’archimède', 'frottement'],
    'catalog': {'summary': 'Tronc commun sciences, option française, physique : conditions d’équilibre d’un solide soumis à deux forces ; applications : tension d’un fil et centre de gravité, tension d’un ressort (loi de Hooke), poussée d’Archimède, réaction d’un plan avec et sans frottement (angle et coefficient de frottement).'},
    'note': 'Cours écrit en mode concentration d’après le programme du Tronc Commun Sciences option française (livre « Cours physique-chimie TCSF », chapitre « Équilibre d’un corps solide soumis à deux forces »). Architecture : docs/tcf/ARCHITECTURE_tc_phys_equilibre_deux_forces.md. Construit par scripts/tcf/eq_construire.py. Sans cahier (pas de séances), à la demande de l’utilisateur. Pas encore de voix : les textes à dire sont listés dans tc_phys_equilibre_deux_forces_voix.json.',
}


def rq(i, prompt, dit, options, correct):
    return {'id': i, 'type': 'qcm', 'prompt': prompt, 'enonce_dit': dit, 'options': options, 'correct': correct}


def rv(i, prompt, dit, correct):
    return {'id': i, 'type': 'vrai_faux', 'prompt': prompt, 'enonce_dit': dit, 'correct': correct}


def rl(i, prompt, dit, attendu):
    return {'id': i, 'type': 'libre', 'prompt': prompt, 'enonce_dit': dit, 'attendu': attendu}


COMPETENCES = [
    {'id': 'C1', 'label': 'Utiliser les prérequis : force, poids P = m·g, deux forces qui se compensent', 'dit': 'les forces et le poids', 'rappels': [
        rq('C1_r1', 'Le poids d’un corps de masse 3 kg (g = 10 N/kg) vaut…', 'شوف هاد السؤال: جسم la masse ديالو trois kilogrammes. شحال هو le poids ديالو؟', ['3 N', '30 N', '0,3 N'], 1),
        rv('C1_r2', 'Deux forces qui se compensent ont la même droite d’action, des sens contraires et la même intensité.', 'شوف هاد السؤال: deux forces اللي se compensent، عندهم نفس la droite d’action، sens متعاكسين ونفس l’intensité. vrai ou faux؟', 0),
        rl('C1_r3', 'Donne les quatre caractéristiques d’une force.', 'شوف هاد السؤال: عطي les quatre caractéristiques ديال une force.', 'Point d’application, droite d’action, sens, intensité (en N).')]},
    {'id': 'C2', 'label': 'Énoncer et appliquer les conditions d’équilibre d’un solide soumis à deux forces', 'dit': 'les conditions d’équilibre', 'rappels': [
        rl('C2_r1', 'Écris les deux conditions d’équilibre d’un solide soumis à deux forces.', 'شوف هاد السؤال: كتب les deux conditions d’équilibre ديال solide soumis à deux forces.', 'F⃗₁ + F⃗₂ = 0⃗ et les deux forces ont la même droite d’action.'),
        rv('C2_r2', 'Si F⃗₁ + F⃗₂ = 0⃗, le solide est forcément en équilibre.', 'شوف هاد السؤال: إلى كان vecteur F un plus vecteur F deux égale vecteur nul، le solide ديما en équilibre. vrai ou faux؟', 1),
        rq('C2_r3', 'Un solide en équilibre sous deux forces : F₁ = 4 N. F₂ vaut…', 'شوف هاد السؤال: solide en équilibre تحت deux forces، و F un égale quatre newtons. شحال هي F deux؟', ['2 N', '4 N', '8 N'], 1)]},
    {'id': 'C3', 'label': 'Déterminer la tension d’un fil et le centre de gravité d’une plaque', 'dit': 'la tension d’un fil et le centre de gravité', 'rappels': [
        rq('C3_r1', 'Une lampe de 2 kg est suspendue, immobile (g = 10 N/kg). La tension du fil vaut…', 'شوف هاد السؤال: une lampe، deux kilogrammes، معلقة وما كتحركش. شحال هي la tension ديال الخيط؟', ['2 N', '20 N', '0 N'], 1),
        rl('C3_r2', 'Comment trouve-t-on le centre de gravité d’une plaque de forme quelconque ?', 'شوف هاد السؤال: كيفاش كنلقاو le centre de gravité ديال plaque ب forme quelconque؟', 'On la suspend par deux points différents et on trace chaque fois la verticale : elles se coupent en G.'),
        rv('C3_r3', 'À l’équilibre, le fil d’un corps suspendu passe par son centre de gravité.', 'شوف هاد السؤال: ف l’équilibre، الخيط ديال جسم معلق كيدوز من le centre de gravité ديالو. vrai ou faux؟', 0)]},
    {'id': 'C4', 'label': 'Appliquer la loi de Hooke T = k·Δl', 'dit': 'la loi de Hooke', 'rappels': [
        rl('C4_r1', 'Écris la loi de Hooke et donne les unités.', 'شوف هاد السؤال: كتب la loi de Hooke مع les unités.', 'T = k·Δl (T en N, Δl en m, k en N/m).'),
        rq('C4_r2', 'Un ressort de raideur k = 100 N/m s’allonge de 3 cm. T vaut…', 'شوف هاد السؤال: ressort، k égale cent newtons par mètre، تزاد ب trois centimètres. شحال هي T؟', ['300 N', '3 N', '0,3 N'], 1),
        rq('C4_r3', 'l₀ = 10 cm et l = 14 cm. L’allongement Δl vaut…', 'شوف هاد السؤال: l zéro égale dix centimètres، و l égale quatorze centimètres. شحال هو l’allongement؟', ['4 cm', '24 cm', '14 cm'], 0)]},
    {'id': 'C5', 'label': 'Calculer une poussée d’Archimède et exploiter l’équilibre d’un corps qui flotte', 'dit': 'la poussée d’Archimède', 'rappels': [
        rl('C5_r1', 'Écris l’expression de la poussée d’Archimède et donne les unités.', 'شوف هاد السؤال: كتب la relation ديال la poussée d’Archimède مع les unités.', 'F_A = ρ·V·g (ρ en kg/m³, V en m³, g en N/kg, F_A en N).'),
        rq('C5_r2', 'Un corps pèse 6 N dans l’air et 4 N dans l’eau. La poussée vaut…', 'شوف هاد السؤال: جسم كيبين six newtons ف الهوا، و quatre newtons ف الما. شحال هي la poussée؟', ['10 N', '2 N', '4 N'], 1),
        rv('C5_r3', 'Pour un corps qui flotte, la poussée d’Archimède est égale à son poids.', 'شوف هاد السؤال: جسم اللي كيعوم، la poussée d’Archimède كتساوي le poids ديالو. vrai ou faux؟', 0)]},
    {'id': 'C6', 'label': 'Exploiter la réaction d’un plan : frottement, angle et coefficient de frottement', 'dit': 'la réaction et le frottement', 'rappels': [
        rv('C6_r1', 'Sans frottement, la réaction d’un support est perpendiculaire au support.', 'شوف هاد السؤال: بلا frottement، la réaction ديال support عمودية على support. vrai ou faux؟', 0),
        rl('C6_r2', 'Écris la relation entre l’angle de frottement φ, f et R_N.', 'شوف هاد السؤال: كتب la relation بين l’angle de frottement phi، f و R N.', 'tan φ = f/R_N = k'),
        rq('C6_r3', 'Une caisse de 10 kg est immobile sur un plan (sin α = 0,6). La force de frottement vaut…', 'شوف هاد السؤال: caisse، dix kilogrammes، واقفة على plan incliné، sinus alpha égale zéro virgule six. شحال هي la force de frottement؟', ['60 N', '80 N', '100 N'], 0)]},
]

# Les blocs de l'architecture (3 à 4 diapos, une question « À toi » chacun). Pas de séances dans le JSON : pas de cahier.
BLOCS = [
    {'id': 'eq_b1', 'titre': 'Une force, le poids', 'slide_ids': ['eq_ouverture_cours', 'eq_r1_force', 'eq_r2_poids']},
    {'id': 'eq_b2', 'titre': 'Les conditions d’équilibre', 'slide_ids': ['eq_r3_compense', 'eq_c1_experience', 'eq_c2_conditions']},
    {'id': 'eq_b3', 'titre': 'Un corps suspendu à un fil', 'slide_ids': ['eq_f1_fil', 'eq_f2_methode', 'eq_f3_eleve']},
    {'id': 'eq_b4', 'titre': 'Le centre de gravité', 'slide_ids': ['eq_g1_suspension', 'eq_g2_verification']},
    {'id': 'eq_b5', 'titre': 'L’allongement d’un ressort', 'slide_ids': ['eq_h1_ressort', 'eq_h2_mesures', 'eq_h3_courbe']},
    {'id': 'eq_b6', 'titre': 'La loi de Hooke', 'slide_ids': ['eq_h4_raideur', 'eq_h5_phet', 'eq_h6_methode', 'eq_h7_eleve']},
    {'id': 'eq_b7', 'titre': 'La poussée d’Archimède', 'slide_ids': ['eq_a1_constat', 'eq_a2_deplace', 'eq_a3_formule']},
    {'id': 'eq_b8', 'titre': 'Un corps qui flotte', 'slide_ids': ['eq_a4_flotte', 'eq_a5_methode', 'eq_a6_eleve']},
    {'id': 'eq_b9', 'titre': 'La réaction d’un plan', 'slide_ids': ['eq_p1_sans', 'eq_p2_avec', 'eq_p3_angle']},
    {'id': 'eq_b10', 'titre': 'Méthode : le plan incliné', 'slide_ids': ['eq_p4_methode', 'eq_p5_eleve']},
    {'id': 'eq_b11', 'titre': 'Ce qu’il faut retenir', 'slide_ids': ['eq_b1_bilan', 'eq_b2_carte', 'eq_fermeture_cours']},
]
