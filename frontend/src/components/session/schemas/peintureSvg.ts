/**
 * Objets et personnages PEINTS pour les schémas SVG de la banque (05/12/2026).
 *
 * Règle de l'utilisateur : « privilégier toujours le réalisme au lieu du texte ; mettre des objets réels (athlètes,
 * personnages…) à la place des textes, c'est notre philosophie ». Un schéma qui parle d'un être vivant, d'une personne
 * ou d'un objet réel le MONTRE, peint (dégradés, ombre portée, reflet), et la craie ne garde que des légendes courtes.
 * Équivalent SVG du lexique visuel des pages canvas (`shared/lexique/*.js`) : mêmes couleurs, même forme partout.
 *
 * Chaque fonction renvoie une chaîne SVG en coordonnées ABSOLUES (jamais de `transform` de groupe : voir `coureur`). `p` est un préfixe UNIQUE par schéma (les id de dégradés sont globaux dans
 * la page : deux schémas affichés ensemble ne doivent pas se voler leurs dégradés). Appeler `defsPeinture(p)` une fois
 * dans la première couche du schéma, puis les objets avec le même `p`.
 */

/** Dégradés communs : peau, ombre au sol, métal, verre. */
export function defsPeinture(p: string): string {
  return `<defs>
    <radialGradient id="${p}-peau" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#f4c79c"/><stop offset="0.6" stop-color="#d79a6a"/><stop offset="1" stop-color="#a8673f"/></radialGradient>
    <linearGradient id="${p}-membre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7b083"/><stop offset="1" stop-color="#b27348"/></linearGradient>
    <radialGradient id="${p}-ombre" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="${p}-cheveux" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2416"/><stop offset="1" stop-color="#1c110a"/></linearGradient>
    <linearGradient id="${p}-piste" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4533a"/><stop offset="1" stop-color="#7d3424"/></linearGradient>
    <linearGradient id="${p}-route" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6470"/><stop offset="1" stop-color="#3a414a"/></linearGradient>
  </defs>`;
}

/** Un dégradé de tissu (maillot, short) à partir d'une couleur. */
function tissu(p: string, nom: string, c: string): string {
  return `<linearGradient id="${p}-${nom}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0.72"/></linearGradient>`;
}

export type Pt = [number, number];
/** Une pose de coureur : articulations en unités du dessin, pieds au sol en y = 0, hanche vers y = −78. */
export interface Pose {
  hanche: Pt; cou: Pt; tete: Pt;
  genouAv: Pt; piedAv: Pt; genouAr: Pt; piedAr: Pt;
  coudeAv: Pt; mainAv: Pt; coudeAr: Pt; mainAr: Pt;
}

/** Trois allures de course, de la plus explosive à la plus économe. */
export const POSES_COURSE: Record<'sprint' | 'demi_fond' | 'endurance', Pose> = {
  // départ de sprint : buste très penché, genou haut, bras amples
  sprint: { hanche: [0, -74], cou: [30, -120], tete: [42, -136], genouAv: [34, -84], piedAv: [30, -42], genouAr: [-18, -40], piedAr: [-46, -6],
    coudeAv: [44, -100], mainAv: [52, -124], coudeAr: [0, -98], mainAr: [-18, -114] },
  // 400 m : foulée longue, buste un peu penché
  demi_fond: { hanche: [0, -78], cou: [16, -126], tete: [24, -143], genouAv: [26, -50], piedAv: [36, -8], genouAr: [-14, -42], piedAr: [-38, -24],
    coudeAv: [30, -104], mainAv: [40, -118], coudeAr: [-4, -102], mainAr: [-16, -92] },
  // marathon : buste droit, petite foulée relâchée
  endurance: { hanche: [0, -80], cou: [6, -130], tete: [9, -147], genouAv: [14, -44], piedAv: [20, -4], genouAr: [-8, -40], piedAr: [-24, -20],
    coudeAv: [18, -104], mainAv: [28, -114], coudeAr: [-6, -104], mainAr: [-10, -92] },
};

/** Interpolation cyclique entre des positions clés régulièrement espacées sur un cycle (phase 0→1). */
function cycle(cles: Pt[], phase: number): Pt {
  const n = cles.length, u = (((phase % 1) + 1) % 1) * n, i = Math.floor(u), t = u - i;
  const a = cles[i % n], b = cles[(i + 1) % n];
  const l = (1 - Math.cos(Math.PI * t)) / 2; // adouci : le pied ralentit aux extrêmes de la foulée
  return [a[0] + (b[0] - a[0]) * l, a[1] + (b[1] - a[1]) * l];
}

/**
 * La pose du coureur à un instant du cycle de course (phase 0→1), à partir de sa pose de référence.
 * Jambe : pose avant (pied devant) → appui sous la hanche → poussée (pied derrière) → retour genou haut → avant.
 * L'autre jambe est décalée d'un demi-cycle ; les bras balancent à l'opposé des jambes ; le corps monte et descend.
 */
function poseAuTemps(q: Pose, phase: number): Pose {
  const h = q.hanche;
  const appuiG: Pt = [h[0] + (q.genouAv[0] - h[0]) * 0.45 + 4, h[1] + 42];
  const appuiP: Pt = [h[0] + 2, -2];
  const retourG: Pt = [h[0] + (q.genouAv[0] - h[0]) * 0.75 + 6, h[1] + 26];
  const retourP: Pt = [h[0] - 14, h[1] + 52];
  const genoux: Pt[] = [q.genouAv, appuiG, q.genouAr, retourG];
  const pieds: Pt[] = [q.piedAv, appuiP, q.piedAr, retourP];
  // le corps est plus bas pendant l'appui (phases 0,25 et 0,75), plus haut pendant les phases de vol
  const bas = 3 * (1 - Math.cos(4 * Math.PI * phase)) / 2;
  const B = (v: Pt): Pt => [v[0], v[1] + bas];
  const brasA = (ph: number): [Pt, Pt] => [cycle([q.coudeAr, q.coudeAv], ph), cycle([q.mainAr, q.mainAv], ph)];
  const [coudeAv, mainAv] = brasA(phase + 0.5);
  const [coudeAr, mainAr] = brasA(phase);
  return {
    hanche: B(h), cou: B(q.cou), tete: B(q.tete),
    genouAv: B(cycle(genoux, phase)), piedAv: cycle(pieds, phase),
    genouAr: B(cycle(genoux, phase + 0.5)), piedAr: cycle(pieds, phase + 0.5),
    coudeAv: B(coudeAv), mainAv: B(mainAv), coudeAr: B(coudeAr), mainAr: B(mainAr),
  };
}

/**
 * Un coureur peint (peau, maillot, short, chaussures, ombre au sol), pieds au sol en (x, y).
 * `maillot` porte la couleur de ce qu'il représente (ex. la filière énergétique), `dossard` s'écrit dessus.
 * `foulee` (secondes) : il COURT sur place, comme sur un tapis roulant — un cycle complet de foulée par période
 * (05/12/2026, l'utilisateur : « il doit courir comme sur le tapis roulant »). Le sprinteur a la foulée la plus rapide.
 *
 * Coordonnées ABSOLUES, sans `transform` sur un groupe : le filtre « craie » du lecteur (SVGSchemaViewer) est en
 * `userSpaceOnUse` sur la surface du schéma ; dans un groupe déplacé ou agrandi, sa région ne couvre plus la forme et
 * la forme disparaît. L'animation change donc les coordonnées elles-mêmes (`<animate>` sur `d`, `cx`, `cy`).
 */
export function coureur(p: string, x: number, y: number, { pose = 'endurance', echelle = 1, maillot = '#38bdf8', short = '#1e293b', dossard = '', foulee = 0, nom = '', glisse = [], duree = 0, sens = 1 }:
  { pose?: keyof typeof POSES_COURSE | Pose; echelle?: number; maillot?: string; short?: string; dossard?: string; foulee?: number;
    /** nom du personnage quand `pose` est une pose sur mesure (id de ses dégradés) */ nom?: string;
    /** déplacement horizontal (unités du schéma) à chaque image, sur `duree` secondes : le personnage AVANCE (Physique) */ glisse?: number[]; duree?: number;
    /** 1 : regarde vers la droite ; −1 : vers la gauche (dessin en miroir) */ sens?: 1 | -1 } = {}): string {
  const k = echelle;
  const f = (v: number) => v.toFixed(1);
  const P = (b: Pt) => `${f(b[0])} ${f(b[1])}`;
  const id = `${p}-${typeof pose === 'string' ? pose : nom || 'perso'}`;
  const ref = typeof pose === 'string' ? POSES_COURSE[pose] : pose;
  const N = glisse.length > 1 ? glisse.length : foulee > 0 ? 12 : 1;
  // la géométrie de chaque image du cycle
  const images = Array.from({ length: N }, (_, i) => {
    const phase = glisse.length > 1 ? (foulee > 0 ? (i / N) * duree / foulee : 0) : i / N;
    const q0 = N > 1 && foulee > 0 ? poseAuTemps(ref, phase) : ref;
    const gx = glisse.length > 1 ? glisse[i] : 0;
    const T = (b: Pt): Pt => [x + gx + sens * b[0] * k, y + b[1] * k];
    const q = Object.fromEntries(Object.entries(q0).map(([n, v]) => [n, T(v as Pt)])) as unknown as Pose;
    const epaule: Pt = [q.cou[0] - 2 * k, q.cou[1] + 6 * k];
    const dx = q.cou[0] - q.hanche[0], dy = q.cou[1] - q.hanche[1];
    const L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const dec = (b: Pt, d: number): string => P([b[0] + nx * d * k, b[1] + ny * d * k]);
    const vers = (a: Pt, b: Pt, t: number, d = 0): Pt => [a[0] + (b[0] - a[0]) * t + d * k, a[1] + (b[1] - a[1]) * t];
    const t = q.tete, r = 12.5 * k, rs = sens * r;
    const ligne = (a: Pt, b2: Pt) => `M${P(a)} L${P(b2)}`;
    return {
      brasArH: ligne(epaule, q.coudeAr), brasArB: ligne(q.coudeAr, q.mainAr),
      jambeArH: ligne(q.hanche, q.genouAr), jambeArB: ligne(q.genouAr, q.piedAr),
      jambeAvH: ligne(q.hanche, q.genouAv), jambeAvB: ligne(q.genouAv, q.piedAv),
      brasAvH: ligne(epaule, q.coudeAv), brasAvB: ligne(q.coudeAv, q.mainAv),
      piedArX: f(q.piedAr[0] + 5 * sens * k), piedArY: f(q.piedAr[1] + 2 * k),
      piedAvX: f(q.piedAv[0] + 5 * sens * k), piedAvY: f(q.piedAv[1] + 2 * k),
      short: `M${dec(q.hanche, 12)} L${dec(q.hanche, -12)} L${P(vers(q.hanche, q.genouAr, 0.35, -6))} L${P(vers(q.hanche, q.genouAv, 0.4, 6))} Z`,
      buste: `M${dec(q.cou, 13)} L${dec(q.hanche, 11)} L${dec(q.hanche, -11)} L${dec(q.cou, -12)} Z`,
      cou: ligne(q.cou, [t[0] - 3 * sens * k, t[1] + 8 * k]),
      teteX: f(t[0]), teteY: f(t[1]),
      cheveux: `M${P([t[0] - rs, t[1] - 0.15 * r])} C${P([t[0] - rs, t[1] - 1.3 * r])} ${P([t[0] + 0.8 * rs, t[1] - 1.45 * r])} ${P([t[0] + rs, t[1] - 0.4 * r])} C${P([t[0] + 0.3 * rs, t[1] - 0.7 * r])} ${P([t[0] - 0.3 * rs, t[1] - 0.65 * r])} ${P([t[0] - rs, t[1] - 0.15 * r])} Z`,
      oeilX: f(t[0] + 0.56 * rs), oeilY: f(t[1] - 0.08 * r),
      dossard: vers(q.hanche, q.cou, 0.55), angle: Math.atan2(dy, dx) * 180 / Math.PI + 90,
    };
  });
  type Image = typeof images[number];
  const i0 = images[0];
  // un attribut : sa valeur à l'image 0, et son animation sur le cycle si le coureur court
  const anim = (cle: keyof Image, attr: string) => N > 1
    ? `<animate attributeName="${attr}" values="${[...images, images[0]].map(im => im[cle]).join(';')}" dur="${glisse.length > 1 ? duree : foulee}s" repeatCount="indefinite"/>`
    : '';
  const chemin = (cle: keyof Image, style: string) => `<path d="${i0[cle]}" ${style}>${anim(cle, 'd')}</path>`;
  const membre = (h: keyof Image, b2: keyof Image, w1: number, w2: number, fond = false) => {
    const o = fond ? ' opacity="0.8"' : '';
    return chemin(h, `stroke="url(#${p}-membre)" stroke-width="${f(w1 * k)}" stroke-linecap="round" fill="none"${o}`)
      + chemin(b2, `stroke="url(#${p}-membre)" stroke-width="${f(w2 * k)}" stroke-linecap="round" fill="none"${o}`);
  };
  const chaussure = (cx: keyof Image, cy: keyof Image) =>
    `<ellipse cx="${i0[cx]}" cy="${i0[cy]}" rx="${f(11 * k)}" ry="${f(5 * k)}" fill="#f8fafc" stroke="#334155" stroke-width="1.5">${anim(cx, 'cx')}${anim(cy, 'cy')}</ellipse>`;
  const d = i0.dossard;
  return `<g>
    <defs>${tissu(p, `${pose}-m`, maillot)}${tissu(p, `${pose}-s`, short)}</defs>
    <ellipse cx="${f(x + (glisse[0] || 0))}" cy="${f(y + 2 * k)}" rx="${f(46 * k)}" ry="${f(7 * k)}" fill="url(#${p}-ombre)">${glisse.length > 1 ? `<animate attributeName="cx" values="${[...glisse, glisse[0]].map(g => f(x + g)).join(';')}" dur="${duree}s" repeatCount="indefinite"/>` : ''}</ellipse>
    ${membre('brasArH', 'brasArB', 10, 8, true)}
    ${membre('jambeArH', 'jambeArB', 17, 11, true)}${chaussure('piedArX', 'piedArY')}
    ${chemin('short', `fill="url(#${id}-s)"`)}
    ${membre('jambeAvH', 'jambeAvB', 17, 11)}${chaussure('piedAvX', 'piedAvY')}
    ${chemin('buste', `fill="url(#${id}-m)" stroke="#0f172a" stroke-opacity="0.35" stroke-width="1.2" stroke-linejoin="round"`)}
    ${dossard && N === 1 ? `<g transform="rotate(${i0.angle.toFixed(0)} ${P(d)})"><rect x="${f(d[0] - 11 * k)}" y="${f(d[1] - 7 * k)}" width="${f(22 * k)}" height="${f(14 * k)}" rx="2" fill="#f8fafc"/><text x="${f(d[0])}" y="${f(d[1] + 3.5 * k)}" text-anchor="middle" font-size="${f(8.5 * k)}" font-weight="700" fill="#0b1f2a" font-family="system-ui">${dossard}</text></g>` : ''}
    ${chemin('cou', `stroke="url(#${p}-membre)" stroke-width="${f(8 * k)}" stroke-linecap="round" fill="none"`)}
    ${membre('brasAvH', 'brasAvB', 10, 8)}
    <circle cx="${i0.teteX}" cy="${i0.teteY}" r="${f(12.5 * k)}" fill="url(#${p}-peau)">${anim('teteX', 'cx')}${anim('teteY', 'cy')}</circle>
    ${chemin('cheveux', `fill="url(#${p}-cheveux)"`)}
    <circle cx="${i0.oeilX}" cy="${i0.oeilY}" r="${f(1.4 * k)}" fill="#1c110a">${anim('oeilX', 'cx')}${anim('oeilY', 'cy')}</circle>
  </g>`;
}

/**
 * Le sol qui défile sous un coureur, comme un tapis roulant : des marques blanches qui filent vers l'arrière.
 * `periode` (s) : temps pour qu'une marque parcoure un intervalle — plus court = plus vite.
 */
export function solQuiDefile(p: string, x1: number, x2: number, y: number, { route = false, periode = 0.5, epaisseur = 26 } = {}): string {
  const fond = route ? `url(#${p}-route)` : `url(#${p}-piste)`;
  const pas = route ? 70 : 46, trait = route ? 30 : 14;
  return `<g>
    <path d="M${x1} ${y} L${x2} ${y} L${x2 + 8} ${y + epaisseur} L${x1 - 8} ${y + epaisseur} Z" fill="${fond}"/>
    <line x1="${x1 - 4}" y1="${y + epaisseur / 2}" x2="${x2 + 4}" y2="${y + epaisseur / 2}" stroke="#f8fafc" stroke-opacity="0.85" stroke-width="${route ? 3 : 4}" stroke-dasharray="${trait} ${pas - trait}">
      <animate attributeName="stroke-dashoffset" values="0;${pas}" dur="${periode}s" repeatCount="indefinite"/>
    </line>
    ${route ? '' : `<line x1="${x1 - 6}" y1="${y + epaisseur - 3}" x2="${x2 + 6}" y2="${y + epaisseur - 3}" stroke="#f8fafc" stroke-opacity="0.6" stroke-width="2"/>`}
  </g>`;
}

/** Une jauge de réserve peinte (réservoir vertical) : `niveau` 0→1, couleur de la réserve. */
export function reservoir(p: string, nom: string, x: number, y: number, l: number, h: number, niveau: number, couleur: string): string {
  const hn = Math.max(0, Math.min(1, niveau)) * (h - 6);
  return `<g>
    <defs><linearGradient id="${p}-res-${nom}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${couleur}" stop-opacity="0.65"/><stop offset="0.45" stop-color="${couleur}"/><stop offset="1" stop-color="${couleur}" stop-opacity="0.55"/></linearGradient></defs>
    <rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${l / 3}" fill="#0f172a" fill-opacity="0.55" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="${x + 3}" y="${y + h - 3 - hn}" width="${l - 6}" height="${hn}" rx="${(l - 6) / 3}" fill="url(#${p}-res-${nom})"/>
    <rect x="${x + 5}" y="${y + 6}" width="${Math.max(2, l * 0.14)}" height="${h - 14}" rx="2" fill="#fff" fill-opacity="0.18"/>
  </g>`;
}

/** Un chronomètre peint, l'affichage écrit dessus. */
export function chrono(p: string, x: number, y: number, r: number, affichage: string, couleur = '#e2e8f0'): string {
  return `<g>
    <defs><radialGradient id="${p}-chrono" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#94a3b8"/></radialGradient></defs>
    <rect x="${x - 4}" y="${y - r - 9}" width="8" height="7" rx="2" fill="#94a3b8"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}-chrono)" stroke="#475569" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="${r - 5}" fill="#0b1f2a"/>
    <text x="${x}" y="${y + r * 0.22}" text-anchor="middle" font-size="${Math.max(15, r * (affichage.length > 4 ? 0.46 : 0.62)).toFixed(0)}" font-weight="700" fill="${couleur}" font-family="system-ui">${affichage}</text>
  </g>`;
}


// ── SVT énergie et muscle ──
// (05/12/2026) Objets peints des chapitres « énergie » et « muscle » : molécules du lexique (glucose = 6 billes jaunes,
// ATP doré, O₂ rouge, H⁺ rose, e⁻ bleu ciel, NADH cyan…), cellule, mitochondrie, levure, verrerie, bras, myographe,
// sarcomère. Mêmes couleurs que `shared/lexique/lexique.js` et `lexique-muscle.js`. Coordonnées absolues partout.

