# Le banc d'électricité réel (montage qui fonctionne)

**Des instruments peints, branchés borne à borne par des câbles, où le courant se voit passer** : le montage réel des
cours RC, RL et RLC (décembre 2026, demande du propriétaire : « plus de réalisme, des simulations réelles qui bougent,
un objet = un seul dessin dans tous les cours »). Un circuit n'est plus un schéma à la craie avec un petit composant
peint posé à côté : c'est le montage, et le symbole normalisé ne reste que là où le cours l'enseigne ou sur la figure
d'un sujet du national.

Module : `frontend/public/media/simulations/shared/lexique/instruments-reels.js` → `window.Lexique.reel`, à charger
après `lexique-physique.js`. Vitrine et modèle de page : `shared/lexique/instruments-reels.html`
(`?vue=montage` : le montage RC qui fonctionne, à recopier ; `?vue=planche` : tous les instruments ; `?vue=scenes`).

Le kit ne redessine pas ce que `Lexique.physique` peint déjà (corps du générateur, résistor, condensateur chimique,
bobine, lampe, coffret de l'oscilloscope) : il l'appelle, et il ajoute les bornes, les câbles, le courant et les
appareils à afficheur. Chaque fonction se peint au contexte brut (dans `craie.direct`), dans le cadre 760 × 420, et
renvoie sa géométrie (bornes où brancher, écran, boîte pour le repère).

## Les instruments

| Objet | Dessin | Renvoie | Appel |
|---|---|---|---|
| Générateur (alimentation de labo) | coffret gris du lexique, afficheur vert (« 6,0 V »), voyant, molette, bornes rouge (+) et noire (−) en façade | `{ plus, moins, boite }` | `reel.generateur(ctx, x, y, w, h, { tension: '6,0', unite: 'V', allume })` |
| Interrupteur K à couteau | socle sombre, deux plots laiton, lame métallique à manche rouge ; `ferme` de 0 (levée) à 1 | `{ a, b, bout, socle }` | `reel.interrupteur(ctx, x, y, w, { ferme })` |
| Inverseur K à deux positions | socle, plot commun à gauche, plots 1 (haut) et 2 (bas) numérotés, lame à bouton rouge | `{ commun, p1, p2, socle }` | `reel.inverseur(ctx, x, y, w, { position: 1 \| 2 \| 0, glisse })` |
| Résistor | le résistor du lexique (anneaux lus sur la valeur) sur ses deux pattes | `{ a, b, corps }` | `reel.resistor(ctx, x, y, w, h, ohm)` |
| Condensateur | le condensateur chimique bleu du lexique, debout sur ses pattes | `{ plus, moins, corps }` | `reel.condensateur(ctx, x, y, w, h)` |
| Bobine | la bobine de cuivre du lexique, avec ou sans noyau de fer doux | `{ a, b, corps }` | `reel.bobine(ctx, x, y, w, h, { noyau })` |
| Lampe | la lampe du lexique sur son support ; éclat de 0 à 1 (∝ i²) | `{ a, b, verre }` | `reel.lampe(ctx, cx, yf, eclat)` |
| Diode | corps noir, anneau argent côté cathode | `{ a, b, corps }` | `reel.diode(ctx, x, y, w, { sens })` |
| Voltmètre / ampèremètre à afficheur | multimètre : coque jaune (celle de l'ohmmètre), afficheur à cristaux liquides, sélecteur sur V ou A, prises rouge et COM | `{ plus, com, lcd, boite }` | `reel.multimetre(ctx, x, y, w, h, { mode: 'V' \| 'A' \| 'mA', valeur: '4,52' })` |
| Oscilloscope | coffret du lexique, écran vert quadrillé 10 × 8 avec axes gradués, boutons, prises Y1, Y2 et masse, base de temps et sensibilité en façade | `{ ecran, y1, y2, masse, boite }` | `reel.oscilloscope(ctx, x, y, w, h, { base: '2 ms/div', sens: '2 V/div' })` |
| Trace de l'oscilloscope | trait lumineux (halo de phosphore) qui se dessine de gauche à droite, spot brillant au bout | position du spot | `reel.trace(ctx, ecran, f, u, { couleur, zero })` — `f(s)` en demi-écrans, `u` la part balayée |
| Câble | cordon gainé (rouge, noir, jaune, bleu, vert), ombre, reflet, fiches banane aux deux bouts, coins arrondis | — | `reel.cable(ctx, [p0, p1, …], { couleur, fiches })` |
| Courant | grains lumineux verts (la couleur de i) qui avancent dans le sens de i, d'autant plus vite et brillants que \|i\| est grand ; rien si i = 0 | — | `reel.courant(ctx, [p0, p1, …], t, { i })` avec i de −1 à 1 |
| Étincelle | éclairs blanc-bleu et halo, à l'ouverture d'un circuit inductif | — | `reel.etincelle(ctx, x, y, r, a, graine)` |
| Paillasse | plaque de montage sombre percée, sous le circuit | — | `reel.plaque(ctx, x, y, w, h)` |

## Les scènes de la vie réelle (accroches des chapitres)

| Scène | Dessin | Cours | Appel |
|---|---|---|---|
| Appareil photo et son flash | boîtier métal et gainage noir, objectif, fenêtre du flash, voyant de charge (orange : se recharge, vert : prêt), éclair | RC | `reel.appareilPhoto(ctx, x, y, w, { flash, pret })`, `reel.eclair(ctx, x, y, r, a)` |
| Balançoire | portique de bois, deux cordes, planche, enfant assis ; `angle` en radians | RLC | `reel.balancoire(ctx, x, y, h, angle)` |
| Poste radio qu'on accorde | coffret de bois, haut-parleur, cadran des stations à aiguille rouge, bouton d'accord, ondes sonores | RLC | `reel.radio(ctx, x, y, w, h, { aiguille, son, t })` |

## Couleurs

Celles des grandeurs du lexique ([grandeurs-electriques.md](grandeurs-electriques.md)), en version « phosphore » pour
l'écran : `reel.COULEURS` — u_C et q rouge `#ff6b6b`, i et u_R vert `#4ade80`, u_b violet `#c4a5ff`. Le câble du + est
rouge, celui du − et de la masse noir, les cordons de mesure jaunes.

## Règles d'emploi

- Un montage se dessine dans cet ordre : paillasse, instruments (on garde leurs bornes), câbles de borne à borne,
  courant, trace ; les étiquettes (E, K, R, C, L) et toute valeur que l'élève doit lire s'écrivent à la craie à côté
  (≥ 15 px à l'écran) : les inscriptions des façades sont petites.
- Le courant ne se montre que là où il passe et quand il passe (i = 0 : aucun grain).
- La formule s'écrit après le phénomène, à côté du montage.
- Un objet du kit n'est jamais redessiné dans une page ; un objet qui manque s'ajoute ici et dans le module.

## Où il apparaît

`physics/dipole-rc-tableau/`, `physics/dipole-rl-tableau/`, `physics/circuit-rlc-tableau/` (accroches et montages).

Index et code des couleurs : [README](README.md).
