# Rapport — cours /TCF « Équilibre d'un corps solide soumis à deux forces : applications » (`tc_phys_equilibre_deux_forces`)

29 novembre 2026, session cloud, branche `claude/gracious-gauss-aowbfo` (rien sur `main`, aucun déploiement, aucune voix générée).

## Source

Le livre PDF du Tronc Commun n'est pas dans le dépôt (seul son résumé `docs/tcf/CONTENU_LIVRE.md`, qui ne couvre pas ce
chapitre). Le cours suit le programme TCSF du chapitre (conditions d'équilibre ; applications : fil et centre de gravité,
ressort et loi de Hooke, poussée d'Archimède, réaction d'un plan et frottement). **À relire par l'utilisateur contre son
livre** : un exemple ou un ordre différent du livre se change dans `scripts/tcf/eq_donnees_*.py`.

## Fichiers

- Cours : `frontend/src/publication/tcf/cours/tc_phys_equilibre_deux_forces.json` et `_voix.json` (ajoutés avec `git add -f`).
- Source : `scripts/tcf/eq_construire.py` + `eq_donnees_tete.py`, `eq_donnees_1.py`, `eq_donnees_2.py`.
- Simulations : `frontend/public/media/simulations/physics/tc_equilibre_deux_forces-tableau/` — `eq.js`, `eq.css`,
  `conditions.html` (2 vues), `fil.html` (3), `plaque.html` (2), `ressort.html` (6), `archimede.html` (6), `plan.html` (5),
  `bilan.html` (fiche, carte) ; plus les 3 vues reprises de `tc_mouvement_inertie-tableau/forces.html`.
- Lexique : `shared/lexique/lexique-physique.js` (10 objets peints + couleurs poussée / composantes), `docs/lexique-visuel/mecanique.md`.
- Page /TCF : carte du cours dans `frontend/src/publication/tcf.tsx` ; publication : `scripts/publier_tcf.py` (deck et dossier).
- Architecture : `docs/tcf/ARCHITECTURE_tc_phys_equilibre_deux_forces.md`.

## Chiffres

32 diapos, 11 blocs (architecture seulement), 6 compétences (3 rappels chacune), 11 questions « À toi » (5 avec démonstration),
2 questions d'observation, réactions pour chaque option ; 130 pistes de voix (32 diapos, 11 énoncés, 6 démonstrations,
49 réactions, 14 pistes d'observation, 18 énoncés de rappel). **Sans cahier** (pas de séances), à la demande de l'utilisateur.
**Avec la simulation PhET « Masses et ressorts »** (diapo `eq_h5_phet`), à la demande de l'utilisateur.

## Vérifié

- `verifier_formules.py` (cours et simulations) : 0 ; `verifier_parcours.py` : rien ; `verifier_pointage.py` : 0 défaut ;
  `verifier_figures_cahier.py` : 0 erreur ; `eq_construire.py` : chaque `mot` trouvé dans l'ordre, aucun chiffre ni symbole
  dans un texte parlé, une réaction par option.
- Chaque vue : captures Playwright à la fin (et à des moments intermédiaires) à 760×420 et 429×250, regardées ; aucune
  erreur console.
- Le lecteur /TCF (Vite) : diapos ouvertes à 1280×720 et 724×350, simulation chargée, PhET chargé dans le cours.

## Reste douteux

- Voix à générer (lot Bodi sans tunnel) ; les trois diapos de prérequis ont le même texte que `mi_r1_force`, `mi_r2_poids`,
  `mi_r3b_compense` : leurs MP3 peuvent être copiés.
- Mots à faire écouter : dynamomètre(s), potence, spires non jointives, raideur, allongement, trop-plein, éprouvette,
  millilitres, rho, phi, tangente, cosinus, sinus, amortissement, négligeable ; darija : البزبوز، كيفيض، خشين، الزلقان، نميلو، كيتهز، المسمار.
- PhET : page externe, le tuteur ne la pilote pas ; PhET prend g = 9,8 N/kg (valeurs proches, pas égales, de celles du cours).
- Vues : au téléphone, les vues ressort et plan dessinent petit à côté du panneau ; la plaque de la vue « verification »
  bascule un peu au-dessus de la pointe.