type RGB = [number, number, number];
const n1 = (v: number) => (Math.round(v * 10) / 10).toString();
const rgbE = (c: RGB, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const eclaircir = (c: RGB, k: number): RGB => c.map(v => v + (255 - v) * k) as RGB;
const assombrir = (c: RGB, k: number): RGB => c.map(v => v * (1 - k)) as RGB;

/** Les teintes du lexique visuel (docs/lexique-visuel/README.md). */
export const TEINTES_SVT: Record<string, RGB> = {
  carbone: [250, 204, 21], hydrogene: [235, 240, 245], oxygene: [235, 85, 70], proton: [244, 114, 182],
  electron: [96, 200, 250], atp: [250, 190, 60], adp: [150, 150, 150], pi: [240, 140, 60], nad: [34, 190, 220],
  fad: [110, 200, 90], proteine: [160, 120, 240], calcium: [207, 219, 232], actine: [255, 122, 47], myosine: [79, 155, 255],
  chlorophylle: [96, 190, 70], levure: [236, 200, 130],
};

/** Un mouvement : positions absolues successives (cycle régulier) et/ou opacités, sur `dur` secondes. */
export interface Mvt { dur: number; x?: number[]; y?: number[]; o?: number[]; debut?: number }
/** Une animation d'attribut sur des valeurs régulièrement espacées dans le temps (boucle). `debut` < 0 : déphasage. */
export function anime(attr: string, valeurs: (number | string)[], dur: number, debut = 0): string {
  const v = valeurs.map(x => (typeof x === 'number' ? n1(x) : x)).join(';');
  return `<animate attributeName="${attr}" values="${v}" dur="${dur}s"${debut ? ` begin="${debut}s"` : ''} repeatCount="indefinite"/>`;
}
/** Le point de départ d'un mouvement (sa première position), ou (x, y). */
const depart = (m: Mvt | undefined, x: number, y: number): [number, number] => [m?.x ? m.x[0] : x, m?.y ? m.y[0] : y];

/** Dégradés des objets de SVT (billes, cellule, mitochondrie, chair, verre…). Une fois par schéma, comme `defsPeinture`. */
export function defsSvt(p: string): string {
  const bille = (nom: string, c: RGB) => `<radialGradient id="${p}-b-${nom}" cx="35%" cy="32%" r="70%"><stop offset="0" stop-color="${rgbE(eclaircir(c, 0.7))}"/><stop offset="0.5" stop-color="${rgbE(c)}"/><stop offset="1" stop-color="${rgbE(assombrir(c, 0.5))}"/></radialGradient>`;
  const carte = (nom: string, c: RGB) => `<linearGradient id="${p}-c-${nom}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgbE(eclaircir(c, 0.6))}"/><stop offset="0.45" stop-color="${rgbE(c)}"/><stop offset="1" stop-color="${rgbE(assombrir(c, 0.45))}"/></linearGradient>`;
  return `<defs>
    ${Object.entries(TEINTES_SVT).map(([k, c]) => bille(k, c) + carte(k, c)).join('')}
    <radialGradient id="${p}-hyalo" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="rgb(170,240,200)" stop-opacity="0.55"/><stop offset="0.55" stop-color="rgb(96,200,150)" stop-opacity="0.4"/><stop offset="1" stop-color="rgb(40,130,110)" stop-opacity="0.42"/></radialGradient>
    <radialGradient id="${p}-noyau" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="rgb(215,190,255)"/><stop offset="0.6" stop-color="rgb(150,110,220)"/><stop offset="1" stop-color="rgb(90,60,160)"/></radialGradient>
    <linearGradient id="${p}-mito-esp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(255,205,140)"/><stop offset="0.5" stop-color="rgb(255,176,110)"/><stop offset="1" stop-color="rgb(240,100,62)"/></linearGradient>
    <radialGradient id="${p}-matrice" cx="38%" cy="35%" r="75%"><stop offset="0" stop-color="rgb(170,225,255)"/><stop offset="0.6" stop-color="rgb(86,180,236)"/><stop offset="1" stop-color="rgb(40,110,180)"/></radialGradient>
    <linearGradient id="${p}-reflet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${p}-levure" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="rgb(248,232,192)"/><stop offset="0.6" stop-color="rgb(236,200,130)"/><stop offset="1" stop-color="rgb(176,136,70)"/></radialGradient>
    <linearGradient id="${p}-verre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0f2fe" stop-opacity="0.34"/><stop offset="0.18" stop-color="#e0f2fe" stop-opacity="0.08"/><stop offset="0.8" stop-color="#e0f2fe" stop-opacity="0.05"/><stop offset="1" stop-color="#e0f2fe" stop-opacity="0.3"/></linearGradient>
    <linearGradient id="${p}-jus" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgb(214,170,90)" stop-opacity="0.75"/><stop offset="0.45" stop-color="rgb(240,205,130)" stop-opacity="0.8"/><stop offset="1" stop-color="rgb(170,120,50)" stop-opacity="0.8"/></linearGradient>
    <linearGradient id="${p}-chair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6a0a8"/><stop offset="0.35" stop-color="#d9465a"/><stop offset="1" stop-color="#7f1d2d"/></linearGradient>
    <linearGradient id="${p}-tendon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#b8c4d4"/></linearGradient>
    <linearGradient id="${p}-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#64748b"/><stop offset="0.4" stop-color="#e2e8f0"/><stop offset="1" stop-color="#475569"/></linearGradient>
    <linearGradient id="${p}-metalv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="0.5" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient>
    <linearGradient id="${p}-bois" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98252"/><stop offset="1" stop-color="#6b4226"/></linearGradient>
    <linearGradient id="${p}-myosine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset="0.3" stop-color="#4f9bff"/><stop offset="0.7" stop-color="#2563eb"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
    <linearGradient id="${p}-fibre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc0cc"/><stop offset="0.35" stop-color="#fb7f98"/><stop offset="1" stop-color="#a01d40"/></linearGradient>
    <linearGradient id="${p}-ecran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2530"/><stop offset="1" stop-color="#05141a"/></linearGradient>
    <linearGradient id="${p}-tambour" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f3f46"/><stop offset="0.25" stop-color="#e7e5e4"/><stop offset="0.6" stop-color="#d6d3d1"/><stop offset="1" stop-color="#57534e"/></linearGradient>
    <linearGradient id="${p}-paroi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bef264"/><stop offset="1" stop-color="#4d7c0f"/></linearGradient>
    <radialGradient id="${p}-vacuole" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e0f7ff" stop-opacity="0.55"/><stop offset="1" stop-color="#5fb4d4" stop-opacity="0.4"/></radialGradient>
    <radialGradient id="${p}-soleil" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbeb"/><stop offset="0.45" stop-color="#fde047"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-eclat" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe0" stop-opacity="0.95"/><stop offset="0.4" stop-color="#facc15" stop-opacity="0.55"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-chaleur" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fb923c" stop-opacity="0.75"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></radialGradient>
  </defs>`;
}

/** Une bille peinte (atome, ion, molécule) de la teinte `nom` de TEINTES_SVT, avec son reflet ; `m` la déplace. */
export function billeSvt(p: string, nom: string, x: number, y: number, r0: number, m?: Mvt, texte = '', couleurTexte = '#0b1f2a'): string {
  // Une bille marquée (H⁺, e⁻, Pi…) garde un texte lisible : rayon ≥ 11 et lettres ≥ 15 une fois affichées.
  const r = texte ? Math.max(r0, 11) : r0;
  const fonte = Math.max(r * 1.05, 15);
  const [x0, y0] = depart(m, x, y);
  const op = m?.o ? ` opacity="${m.o[0]}"` : '';
  return `<g${op}>${m?.o ? anime('opacity', m.o, m.dur, m.debut) : ''}<circle cx="${n1(x0)}" cy="${n1(y0)}" r="${n1(r)}" fill="url(#${p}-b-${nom})">${mvNoO(m, 0, 0)}</circle>`
    + `<circle cx="${n1(x0 - r * 0.33)}" cy="${n1(y0 - r * 0.36)}" r="${n1(r * 0.28)}" fill="#fff" fill-opacity="0.55">${mvNoO(m, -r * 0.33, -r * 0.36)}</circle>`
    + (texte ? `<text x="${n1(x0)}" y="${n1(y0 + fonte * 0.37)}" text-anchor="middle" font-size="${n1(fonte)}" font-weight="700" fill="${couleurTexte}" font-family="system-ui">${texte}${mvNoO(m, 0, fonte * 0.37, 'x', 'y')}</text>` : '') + '</g>';
}
/** Les animations de position (sans l'opacité, portée par le groupe), décalées de (ox, oy). */
function mvNoO(m: Mvt | undefined, ox: number, oy: number, ax = 'cx', ay = 'cy'): string {
  if (!m) return '';
  return (m.x ? anime(ax, m.x.map(v => v + ox), m.dur, m.debut) : '') + (m.y ? anime(ay, m.y.map(v => v + oy), m.dur, m.debut) : '');
}

/**
 * Une molécule en billes : `atomes` = [teinte, dx, dy, r] relatifs au centre (x, y) ; `liaisons` = paires d'indices.
 * `m` (positions successives du centre, et opacités) la déplace d'un bloc.
 */
export function moleculeSvt(p: string, x: number, y: number, atomes: [string, number, number, number][], liaisons: [number, number][], m?: Mvt, ep = 4): string {
  const [x0, y0] = depart(m, x, y);
  const op = m?.o ? ` opacity="${m.o[0]}"` : '';
  const deplace = (dx: number, dy: number): Mvt | undefined => m ? { dur: m.dur, debut: m.debut, x: m.x?.map(v => v + dx), y: m.y?.map(v => v + dy) } : undefined;
  const liens = liaisons.map(([i, j]) => {
    const a = atomes[i], b = atomes[j];
    const anim = m ? (m.x ? anime('x1', m.x.map(v => v + a[1]), m.dur, m.debut) + anime('x2', m.x.map(v => v + b[1]), m.dur, m.debut) : '')
      + (m.y ? anime('y1', m.y.map(v => v + a[2]), m.dur, m.debut) + anime('y2', m.y.map(v => v + b[2]), m.dur, m.debut) : '') : '';
    return `<line x1="${n1(x0 + a[1])}" y1="${n1(y0 + a[2])}" x2="${n1(x0 + b[1])}" y2="${n1(y0 + b[2])}" stroke="rgb(200,200,190)" stroke-width="${n1(ep)}" stroke-linecap="round">${anim}</line>`;
  }).join('');
  const billes = atomes.map(([t, dx, dy, r]) => billeSvt(p, t, x + dx, y + dy, r, deplace(dx, dy))).join('');
  return `<g${op}>${m?.o ? anime('opacity', m.o, m.dur, m.debut) : ''}${liens}${billes}</g>`;
}

/** Une chaîne droite de `n` carbones (pas 28·k) — le glucose (6), l'acide pyruvique (3), l'éthanol (2). */
const chaineC = (n: number, k: number): [string, number, number, number][] => Array.from({ length: n }, (_, i) => ['carbone', (i - (n - 1) / 2) * 28 * k, 0, 12 * k]);
const liensChaine = (n: number): [number, number][] => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
/** LE GLUCOSE : chaîne droite de 6 billes jaunes. */
export const glucoseSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => moleculeSvt(p, x, y, chaineC(6, k), liensChaine(6), m, 4 * k);
/** L'ACIDE PYRUVIQUE : 3 billes jaunes (la moitié du glucose). */
export const pyruvateSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => moleculeSvt(p, x, y, chaineC(3, k), liensChaine(3), m, 4 * k);
/** L'ACIDE LACTIQUE : 3 carbones + 2 hydrogènes blancs sur celui du milieu. */
export const lactiqueSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => moleculeSvt(p, x, y,
  [...chaineC(3, k), ['hydrogene', -10 * k, -19 * k, 5 * k], ['hydrogene', 10 * k, -19 * k, 5 * k]], [[0, 1], [1, 2], [1, 3], [1, 4]], m, 4 * k);
/** L'ÉTHANOL : 2 carbones + 2 hydrogènes. */
export const ethanolSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => moleculeSvt(p, x, y,
  [...chaineC(2, k), ['hydrogene', -10 * k, -19 * k, 5 * k], ['hydrogene', 10 * k, -19 * k, 5 * k]], [[0, 1], [0, 2], [1, 3]], m, 4 * k);
/** CO₂ : un carbone jaune entre deux oxygènes rouges. */
export const co2Svt = (p: string, x: number, y: number, k = 1, m?: Mvt) => moleculeSvt(p, x, y,
  [['oxygene', -15 * k, 0, 8 * k], ['oxygene', 15 * k, 0, 8 * k], ['carbone', 0, 0, 9 * k]], [[0, 2], [1, 2]], m, 3 * k);
/** O₂ : deux billes rouges. */
export const o2Svt = (p: string, x: number, y: number, k = 1, m?: Mvt) => moleculeSvt(p, x, y,
  [['oxygene', -7 * k, 0, 8 * k], ['oxygene', 7 * k, 0, 8 * k]], [[0, 1]], m, 3 * k);
/** H₂O : un oxygène rouge et deux hydrogènes blancs. */
export const h2oSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => moleculeSvt(p, x, y,
  [['hydrogene', -8 * k, 7 * k, 5 * k], ['hydrogene', 8 * k, 7 * k, 5 * k], ['oxygene', 0, 0, 8 * k]], [[0, 2], [1, 2]], m, 2.5 * k);

/** La carte d'énergie : ATP dorée (etat 'atp') ou ADP grise, « ATP » écrit dessus (lexique). */
export function carteAtp(p: string, x: number, y: number, etat: 'atp' | 'adp' = 'atp', k0 = 1, m?: Mvt): string {
  const k = Math.max(k0, 1); // jamais plus petite : « ATP » reste lisible (≥ 15)
  const w = 50 * k, h = 22 * k, [x0, y0] = depart(m, x, y);
  const op = m?.o ? ` opacity="${m.o[0]}"` : '';
  const mv = (ox: number, oy: number, ax = 'x', ay = 'y') => mvNoO(m, ox, oy, ax, ay);
  const nom = etat === 'atp' ? 'atp' : 'adp';
  return `<g${op}>${m?.o ? anime('opacity', m.o, m.dur, m.debut) : ''}`
    + (etat === 'atp' ? `<circle cx="${n1(x0)}" cy="${n1(y0)}" r="${n1(30 * k)}" fill="url(#${p}-eclat)" opacity="0.5">${mv(0, 0, 'cx', 'cy')}</circle>` : '')
    + `<rect x="${n1(x0 - w / 2)}" y="${n1(y0 - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(h * 0.45)}" fill="url(#${p}-c-${nom})" stroke="${etat === 'atp' ? '#8a5a06' : '#3f3f46'}" stroke-width="1">${mv(-w / 2, -h / 2)}</rect>`
    + `<rect x="${n1(x0 - w / 2 + 6 * k)}" y="${n1(y0 - h / 2 + 2 * k)}" width="${n1(w - 12 * k)}" height="${n1(h * 0.26)}" rx="${n1(h * 0.13)}" fill="#fff" fill-opacity="0.35">${mv(-w / 2 + 6 * k, -h / 2 + 2 * k)}</rect>`
    + `<text x="${n1(x0)}" y="${n1(y0 + 5.5 * k)}" text-anchor="middle" font-size="${n1(15 * k)}" font-weight="800" fill="${etat === 'atp' ? '#3c2800' : '#f8fafc'}" font-family="system-ui">${etat === 'atp' ? 'ATP' : 'ADP'}${mv(0, 5.5 * k)}</text></g>`;
}
/** Le phosphate Pi : bille orange marquée « Pi ». */
export const piSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => billeSvt(p, 'pi', x, y, 10 * k, m, 'Pi', '#2a1400');
/** Un proton H⁺ (bille rose). */
export const protonSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => billeSvt(p, 'proton', x, y, 9 * k, m, 'H⁺', '#3b0a24');
/** Un électron (bille bleu ciel). */
export const electronSvt = (p: string, x: number, y: number, k = 1, m?: Mvt) => billeSvt(p, 'electron', x, y, 8 * k, m, 'e⁻', '#06283d');
/** Le taxi NAD⁺ / NADH,H⁺ (capsule cyan) ou FAD / FADH₂ (capsule verte). */
export function taxiSvt(p: string, x: number, y: number, sorte: 'nad' | 'fad', reduit: boolean, k0 = 1, m?: Mvt): string {
  const k = Math.max(k0, 1); // jamais plus petit : « NADH,H⁺ » reste lisible (≥ 15)
  const txt = sorte === 'nad' ? (reduit ? 'NADH,H⁺' : 'NAD⁺') : (reduit ? 'FADH₂' : 'FAD');
  const w = (sorte === 'nad' ? (reduit ? 84 : 56) : (reduit ? 70 : 50)) * k, h = 24 * k, [x0, y0] = depart(m, x, y);
  const op = m?.o ? ` opacity="${m.o[0]}"` : '';
  const mv = (ox: number, oy: number) => mvNoO(m, ox, oy, 'x', 'y');
  return `<g${op}>${m?.o ? anime('opacity', m.o, m.dur, m.debut) : ''}<rect x="${n1(x0 - w / 2)}" y="${n1(y0 - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(h / 2)}" fill="url(#${p}-c-${sorte})" stroke="${rgbE(assombrir(TEINTES_SVT[sorte], 0.5))}" stroke-width="1">${mv(-w / 2, -h / 2)}</rect>`
    + `<text x="${n1(x0)}" y="${n1(y0 + 5 * k)}" text-anchor="middle" font-size="${n1(15 * k)}" font-weight="800" fill="#062a33" font-family="system-ui">${txt}${mv(0, 5 * k)}</text></g>`;
}

/** Un éclat d'énergie (étoile lumineuse) qui pulse. */
export function eclatSvt(p: string, x: number, y: number, r: number, dur = 1.2, debut = 0): string {
  return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="url(#${p}-eclat)">${anime('r', [r * 0.4, r, r * 0.4], dur, debut)}${anime('opacity', [0.3, 1, 0.3], dur, debut)}</circle>`;
}

/** Générateur pseudo-aléatoire déterministe (même dessin à chaque affichage). */
function hasard(graine: number): () => number {
  let s = (graine >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

/**
 * Une cellule animale en coupe peinte : hyaloplasme vert d'eau granuleux, membrane dorée, noyau violet et nucléole,
 * ombre portée et reflet (lexique `cellule`). Contour légèrement irrégulier (une vraie cellule n'est pas une ellipse).
 */
export function celluleSvt(p: string, cx: number, cy: number, rx: number, ry: number, o: { noyau?: [number, number, number]; graine?: number; grains?: number } = {}): string {
  const al = hasard(o.graine ?? 7);
  const N = 36, bosses = Array.from({ length: 5 }, () => [al() * 0.05, al() * 6.28] as const);
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const k = 1 + bosses.reduce((s, [amp, ph], j) => s + amp * Math.sin((j + 2) * a + ph), 0);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as [number, number];
  });
  const mi = (i: number): [number, number] => { const q = pts[i % N], r = pts[(i + 1) % N]; return [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; };
  const d = `M${n1(mi(N - 1)[0])} ${n1(mi(N - 1)[1])}` + pts.map((q, i) => ` Q${n1(q[0])} ${n1(q[1])} ${n1(mi(i)[0])} ${n1(mi(i)[1])}`).join('') + 'Z';
  const grains = Array.from({ length: o.grains ?? 70 }, () => {
    const a = al() * 6.28, r = Math.sqrt(al()) * 0.9;
    return `<circle cx="${n1(cx + Math.cos(a) * rx * r)}" cy="${n1(cy + Math.sin(a) * ry * r)}" r="${n1(0.9 + al() * 1.6)}" fill="#dcffe6" fill-opacity="0.28"/>`;
  }).join('');
  const nn = o.noyau;
  return `<g>
    <ellipse cx="${n1(cx + 6)}" cy="${n1(cy + 10)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="#000" fill-opacity="0.28"/>
    <path d="${d}" fill="url(#${p}-hyalo)" stroke="rgb(250,204,96)" stroke-width="4"/>
    <path d="${d}" fill="none" stroke="#fff3c4" stroke-width="1.2" stroke-opacity="0.8"/>
    ${grains}
    <ellipse cx="${n1(cx - rx * 0.35)}" cy="${n1(cy - ry * 0.5)}" rx="${n1(rx * 0.45)}" ry="${n1(ry * 0.22)}" fill="url(#${p}-reflet)"/>
    ${nn ? `<circle cx="${n1(nn[0])}" cy="${n1(nn[1])}" r="${n1(nn[2])}" fill="url(#${p}-noyau)" stroke="rgb(225,205,255)" stroke-width="2.5"/>
    <circle cx="${n1(nn[0] + nn[2] * 0.25)}" cy="${n1(nn[1] + nn[2] * 0.15)}" r="${n1(nn[2] * 0.28)}" fill="rgb(80,40,140)" fill-opacity="0.6"/>
    <ellipse cx="${n1(nn[0] - nn[2] * 0.3)}" cy="${n1(nn[1] - nn[2] * 0.45)}" rx="${n1(nn[2] * 0.45)}" ry="${n1(nn[2] * 0.2)}" fill="url(#${p}-reflet)"/>` : ''}
  </g>`;
}

/** Tourne (x, y) de `a` radians autour de (cx, cy). */
const tourne = (x: number, y: number, cx: number, cy: number, a: number): [number, number] =>
  [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];

/**
 * Une mitochondrie en coupe longitudinale peinte (lexique `mitochondrie`) : membrane externe corail, espace
 * intermembranaire orangé, membrane interne dorée en crêtes alternées (replis de la MÊME membrane), matrice bleu
 * lumineux granuleuse, reflet. `angle` en degrés (calculé point par point, sans transform).
 */
export function mitochondrieSvt(p: string, cx: number, cy: number, rx: number, ry: number, o: { cretes?: number; angle?: number; graine?: number } = {}): string {
  const a = ((o.angle ?? 0) * Math.PI) / 180, n = o.cretes ?? 6;
  const T = (x: number, y: number) => { const [u, v] = tourne(x, y, cx, cy, a); return `${n1(u)} ${n1(v)}`; };
  const e = Math.max(3, ry * 0.13), ix = rx - e, iy = ry - e;
  const yEll = (x: number) => iy * Math.sqrt(Math.max(0, 1 - (x * x) / (ix * ix)));
  // membrane interne : on longe le haut de gauche à droite puis le bas de droite à gauche ; aux positions des crêtes,
  // la membrane plonge en doigt vers l'intérieur (crêtes du haut et du bas alternées)
  const w = Math.max(2.5, (2 * ix) / (n + 1) * 0.16);
  const pos = Array.from({ length: n }, (_, i) => -ix + ((i + 1) * 2 * ix) / (n + 1));
  let d = `M${T(cx - ix, cy)}`;
  const doigt = (x: number, haut: boolean) => {
    const s = haut ? -1 : 1, yb = s * yEll(x) - s * 2 * iy * 0.58;
    return ` L${T(cx + x - w * s, cy + s * yEll(x - w * s))} L${T(cx + x - w * s, cy + yb)} Q${T(cx + x, cy + yb - s * 2.2 * w)} ${T(cx + x + w * s, cy + yb)} L${T(cx + x + w * s, cy + s * yEll(x + w * s))}`;
  };
  const pas = 24;
  const arc = (x1: number, x2: number, haut: boolean) => {
    let s = '';
    const k = Math.max(2, Math.ceil(Math.abs(x2 - x1) / (ix / pas)));
    for (let j = 1; j <= k; j++) { const x = x1 + ((x2 - x1) * j) / k; s += ` L${T(cx + x, cy + (haut ? -1 : 1) * yEll(x))}`; }
    return s;
  };
  let xc = -ix;
  pos.forEach((x, i) => { if (i % 2 === 0) { d += arc(xc, x - w, true) + doigt(x, true); xc = x + w; } });
  d += arc(xc, ix, true);
  xc = ix;
  [...pos].reverse().forEach((x, j) => { const i = n - 1 - j; if (i % 2 === 1) { d += arc(xc, x + w, false) + doigt(x, false); xc = x - w; } });
  d += arc(xc, -ix, false) + 'Z';
  const al = hasard(o.graine ?? 5);
  const grains = Array.from({ length: Math.round((rx * ry) / 160) }, () => {
    const gx = (al() * 2 - 1) * ix * 0.9, gy = (al() * 2 - 1) * yEll(gx) * 0.8;
    const [u, v] = tourne(cx + gx, cy + gy, cx, cy, a);
    return `<circle cx="${n1(u)}" cy="${n1(v)}" r="${n1(0.8 + al() * 1.4)}" fill="#ebf8ff" fill-opacity="0.4"/>`;
  }).join('');
  const contour = (r1: number, r2: number) => {
    const N = 48;
    return 'M' + Array.from({ length: N }, (_, i) => { const t = (i / N) * Math.PI * 2; return T(cx + Math.cos(t) * r1, cy + Math.sin(t) * r2); }).join(' L') + 'Z';
  };
  const [rxr, ryr] = tourne(cx - rx * 0.1, cy - ry * 0.55, cx, cy, a);
  return `<g>
    <path d="${contour(rx, ry).replace(/([\d.]+) ([\d.]+)/g, (_s, u, v) => `${n1(+u + 4)} ${n1(+v + 7)}`)}" fill="#000" fill-opacity="0.3"/>
    <path d="${contour(rx, ry)}" fill="url(#${p}-mito-esp)" stroke="rgb(200,60,30)" stroke-width="${n1(Math.max(1.6, Math.min(3.5, ry * 0.08)))}"/>
    <path d="${d}" fill="url(#${p}-matrice)" stroke="rgb(255,222,150)" stroke-width="${n1(Math.max(1.4, Math.min(3, ry * 0.06)))}" stroke-linejoin="round"/>
    ${grains}
    <ellipse cx="${n1(rxr)}" cy="${n1(ryr)}" rx="${n1(rx * 0.7)}" ry="${n1(ry * 0.3)}" fill="url(#${p}-reflet)" opacity="0.8"/>
  </g>`;
}

/** Une levure peinte : cellule ovale beige à paroi épaisse, vacuole, bourgeon, quelques mitochondries si `mitos`. */
export function levureSvt(p: string, x: number, y: number, r: number, o: { bourgeon?: boolean; mitos?: number; graine?: number } = {}): string {
  const al = hasard(o.graine ?? Math.round(x * 7 + y * 13));
  const mitos = Array.from({ length: o.mitos ?? 0 }, () => {
    const t = al() * 6.28, d = 0.45 + al() * 0.2;
    const mx = x + Math.cos(t) * r * d, my = y + Math.sin(t) * r * 0.85 * d;
    return `<ellipse cx="${n1(mx)}" cy="${n1(my)}" rx="${n1(r * 0.2)}" ry="${n1(r * 0.1)}" fill="rgb(240,100,62)" fill-opacity="0.9" stroke="rgb(255,222,150)" stroke-width="0.8"/>`;
  }).join('');
  return `<g>
    ${o.bourgeon ? `<ellipse cx="${n1(x + r * 1.2)}" cy="${n1(y - r * 0.45)}" rx="${n1(r * 0.45)}" ry="${n1(r * 0.38)}" fill="url(#${p}-levure)" stroke="rgb(150,120,70)" stroke-width="${n1(Math.max(1, r * 0.12))}"/>` : ''}
    <ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(r * 1.12)}" ry="${n1(r)}" fill="url(#${p}-levure)" stroke="rgb(150,120,70)" stroke-width="${n1(Math.max(1, r * 0.14))}"/>
    <ellipse cx="${n1(x + r * 0.15)}" cy="${n1(y + r * 0.12)}" rx="${n1(r * 0.38)}" ry="${n1(r * 0.32)}" fill="rgb(170,190,200)" fill-opacity="0.55"/>
    ${mitos}
    <ellipse cx="${n1(x - r * 0.35)}" cy="${n1(y - r * 0.5)}" rx="${n1(r * 0.45)}" ry="${n1(r * 0.2)}" fill="url(#${p}-reflet)"/>
  </g>`;
}

/**
 * Des bulles qui MONTENT dans un liquide (ou dans l'air) de `ybas` à `yhaut`, réparties entre x1 et x2, qui
 * grossissent un peu et s'effacent en haut. `periode` (s) : temps de montée d'une bulle.
 */
export function bullesSvt(x1: number, x2: number, ybas: number, yhaut: number, n: number, periode: number, o: { r?: number; couleur?: string; graine?: number } = {}): string {
  const al = hasard(o.graine ?? 3), r = o.r ?? 4, c = o.couleur ?? '#e6f5ff';
  return Array.from({ length: n }, (_, i) => {
    const x = x1 + (x2 - x1) * ((i + 0.5) / n + (al() - 0.5) * 0.6 / n), deb = -((i / n) * periode + al() * 0.2), rr = r * (0.7 + al() * 0.6);
    const ox = [x, x + 2.5, x - 2, x + 1.5, x];
    return `<circle cx="${n1(x)}" cy="${n1(ybas)}" r="${n1(rr)}" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-opacity="0.85" stroke-width="1.2">${anime('cy', [ybas, yhaut], periode, deb)}${anime('cx', ox, periode, deb)}${anime('r', [rr * 0.7, rr * 1.25], periode, deb)}${anime('opacity', [0, 1, 1, 1, 0], periode, deb)}</circle>`;
  }).join('');
}

/**
 * Un erlenmeyer (fiole conique) en verre peint, contenant un liquide jusqu'à `niveau` (0→1) ; (x, ybas) = milieu du fond.
 * Renvoie aussi la largeur intérieure à une hauteur donnée via `largeurErlen`.
 */
export function erlenmeyerSvt(p: string, x: number, ybas: number, l: number, h: number, niveau: number, liquide = `url(#${p}-jus)`): string {
  const col = l * 0.28, hcol = h * 0.3, yc = ybas - h + hcol;
  const bord = (y: number) => { const t = (ybas - y) / (h - hcol); return col / 2 + (l / 2 - col / 2) * (1 - t); };
  const yn = ybas - (h - hcol) * niveau;
  const fond = `M${n1(x - l / 2)} ${n1(ybas - 6)} Q${n1(x - l / 2)} ${n1(ybas)} ${n1(x - l / 2 + 8)} ${n1(ybas)} L${n1(x + l / 2 - 8)} ${n1(ybas)} Q${n1(x + l / 2)} ${n1(ybas)} ${n1(x + l / 2)} ${n1(ybas - 6)}`;
  return `<g>
    <ellipse cx="${n1(x + 6)}" cy="${n1(ybas + 4)}" rx="${n1(l * 0.55)}" ry="7" fill="#000" fill-opacity="0.35"/>
    <path d="M${n1(x - bord(yn))} ${n1(yn)} L${n1(x - l / 2)} ${n1(ybas - 6)} ${fond.slice(fond.indexOf('Q'))} L${n1(x + bord(yn))} ${n1(yn)} Z" fill="${liquide}"/>
    <ellipse cx="${n1(x)}" cy="${n1(yn)}" rx="${n1(bord(yn))}" ry="3" fill="#fff" fill-opacity="0.25"/>
    <path d="M${n1(x - col / 2)} ${n1(ybas - h)} L${n1(x - col / 2)} ${n1(yc)} L${n1(x - l / 2)} ${n1(ybas - 6)} ${fond.slice(fond.indexOf('Q'))} L${n1(x + col / 2)} ${n1(yc)} L${n1(x + col / 2)} ${n1(ybas - h)}" fill="url(#${p}-verre)" stroke="#e0f2fe" stroke-opacity="0.85" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${n1(x - col / 2 - 4)} ${n1(ybas - h)} L${n1(x + col / 2 + 4)} ${n1(ybas - h)}" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>
    <path d="M${n1(x - l / 2 + 10)} ${n1(ybas - 14)} L${n1(x - col / 2 - 3)} ${n1(yc + 10)}" stroke="#fff" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>
  </g>`;
}

/** Un ballon de baudruche coiffant un goulot en (x, y) ; il GONFLE de r0 à r1 en `dur` s (CO₂ dégagé), puis recommence. */
export function ballonSvt(x: number, y: number, r0: number, r1: number, dur: number, couleur = '#f43f5e'): string {
  const ry = [r0, r1, r1, r0].map(v => v * 1.15), rx = [r0, r1, r1, r0];
  const cy = ry.map(v => y - 8 - v);
  return `<g>
    <path d="M${n1(x - 7)} ${n1(y)} L${n1(x - 5)} ${n1(y - 10)} L${n1(x + 5)} ${n1(y - 10)} L${n1(x + 7)} ${n1(y)} Z" fill="${couleur}"/>
    <ellipse cx="${n1(x)}" cy="${n1(cy[0])}" rx="${n1(rx[0])}" ry="${n1(ry[0])}" fill="${couleur}" fill-opacity="0.85" stroke="#881337" stroke-width="1.5">${anime('rx', rx, dur)}${anime('ry', ry, dur)}${anime('cy', cy, dur)}</ellipse>
    <ellipse cx="${n1(x - r0 * 0.35)}" cy="${n1(cy[0] - r0 * 0.4)}" rx="${n1(r0 * 0.25)}" ry="${n1(r0 * 0.35)}" fill="#fff" fill-opacity="0.45">${anime('cx', rx.map(v => x - v * 0.35), dur)}${anime('cy', cy.map((v, i) => v - ry[i] * 0.4), dur)}${anime('rx', rx.map(v => v * 0.25), dur)}${anime('ry', ry.map(v => v * 0.35), dur)}</ellipse>
  </g>`;
}

/** Un thermomètre de laboratoire peint ; la colonne monte de `bas` à `haut` (0→1) et redescend en `dur` s. */
export function thermometreSvt(p: string, x: number, y: number, h: number, niveaux: number[], dur: number): string {
  const tube = h - 26, yb = y + h - 12;
  const ys = niveaux.map(v => yb - 10 - v * (tube - 14));
  return `<g>
    <rect x="${n1(x - 7)}" y="${n1(y)}" width="14" height="${n1(tube)}" rx="7" fill="#e0f2fe" fill-opacity="0.25" stroke="#e2e8f0" stroke-width="2"/>
    ${Array.from({ length: 7 }, (_, i) => `<line x1="${n1(x + 7)}" y1="${n1(y + 12 + i * (tube - 24) / 6)}" x2="${n1(x + 13)}" y2="${n1(y + 12 + i * (tube - 24) / 6)}" stroke="#cbd5e1" stroke-width="1.5"/>`).join('')}
    <rect x="${n1(x - 3)}" y="${n1(ys[0])}" width="6" height="${n1(yb - ys[0])}" fill="#ef4444">${anime('y', ys, dur)}${anime('height', ys.map(v => yb - v), dur)}</rect>
    <circle cx="${n1(x)}" cy="${n1(yb)}" r="12" fill="url(#${p}-b-oxygene)" stroke="#e2e8f0" stroke-width="2"/>
    <rect x="${n1(x - 4)}" y="${n1(y + 6)}" width="2.5" height="${n1(tube - 16)}" fill="#fff" fill-opacity="0.4"/>
  </g>`;
}

/**
 * Un écran d'acquisition (ExAO) peint : cadre, écran sombre, axes, et une courbe qui S'INSCRIT de gauche à droite
 * en `dur` s (révélée par stroke-dashoffset au rythme du temps). `courbe` : ordonnées 0→1 régulièrement espacées en t.
 */
export function ecranExao(p: string, x: number, y: number, w: number, h: number, courbes: { v: number[]; couleur: string }[], dur: number): string {
  const gx = x + 14, gy = y + 12, gw = w - 26, gh = h - 30;
  const traces = courbes.map(({ v, couleur }) => {
    const pts = v.map((u, i) => [gx + (gw * i) / (v.length - 1), gy + gh - u * gh] as [number, number]);
    return traceQuiSInscrit(pts, couleur, dur, 3);
  }).join('');
  return `<g>
    <rect x="${n1(x + 4)}" y="${n1(y + 6)}" width="${n1(w)}" height="${n1(h)}" rx="8" fill="#000" fill-opacity="0.35"/>
    <rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="8" fill="url(#${p}-metalv)" stroke="#334155" stroke-width="1.5"/>
    <rect x="${n1(x + 6)}" y="${n1(y + 5)}" width="${n1(w - 12)}" height="${n1(h - 16)}" rx="4" fill="url(#${p}-ecran)"/>
    <path d="M${n1(gx)} ${n1(gy - 2)} L${n1(gx)} ${n1(gy + gh)} L${n1(gx + gw)} ${n1(gy + gh)}" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
    ${traces}
    <circle cx="${n1(x + w - 14)}" cy="${n1(y + h - 6)}" r="2.5" fill="#22c55e"/>
  </g>`;
}

/**
 * Une courbe qui s'inscrit au rythme du temps : `pts` régulièrement espacés dans le TEMPS ; la longueur dévoilée à
 * chaque instant est la longueur réelle du tracé jusqu'au point de cet instant (stroke-dashoffset calculé), et une
 * plume suit la pointe. Le tracé reste affiché une seconde puis recommence.
 */
export function traceQuiSInscrit(pts: [number, number][], couleur: string, dur: number, ep = 3, plume = true): string {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1] + 1;
  const garde = Math.max(2, Math.round(pts.length * 0.25));       // le tracé fini reste visible un moment
  const off = [...cum.map(c => L - c), ...Array(garde).fill(1), L];
  const px = [...pts.map(q => q[0]), ...Array(garde).fill(pts[pts.length - 1][0]), pts[0][0]];
  const py = [...pts.map(q => q[1]), ...Array(garde).fill(pts[pts.length - 1][1]), pts[0][1]];
  const total = dur * (pts.length + garde) / pts.length;
  const d = 'M' + pts.map(q => `${n1(q[0])} ${n1(q[1])}`).join(' L');
  return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${ep}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${n1(L)} ${n1(L)}" stroke-dashoffset="${n1(L)}">${anime('stroke-dashoffset', off, total)}</path>`
    + (plume ? `<circle cx="${n1(pts[0][0])}" cy="${n1(pts[0][1])}" r="${n1(ep + 1.5)}" fill="#fff">${anime('cx', px, total)}${anime('cy', py, total)}</circle>` : '');
}

/** Un chemin fusiforme (ventre de muscle) de A à B, de demi-largeur `w` au milieu, renflé un peu vers `cote` (−1/1). */
function fuseau(a: [number, number], b: [number, number], w: number, cote = 1): string {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const m = (t: number, s: number): [number, number] => [a[0] + dx * t + nx * s, a[1] + dy * t + ny * s];
  const P = (q: [number, number]) => `${n1(q[0])} ${n1(q[1])}`;
  const w1 = w * (cote > 0 ? 1.15 : 0.85), w2 = w * (cote > 0 ? 0.85 : 1.15);
  return `M${P(a)} C${P(m(0.25, w1 * 1.1))} ${P(m(0.75, w1 * 1.1))} ${P(b)} C${P(m(0.75, -w2 * 1.1))} ${P(m(0.25, -w2 * 1.1))} ${P(a)}Z`;
}

/**
 * Un bras humain peint, vu de profil (épaule en haut, coude, avant-bras, main tenant un haltère), le biceps peint en
 * rouge sous la peau. Il FLÉCHIT et s'étend en boucle : `angles` (degrés, 0 = avant-bras pendant, 90 = horizontal)
 * sur `dur` s. Le biceps raccourcit et s'épaissit (volume conservé : largeur × longueur constante).
 */
export function brasSvt(p: string, xs: number, ys: number, o: { k?: number; angles?: number[]; dur?: number; haltere?: boolean } = {}): string {
  const k = o.k ?? 1, L1 = 112 * k, L2 = 100 * k, angles = o.angles ?? [25, 120, 25], dur = o.dur ?? 3;
  const E: [number, number] = [xs, ys + L1];
  const P = (q: [number, number]) => `${n1(q[0])} ${n1(q[1])}`;
  const O: [number, number] = [xs + 12 * k, ys + 14 * k];
  const N = 16;
  const phis = Array.from({ length: N + 1 }, (_, i) => {
    const u = (i / N) * (angles.length - 1), j = Math.min(angles.length - 2, Math.floor(u)), t = u - j, l = (1 - Math.cos(Math.PI * t)) / 2;
    return angles[j] + (angles[j + 1] - angles[j]) * l;
  });
  const L0 = (() => { const f = (60 * Math.PI) / 180, I: [number, number] = [E[0] + 24 * k * Math.sin(f) + 9 * k * Math.cos(f), E[1] + 24 * k * Math.cos(f) - 9 * k * Math.sin(f)]; return Math.hypot(I[0] - O[0], I[1] - O[1]); })();
  const images = phis.map(deg => {
    const f = (deg * Math.PI) / 180, u: [number, number] = [Math.sin(f), Math.cos(f)], nrm: [number, number] = [Math.cos(f), -Math.sin(f)];
    const W: [number, number] = [E[0] + L2 * u[0], E[1] + L2 * u[1]];
    const av = (t: number, s: number): [number, number] => [E[0] + u[0] * L2 * t + nrm[0] * s, E[1] + u[1] * L2 * t + nrm[1] * s];
    const avantBras = `M${P(av(-0.08, 15 * k))} L${P(av(1, 9 * k))} L${P(av(1, -10 * k))} L${P(av(-0.08, -16 * k))} Z`;
    const I: [number, number] = [E[0] + 24 * k * u[0] + 9 * k * nrm[0], E[1] + 24 * k * u[1] + 9 * k * nrm[1]];
    const Lb = Math.hypot(I[0] - O[0], I[1] - O[1]);
    const t1 = 0.16, t2 = 0.84, A: [number, number] = [O[0] + (I[0] - O[0]) * t1, O[1] + (I[1] - O[1]) * t1], B: [number, number] = [O[0] + (I[0] - O[0]) * t2, O[1] + (I[1] - O[1]) * t2];
    const w = (10 * k * L0) / Lb;
    return { avantBras, W, ventre: fuseau(A, B, w, 1), tendon: `M${P(O)} L${P(A)} M${P(B)} L${P(I)}`,
      main: W, hx: W[0] + 10 * k * u[0], hy: W[1] + 10 * k * u[1] };
  });
  const an = (vals: (string | number)[], attr: string) => anime(attr, vals, dur);
  const i0 = images[0];
  const bras = `M${P([xs - 20 * k, ys - 6 * k])} C${P([xs - 24 * k, ys + 40 * k])} ${P([xs - 20 * k, ys + 90 * k])} ${P([xs - 16 * k, E[1] + 6 * k])} L${P([xs + 17 * k, E[1] + 2 * k])} C${P([xs + 22 * k, ys + 80 * k])} ${P([xs + 24 * k, ys + 30 * k])} ${P([xs + 18 * k, ys - 8 * k])} Z`;
  return `<g>
    <path d="M${P([xs - 46 * k, ys + 50 * k])} C${P([xs - 50 * k, ys - 10 * k])} ${P([xs - 30 * k, ys - 34 * k])} ${P([xs, ys - 32 * k])} C${P([xs + 26 * k, ys - 30 * k])} ${P([xs + 30 * k, ys - 10 * k])} ${P([xs + 24 * k, ys + 10 * k])} L${P([xs - 20 * k, ys + 60 * k])} Z" fill="url(#${p}-peau)" opacity="0.9"/>
    <path d="${bras}" fill="url(#${p}-membre)" stroke="#8a4b2a" stroke-opacity="0.5" stroke-width="1.2"/>
    <path d="${i0.avantBras}" fill="url(#${p}-membre)" stroke="#8a4b2a" stroke-opacity="0.5" stroke-width="1.2">${an(images.map(im => im.avantBras), 'd')}</path>
    <circle cx="${n1(E[0])}" cy="${n1(E[1])}" r="${n1(15 * k)}" fill="url(#${p}-membre)"/>
    <path d="${i0.tendon}" stroke="#e2e8f0" stroke-width="${n1(4 * k)}" stroke-linecap="round" fill="none">${an(images.map(im => im.tendon), 'd')}</path>
    <path d="${i0.ventre}" fill="url(#${p}-chair)" stroke="#fecdd3" stroke-opacity="0.7" stroke-width="1.2">${an(images.map(im => im.ventre), 'd')}</path>
    ${o.haltere !== false ? `<circle cx="${n1(i0.hx)}" cy="${n1(i0.hy)}" r="${n1(19 * k)}" fill="url(#${p}-metalv)" stroke="#1e293b" stroke-width="2">${an(images.map(im => im.hx), 'cx')}${an(images.map(im => im.hy), 'cy')}</circle>
    <circle cx="${n1(i0.hx)}" cy="${n1(i0.hy)}" r="${n1(6 * k)}" fill="#334155">${an(images.map(im => im.hx), 'cx')}${an(images.map(im => im.hy), 'cy')}</circle>` : ''}
    <circle cx="${n1(i0.main[0])}" cy="${n1(i0.main[1])}" r="${n1(12 * k)}" fill="url(#${p}-peau)">${an(images.map(im => im.main[0]), 'cx')}${an(images.map(im => im.main[1]), 'cy')}</circle>
  </g>`;
}

/**
 * Tension d'un muscle de grenouille (unités relatives) au temps τ (s) pour des stimulations aux instants `stimuli`.
 * Une secousse : latence 10 ms, contraction 35 ms, relâchement plus lent (60 ms de constante, ≈ 0,2 s au total) ; les
 * secousses rapprochées se somment avec saturation : fusion incomplète vers 14 Hz, tétanos lisse vers 40 Hz, plateau
 * ≈ 2,6 fois la secousse isolée (ordre de grandeur d'un gastrocnémien de grenouille).
 */
export function tensionMuscle(tau: number, stimuli: number[]): number {
  const a = 0.035, b = 0.06, lat = 0.01, Tm = 3.2;
  const sec = (u: number) => (u <= 0 ? 0 : u <= a ? (u / a) ** 2 * Math.exp(2 * (1 - u / a)) : ((u - a + b) / b) ** 2 * Math.exp(2 * (1 - (u - a + b) / b)));
  const S = stimuli.reduce((s, t0) => s + sec(tau - t0 - lat), 0);
  return Tm * (1 - Math.exp(-S / Tm));
}

/**
 * Un muscle de grenouille (gastrocnémien) peint, suspendu par l'os du genou à une pince (xm, yh), son tendon tiré vers le
 * bas. `rac` : raccourcissement en px à chaque image (cycle de `dur` s) — il se raccourcit et s'épaissit.
 */
export function muscleGrenouille(p: string, xm: number, yh: number, L: number, rac: number[], dur: number, k = 1): string {
  const P = (q: [number, number]) => `${n1(q[0])} ${n1(q[1])}`;
  const img = rac.map(s => {
    const Lc = L - s, w = 17 * k * Math.sqrt(L / Lc), yb = yh + Lc;
    const A: [number, number] = [xm, yh + 14 * k], B: [number, number] = [xm, yh + Lc * 0.8];
    return { ventre: fuseau(A, B, w, 1), tendon: `M${P(B)} L${P([xm, yb])}`, yb };
  });
  const an = (v: (string | number)[], attr: string) => anime(attr, v, dur);
  return `<g>
    <rect x="${n1(xm - 9 * k)}" y="${n1(yh - 8 * k)}" width="${n1(18 * k)}" height="${n1(24 * k)}" rx="${n1(7 * k)}" fill="#f5f0e1" stroke="#a8a29e" stroke-width="1.5"/>
    <path d="${img[0].tendon}" stroke="#e2e8f0" stroke-width="${n1(5 * k)}" stroke-linecap="round">${an(img.map(i => i.tendon), 'd')}</path>
    <path d="${img[0].ventre}" fill="url(#${p}-chair)" stroke="#fecdd3" stroke-opacity="0.7" stroke-width="1.2">${an(img.map(i => i.ventre), 'd')}</path>
  </g>`;
}

/**
 * Un myographe à cylindre enregistreur, peint et EN MARCHE : cylindre enfumé qui tourne (à gauche), levier inscripteur
 * qui pivote, muscle de grenouille suspendu à la potence, électrodes du stimulateur (étincelle à chaque choc). Le papier
 * défile vers la GAUCHE à vitesse constante et la plume, fixe en x, inscrit la tension calculée (`tensionMuscle`) : le
 * tracé se lit de gauche à droite, comme un vrai enregistrement (un `<svg>` imbriqué dont seul `x` est animé — pas de
 * transform). (x, y) = coin haut-gauche du cylindre. `stimuli` en secondes de muscle ; `ralenti` : facteur de ralenti.
 */
export function myographeSvt(p: string, x: number, y: number, o: { stimuli: number[]; duree: number; ralenti?: number; v?: number; ampli?: number; largeur?: number }): { svg: string; plumeX: number; ligneY: number; xm: number; cyl: [number, number, number, number] } {
  const ral = o.ralenti ?? 4, v = o.v ?? 160, amp = o.ampli ?? 40, Wc = o.largeur ?? 360, Hc = 170;
  const N = Math.ceil(o.duree / 0.006);
  const ts = Array.from({ length: N + 1 }, (_, i) => (i * o.duree) / N);
  const T = ts.map(t => tensionMuscle(t, o.stimuli));
  const garde = Math.round(N * 0.18), dur = o.duree * ral * (N + garde + 1) / N;
  const cyl: [number, number, number, number] = [x, y, Wc, Hc];
  const yl = y + 120, plumeX = x + Wc - 16, piv: [number, number] = [plumeX + 230, yl], xm = piv[0] - 50;   // muscle entre plume et pivot
  const ga = piv[0] - xm, gb = piv[0] - plumeX;                            // bras de levier : muscle 50, plume 230
  const Lm = 116, yh = yl - 40 - Lm, xs = piv[0] + 30;                     // muscle, potence
  const s = T.map(t => (t * amp * ga) / gb), ytip = T.map(t => yl - t * amp);
  const P0 = 85;                                                           // abscisse « papier » du premier point
  const pts = ts.map((t, i) => `${n1(P0 + v * t)} ${n1(ytip[i])}`);
  const lg = ts.reduce((acc, _t, i) => (i ? [...acc, acc[i - 1] + Math.hypot(v * (ts[i] - ts[i - 1]), ytip[i] - ytip[i - 1])] : [0]), [] as number[]);
  const Lt = lg[lg.length - 1] + 1;
  const vals = <X,>(f: (i: number) => X, fin: X, retour: X) => [...ts.map((_t, i) => f(i)), ...Array(garde).fill(fin), retour];
  const off = vals(i => Lt - lg[i], 1, Lt), dec = vals(i => plumeX - P0 - v * ts[i], plumeX - P0 - v * o.duree, plumeX - P0);
  const yt = vals(i => ytip[i], yl, yl), sm = vals(i => s[i], 0, 0);
  const flash = vals(i => (o.stimuli.some(t0 => ts[i] >= t0 && ts[i] < t0 + 0.012) ? 1 : 0), 0, 0);
  const an = (attr: string, v2: (number | string)[]) => anime(attr, v2, dur);
  const raies = Array.from({ length: 9 }, (_, i) => y + 10 + (i * (Hc - 20)) / 8);
  const poids = (q: number) => q * 75 / gb;                                // le poids pend à 75 px du pivot, côté plume
  const svg = `<g>
    <rect x="${n1(x + 6)}" y="${n1(y + 10)}" width="${n1(Wc)}" height="${n1(Hc)}" rx="10" fill="#000" fill-opacity="0.35"/>
    <rect x="${n1(x)}" y="${n1(y)}" width="${n1(Wc)}" height="${n1(Hc)}" rx="10" fill="url(#${p}-tambour)" stroke="#292524" stroke-width="2"/>
    ${raies.map(yy => `<line x1="${n1(x + 4)}" y1="${n1(yy)}" x2="${n1(x + Wc - 4)}" y2="${n1(yy)}" stroke="#a8a29e" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="3 23">${an('stroke-dashoffset', [0, v * o.duree])}</line>`).join('')}
    <rect x="${n1(x + Wc / 2 - 8)}" y="${n1(y + Hc)}" width="16" height="30" fill="url(#${p}-metal)"/>
    <rect x="${n1(x + Wc / 2 - 60)}" y="${n1(y + Hc + 28)}" width="120" height="14" rx="4" fill="url(#${p}-metalv)"/>
    <svg x="${n1(plumeX - P0)}" y="0" overflow="visible">${an('x', dec)}
      <path d="M${pts.join(' L')}" fill="none" stroke="#1c1917" stroke-width="2.6" stroke-linejoin="round" stroke-dasharray="${n1(Lt)} ${n1(Lt)}" stroke-dashoffset="${n1(Lt)}">${an('stroke-dashoffset', off)}</path>
    </svg>
    <rect x="${n1(xs)}" y="${n1(yh - 30)}" width="10" height="${n1(yl - yh + 150)}" rx="3" fill="url(#${p}-metal)"/>
    <rect x="${n1(xs - 50)}" y="${n1(yl + 112)}" width="110" height="14" rx="4" fill="url(#${p}-metalv)"/>
    <rect x="${n1(xm - 12)}" y="${n1(yh - 14)}" width="${n1(xs - xm + 14)}" height="9" rx="3" fill="url(#${p}-metalv)"/>
    <rect x="${n1(piv[0] - 4)}" y="${n1(yl - 5)}" width="${n1(xs - piv[0] + 6)}" height="9" rx="3" fill="url(#${p}-metalv)"/>
    ${muscleGrenouille(p, xm, yh, Lm, sm.map(Number), dur)}
    <line x1="${n1(xm)}" y1="${n1(yh + Lm)}" x2="${n1(xm)}" y2="${n1(yl)}" stroke="#e7e5e4" stroke-width="1.5">${an('y1', sm.map(q => yh + Lm - Number(q)))}${an('y2', sm.map(q => yl - Number(q)))}</line>
    <line x1="${n1(piv[0])}" y1="${n1(yl)}" x2="${n1(plumeX)}" y2="${n1(yl)}" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round">${an('y2', yt)}</line>
    <line x1="${n1(plumeX + 2)}" y1="${n1(yl)}" x2="${n1(plumeX - 4)}" y2="${n1(yl)}" stroke="#1c1917" stroke-width="3" stroke-linecap="round">${an('y1', yt)}${an('y2', yt)}</line>
    <circle cx="${n1(piv[0])}" cy="${n1(yl)}" r="6" fill="#334155" stroke="#e2e8f0" stroke-width="2"/>
    <line x1="${n1(piv[0] - 75)}" y1="${n1(yl)}" x2="${n1(piv[0] - 75)}" y2="${n1(yl + 46)}" stroke="#e7e5e4" stroke-width="1.5">${an('y1', yt.map(q => yl - poids(yl - Number(q))))}${an('y2', yt.map(q => yl + 46 - poids(yl - Number(q))))}</line>
    <rect x="${n1(piv[0] - 85)}" y="${n1(yl + 46)}" width="20" height="22" rx="3" fill="url(#${p}-metal)">${an('y', yt.map(q => yl + 46 - poids(yl - Number(q))))}</rect>
    <rect x="${n1(xs + 34)}" y="${n1(yh + 30)}" width="62" height="46" rx="6" fill="url(#${p}-metalv)" stroke="#1e293b" stroke-width="1.5"/>
    <circle cx="${n1(xs + 78)}" cy="${n1(yh + 53)}" r="9" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <circle cx="${n1(xs + 48)}" cy="${n1(yh + 44)}" r="4" fill="#ef4444">${an('opacity', flash.map(f => 0.3 + 0.7 * Number(f)))}</circle>
    <path d="M${n1(xs + 34)} ${n1(yh + 46)} C${n1(xs)} ${n1(yh + 30)} ${n1(xm + 40)} ${n1(yh + 44)} ${n1(xm + 14)} ${n1(yh + 52)}" fill="none" stroke="#ef4444" stroke-width="2"/>
    <path d="M${n1(xs + 34)} ${n1(yh + 62)} C${n1(xs)} ${n1(yh + 80)} ${n1(xm + 40)} ${n1(yh + 80)} ${n1(xm + 14)} ${n1(yh + 76)}" fill="none" stroke="#1e293b" stroke-width="2"/>
    <circle cx="${n1(xm + 12)}" cy="${n1(yh + 64)}" r="16" fill="url(#${p}-eclat)" opacity="0">${an('opacity', flash)}</circle>
  </g>`;
  return { svg, plumeX, ligneY: yl, xm, cyl };
}

/**
 * Une myofibrille de `n` sarcomères alignés, peinte (disques Z sombres, filaments fins d'actine en perles orange,
 * filaments épais de myosine bleus avec leurs têtes) et qui SE CONTRACTE : la demi-longueur de chaque sarcomère suit
 * `demi` (px) sur `dur` s. Les filaments gardent leur longueur et glissent : la bande A (myosine) reste constante,
 * la bande I et la zone H raccourcissent. Renvoie les abscisses utiles pour les légendes.
 */
export function myofibrilleSvt(p: string, xc: number, y: number, o: { n?: number; demi: number[]; dur: number; actine?: number; myosine?: number; h?: number }): { svg: string; zs: number[][]; ma: number; } {
  const n = o.n ?? 1, la = o.actine ?? 100, lm = o.myosine ?? 80, h = o.h ?? 70;
  const zs = o.demi.map(d => Array.from({ length: n + 1 }, (_, i) => xc + (i - n / 2) * 2 * d));
  const an = (attr: string, v: (number | string)[]) => anime(attr, v, o.dur);
  const parts: string[] = [];
  const rangs = [-0.3, 0.3].map(f => y + f * h);
  const rangsA = [-0.45, -0.15, 0.15, 0.45].map(f => y + f * h);
  const tetes = [...new Set([-1, 1].flatMap(s => [0, 1, 2, 3].map(j => s * (lm / 2 - 8 - j * 8))))].sort((a, b) => a - b);
  const pointilles = tetes.slice(1).map((t, i) => `0 ${n1(t - tetes[i])}`).join(' ');
  parts.push(`<rect x="${n1(zs[0][0] - 8)}" y="${n1(y - h / 2 - 8)}" width="${n1(zs[0][n] - zs[0][0] + 16)}" height="${n1(h + 16)}" rx="10" fill="url(#${p}-fibre)" fill-opacity="0.2"/>`);
  for (let i = 0; i < n; i++) {
    // myosine : au milieu du sarcomère i
    const mid = o.demi.map((_d, t) => (zs[t][i] + zs[t][i + 1]) / 2);
    for (const ry of rangs) {
      const x1 = mid.map(m => m - lm / 2), x2 = mid.map(m => m + lm / 2);
      parts.push(`<line x1="${n1(x1[0])}" y1="${n1(ry)}" x2="${n1(x2[0])}" y2="${n1(ry)}" stroke="#2563eb" stroke-width="11" stroke-linecap="round">${an('x1', x1)}${an('x2', x2)}</line>`
        + `<line x1="${n1(x1[0])}" y1="${n1(ry - 2.5)}" x2="${n1(x2[0])}" y2="${n1(ry - 2.5)}" stroke="#bfdbfe" stroke-opacity="0.8" stroke-width="2" stroke-linecap="round">${an('x1', x1)}${an('x2', x2)}</line>`);
      // les têtes : une rangée de points (tirets nuls à bouts ronds) par côté du filament, 2 animations au lieu de 16
      for (const dy of [-1, 1]) {
        const a = tetes[0], b = tetes[tetes.length - 1], hx1 = mid.map(m => m + a), hx2 = mid.map(m => m + b);
        parts.push(`<line x1="${n1(hx1[0])}" y1="${n1(ry + dy * 8)}" x2="${n1(hx2[0])}" y2="${n1(ry + dy * 8)}" stroke="#4f9bff" stroke-width="6" stroke-linecap="round" stroke-dasharray="${pointilles}">${an('x1', hx1)}${an('x2', hx2)}</line>`);
      }
    }
    // la ligne M
    parts.push(`<line x1="${n1(mid[0])}" y1="${n1(y - h / 2 + 4)}" x2="${n1(mid[0])}" y2="${n1(y + h / 2 - 4)}" stroke="#bfdbfe" stroke-width="2" stroke-dasharray="4 4">${an('x1', mid)}${an('x2', mid)}</line>`);
  }
  // actine : de chaque disque Z vers l'intérieur des sarcomères voisins (perles = pointillés ronds qui glissent avec le filament)
  for (let j = 0; j <= n; j++) {
    for (const s of [-1, 1]) {
      if ((j === 0 && s < 0) || (j === n && s > 0)) continue;
      for (const ry of rangsA) {
        const x1 = zs.map(z => z[j]), x2 = zs.map(z => z[j] + s * la);
        // un seul trait de perles orange par filament (2 animations au lieu de 4)
        parts.push(`<line x1="${n1(x1[0])}" y1="${n1(ry)}" x2="${n1(x2[0])}" y2="${n1(ry)}" stroke="#ff7a2f" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 7.5">${an('x1', x1)}${an('x2', x2)}</line>`);
      }
    }
    const zx = zs.map(z => z[j]);
    parts.push(`<path d="M${n1(zx[0])} ${n1(y - h / 2 - 4)} L${n1(zx[0])} ${n1(y + h / 2 + 4)}" stroke="#1f2937" stroke-width="5" stroke-linecap="round">${an('d', zx.map(z => `M${n1(z)} ${n1(y - h / 2 - 4)} L${n1(z)} ${n1(y + h / 2 + 4)}`))}</path>`
      + `<path d="M${n1(zx[0])} ${n1(y - h / 2 - 4)} L${n1(zx[0])} ${n1(y + h / 2 + 4)}" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="6 4">${an('d', zx.map(z => `M${n1(z)} ${n1(y - h / 2 - 4)} L${n1(z)} ${n1(y + h / 2 + 4)}`))}</path>`);
  }
  return { svg: `<g>${parts.join('')}</g>`, zs, ma: lm };
}

/** `N + 1` échantillons réguliers d'un cycle passant par les valeurs clés `cles` (adoucis aux extrêmes, comme `brasSvt`). */
export function echantillons(cles: number[], N = 16): number[] {
  return Array.from({ length: N + 1 }, (_, i) => {
    const u = (i / N) * (cles.length - 1), j = Math.min(cles.length - 2, Math.floor(u)), t = u - j, l = (1 - Math.cos(Math.PI * t)) / 2;
    return cles[j] + (cles[j + 1] - cles[j]) * l;
  });
}

// ── Maths ── (05/12/2026 : probabilités — urne, boules, dé, pièce, cartes)

/** Une boule peinte (sphère : reflet, ombre propre). `anim` : ses positions successives (cx;cy) en `values`, sur `dur` s. */
export function boule(p: string, nom: string, cx: number, cy: number, r: number, couleur: string,
  anim?: { cx?: string; cy?: string; dur: number }): string {
  const a = anim
    ? `${anim.cx ? `<animate attributeName="cx" values="${anim.cx}" dur="${anim.dur}s" repeatCount="indefinite"/>` : ''}${anim.cy ? `<animate attributeName="cy" values="${anim.cy}" dur="${anim.dur}s" repeatCount="indefinite"/>` : ''}`
    : '';
  return `<defs><radialGradient id="${p}-boule-${nom}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.18" stop-color="${couleur}"/><stop offset="1" stop-color="${couleur}" stop-opacity="0.55"/></radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}-boule-${nom})" stroke="#0f172a" stroke-opacity="0.45" stroke-width="1">${a}</circle>`;
}

/** La place (cx, cy) de la boule i (sur `total`) dans l'urne `urne(p, x, y, l, …)`. */
export function placeDansUrne(x: number, y: number, l: number, i: number, total: number, r = 0): [number, number] {
  const rb = r || Math.min(l / 7, 16);
  const parRang = Math.max(1, Math.floor((l - 16) / (2 * rb + 2)));
  const rang = Math.floor(i / parRang), dans = i % parRang;
  const n = Math.min(parRang, total - rang * parRang);
  const decal = rang % 2 ? rb * 0.5 : 0;
  return [+(x - (n - 1) * (rb + 1) + dans * (2 * rb + 2) + decal).toFixed(1), +(y - 8 - rb - rang * (rb * 1.75)).toFixed(1)];
}

/**
 * Une urne de verre (bocal) posée en (x, y) — centre du fond —, de largeur l et de hauteur h, avec ses boules
 * peintes rangées au fond (une couleur par boule ; '' laisse la place vide, pour une boule tirée qu'on anime à part :
 * `placeDansUrne` donne sa place). Le verre est dessiné devant les boules (reflets).
 */
export function urne(p: string, x: number, y: number, l: number, h: number, boules: string[], r = 0): string {
  const rb = r || Math.min(l / 7, 16);
  const g = x - l / 2, d = x + l / 2, col = l * 0.36;
  const corps = `M${x - col} ${y - h} C${x - col} ${y - h * 0.86} ${g} ${y - h * 0.78} ${g} ${y - h * 0.5} L${g} ${y - h * 0.14} Q${g} ${y} ${x - l * 0.3} ${y} L${x + l * 0.3} ${y} Q${d} ${y} ${d} ${y - h * 0.14} L${d} ${y - h * 0.5} C${d} ${y - h * 0.78} ${x + col} ${y - h * 0.86} ${x + col} ${y - h} Z`;
  const rangs = boules.map((c, i) => {
    if (!c) return '';
    const [bx, by] = placeDansUrne(x, y, l, i, boules.length, rb);
    return boule(p, `u${i}`, bx, by, rb, c);
  });
  return `<g>
    <defs>
      <linearGradient id="${p}-verre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bae6fd" stop-opacity="0.32"/><stop offset="0.25" stop-color="#e0f2fe" stop-opacity="0.08"/><stop offset="0.75" stop-color="#e0f2fe" stop-opacity="0.06"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0.3"/></linearGradient>
    </defs>
    <ellipse cx="${x}" cy="${y + 4}" rx="${l * 0.55}" ry="${l * 0.07}" fill="url(#${p}-ombre)"/>
    <path d="${corps}" fill="#0b1f2a" fill-opacity="0.35"/>
    ${rangs.join('')}
    <path d="${corps}" fill="url(#${p}-verre)" stroke="#e0f2fe" stroke-opacity="0.75" stroke-width="2.4"/>
    <path d="M${g + 9} ${y - h * 0.5} L${g + 9} ${y - h * 0.18}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="${x}" cy="${y - h}" rx="${col + 2}" ry="${Math.max(4, l * 0.05)}" fill="#0b1f2a" fill-opacity="0.4" stroke="#e0f2fe" stroke-opacity="0.85" stroke-width="2.4"/>
  </g>`;
}

/** Les points d'une face de dé (1 à 6), dans un carré de côté c dont le coin haut-gauche est (x, y). */
function pointsDe(x: number, y: number, c: number, n: number): [number, number][] {
  const a = c * 0.25, m = c * 0.5, b = c * 0.75;
  const P: Record<number, [number, number][]> = {
    1: [[m, m]], 2: [[a, a], [b, b]], 3: [[a, a], [m, m], [b, b]], 4: [[a, a], [b, a], [a, b], [b, b]],
    5: [[a, a], [b, a], [m, m], [a, b], [b, b]], 6: [[a, a], [b, a], [a, m], [b, m], [a, b], [b, b]],
  };
  return P[n].map(([u, v]) => [x + u, y + v]);
}

/**
 * Un dé peint en perspective (face avant, dessus, côté), coin haut-gauche de la face avant en (x, y), côté c.
 * `faces` : les faces montrées tour à tour (le dé « roule »), une par `pas` secondes ; une seule face → dé immobile.
 */
export function de(p: string, x: number, y: number, c: number, faces: number[] = [6], pas = 0.5): string {
  const e = c * 0.28;
  const dur = faces.length * pas;
  const op = (i: number) => faces.length < 2 ? '' : `<animate attributeName="opacity" values="${faces.flatMap((_, k) => [k === i ? 1 : 0, k === i ? 1 : 0]).join(';')}" keyTimes="${faces.flatMap((_, k) => [k / faces.length, (k + 1) / faces.length - (k + 1 < faces.length ? 0.001 : 0)]).map(t => t.toFixed(3)).join(';')}" dur="${dur}s" repeatCount="indefinite"/>`;
  const groupes = faces.map((n, i) => `<g opacity="${i === 0 ? 1 : 0}">${op(i)}${pointsDe(x, y, c, n).map(([u, v]) => `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${(c * 0.085).toFixed(1)}" fill="#0f172a"/>`).join('')}</g>`).join('');
  return `<g>
    <defs>
      <linearGradient id="${p}-de-av" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>
      <linearGradient id="${p}-de-cote" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94a3b8"/><stop offset="1" stop-color="#64748b"/></linearGradient>
    </defs>
    <ellipse cx="${x + c * 0.62}" cy="${y + c + 5}" rx="${c * 0.75}" ry="${c * 0.12}" fill="url(#${p}-ombre)"/>
    <path d="M${x + 4} ${y} L${x + e + 4} ${y - e} L${x + c + e} ${y - e} L${x + c} ${y} Z" fill="#f1f5f9" stroke="#475569" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M${x + c} ${y + 2} L${x + c + e} ${y - e + 2} L${x + c + e} ${y + c - e - 2} L${x + c} ${y + c - 2} Z" fill="url(#${p}-de-cote)" stroke="#475569" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="${x}" y="${y}" width="${c}" height="${c}" rx="${c * 0.16}" fill="url(#${p}-de-av)" stroke="#475569" stroke-width="1.6"/>
    ${groupes}
  </g>`;
}

/**
 * Une pièce de monnaie peinte LANCÉE : elle monte, tourne sur elle-même (l'ellipse s'aplatit et se retourne),
 * retombe en (x, y). Une face dorée claire (pile), une face plus sombre (face). `dur` : un lancer.
 */
export function pieceLancee(p: string, x: number, y: number, r: number, { dur = 2.4, hauteur = 70 } = {}): string {
  const n = 24;
  const cy: string[] = [], ry: string[] = [], opA: string[] = [], opB: string[] = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    const vol = u < 0.7 ? u / 0.7 : 1; // 70 % du temps en vol, puis posée
    cy.push((y - hauteur * 4 * vol * (1 - vol)).toFixed(1));
    const ang = u < 0.7 ? vol * 5 * Math.PI : 5 * Math.PI; // deux tours et demi : elle retombe sur l'autre face
    ry.push((r * Math.max(0.06, Math.abs(Math.cos(ang)))).toFixed(1));
    const pile = Math.cos(ang) >= 0;
    opA.push(pile ? '1' : '0'); opB.push(pile ? '0' : '1');
  }
  const A = (att: string, v: string[]) => `<animate attributeName="${att}" values="${v.join(';')}" dur="${dur}s" repeatCount="indefinite"/>`;
  const face = (fill: string, op: string[], motif: string) => `<g opacity="${op[0]}">${A('opacity', op)}
      <ellipse cx="${x}" cy="${cy[0]}" rx="${r}" ry="${ry[0]}" fill="${fill}" stroke="#78350f" stroke-width="1.6">${A('cy', cy)}${A('ry', ry)}</ellipse>
      <ellipse cx="${x}" cy="${cy[0]}" rx="${r * 0.74}" ry="${(+ry[0] * 0.74).toFixed(1)}" fill="none" stroke="${motif}" stroke-width="2">${A('cy', cy)}${A('ry', ry.map(v => (+v * 0.74).toFixed(1)))}</ellipse>
      <ellipse cx="${x}" cy="${cy[0]}" rx="${r * 0.3}" ry="${(+ry[0] * 0.3).toFixed(1)}" fill="${motif}" opacity="0.8">${A('cy', cy)}${A('ry', ry.map(v => (+v * 0.3).toFixed(1)))}</ellipse>
    </g>`;
  const ombreRx = Array.from({ length: n + 1 }, (_, k) => { const u = k / n, vol = u < 0.7 ? u / 0.7 : 1; return (r * (1 - 0.5 * 4 * vol * (1 - vol))).toFixed(1); });
  return `<g>
    <defs>
      <radialGradient id="${p}-or" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fef3c7"/><stop offset="0.5" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></radialGradient>
      <radialGradient id="${p}-or2" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fde68a"/><stop offset="0.6" stop-color="#d97706"/><stop offset="1" stop-color="#92400e"/></radialGradient>
    </defs>
    <ellipse cx="${x}" cy="${y + r * 0.35}" rx="${r}" ry="${r * 0.18}" fill="url(#${p}-ombre)">${A('rx', ombreRx)}</ellipse>
    ${face(`url(#${p}-or)`, opA, '#92400e')}
    ${face(`url(#${p}-or2)`, opB, '#fef3c7')}
  </g>`;
}

/** Une carte à jouer peinte, coin haut-gauche (x, y), largeur l (hauteur 1,4 l) : sa valeur et sa couleur (♥ ♦ ♣ ♠). */
export function carte(p: string, x: number, y: number, l: number, valeur: string, enseigne: '♥' | '♦' | '♣' | '♠'): string {
  const h = l * 1.4, rouge = enseigne === '♥' || enseigne === '♦';
  const c = rouge ? '#dc2626' : '#0f172a';
  return `<g>
    <defs><linearGradient id="${p}-carte" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient></defs>
    <rect x="${x + 4}" y="${y + 5}" width="${l}" height="${h}" rx="${l * 0.1}" fill="#000" fill-opacity="0.3"/>
    <rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${l * 0.1}" fill="url(#${p}-carte)" stroke="#94a3b8" stroke-width="1.4"/>
    <text x="${x + l * 0.1}" y="${y + l * 0.3}" font-size="${(l * 0.26).toFixed(0)}" font-weight="700" fill="${c}" font-family="Georgia, serif">${valeur}</text>
    <text x="${x + l * 0.1}" y="${y + l * 0.54}" font-size="${(l * 0.22).toFixed(0)}" fill="${c}" font-family="Georgia, serif">${enseigne}</text>
    <text x="${x + l / 2}" y="${y + h * 0.66}" text-anchor="middle" font-size="${(l * 0.6).toFixed(0)}" fill="${c}" font-family="Georgia, serif">${enseigne}</text>
  </g>`;
}

// ── Physique ──
// Objets peints des schémas de physique (ondes, mécanique), 05/12/2026. Mêmes règles : coordonnées absolues, préfixe
// unique `p`, mouvement par `<animate values>` sur la géométrie. Les ondes suivent leur VRAIE équation y(x, t) : chaque
// image de l'animation est calculée à son instant, rien n'est dessiné à la main.

/** Un nombre court pour les chemins animés (au demi-pixel : les listes de valeurs restent légères). */
const nb = (v: number): string => { const r = Math.round(v * 2) / 2; return Number.isInteger(r) ? String(r) : r.toFixed(1); };

/** Une animation en boucle à partir de la valeur de chaque image (la première est répétée à la fin : boucle sans saut). */
export function animerValeurs(attr: string, valeurs: (string | number)[], dur: number): string {
  return `<animate attributeName="${attr}" values="${[...valeurs, valeurs[0]].join(';')}" dur="${dur}s" repeatCount="indefinite"/>`;
}

/** Les instants des `n` images d'un cycle de `dur` secondes. */
export function instants(dur: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => (i * dur) / n);
}

/** Une bosse d'impulsion : la source s'écarte puis revient, en θ secondes (0 hors de ]0, θ[). */
export function bosse(u: number, theta: number, A: number): number {
  return u > 0 && u < theta ? A * Math.sin((Math.PI * u) / theta) ** 2 : 0;
}

/** Dégradés de la physique : métaux, plastique noir, bois, verre, eau, glace, flamme. */
export function defsPhysique(p: string): string {
  return `<defs>
    <linearGradient id="${p}-metalV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="0.35" stop-color="#cbd5e1"/><stop offset="0.75" stop-color="#64748b"/><stop offset="1" stop-color="#334155"/></linearGradient>
    <linearGradient id="${p}-metalH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#475569"/><stop offset="0.4" stop-color="#e2e8f0"/><stop offset="0.7" stop-color="#94a3b8"/><stop offset="1" stop-color="#334155"/></linearGradient>
    <linearGradient id="${p}-laiton" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#78350f"/><stop offset="0.4" stop-color="#fde68a"/><stop offset="0.7" stop-color="#d97706"/><stop offset="1" stop-color="#78350f"/></linearGradient>
    <linearGradient id="${p}-noir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset="0.5" stop-color="#1f2937"/><stop offset="1" stop-color="#0b0f14"/></linearGradient>
    <linearGradient id="${p}-bois" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a86a"/><stop offset="0.6" stop-color="#b7793f"/><stop offset="1" stop-color="#7a4a22"/></linearGradient>
    <linearGradient id="${p}-boisH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3216"/><stop offset="0.35" stop-color="#c8894a"/><stop offset="0.6" stop-color="#b0733b"/><stop offset="1" stop-color="#4a2810"/></linearGradient>
    <linearGradient id="${p}-verre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0f2fe" stop-opacity="0.38"/><stop offset="0.25" stop-color="#e0f2fe" stop-opacity="0.08"/><stop offset="0.8" stop-color="#e0f2fe" stop-opacity="0.05"/><stop offset="1" stop-color="#e0f2fe" stop-opacity="0.3"/></linearGradient>
    <linearGradient id="${p}-eauV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3d9"/><stop offset="0.5" stop-color="#1f7fa8"/><stop offset="1" stop-color="#0b3f5c"/></linearGradient>
    <radialGradient id="${p}-eau" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#5fbfdf"/><stop offset="0.6" stop-color="#1f7fa8"/><stop offset="1" stop-color="#0b4a6b"/></radialGradient>
    <linearGradient id="${p}-glace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0f9ff"/><stop offset="0.5" stop-color="#bae6fd"/><stop offset="1" stop-color="#60a5fa"/></linearGradient>
    <radialGradient id="${p}-flamme" cx="50%" cy="15%" r="85%"><stop offset="0" stop-color="#fffbeb"/><stop offset="0.3" stop-color="#fde047"/><stop offset="0.65" stop-color="#f97316"/><stop offset="1" stop-color="#dc2626" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-led" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="0.35" stop-color="#fca5a5"/><stop offset="1" stop-color="#dc2626"/></radialGradient>
    <radialGradient id="${p}-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f87171" stop-opacity="0.75"/><stop offset="1" stop-color="#f87171" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-cone" cx="40%" cy="40%" r="70%"><stop offset="0" stop-color="#9ca3af"/><stop offset="0.7" stop-color="#374151"/><stop offset="1" stop-color="#111827"/></radialGradient>
    <radialGradient id="${p}-bille" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff7ed"/><stop offset="0.45" stop-color="#fb923c"/><stop offset="1" stop-color="#7c2d12"/></radialGradient>
    <radialGradient id="${p}-liege" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#f5d0a0"/><stop offset="0.6" stop-color="#c08040"/><stop offset="1" stop-color="#6b3f1a"/></radialGradient>
  </defs>`;
}

/** Un chemin dont le tracé `d` change à chaque image (le même nombre de points à chaque image). */
function cheminAnime(ds: string[], dur: number, style: string): string {
  return `<path d="${ds[0]}" ${style}>${ds.length > 1 ? animerValeurs('d', ds, dur) : ''}</path>`;
}

/**
 * Une corde de chanvre tendue de x0 à x1 (repos en y0), qui suit l'élongation `y(x, t)` (vers le HAUT, unités du
 * schéma) à chaque image : c'est l'équation de l'onde qui fait bouger la corde. Couleurs du lexique (#6b4521 / #c99a5b).
 */
export function cordeOndulante(x0: number, x1: number, y0: number, y: (x: number, t: number) => number,
  { dur = 4, images = 40, pas = 12, epaisseur = 7 }: { dur?: number; images?: number; pas?: number; epaisseur?: number } = {}): string {
  const xs: number[] = [];
  for (let x = x0; x < x1; x += pas) xs.push(x);
  xs.push(x1);
  const ts = instants(dur, images);
  const ds = (dy: number) => ts.map(t => 'M' + xs.map(x => `${nb(x)} ${nb(y0 - y(x, t) + dy)}`).join(' L'));
  return `<g>
    ${cheminAnime(ds(6), dur, `fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="${epaisseur + 2}" stroke-linecap="round" stroke-linejoin="round"`)}
    ${cheminAnime(ds(0), dur, `fill="none" stroke="#6b4521" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"`)}
    ${cheminAnime(ds(-1), dur, `fill="none" stroke="#c99a5b" stroke-width="${epaisseur - 3}" stroke-linecap="round" stroke-linejoin="round"`)}
  </g>`;
}

/** Une perle (point M du lexique) sur la corde en x : elle monte et descend sur place, avec la corde. */
export function perleSurCorde(p: string, x: number, y0: number, y: (x: number, t: number) => number, { dur = 4, images = 40, r = 9 } = {}): string {
  const cy = instants(dur, images).map(t => nb(y0 - y(x, t)));
  return `<circle cx="${x}" cy="${cy[0]}" r="${r}" fill="url(#${p}-bille)" stroke="#7c2d12" stroke-width="1">${animerValeurs('cy', cy, dur)}</circle>`;
}

/**
 * Un avant-bras et une main qui tiennent une poignée de bois au point `centre(t)` : la main qui agite la corde
 * (ou pousse le ressort). Le coude suit à moitié, comme un vrai bras. `depuis` : côté d'où vient le bras.
 */
export function mainQuiTient(p: string, centre: (t: number) => Pt, { dur = 4, images = 40, manche = '#2563eb', poignee = true, depuis = 'gauche' }:
  { dur?: number; images?: number; manche?: string; poignee?: boolean; depuis?: 'gauche' | 'bas' } = {}): string {
  const ts = instants(dur, images);
  const c = ts.map(centre);
  const c0 = centre(-1); // position de repos (avant le geste)
  const coude = (q: Pt): Pt => depuis === 'gauche'
    ? [c0[0] - 92 + (q[0] - c0[0]) * 0.5, c0[1] + 64 + (q[1] - c0[1]) * 0.4]
    : [c0[0] - 30 + (q[0] - c0[0]) * 0.5, c0[1] + 96 + (q[1] - c0[1]) * 0.4];
  const epaule = (q: Pt): Pt => depuis === 'gauche' ? [c0[0] - 150, c0[1] + 120 + (q[1] - c0[1]) * 0.1] : [c0[0] - 60, c0[1] + 170];
  const avantBras = c.map(q => { const e = coude(q); return `M${nb(e[0])} ${nb(e[1])} L${nb(q[0] - 12)} ${nb(q[1] + 8)}`; });
  const bras = c.map(q => { const e = coude(q), s = epaule(q); return `M${nb(s[0])} ${nb(s[1])} L${nb(e[0])} ${nb(e[1])}`; });
  const doigts = c.map(q => `M${nb(q[0] - 2)} ${nb(q[1] - 9)} q7 2 0 6 M${nb(q[0] - 2)} ${nb(q[1] - 3)} q7 2 0 6 M${nb(q[0] - 2)} ${nb(q[1] + 3)} q7 2 0 6`);
  const pouce = c.map(q => `M${nb(q[0] - 16)} ${nb(q[1] - 4)} Q${nb(q[0] - 8)} ${nb(q[1] - 16)} ${nb(q[0] + 2)} ${nb(q[1] - 11)}`);
  return `<g>
    ${cheminAnime(bras, dur, `stroke="${manche}" stroke-width="30" stroke-linecap="round" fill="none"`)}
    ${cheminAnime(avantBras, dur, `stroke="url(#${p}-membre)" stroke-width="17" stroke-linecap="round" fill="none"`)}
    ${poignee ? `<rect x="${nb(c[0][0] - 2)}" y="${nb(c[0][1] - 24)}" width="13" height="48" rx="6" fill="url(#${p}-boisH)">${animerValeurs('x', c.map(q => nb(q[0] - 2)), dur)}${animerValeurs('y', c.map(q => nb(q[1] - 24)), dur)}</rect>` : ''}
    <ellipse cx="${nb(c[0][0] - 6)}" cy="${nb(c[0][1])}" rx="15" ry="14" fill="url(#${p}-peau)">${animerValeurs('cx', c.map(q => nb(q[0] - 6)), dur)}${animerValeurs('cy', c.map(q => nb(q[1])), dur)}</ellipse>
    ${cheminAnime(doigts, dur, `stroke="#a8673f" stroke-width="1.6" fill="none" stroke-linecap="round"`)}
    ${cheminAnime(pouce, dur, `stroke="#c98a5c" stroke-width="7" fill="none" stroke-linecap="round"`)}
  </g>`;
}

/** Un piquet de bois planté (l'autre bout de la corde y est noué). */
export function piquet(p: string, x: number, y: number, h = 90): string {
  return `<g><ellipse cx="${x + 2}" cy="${y + h / 2 + 4}" rx="18" ry="5" fill="url(#${p}-ombre)"/>
    <rect x="${x - 7}" y="${y - h / 2}" width="14" height="${h}" rx="4" fill="url(#${p}-boisH)"/>
    <ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="none" stroke="#6b4521" stroke-width="4"/></g>`;
}

/**
 * Un capteur optique sur sa tige (boîtier noir, lentille bleue, diode rouge). `allume[i]` (0→1) : la diode et le
 * faisceau s'allument quand la perturbation passe sous le capteur, image par image.
 */
export function capteur(p: string, x: number, yTete: number, ySol: number, allume: number[], dur: number, { bague = '#67e8f9', faisceau = 70 } = {}): string {
  const op = allume.map(a => a.toFixed(2));
  return `<g>
    <ellipse cx="${x + 2}" cy="${ySol + 3}" rx="26" ry="6" fill="url(#${p}-ombre)"/>
    <rect x="${x - 22}" y="${ySol - 9}" width="44" height="10" rx="4" fill="url(#${p}-noir)"/>
    <rect x="${x - 3}" y="${yTete + 26}" width="6" height="${ySol - yTete - 34}" fill="url(#${p}-metalH)"/>
    <rect x="${x - 18}" y="${yTete - 16}" width="36" height="42" rx="6" fill="url(#${p}-noir)" stroke="#000" stroke-opacity="0.5"/>
    <rect x="${x - 18}" y="${yTete - 2}" width="36" height="5" fill="${bague}"/>
    <circle cx="${x}" cy="${yTete + 17}" r="6" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.5"/>
    <circle cx="${x + 9}" cy="${yTete - 9}" r="9" fill="url(#${p}-halo)" opacity="${op[0]}">${animerValeurs('opacity', op, dur)}</circle>
    <circle cx="${x + 9}" cy="${yTete - 9}" r="3.6" fill="#450a0a"/>
    <circle cx="${x + 9}" cy="${yTete - 9}" r="3.6" fill="url(#${p}-led)" opacity="${op[0]}">${animerValeurs('opacity', op, dur)}</circle>
    <line x1="${x}" y1="${yTete + 24}" x2="${x}" y2="${yTete + 24 + faisceau}" stroke="#f87171" stroke-width="2" stroke-dasharray="4 4" opacity="${(0.25 + 0.6 * allume[0]).toFixed(2)}">${animerValeurs('opacity', allume.map(a => (0.25 + 0.6 * a).toFixed(2)), dur)}</line>
  </g>`;
}

/** Un afficheur numérique (fond sombre, chiffres verts) ; `visible[i]` : son opacité à chaque image (s'il apparaît). */
export function afficheur(x: number, y: number, texte: string, { couleur = '#7dfc8a', taille = 22, visible = [] as number[], dur = 1 } = {}): string {
  const w = texte.length * taille * 0.62 + 18;
  const op = visible.length ? `opacity="${visible[0]}">${animerValeurs('opacity', visible, dur)}` : '>';
  return `<g ${op}<rect x="${nb(x - w / 2)}" y="${y - taille}" width="${nb(w)}" height="${nb(taille * 1.45)}" rx="5" fill="#0d1a10" stroke="#4b5563" stroke-width="2"/>
    <text x="${x}" y="${nb(y + taille * 0.08)}" text-anchor="middle" font-size="${taille}" font-weight="700" fill="${couleur}" font-family="ui-monospace, monospace">${texte}</text></g>`;
}

/**
 * Un ressort à boudin horizontal de x0 à x1 (axe y, rayon R, `spires` spires). Chaque demi-spire d'abscisse de repos
 * x se déplace de ξ(x, t) le long de l'axe : une onde longitudinale (compression qui avance).
 */
export function ressortAnime(x0: number, x1: number, y: number, R: number, spires: number, xi: (x: number, t: number) => number,
  { dur = 2, images = 40 }: { dur?: number; images?: number } = {}): string {
  const ts = instants(dur, images);
  const n = 2 * spires, e = 0.55 * (x1 - x0) / spires; // e : largeur apparente des boucles (le ressort est vu de biais)
  // hélice vue de côté : angle θ, abscisse de repos xr(θ), hauteur y − R·cos θ ; le brin de devant (sin θ > 0)
  // se bombe vers la droite, celui de derrière vers la gauche. Chaque point se déplace de ξ(xr, t).
  const brins = (devant: boolean, dy = 0) => ts.map(t => {
    let d = '';
    for (let j = devant ? 0 : 1; j < n; j += 2) {
      d += Array.from({ length: 5 }, (_, k) => {
        const th = Math.PI * (j + k / 4), xr = x0 + ((x1 - x0) * (j + k / 4)) / n;
        return `${k ? 'L' : 'M'}${nb(xr + xi(xr, t) + e * Math.sin(th))} ${nb(y - R * Math.cos(th) + dy)}`;
      }).join(' ') + ' ';
    }
    return d.trim();
  });
  return `<g>
    ${cheminAnime(brins(false), dur, 'stroke="#64748b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"')}
    ${cheminAnime(brins(true), dur, 'stroke="#334155" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"')}
    ${cheminAnime(brins(true, -1), dur, 'stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"')}
  </g>`;
}

/**
 * Un haut-parleur dans son caisson, tourné vers la droite (vu de trois quarts) : la membrane avance et recule de
 * `m(t)` (unités du schéma) — c'est elle qui pousse les couches d'air.
 */
export function hautParleur(p: string, x: number, y: number, h: number, m: (t: number) => number, { dur = 1, images = 24 } = {}): string {
  const ts = instants(dur, images);
  const mv = ts.map(m);
  return `<g>
    <ellipse cx="${x - 30}" cy="${y + h / 2 + 18}" rx="${h * 0.55}" ry="9" fill="url(#${p}-ombre)"/>
    <path d="M${x - 70} ${y - h / 2 - 14} L${x - 6} ${y - h / 2 - 22} L${x - 6} ${y + h / 2 + 22} L${x - 70} ${y + h / 2 + 14} Z" fill="url(#${p}-bois)"/>
    <path d="M${x - 6} ${y - h / 2 - 22} L${x + 18} ${y - h / 2 - 14} L${x + 18} ${y + h / 2 + 14} L${x - 6} ${y + h / 2 + 22} Z" fill="#1f2937"/>
    <ellipse cx="${x + 6}" cy="${y}" rx="${h * 0.17}" ry="${h * 0.47}" fill="#0b0f14" stroke="#4b5563" stroke-width="2"/>
    <ellipse cx="${nb(x + 6 + mv[0] * 0.5)}" cy="${y}" rx="${h * 0.14}" ry="${h * 0.4}" fill="url(#${p}-cone)">${animerValeurs('cx', mv.map(v => nb(x + 6 + v * 0.5)), dur)}</ellipse>
    <ellipse cx="${nb(x + 8 + mv[0])}" cy="${y}" rx="${h * 0.055}" ry="${h * 0.13}" fill="#4b5563" stroke="#9ca3af" stroke-width="1">${animerValeurs('cx', mv.map(v => nb(x + 8 + v)), dur)}</ellipse>
  </g>`;
}

/**
 * Une sonnette électrique sous une cloche de verre posée sur sa platine, reliée à une pompe à vide avec son
 * manomètre. `air(t)` (1 → 0) : la part d'air restant ; les grains d'air disparaissent, l'aiguille du manomètre
 * descend et les arcs du son faiblissent, pendant que le marteau de la sonnette frappe toujours.
 */
export function clocheAVide(p: string, x: number, ySol: number, air: (t: number) => number, { dur = 8, images = 32 } = {}): string {
  const ts = instants(dur, images);
  const a = ts.map(air);
  const op = (k: number) => a.map(v => Math.max(0, Math.min(1, v * 1.15 - k * 0.12)).toFixed(2));
  const grains = [[-60, -60], [-25, -120], [30, -95], [62, -48], [-10, -170], [45, -150], [-55, -130], [10, -60], [-75, -25], [70, -110]]
    .map(([dx, dy], k) => `<circle cx="${x + dx}" cy="${ySol + dy}" r="4.5" fill="#bae6fd" opacity="${op(k % 5)[0]}">${animerValeurs('opacity', op(k % 5), dur)}</circle>`).join('');
  const arcs = [0, 1, 2].map(k => {
    const r = 128 + k * 26;
    const o = a.map(v => (v * (0.9 - k * 0.22)).toFixed(2));
    const yc = ySol - 130, c = Math.cos(0.62), s = Math.sin(0.62);
    return `<path d="M${nb(x - r * c)} ${nb(yc - r * s)} A${r} ${r} 0 0 0 ${nb(x - r * c)} ${nb(yc + r * s)}" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" opacity="${o[0]}">${animerValeurs('opacity', o, dur)}</path>`;
  }).join('');
  // aiguille du manomètre : de « 1 bar » (air) à « 0 » (vide)
  const mx = x + 210, my = ySol - 70, mr = 30;
  const aig = a.map(v => { const an = Math.PI * (1.15 - 0.85 * v); return [nb(mx + Math.cos(an) * mr * 0.8), nb(my - Math.sin(an) * mr * 0.8)]; });
  const marteau = [`${x + 22}`, `${x + 12}`];
  return `<g>
    <ellipse cx="${x + 40}" cy="${ySol + 16}" rx="190" ry="12" fill="url(#${p}-ombre)"/>
    <rect x="${x - 125}" y="${ySol}" width="250" height="14" rx="5" fill="url(#${p}-metalV)"/>
    <path d="M${x + 125} ${ySol + 8} C${x + 165} ${ySol + 10} ${x + 160} ${ySol - 30} ${mx - 22} ${ySol - 32}" fill="none" stroke="#111827" stroke-width="10" stroke-linecap="round"/>
    <rect x="${mx - 44}" y="${ySol - 30}" width="88" height="44" rx="8" fill="url(#${p}-noir)"/>
    <circle cx="${mx - 20}" cy="${ySol - 8}" r="11" fill="url(#${p}-metalV)"/><circle cx="${mx + 18}" cy="${ySol - 8}" r="6" fill="#16a34a"/>
    <circle cx="${mx}" cy="${my}" r="${mr + 5}" fill="url(#${p}-metalV)"/><circle cx="${mx}" cy="${my}" r="${mr}" fill="#fffaf0"/>
    <path d="M${nb(mx + Math.cos(Math.PI * 1.15) * mr * 0.86)} ${nb(my - Math.sin(Math.PI * 1.15) * mr * 0.86)} A${mr * 0.86} ${mr * 0.86} 0 0 1 ${nb(mx + Math.cos(Math.PI * 0.3) * mr * 0.86)} ${nb(my - Math.sin(Math.PI * 0.3) * mr * 0.86)}" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="2 5"/>
    <line x1="${mx}" y1="${my}" x2="${aig[0][0]}" y2="${aig[0][1]}" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round">${animerValeurs('x2', aig.map(q => q[0]), dur)}${animerValeurs('y2', aig.map(q => q[1]), dur)}</line>
    <circle cx="${mx}" cy="${my}" r="3" fill="#111827"/>
    <rect x="${x - 6}" y="${ySol - 120}" width="12" height="120" fill="url(#${p}-metalH)"/>
    <path d="M${x - 42} ${ySol - 112} Q${x} ${ySol - 170} ${x + 42} ${ySol - 112} Z" fill="url(#${p}-laiton)"/>
    <rect x="${x - 34}" y="${ySol - 40}" width="40" height="30" rx="4" fill="url(#${p}-noir)"/>
    <line x1="${x - 4}" y1="${ySol - 28}" x2="${marteau[0]}" y2="${ySol - 106}" stroke="#94a3b8" stroke-width="3">${animerValeurs('x2', [marteau[0], marteau[1], marteau[0], marteau[1]], 0.16)}</line>
    <circle cx="${marteau[0]}" cy="${ySol - 108}" r="7" fill="url(#${p}-metalV)">${animerValeurs('cx', [marteau[0], marteau[1], marteau[0], marteau[1]], 0.16)}</circle>
    ${grains}
    <path d="M${x - 112} ${ySol} L${x - 112} ${ySol - 150} C${x - 112} ${ySol - 255} ${x + 112} ${ySol - 255} ${x + 112} ${ySol - 150} L${x + 112} ${ySol} Z" fill="url(#${p}-verre)" stroke="#e0f2fe" stroke-opacity="0.75" stroke-width="3"/>
    <path d="M${x - 92} ${ySol - 20} L${x - 92} ${ySol - 150} C${x - 90} ${ySol - 200} ${x - 60} ${ySol - 222} ${x - 30} ${ySol - 228}" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="5" stroke-linecap="round"/>
    <rect x="${x - 10}" y="${ySol - 252}" width="20" height="18" rx="5" fill="url(#${p}-metalV)"/>
    ${arcs}
  </g>`;
}

/**
 * Un diapason sur sa caisse de résonance, dont les branches vibrent ; une bille pendue à un fil touche une branche et
 * elle est repoussée à chaque retour : la vibration de la source met la matière voisine en mouvement.
 */
export function diapasonEtBille(p: string, x: number, ySol: number, { dur = 1.6, images = 32 } = {}): string {
  const yb = ySol - 50, h = 190, e = 26; // haut de la caisse, longueur des branches, écart
  const vib = (s: number) => [0, s, 0, -s].map(v => `M${x - e} ${yb - 28} L${nb(x - e - v)} ${yb - 28 - h} M${x + e} ${yb - 28} L${nb(x + e + v)} ${yb - 28 - h}`);
  const vibH = (s: number) => [0, s, 0, -s].map(v => `M${x - e + 2} ${yb - 34} L${nb(x - e - v + 2)} ${yb - 22 - h} M${x + e - 2} ${yb - 34} L${nb(x + e + v - 2)} ${yb - 22 - h}`);
  // pendule : point d'attache, longueur L ; la bille repose contre la branche droite puis s'en écarte (demi-sinus)
  const ax = x + e + 70, ay = yb - h - 70, L = 175, r = 12;
  const a0 = Math.asin((ax - (x + e + 9 + r)) / L);
  const pos = instants(dur, images).map(t => { const an = -a0 + 0.42 * Math.abs(Math.sin(Math.PI * t / dur)); return [nb(ax + Math.sin(an) * L), nb(ay + Math.cos(an) * L)]; });
  return `<g>
    <ellipse cx="${x + 30}" cy="${ySol + 4}" rx="150" ry="9" fill="url(#${p}-ombre)"/>
    <rect x="${x - 110}" y="${yb}" width="220" height="50" rx="6" fill="url(#${p}-bois)"/>
    <ellipse cx="${x + 80}" cy="${yb + 25}" rx="14" ry="10" fill="#3b2410"/>
    <rect x="${x - 7}" y="${yb - 30}" width="14" height="32" fill="url(#${p}-metalH)"/>
    <path d="M${x - e} ${yb - 28} Q${x} ${yb + 8} ${x + e} ${yb - 28}" fill="none" stroke="#475569" stroke-width="14"/>
    <path d="${vib(2.5)[0]}" stroke="#475569" stroke-width="14" stroke-linecap="round" fill="none">${animerValeurs('d', vib(2.5), 0.1)}</path>
    <path d="${vibH(2.5)[0]}" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round" fill="none">${animerValeurs('d', vibH(2.5), 0.1)}</path>
    <rect x="${ax - 60}" y="${ay - 8}" width="90" height="10" rx="4" fill="url(#${p}-metalV)"/>
    <line x1="${ax}" y1="${ay}" x2="${pos[0][0]}" y2="${pos[0][1]}" stroke="#e5e7eb" stroke-width="1.5">${animerValeurs('x2', pos.map(q => q[0]), dur)}${animerValeurs('y2', pos.map(q => q[1]), dur)}</line>
    <circle cx="${pos[0][0]}" cy="${pos[0][1]}" r="${r}" fill="url(#${p}-bille)">${animerValeurs('cx', pos.map(q => q[0]), dur)}${animerValeurs('cy', pos.map(q => q[1]), dur)}</circle>
  </g>`;
}

/**
 * Une cuve d'eau vue en perspective, un compte-gouttes au-dessus : une goutte tombe toutes les `periode` secondes et
 * des rides circulaires s'étalent à la célérité `v` (unités du schéma par seconde), r = v·(t − t_chute).
 */
export function cuveEtGouttes(p: string, cx: number, cy: number, rx: number, ry: number, { v = 120, periode = 1, rides = 4, dur = 0, images = 40, pipette = true, hPipette = 175 } = {}): string {
  const D = dur || periode * rides;
  const ts = instants(D, images);
  const k = ry / rx; // aplatissement de la perspective
  const tChute = 0.22 * periode; // la goutte touche l'eau à t ≡ tChute (mod période)
  const clip = `${p}-cuve`;
  const ride = (j: number) => {
    const age = ts.map(t => (((t - tChute - j * periode) % D) + D) % D);
    const R = age.map(u => v * u);
    const op = age.map((u, i) => (R[i] > rx * 1.05 || u > D - 0.05 ? 0 : Math.max(0, 1 - R[i] / (rx * 1.1))).toFixed(2));
    return `<ellipse cx="${cx}" cy="${cy}" rx="${nb(R[0])}" ry="${nb(R[0] * k)}" fill="none" stroke="#e0f2fe" stroke-width="3" opacity="${op[0]}" clip-path="url(#${clip})">${animerValeurs('rx', R.map(nb), D)}${animerValeurs('ry', R.map(q => nb(q * k)), D)}${animerValeurs('opacity', op, D)}</ellipse>`;
  };
  const yPip = cy - hPipette;
  const goutteY = ts.map(t => { const u = ((t % periode) + periode) % periode; return u < tChute ? nb(yPip + 32 + (cy - yPip - 32) * (u / tChute) ** 2) : nb(yPip + 32); });
  const goutteO = ts.map(t => { const u = ((t % periode) + periode) % periode; return u < tChute || u > 0.8 * periode ? '1' : '0'; });
  return `<g>
    <defs><clipPath id="${clip}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>
    <ellipse cx="${cx}" cy="${cy + ry * 0.35 + 22}" rx="${rx + 20}" ry="${ry * 0.6}" fill="url(#${p}-ombre)"/>
    <path d="M${cx - rx} ${cy} L${cx - rx} ${cy + 30} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + 30} L${cx + rx} ${cy} Z" fill="#0b4a6b" stroke="#e0f2fe" stroke-opacity="0.5" stroke-width="2"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}-eau)" stroke="#e0f2fe" stroke-opacity="0.7" stroke-width="3"/>
    <ellipse cx="${cx - rx * 0.35}" cy="${cy - ry * 0.4}" rx="${rx * 0.3}" ry="${ry * 0.18}" fill="#fff" opacity="0.12"/>
    ${Array.from({ length: rides }, (_, j) => ride(j)).join('')}
    ${pipette ? `<rect x="${cx - 5}" y="${yPip - 70}" width="10" height="100" rx="4" fill="url(#${p}-verre)" stroke="#e0f2fe" stroke-opacity="0.8" stroke-width="2"/>
    <rect x="${cx - 4}" y="${yPip - 20}" width="8" height="48" rx="3" fill="#7dd3fc" opacity="0.7"/>
    <path d="M${cx - 12} ${yPip - 70} Q${cx - 14} ${yPip - 112} ${cx} ${yPip - 114} Q${cx + 14} ${yPip - 112} ${cx + 12} ${yPip - 70} Z" fill="#dc2626"/>
    <ellipse cx="${cx}" cy="${goutteY[0]}" rx="4.5" ry="6" fill="#7dd3fc" opacity="${goutteO[0]}">${animerValeurs('cy', goutteY, D)}${animerValeurs('opacity', goutteO, D)}</ellipse>` : ''}
  </g>`;
}

/** De l'eau vue de côté, de x0 à x1 : sa surface suit y(x, t) (vers le haut) et le fond est en yFond. */
export function surfaceEau(p: string, x0: number, x1: number, ySurf: number, yFond: number, y: (x: number, t: number) => number,
  { dur = 4, images = 40, pas = 15 }: { dur?: number; images?: number; pas?: number } = {}): string {
  const xs: number[] = [];
  for (let x = x0; x < x1; x += pas) xs.push(x);
  xs.push(x1);
  const ts = instants(dur, images);
  const ligne = (t: number, dy = 0) => xs.map(x => `${nb(x)} ${nb(ySurf - y(x, t) + dy)}`).join(' L');
  return `<g>
    ${cheminAnime(ts.map(t => `M${x0} ${yFond} L${ligne(t)} L${x1} ${yFond} Z`), dur, `fill="url(#${p}-eauV)"`)}
    ${cheminAnime(ts.map(t => `M${ligne(t, 1)}`), dur, 'fill="none" stroke="#e0f2fe" stroke-opacity="0.8" stroke-width="2.5"')}
  </g>`;
}

/** Un bouchon de liège qui flotte en (x, y(t)) : il monte et descend sur place quand l'onde passe. */
export function bouchon(p: string, x: number, y: (t: number) => number, { dur = 4, images = 40 } = {}): string {
  const cy = instants(dur, images).map(t => nb(y(t)));
  return `<g><ellipse cx="${x}" cy="${cy[0]}" rx="17" ry="11" fill="url(#${p}-liege)" stroke="#5a3216" stroke-width="1">${animerValeurs('cy', cy, dur)}</ellipse>
    <ellipse cx="${x - 5}" cy="${cy[0]}" rx="6" ry="3" fill="#fff" opacity="0.35">${animerValeurs('cy', cy.map(c => nb(+c - 4)), dur)}</ellipse></g>`;
}

/** Une règle graduée en bois clair, de x à x + longueur, un trait tous les `pas` (traits longs tous les 5). */
export function regle(x: number, y: number, longueur: number, pas: number): string {
  let traits = '';
  for (let i = 0, u = x; u <= x + longueur + 0.1; i++, u += pas) traits += `M${nb(u)} ${y} L${nb(u)} ${y + (i % 5 ? 7 : 13)} `;
  return `<g><rect x="${x - 8}" y="${y}" width="${longueur + 16}" height="22" rx="3" fill="#fde68a" stroke="#a16207" stroke-width="1.2"/>
    <rect x="${x - 8}" y="${y + 16}" width="${longueur + 16}" height="6" rx="2" fill="#ca8a04" opacity="0.45"/>
    <path d="${traits.trim()}" stroke="#422006" stroke-width="1.4"/></g>`;
}

/** Le cadre d'un écran d'oscilloscope (boîtier gris, écran vert sombre, grille nx × ny) ; les traces sont ajoutées par l'appelant. */
export function ecranOscillo(p: string, x: number, y: number, w: number, h: number, nx = 10, ny = 6): string {
  let grille = '';
  for (let i = 1; i < nx; i++) grille += `M${nb(x + (i * w) / nx)} ${y} L${nb(x + (i * w) / nx)} ${y + h} `;
  for (let j = 1; j < ny; j++) grille += `M${x} ${nb(y + (j * h) / ny)} L${x + w} ${nb(y + (j * h) / ny)} `;
  return `<g>
    <defs><radialGradient id="${p}-ecran" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#12382a"/><stop offset="1" stop-color="#06180f"/></radialGradient></defs>
    <rect x="${x - 14 + 5}" y="${y - 14 + 7}" width="${w + 28}" height="${h + 28}" rx="10" fill="#000" opacity="0.35"/>
    <rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" rx="10" fill="url(#${p}-noir)" stroke="#6b7480" stroke-width="2"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="url(#${p}-ecran)"/>
    <path d="${grille.trim()}" stroke="#86efac" stroke-opacity="0.16" stroke-width="1"/>
  </g>`;
}

/** Une trace lumineuse d'oscilloscope qui se dessine de gauche à droite en `dur` secondes, puis repart (balayage). */
export function traceBalayee(d: string, couleur: string, longueur: number, dur: number, { images = 30, tenue = 0.25 } = {}): string {
  const n = images, off = Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return nb(longueur * Math.max(0, 1 - u / (1 - tenue))); });
  return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${nb(longueur)} ${nb(longueur)}" stroke-dashoffset="${off[0]}">
    <animate attributeName="stroke-dashoffset" values="${off.join(';')}" dur="${dur}s" repeatCount="indefinite"/></path>`;
}

/**
 * Un balayage d'écran : un `clipPath` (id donné) dont la largeur suit le temps, de 0 à w entre tDebut et tFin, puis
 * reste pleine jusqu'à la fin du cycle. Une trace calculée, découpée par lui, s'écrit au même rythme que l'expérience.
 */
export function clipBalayage(id: string, x: number, y: number, w: number, h: number, dur: number, { tDebut = 0, tFin = dur, images = 48 } = {}): string {
  const l = instants(dur, images).map(t => nb(w * Math.max(0, Math.min(1, (t - tDebut) / (tFin - tDebut)))));
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${l[0]}" height="${h}">${animerValeurs('width', l, dur)}</rect></clipPath></defs>`;
}

