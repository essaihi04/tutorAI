# Feuille de route — deux parcours par cours : Renforcement et Découverte complète

*Rédigée le 28/11/2026 à la suite de la discussion avec le responsable pédagogique. Rien n'est encore commencé.*

## 0. Décisions prises

| Sujet | Décision |
|---|---|
| Qualité | Le cours de référence SVT (`svt_ch1_reference_consommation_mo`, contrat `docs/reference-svt/ARCHITECTURE.md`) est l'étalon : même réalisme d'animation, même architecture, dans tous les cours. |
| Deux parcours | Un seul cours, deux parcours fabriqués à partir de la même source. Pas de second cours écrit à la main. |
| Ordre | **Renforcement** proposé en premier. **Découverte complète** au choix de l'élève. |
| Départ | Pas de diagnostic imposé : l'élève choisit son parcours. |
| Renforcement : écriture | Aucune écriture pendant le parcours. |
| Renforcement : expériences | Le résultat seulement (état final de l'animation, avec une phrase courte), sans les manipulations. Un lien « Voir l'expérience » ouvre la diapo complète. |
| Renforcement : voix | Texte seul. La voix reste dans « Voir l'expérience ». |
| Renforcement : questions | Choix parmi des mots-clés. Les mauvais choix sont les confusions classiques. |
| Renforcement : fin | Un résumé à trous que l'élève complète, avec une banque de mots par partie. Il contient les données importantes et des schémas bien organisés, à légender. Il est gardé dans le compte et imprimable en PDF. |
| Après révision et exercices | Seulement des **recommandations**, jamais d'obligation ni de blocage (voir § 3). |
| Élève qui a tout juste | On lui propose directement des exercices du chapitre, pas les sujets du national. |
| PDF du résumé | Propre : les trous ratés ne sont pas marqués. |
| Ordre des cours | Les cours sont remis au niveau de la référence matière par matière. |
| Plus tard | Une rubrique « Mon labo » avec toutes les expériences clés, à côté de « Cours » et « Exercices ». Elle s'ouvre aussi depuis un cours. |

## 1. Phase 1 — Le contrat des données (le générateur produit les deux parcours)

**But :** décrire le parcours de renforcement dans le JSON du cours, fabriqué par `scripts/reference/construire_cours.py`.

**Ce qui est ajouté au cours :**

1. **`renforcement.fiches_resultats`** : une fiche par expérience. Elle contient :
   - la diapo d'origine (`slide_id`) ;
   - l'image de l'état final de l'animation ;
   - une phrase de résultat ;
   - la compétence concernée.
2. **`renforcement.questions`** : des questions à mots-clés, tirées des rappels des compétences.
   - 3 ou 4 choix par question.
   - Des mauvais choix qui disent la lacune : respiration ou fermentation, hyaloplasme ou mitochondrie, NAD⁺ ou NADH…
3. **`renforcement.resume`** : le résumé à trous.
   - Il est tiré du cahier du cours : titres, définitions encadrées, tableaux, schémas, charte des couleurs.
   - Les mots-clés sont marqués dans la source, et le générateur en fait des trous.
   - Une banque de mots par partie.
   - Les schémas réutilisent le contrat `legende_*` : l'élève place les étiquettes.

**Règles des trous :**
- seulement les mots-clés, les valeurs et les équations importantes ;
- au plus un trou par ligne ;
- jamais un mot évident ou de liaison.

**Point technique à régler :** il faut pouvoir obtenir l'état final de chaque animation. Je propose un paramètre de la page de simulation, par exemple `?etat=final`, qui affiche directement le résultat sans la manipulation. Cela évite de stocker des captures d'écran qui vieillissent quand l'animation change.

**Terminé quand :** le générateur produit ces trois parties pour le cours de référence SVT, et le dossier de l'inspecteur les affiche.

## 2. Phase 2 — Le lecteur de cours

1. **Écran de choix.** « Renforcer » est mis en avant ; « Découvrir le cours complet » reste juste à côté.
2. **Fiche de résultat.** Elle montre l'image finale, la phrase et le bouton « Voir l'expérience ».
   - Ce bouton ouvre la diapo complète, avec sa voix et ses manipulations.
   - « Revenir » ramène exactement à la fiche.
3. **Question à mots-clés.**
   - L'élève touche un mot ; il n'écrit rien.
   - Un retour court explique l'erreur, en nommant la confusion.
4. **Résumé à trous.**
   - L'élève touche un trou, puis un mot de la banque.
   - Il place les étiquettes des schémas.
   - Les trous ratés sont mis en couleur.
5. **Sauvegarde.** Le résumé complété est gardé dans le compte de l'élève et téléchargeable en PDF propre, sans marque sur les trous ratés.
6. **Contraintes à respecter :**
   - téléphone en paysage (environ 724×350) ;
   - simulation en grand ;
   - texte de 15 px au moins ;
   - une seule voix à la fois (`voixUnique`).

**Terminé quand :** un élève fait tout le renforcement du cours de référence sur téléphone, sans écrire, en 20 à 30 minutes.

## 3. Phase 3 — Bilan et recommandations

**Ce qui est compté :** les résultats **par compétence**, en réunissant les questions de la révision, les trous du résumé et les exercices. On s'appuie sur le suivi des acquis et le profil (`/course-player/profil`).

| Résultat sur une compétence | Recommandation affichée |
|---|---|
| 80 % ou plus | Acquise. Si toutes les compétences sont acquises : « Passe aux exercices du chapitre » (pas les sujets du national) |
| Entre 50 et 80 % | « Renforce-la avec le tuteur » : le mode libre reprend seulement les questions ratées |
| Moins de 50 % | « Revois ces parties du cours » : liens vers les seules diapos de cette compétence |
| Moins de 50 % sur la majorité des compétences | « Revois le cours complet » |

**Règles :**
- Ce ne sont **que des recommandations** : rien n'est bloqué.
- Les seuils de 80 % et 50 % sont un point de départ, à ajuster avec les premiers élèves.
- **Mémoire longue :** les trous et les questions ratés reviennent à J+7, et on mesure s'ils sont devenus justes.

**Terminé quand :** l'élève voit son bilan par compétence avec les liens recommandés, et les lacunes arrivent dans le mode libre.

## 4. Phase 4 — Essai sur le cours de référence SVT

1. Lien libre pour les professeurs et quelques élèves.
2. Mesures à prendre :
   - durée réelle ;
   - réussite par compétence ;
   - trous les plus ratés ;
   - nombre d'élèves qui ouvrent « Voir l'expérience » ;
   - résultat à J+7.
3. Corrections, puis décision d'étendre aux autres cours.

## 5. Phase 5 — Généraliser

1. Écrire la règle dans les skills :
   - `cours-concentration` : deux parcours et contrat `renforcement` ;
   - `cahier-de-l-eleve` : marquage des mots-clés pour les trous.
2. Tout nouveau cours fait au niveau de la référence produit automatiquement les deux parcours.
3. Les 23 cours existants ne sont pas construits ainsi. Ils sont remis au niveau de la référence un par un, **matière par matière** : on finit une matière avant de passer à la suivante. Il reste à choisir la matière qui commence (§ 7).

## 6. Phase 6 — « Mon labo »

- **Où le trouver :**
  - une rubrique « Mon labo » à côté de « Cours » et « Exercices » ;
  - un bouton dans chaque cours, qui ouvre le labo sur les expériences du chapitre.
- Une fiche par expérience clé, classée par matière et par chapitre. Elle contient :
  - la manipulation complète, reprise de l'animation du cours ou du labo 3D ;
  - le résultat ;
  - une question ;
  - un lien vers la diapo du cours.
- **Ce qui existe déjà :** les simulations des cours (ExAO, microscope, centrifugation…) et le labo 3D publié (moalim.online/labo/).
- **Le labo grandit avec les cours :** chaque cours remis au niveau de la référence y ajoute ses expériences.

## 7. Questions encore ouvertes

*Tout est tranché le 28/11 : ordre matière par matière, PDF propre, exercices du chapitre sans le national, « Mon labo » à côté de « Cours » et « Exercices » et ouvert depuis un cours (voir § 0).*

1. **Première matière :** les SVT, puisque le cours de référence est déjà en SVT.
2. **Exercices du chapitre :** ceux qui existent déjà dans la rubrique Exercices.

Aucune question ouverte : la feuille de route est prête. On commencera quand ce sera décidé.

## 8. Risques

- **Images de l'état final :** chaque simulation doit savoir s'afficher terminée. C'est à vérifier sur les pages du cours de référence avant la phase 1.
- **Qualité des mauvais choix :** une question à mots-clés trop facile ne mesure rien. Les mauvais choix doivent être relus par un professeur.
- **Coût :** le cours de référence représente environ 100 minutes, 41 diapos et 201 voix. Remettre les 23 cours à ce niveau est le plus gros chantier, bien plus que le parcours de renforcement lui-même.
