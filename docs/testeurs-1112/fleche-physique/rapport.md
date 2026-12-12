# La flèche du prof dans les cours de physique (élève testeur n° 1, 11-12/12/2026)

> Version « constat » : cours 1 à 6 rejoués, corrections écrites. Cours 7 (RL) et 8 (RLC) en cours de rejeu. Le rapport complet (après corrections, défaut des petits nombres) suit dans le commit suivant.

La plainte : « il parle d'une chose et met le point sur une autre ».

Méthode : chaque diapo à scène est rejouée dans Chromium (une page, horloge virtuelle), avec les règles du lecteur (`CourseFocusStage.tsx`) et du kit (`shared/tableau/tableau.js`) :

- instant de chaque mot (repères de la piste, sinon règle de trois) ;
- commande envoyée 0,25 s (repères) ou 0,9 s plus tôt ;
- `demarrer` envoyé au début de la voix ;
- refus de `sansRetourArriere` (le kit ne revient jamais en arrière) ;
- iframe gardée si l'adresse ne change pas.

Pour chaque pointage on note : la cible existe-t-elle au mot ? à +0,8 s ? à +3 s ? Y a-t-il de l'encre (craie) dans la boîte de la cible ? Une image est prise au mot. Sur les images, le bandeau donne l'instant, la phrase, le geste et l'état de la scène ; le cadre magenta montre ce que le kit allume (ajouté pour l'image).

## Constat avant corrections (cours 1 à 6)

| Cours | diapos | repères pointés | commandes | repère absent au mot | absent même à 3 s |
|---|---|---|---|---|---|
| ch1 ondes | 47 | 125 | 175 | 13 | 3 |
| ch2 ondes périodiques | 62 | 134 | 165 | 31 | 17 |
| ch3 ondes lumineuses | 66 | 96 | 208 | 2 | 1 |
| ch4 radioactivité | 85 | 34 | 276 | 2 | 1 |
| ch5 énergie nucléaire | 55 | 29 | 203 | 3 | 1 |
| ch6 dipôle RC | 87 | 99 | 279 | 3 | 3 |

Les images `images/avant_*.jpg` montrent les pires cas.
