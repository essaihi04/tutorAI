# Équorine

**Protéine en cinq lobes gris-bleu ; quand elle a fixé du Ca²⁺, elle devient bleu vif et brille d'un halo bleu.**

## Les formes

| Forme | Dessin | Couleurs | Étiquette | Quand l'utiliser | Appel |
|---|---|---|---|---|---|
| éteinte | cinq lobes (un central, quatre autour), dégradé radial | `[203,213,225]` → `[100,116,139]` → `[51,65,85]` | « équorine » à la craie bleue, une fois | l'équorine seule, ou dans le sarcoplasme sans Ca²⁺ libre | `PeintsCalcium.equorine(ctx, x, y, r, 0)` |
| allumée | mêmes lobes, bleu vif, halo bleu | `[224,242,254]` → `[96,165,250]` → `[29,78,216]`, halo `rgba(147,197,253,.9)` | idem | elle a fixé du Ca²⁺ : `lum` de 0 à 1 suit le Ca²⁺ libre | `PeintsCalcium.equorine(ctx, x, y, r, lum)` |

## Où il apparaît

SVT ch2 : calcium_libere.html (`?vue=equorine`, diapositive `ms_c2a_calcium_libere_b`).

## Pourquoi ce choix

Le bleu est la couleur de la lumière émise par l'équorine ; la protéine en lobes reprend l'idée de `Lexique.proteine` sans la confondre avec la myosine (bâtonnet bleu). La courbe « lumière » de l'enregistrement prend le même bleu (`#60a5fa`).

Module : `frontend/public/media/simulations/svt/role_muscle_strie_squelettique-tableau/peints_calcium.js`. Index : [README](README.md).