/** Une flèche de force (vecteur) dont le tracé suit l'objet : `de(t)` → `a(t)`. Couleurs du lexique mécanique. */
export function flecheAnimee(de: (t: number) => Pt, a: (t: number) => Pt, couleur: string, { dur = 2, images = 30, largeur = 5 } = {}): string {
  const ts = instants(dur, images);
  const d = ts.map(t => {
    const [x0, y0] = de(t), [x1, y1] = a(t);
    const an = Math.atan2(y1 - y0, x1 - x0), l = 13;
    const g = [x1 - l * Math.cos(an - 0.45), y1 - l * Math.sin(an - 0.45)], h = [x1 - l * Math.cos(an + 0.45), y1 - l * Math.sin(an + 0.45)];
    return `M${nb(x0)} ${nb(y0)} L${nb(x1)} ${nb(y1)} M${nb(g[0])} ${nb(g[1])} L${nb(x1)} ${nb(y1)} L${nb(h[0])} ${nb(h[1])}`;
  });
  return cheminAnime(d, dur, `stroke="${couleur}" stroke-width="${largeur}" stroke-linecap="round" stroke-linejoin="round" fill="none"`);
}

/** Un chariot de supermarché (panier grillagé, poignée, roues) décalé de `dx(t)` : il avance avec celui qui le pousse. */
export function chariot(p: string, x: number, ySol: number, dx: (t: number) => number, { dur = 2, images = 30, k = 1 } = {}): string {
  const ts = instants(dur, images), o = ts.map(dx);
  // X(u, g) : abscisse d'un point du chariot (u en unités du dessin à l'échelle 1), décalé de g
  const X = (u: number, g: number) => nb(x + u * k + g), Y = (v: number) => nb(ySol - v * k);
  const d = (f: (g: number) => string) => o.map(f);
  const panier = d(g => `M${X(0, g)} ${Y(112)} L${X(150, g)} ${Y(112)} L${X(132, g)} ${Y(48)} L${X(16, g)} ${Y(48)} Z`);
  const grilleD = d(g => {
    let s = '';
    for (let i = 1; i < 7; i++) s += `M${X(i * 21.4, g)} ${Y(112)} L${X(16 + i * 16.6, g)} ${Y(48)} `;
    return s + `M${X(5, g)} ${Y(90)} L${X(144, g)} ${Y(90)} M${X(10, g)} ${Y(69)} L${X(138, g)} ${Y(69)}`;
  });
  const chassis = d(g => `M${X(-22, g)} ${Y(120)} L${X(0, g)} ${Y(112)} M${X(16, g)} ${Y(48)} L${X(22, g)} ${Y(18)} L${X(128, g)} ${Y(18)} L${X(132, g)} ${Y(48)}`);
  const roue = (u: number) => `<circle cx="${X(u, o[0])}" cy="${Y(9)}" r="${nb(9 * k)}" fill="#111827" stroke="#9ca3af" stroke-width="3">${animerValeurs('cx', o.map(g => X(u, g)), dur)}</circle>`;
  return `<g>
    <ellipse cx="${X(75, o[0])}" cy="${ySol + 2}" rx="${nb(85 * k)}" ry="6" fill="url(#${p}-ombre)">${animerValeurs('cx', o.map(g => X(75, g)), dur)}</ellipse>
    ${cheminAnime(panier, dur, `fill="#94a3b8" fill-opacity="0.22" stroke="#cbd5e1" stroke-width="${nb(4 * k)}" stroke-linejoin="round"`)}
    ${cheminAnime(grilleD, dur, 'stroke="#cbd5e1" stroke-opacity="0.75" stroke-width="1.6" fill="none"')}
    ${cheminAnime(chassis, dur, `stroke="#94a3b8" stroke-width="${nb(5 * k)}" stroke-linecap="round" stroke-linejoin="round" fill="none"`)}
    ${cheminAnime(d(g => `M${X(-30, g)} ${Y(120)} L${X(-14, g)} ${Y(120)}`), dur, `stroke="#dc2626" stroke-width="${nb(9 * k)}" stroke-linecap="round" fill="none"`)}
    ${roue(30)}${roue(120)}
  </g>`;
}

