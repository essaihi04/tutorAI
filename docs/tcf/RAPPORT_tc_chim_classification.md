# Rapport — cours /TCF « Classification périodique des éléments chimiques » (`tc_chim_classification`), 18-19/12/2026

## Fichiers

- Cours : `frontend/src/publication/tcf/cours/tc_chim_classification.json` (CourseDeck, `mode: concentration`,
  `language: mixed`, `niveau: tronc_commun_sciences_biof`, `subject: chimie`, sans `audio`).
- Voix : `frontend/src/publication/tcf/cours/tc_chim_classification_voix.json` (écrit par `scripts/tcf/lister_voix_tcf.py`).
- Générateur du cours : `scripts/tcf/construire_tc_chim_classification.py` (même méthode et mêmes contrôles que
  `construire_tc_chim_atome.py` : chaque `mot` est un extrait exact du texte parlé, dans l’ordre ; aucun chiffre ni
  symbole dit ; réactions de chaque option ; nombres français décollés de la darija). Le relancer après toute
  modification, puis `lister_voix_tcf.py`.
- Simulations : `frontend/public/media/simulations/chimie/tc_classification-tableau/` (elles chargent le moteur du cours
  de l’atome, `chimie/tc_atome-tableau/commun.js`, et le kit `shared/tableau`)
  - `commun.js` (window.Classif : les 18 premiers éléments + K, Ca, Ge, Br ; place(Z) ; grille du tableau ; tuile ;
    atome à couches avec électrons qui tombent, nombres comptés, charge ; colonne de texte à la craie ; bocal, cuillère,
    flamme, couteau), `classif.css` ;
  - `rappel.html` (atome, couches, ions), `mendeleiev.html` (situation, masses, vide), `tableau.html` (grille, remplir,
    periode, groupe, carbone, helium, simplifie), `methode.html` (position `&atome=P|O`, inverse `&couche=M&n=1` /
    `&couche=L&n=7`), `familles.html` (alcalins, alcalino, halogenes, gazrares), `utilisations.html` (reactions,
    molecules), `bilan.html` (fiche, carte).
- Lexique commun : `frontend/public/media/simulations/shared/lexique/lexique.js` (ajouts : `caseElement`, `FAMILLES`,
  `familleDe`, billes Si F Cl Br Li Na K) ; fiche `docs/lexique-visuel/case-element.md` + ligne du README.
- Branchement : carte du cours dans `frontend/src/publication/tcf.tsx` (groupe Chimie, après l’atome) ; id dans `DECKS` et
  dossier dans `DOSSIERS` de `scripts/publier_tcf.py`. **Rien publié ni déployé, aucun commit.**

## Chiffres

27 diapos, 4 séances, 11 blocs (cahier + « retrouver » + exercice chacun), 7 compétences C0…C6 (21 rappels : libre, QCM,
vrai/faux), 9 questions au tableau (6 avec démonstration), 1 observation (alcalins), 2 diapos « À toi » qui rejouent la
simulation après la réponse, 1 figure de cahier (tableau simplifié 3 × 8). Voix : 115 pistes (27 diapos, 9 énoncés,
6 démonstrations, 45 réactions, 7 pour l’observation, 21 rappels). Durée estimée 115 min.

## Plan et méthodes

1. Ouverture ; situation : les cartes d’éléments s’entassent, 63 en 1869 → comment les classer, à quoi ça sert ?
2. Rappels (C0) : Z = électrons (Na compté), couches K L M (Na tombe électron par électron), ions Na⁺ / Cl⁻ (Q : Mg²⁺).
3. Mendeleïev (C1) : 16 cartes rangées par masse, lignes, colonnes semblables (Li Na K) ; case « ? » sous Si → Ge 1886.
4. Tableau actuel (C2) : 7 lignes et 18 colonnes comptées en s’allumant, Z croissant, puis H → Ar tombent à leur place.
5. Règles : couches → période (H, Li, Na comptés) ; électrons externes → groupe (Li, Na, Cl comptés) ; Q.
6. Carbone (K)²(L)⁴ → 2ᵉ période, groupe IV ; hélium (K)² → groupe VIII (Q) ; tableau simplifié (figure du cahier).
7. Méthode (C3) : P → 3ᵉ période, groupe V ; à toi : O (Q puis la simulation rejoue les étapes).
8. Méthode inverse (C4) : couche M, 1 électron → (K)²(L)⁸(M)¹, Z = 11, Na, Na⁺, alcalins ; à toi : L 7 → F (Q).
9. Familles (C5) : alcalins (observation « combien d’électrons perdus ? », couteau), alcalino-terreux, halogènes (Q Br⁻,
   molécules X₂), gaz rares (un atome rebondit).
