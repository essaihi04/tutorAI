# Case d'un élément (tableau périodique) et familles chimiques

Ajouté le 18 décembre 2026 pour le cours de Tronc Commun « Classification périodique des éléments chimiques »
(`chimie/tc_classification-tableau/`) ; à reprendre tel quel dans tout cours qui montre le tableau périodique, une carte
d'élément ou une famille chimique.

**Une case d'élément est une tuile claire aux coins arrondis, ombrée comme une carte posée sur le tableau : le numéro
atomique Z en rose foncé en haut à gauche, le symbole en grand au centre (encre sombre), et dessous, si on le veut, le
nom ou la structure électronique. Sa teinte dit sa famille : orange (alcalins), jaune (alcalino-terreux), vert
(halogènes), violet (gaz rares), gris-blanc (hydrogène), bleu pâle (les autres). La case qu'on montre a une lueur
jaune ; une case encore vide est un cadre pointillé ; un élément inconnu est une tuile grise « ? ».**

Le rose foncé de Z rappelle les protons (Z = nombre de protons, rose du [proton](proton.md)) ; la teinte des familles
reste pâle pour que le symbole se lise sur fond clair comme sur le tableau sombre.

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| case d'élément | tuile arrondie, dégradé, ombre portée, reflet en haut | teinte de la famille (`FAMILLES`) | Z en haut à gauche (#9d174d), symbole au centre, nom ou structure dessous | tableau périodique, carte d'élément | `Lexique.caseElement(ctx, x, y, w, h, { Z, sym, nom, struct, famille, alpha })` → `{ x, y, w, h, cx, cy }` |
| case montrée | la même, lueur jaune autour et bord jaune | [250,204,21] | | la case dont on parle (place trouvée) | `caseElement(…, { vive: true })` |
| case vide | cadre pointillé clair | [226,232,240] α .45 | — | grille du tableau avant qu'on la remplisse | `caseElement(…, { vide: true })` |
| élément inconnu | tuile grise, « ? » au centre | [170,176,186] | « ? » | cases vides de Mendeleïev, élément à trouver | `caseElement(…, { inconnu: true })` |
| carte de Mendeleïev | tuile couleur papier | `papier` [240,228,200] | symbole + masse atomique (dans `nom`) | classement par masses (1869) | `caseElement(…, { sym, nom: '23', famille: 'papier' })` |
| case neutre | tuile bleu pâle pour tous | `autres` | | avant de parler des familles (ne pas donner la réponse par la couleur) | `caseElement(…, { famille: 'neutre' })` |

Familles (`Lexique.FAMILLES`, `Lexique.familleDe(Z)`) : `alcalins` [251,160,120] (Li, Na, K…), `alcalino`
[250,214,120] (Be, Mg, Ca…), `halogenes` [168,230,140] (F, Cl, Br…), `gazrares` [196,176,250] (He, Ne, Ar…),
`hydrogene` [226,232,240], `autres` [176,214,236].

Billes des molécules (`Lexique.atome(ctx, x, y, el)`) ajoutées le même jour : Si [214,170,120], F [200,240,150],
Cl [130,215,90], Br [160,60,40], Li [190,140,240], Na [170,130,240], K [150,110,225] (teintes usuelles des modèles
moléculaires ; le soufre garde la teinte par défaut pour ne pas se confondre avec le carbone jaune).

## Pourquoi ce choix

Une case doit se lire d'un coup d'œil, comme dans le tableau des manuels : symbole au centre, Z en coin. La teinte de
famille n'apparaît qu'au moment où l'on parle des familles (avant, `famille: 'neutre'`) : la couleur ne doit pas souffler
la réponse. La lueur jaune est celle de la craie qui montre (même jaune que les couches allumées de l'[atome](atome.md)).

## Exemple

```js
const L = window.Lexique;
L.caseElement(ctx, 100, 60, 80, 70, { Z: 11, sym: 'Na', famille: 'neutre' });        // une case du tableau
L.caseElement(ctx, 200, 60, 80, 70, { Z: 17, sym: 'Cl', vive: true });               // la case montrée, teinte halogène
L.caseElement(ctx, 300, 60, 80, 70, { inconnu: true });                              // la case « ? » de Mendeleïev
```