/**
 * Une fusée qui décolle, décalée de `dy(t)` vers le haut : flamme qui vacille, gaz éjectés vers le bas. Les gaz
 * sont poussés vers le bas par la fusée ; ils poussent la fusée vers le haut (3ᵉ loi).
 */
export function fusee(p: string, x: number, yBase: number, dy: (t: number) => number, { dur = 3, images = 36 } = {}): string {
  const ts = instants(dur, images), o = ts.map(dy);
  const corps = o.map(g => { const b = yBase - g; return `M${x - 22} ${nb(b)} L${x - 22} ${nb(b - 120)} Q${x - 22} ${nb(b - 170)} ${x} ${nb(b - 200)} Q${x + 22} ${nb(b - 170)} ${x + 22} ${nb(b - 120)} L${x + 22} ${nb(b)} Z`; });
  const ailerons = o.map(g => { const b = yBase - g; return `M${x - 22} ${nb(b - 40)} L${x - 46} ${nb(b + 8)} L${x - 22} ${nb(b)} Z M${x + 22} ${nb(b - 40)} L${x + 46} ${nb(b + 8)} L${x + 22} ${nb(b)} Z`; });
  const nez = o.map(g => { const b = yBase - g; return `M${x - 17} ${nb(b - 150)} Q${x} ${nb(b - 160)} ${x + 17} ${nb(b - 150)} Q${x + 12} ${nb(b - 178)} ${x} ${nb(b - 198)} Q${x - 12} ${nb(b - 178)} ${x - 17} ${nb(b - 150)} Z`; });
  const flamme = o.map((g, i) => { const b = yBase - g, l = 70 + 18 * Math.sin(i * 2.1) + 10 * Math.sin(i * 5.3); return `M${x - 17} ${nb(b)} Q${x - 20} ${nb(b + l * 0.5)} ${x} ${nb(b + l)} Q${x + 20} ${nb(b + l * 0.5)} ${x + 17} ${nb(b)} Z`; });
  const hublot = o.map(g => nb(yBase - g - 105));
  return `<g>
    ${cheminAnime(flamme, dur, `fill="url(#${p}-flamme)"`)}
    ${cheminAnime(ailerons, dur, 'fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"')}
    ${cheminAnime(corps, dur, `fill="url(#${p}-metalH)" stroke="#334155" stroke-width="1.5"`)}
    ${cheminAnime(nez, dur, 'fill="#dc2626"')}
    <circle cx="${x}" cy="${hublot[0]}" r="10" fill="#1e3a8a" stroke="#cbd5e1" stroke-width="3">${animerValeurs('cy', hublot, dur)}</circle>
  </g>`;
}

