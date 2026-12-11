# Interrupteur K

**Levier métallique sur deux plots laiton.**

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| réaliste | levier #c8ccd2, plots #cfa046 | métal, laiton | K | montages | `Lexique.physique.interrupteur(ctx, px, py, bx, by)` (= `levier`), `plot(ctx, x, y)` |
| **sur socle (banc)** | socle sombre, plots laiton, lame à manche rouge ; inverseur à deux positions numérotées | métal, laiton, rouge | K, 1, 2 | montages réels RC, RL, RLC | `Lexique.reel.interrupteur(ctx, x, y, w, { ferme })`, `Lexique.reel.inverseur(ctx, x, y, w, { position })` — [banc-electrique.md](banc-electrique.md) |

## Où il apparaît

RC, RL, RLC (12 pages).

## Pourquoi ce choix

Identique dans 12 pages.

Module : `frontend/public/media/simulations/shared/lexique/lexique-physique.js`. Index et code des couleurs : [README](README.md).
