# Personne

**Personnage peint, debout, de face, qui respire** : sain (droit, teint coloré, sourire) ou malade (pâle, voûté, yeux mi-clos, main sur la poitrine, respiration rapide).

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| saine | droite, sourire, épaules qui montent lentement (période 3,6 s) | peau #f6c99d → #a3633b, haut `o.habit` | « sain » | organisme au phénotype normal | `Lexique.personne(ctx, x, ySol, h, { etat: 'sain', h })` |
| malade | buste voûté, teint pâle, main sur la poitrine, goutte de sueur, souffle court (période 1,4 s) | peau #f3e3d3 → #a88a72 | nom de la maladie | phénotype malade (ex. drépanocytose : anémie) | `Lexique.personne(ctx, x, ySol, h, { etat: 'malade', h })` |

`(x, ySol)` = point entre les pieds ; `h` = taille en pixels ; `o.h` = horloge en secondes ; `o.alpha`.

## Où il apparaît

SVT ch4 : banque `gene-proteine-caractere.html` (colonne « organisme »).

## Pourquoi ce choix

Le caractère se voit sur la personne : un personnage remplace le mot « sain » ou « malade », qui ne reste qu'en légende.

Module : `frontend/public/media/simulations/shared/lexique/lexique.js` (`window.Lexique`). Index et code des couleurs : [README](README.md).
