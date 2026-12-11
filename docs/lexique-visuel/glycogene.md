# Glycogène

La réserve de glucose du muscle (SVT ch2). **Un seul dessin : des glucoses du lexique (chaîne droite de 6 billes jaunes) attachés bout à bout en une chaîne ramifiée.** L'élève reconnaît le glucose dans sa réserve ; l'hydrolyse détache un glucose entier, qui repart libre.

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| billes (défaut) | 7 glucoses (1 à 9) en chaîne ramifiée, liaisons grises | carbone jaune #facc15 ; liaison [200,200,190] | « glycogène » à la craie jaune | toute animation du muscle (réserve, hydrolyse, voies) | `Lexique.muscle.glycogene(ctx, x, y, { echelle, unites, alpha, retires })` — `retires` (0..unites) détache les derniers glucoses ; renvoie `{ unites: [{x, y, angle, present}], boite }` pour redessiner le glucose libéré avec `Lexique.glucose` |
| brute | (C₆H₁₀O₅)ₙ | craie jaune | — | équation écrite : (C₆H₁₀O₅)ₙ + n H₂O → n C₆H₁₂O₆ | `craie.texte` |

Module : `frontend/public/media/simulations/shared/lexique/lexique-muscle.js`. Où il apparaît : SVT ch2 (sang, synthèse, voies du national).