/** Une pose de patineur qui glisse : jambe d'appui tendue, l'autre jambe en arrière, bras écartés. */
export const POSE_PATINEUR: Pose = { hanche: [0, -82], cou: [10, -132], tete: [15, -149], genouAv: [6, -42], piedAv: [8, 0], genouAr: [-30, -52], piedAr: [-62, -30],
  coudeAv: [36, -120], mainAv: [62, -112], coudeAr: [-20, -118], mainAr: [-46, -108] };
/** Une pose de quelqu'un qui pousse : buste penché en avant, bras tendus vers la poignée. */
export const POSE_POUSSE: Pose = { hanche: [0, -76], cou: [30, -118], tete: [42, -132], genouAv: [24, -44], piedAv: [30, -2], genouAr: [-16, -40], piedAr: [-40, -6],
  coudeAv: [52, -104], mainAv: [74, -100], coudeAr: [52, -104], mainAr: [74, -100] };

// ── SVT génétique et géologie ──
// (05/12/2026) ADN, chromosomes, cellules, ARN polymérase, ribosome, ARNt ; volcan, magma, eau, roches métamorphiques.
// Couleurs du lexique (docs/lexique-visuel/genetique.md) : bases A rouge, T jaune, C bleu, G vert, U magenta ; squelette
// de l'ADN indigo, de l'ARN orange ; ribosome turquoise ; ARNt vert pâle ; noyau violet ; cytoplasme rosé ; phosphate orange.

