# Résistor (conducteur ohmique)

**Corps beige en cylindre, anneaux de couleur lus sur la valeur.** Symbole : rectangle (craie).

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| réaliste | #f3e1bf→#9c8358, anneaux du code des couleurs | beige | « R = 1 kΩ » | montages | `Lexique.physique.resistor(ctx, x, y, w, h, ohm)` |

## Où il apparaît

RC, RL, RLC (12 pages).

## Pourquoi ce choix

Identique dans 12 pages.

Module : `frontend/public/media/simulations/shared/lexique/lexique-physique.js`. Index et code des couleurs : [README](README.md).

**Dans un montage réel** (banc d'électricité, [banc-electrique.md](banc-electrique.md)) : `Lexique.reel.resistor(ctx, x, y, w, h, ohm)` : le même résistor sur ses pattes, renvoie `{ a, b }`.
