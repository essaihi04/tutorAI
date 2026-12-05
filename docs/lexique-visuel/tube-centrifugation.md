# Tube de centrifugation et rotor

**Tube en plastique à fond conique et bouchon à vis bleu, rempli d'un gradient de chlorure de césium** ; l'ADN s'y range en bandes selon sa densité. Le **rotor** de l'ultracentrifugeuse, vu de dessus, tourne.

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| tube | corps droit, cône, graduations, ménisque, reflets | plastique translucide, CsCl bleu pâle plus dense vers le fond, bouchon #1e40af → #60a5fa | « léger / hybride / lourd » à côté des bandes | centrifugation en gradient de densité | `Molecules.tubeCentrifugation(ctx, cx, y0, h, w, o)` |
| bande d'ADN | traînée diffuse qui se resserre en bande fine (`o.net` 0 → 1), lueur qui palpite (`o.h`) | bleu clair rgba(186,230,253) | pourcentage sous le tube | une population de molécules d'une densité donnée | `o.bandes = [[y, fraction], …]` |
| rotor | disque d'acier, logements des tubes (bouchons bleus), traînées | #f1f5f9 → #475569 | « centrifugeuse » | montrer l'appareil qui tourne | `Molecules.rotorCentrifugeuse(ctx, cx, cy, r, { h, vitesse, tubes })` |

La vitesse affichée est ralentie (`vitesse` en tours par seconde, 0,6 par défaut) : à 40 000 tr/min, on ne verrait qu'un flou.

## Où il apparaît

SVT ch4 : banque `meselson-resultats.html` (G0 à G3).

## Pourquoi ce choix

Le résultat de Meselson et Stahl est la position d'une bande dans un vrai tube : la bande se forme à sa densité, on la voit se resserrer.

Module : `frontend/public/media/simulations/shared/lexique/lexique-genetique.js` (`window.Molecules`). Index et code des couleurs : [README](README.md).
