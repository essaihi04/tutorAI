# Lampe à incandescence

**Ampoule ronde sur socle sombre, culot vissé, filament qui rougit puis blanchit (∝ i²), halo.**

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| réaliste | ampoule R 14, culot #e4e0d0 | verre, filament | L₁, L₂ | RL | `Lexique.physique.lampe(ctx, cx, yf, eclat)` |

## Où il apparaît

RL (bobine, circuit-rl, lampes, triangle).

## Pourquoi ce choix

3 pages ; la poire de lampes.html (R 17, rayons) prend le dessin commun. Restent : rc/energie, rc/rappels, energie-nucleaire/rappels, ondes-lumineuses/indice.

Module : `frontend/public/media/simulations/shared/lexique/lexique-physique.js`. Index et code des couleurs : [README](README.md).

**Dans un montage réel** (banc d'électricité, [banc-electrique.md](banc-electrique.md)) : `Lexique.reel.lampe(ctx, cx, yf, eclat)` : la même lampe, renvoie ses bornes `{ a, b }`.