const g1 = (v: number) => v.toFixed(1);

/** Couleur de chaque base azotée (lexique génétique). */
export const BASE_COULEUR: Record<string, string> = { A: '#dc2626', T: '#ca8a04', C: '#2563eb', G: '#16a34a', U: '#c026d3' };
/** La base complémentaire dans l'ADN. */
export const COMPLEMENT_ADN: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };

/** Une animation SMIL sur un attribut de géométrie : `vals` régulièrement espacées, cycle refermé sur la première. */
export function animer(attr: string, vals: (string | number)[], dur: number, { debut = 0, fermer = true, keyTimes = '' } = {}): string {
  const v = fermer ? [...vals, vals[0]] : vals;
  return `<animate attributeName="${attr}" values="${v.join(';')}"${keyTimes ? ` keyTimes="${keyTimes}"` : ''} dur="${dur}s"${debut ? ` begin="${-debut}s"` : ''} repeatCount="indefinite"/>`;
}

/** Une sphère peinte (dégradé radial, reflet en haut à gauche) : `id` de son dégradé à définir avec `defsSphere`. */
export function defsSphere(id: string, clair: string, fonce: string): string {
  return `<radialGradient id="${id}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.25" stop-color="${clair}"/><stop offset="1" stop-color="${fonce}"/></radialGradient>`;
}

/**
 * La double hélice d'ADN qui TOURNE sur son axe vertical (cx), de y1 à y2. Dix paires de bases par tour, comme l'ADN B.
 * Les deux squelettes sucre-phosphate sont indigo, les phosphates orange, chaque barreau est coupé en deux couleurs :
 * la base et sa complémentaire (A=T, G≡C). La rotation se calcule (16 images par tour) : x = cx ± R·sin(2π·y/pas + φ).
 */
export function doubleHelice(p: string, cx: number, y1: number, y2: number, { rayon = 46, pas = 200, sequence = 'ATGCCGTAGCATTGACGGTACT', periode = 8 } = {}): string {
  const N = 16, n = Math.floor((y2 - y1) / (pas / 10));
  const phases = Array.from({ length: N }, (_, j) => 2 * Math.PI * j / N);
  const xs = (y: number, phi: number, s: number) => cx + s * rayon * Math.sin(2 * Math.PI * (y - y1) / pas + phi);
  const brin = (s: number, phi: number) => {
    let d = '';
    for (let y = y1; y <= y2 + 0.1; y += 4) d += `${d ? 'L' : 'M'}${g1(xs(y, phi, s))} ${g1(y)} `;
    return d.trim();
  };
  const squelette = (s: number, couleur: string) => {
    const ds = phases.map(ph => brin(s, ph));
    return `<path d="${ds[0]}" fill="none" stroke="${couleur}" stroke-width="9" stroke-linecap="round">${animer('d', ds, periode)}</path>
      <path d="${ds[0]}" fill="none" stroke="#e0e7ff" stroke-opacity="0.55" stroke-width="2.5" stroke-linecap="round">${animer('d', ds, periode)}</path>`;
  };
  let barreaux = '', phosphates = '';
  for (let i = 0; i < n; i++) {
    const y = y1 + (i + 0.5) * pas / 10;
    const b = sequence[i % sequence.length], c = COMPLEMENT_ADN[b];
    const xa = phases.map(ph => g1(xs(y, ph, 1))), xb = phases.map(ph => g1(xs(y, ph, -1)));
    // un barreau vu de face est long, vu par la tranche il disparaît : sa profondeur règle son opacité
    const op = phases.map(ph => (0.55 + 0.45 * Math.abs(Math.cos(2 * Math.PI * (y - y1) / pas + ph))).toFixed(2));
    barreaux += `<line x1="${xa[0]}" y1="${y}" x2="${cx}" y2="${y}" stroke="${BASE_COULEUR[b]}" stroke-width="7">${animer('x1', xa, periode)}${animer('opacity', op, periode)}</line>`
      + `<line x1="${cx}" y1="${y}" x2="${xb[0]}" y2="${y}" stroke="${BASE_COULEUR[c]}" stroke-width="7">${animer('x2', xb, periode)}${animer('opacity', op, periode)}</line>`;
    phosphates += `<circle cx="${xa[0]}" cy="${y}" r="5.5" fill="url(#${p}-phos)">${animer('cx', xa, periode)}</circle>`
      + `<circle cx="${xb[0]}" cy="${y}" r="5.5" fill="url(#${p}-phos)">${animer('cx', xb, periode)}</circle>`;
  }
  return `<g><defs>${defsSphere(`${p}-phos`, '#fdba74', '#c2410c')}</defs>
    ${squelette(-1, '#4338ca')}${barreaux}${squelette(1, '#6366f1')}${phosphates}</g>`;
}

/** Une capsule (bâtonnet arrondi) de A à B, demi-largeur w : la forme d'un bras de chromatide. */
function capsule(ax: number, ay: number, bx: number, by: number, w: number): string {
  const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L * w, ny = (bx - ax) / L * w;
  return `M${g1(ax + nx)} ${g1(ay + ny)} L${g1(bx + nx)} ${g1(by + ny)} A${w} ${w} 0 0 0 ${g1(bx - nx)} ${g1(by - ny)} L${g1(ax - nx)} ${g1(ay - ny)} A${w} ${w} 0 0 0 ${g1(ax + nx)} ${g1(ay + ny)} Z`;
}

/** Dégradé d'un chromosome (une couleur par chromosome d'une paire d'homologues). */
export function defsChromosome(p: string, nom: string, couleur: string): string {
  return `<linearGradient id="${p}-chr-${nom}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="0.3" stop-color="${couleur}"/><stop offset="1" stop-color="${couleur}" stop-opacity="0.75"/></linearGradient>`;
}

/**
 * Une chromatide en forme de V, centromère en (x, y), bras de longueur h/2 qui traînent du côté `traine` (−1 gauche, +1
 * droite, 0 droits). Chaque position peut s'animer : `xs`/`ys` donnent le centromère image par image.
 */
export function chromatide(p: string, nom: string, xs: number[], ys: number[], h: number, traine: number[], periode: number, { keyTimes = '' } = {}): string {
  const w = Math.max(3.2, h * 0.11);
  const bras = (i: number, s: number) => capsule(xs[i], ys[i], xs[i] + traine[i] * h * 0.16, ys[i] + s * h / 2, w);
  const d1 = xs.map((_, i) => bras(i, -1)), d2 = xs.map((_, i) => bras(i, 1));
  const anime = xs.length > 1;
  const a = (attr: string, v: (string | number)[]) => anime ? animer(attr, v, periode, { fermer: false, keyTimes }) : '';
  return `<path d="${d1[0]}" fill="url(#${p}-chr-${nom})" stroke="#1e1b4b" stroke-opacity="0.45" stroke-width="1">${a('d', d1)}</path>
    <path d="${d2[0]}" fill="url(#${p}-chr-${nom})" stroke="#1e1b4b" stroke-opacity="0.45" stroke-width="1">${a('d', d2)}</path>
    <circle cx="${g1(xs[0])}" cy="${g1(ys[0])}" r="${g1(w * 0.75)}" fill="#1e1b4b">${a('cx', xs.map(g1))}${a('cy', ys.map(g1))}</circle>`;
}

/** Un chromosome à deux chromatides sœurs (forme en X), centromère en (x, y), immobile ou animé par `xs`/`ys`. */
export function chromosomeX(p: string, nom: string, x: number, y: number, h: number, { xs = [x], ys = [y], periode = 1, keyTimes = '' } = {}): string {
  const e = Math.max(3.2, h * 0.11) * 0.95;
  const a = (attr: string, v: number[]) => xs.length > 1 ? animer(attr, v.map(g1), periode, { fermer: false, keyTimes }) : '';
  // le centromère commun qui tient les deux chromatides sœurs
  return chromatide(p, nom, xs.map(v => v - e), ys, h, xs.map(() => -1), periode, { keyTimes })
    + chromatide(p, nom, xs.map(v => v + e), ys, h, xs.map(() => 1), periode, { keyTimes })
    + `<ellipse cx="${g1(xs[0])}" cy="${g1(ys[0])}" rx="${g1(e * 1.7)}" ry="${g1(e * 1.05)}" fill="#1e1b4b">${a('cx', xs)}${a('cy', ys)}</ellipse>`;
}

/** Les dégradés d'une cellule animale peinte (cytoplasme rosé, noyau violet). */
export function defsCellule(p: string): string {
  return `<defs>
    <radialGradient id="${p}-cyto" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fdf2f8" stop-opacity="0.95"/><stop offset="0.7" stop-color="#f9a8d4" stop-opacity="0.6"/><stop offset="1" stop-color="#db2777" stop-opacity="0.55"/></radialGradient>
    <radialGradient id="${p}-noyau" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#ede9fe"/><stop offset="0.55" stop-color="#a78bfa"/><stop offset="1" stop-color="#5b21b6"/></radialGradient>
    <radialGradient id="${p}-nucleole" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#3b0764"/></radialGradient>
    <radialGradient id="${p}-centro" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fef9c3"/><stop offset="0.35" stop-color="#facc15" stop-opacity="0.8"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
  </defs>`;
}

/** Le corps d'une cellule animale peinte : cytoplasme rosé, membrane, ombre portée ; la membrane respire doucement. */
export function cellule(p: string, cx: number, cy: number, rx: number, ry: number, { periode = 5 } = {}): string {
  return `<ellipse cx="${cx + 5}" cy="${cy + ry * 0.92}" rx="${rx * 0.9}" ry="${ry * 0.13}" fill="url(#${p}-ombre)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}-cyto)" stroke="#f472b6" stroke-width="2.5">${animer('rx', [rx, rx + 2, rx], periode)}${animer('ry', [ry, ry - 2, ry], periode)}</ellipse>
    <ellipse cx="${g1(cx - rx * 0.35)}" cy="${g1(cy - ry * 0.45)}" rx="${g1(rx * 0.3)}" ry="${g1(ry * 0.12)}" fill="#fff" fill-opacity="0.35"/>`;
}

/** Un noyau peint (enveloppe, nucléole, pores). */
export function noyauPeint(p: string, cx: number, cy: number, rx: number, ry: number, { nucleole = true, pores = 10 } = {}): string {
  let d = '';
  for (let i = 0; i < pores; i++) {
    const t = i / pores * 2 * Math.PI + 0.3;
    d += `<circle cx="${g1(cx + Math.cos(t) * rx)}" cy="${g1(cy + Math.sin(t) * ry)}" r="2.6" fill="#f5f3ff"/>`;
  }
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}-noyau)" stroke="#4c1d95" stroke-width="2.5"/>${d}
    ${nucleole ? `<circle cx="${g1(cx + rx * 0.25)}" cy="${g1(cy + ry * 0.15)}" r="${g1(Math.min(rx, ry) * 0.22)}" fill="url(#${p}-nucleole)"/>` : ''}`;
}

/** L'ARN polymérase peinte : une grosse enzyme vert-bleu translucide, qui glisse le long de l'ADN (cx animé). */
export function polymerase(p: string, xs: number[], y: number, periode: number, { rx = 34, ry = 26 } = {}): string {
  return `<defs><radialGradient id="${p}-pol" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ccfbf1" stop-opacity="0.95"/><stop offset="0.6" stop-color="#2dd4bf" stop-opacity="0.8"/><stop offset="1" stop-color="#0f766e" stop-opacity="0.85"/></radialGradient></defs>
    <ellipse cx="${xs[0]}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${p}-pol)" stroke="#115e59" stroke-width="2">${animer('cx', xs, periode)}</ellipse>
    <ellipse cx="${xs[0] - rx * 0.3}" cy="${y - ry * 0.45}" rx="${rx * 0.35}" ry="${ry * 0.18}" fill="#fff" fill-opacity="0.45">${animer('cx', xs.map(v => g1(v - rx * 0.3)), periode)}</ellipse>`;
}

/** Les deux sous-unités peintes d'un ribosome (turquoise), centrées en x, posées sur l'ARNm en y ; `xs` le fait avancer. */
export function ribosomePeint(p: string, xs: number[], y: number, periode: number, { s = 1, keyTimes = '' } = {}): string {
  const a = (v: number[]) => animer('cx', v.map(g1), periode, { fermer: false, keyTimes });
  return `<defs><radialGradient id="${p}-ribo" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ccfbf1"/><stop offset="0.5" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0f766e"/></radialGradient></defs>
    <ellipse cx="${xs[0]}" cy="${y - 26 * s}" rx="${44 * s}" ry="${28 * s}" fill="url(#${p}-ribo)" stroke="#134e4a" stroke-width="2">${a(xs)}</ellipse>
    <ellipse cx="${xs[0]}" cy="${y + 15 * s}" rx="${36 * s}" ry="${15 * s}" fill="url(#${p}-ribo)" stroke="#134e4a" stroke-width="2">${a(xs)}</ellipse>`;
}

/** Le dégradé d'une perle d'acide aminé. */
export function defsPerle(p: string, nom: string, couleur: string): string {
  return `<radialGradient id="${p}-aa-${nom}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="0.3" stop-color="${couleur}"/><stop offset="0.8" stop-color="${couleur}"/><stop offset="1" stop-color="#0f172a"/></radialGradient>`;
}

// ── géologie ──

/** Dégradés des roches et des enveloppes de la Terre (coupes de géologie). */
export function defsGeologie(p: string): string {
  return `<defs>
    <linearGradient id="${p}-eau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc" stop-opacity="0.85"/><stop offset="1" stop-color="#1e3a8a" stop-opacity="0.9"/></linearGradient>
    <linearGradient id="${p}-litho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#64748b"/><stop offset="0.18" stop-color="#334155"/><stop offset="1" stop-color="#1e293b"/></linearGradient>
    <linearGradient id="${p}-basalte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57534e"/><stop offset="1" stop-color="#292524"/></linearGradient>
    <linearGradient id="${p}-gabbro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78716c"/><stop offset="1" stop-color="#44403c"/></linearGradient>
    <linearGradient id="${p}-manteauL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#65a30d"/><stop offset="1" stop-color="#365314"/></linearGradient>
    <linearGradient id="${p}-continent" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6a46c"/><stop offset="0.5" stop-color="#a16207"/><stop offset="1" stop-color="#713f12"/></linearGradient>
    <linearGradient id="${p}-astheno" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c2410c"/><stop offset="1" stop-color="#7c2d12"/></linearGradient>
    <linearGradient id="${p}-sediments" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#ca8a04"/></linearGradient>
    <linearGradient id="${p}-cone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#78716c"/><stop offset="0.45" stop-color="#57534e"/><stop offset="1" stop-color="#1c1917"/></linearGradient>
    <radialGradient id="${p}-magma" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fef08a"/><stop offset="0.45" stop-color="#f97316"/><stop offset="1" stop-color="#b91c1c"/></radialGradient>
    <radialGradient id="${p}-lueur" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fdba74" stop-opacity="0.95"/><stop offset="0.6" stop-color="#f97316" stop-opacity="0.55"/><stop offset="1" stop-color="#ea580c" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-goutte" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#e0f2fe"/><stop offset="0.5" stop-color="#38bdf8"/><stop offset="1" stop-color="#0369a1"/></radialGradient>
    <radialGradient id="${p}-fumee" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#e5e7eb" stop-opacity="0.9"/><stop offset="1" stop-color="#6b7280" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-fumeeNoire" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#27272a" stop-opacity="0.95"/><stop offset="1" stop-color="#0a0a0a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-ombre" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>`;
}

/** La houle : la surface de la mer qui ondule entre x1 et x2 (vagues calculées : y = y0 + a·sin(kx − ωt)). */
export function houle(x1: number, x2: number, y0: number, { a = 3, longueur = 60, periode = 3, couleur = '#e0f2fe' } = {}): string {
  const N = 8;
  const ds = Array.from({ length: N }, (_, j) => {
    let d = '';
    for (let x = x1; x <= x2 + 0.1; x += 6) d += `${d ? 'L' : 'M'}${g1(x)} ${g1(y0 + a * Math.sin(2 * Math.PI * (x / longueur - j / N)))} `;
    return d.trim();
  });
  return `<path d="${ds[0]}" fill="none" stroke="${couleur}" stroke-width="2.5" stroke-opacity="0.9">${animer('d', ds, periode)}</path>`;
}

/** Des bouffées qui montent, grossissent et s'effacent (fumée d'un volcan, panache d'un fumeur noir). */
export function panache(p: string, x: number, y: number, { hauteur = 110, derive = 40, r0 = 7, r1 = 28, n = 4, periode = 4, noire = false } = {}): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${x}" cy="${y}" r="${r0}" fill="url(#${p}-${noire ? 'fumeeNoire' : 'fumee'})" opacity="0">`
      + `${animer('cy', [y, y - hauteur], periode, { debut: i * periode / n, fermer: false })}`
      + `${animer('cx', [x, x + derive], periode, { debut: i * periode / n, fermer: false })}`
      + `${animer('r', [r0, r1], periode, { debut: i * periode / n, fermer: false })}`
      + `${animer('opacity', [0.95, 0.7, 0], periode, { debut: i * periode / n, fermer: false })}</circle>`;
  }
  return s;
}

/**
 * Un volcan peint, base au sol en (x, ySol) : cône de roche, cratère qui rougeoie, coulée de lave qui pulse et panache
 * de fumée qui monte.
 */
export function volcan(p: string, x: number, ySol: number, largeur: number, hauteur: number, { fumee = true, periode = 4, panacheH = 0 } = {}): string {
  const w = largeur / 2, yh = ySol - hauteur, c = largeur * 0.09;
  return `<g>
    <path d="M${x - w} ${ySol} Q${g1(x - w * 0.35)} ${g1(ySol - hauteur * 0.55)} ${g1(x - c)} ${yh} L${g1(x + c)} ${yh} Q${g1(x + w * 0.35)} ${g1(ySol - hauteur * 0.55)} ${x + w} ${ySol} Z" fill="url(#${p}-cone)" stroke="#1c1917" stroke-width="1.5"/>
    <ellipse cx="${x}" cy="${yh}" rx="${g1(c * 1.1)}" ry="${g1(c * 0.35)}" fill="url(#${p}-magma)">${animer('ry', [g1(c * 0.35), g1(c * 0.5)], periode / 2)}</ellipse>
    <path d="M${g1(x + c * 0.4)} ${g1(yh + 2)} Q${g1(x + w * 0.2)} ${g1(ySol - hauteur * 0.55)} ${g1(x + w * 0.32)} ${g1(ySol - hauteur * 0.15)}" fill="none" stroke="#f97316" stroke-width="${g1(Math.max(2.5, largeur * 0.035))}" stroke-linecap="round" opacity="0.85">${animer('opacity', [0.55, 1], periode / 2)}</path>
    ${fumee ? panache(p, x, yh - 6, { hauteur: panacheH || hauteur * 1.1, derive: largeur * 0.45, r0: largeur * 0.06, r1: Math.min(largeur * 0.22, 26), periode }) : ''}
  </g>`;
}

/**
 * Des gouttes qui suivent un chemin (liste de points), à la queue leu leu : magma qui monte, eau libérée par la plaque.
 * `n` gouttes décalées dans le temps ; chacune apparaît au départ et s'efface à l'arrivée.
 */
export function gouttes(p: string, chemin: [number, number][], { n = 3, periode = 4, r = 6, eau = false } = {}): string {
  const xs = chemin.map(c => g1(c[0])), ys = chemin.map(c => g1(c[1]));
  const op = chemin.map((_, i) => (i === 0 || i === chemin.length - 1 ? 0 : 1));
  let s = '';
  for (let i = 0; i < n; i++) {
    const o = { debut: i * periode / n, fermer: false };
    s += `<circle cx="${xs[0]}" cy="${ys[0]}" r="${r}" fill="url(#${p}-${eau ? 'goutte' : 'magma'})" opacity="0">${animer('cx', xs, periode, o)}${animer('cy', ys, periode, o)}${animer('opacity', op, periode, o)}</circle>`;
  }
  return s;
}

/**
 * Un échantillon de roche peint, tenu dans la main : bloc anguleux, foliation, cristaux repères.
 * `type` : 'basalte' (sombre, grenu fin), 'schisteVert' (chlorite verte), 'schisteBleu' (aiguilles de glaucophane),
 * 'eclogite' (grenats rouges sur fond vert de jadéite), 'ophiolite' (vert sombre, serpentine), 'granite'.
 */
