# Burette graduée

**Tube de verre gradué 0 → 50 mL (0 en haut), titrant légèrement bleuté, ménisque clair, robinet, pointe effilée.**

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| burette | verre + titrant jusqu'au niveau V versé | soude [112,194,248,.38] (`Lexique.chimie.SOUDE`) | « soude », C_B à la craie à côté | dosages | `Lexique.chimie.burette(ctx, { x, yH, yR, yp }, V, alpha, couleur)` |

x : axe ; yH : haut de la graduation ; yR : robinet ; yp : pointe ; V : volume versé (mL). Une goutte qui tombe : `Lexique.chimie.goutte(ctx, x, y, SOUDE)`.

## Où il apparaît

Chimie ch13 (acides-bases) : dosage.html et la banque phys_ch13 (dosage-manipulable).

## Pourquoi ce choix

Versée le 5 décembre 2026 : le relevé du 18 novembre comptait 5 burettes différentes. C'est Mat.burette de chimie/acides-bases-tableau/dosage.html, copiée mot pour mot. Les autres versions sont à brancher (reste à faire).

Module : `frontend/public/media/simulations/shared/lexique/lexique-chimie.js`. Index et code des couleurs : [README](README.md).