10. Prévoir (C6) : Li, Na, K dans O₂ (flammes, équations) ; CH₄ / SiH₄ (Q : H₂S) ; bilan, carte, fermeture.

Rien hors du chapitre du livre (pas de duet / octet, Lewis, blocs, électronégativité).

## Vérifié (et comment)

- Générateur : 0 erreur de contrôle. `python -I scripts/verifier_formules.py <cours> <dossier>` : 0 relation à remettre.
  `python -I backend/scripts/verifier_parcours.py <cours>` : rien. `python backend/scripts/verifier_figures_cahier.py` :
  0 erreur, 1 avertissement (47 éléments dans la figure du tableau : c’est le tableau lui-même, gardé).
- `python -X utf8 scripts/voix/verifier_mots.py ../../../frontend/src/publication/tcf/cours/tc_chim_classification` :
  36 mots darija rares remplacés (رتب، نتوقعو، كيتحرق، كيتربط، ما زال ما عرفناهش… → mots courants ou terme français) ;
  reste ضغط (« touche une branche », gardé comme dans le cours de l’atome). Conversion de `nombres_fr` : 0 texte à changer.
- Chaque `<script>` et `commun.js`, `lexique.js` : `node --check`.
- À l’exécution (Playwright, Chrome) : chaque diapo à simulation, à 760×420 et 429×250, jouée moment par moment :
  **0 moment inconnu, 0 repère jamais dessiné (pointage, gestes, indices, après-réponse, `allume`), 0 erreur, rien hors
  du cadre** (50 contrôles sur 50). Chaque vue capturée à chaque moment et regardée ; corrigés : textes qui débordaient
  sur téléphone (textes courts `tp`), double surlignage de la période, nombres des couches sur les électrons, atome Cl trop
  grand, réponse visible avant la question (cases pâles pour tous en `vierge`), électrons pâlis encore visibles, billes
  grises des molécules, H allumé avec les alcalins, repères des ions absents sur téléphone, nombres non sourcés de la
  frise (12, 33 → « autrefois », « XIXᵉ siècle », seul 63 est donné).
- Page /TCF (Vite sur 5196, `tcf.html?cours=tc_chim_classification&diapo=<id>`, Playwright, chaque diapo ouverte puis
  « Commencer le cours ») : la carte apparaît dans la liste, les 27 diapos s’ouvrent, chacune des 24 diapos à simulation
  charge la sienne, à 1280×720 et 724×350. Seuls messages console : un 401 (compte non connecté, comme pour tous les
  cours) et l’avertissement React « Maximum update depth exceeded » venu de `lire()` de
  `frontend/src/components/course/CourseFocusStage.tsx` (setTemps à chaque image) : il sort aussi sur le cours de l’atome
  (`at_s7_toi`, `at_c3_toi`) ; ici plus souvent, sans doute parce que le cours n’a pas encore de voix. Rien de cassé à
  l’écran ; à revoir quand les voix seront là (fichier du lecteur, non touché).

## Reste douteux

- **Mots à faire écouter** : Mendeleïev, germanium, béryllium, alcalino-terreux, halogènes, brome, fluor, néon, argon,
  silicium, soufre, magnésium, gaz rares, saturée(s), croissantes, critères, semblables, inconnu(s), chimiste russe,
  point d’interrogation, dix-neuvième siècle, mille huit cent soixante-neuf, mille huit cent quatre-vingt-six,
  soixante-douze, soixante-treize ; lectures : « Si H quatre », « C H quatre », « Li deux O », « Mg deux plus »,
  « Br moins », « quatre Li plus O deux donne deux Li deux O » ; « chlore » est réécrit « klore » par les écritures sûres.
- Science : la frise de la situation ne donne que 63 (1869) ; la prévision de Mendeleïev « environ 72 » et Ge = 73 sont
  les valeurs usuelles (le livre cite le germanium sans valeurs). H₂S (question de la diapo `cl_u2_molecules`) n’est pas
  dans le livre : c’est l’application directe de « même groupe → molécules semblables » avec H₂O, à valider par un prof.
  Couleurs des flammes (Li rouge, Na jaune, K lilas) : réelles, mais le livre n’en parle pas.
- Couleurs des familles (orange, jaune, vert, violet) : choix du lexique, à confirmer à l’œil.
- `bilan.html` à 760×420 seul : une colonne paginée, comme le bilan de l’atome (accepté).
- Au départ d’une diapo, une simulation montre sa figure finie (`S.t <= 0`, convention du kit) ; les deux diapos « À toi »
  l’évitent avec `&vierge=1`.
- Non fait (fichier partagé) : `REVOIR_TCF` de `frontend/src/publication/tcf/revoir.ts`, si l’évaluation doit renvoyer à
  ce cours. Voix non générées (lot vLLM plus tard). Rien commité.
