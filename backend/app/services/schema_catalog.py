"""Les schémas SVG disponibles, vus depuis le serveur — FICHIER GÉNÉRÉ.

Ne pas éditer à la main : lancer `python tools/generate_schema_catalog.py`
après avoir ajouté un schéma dans
`frontend/src/components/session/schemas/schemas_*.ts`.

Le catalogue sert au prompt : un identifiant absent d'ici n'existe pas pour le
modèle, et un schéma que personne ne nomme ne s'affiche jamais.
"""

from __future__ import annotations

import re
import unicodedata
from functools import lru_cache

SCHEMA_CATALOG: list[dict] = [
    {"id": 'chem_cinetique', "title": 'Transformations lentes et rapides — facteurs cinétiques', "subject": 'chemistry', "keywords": ['cinétique', 'vitesse', 'réaction', 'concentration', 'temps demi-réaction', 'demi-réaction', 'temps de demi-réaction', 'avancement', 'transformations lentes', 'transformations rapides', 'suivi temporel', 'سرعة التفاعل', 'حركية كيميائية', 'facteurs cinétiques', 'précipité', 'catalyseur', 'température'], "metadata": {}},
    {"id": 'chem_radioactivite', "title": 'Radioactivité — Décroissance radioactive', "subject": 'chemistry', "keywords": ['radioactivité', 'décroissance', 'demi-vie', 'alpha', 'beta', 'gamma', 'noyau', 'نشاط إشعاعي', 'عمر النصف', 'تفكك'], "metadata": {}},
    {"id": 'chem_acides_bases', "title": 'Acides et bases — Équilibres en solution aqueuse', "subject": 'chemistry', "keywords": ['acide', 'base', 'pH', 'Ka', 'pKa', 'tampon', 'titrage', 'dosage', 'حمض', 'قاعدة', 'معايرة', 'équilibre', 'burette', 'pH-mètre', 'Brønsted', 'proton'], "metadata": {}},
    {"id": 'chem_piles_electrolyse', "title": 'Piles électrochimiques et électrolyse', "subject": 'chemistry', "keywords": ['pile', 'électrolyse', 'anode', 'cathode', 'oxydation', 'réduction', 'fem', 'galvani', 'عمود كهروكيميائي', 'تحليل كهربائي', 'قطب', 'pile Daniell', 'pont salin', 'générateur', 'électrons'], "metadata": {}},
    {"id": 'chem_esterification', "title": 'Estérification et hydrolyse', "subject": 'chemistry', "keywords": ['ester', 'estérification', 'hydrolyse', 'acide carboxylique', 'alcool', 'rendement', 'catalyse', 'أسترة', 'حلمأة', 'كيمياء عضوية', 'chauffage à reflux', 'montage à reflux'], "metadata": {}},
    {"id": 'chem_croquis_carte_cinetique', "title": 'Carte des transformations rapides et lentes', "subject": 'chemistry', "keywords": ['transformation rapide lente', 'cinétique chimique', 'durée transformation', 'facteurs cinétiques', 'concentration température', 'précipité instantané', 'chronomètre'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Durée et facteurs cinétiques', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=WAHItI0S14A', 'sourceTeacher': 'Zakaria TAOUSSE', 'sourceVideoTitle': 'leçon 01 chimie BIOF - Les transformation rapides et lentes', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['00:35–02:10 · carte du cours : rapide, lente, concentration et température'], 'learningObjectives': ['Organiser les notions du premier cours de cinétique', 'Distinguer classement temporel et facteurs expérimentaux'], 'llmIntents': ['dessiner la carte rapide lente', 'résumer les facteurs cinétiques du cours'], 'drawingSteps': ['Un bécher au centre : la transformation chimique', 'Rapide : une goutte, le précipité apparaît aussitôt (chrono ≈ 1 s)', 'Lente : le diiode brunit le mélange peu à peu (chrono ≈ 30 min)', 'Concentration : deux béchers, deux fois plus d’entités', 'Température : le thermomètre monte, les bulles s’accélèrent']}},
    {"id": 'chem_croquis_transfert_electrons', "title": 'Transfert d’électrons en oxydoréduction — zinc dans le sulfate de cuivre', "subject": 'chemistry', "keywords": ['oxydoréduction', 'oxydant réducteur', 'transfert électrons', 'demi équation électronique', 'couple ox red', 'zinc sulfate de cuivre', 'dépôt de cuivre'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Rappel : réactions d’oxydoréduction', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=WAHItI0S14A', 'sourceTeacher': 'Zakaria TAOUSSE', 'sourceVideoTitle': 'leçon 01 chimie BIOF - Les transformation rapides et lentes', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['02:30–09:30 · oxydant, réducteur, couples et transfert des électrons'], 'learningObjectives': ['Identifier donneur et accepteur d’électrons', 'Assembler deux demi-équations sans laisser d’électrons dans le bilan'], 'llmIntents': ['dessiner le transfert d’électrons', 'rappeler oxydant et réducteur avant la cinétique'], 'drawingSteps': ['Une lame de zinc dans la solution bleue de Cu²⁺', 'Le cuivre rouge se dépose, le bleu pâlit', 'À la loupe : les électrons passent d’un atome Zn à un ion Cu²⁺', 'Les deux demi-équations, puis le bilan sans électrons']}},
    {"id": 'chem_croquis_duree_transformation', "title": 'Durée d’une transformation chimique', "subject": 'chemistry', "keywords": ['durée transformation', 'transformation rapide lente', 'avancement temps plateau', 'courbe cinétique', 'instantanée', 'diiode coloration'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Durée et facteurs cinétiques', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=WAHItI0S14A', 'sourceTeacher': 'Zakaria TAOUSSE', 'sourceVideoTitle': 'leçon 01 chimie BIOF - Les transformation rapides et lentes', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['23:50–26:40 · courbe d’évolution, plateau et durée Δt'], 'learningObjectives': ['Lire la durée d’une transformation sur une courbe', 'Classer rapide et lente relativement au moyen d’observation'], 'llmIntents': ['dessiner une courbe cinétique vers un plateau', 'expliquer la durée delta t'], 'drawingSteps': ['Tracer les axes t et x', 'La courbe x = xf·(1 − e^(−t/τ)) monte vers le plateau xf', 'Le point parcourt la courbe pendant que le mélange brunit', 'Projeter la fin (5τ) sur l’axe du temps : Δt', 'Comparer à la durée d’observation']}},
    {"id": 'chem_croquis_facteurs_controles', "title": 'Comparer deux concentrations à même température', "subject": 'chemistry', "keywords": ['facteurs cinétiques expérience', 'concentration température', 'deux béchers comparaison', 'essai témoin', 'variables contrôlées', 'zinc acide chlorhydrique'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Durée et facteurs cinétiques', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=WAHItI0S14A', 'sourceTeacher': 'Zakaria TAOUSSE', 'sourceVideoTitle': 'leçon 01 chimie BIOF - Les transformation rapides et lentes', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['27:00–31:20 · comparaison de béchers à concentration ou température différente'], 'learningObjectives': ['Construire une comparaison où une seule variable change', 'Prévoir l’effet d’une concentration ou température plus élevée'], 'llmIntents': ['dessiner deux béchers pour comparer la température', 'dessiner une expérience sur la concentration'], 'drawingSteps': ['Deux béchers identiques, mêmes granules de zinc', 'Deux thermomètres à 25 °C', 'L’acide deux fois plus concentré dans l’essai B', 'Le dihydrogène se dégage plus vite dans B']}},
    {"id": 'chem_croquis_trois_bechers', "title": 'Trois béchers à températures différentes', "subject": 'chemistry', "keywords": ['trois béchers température', 'dégagement gazeux température', 'bulles réaction froide chaude', 'diagnostic cinétique', 'bain glacé bain chaud', 'thermomètre'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Diagnostic — mêmes réactifs, durées différentes', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Comparer qualitativement la rapidité dans trois conditions', 'Formuler l’hypothèse que la température est un facteur cinétique'], 'llmIntents': ['dessiner trois béchers froid tempéré chaud', 'faire prédire l’intensité du dégagement gazeux'], 'drawingSteps': ['Trois béchers identiques, mêmes granules de zinc dans le même acide', 'Un bain glacé, un bain à 25 °C, un bain chaud qui fume', 'Les thermomètres : 10, 25 et 40 °C', 'Peu, moyennement puis beaucoup de bulles', 'Formuler l’hypothèse']}},
    {"id": 'chem_croquis_indices_macroscopiques', "title": 'Indices macroscopiques d’une transformation', "subject": 'chemistry', "keywords": ['indice macroscopique transformation', 'couleur absorbance gaz pression pH conductivité', 'suivi cinétique grandeur mesurable', 'précipité', 'manomètre', 'pH-mètre', 'conductimètre'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Classer — rapide ou lente à l’échelle de l’observation', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Choisir une grandeur mesurable liée à l’avancement', 'Distinguer observation qualitative et suivi quantitatif'], 'llmIntents': ['dessiner les indices d’une transformation chimique', 'choisir entre couleur gaz pH et conductivité'], 'drawingSteps': ['Un mélange qui se colore', 'Un flacon bouché qui dégage un gaz, relié à un manomètre dont l’aiguille tourne', 'Un pH-mètre dont l’phmetre change', 'Un conductimètre dont l’phmetre change', 'Relier chaque indice à une grandeur suivie']}},
    {"id": 'chem_croquis_quatre_facteurs', "title": 'Les quatre facteurs cinétiques', "subject": 'chemistry', "keywords": ['quatre facteurs cinétiques', 'température concentration surface catalyseur', 'chocs efficaces', 'accélérer transformation', 'carte facteurs', 'eau oxygénée catalyseur'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Facteurs cinétiques — accélérer sans changer le bilan', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Relier chaque facteur à un mécanisme microscopique', 'Séparer rapidité et état final'], 'llmIntents': ['dessiner les quatre facteurs cinétiques', 'expliquer chocs fréquents surface et catalyse'], 'drawingSteps': ['Un chronomètre au centre : la durée diminue', 'Température : bain chaud, thermomètre qui monte', 'Concentration : beaucoup d’entités qui s’agitent', 'Surface : la poudre qui mousse', 'Catalyseur : une goutte de Fe³⁺ dans l’eau oxygénée', 'Préciser que le bilan final ne change pas']}},
    {"id": 'chem_croquis_catalyseur', "title": 'Ce que change un catalyseur', "subject": 'chemistry', "keywords": ['catalyseur énergie activation', 'profil énergie activation', 'profil énergétique catalysé', 'catalyseur régénéré', 'même état final', 'voie réactionnelle', 'eau oxygénée ions fer'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Le catalyseur : trois idées à ne pas confondre', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Expliquer l’accélération par une voie d’activation plus basse', 'Montrer que le catalyseur est régénéré et ne change pas l’état final'], 'llmIntents': ['dessiner le profil énergétique avec et sans catalyseur', 'expliquer catalyseur régénéré et même quantité finale'], 'drawingSteps': ['Tracer énergie en fonction de l’avancement', 'Placer mêmes niveaux initial et final', 'Dessiner la barrière haute sans catalyseur', 'Dessiner la barrière basse catalysée', 'À côté : l’eau oxygénée seule, puis avec une goutte d’ions Fe³⁺ qui la fait mousser', 'Le catalyseur est régénéré à la fin']}},
    {"id": 'chem_croquis_surface_contact', "title": 'Comprimé entier ou réduit en poudre', "subject": 'chemistry', "keywords": ['surface de contact', 'comprimé entier poudre', 'même masse solide', 'facteur cinétique solide', 'protocole surface', 'comprimé effervescent'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Méthode BAC — proposer et critiquer un protocole', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Proposer un protocole contrôlé sur la surface de contact', 'Relier poudre et nombre de sites accessibles'], 'llmIntents': ['dessiner comprimé entier contre poudre', 'expliquer l’effet de la surface de contact'], 'drawingSteps': ['Tracer deux béchers d’eau identiques', 'Un comprimé effervescent entier dans l’un, la même masse en poudre dans l’autre', 'Le comprimé fond lentement en dégageant du CO₂', 'La poudre mousse et disparaît bien plus vite', 'Conclure : surface plus grande donc plus rapide']}},
    {"id": 'chem_croquis_courbes_facteur', "title": 'Deux cinétiques, même état final', "subject": 'chemistry', "keywords": ['deux courbes cinétiques', 'pente initiale durée demi réaction', 'même plateau facteur cinétique', 'plus rapide courbe', 'avancement temps comparaison', 'temps de demi-réaction'], "metadata": {'courseId': 'chem_ch1_kinetics', 'chapter': 'Transformations lentes et transformations rapides', 'lesson': 'Laboratoire — isoler l’effet d’un facteur', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Comparer pentes initiales et durées caractéristiques', 'Conclure qu’un facteur cinétique accélère sans modifier le plateau'], 'llmIntents': ['dessiner deux courbes rapide et lente', 'expliquer même état final mais durées différentes'], 'drawingSteps': ['Tracer x en fonction de t', 'Placer le plateau commun xf', 'Dessiner la courbe témoin', 'Dessiner la courbe accélérée plus raide', 'Deux points parcourent les courbes, deux mélanges brunissent au même rythme', 'Comparer t1/2 et l’état final']}},
    {"id": 'math_limites', "title": 'Limites et continuité — asymptotes, gendarmes', "subject": 'math', "keywords": ['limite', 'continuité', 'asymptote', 'infini', 'indétermination', 'théorème', 'نهاية', 'دالة', 'استمرارية', 'asymptote oblique', 'gendarmes', 'croissances comparées'], "metadata": {}},
    {"id": 'math_derivation', "title": 'Dérivation — la tangente qui glisse et le signe de f′', "subject": 'math', "keywords": ['dérivée', 'dérivation', 'tangente', 'variation', 'tableau', 'extremum', 'مشتقة', 'اشتقاق', 'دراسة دالة', 'pente', 'nombre dérivé', 'signe de la dérivée'], "metadata": {}},
    {"id": 'math_exp_ln', "title": 'Fonctions exponentielle et logarithme', "subject": 'math', "keywords": ['exponentielle', 'logarithme', 'ln', 'exp', 'croissance', 'décroissance', 'أسية', 'لوغاريتم'], "metadata": {}},
    {"id": 'math_suites', "title": 'Suites numériques — terme après terme', "subject": 'math', "keywords": ['suite', 'arithmétique', 'géométrique', 'convergence', 'raison', 'terme général', 'somme', 'متتالية', 'حسابية', 'هندسية', 'récurrence', 'point fixe', 'escalier', 'toile d’araignée'], "metadata": {}},
    {"id": 'math_integrales', "title": "Intégration — Primitives et calcul d'aires", "subject": 'math', "keywords": ['intégrale', 'calcul intégral', 'primitive', 'aire sous la courbe', 'intégration', 'intégration par parties', 'تكامل', 'مساحة', 'دالة أصلية'], "metadata": {}},
    {"id": 'math_probabilites', "title": 'Probabilités — urne, dé, pièce, loi binomiale', "subject": 'math', "keywords": ['probabilité', 'dénombrement', 'combinaison', 'arrangement', 'bernoulli', 'binomiale', 'variable aléatoire', 'espérance', 'احتمال', 'توزيع', 'ثنائي الحدين', 'urne', 'tirage', 'dé', 'pièce', 'cartes', 'arbre pondéré'], "metadata": {}},
    {"id": 'math_croquis_formes_indeterminees', "title": 'Les quatre formes indéterminées — quatre limites différentes', "subject": 'math', "keywords": ['formes indéterminées', 'FI limites', 'zéro sur zéro', 'infini sur infini', 'zéro fois infini', 'infini moins infini', 'lever une indétermination exemples'], "metadata": {'courseId': 'math_ch1_limits', 'chapter': 'Limites et continuité', 'lesson': 'Lever une forme indéterminée', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=rhN5zNtTiuE', 'sourceTeacher': 'Mouad Tahiri', 'sourceVideoTitle': 'Séance N°1 : Les limites - 2bac astuces et méthode', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['04:20–06:00 · rappel au tableau des quatre formes indéterminées'], 'learningObjectives': ['Reconnaître une forme indéterminée sans lui attribuer une valeur', 'Choisir ensuite une transformation algébrique adaptée'], 'llmIntents': ['dessiner la carte des formes indéterminées', 'rappeler les quatre FI en limites'], 'drawingSteps': ['0/0 : (x²−1)/(x−1) se trace, le point file vers le trou (1 ; 2)', '∞/∞ : (2x+1)/(x+3) file vers y = 2', '0×∞ : x·ln x file vers l’origine', '∞−∞ : √(x²+x) − x file vers y = 1/2', 'Conclure : une F.I. se transforme, elle n’est pas un résultat']}},
    {"id": 'math_croquis_boite_factorisation', "title": 'Factoriser — a² − b² construit, racines d’un polynôme', "subject": 'math', "keywords": ['factorisation limite', 'identités remarquables', 'a carré moins b carré', 'a cube moins b cube', 'racine polynôme', 'lever 0 sur 0', 'facteur x moins a'], "metadata": {'courseId': 'math_ch1_limits', 'chapter': 'Limites et continuité', 'lesson': 'Lever une forme indéterminée', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=rhN5zNtTiuE', 'sourceTeacher': 'Mouad Tahiri', 'sourceVideoTitle': 'Séance N°1 : Les limites - 2bac astuces et méthode', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['04:30–11:00 · identités remarquables et factorisation', '14:30–22:30 · factoriser par x−a lorsque P(a)=0'], 'learningObjectives': ['Choisir une identité remarquable pour factoriser', 'Extraire le facteur x−a d’un polynôme qui s’annule en a'], 'llmIntents': ['dessiner la boîte des identités remarquables', 'montrer les factorisations utiles pour une limite'], 'drawingSteps': ['Carré a × a, on retire le carré b × b', 'La bande glisse : rectangle (a − b)(a + b)', 'Écrire les identités de degré deux et trois', 'P(x) = x³ − 2x² − x + 2 se trace, le point s’arrête sur les racines', 'P(1) = 0 ⇒ P(x) = (x − 1)Q(x)']}},
    {"id": 'math_croquis_strategie_fi', "title": 'Lever 0/0 — remplacer, factoriser, simplifier', "subject": 'math', "keywords": ['méthode limite 0 sur 0', '0/0', 'lever une indétermination', 'stratégie forme indéterminée', 'substitution factorisation simplification', 'limite quotient polynômes', 'x carré moins 4'], "metadata": {'courseId': 'math_ch1_limits', 'chapter': 'Limites et continuité', 'lesson': 'Lever une forme indéterminée', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=rhN5zNtTiuE', 'sourceTeacher': 'Mouad Tahiri', 'sourceVideoTitle': 'Séance N°1 : Les limites - 2bac astuces et méthode', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['05:00–08:30 · exemple (x²−4)/(3x−6)', '12:00–22:30 · méthode répétée sur des polynômes de degré supérieur'], 'learningObjectives': ['Structurer la résolution d’une limite donnant 0/0', 'Justifier la factorisation puis la simplification au voisinage du point'], 'llmIntents': ['dessiner l’algorithme pour lever zéro sur zéro', 'résoudre graphiquement la méthode factoriser simplifier remplacer'], 'drawingSteps': ['Remplacer x par 2 : 0/0', 'Factoriser numérateur et dénominateur', 'Simplifier le facteur x − 2', 'Remplacer de nouveau : 4/3', 'Sur la courbe : deux points approchent le trou (2 ; 4/3)']}},
    {"id": 'math_croquis_trou_limite', "title": 'Un trou, mais une limite finie', "subject": 'math', "keywords": ['trou dans la courbe', 'limite finie fonction non définie', 'x carré moins 1 sur x moins 1', 'limite en 1 égale 2', 'prolongement par continuité'], "metadata": {'courseId': 'math_ch1_limits', 'chapter': 'Limites et continuité', 'lesson': 'Calculer — reconnaître puis lever une indétermination', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Distinguer valeur f(a) et limite quand x tend vers a', 'Interpréter une simplification valable au voisinage de a'], 'llmIntents': ['dessiner une droite avec un trou', 'expliquer pourquoi la limite existe même si f de a n’existe pas'], 'drawingSteps': ['Tracer les axes et la droite exacte y = x + 1', 'Laisser vide le point (1 ; 2)', 'Deux points approchent le trou par la gauche et par la droite', 'Les valeurs 1,9 ; 1,99 ; 2,01 ; 2,1 s’écrivent', 'f non définie en 1, mais limite égale à 2']}},
    {"id": 'math_croquis_asymptotes', "title": 'Croquis au crayon — Asymptotes verticale et horizontale', "subject": 'math', "keywords": ['asymptote verticale horizontale', 'limite infinie en a', 'limite finie à infini', 'x égale a y égale L', 'fonction 1 sur x'], "metadata": {'courseId': 'math_ch1_limits', 'chapter': 'Limites et continuité', 'lesson': 'Asymptotes — traduire une limite en géométrie', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Associer chaque type de limite à l’équation correcte de l’asymptote', 'Lire les comportements unilatéraux près d’une asymptote verticale'], 'llmIntents': ['dessiner asymptote verticale et horizontale', 'expliquer x égale a contre y égale L'], 'drawingSteps': ['Tracer le repère', 'Dessiner x=a en pointillés', 'Dessiner y=L en pointillés', 'Tracer deux branches qui s’en approchent', 'Écrire les limites justificatives']}},
    {"id": 'math_croquis_tvi', "title": 'Théorème des valeurs intermédiaires — le point traverse l’axe', "subject": 'math', "keywords": ['théorème valeurs intermédiaires', 'TVI solution f x égale zéro', 'continuité intervalle', 'changement de signe', 'existence unicité racine'], "metadata": {'courseId': 'math_ch1_limits', 'chapter': 'Limites et continuité', 'lesson': 'Continuité et TVI — existence puis unicité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Vérifier les trois hypothèses du TVI', 'Distinguer existence et unicité d’une solution'], 'llmIntents': ['dessiner le TVI avec changement de signe', 'expliquer existence puis unicité d’une racine'], 'drawingSteps': ['Tracer l’intervalle de 0 à 1 et la courbe exacte de f(x) = x³ + x − 1', 'Placer f(0) = −1 sous l’axe et f(1) = 1 au-dessus', 'Colorer la bande des valeurs entre f(a) et f(b)', 'Le point parcourt la courbe et traverse l’axe en α ≈ 0,68', 'Stricte croissance : α est unique']}},
    {"id": 'math_croquis_carte_methodes', "title": 'Carte des méthodes de limites — quatre gestes', "subject": 'math', "keywords": ['carte méthodes limites', 'calcul direct factoriser conjugué terme dominant', 'asymptote continuité TVI', 'synthèse limites', 'méthode BAC limites'], "metadata": {'courseId': 'math_ch1_limits', 'chapter': 'Limites et continuité', 'lesson': 'Bilan de compétence', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Choisir une méthode à partir du diagnostic initial', 'Relier calcul de limite, géométrie et preuve d’existence'], 'llmIntents': ['dessiner la carte complète du chapitre limites', 'choisir entre factoriser conjugué dominant asymptote et TVI'], 'drawingSteps': ['Écrire lim f(x) au centre', 'Branche substitution : le point arrive sur f(a)', 'Branche F.I. : un trou à lever (factoriser, conjugué, terme dominant)', 'Branche interpréter : asymptotes x = a et y = L', 'Branche démontrer : continuité, TVI, monotonie']}},
    {"id": 'phys_ondes_mecaniques', "title": 'Ondes mécaniques progressives — propagation et retard', "subject": 'physics', "keywords": ['onde', 'mécanique', 'progressive', 'perturbation', 'propagation', 'retard', 'célérité', 'transversale', 'longitudinale', 'موجة', 'انتشار', 'corde', 'capteurs'], "metadata": {}},
    {"id": 'phys_dipole_rc', "title": 'Dipôle RC — Charge et décharge', "subject": 'physics', "keywords": ['rc', 'condensateur', 'charge', 'décharge', 'constante temps', 'tau', 'exponentielle', 'مكثف', 'ثنائي القطب'], "metadata": {}},
    {"id": 'phys_rlc', "title": 'Oscillations RLC série', "subject": 'physics', "keywords": ['rlc', 'oscillations', 'libres', 'amorties', 'pseudo-période', 'résonance', 'énergie', 'تذبذبات', 'حرة', 'رنين'], "metadata": {}},
    {"id": 'phys_newton', "title": 'Les trois lois de Newton', "subject": 'physics', "keywords": ['newton', 'lois', 'inertie', 'accélération', 'action réaction', 'force', 'قوانين نيوتن', 'مركز القصور', 'patineur', 'chariot', 'fusée'], "metadata": {}},
    {"id": 'phys_croquis_propagation_locale', "title": 'Propagation et mouvement local', "subject": 'physics', "keywords": ['onde mécanique progressive', 'onde sur une corde', 'perturbation corde', 'propagation sans transport de matière', 'mouvement local', 'impulsion', 'bouchon qui flotte'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Propagation, retard et célérité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=E79tE5gmdrk', 'sourceTeacher': 'Jihad El Goufifa', 'sourceVideoTitle': 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['09:30–12:00 · impulsion sur une corde et directions du mouvement'], 'learningObjectives': ['Distinguer propagation de la perturbation et mouvement local du milieu', 'Montrer l’absence de transport global de matière'], 'llmIntents': ['dessiner une impulsion qui se propage', 'expliquer ce qui bouge dans une onde mécanique'], 'drawingSteps': ['La main donne une secousse au bout de la corde', 'La bosse avance le long de la corde', 'La perle P monte puis redescend sur place', 'Le bouchon sur l’eau oscille sans avancer']}},
    {"id": 'phys_croquis_transversale_longitudinale', "title": 'Onde transversale ou longitudinale', "subject": 'physics', "keywords": ['onde transversale', 'onde longitudinale', 'corde ressort', 'compression dilatation', 'directions propagation perturbation', 'main corde ressort'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Propagation, retard et célérité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=E79tE5gmdrk', 'sourceTeacher': 'Jihad El Goufifa', 'sourceVideoTitle': 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['09:30–12:00 · corde transversale', '29:00–32:00 · ressort et compression longitudinale'], 'learningObjectives': ['Comparer direction de propagation et direction du mouvement local', 'Classer une onde mécanique'], 'llmIntents': ['comparer onde transversale et longitudinale', 'dessiner corde et ressort avec les directions'], 'drawingSteps': ['À gauche, la main secoue la corde de haut en bas', 'La perle monte et descend : ⟂ à la propagation', 'À droite, la main pousse le ressort', 'La compression avance ; la spire marquée avance et recule : ∥ à la propagation']}},
    {"id": 'phys_croquis_son_milieu', "title": 'Le son a besoin d’un milieu', "subject": 'physics', "keywords": ['son milieu matériel', 'cloche à vide', 'son dans le vide', 'diapason bille', 'onde sonore', 'pompe à vide', 'sonnette'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Propagation, retard et célérité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=E79tE5gmdrk', 'sourceTeacher': 'Jihad El Goufifa', 'sourceVideoTitle': 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['18:00–22:00 · sonnette sous cloche et diapason avec bille'], 'learningObjectives': ['Établir que le son est une onde mécanique', 'Relier vibration de la source et mise en mouvement du milieu'], 'llmIntents': ['dessiner l’expérience de la cloche à vide', 'dessiner le diapason et la bille'], 'drawingSteps': ['La sonnette sonne sous la cloche de verre', 'La pompe retire l’air : le manomètre descend', 'Le marteau frappe toujours mais le son faiblit', 'Le diapason vibre et repousse la bille']}},
    {"id": 'phys_croquis_superposition', "title": 'Croquis au crayon — Superposition de deux perturbations', "subject": 'physics', "keywords": ['superposition ondes', 'deux perturbations se croisent', 'interférence impulsions', 'ondes après croisement'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Propagation, retard et célérité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=E79tE5gmdrk', 'sourceTeacher': 'Jihad El Goufifa', 'sourceVideoTitle': 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['23:30–27:00 · approche, superposition puis séparation de deux impulsions'], 'learningObjectives': ['Appliquer le principe de superposition', 'Montrer que les perturbations poursuivent leur propagation après le croisement'], 'llmIntents': ['dessiner deux impulsions qui se croisent', 'expliquer la superposition algébrique'], 'drawingSteps': ['Tracer trois lignes temporelles', 'Dessiner les impulsions avant le croisement', 'Additionner les déformations au croisement', 'Replacer les impulsions après le croisement']}},
    {"id": 'phys_croquis_ressort_celerite', "title": 'Mesurer la célérité sur un ressort', "subject": 'physics', "keywords": ['ressort célérité', 'onde sur ressort', 'capteurs retard distance', 'mesure vitesse propagation', 'compression ressort', 'main pousse le ressort'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Propagation, retard et célérité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=E79tE5gmdrk', 'sourceTeacher': 'Jihad El Goufifa', 'sourceVideoTitle': 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['29:00–33:00 · ressort, règle et chronométrage de la propagation'], 'learningObjectives': ['Relier distance, retard et célérité', 'Identifier les grandeurs à mesurer expérimentalement'], 'llmIntents': ['dessiner le montage de mesure sur ressort', 'expliquer v égale d sur tau'], 'drawingSteps': ['La main pousse d’un coup le bout du ressort', 'La compression avance', 'Le capteur A s’allume à tA, le capteur B à tB', 'La règle donne AB ; τ = tB − tA ; v = AB / τ']}},
    {"id": 'phys_croquis_corde_poulie', "title": 'Croquis au crayon — Corde tendue par une masse', "subject": 'physics', "keywords": ['corde poulie masse', 'tension corde', 'célérité tension masse linéique', 'v racine T sur mu', 'poids Mg'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Propagation, retard et célérité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=E79tE5gmdrk', 'sourceTeacher': 'Jihad El Goufifa', 'sourceVideoTitle': 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['44:00–51:00 · corde de longueur L, poulie, masse et bilan des forces'], 'learningObjectives': ['Relier la célérité à la tension et à la masse linéique', 'Déduire la tension du poids de la masse suspendue'], 'llmIntents': ['dessiner corde poulie masse suspendue', 'expliquer l’effet de la tension sur la célérité'], 'drawingSteps': ['Tracer la corde et la poulie', 'Suspendre la masse M', 'Ajouter T et P', 'Écrire T voisin de Mg puis v égale racine de T sur mu']}},
    {"id": 'phys_croquis_retard', "title": 'Retard entre la source S et le point M', "subject": 'physics', "keywords": ['retard onde source point M', 'tau SM sur v', 'élongation yM yS', 'onde progressive relation temporelle', 'oscilloscope deux voies'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Propagation, retard et célérité', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'sourceUrl': 'https://www.youtube.com/watch?v=E79tE5gmdrk', 'sourceTeacher': 'Jihad El Goufifa', 'sourceVideoTitle': 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', 'auditStatus': 'video_reviewed', 'sourceTimecodes': ['56:00–58:20 · source S, point M, distance et retard temporel'], 'learningObjectives': ['Interpréter le retard comme une translation temporelle', 'Écrire τ égale SM sur v et yM de t égale yS de t moins τ'], 'llmIntents': ['dessiner le retard entre S et M', 'expliquer la relation yM(t)=yS(t−tau)'], 'drawingSteps': ['La main en S secoue la corde', 'La perle M refait le même mouvement plus tard', 'La règle donne SM', 'L’écran montre yS(t) puis yM(t), décalée de τ', 'τ = SM / v et yM(t) = yS(t − τ)']}},
    {"id": 'phys_croquis_deux_capteurs', "title": 'Deux capteurs sur une corde', "subject": 'physics', "keywords": ['deux capteurs onde', 'capteurs A B corde', 'distance retard célérité', 'AB 80 cm 20 ms', 'protocole onde', 'main agite la corde', 'cellule photoélectrique'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Retard et célérité — mesurer sans confondre', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Identifier d, tA et tB dans un montage', 'Convertir les unités avant le calcul de v'], 'llmIntents': ['dessiner deux capteurs sur une corde', 'poser un calcul de célérité à partir de AB et du retard'], 'drawingSteps': ['Une main agite le bout de la corde : une bosse part', 'Le capteur A s’allume à tA = 12 ms', 'Le capteur B s’allume à tB = 32 ms', 'La règle donne AB = 0,80 m', 'τ = 20 ms = 0,020 s puis v = 40 m·s⁻¹']}},
    {"id": 'phys_croquis_signaux_retard', "title": 'Décalage de deux signaux', "subject": 'physics', "keywords": ['signaux capteurs A B', 'signaux homologues', 'pics décalés retard', 'retard graphique', 'lecture graphique retard', 'points homologues', 'tA 1,5 tB 3,5', 'écran deux voies'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Méthode BAC — exploiter deux signaux', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Repérer deux points homologues sur des signaux', 'Lire τ puis calculer la célérité'], 'llmIntents': ['dessiner deux pics décalés', 'montrer comment lire un retard sur un graphe'], 'drawingSteps': ['La bosse passe sous le capteur A puis sous le capteur B', 'L’écran trace le signal de A puis celui de B', 'On projette les deux pics sur l’axe du temps', 'tA = 1,5 s et tB = 3,5 s donc τ = 2,0 s']}},
    {"id": 'phys_croquis_bilan_ondes', "title": 'Bilan des ondes mécaniques', "subject": 'physics', "keywords": ['bilan ondes mécaniques', 'carte onde propagation retard célérité', 'milieu énergie transversale longitudinale', 'synthèse chapitre ondes'], "metadata": {'courseId': 'phys_ch1_waves', 'chapter': 'Ondes mécaniques progressives', 'lesson': 'Bilan de compétence', 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'paletteId': 'bac-pencil-v1', 'auditStatus': 'curriculum_reviewed', 'learningObjectives': ['Relier définition, types et mesure d’une onde mécanique', 'Mobiliser τ et v avec les unités SI'], 'llmIntents': ['dessiner le bilan du chapitre des ondes', 'faire une carte propagation types retard célérité'], 'drawingSteps': ['Une corde secouée : onde transversale', 'Un ressort poussé : onde longitudinale', 'Un bouchon sur l’eau : l’énergie avance, pas la matière', 'Deux capteurs : τ = tB − tA puis v = d / τ']}},
    {"id": 'phys_croquis_eau_source', "title": 'Une perturbation à la surface de l’eau', "subject": 'physics', "keywords": ['eau', 'source', 'front circulaire', 'goutte', 'cuve à ondes', 'rides'], "metadata": {'drawingSteps': ['Une goutte tombe du compte-gouttes en S', 'Une ride circulaire s’étale à partir de S', 'Chaque goutte crée un nouveau front', 'La règle donne l’échelle : 10 cm']}},
    {"id": 'phys_croquis_dimensions', "title": 'Propagation en une, deux ou trois dimensions', "subject": 'physics', "keywords": ['dimension', '1D', '2D', '3D', 'corde', 'surface de l’eau', 'son dans l’air'], "metadata": {'drawingSteps': ['Corde : la bosse suit une ligne (1D)', 'Eau : les rides s’étalent dans un plan (2D)', 'Air : le son part dans tout le volume (3D)']}},
    {"id": 'phys_croquis_air_longitudinal', "title": 'Le son dans l’air : compressions et dilatations', "subject": 'physics', "keywords": ['son', 'air', 'longitudinale', 'compression', 'haut-parleur', 'dilatation', 'couches d’air'], "metadata": {'drawingSteps': ['La membrane du haut-parleur avance et recule', 'Les couches d’air se serrent (compression) puis s’écartent (dilatation)', 'Les compressions avancent : c’est le son', 'Le grain orange oscille sur place']}},
    {"id": 'phys_croquis_front_dates', "title": 'Mesurer la célérité entre deux photographies', "subject": 'physics', "keywords": ['célérité', 'front', 'distance', 'durée', 'photographies', 'chronophotographie', 'corde'], "metadata": {'drawingSteps': ['La bosse court le long de la corde', 'Photo à t₁ = 0,25 s : la bosse est en x₁', 'Photo à t₂ = 0,55 s : elle est en x₂', 'd = x₂ − x₁ = 0,60 m ; Δt = 0,30 s ; v = d / Δt = 2,0 m·s⁻¹']}},
    {"id": 'svt_glycolyse', "title": 'La Glycolyse — Dégradation du glucose', "subject": 'svt', "keywords": ['glycolyse', 'glucose', 'pyruvate', 'atp', 'cytoplasme', 'تحلل سكري', 'التحلل السكري', 'dégradation'], "metadata": {}},
    {"id": 'svt_respiration_cellulaire', "title": "Respiration cellulaire — vue d'ensemble", "subject": 'svt', "keywords": ['respiration', 'cellulaire', 'aérobie', 'mitochondrie', 'krebs', 'chaîne respiratoire', 'atp', 'oxygène', 'تنفس خلوي', 'السلسلة التنفسية', 'respiration cellulaire', 'glycolyse'], "metadata": {}},
    {"id": 'svt_fermentation', "title": 'Fermentation — voies anaérobies', "subject": 'svt', "keywords": ['fermentation', 'anaérobie', 'lactique', 'alcoolique', 'éthanol', 'sans oxygène', 'تخمر', 'comparaison', 'fermentation lactique', 'fermentation alcoolique', 'levure'], "metadata": {}},
    {"id": 'svt_muscle_sarcomere', "title": 'Structure du sarcomère — il se contracte', "subject": 'svt', "keywords": ['sarcomère', 'sarcomere', 'muscle', 'strié', 'actine', 'myosine', 'contraction', 'عضلة', 'بنية العضلة', 'bande A', 'bande I', 'zone H', 'strie Z', 'glissement des filaments'], "metadata": {}},
    {"id": 'svt_cellule_mitochondrie', "title": 'De la cellule à la mitochondrie', "subject": 'svt', "keywords": ['cellule', 'cellule eucaryote', 'cytoplasme', 'noyau', 'mitochondrie', 'respiration cellulaire', 'خلية', 'الميتوكندري', 'localisation', 'crêtes', 'matrice'], "metadata": {}},
    {"id": 'svt_mitochondrie_structure', "title": 'Structure de la mitochondrie — ultrastructure', "subject": 'svt', "keywords": ['mitochondrie', 'ultrastructure de la mitochondrie', 'crêtes mitochondriales', 'membrane interne', 'membrane externe', 'crêtes', 'matrice', 'espace intermembranaire', 'الميتوكندري', 'بنية الميتوكندري', 'sphères pédonculées', 'ATP synthase', 'ADN mitochondrial'], "metadata": {}},
    {"id": 'svt_chaine_respiratoire', "title": 'Chaîne respiratoire et Phosphorylation oxydative', "subject": 'svt', "keywords": ['chaîne respiratoire', 'phosphorylation oxydative', 'atp synthase', 'complexe', 'gradient', 'nadh', 'fadh2', 'السلسلة التنفسية', 'الفسفرة التأكسدية'], "metadata": {}},
    {"id": 'svt_cycle_krebs', "title": 'Cycle de Krebs — Détail des réactions', "subject": 'svt', "keywords": ['krebs', 'cycle', 'acétyl-coa', 'citrate', 'oxaloacétate', 'matrice', 'حلقة كريبس', 'دورة كريبس'], "metadata": {}},
    {"id": 'svt_fibre_musculaire', "title": 'Ultrastructure de la fibre musculaire striée', "subject": 'svt', "keywords": ['fibre musculaire', 'myofibrille', 'réticulum sarcoplasmique', 'tubule t', 'triade', 'ultrastructure', 'الألياف العضلية', 'بنية العضلة', 'sarcolemme', 'calcium', 'Ca2+'], "metadata": {}},
    {"id": 'svt_bilan_energetique', "title": 'Bilan énergétique — respiration et fermentation', "subject": 'svt', "keywords": ['bilan', 'énergétique', 'rendement', 'comparaison', 'respiration', 'fermentation', 'atp', 'حصيلة طاقية', 'مقارنة', 'bilan énergétique', 'rendement énergétique'], "metadata": {}},
    {"id": 'svt_cellule_vegetale', "title": 'La cellule végétale et ses organites', "subject": 'svt', "keywords": ['cellule végétale', 'paroi cellulosique', 'paroi', 'vacuole', 'chloroplaste', 'chlorophylle', 'photosynthèse', 'membrane plasmique', 'cytoplasme', 'organite', 'الخلية النباتية', 'الجدار السليلوزي', 'الفجوة', 'cyclose'], "metadata": {}},
    {"id": 'svt_croquis_cellule_mitochondrie', "title": 'De la cellule à la mitochondrie', "subject": 'svt', "keywords": ['cellule', 'mitochondrie', 'cellule mitochondrie', 'localisation mitochondrie', 'zoom mitochondrie', 'consommation matière organique', 'خلية', 'ميتوكندريا'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Localiser la mitochondrie dans une cellule eucaryote', 'Relier respiration cellulaire et mitochondrie'], 'llmIntents': ['dessiner une cellule avec ses mitochondries', 'faire un zoom cellule-mitochondrie', 'introduire le lieu de la respiration', 'montrer une membrane interne continue formant les crêtes'], 'drawingSteps': ['La cellule peinte : membrane, hyaloplasme, noyau', 'Ses mitochondries', 'Une mitochondrie agrandie : la membrane interne forme les crêtes', 'O₂ et glucose entrent, CO₂ et ATP sortent']}},
    {"id": 'svt_croquis_cellule_chloroplastes', "title": 'Cellule végétale éclairée — les chloroplastes', "subject": 'svt', "keywords": ['cellule végétale', 'chloroplaste', 'chloroplastes', 'lumière', 'photosynthèse', 'production matière organique', 'cyclose', 'خلية نباتية', 'بلاستيدة خضراء'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Localiser les chloroplastes dans une cellule végétale', 'Relier lumière, chloroplastes et production de matière organique'], 'llmIntents': ['dessiner une cellule végétale éclairée', 'montrer les chloroplastes sans surcharger le croquis', 'relier lumière et photosynthèse'], 'drawingSteps': ['La paroi et la membrane', 'La grande vacuole et le noyau repoussé', 'Les chloroplastes qui circulent, les mitochondries', 'La lumière arrive sur les chloroplastes ; O₂ est rejeté']}},
    {"id": 'svt_croquis_atp_adp', "title": 'Cycle ATP–ADP — la monnaie énergétique', "subject": 'svt', "keywords": ['ATP', 'ADP', 'cycle ATP ADP', 'hydrolyse ATP', 'phosphorylation ADP', 'couplage énergétique', 'monnaie énergétique', 'adénosine triphosphate', 'طاقة', 'أدينوزين ثلاثي الفوسفات'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Expliquer l’hydrolyse et la régénération de l’ATP', 'Relier voies cataboliques et activités cellulaires'], 'llmIntents': ['dessiner le cycle ATP-ADP', 'expliquer le couplage énergétique', 'montrer comment ATP est consommé puis régénéré'], 'drawingSteps': ['La molécule d’ATP : adénosine et trois phosphates', 'L’hydrolyse détache le 3e phosphate : l’énergie fait travailler le muscle', 'La respiration fournit l’énergie qui le rattache', 'Le cycle recommence sans cesse']}},
    {"id": 'svt_croquis_experience_levures', "title": 'Levures avec ou sans dioxygène — l’expérience', "subject": 'svt', "keywords": ['levures', 'expérience levures', 'levures avec sans O2', 'EXAO O2 CO2', 'respiration fermentation expérience', 'protocole expérimental', 'bioréacteur', 'sonde oxymétrique', 'خميرة', 'تنفس', 'تخمر'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Comparer respiration et fermentation à partir de mesures', 'Identifier variable, témoins et résultats attendus'], 'llmIntents': ['dessiner le protocole avec des levures', 'comparer une culture avec et sans dioxygène', 'préparer une lecture de courbes EXAO'], 'drawingSteps': ['Deux fioles identiques : levures + glucose, agitateur, sondes O₂ et CO₂', 'À gauche on fait buller de l’air, à droite la fiole est fermée', 'Les courbes ExAO s’inscrivent', 'À la loupe : mitochondries nombreuses ou rares ; le bilan en ATP']}},
    {"id": 'svt_croquis_glycolyse', "title": 'Bilan de la glycolyse — le glucose coupé en deux', "subject": 'svt', "keywords": ['glycolyse', 'bilan glycolyse', 'glucose pyruvate', '2 ATP nets', '2 NADH H+', 'cytoplasme', 'acide pyruvique', 'تحلل سكري'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Établir le bilan carboné et énergétique de la glycolyse', 'Localiser la glycolyse dans le cytoplasme'], 'llmIntents': ['dessiner le bilan de la glycolyse', 'montrer le passage glucose-pyruvate', 'expliquer les 2 ATP nets'], 'drawingSteps': ['Le glucose (6 carbones) dans le cytoplasme', '2 ATP sont investis', 'La chaîne se coupe : deux acides pyruviques (3 carbones)', '4 ATP formés et 2 NADH,H⁺ : gain net 2 ATP']}},
    {"id": 'svt_croquis_mitochondrie', "title": 'Ultrastructure de la mitochondrie', "subject": 'svt', "keywords": ['mitochondrie', 'croquis mitochondrie', 'ultrastructure mitochondrie', 'crêtes mitochondriales', 'membrane interne externe', 'matrice mitochondriale', 'espace intermembranaire', 'ميتوكندريا', 'بنية الميتوكندريا'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Identifier les compartiments mitochondriaux', 'Relier structure et étapes de la respiration'], 'llmIntents': ['dessiner une mitochondrie annotée', 'expliquer que les crêtes sont des replis de la membrane interne', 'localiser Krebs et chaîne respiratoire'], 'drawingSteps': ['La mitochondrie peinte : membrane externe', 'La membrane interne, un seul trait continu autour de la matrice', 'Ses replis : les crêtes', 'Nommer espace intermembranaire, crêtes et matrice', 'Localiser Krebs (matrice) et ATP synthase (crêtes)']}},
    {"id": 'svt_croquis_krebs', "title": 'Cycle de Krebs — la roue de la matrice', "subject": 'svt', "keywords": ['cycle de Krebs', 'Krebs', 'acétyl-CoA', 'matrice mitochondriale', 'NADH FADH2', 'décarboxylation', 'حلقة كريبس'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Établir le bilan du cycle de Krebs', 'Relier Krebs, CO₂ et transporteurs réduits'], 'llmIntents': ['dessiner le cycle de Krebs en croquis', 'faire le bilan de Krebs', 'montrer les transporteurs réduits'], 'drawingSteps': ['Zoom dans la matrice de la mitochondrie', 'L’acétyl-CoA entre dans le cycle qui tourne', 'Sortent CO₂, NADH,H⁺, FADH₂ et ATP', 'Deux tours par glucose']}},
    {"id": 'svt_croquis_chaine_respiratoire', "title": 'Chaîne respiratoire et ATP synthase — la membrane interne', "subject": 'svt', "keywords": ['chaîne respiratoire', 'membrane interne', 'gradient de protons', 'ATP synthase', 'phosphorylation oxydative', 'accepteur final O2', 'السلسلة التنفسية'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Expliquer le transfert des électrons jusqu’au dioxygène', 'Relier gradient de protons et synthèse d’ATP'], 'llmIntents': ['dessiner la chaîne respiratoire en croquis', 'expliquer le gradient H+', 'montrer l ATP synthase'], 'drawingSteps': ['La membrane interne de près : bicouche, protéines', 'NADH,H⁺ cède ses électrons, qui vont jusqu’à O₂', 'Les H⁺ pompés s’accumulent dans l’espace intermembranaire', 'Ils reviennent par l’ATP synthase : ADP + Pi → ATP']}},
    {"id": 'svt_croquis_respiration_fermentation', "title": 'Respiration ou fermentation — avec ou sans O₂', "subject": 'svt', "keywords": ['respiration fermentation', 'aérobie anaérobie', 'pyruvate', 'éthanol', 'lactate', 'carrefour métabolique', 'comparaison respiration fermentation', 'تنفس', 'تخمر'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Comparer respiration et fermentation', 'Identifier le devenir du pyruvate selon la présence de O₂'], 'llmIntents': ['dessiner respiration versus fermentation', 'faire un carrefour du pyruvate', 'comparer rendement aérobie anaérobie'], 'drawingSteps': ['La glycolyse commune : le glucose coupé en deux acides pyruviques', 'Avec O₂ : la mitochondrie respire', 'Sans O₂ : la levure fermente (éthanol + CO₂), le muscle produit de l’acide lactique', 'Comparer les rendements en ATP']}},
    {"id": 'svt_croquis_bilan_respiration', "title": 'Bilan de la respiration cellulaire — dans la cellule', "subject": 'svt', "keywords": ['bilan respiration', 'respiration cellulaire', 'équation respiration', 'glucose O2 CO2 H2O', 'ATP chaleur', 'تنفس خلوي'], "metadata": {'courseId': 'svt_ch1_energy', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Libération de l'énergie emmagasinée dans la matière organique", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Établir le bilan global de la respiration', 'Localiser les étapes de la respiration'], 'llmIntents': ['dessiner le bilan de la respiration', 'écrire l équation de la respiration', 'localiser glycolyse Krebs chaîne'], 'drawingSteps': ['La cellule peinte et sa mitochondrie', 'Le glucose entre et se coupe dans le cytoplasme (glycolyse)', 'L’acide pyruvique entre dans la mitochondrie (Krebs, chaîne respiratoire) ; O₂ entre', 'CO₂, H₂O, ATP et chaleur sortent : l’équation bilan']}},
    {"id": 'svt_croquis_hierarchie_muscle', "title": 'Du muscle au sarcomère — le bras qui soulève', "subject": 'svt', "keywords": ['muscle', 'myofibrille', 'sarcomère', 'organisation hiérarchique du muscle', 'zoom du muscle au sarcomère', 'biceps', 'bras haltère', 'عضلة', 'لييف عضلي'], "metadata": {'courseId': 'svt_ch1_muscle', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Rôle du muscle strié squelettique dans la conversion de l'énergie", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Décrire les niveaux d’organisation du muscle strié', 'Relier fibre, myofibrille et sarcomère'], 'llmIntents': ['dessiner du muscle au sarcomère', 'faire les niveaux d organisation du muscle', 'montrer fibre myofibrille sarcomère', 'montrer un biceps qui se contracte'], 'drawingSteps': ['Un bras soulève un haltère : le biceps se contracte', 'Une fibre musculaire extraite du biceps', 'Une myofibrille et ses sarcomères', 'Le sarcomère agrandi entre deux stries Z : les filaments glissent']}},
    {"id": 'svt_croquis_myogrammes', "title": 'Secousse, fusion incomplète et tétanos — le myographe', "subject": 'svt', "keywords": ['muscle', 'myogramme', 'secousse musculaire', 'sommation', 'tétanos incomplet', 'tétanos complet', 'fréquence stimulation', 'myographe', 'cylindre enregistreur', 'fusion incomplète', 'tétanos parfait', 'تقلص عضلي'], "metadata": {'courseId': 'svt_ch1_muscle', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Rôle du muscle strié squelettique dans la conversion de l'énergie", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Analyser une secousse, une sommation et un tétanos'], 'llmIntents': ['dessiner les myogrammes', 'comparer secousse sommation tetanos', 'montrer un myographe qui enregistre'], 'drawingSteps': ['Le myographe : muscle de grenouille, stimulateur, levier, cylindre qui tourne', 'Une stimulation isolée : une secousse', 'Des stimulations rapprochées : fusion incomplète', 'Des stimulations très rapprochées : tétanos parfait']}},
    {"id": 'svt_croquis_cycle_actomyosine', "title": 'Cycle actine–myosine et ATP — la tête qui pivote', "subject": 'svt', "keywords": ['muscle', 'actine myosine', 'cycle ponts', 'ATP contraction', 'Ca2+', 'pivotement myosine', 'détachement', 'tête de myosine', 'glissement des filaments', 'تقلص', 'ATP عضلة'], "metadata": {'courseId': 'svt_ch1_muscle', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Rôle du muscle strié squelettique dans la conversion de l'énergie", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Expliquer le cycle des ponts actine–myosine et le rôle de l’ATP'], 'llmIntents': ['dessiner le cycle actomyosine', 'montrer role ATP contraction', 'animer la tete de myosine qui pivote'], 'drawingSteps': ['Le filament fin d’actine et le filament épais de myosine', 'Ca²⁺ libère les sites : la tête se fixe', 'Le pivotement fait glisser l’actine', 'Un ATP détache la tête ; son hydrolyse la réarme']}},
    {"id": 'svt_croquis_chaleurs_muscle', "title": 'Chaleurs du muscle — la pile thermoélectrique', "subject": 'svt', "keywords": ['chaleur musculaire', 'chaleur initiale', 'chaleur retardée', 'myogramme chaleur', 'O2 récupération', 'glycogène lactate', 'phénomènes chimiques contraction', 'thermopile', 'galvanomètre'], "metadata": {'courseId': 'svt_ch1_muscle', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Rôle du muscle strié squelettique dans la conversion de l'énergie", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Exploiter les phénomènes thermiques et chimiques associés à la contraction'], 'llmIntents': ['dessiner chaleur initiale et retardée', 'relier myogramme chaleur oxygen', 'montrer la mesure de la chaleur du muscle'], 'drawingSteps': ['Le muscle contre une pile thermoélectrique reliée à un galvanomètre', 'La secousse et la chaleur initiale, pendant la contraction et le relâchement', 'La chaleur retardée, pendant la récupération', 'O₂ consommé : l’ATP est régénéré']}},
    {"id": 'svt_croquis_filieres_muscle', "title": 'Filières de régénération de l’ATP — trois coureurs', "subject": 'svt', "keywords": ['filières énergétiques', 'phosphocréatine', 'glycolyse anaérobie', 'respiration aérobie', 'effort bref intense prolongé', 'ATP muscle', 'sprint', 'marathon', '400 m'], "metadata": {'courseId': 'svt_ch1_muscle', 'chapter': "Consommation de la matière organique et libération de l'énergie", 'lesson': "Rôle du muscle strié squelettique dans la conversion de l'énergie", 'visualStyle': 'pencil', 'resourceRole': 'teacher_sketch', 'learningObjectives': ['Identifier la filière de régénération de l’ATP selon l’effort'], 'llmIntents': ['dessiner les filieres du muscle', 'comparer effort bref intense prolonge', 'sprinteur marathonien filiere'], 'drawingSteps': ['Trois coureurs : sprint de 10 s, 400 m d’une minute, marathon de deux heures', 'Sous chacun, la filière qui régénère son ATP', 'La réserve de chaque filière : petite, moyenne, énorme', 'La flèche de la durée de l’effort']}},
    {"id": 'svt_subduction', "title": "Subduction — Plongement d'une plaque océanique", "subject": 'svt', "keywords": ['subduction', 'plaque plongeante', 'plaque océanique', 'fosse', 'volcanisme', 'arc volcanique', 'fusion partielle', 'déshydratation', 'métamorphisme', 'الغوص', 'صفيحة', 'volcan', 'magma', 'schiste bleu', 'éclogite'], "metadata": {}},
    {"id": 'svt_dorsale_accretion', "title": 'Dorsale océanique — Accrétion et expansion océanique', "subject": 'svt', "keywords": ['dorsale', 'accrétion', 'expansion océanique', 'expansion des fonds', 'plancher océanique', 'rift', 'basalte', 'gabbro', 'chambre magmatique', 'anomalies magnétiques', 'asthénosphère', 'الظهرة المحيطية', 'التوسع المحيطي', 'fumeur noir', 'basaltes en coussins'], "metadata": {}},
    {"id": 'svt_metamorphisme', "title": 'Métamorphisme — Faciès et gradients (subduction / collision)', "subject": 'svt', "keywords": ['métamorphisme', 'faciès métamorphique', 'schistes verts', 'schistes bleus', 'éclogite', 'glaucophane', 'grenat', 'jadéite', 'gradient métamorphique', 'pression température', 'التحول', 'التحول الصخري', 'chlorite', 'diagramme P-T'], "metadata": {}},
    {"id": 'svt_chaine_montagnes', "title": 'Chaîne de montagnes — Collision continentale', "subject": 'svt', "keywords": ['chaîne de montagnes', 'collision', 'collision continentale', 'orogenèse', 'racine crustale', 'nappe de charriage', 'pli', 'faille inverse', 'ophiolite', 'suture', 'moho', 'raccourcissement', 'سلسلة جبلية', 'التصادم القاري', 'montagne', 'Himalaya'], "metadata": {}},
    {"id": 'svt_adn_structure', "title": "Structure de l'ADN — Double hélice", "subject": 'svt', "keywords": ['adn', 'double hélice', 'nucléotide', 'base azotée', 'watson', 'crick', 'complémentarité', 'الحمض النووي', 'بنية', 'désoxyribose', 'phosphate', 'liaison hydrogène', 'brins antiparallèles', 'chromosome'], "metadata": {}},
    {"id": 'svt_mitose', "title": 'La Mitose — Division cellulaire conservatrice', "subject": 'svt', "keywords": ['mitose', 'division', 'prophase', 'métaphase', 'anaphase', 'télophase', 'chromosome', 'انقسام غير مباشر', 'chromatide', 'centromère', 'fuseau', 'plaque équatoriale', 'cytocinèse', 'cellules filles'], "metadata": {}},
    {"id": 'svt_transcription_traduction', "title": 'Expression génétique — Transcription et Traduction', "subject": 'svt', "keywords": ['transcription', 'traduction', 'arnm', 'protéine', 'ribosome', 'codon', 'code génétique', 'codon initiateur', 'codon stop', 'acide aminé', 'استنساخ', 'ترجمة', 'expression', 'ARN polymérase', 'ARNt', 'anticodon', 'pore nucléaire'], "metadata": {}},
]

SCHEMA_IDS: frozenset[str] = frozenset(entry["id"] for entry in SCHEMA_CATALOG)


@lru_cache(maxsize=None)
def _motif(mot: str) -> re.Pattern:
    """Un mot-clé ne compte que s'il est un MOT, pas une suite de lettres.

    Cherché en simple sous-chaîne, `exp` se trouve dans « expansion » et `ln`
    dans une dizaine de mots : un cours sur la dorsale océanique se voyait
    proposer le schéma des fonctions exponentielles. Les bornes règlent le
    problème pour le français comme pour l'arabe, les bornes de mot étant
    unicode.

    Le pluriel reste admis (`s` ou `x` final) : un cours parle des
    « myofibrilles » et des « crêtes », le mot-clé est au singulier, et
    l'exiger à la lettre faisait manquer le bon schéma.
    """
    return re.compile(rf"(?<!\w){re.escape(_sans_accents(mot))}[sx]?(?!\w)", re.UNICODE)


#: Les caracteres que deux claviers ecrivent differemment pour la MEME chose.
#:
#: Un mot-cle recopie depuis un manuel porte l'apostrophe typographique
#: (« energie d’activation ») ; l'eleve, lui, tape celle du clavier
#: (« energie d'activation »). `re.escape` compare des caracteres : les deux
#: ne se rencontraient jamais, et la scene animee de l'energie d'activation
#: restait introuvable pour la question qui la nomme mot pour mot.
_PONCTUATION_EQUIVALENTE = str.maketrans({
    "’": "'", "‘": "'", "ʼ": "'", "`": "'", "´": "'",
    "‑": "-", "–": "-", "—": "-",
})


def _sans_accents(texte: str) -> str:
    """Un eleve tape « accretion » : le mot-cle accentue doit quand meme repondre."""
    plie = unicodedata.normalize("NFKD", (texte or "").lower())
    plie = "".join(c for c in plie if not unicodedata.combining(c))
    return plie.translate(_PONCTUATION_EQUIVALENTE)


#: Les sigles du programme : trop courts pour le seuil de six lettres, et
#: pourtant les mots les plus distinctifs de leur chapitre. « ATP » ne designe
#: rien d'autre que l'ATP. Sans cette liste, « c'est quoi l'ATP ? » ne valait
#: qu'un point : ni le croquis ATP-ADP, ni la scene du cycle ne sortaient, et
#: l'eleve recevait de la prose sur la notion la plus dessinee du chapitre.
_SIGLES = {
    "adn", "arn", "arnm", "arnt", "atp", "adp", "amp", "nad", "nadh", "fad",
    "fadh", "co2", "o2", "h2o", "ph", "pka", "pke", "exao", "rc", "rlc",
    "tvi", "fem", "cog", "svt",
}


_MOTS_GENERIQUES = {
    "reaction", "structure", "cycle", "energie", "bilan", "comparaison", "courbe",
    "fonction", "cellule", "muscle", "mouvement", "mecanique", "onde", "oscillation",
    "force", "tableau", "schema", "equilibre", "complexe", "arithmetique", "division",
    # « variation » est un mot-cle de la DERIVATION, et un mot francais partout
    # ailleurs. Seul, il valait deux points : « la variation de la pression
    # arterielle » — une courbe de SVT — se voyait proposer le schema de
    # derivation. Une vraie lecon de derivation dit « derivee » ou
    # « derivation », et garde donc son schema.
    "variation",
}


def _poids_mot_cle(mot: str) -> int:
    """Une notion distinctive seule doit suffire, un mot de chapitre non.

    « mitose », « électrolyse » ou « sarcomère » désignent sans ambiguïté une
    figure et valent deux points. « structure » ou « énergie » restent à un
    point pour ne jamais imposer un schéma sur une simple coïncidence.
    """
    normalise = _sans_accents(mot.strip())
    if " " in normalise:
        return 3
    if normalise in _SIGLES:
        return 2
    if len(normalise) >= 6 and normalise not in _MOTS_GENERIQUES:
        return 2
    return 1


#: Les terminaisons qui separent deux formes du MEME mot, de la plus longue a
#: la plus courte. Elles ne font pas une analyse morphologique : elles couvrent
#: le seul ecart qu'on observe entre un mot-cle et une question d'eleve — le
#: nom dans le catalogue (« contraction », « glissement », « propagation »), le
#: verbe dans la bouche de l'eleve (« se contracte », « glisse », « se
#: propage »).
_TERMINAISONS = (
    "ations", "ation", "ements", "ement", "ions", "ion", "ees", "ee", "es",
    "er", "ez", "e", "s", "x",
)


def _racine(mot: str) -> str:
    """La racine d'un mot, ou le mot lui-meme quand la couper l'appauvrirait.

    Le plancher de cinq lettres est ce qui empeche la famille de mots de
    devenir un rapprochement au jugé : « onde » se reduirait a « ond », qui
    touche « onduler » et « ondee » ; « force » a « forc », qui touche
    « forcement ». Ces racines-la sont laissees entieres.
    """
    for terminaison in _TERMINAISONS:
        if mot.endswith(terminaison) and len(mot) - len(terminaison) >= 5:
            return mot[: -len(terminaison)]
    return mot


def racines_du_contexte(contexte_plie: str) -> frozenset[str]:
    """Les racines de tous les mots d'un contexte deja plie."""
    return frozenset(_racine(mot) for mot in re.findall(r"[a-z0-9]+", contexte_plie))


def mot_cle_de_la_famille(mot: str, racines: frozenset[str]) -> bool:
    """Ce mot-cle est-il une autre forme d'un mot de la question ?

    Reserve aux mots-cles d'UN SEUL mot. Sur un mot-cle compose, comparer des
    racines sans tenir compte de l'ordre reviendrait a rapprocher « bilan des
    forces » et « bilan energetique » : deux figures sans rapport.
    """
    nu = _sans_accents(mot.strip())
    if not nu or " " in nu:
        return False
    return _racine(nu) in racines


# ── Surface publique du rapprochement ─────────────────────────────
#
# Le catalogue des schémas n'est pas la seule bibliothèque à rapprocher d'une
# phrase d'élève : les scènes animées et les modèles 3D ont eux aussi des
# mots-clés, et il n'y a aucune raison qu'ils soient comparés autrement. Les
# trois fonctions ci-dessous exposent la MÊME mécanique — repli sans accents,
# bornes de mot, pondération — pour que `visual_shortlist` n'en réécrive pas
# une seconde, forcément divergente.


def plier(texte: str) -> str:
    """La forme comparable d'un texte : minuscules, sans accents."""
    return _sans_accents(texte or "")


def mot_cle_present(mot: str, contexte_plie: str) -> bool:
    """Le mot-clé apparaît-il comme MOT dans un contexte déjà plié ?"""
    return bool(_motif(mot).search(contexte_plie))


def poids_mot_cle(mot: str) -> int:
    """Ce que vaut ce mot-clé : 3 s'il est composé, 2 s'il est distinctif, 1 sinon."""
    return _poids_mot_cle(mot)


def _rapprochements(context: str) -> list[tuple[int, int, str]]:
    """Tous les schémas touchés par le contexte, du meilleur au moins bon.

    Le tri est STABLE : à score et précision égaux, l'ordre du catalogue
    tranche, exactement comme le faisait la comparaison stricte d'origine.
    """
    contexte = _sans_accents(context or "")
    if not contexte.strip():
        return []

    racines = racines_du_contexte(contexte)
    trouvailles: list[tuple[int, int, str]] = []
    for entry in SCHEMA_CATALOG:
        trouves = [mot for mot in entry["keywords"] if _motif(mot).search(contexte)]
        # Le mot-clé dit « contraction », l'élève écrit « le muscle se
        # contracte » : c'est le même mot, et le rapprochement le manquait.
        # Une famille de mots vaut UN point, jamais les deux d'une
        # correspondance exacte — elle complète un rapprochement, elle ne le
        # fabrique pas à elle seule quand le mot-clé est générique.
        familles = [
            mot for mot in entry["keywords"]
            if mot not in trouves and mot_cle_de_la_famille(mot, racines)
        ]
        if not trouves and not familles:
            continue
        score = sum(_poids_mot_cle(mot) for mot in trouves) + len(familles)
        # À score égal, le mot-clé le plus long tranche : « fibre musculaire »
        # l'emporte sur « muscle », qui désigne le chapitre et non la figure.
        precision = max(len(mot) for mot in (trouves or familles))
        trouvailles.append((score, precision, entry["id"]))
    trouvailles.sort(key=lambda item: (item[0], item[1]), reverse=True)
    return trouvailles


def match_schema(context: str) -> tuple[str | None, int]:
    """Le schéma de la bibliothèque qui colle le mieux au contexte, et son score.

    Un mot-clé en PLUSIEURS mots pèse double : « fibre musculaire » désigne un
    schéma, « muscle » désigne un chapitre entier. Sans cette pondération, un
    cours sur la fibre musculaire se voyait proposer le sarcomère, les deux
    étant à égalité sur des mots génériques.

    Les appelants décident du seuil : rapprocher n'est pas afficher.
    """
    trouvailles = _rapprochements(context)
    if not trouvailles:
        return None, 0
    score, _, schema_id = trouvailles[0]
    return schema_id, score


def classer_schemas(context: str, limite: int = 8) -> list[tuple[str, int]]:
    """Le classement complet, et pas seulement son vainqueur.

    Un seul identifiant ne suffit plus depuis que la bibliothèque contient DEUX
    versions de la même notion : le schéma de référence, détaillé, et le
    croquis au crayon que le professeur trace au tableau. Choisir entre les
    deux dépend de ce que l'élève demande, pas du score — il faut donc les voir
    tous les deux.
    """
    return [(schema_id, score) for score, _, schema_id in _rapprochements(context)[:limite]]


def schema_entry(schema_id: str) -> dict | None:
    for entry in SCHEMA_CATALOG:
        if entry["id"] == schema_id:
            return entry
    return None


def est_croquis(schema_id: str) -> bool:
    """Ce schéma est-il la version « craie au tableau » de la notion ?"""
    entry = schema_entry(schema_id)
    if not entry:
        return False
    return (entry.get("metadata") or {}).get("resourceRole") == "teacher_sketch"


def schema_title(schema_id: str) -> str:
    entry = schema_entry(schema_id)
    return entry["title"] if entry else ""


SCHEMA_CATALOG_PROMPT = """[SCHÉMAS SVG DISPONIBLES — 79 identifiants]
Ces schémas sont déjà dessinés, animés et annotés. Les afficher coûte moins
cher et rend mieux qu'un dessin improvisé : si l'un d'eux couvre la notion,
c'est LUI qu'on affiche, dans TOUS les modes (cours, exercice, examen,
question libre).
Les ressources marquées CROQUIS CRAYON LIVE BOARD sont les versions simples
qu'un professeur peut tracer au tableau. Si l'élève dit « dessine »,
« croquis », « schématise » ou « au tableau », préfère la version CROQUIS de
la notion ; pour une consultation détaillée sans demande de dessin, garde le
schéma de référence.
Format : <schema>identifiant</schema> — ou l'action `show_schema`.
N'INVENTE JAMAIS un identifiant : s'il n'est pas dans cette liste, il n'existe
pas, et l'élève ne voit rien.

  SVT :
    svt_glycolyse — La Glycolyse — Dégradation du glucose
    svt_respiration_cellulaire — Respiration cellulaire — vue d'ensemble
    svt_fermentation — Fermentation — voies anaérobies
    svt_muscle_sarcomere — Structure du sarcomère — il se contracte
    svt_cellule_mitochondrie — De la cellule à la mitochondrie
    svt_mitochondrie_structure — Structure de la mitochondrie — ultrastructure
    svt_chaine_respiratoire — Chaîne respiratoire et Phosphorylation oxydative
    svt_cycle_krebs — Cycle de Krebs — Détail des réactions
    svt_fibre_musculaire — Ultrastructure de la fibre musculaire striée
    svt_bilan_energetique — Bilan énergétique — respiration et fermentation
    svt_cellule_vegetale — La cellule végétale et ses organites
    svt_croquis_cellule_mitochondrie — De la cellule à la mitochondrie [CROQUIS CRAYON LIVE BOARD — dessiner une cellule avec ses mitochondries; faire un zoom cellule-mitochondrie]
    svt_croquis_cellule_chloroplastes — Cellule végétale éclairée — les chloroplastes [CROQUIS CRAYON LIVE BOARD — dessiner une cellule végétale éclairée; montrer les chloroplastes sans surcharger le croquis]
    svt_croquis_atp_adp — Cycle ATP–ADP — la monnaie énergétique [CROQUIS CRAYON LIVE BOARD — dessiner le cycle ATP-ADP; expliquer le couplage énergétique]
    svt_croquis_experience_levures — Levures avec ou sans dioxygène — l’expérience [CROQUIS CRAYON LIVE BOARD — dessiner le protocole avec des levures; comparer une culture avec et sans dioxygène]
    svt_croquis_glycolyse — Bilan de la glycolyse — le glucose coupé en deux [CROQUIS CRAYON LIVE BOARD — dessiner le bilan de la glycolyse; montrer le passage glucose-pyruvate]
    svt_croquis_mitochondrie — Ultrastructure de la mitochondrie [CROQUIS CRAYON LIVE BOARD — dessiner une mitochondrie annotée; expliquer que les crêtes sont des replis de la membrane interne]
    svt_croquis_krebs — Cycle de Krebs — la roue de la matrice [CROQUIS CRAYON LIVE BOARD — dessiner le cycle de Krebs en croquis; faire le bilan de Krebs]
    svt_croquis_chaine_respiratoire — Chaîne respiratoire et ATP synthase — la membrane interne [CROQUIS CRAYON LIVE BOARD — dessiner la chaîne respiratoire en croquis; expliquer le gradient H+]
    svt_croquis_respiration_fermentation — Respiration ou fermentation — avec ou sans O₂ [CROQUIS CRAYON LIVE BOARD — dessiner respiration versus fermentation; faire un carrefour du pyruvate]
    svt_croquis_bilan_respiration — Bilan de la respiration cellulaire — dans la cellule [CROQUIS CRAYON LIVE BOARD — dessiner le bilan de la respiration; écrire l équation de la respiration]
    svt_croquis_hierarchie_muscle — Du muscle au sarcomère — le bras qui soulève [CROQUIS CRAYON LIVE BOARD — dessiner du muscle au sarcomère; faire les niveaux d organisation du muscle]
    svt_croquis_myogrammes — Secousse, fusion incomplète et tétanos — le myographe [CROQUIS CRAYON LIVE BOARD — dessiner les myogrammes; comparer secousse sommation tetanos]
    svt_croquis_cycle_actomyosine — Cycle actine–myosine et ATP — la tête qui pivote [CROQUIS CRAYON LIVE BOARD — dessiner le cycle actomyosine; montrer role ATP contraction]
    svt_croquis_chaleurs_muscle — Chaleurs du muscle — la pile thermoélectrique [CROQUIS CRAYON LIVE BOARD — dessiner chaleur initiale et retardée; relier myogramme chaleur oxygen]
    svt_croquis_filieres_muscle — Filières de régénération de l’ATP — trois coureurs [CROQUIS CRAYON LIVE BOARD — dessiner les filieres du muscle; comparer effort bref intense prolonge]
    svt_subduction — Subduction — Plongement d'une plaque océanique
    svt_dorsale_accretion — Dorsale océanique — Accrétion et expansion océanique
    svt_metamorphisme — Métamorphisme — Faciès et gradients (subduction / collision)
    svt_chaine_montagnes — Chaîne de montagnes — Collision continentale
    svt_adn_structure — Structure de l'ADN — Double hélice
    svt_mitose — La Mitose — Division cellulaire conservatrice
    svt_transcription_traduction — Expression génétique — Transcription et Traduction
  PHYSIQUE :
    phys_ondes_mecaniques — Ondes mécaniques progressives — propagation et retard
    phys_dipole_rc — Dipôle RC — Charge et décharge
    phys_rlc — Oscillations RLC série
    phys_newton — Les trois lois de Newton
    phys_croquis_propagation_locale — Propagation et mouvement local [CROQUIS CRAYON LIVE BOARD — dessiner une impulsion qui se propage; expliquer ce qui bouge dans une onde mécanique]
    phys_croquis_transversale_longitudinale — Onde transversale ou longitudinale [CROQUIS CRAYON LIVE BOARD — comparer onde transversale et longitudinale; dessiner corde et ressort avec les directions]
    phys_croquis_son_milieu — Le son a besoin d’un milieu [CROQUIS CRAYON LIVE BOARD — dessiner l’expérience de la cloche à vide; dessiner le diapason et la bille]
    phys_croquis_superposition — Croquis au crayon — Superposition de deux perturbations [CROQUIS CRAYON LIVE BOARD — dessiner deux impulsions qui se croisent; expliquer la superposition algébrique]
    phys_croquis_ressort_celerite — Mesurer la célérité sur un ressort [CROQUIS CRAYON LIVE BOARD — dessiner le montage de mesure sur ressort; expliquer v égale d sur tau]
    phys_croquis_corde_poulie — Croquis au crayon — Corde tendue par une masse [CROQUIS CRAYON LIVE BOARD — dessiner corde poulie masse suspendue; expliquer l’effet de la tension sur la célérité]
    phys_croquis_retard — Retard entre la source S et le point M [CROQUIS CRAYON LIVE BOARD — dessiner le retard entre S et M; expliquer la relation yM(t)=yS(t−tau)]
    phys_croquis_deux_capteurs — Deux capteurs sur une corde [CROQUIS CRAYON LIVE BOARD — dessiner deux capteurs sur une corde; poser un calcul de célérité à partir de AB et du retard]
    phys_croquis_signaux_retard — Décalage de deux signaux [CROQUIS CRAYON LIVE BOARD — dessiner deux pics décalés; montrer comment lire un retard sur un graphe]
    phys_croquis_bilan_ondes — Bilan des ondes mécaniques [CROQUIS CRAYON LIVE BOARD — dessiner le bilan du chapitre des ondes; faire une carte propagation types retard célérité]
    phys_croquis_eau_source — Une perturbation à la surface de l’eau
    phys_croquis_dimensions — Propagation en une, deux ou trois dimensions
    phys_croquis_air_longitudinal — Le son dans l’air : compressions et dilatations
    phys_croquis_front_dates — Mesurer la célérité entre deux photographies
  CHIMIE :
    chem_cinetique — Transformations lentes et rapides — facteurs cinétiques
    chem_radioactivite — Radioactivité — Décroissance radioactive
    chem_acides_bases — Acides et bases — Équilibres en solution aqueuse
    chem_piles_electrolyse — Piles électrochimiques et électrolyse
    chem_esterification — Estérification et hydrolyse
    chem_croquis_carte_cinetique — Carte des transformations rapides et lentes [CROQUIS CRAYON LIVE BOARD — dessiner la carte rapide lente; résumer les facteurs cinétiques du cours]
    chem_croquis_transfert_electrons — Transfert d’électrons en oxydoréduction — zinc dans le sulfate de cuivre [CROQUIS CRAYON LIVE BOARD — dessiner le transfert d’électrons; rappeler oxydant et réducteur avant la cinétique]
    chem_croquis_duree_transformation — Durée d’une transformation chimique [CROQUIS CRAYON LIVE BOARD — dessiner une courbe cinétique vers un plateau; expliquer la durée delta t]
    chem_croquis_facteurs_controles — Comparer deux concentrations à même température [CROQUIS CRAYON LIVE BOARD — dessiner deux béchers pour comparer la température; dessiner une expérience sur la concentration]
    chem_croquis_trois_bechers — Trois béchers à températures différentes [CROQUIS CRAYON LIVE BOARD — dessiner trois béchers froid tempéré chaud; faire prédire l’intensité du dégagement gazeux]
    chem_croquis_indices_macroscopiques — Indices macroscopiques d’une transformation [CROQUIS CRAYON LIVE BOARD — dessiner les indices d’une transformation chimique; choisir entre couleur gaz pH et conductivité]
    chem_croquis_quatre_facteurs — Les quatre facteurs cinétiques [CROQUIS CRAYON LIVE BOARD — dessiner les quatre facteurs cinétiques; expliquer chocs fréquents surface et catalyse]
    chem_croquis_catalyseur — Ce que change un catalyseur [CROQUIS CRAYON LIVE BOARD — dessiner le profil énergétique avec et sans catalyseur; expliquer catalyseur régénéré et même quantité finale]
    chem_croquis_surface_contact — Comprimé entier ou réduit en poudre [CROQUIS CRAYON LIVE BOARD — dessiner comprimé entier contre poudre; expliquer l’effet de la surface de contact]
    chem_croquis_courbes_facteur — Deux cinétiques, même état final [CROQUIS CRAYON LIVE BOARD — dessiner deux courbes rapide et lente; expliquer même état final mais durées différentes]
  MATHS :
    math_limites — Limites et continuité — asymptotes, gendarmes
    math_derivation — Dérivation — la tangente qui glisse et le signe de f′
    math_exp_ln — Fonctions exponentielle et logarithme
    math_suites — Suites numériques — terme après terme
    math_integrales — Intégration — Primitives et calcul d'aires
    math_probabilites — Probabilités — urne, dé, pièce, loi binomiale
    math_croquis_formes_indeterminees — Les quatre formes indéterminées — quatre limites différentes [CROQUIS CRAYON LIVE BOARD — dessiner la carte des formes indéterminées; rappeler les quatre FI en limites]
    math_croquis_boite_factorisation — Factoriser — a² − b² construit, racines d’un polynôme [CROQUIS CRAYON LIVE BOARD — dessiner la boîte des identités remarquables; montrer les factorisations utiles pour une limite]
    math_croquis_strategie_fi — Lever 0/0 — remplacer, factoriser, simplifier [CROQUIS CRAYON LIVE BOARD — dessiner l’algorithme pour lever zéro sur zéro; résoudre graphiquement la méthode factoriser simplifier remplacer]
    math_croquis_trou_limite — Un trou, mais une limite finie [CROQUIS CRAYON LIVE BOARD — dessiner une droite avec un trou; expliquer pourquoi la limite existe même si f de a n’existe pas]
    math_croquis_asymptotes — Croquis au crayon — Asymptotes verticale et horizontale [CROQUIS CRAYON LIVE BOARD — dessiner asymptote verticale et horizontale; expliquer x égale a contre y égale L]
    math_croquis_tvi — Théorème des valeurs intermédiaires — le point traverse l’axe [CROQUIS CRAYON LIVE BOARD — dessiner le TVI avec changement de signe; expliquer existence puis unicité d’une racine]
    math_croquis_carte_methodes — Carte des méthodes de limites — quatre gestes [CROQUIS CRAYON LIVE BOARD — dessiner la carte complète du chapitre limites; choisir entre factoriser conjugué dominant asymptote et TVI]
"""
