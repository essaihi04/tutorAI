# Check-list « nouvelle manip »

Copier `index.html` de référence, puis dérouler dans l'ordre. Ne rien livrer tant qu'une case n'est pas cochée.

## A. Conception (avant de coder)
- [ ] Objectif chiffré de la manip (ex. V_E ± 0,2 mL, τ ± 2 %) et valeur attendue avec sa source.
- [ ] Liste du matériel réel du TP (noms exacts du manuel BIOF), avec pour chacun : actions possibles, état qui les conditionne, geste animé associé.
- [ ] Tableau des erreurs possibles → conséquence physique → entrée `WHY` (au moins 8 : ordre, calibration/tare/zéro, excès, défaut, instrument mal placé, mesure trop tôt, réactif altéré, rinçage/contamination, déchets, sécurité).
- [ ] Protocole conseillé = fonction `suggest()` écrite depuis l'état, pas une liste figée.

## B. 3D
- [ ] Chaque appareil : `rbox` arrondi, pieds, touches sérigraphiées, afficheur dans son cadre, marque/référence.
- [ ] Chaque verrerie : `lathe` avec rebord/bec, graduations lisibles dans le bon sens, liquide `liquidMat`, `renderOrder`.
- [ ] Chaque réactif : étiquette complète (nom, formule, M, concentration, lot, pictogramme GHS si danger), bouchon strié.
- [ ] Câbles et tubes courbés (`wire`, `tube`), pas de segments droits flottants.
- [ ] Cadrages `CAMS` pour chaque zone ; `look()` dans chaque action ; anchors des `tool()` au-dessus des objets.
- [ ] Capture de chaque cadrage regardée : rien de coupé, rien en miroir, pas de tache spéculaire, pas d'objet qui flotte ou s'interpénètre.

## C. Interaction
- [ ] `menuFor` : options filtrées par l'état ; un seul choix → exécution directe ; actions risquées en rouge ; `hold` seulement pour verser/maintenir.
- [ ] Pas de mains : aucun bloc `labmains` (`harmoniser-labo.py` passé, page ou queue ajoutée à ses listes)
- [ ] Chaque produit utilisé : son étiquette se lit d'abord (`showProduct`), puis le geste entier (flacon + récipient)
- [ ] Chaque versement : filet jusqu'à la surface du liquide, niveau qui monte, liquide visible dans le récipient penché, bouchon retiré ; appui court = court filet
- [ ] Liquides colorés et mats (eau bleu clair), lisibles sur fond blanc
- [ ] Vues d'observation légendées (`LEGS`) sans donner la réponse ; après le bilan, clic sur un objet → résultat légendé (`RESVIEW`, items `fin`)
- [ ] Tous les outils reviennent à `home` après le geste ; `ST.busy` protège les gestes en cours (toast « Attends la fin du geste »).
- [ ] Carte de consigne en bas uniquement ; anneau + puce sur l'objet ; « Pourquoi ? » et « Masquer le guide ».
- [ ] Carnet : état réel, journal avec « Pourquoi ? », fiches instruments (`TOOL_HELP`, `HELP_KEY`).
- [ ] Bilan : « ce que je crois » vs « ce qui est réel », liste des causes, recommencer / continuer / voir le carnet.
- [ ] Bac à déchets et rinçage permettent de refaire l'essai ; `attempts` incrémenté ; `flags` remis à zéro par essai.

## D. Tests
- [ ] Script scénario correct → bilan conforme.
- [ ] Script scénario raté (3 erreurs au moins) → chaque erreur apparaît dans le bilan et le carnet.
- [ ] Clic réel sur au moins deux objets via le navigateur (raycast).
- [ ] Zéro erreur console. Publication sur le même lien. Mention de ce qui n'est pas vérifié.