export function rocheEchantillon(p: string, nom: string, x: number, y: number, r: number, type: 'basalte' | 'schisteVert' | 'schisteBleu' | 'eclogite' | 'ophiolite' | 'granite'): string {
  const fonds: Record<string, [string, string]> = {
    basalte: ['#57534e', '#1c1917'], schisteVert: ['#86efac', '#166534'], schisteBleu: ['#93c5fd', '#1e3a8a'],
    eclogite: ['#a7f3d0', '#14532d'], ophiolite: ['#4d7c0f', '#14290f'], granite: ['#fde4cf', '#9a7b6b'],
  };
  const [cl, fo] = fonds[type];
  const pts = [[-1, -0.35], [-0.55, -0.85], [0.3, -0.95], [1, -0.4], [0.9, 0.45], [0.25, 0.8], [-0.7, 0.65]]
    .map(([u, v]) => `${g1(x + u * r)} ${g1(y + v * r * 0.75)}`).join(' L');
  let details = '';
  if (type === 'schisteVert' || type === 'schisteBleu') for (let k = -2; k <= 2; k++)
    details += `<path d="M${g1(x - r * 0.8)} ${g1(y + k * r * 0.2)} Q${x} ${g1(y + k * r * 0.2 - r * 0.12)} ${g1(x + r * 0.8)} ${g1(y + k * r * 0.2 - r * 0.05)}" fill="none" stroke="#f8fafc" stroke-opacity="0.35" stroke-width="1.2"/>`;
  if (type === 'schisteBleu') for (let k = 0; k < 7; k++) {
    const u = Math.cos(k * 2.3) * 0.6, v = Math.sin(k * 1.7) * 0.4;
    details += `<path d="M${g1(x + u * r - 5)} ${g1(y + v * r + 1.5)} L${g1(x + u * r + 5)} ${g1(y + v * r - 1.5)}" stroke="#1e1b4b" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  if (type === 'eclogite') for (let k = 0; k < 7; k++) {
    const u = Math.cos(k * 2.3) * 0.6, v = Math.sin(k * 1.7) * 0.42;
    details += `<circle cx="${g1(x + u * r)}" cy="${g1(y + v * r)}" r="${g1(r * 0.12)}" fill="url(#${p}-grenat)"/>`;
  }
  if (type === 'basalte' || type === 'granite') for (let k = 0; k < 9; k++) {
    const u = Math.cos(k * 2.7) * 0.65, v = Math.sin(k * 1.9) * 0.45;
    details += `<circle cx="${g1(x + u * r)}" cy="${g1(y + v * r)}" r="${type === 'granite' ? 2.4 : 1.2}" fill="${type === 'granite' ? '#3f3f46' : '#a8a29e'}" fill-opacity="0.8"/>`;
  }
  if (type === 'ophiolite') details += `<path d="M${g1(x - r * 0.6)} ${g1(y - r * 0.1)} Q${x} ${g1(y + r * 0.3)} ${g1(x + r * 0.6)} ${g1(y - r * 0.2)}" fill="none" stroke="#bef264" stroke-opacity="0.5" stroke-width="1.5"/>`;
  return `<g>
    <defs><linearGradient id="${p}-roche-${nom}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cl}"/><stop offset="1" stop-color="${fo}"/></linearGradient>
    ${defsSphere(`${p}-grenat`, '#f87171', '#7f1d1d')}</defs>
    <ellipse cx="${x + 3}" cy="${g1(y + r * 0.72)}" rx="${g1(r * 0.9)}" ry="${g1(r * 0.14)}" fill="url(#${p}-ombre)"/>
    <path d="M${pts} Z" fill="url(#${p}-roche-${nom})" stroke="#0f172a" stroke-opacity="0.6" stroke-width="1.5" stroke-linejoin="round"/>
    ${details}
    <path d="M${g1(x - r * 0.75)} ${g1(y - r * 0.3)} L${g1(x - r * 0.45)} ${g1(y - r * 0.62)} L${g1(x + r * 0.2)} ${g1(y - r * 0.7)}" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

/** Des marques qui défilent le long d'un chemin (la plaque qui avance, les fonds qui s'écartent) : tirets animés. */
export function defilementSur(d: string, { couleur = '#f8fafc', trait = 8, vide = 26, periode = 3, largeur = 3, opacite = 0.55 } = {}): string {
  const pas = trait + vide;
  return `<path d="${d}" fill="none" stroke="${couleur}" stroke-opacity="${opacite}" stroke-width="${largeur}" stroke-linecap="round" stroke-dasharray="${trait} ${vide}">${animer('stroke-dashoffset', [pas, 0], periode, { fermer: false })}</path>`;
}

// ── Physique (suite) ──
/** Un appareil photo (boîtier noir, objectif, flash) ; `flash[i]` (0→1) : l'éclair du flash à chaque image. */
export function appareilPhoto(p: string, x: number, y: number, flash: number[], dur: number): string {
  const op = flash.map(v => v.toFixed(2));
  return `<g>
    <rect x="${x - 30}" y="${y - 18}" width="60" height="38" rx="6" fill="url(#${p}-noir)" stroke="#000" stroke-opacity="0.5"/>
    <rect x="${x - 22}" y="${y - 25}" width="18" height="8" rx="2" fill="#374151"/>
    <circle cx="${x + 2}" cy="${y + 1}" r="13" fill="url(#${p}-metalV)"/><circle cx="${x + 2}" cy="${y + 1}" r="8" fill="#0f172a" stroke="#475569" stroke-width="2"/>
    <circle cx="${x - 1}" cy="${y - 2}" r="2.5" fill="#fff" opacity="0.6"/>
    <rect x="${x + 14}" y="${y - 14}" width="11" height="7" rx="1.5" fill="#e5e7eb"/>
    <circle cx="${x + 19}" cy="${y - 11}" r="22" fill="#fff" opacity="${op[0]}">${animerValeurs('opacity', op, dur)}</circle>
  </g>`;
}

// ── Chimie ── (05/12/2026) Verrerie et appareils PEINTS pour les schémas SVG, réutilisables par la SVT.
// Mêmes formes et mêmes teintes que le lexique des pages canvas (`shared/lexique/lexique-chimie.js`,
// fiches `docs/lexique-visuel/verrerie.md`, `solutions.md`, `ph-metre.md`, `montage-reflux.md`, `electron.md`).
// Tout bouge par `<animate values="…">` sur des coordonnées ou une opacité (le nettoyeur de SVGSchemaViewer garde
// `begin` et `keyTimes`, pas `calcMode`). Coordonnées absolues, jamais de `transform` de groupe.

/** Une teinte de solution : couleur et opacité (celles de `Lexique.chimie.SOLUTIONS` et `BBT`). */
export type Teinte = readonly [string, number];
export const TEINTES = {
  incolore: ['#70c2f8', 0.36], eau: ['#3ca0d2', 0.42], cuivre: ['#3a7bd5', 0.84], permanganate: ['#7b2a8c', 0.9],
  diiode: ['#8a4b12', 0.9], bbtJaune: ['#f6ce2a', 0.62], bbtVert: ['#40a854', 0.6], bbtBleu: ['#2c60d0', 0.64],
  melange: ['#fae08c', 0.6], huile: ['#eab308', 0.72], precipite: ['#f1f5f9', 0.85], acide: ['#c8e6a0', 0.45],
} as const satisfies Record<string, Teinte>;

/** Bleu ciel de l'électron, rose du proton H⁺ (lexique commun). */
export const COULEUR_ELECTRON = '#60c8fa';
export const COULEUR_PROTON = '#f472b6';

const c1 = (v: number) => v.toFixed(1);
/** Un nombre pseudo-aléatoire stable dans [0, 1[ (même dessin à chaque affichage). */
function alea(i: number): number { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

/** Dégradés communs de la verrerie : verre, reflet, métal, laiton. Une fois par schéma, avec `defsPeinture`. */
export function defsChimie(p: string): string {
  return `<defs>
    <linearGradient id="${p}-verre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0f2fe" stop-opacity="0.28"/><stop offset="0.18" stop-color="#e0f2fe" stop-opacity="0.06"/><stop offset="0.8" stop-color="#e0f2fe" stop-opacity="0.05"/><stop offset="1" stop-color="#e0f2fe" stop-opacity="0.24"/></linearGradient>
    <linearGradient id="${p}-acier" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7280"/><stop offset="0.45" stop-color="#e5e7eb"/><stop offset="1" stop-color="#4b5563"/></linearGradient>
    <linearGradient id="${p}-boitier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b1b8"/><stop offset="1" stop-color="#6b737b"/></linearGradient>
    <linearGradient id="${p}-ecran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9f0a0"/><stop offset="1" stop-color="#79c36a"/></linearGradient>
    <linearGradient id="${p}-zinc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c8794"/><stop offset="0.5" stop-color="#d6dde4"/><stop offset="1" stop-color="#6b7480"/></linearGradient>
    <linearGradient id="${p}-cuivre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a4a24"/><stop offset="0.5" stop-color="#e59a6a"/><stop offset="1" stop-color="#8a3f1e"/></linearGradient>
    <linearGradient id="${p}-graphite" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f2937"/><stop offset="0.5" stop-color="#6b7280"/><stop offset="1" stop-color="#111827"/></linearGradient>
    <radialGradient id="${p}-electron" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#e0f6ff"/><stop offset="0.45" stop-color="${COULEUR_ELECTRON}"/><stop offset="1" stop-color="#1d6fa5"/></radialGradient>
    <radialGradient id="${p}-proton" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fde2f0"/><stop offset="0.45" stop-color="${COULEUR_PROTON}"/><stop offset="1" stop-color="#9d2766"/></radialGradient>
    <radialGradient id="${p}-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7c2" stop-opacity="0.95"/><stop offset="0.4" stop-color="#fde047" stop-opacity="0.45"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient>
    <radialGradient id="${p}-ombreC" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity="0.5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>`;
}

/** Un dégradé de liquide (plus foncé au fond). */
function degradeLiquide(id: string, t: Teinte): string {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t[0]}" stop-opacity="${(t[1] * 0.8).toFixed(2)}"/><stop offset="1" stop-color="${t[0]}" stop-opacity="${Math.min(1, t[1] * 1.15).toFixed(2)}"/></linearGradient>`;
}

/**
 * Des bulles qui montent de `yBas` à `yHaut` entre x0 et x1, en boucle (chaque bulle décalée par `begin` négatif).
 * `periode` : durée d'une montée (s) — plus court = dégagement plus vif. Les bulles ondulent un peu et s'effacent en surface.
 */
export function bulles(x0: number, x1: number, yBas: number, yHaut: number, { n = 6, periode = 2, r = [2, 4.5], graine = 1, couleur = '#f0f9ff' }:
  { n?: number; periode?: number; r?: number[]; graine?: number; couleur?: string } = {}): string {
  return Array.from({ length: n }, (_, i) => {
    const a = alea(graine * 31 + i), b = alea(graine * 17 + i * 7);
    const x = x0 + (x1 - x0) * a, rr = r[0] + (r[1] - r[0]) * b, w = 2 + 3 * b;
    const dur = periode * (0.8 + 0.4 * alea(graine + i * 3));
    return `<circle cx="${c1(x)}" cy="${c1(yBas)}" r="${c1(rr)}" fill="${couleur}" fill-opacity="0.25" stroke="${couleur}" stroke-width="1.2" opacity="0">
      <animate attributeName="cy" values="${c1(yBas)};${c1(yHaut)}" dur="${dur.toFixed(2)}s" begin="${(-dur * i / n).toFixed(2)}s" repeatCount="indefinite"/>
      <animate attributeName="cx" values="${c1(x)};${c1(x + w)};${c1(x - w)};${c1(x)}" dur="${dur.toFixed(2)}s" begin="${(-dur * i / n).toFixed(2)}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0.95;0.9;0" keyTimes="0;0.1;0.85;1" dur="${dur.toFixed(2)}s" begin="${(-dur * i / n).toFixed(2)}s" repeatCount="indefinite"/>
    </circle>`;
  }).join('');
}

/**
 * Un bécher peint (verre net, bec verseur, graduations, ménisque, reflet, ombre) ; (x, y) = coin haut gauche.
 * `niveau` 0→1 ; `teinte` du liquide ; `dedans` : ce qui est DANS le liquide (bulles, lames, comprimé…), peint
 * entre le liquide et la face avant du verre ; `virage` : une seconde teinte qui apparaît (opacité animée `valeurs`) ;
 * `palit` : la teinte d'origine qui s'efface (opacité animée), ex. les ions Cu²⁺ bleus consommés.
 * Renvoie le SVG ; la surface du liquide est en y + h·(1 − niveau).
 */
export function becher(p: string, nom: string, x: number, y: number, w: number, h: number,
  { niveau = 0.6, teinte = TEINTES.incolore as Teinte, dedans = '', virage, palit, graduations = true }:
  { niveau?: number; teinte?: Teinte; dedans?: string; virage?: { teinte: Teinte; valeurs: string; dur: number; keyTimes?: string };
    palit?: { valeurs: string; dur: number; keyTimes?: string }; graduations?: boolean } = {}): string {
  const r = Math.min(10, w * 0.12), b = y + h, ys = y + h * (1 - niveau), e = 2.5;
  const fond = (yy: number, d: number) => `M${c1(x + d)} ${c1(yy)} L${c1(x + d)} ${c1(b - r)} Q${c1(x + d)} ${c1(b - d)} ${c1(x + r)} ${c1(b - d)} L${c1(x + w - r)} ${c1(b - d)} Q${c1(x + w - d)} ${c1(b - d)} ${c1(x + w - d)} ${c1(b - r)} L${c1(x + w - d)} ${c1(yy)} Z`;
  const id = `${p}-liq-${nom}`;
  const grad = Array.from({ length: 4 }, (_, i) => {
    const gy = b - (h - 12) * (i + 1) / 5;
    return `<line x1="${c1(x + w - 4)}" y1="${c1(gy)}" x2="${c1(x + w - (i % 2 ? 11 : 16))}" y2="${c1(gy)}" stroke="#e2e8f0" stroke-opacity="0.55" stroke-width="1.4"/>`;
  }).join('');
  return `<g>
    <defs>${degradeLiquide(id, teinte)}${virage ? degradeLiquide(id + '-v', virage.teinte) : ''}</defs>
    <ellipse cx="${c1(x + w / 2)}" cy="${c1(b + 3)}" rx="${c1(w * 0.62)}" ry="${c1(Math.max(4, w * 0.06))}" fill="url(#${p}-ombreC)"/>
    <path d="${fond(y, 0)}" fill="#0b1220" fill-opacity="0.35"/>
    ${niveau > 0 ? `<path d="${fond(ys, e)}" fill="url(#${id})">${palit ? `<animate attributeName="opacity" values="${palit.valeurs}" ${palit.keyTimes ? `keyTimes="${palit.keyTimes}" ` : ''}dur="${palit.dur}s" repeatCount="indefinite"/>` : ''}</path>` : ''}
    ${virage && niveau > 0 ? `<path d="${fond(ys, e)}" fill="url(#${id}-v)" opacity="0"><animate attributeName="opacity" values="${virage.valeurs}" ${virage.keyTimes ? `keyTimes="${virage.keyTimes}" ` : ''}dur="${virage.dur}s" repeatCount="indefinite"/></path>` : ''}
    ${niveau > 0 ? `<ellipse cx="${c1(x + w / 2)}" cy="${c1(ys)}" rx="${c1(w / 2 - e)}" ry="${c1(Math.max(2, w * 0.035))}" fill="#e0f2fe" fill-opacity="0.35"/>` : ''}
    ${dedans}
    <path d="${fond(y, 0)}" fill="url(#${p}-verre)" stroke="#e2e8f0" stroke-opacity="0.9" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${c1(x - 7)} ${c1(y - 5)} Q${c1(x - 1)} ${c1(y - 3)} ${c1(x)} ${c1(y + 6)}" fill="none" stroke="#e2e8f0" stroke-opacity="0.9" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="${c1(x)}" y1="${c1(y)}" x2="${c1(x + w + 3)}" y2="${c1(y)}" stroke="#f8fafc" stroke-opacity="0.85" stroke-width="3" stroke-linecap="round"/>
    <rect x="${c1(x + 5)}" y="${c1(y + 8)}" width="${c1(Math.max(3, w * 0.07))}" height="${c1(h - 22)}" rx="2" fill="#fff" fill-opacity="0.22"/>
    ${graduations ? grad : ''}
  </g>`;
}

/** Un thermomètre à alcool rouge : réservoir en (x, yBas) ; la colonne monte jusqu'à `frac` (0→1), ou oscille entre `de` et `frac` si `dur`. */
export function thermometre(x: number, yHaut: number, yBas: number, frac: number, { de, dur = 3 }: { de?: number; dur?: number } = {}): string {
  const L = yBas - yHaut - 10, yc = (f: number) => yBas - 8 - L * f;
  const graduations = Array.from({ length: 6 }, (_, i) => `<line x1="${c1(x + 5)}" y1="${c1(yc(i / 5))}" x2="${c1(x + (i % 5 === 0 ? 11 : 9))}" y2="${c1(yc(i / 5))}" stroke="#334155" stroke-width="1.2"/>`).join('');
  const anim = de != null ? `<animate attributeName="y" values="${c1(yc(de))};${c1(yc(frac))};${c1(yc(frac))};${c1(yc(de))}" keyTimes="0;0.45;0.8;1" dur="${dur}s" repeatCount="indefinite"/>`
    + `<animate attributeName="height" values="${c1(yBas - yc(de))};${c1(yBas - yc(frac))};${c1(yBas - yc(frac))};${c1(yBas - yc(de))}" keyTimes="0;0.45;0.8;1" dur="${dur}s" repeatCount="indefinite"/>` : '';
  return `<g>
    <rect x="${c1(x - 6)}" y="${c1(yHaut)}" width="12" height="${c1(yBas - yHaut)}" rx="6" fill="#f8fafc" fill-opacity="0.9" stroke="#94a3b8" stroke-width="1.2"/>
    ${graduations}
    <rect x="${c1(x - 2)}" y="${c1(yc(frac))}" width="4" height="${c1(yBas - yc(frac))}" rx="2" fill="#dc2626">${anim}</rect>
    <circle cx="${c1(x)}" cy="${c1(yBas)}" r="8" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.2"/>
    <circle cx="${c1(x - 2.5)}" cy="${c1(yBas - 2.5)}" r="2.2" fill="#fecaca"/>
    <rect x="${c1(x - 4)}" y="${c1(yHaut + 4)}" width="2" height="${c1(yBas - yHaut - 16)}" rx="1" fill="#fff" fill-opacity="0.7"/>
  </g>`;
}

/**
 * Un pH-mètre peint (boîtier gris, afficheur vert vif) ; (x, y) = coin haut gauche, 120 × 78 à `k` = 1.
 * `valeurs` : les nombres affichés tour à tour (« 3,4 »…), chacun pendant `dur / valeurs.length` secondes, sans fondu.
 * `unite` s'écrit sous l'écran (« pH », « mS/m », « hPa ») : c'est l'appareil, pas une phrase.
 */
export function phmetre(p: string, x: number, y: number, valeurs: string[], { dur = 4, k = 1, unite = 'pH' }: { dur?: number; k?: number; unite?: string } = {}): string {
  const w = 130 * k, h = 80 * k, n = valeurs.length;
  const textes = valeurs.map((v, i) => {
    // affichée de i/n à (i+1)/n du cycle : deux instants égaux de suite dans keyTimes font un saut net
    const a = (i / n).toFixed(4), z = ((i + 1) / n).toFixed(4);
    const op = n > 1 ? `<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${a};${a};${z};${z};1" dur="${dur}s" repeatCount="indefinite"/>` : '';
    return `<text x="${c1(x + w / 2)}" y="${c1(y + 37 * k)}" text-anchor="middle" font-size="${c1(26 * k)}" font-weight="700" fill="#0b2a12" font-family="system-ui" opacity="${i === 0 ? 1 : 0}">${v}${op}</text>`;
  }).join('');
  return `<g>
    <rect x="${c1(x + 4)}" y="${c1(y + 6)}" width="${c1(w)}" height="${c1(h)}" rx="${c1(9 * k)}" fill="#000" fill-opacity="0.35"/>
    <rect x="${c1(x)}" y="${c1(y)}" width="${c1(w)}" height="${c1(h)}" rx="${c1(9 * k)}" fill="url(#${p}-boitier)" stroke="#475569" stroke-width="1.5"/>
    <rect x="${c1(x + 10 * k)}" y="${c1(y + 9 * k)}" width="${c1(w - 20 * k)}" height="${c1(38 * k)}" rx="${c1(4 * k)}" fill="url(#${p}-ecran)" stroke="#334155" stroke-width="1.2"/>
    ${textes}
    <text x="${c1(x + w / 2)}" y="${c1(y + h - 11 * k)}" text-anchor="middle" font-size="${c1((unite.length > 4 ? 15 : 18) * k)}" font-weight="700" fill="#1e293b" font-family="system-ui">${unite}</text>
    <circle cx="${c1(x + 16 * k)}" cy="${c1(y + h - 16 * k)}" r="${c1(4 * k)}" fill="#334155"/><circle cx="${c1(x + w - 16 * k)}" cy="${c1(y + h - 16 * k)}" r="${c1(4 * k)}" fill="#334155"/>
  </g>`;
}

/** Un fil électrique (ou de sonde) : une polyligne noire gainée. */
export function fil(points: [number, number][], couleur = '#1e293b'): string {
  const d = points.map((q, i) => `${i ? 'L' : 'M'}${c1(q[0])} ${c1(q[1])}`).join(' ');
  return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#94a3b8" stroke-opacity="0.35" stroke-width="1.2" stroke-linejoin="round"/>`;
}

/** La sonde de verre du pH-mètre : tête sombre, tige de verre, boule en bas en (x, yBas). */
export function sonde(x: number, yHaut: number, yBas: number): string {
  return `<g>
    <rect x="${c1(x - 6)}" y="${c1(yHaut)}" width="12" height="26" rx="3" fill="#1e293b"/>
    <rect x="${c1(x - 4)}" y="${c1(yHaut + 24)}" width="8" height="${c1(yBas - yHaut - 30)}" fill="#e0f2fe" fill-opacity="0.5" stroke="#cbd5e1" stroke-width="1"/>
    <circle cx="${c1(x)}" cy="${c1(yBas - 5)}" r="6.5" fill="#e0f2fe" fill-opacity="0.55" stroke="#cbd5e1" stroke-width="1.2"/>
  </g>`;
}

/** Des points le long d'une polyligne (abscisse curviligne), pour faire voyager une bille dessus. */
function lePlong(points: [number, number][], m: number): [number, number][] {
  const L: number[] = [0];
  for (let i = 1; i < points.length; i++) L.push(L[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const tot = L[L.length - 1];
  return Array.from({ length: m + 1 }, (_, j) => {
    const s = tot * j / m;
    let i = 1; while (i < L.length - 1 && L[i] < s) i++;
    const t = (s - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]);
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t];
  });
}

/** Une bille d'électron (bleu ciel) en (x, y), immobile. */
export function electron(p: string, x: number, y: number, r = 6): string {
  return `<circle cx="${c1(x)}" cy="${c1(y)}" r="${c1(r)}" fill="url(#${p}-electron)" stroke="#0c4a6e" stroke-width="0.8"/>`;
}

/**
 * Des billes qui voyagent le long d'une polyligne, en boucle, régulièrement espacées : électrons dans un fil
 * (`couleur` 'electron'), proton H⁺ ('proton'). `dur` : temps d'un parcours complet ; `fondu` : la bille apparaît au
 * départ et s'efface à l'arrivée (un transfert plutôt qu'un circuit fermé).
 */
export function billesQuiVoyagent(p: string, points: [number, number][], { n = 4, dur = 3, r = 6, couleur = 'electron', fondu = false }:
  { n?: number; dur?: number; r?: number; couleur?: 'electron' | 'proton'; fondu?: boolean } = {}): string {
  const pts = lePlong(points, Math.max(8, points.length * 6));
  const xs = pts.map(q => c1(q[0])).join(';'), ys = pts.map(q => c1(q[1])).join(';');
  return Array.from({ length: n }, (_, i) => {
    const begin = (-dur * i / n).toFixed(2);
    const op = fondu ? `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` : '';
    return `<circle cx="${c1(pts[0][0])}" cy="${c1(pts[0][1])}" r="${c1(r)}" fill="url(#${p}-${couleur})" stroke="#0f172a" stroke-opacity="0.5" stroke-width="0.8">
      <animate attributeName="cx" values="${xs}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="${ys}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>${op}
    </circle>`;
  }).join('');
}

/** Une potence de labo : socle, tige d'acier ; (x, yTable) = pied de la tige. */
export function potence(p: string, x: number, yTable: number, h: number): string {
  return `<g>
    <rect x="${c1(x - 34)}" y="${c1(yTable - 9)}" width="74" height="10" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1"/>
    <rect x="${c1(x - 3)}" y="${c1(yTable - h)}" width="6" height="${c1(h - 8)}" rx="2" fill="url(#${p}-acier)"/>
  </g>`;
}

/**
 * Une burette graduée tenue par une pince ; (x, yHaut) = haut du tube, robinet en yHaut + h. `niveau` 0→1 ; la goutte
 * se forme au bec et tombe jusqu'à `yChute` toutes les `periode` s (0 : robinet fermé). `potenceX` : la tige qui la tient.
 */
export function burette(p: string, x: number, yHaut: number, h: number, { niveau = 0.8, teinte = TEINTES.incolore as Teinte, periode = 1.2, yChute, potenceX }:
  { niveau?: number; teinte?: Teinte; periode?: number; yChute?: number; potenceX?: number } = {}): string {
  const yR = yHaut + h, yl = yHaut + 6 + (h - 10) * (1 - niveau), bec = yR + 26;
  const grads = Array.from({ length: 10 }, (_, i) => { const gy = yHaut + 10 + (h - 16) * i / 9; return `<line x1="${c1(x - 7)}" y1="${c1(gy)}" x2="${c1(x - (i % 5 ? 2 : -1))}" y2="${c1(gy)}" stroke="#e2e8f0" stroke-opacity="0.7" stroke-width="1"/>`; }).join('');
  const chute = periode > 0 && yChute ? `<ellipse cx="${c1(x)}" cy="${c1(bec + 3)}" rx="3" ry="4" fill="${teinte[0]}" fill-opacity="${Math.max(0.6, teinte[1]).toFixed(2)}" stroke="#e0f2fe" stroke-opacity="0.8" stroke-width="0.8">
      <animate attributeName="cy" values="${c1(bec + 2)};${c1(bec + 4)};${c1(yChute)};${c1(yChute)}" keyTimes="0;0.55;0.85;1" dur="${periode}s" repeatCount="indefinite"/>
      <animate attributeName="ry" values="2;4.5;4;0" keyTimes="0;0.55;0.85;1" dur="${periode}s" repeatCount="indefinite"/>
    </ellipse>` : '';
  return `<g>
    ${potenceX != null ? `<rect x="${c1(Math.min(potenceX, x))}" y="${c1(yHaut + h * 0.3 - 3)}" width="${c1(Math.abs(potenceX - x))}" height="6" rx="2" fill="url(#${p}-acier)"/><rect x="${c1(x - 9)}" y="${c1(yHaut + h * 0.3 - 7)}" width="18" height="14" rx="3" fill="#475569"/>` : ''}
    <rect x="${c1(x - 7)}" y="${c1(yHaut)}" width="14" height="${c1(h)}" rx="3" fill="url(#${p}-verre)" stroke="#e2e8f0" stroke-opacity="0.9" stroke-width="1.8"/>
    <rect x="${c1(x - 5)}" y="${c1(yl)}" width="10" height="${c1(yR - yl - 2)}" fill="${teinte[0]}" fill-opacity="${Math.max(0.45, teinte[1]).toFixed(2)}"/>
    <ellipse cx="${c1(x)}" cy="${c1(yl)}" rx="5" ry="1.6" fill="#e0f2fe" fill-opacity="0.6"/>
    ${grads}
    <path d="M${c1(x - 5)} ${c1(yR)} L${c1(x - 2)} ${c1(yR + 14)} L${c1(x - 1.4)} ${c1(bec)} L${c1(x + 1.4)} ${c1(bec)} L${c1(x + 2)} ${c1(yR + 14)} L${c1(x + 5)} ${c1(yR)} Z" fill="url(#${p}-verre)" stroke="#e2e8f0" stroke-opacity="0.9" stroke-width="1.4"/>
    <rect x="${c1(x - 14)}" y="${c1(yR + 4)}" width="28" height="7" rx="3" fill="#1e40af" stroke="#172554" stroke-width="1"/>
    <rect x="${c1(x - 3)}" y="${c1(yR + 1)}" width="6" height="13" rx="2" fill="#e2e8f0"/>
    ${chute}
  </g>`;
}

/** Un agitateur magnétique (boîtier, voyant) et son barreau aimanté qui TOURNE dans le bécher (vu de face : il s'élargit et rétrécit). */
export function agitateur(p: string, x: number, y: number, w: number, { yBarreau, dur = 0.5 }: { yBarreau?: number; dur?: number } = {}): string {
  return `<g>
    <rect x="${c1(x - w / 2 + 4)}" y="${c1(y + 5)}" width="${c1(w)}" height="30" rx="7" fill="#000" fill-opacity="0.35"/>
    <rect x="${c1(x - w / 2)}" y="${c1(y)}" width="${c1(w)}" height="30" rx="7" fill="url(#${p}-boitier)" stroke="#475569" stroke-width="1.4"/>
    <rect x="${c1(x - w / 2 + 6)}" y="${c1(y + 2)}" width="${c1(w - 12)}" height="5" rx="2" fill="#e2e8f0" fill-opacity="0.5"/>
    <circle cx="${c1(x + w / 2 - 16)}" cy="${c1(y + 17)}" r="6" fill="#475569" stroke="#1e293b"/><circle cx="${c1(x - w / 2 + 14)}" cy="${c1(y + 17)}" r="3" fill="#22c55e"/>
    ${yBarreau != null ? `<rect x="${c1(x - 13)}" y="${c1(yBarreau - 3.5)}" width="26" height="7" rx="3.5" fill="#f8fafc" stroke="#94a3b8" stroke-width="1">
      <animate attributeName="x" values="${c1(x - 13)};${c1(x - 4)};${c1(x - 13)}" dur="${dur}s" repeatCount="indefinite"/>
      <animate attributeName="width" values="26;8;26" dur="${dur}s" repeatCount="indefinite"/>
    </rect>` : ''}
  </g>`;
}

/**
 * Une lame de métal (électrode) plongée : (x, yHaut) coin haut gauche, `l` × `h`. `metal` : zinc, cuivre ou graphite.
 * `ronge` : la lame s'amincit (oxydation : le métal part en ions) ; `depot` : un dépôt de cuivre grossit dessus (réduction).
 */
export function lame(p: string, x: number, yHaut: number, l: number, h: number, metal: 'zinc' | 'cuivre' | 'graphite',
  { ronge = false, depot = false, ySurface, dur = 6 }: { ronge?: boolean; depot?: boolean; ySurface?: number; dur?: number } = {}): string {
  const ys = ySurface ?? yHaut + h * 0.4, bas = yHaut + h;
  const rongeA = ronge ? `<animate attributeName="width" values="${c1(l)};${c1(l * 0.62)};${c1(l)}" keyTimes="0;0.95;1" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="x" values="${c1(x)};${c1(x + l * 0.19)};${c1(x)}" keyTimes="0;0.95;1" dur="${dur}s" repeatCount="indefinite"/>` : '';
  const couche = depot ? `<rect x="${c1(x - 1)}" y="${c1(ys + 2)}" width="${c1(l + 2)}" height="${c1(bas - ys - 2)}" rx="2" fill="#b4532a" opacity="0"><animate attributeName="opacity" values="0;0.95;0" keyTimes="0;0.95;1" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="x" values="${c1(x)};${c1(x - 4)};${c1(x)}" keyTimes="0;0.95;1" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="width" values="${c1(l)};${c1(l + 8)};${c1(l)}" keyTimes="0;0.95;1" dur="${dur}s" repeatCount="indefinite"/></rect>` : '';
  return `<g>
    <rect x="${c1(x)}" y="${c1(ys)}" width="${c1(l)}" height="${c1(bas - ys)}" rx="2" fill="url(#${p}-${metal})" stroke="#0f172a" stroke-opacity="0.5" stroke-width="1">${rongeA}</rect>
    <rect x="${c1(x)}" y="${c1(yHaut)}" width="${c1(l)}" height="${c1(ys - yHaut + 1)}" rx="2" fill="url(#${p}-${metal})" stroke="#0f172a" stroke-opacity="0.5" stroke-width="1"/>
    ${couche}
    <rect x="${c1(x + l * 0.2)}" y="${c1(yHaut + 3)}" width="${c1(Math.max(1.5, l * 0.14))}" height="${c1(h - 8)}" fill="#fff" fill-opacity="0.25"/>
    <circle cx="${c1(x + l / 2)}" cy="${c1(yHaut + 5)}" r="3" fill="#cbd5e1" stroke="#475569"/>
  </g>`;
}

/** Un pont salin : tube de verre en U renversé rempli de gel (KNO₃ ou KCl), coton aux deux bouts. */
export function pontSalin(x1: number, x2: number, yHaut: number, yBas: number): string {
  const d = `M${c1(x1)} ${c1(yBas)} L${c1(x1)} ${c1(yHaut + 14)} Q${c1(x1)} ${c1(yHaut)} ${c1(x1 + 14)} ${c1(yHaut)} L${c1(x2 - 14)} ${c1(yHaut)} Q${c1(x2)} ${c1(yHaut)} ${c1(x2)} ${c1(yHaut + 14)} L${c1(x2)} ${c1(yBas)}`;
  return `<g>
    <path d="${d}" fill="none" stroke="#e2e8f0" stroke-opacity="0.85" stroke-width="16" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="#fef9c3" stroke-opacity="0.75" stroke-width="11" stroke-linejoin="round"/>
    <rect x="${c1(x1 - 7)}" y="${c1(yBas - 4)}" width="14" height="7" rx="3" fill="#f8fafc"/><rect x="${c1(x2 - 7)}" y="${c1(yBas - 4)}" width="14" height="7" rx="3" fill="#f8fafc"/>
  </g>`;
}

/** Une lampe à incandescence sur son socle ; (x, y) = centre de l'ampoule. `allumee` : le filament rougeoie et un halo pulse. */
export function lampe(p: string, x: number, y: number, r: number, { allumee = true, dur = 1.6 }: { allumee?: boolean; dur?: number } = {}): string {
  return `<g>
    ${allumee ? `<circle cx="${c1(x)}" cy="${c1(y)}" r="${c1(r * 2.4)}" fill="url(#${p}-halo)"><animate attributeName="r" values="${c1(r * 2.1)};${c1(r * 2.7)};${c1(r * 2.1)}" dur="${dur}s" repeatCount="indefinite"/></circle>` : ''}
    <circle cx="${c1(x)}" cy="${c1(y)}" r="${c1(r)}" fill="${allumee ? '#fef9c3' : '#e0f2fe'}" fill-opacity="${allumee ? 0.92 : 0.25}" stroke="#e2e8f0" stroke-width="1.6"/>
    <path d="M${c1(x - r * 0.4)} ${c1(y + r * 0.6)} L${c1(x - r * 0.3)} ${c1(y - r * 0.1)} Q${c1(x)} ${c1(y - r * 0.55)} ${c1(x + r * 0.3)} ${c1(y - r * 0.1)} L${c1(x + r * 0.4)} ${c1(y + r * 0.6)}" fill="none" stroke="${allumee ? '#f97316' : '#64748b'}" stroke-width="2"/>
    <rect x="${c1(x - r * 0.55)}" y="${c1(y + r * 0.8)}" width="${c1(r * 1.1)}" height="${c1(r * 0.7)}" rx="2" fill="#d6d3c4" stroke="#78716c"/>
    <rect x="${c1(x - r * 1.1)}" y="${c1(y + r * 1.45)}" width="${c1(r * 2.2)}" height="${c1(r * 0.55)}" rx="3" fill="#334155"/>
    <ellipse cx="${c1(x - r * 0.35)}" cy="${c1(y - r * 0.4)}" rx="${c1(r * 0.22)}" ry="${c1(r * 0.35)}" fill="#fff" fill-opacity="0.55"/>
  </g>`;
}

/** Un générateur de tension continue (boîtier, bornes + rouge et − noire) ; (x, y) coin haut gauche, 110 × 60. */
export function generateur(x: number, y: number): string {
  return `<g>
    <rect x="${c1(x + 4)}" y="${c1(y + 5)}" width="110" height="60" rx="8" fill="#000" fill-opacity="0.35"/>
    <rect x="${c1(x)}" y="${c1(y)}" width="110" height="60" rx="8" fill="#1f2937" stroke="#475569" stroke-width="1.5"/>
    <rect x="${c1(x + 10)}" y="${c1(y + 8)}" width="54" height="20" rx="3" fill="#0b1220" stroke="#334155"/>
    <text x="${c1(x + 37)}" y="${c1(y + 24)}" text-anchor="middle" font-size="17" font-weight="700" fill="#f87171" font-family="system-ui">6,0 V</text>
    <circle cx="${c1(x + 86)}" cy="${c1(y + 18)}" r="9" fill="#334155" stroke="#94a3b8"/>
    <circle cx="${c1(x + 24)}" cy="${c1(y + 45)}" r="7" fill="#dc2626" stroke="#7f1d1d"/><circle cx="${c1(x + 86)}" cy="${c1(y + 45)}" r="7" fill="#111827" stroke="#94a3b8"/>
  </g>`;
}

/**
 * Le montage de chauffage à reflux qui BOUT (fiche montage-reflux.md) : chauffe-ballon dont la cuvette rougeoie,
 * ballon à col droit avec son mélange, pierre ponce et bulles d'ébullition, réfrigérant à boules vertical où l'eau froide
 * entre en bas et sort en haut, vapeurs qui montent et gouttelettes qui retombent. (cx, yTable) = pied du chauffe-ballon.
 */
export function montageReflux(p: string, cx: number, yTable: number, { r = 46, teinte = TEINTES.melange as Teinte, hRefrigerant = 170 } = {}): string {
  const yc = yTable - 46 - r * 0.72, yCol = yc - r * 0.92, yHautCol = yCol - 26;
  const yRb = yHautCol, yRh = yRb - hRefrigerant, id = `${p}-reflux`;
  const boules = Array.from({ length: 5 }, (_, i) => {
    const by = yRh + 22 + (hRefrigerant - 40) * (i + 0.5) / 5;
    return `<ellipse cx="${c1(cx)}" cy="${c1(by)}" rx="9" ry="12" fill="#e0f2fe" fill-opacity="0.18" stroke="#e2e8f0" stroke-opacity="0.8" stroke-width="1.4"/>`;
  }).join('');
  const gouttes = [0, 1, 2].map(i => {
    const d = 1.8 + i * 0.4, b = (-d * i / 3).toFixed(2);
    return `<ellipse cx="${c1(cx + (i - 1) * 2)}" cy="${c1(yRh + 40)}" rx="2.2" ry="3" fill="#bae6fd" fill-opacity="0.9" opacity="0">
      <animate attributeName="cy" values="${c1(yRh + 40)};${c1(yCol)};${c1(yc - r * 0.35)}" keyTimes="0;0.8;1" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.9;1" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></ellipse>`;
  }).join('');
  const vapeurs = [0, 1, 2, 3].map(i => {
    const d = 2.4, b = (-d * i / 4).toFixed(2), x = cx + (i % 2 ? 4 : -4);
    return `<circle cx="${c1(x)}" cy="${c1(yc - r * 0.4)}" r="5" fill="#f8fafc" fill-opacity="0.4" opacity="0">
      <animate attributeName="cy" values="${c1(yc - r * 0.4)};${c1(yRh + 50)}" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>
      <animate attributeName="r" values="4;7;3" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0.8;0.5;0" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`;
  }).join('');
  // eau froide du réfrigérant : des tirets qui montent dans le manchon (entrée en bas, sortie en haut)
  const eau = `<line x1="${c1(cx + 13)}" y1="${c1(yRb - 8)}" x2="${c1(cx + 13)}" y2="${c1(yRh + 8)}" stroke="#60a5fa" stroke-width="3" stroke-dasharray="6 10" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="0;32" dur="1s" repeatCount="indefinite"/></line>`;
  return `<g>
    <defs>${degradeLiquide(id, teinte)}<radialGradient id="${id}-cuve" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#7c2d12"/></radialGradient></defs>
    ${potence(p, cx - r - 46, yTable, hRefrigerant + 2 * r + 120)}
    <rect x="${c1(cx - r - 46)}" y="${c1(yRh + 50)}" width="${c1(r + 40)}" height="6" rx="2" fill="url(#${p}-acier)"/><rect x="${c1(cx - 14)}" y="${c1(yRh + 45)}" width="10" height="16" rx="3" fill="#475569"/>
    <ellipse cx="${c1(cx)}" cy="${c1(yTable + 2)}" rx="${c1(r * 1.5)}" ry="6" fill="url(#${p}-ombreC)"/>
    <path d="M${c1(cx - r * 1.25)} ${c1(yTable)} L${c1(cx - r * 1.25)} ${c1(yc - r * 0.1)} Q${c1(cx)} ${c1(yc + r * 0.55)} ${c1(cx + r * 1.25)} ${c1(yc - r * 0.1)} L${c1(cx + r * 1.25)} ${c1(yTable)} Z" fill="#27272a" stroke="#52525b" stroke-width="1.5"/>
    <ellipse cx="${c1(cx)}" cy="${c1(yc + r * 0.55)}" rx="${c1(r * 0.95)}" ry="${c1(r * 0.42)}" fill="url(#${id}-cuve)"><animate attributeName="opacity" values="0.75;1;0.75" dur="1.4s" repeatCount="indefinite"/></ellipse>
    <circle cx="${c1(cx + r * 0.95)}" cy="${c1(yTable - 14)}" r="4" fill="#ef4444"><animate attributeName="opacity" values="1;0.4;1" dur="1.4s" repeatCount="indefinite"/></circle>
    <path d="M${c1(cx - r * 0.98)} ${c1(yc + r * 0.05)} A${c1(r)} ${c1(r)} 0 0 0 ${c1(cx + r * 0.98)} ${c1(yc + r * 0.05)} Z" fill="url(#${id})"/>
    <ellipse cx="${c1(cx)}" cy="${c1(yc + r * 0.05)}" rx="${c1(r * 0.97)}" ry="3" fill="#fef3c7" fill-opacity="0.5"/>
    <circle cx="${c1(cx - r * 0.2)}" cy="${c1(yc + r * 0.82)}" r="4" fill="#9ca3af"/><circle cx="${c1(cx + r * 0.15)}" cy="${c1(yc + r * 0.86)}" r="3.2" fill="#6b7280"/>
    ${bulles(cx - r * 0.6, cx + r * 0.6, yc + r * 0.8, yc + r * 0.1, { n: 9, periode: 0.9, r: [1.6, 3.6], graine: 5 })}
    <path d="M${c1(cx - 9)} ${c1(yHautCol)} L${c1(cx - 9)} ${c1(yc - r * 0.92)} A${c1(r)} ${c1(r)} 0 1 0 ${c1(cx + 9)} ${c1(yc - r * 0.92)} L${c1(cx + 9)} ${c1(yHautCol)}" fill="url(#${p}-verre)" stroke="#e2e8f0" stroke-opacity="0.9" stroke-width="2.2"/>
    <path d="M${c1(cx - r * 0.65)} ${c1(yc - r * 0.3)} A${c1(r * 0.75)} ${c1(r * 0.75)} 0 0 1 ${c1(cx - r * 0.2)} ${c1(yc - r * 0.72)}" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
    ${vapeurs}
    <rect x="${c1(cx - 17)}" y="${c1(yRh)}" width="34" height="${c1(hRefrigerant)}" rx="6" fill="#bfdbfe" fill-opacity="0.22" stroke="#e2e8f0" stroke-opacity="0.85" stroke-width="2"/>
    ${eau}${boules}${gouttes}
    <path d="M${c1(cx + 17)} ${c1(yRb - 16)} L${c1(cx + 42)} ${c1(yRb - 16)} M${c1(cx + 17)} ${c1(yRh + 16)} L${c1(cx + 42)} ${c1(yRh + 16)}" stroke="#e2e8f0" stroke-opacity="0.85" stroke-width="7" stroke-linecap="round"/>
    <path d="M${c1(cx + 42)} ${c1(yRb - 16)} C${c1(cx + 70)} ${c1(yRb - 16)} ${c1(cx + 70)} ${c1(yRb + 20)} ${c1(cx + 92)} ${c1(yRb + 24)} M${c1(cx + 42)} ${c1(yRh + 16)} C${c1(cx + 70)} ${c1(yRh + 16)} ${c1(cx + 72)} ${c1(yRh - 2)} ${c1(cx + 92)} ${c1(yRh - 6)}" fill="none" stroke="#2563eb" stroke-width="7" stroke-linecap="round"/>
    <path d="M${c1(cx - 12)} ${c1(yRb - 2)} L${c1(cx + 12)} ${c1(yRb - 2)} L${c1(cx + 10)} ${c1(yRb + 10)} L${c1(cx - 10)} ${c1(yRb + 10)} Z" fill="#475569"/>
  </g>`;
}

/** Un comprimé (vu de profil) posé au fond en (x, yFond) ; `effervescent` : il fond en `dur` s en dégageant des bulles de CO₂. */
export function comprime(x: number, yFond: number, l: number, { effervescent = false, dur = 8, graine = 3, ySurface = yFond - 120 }:
  { effervescent?: boolean; dur?: number; graine?: number; ySurface?: number } = {}): string {
  const h = l * 0.32;
  const fond = effervescent ? `<animate attributeName="width" values="${c1(l)};${c1(l * 0.15)};${c1(l * 0.15)};${c1(l)}" keyTimes="0;0.85;0.97;1" dur="${dur}s" repeatCount="indefinite"/>`
    + `<animate attributeName="x" values="${c1(x - l / 2)};${c1(x - l * 0.075)};${c1(x - l * 0.075)};${c1(x - l / 2)}" keyTimes="0;0.85;0.97;1" dur="${dur}s" repeatCount="indefinite"/>`
    + `<animate attributeName="height" values="${c1(h)};${c1(h * 0.3)};${c1(h * 0.3)};${c1(h)}" keyTimes="0;0.85;0.97;1" dur="${dur}s" repeatCount="indefinite"/>`
    + `<animate attributeName="y" values="${c1(yFond - h)};${c1(yFond - h * 0.3)};${c1(yFond - h * 0.3)};${c1(yFond - h)}" keyTimes="0;0.85;0.97;1" dur="${dur}s" repeatCount="indefinite"/>` : '';
  return `<g>
    <rect x="${c1(x - l / 2)}" y="${c1(yFond - h)}" width="${c1(l)}" height="${c1(h)}" rx="${c1(h / 2)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2">${fond}</rect>
    ${effervescent ? bulles(x - l * 0.45, x + l * 0.45, yFond - h, ySurface, { n: 7, periode: 1.4, r: [1.5, 3.5], graine }) : ''}
  </g>`;
}

/** De la poudre au fond (même masse que le comprimé) : de petits grains blancs. `effervescent` : beaucoup de bulles vives. */
export function poudre(x0: number, x1: number, yFond: number, { effervescent = false, ySurface = yFond - 120, graine = 9, dur = 2.4 } = {}): string {
  const grains = Array.from({ length: 26 }, (_, i) => {
    const gx = x0 + (x1 - x0) * alea(graine + i), gy = yFond - 2 - 5 * alea(graine * 3 + i);
    const g = `<circle cx="${c1(gx)}" cy="${c1(gy)}" r="${c1(1.6 + alea(i * 5) * 1.6)}" fill="#f8fafc">`;
    return effervescent ? `${g}<animate attributeName="opacity" values="1;0;0;1" keyTimes="0;0.8;0.97;1" dur="${dur}s" repeatCount="indefinite"/></circle>` : `${g}</circle>`;
  }).join('');
  return `<g>${grains}${effervescent ? bulles(x0, x1, yFond - 3, ySurface, { n: 18, periode: 0.9, r: [1.4, 3.2], graine }) : ''}</g>`;
}

/** Un glaçon (cube translucide) en (x, y), côté s. */
export function glacon(x: number, y: number, s: number): string {
  return `<g><rect x="${c1(x - s / 2)}" y="${c1(y - s / 2)}" width="${c1(s)}" height="${c1(s)}" rx="${c1(s * 0.22)}" fill="#e0f2fe" fill-opacity="0.75" stroke="#f8fafc" stroke-width="1.2"/><path d="M${c1(x - s * 0.3)} ${c1(y - s * 0.25)} L${c1(x - s * 0.05)} ${c1(y - s * 0.3)}" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`;
}

/** Un bain (cristallisoir) : eau froide avec glaçons, tiède, ou chaude avec vapeur qui monte. (x, y) coin haut gauche. */
export function bain(p: string, nom: string, x: number, y: number, w: number, h: number, genre: 'froid' | 'tiede' | 'chaud'): string {
  const t: Teinte = genre === 'froid' ? ['#7dd3fc', 0.45] : genre === 'chaud' ? ['#fb923c', 0.35] : ['#60a5fa', 0.35];
  const extra = genre === 'froid' ? glacon(x + w * 0.12, y + h * 0.35, 15) + glacon(x + w * 0.88, y + h * 0.42, 13)
    : genre === 'chaud' ? [0, 1, 2].map(i => `<path d="M${c1(x + w * (0.2 + 0.3 * i))} ${c1(y)} q6 -10 0 -20 q-6 -10 0 -20" fill="none" stroke="#f8fafc" stroke-width="3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0.7;0" dur="2.2s" begin="${-0.7 * i}s" repeatCount="indefinite"/><animate attributeName="d" values="M${c1(x + w * (0.2 + 0.3 * i))} ${c1(y)} q6 -10 0 -20 q-6 -10 0 -20;M${c1(x + w * (0.2 + 0.3 * i))} ${c1(y - 14)} q-6 -10 0 -20 q6 -10 0 -20" dur="2.2s" begin="${-0.7 * i}s" repeatCount="indefinite"/></path>`).join('') : '';
  return becher(p, nom, x, y, w, h, { niveau: 0.62, teinte: t, graduations: false }) + extra;
}

/** Un manomètre à aiguille (capteur de pression) ; l'aiguille TOURNE de l'angle a0 à a1 (degrés, 0 = vers la gauche) et revient. */
export function manometre(p: string, x: number, y: number, r: number, { a0 = 20, a1 = 150, dur = 6 } = {}): string {
  const pt = (a: number, k: number) => [x - Math.cos(a * Math.PI / 180) * r * k, y - Math.sin(a * Math.PI / 180) * r * k];
  const ticks = Array.from({ length: 9 }, (_, i) => { const a = i * 22.5, [u, v] = pt(a, 0.88), [u2, v2] = pt(a, 0.72); return `<line x1="${c1(u)}" y1="${c1(v)}" x2="${c1(u2)}" y2="${c1(v2)}" stroke="#1e293b" stroke-width="${i % 2 ? 1.2 : 2}"/>`; }).join('');
  const etapes = Array.from({ length: 9 }, (_, i) => a0 + (a1 - a0) * (1 - Math.exp(-3 * i / 8)) / (1 - Math.exp(-3)));
  const pts = [...etapes, a0].map(a => pt(a, 0.7));
  const kt = [...etapes.map((_, i) => (i / 8 * 0.85).toFixed(3)), '1'].join(';');
  return `<g>
    <circle cx="${c1(x + 3)}" cy="${c1(y + 4)}" r="${c1(r)}" fill="#000" fill-opacity="0.35"/>
    <circle cx="${c1(x)}" cy="${c1(y)}" r="${c1(r)}" fill="url(#${p}-acier)" stroke="#334155" stroke-width="1.5"/>
    <circle cx="${c1(x)}" cy="${c1(y)}" r="${c1(r * 0.86)}" fill="#f8fafc"/>
    ${ticks}
    <line x1="${c1(x)}" y1="${c1(y)}" x2="${c1(pts[0][0])}" y2="${c1(pts[0][1])}" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round">
      <animate attributeName="x2" values="${pts.map(q => c1(q[0])).join(';')}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
      <animate attributeName="y2" values="${pts.map(q => c1(q[1])).join(';')}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
    </line>
    <circle cx="${c1(x)}" cy="${c1(y)}" r="3.5" fill="#1e293b"/>
  </g>`;
}

/**
 * Des particules (entités du soluté) qui s'agitent dans un rectangle : `n` billes, `vif` = vitesse de l'agitation
 * (température), `couleur`. Chaque bille suit un petit trajet fermé pseudo-aléatoire.
 */
export function agitation(x0: number, y0: number, x1: number, y1: number, { n = 8, vif = 1, couleur = '#fbbf24', r = 4, graine = 2 } = {}): string {
  return Array.from({ length: n }, (_, i) => {
    const pts = Array.from({ length: 5 }, (_, j) => [x0 + r + (x1 - x0 - 2 * r) * alea(graine * 13 + i * 7 + j), y0 + r + (y1 - y0 - 2 * r) * alea(graine * 29 + i * 11 + j * 3)]);
    pts.push(pts[0]);
    const d = (3.2 / vif).toFixed(2);
    return `<circle cx="${c1(pts[0][0])}" cy="${c1(pts[0][1])}" r="${r}" fill="${couleur}" stroke="#0f172a" stroke-opacity="0.4" stroke-width="0.8">
      <animate attributeName="cx" values="${pts.map(q => c1(q[0])).join(';')}" dur="${d}s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="${pts.map(q => c1(q[1])).join(';')}" dur="${d}s" repeatCount="indefinite"/></circle>`;
  }).join('');
}

/** Un compte-gouttes (poire rouge, tube de verre) au-dessus de (x, yBec) ; une goutte tombe jusqu'à `yChute` toutes les `periode` s. */
export function compteGouttes(x: number, yBec: number, { teinte = TEINTES.incolore as Teinte, yChute, periode = 1.6 }: { teinte?: Teinte; yChute?: number; periode?: number } = {}): string {
  return `<g>
    <path d="M${c1(x - 4)} ${c1(yBec - 50)} L${c1(x - 2)} ${c1(yBec)} L${c1(x + 2)} ${c1(yBec)} L${c1(x + 4)} ${c1(yBec - 50)} Z" fill="#e0f2fe" fill-opacity="0.35" stroke="#e2e8f0" stroke-width="1.2"/>
    <rect x="${c1(x - 8)}" y="${c1(yBec - 78)}" width="16" height="30" rx="8" fill="#b91c1c" stroke="#7f1d1d"/>
    ${yChute ? `<ellipse cx="${c1(x)}" cy="${c1(yBec + 3)}" rx="3" ry="4" fill="${teinte[0]}" fill-opacity="${Math.max(0.65, teinte[1]).toFixed(2)}" stroke="#e0f2fe" stroke-width="0.8">
      <animate attributeName="cy" values="${c1(yBec + 2)};${c1(yBec + 4)};${c1(yChute)};${c1(yChute)}" keyTimes="0;0.5;0.8;1" dur="${periode}s" repeatCount="indefinite"/>
      <animate attributeName="ry" values="2;4.5;4;0" keyTimes="0;0.5;0.8;1" dur="${periode}s" repeatCount="indefinite"/></ellipse>` : ''}
  </g>`;
}

/**
 * Un tube à essai gradué (verre, fond rond) ; (x, y) coin haut gauche. `niveau` 0→1 ; `monte` (s) : le liquide monte de 0
 * à `niveau` en `monte` secondes, y reste, puis le cycle recommence.
 */
export function tube(p: string, nom: string, x: number, y: number, w: number, h: number, niveau: number,
  { teinte = TEINTES.huile as Teinte, monte = 0 }: { teinte?: Teinte; monte?: number } = {}): string {
  const id = `${p}-tube-${nom}`, b = y + h, r = w / 2, hl = (h - 6) * niveau, yl = b - 3 - hl;
  const anim = monte > 0 ? `<animate attributeName="y" values="${c1(b - 3)};${c1(yl)};${c1(yl)}" keyTimes="0;0.6;1" dur="${monte}s" repeatCount="indefinite"/><animate attributeName="height" values="0;${c1(hl)};${c1(hl)}" keyTimes="0;0.6;1" dur="${monte}s" repeatCount="indefinite"/>` : '';
  return `<g>
    <defs>${degradeLiquide(id, teinte)}<clipPath id="${id}-c"><path d="M${c1(x + 3)} ${c1(y)} L${c1(x + 3)} ${c1(b - r)} A${c1(r - 3)} ${c1(r - 3)} 0 0 0 ${c1(x + w - 3)} ${c1(b - r)} L${c1(x + w - 3)} ${c1(y)} Z"/></clipPath></defs>
    <ellipse cx="${c1(x + w / 2)}" cy="${c1(b + 3)}" rx="${c1(w * 0.7)}" ry="4" fill="url(#${p}-ombreC)"/>
    <rect x="${c1(x)}" y="${c1(yl)}" width="${c1(w)}" height="${c1(hl + 3)}" fill="url(#${id})" clip-path="url(#${id}-c)">${anim}</rect>
    <path d="M${c1(x)} ${c1(y)} L${c1(x)} ${c1(b - r)} A${c1(r)} ${c1(r)} 0 0 0 ${c1(x + w)} ${c1(b - r)} L${c1(x + w)} ${c1(y)}" fill="url(#${p}-verre)" stroke="#e2e8f0" stroke-opacity="0.9" stroke-width="2.2"/>
    <line x1="${c1(x - 3)}" y1="${c1(y)}" x2="${c1(x + w + 3)}" y2="${c1(y)}" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>
    <rect x="${c1(x + 4)}" y="${c1(y + 6)}" width="3" height="${c1(h - r - 10)}" rx="1.5" fill="#fff" fill-opacity="0.3"/>
  </g>`;
}
