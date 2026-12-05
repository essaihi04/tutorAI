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

type Pt = [number, number];
/** Une pose de coureur : articulations en unités du dessin, pieds au sol en y = 0, hanche vers y = −78. */
interface Pose {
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
export function coureur(p: string, x: number, y: number, { pose = 'endurance', echelle = 1, maillot = '#38bdf8', short = '#1e293b', dossard = '', foulee = 0 }:
  { pose?: keyof typeof POSES_COURSE; echelle?: number; maillot?: string; short?: string; dossard?: string; foulee?: number } = {}): string {
  const k = echelle;
  const f = (v: number) => v.toFixed(1);
  const P = (b: Pt) => `${f(b[0])} ${f(b[1])}`;
  const id = `${p}-${pose}`;
  const ref = POSES_COURSE[pose];
  const N = foulee > 0 ? 12 : 1;
  // la géométrie de chaque image du cycle
  const images = Array.from({ length: N }, (_, i) => {
    const q0 = N > 1 ? poseAuTemps(ref, i / N) : ref;
    const T = (b: Pt): Pt => [x + b[0] * k, y + b[1] * k];
    const q = Object.fromEntries(Object.entries(q0).map(([n, v]) => [n, T(v as Pt)])) as unknown as Pose;
    const epaule: Pt = [q.cou[0] - 2 * k, q.cou[1] + 6 * k];
    const dx = q.cou[0] - q.hanche[0], dy = q.cou[1] - q.hanche[1];
    const L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const dec = (b: Pt, d: number): string => P([b[0] + nx * d * k, b[1] + ny * d * k]);
    const vers = (a: Pt, b: Pt, t: number, d = 0): Pt => [a[0] + (b[0] - a[0]) * t + d * k, a[1] + (b[1] - a[1]) * t];
    const t = q.tete, r = 12.5 * k;
    const ligne = (a: Pt, b2: Pt) => `M${P(a)} L${P(b2)}`;
    return {
      brasArH: ligne(epaule, q.coudeAr), brasArB: ligne(q.coudeAr, q.mainAr),
      jambeArH: ligne(q.hanche, q.genouAr), jambeArB: ligne(q.genouAr, q.piedAr),
      jambeAvH: ligne(q.hanche, q.genouAv), jambeAvB: ligne(q.genouAv, q.piedAv),
      brasAvH: ligne(epaule, q.coudeAv), brasAvB: ligne(q.coudeAv, q.mainAv),
      piedArX: f(q.piedAr[0] + 5 * k), piedArY: f(q.piedAr[1] + 2 * k),
      piedAvX: f(q.piedAv[0] + 5 * k), piedAvY: f(q.piedAv[1] + 2 * k),
      short: `M${dec(q.hanche, 12)} L${dec(q.hanche, -12)} L${P(vers(q.hanche, q.genouAr, 0.35, -6))} L${P(vers(q.hanche, q.genouAv, 0.4, 6))} Z`,
      buste: `M${dec(q.cou, 13)} L${dec(q.hanche, 11)} L${dec(q.hanche, -11)} L${dec(q.cou, -12)} Z`,
      cou: ligne(q.cou, [t[0] - 3 * k, t[1] + 8 * k]),
      teteX: f(t[0]), teteY: f(t[1]),
      cheveux: `M${P([t[0] - r, t[1] - 0.15 * r])} C${P([t[0] - r, t[1] - 1.3 * r])} ${P([t[0] + 0.8 * r, t[1] - 1.45 * r])} ${P([t[0] + r, t[1] - 0.4 * r])} C${P([t[0] + 0.3 * r, t[1] - 0.7 * r])} ${P([t[0] - 0.3 * r, t[1] - 0.65 * r])} ${P([t[0] - r, t[1] - 0.15 * r])} Z`,
      oeilX: f(t[0] + 0.56 * r), oeilY: f(t[1] - 0.08 * r),
      dossard: vers(q.hanche, q.cou, 0.55), angle: Math.atan2(dy, dx) * 180 / Math.PI + 90,
    };
  });
  type Image = typeof images[number];
  const i0 = images[0];
  // un attribut : sa valeur à l'image 0, et son animation sur le cycle si le coureur court
  const anim = (cle: keyof Image, attr: string) => N > 1
    ? `<animate attributeName="${attr}" values="${[...images, images[0]].map(im => im[cle]).join(';')}" dur="${foulee}s" repeatCount="indefinite"/>`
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
    <ellipse cx="${f(x)}" cy="${f(y + 2 * k)}" rx="${f(46 * k)}" ry="${f(7 * k)}" fill="url(#${p}-ombre)"/>
    ${membre('brasArH', 'brasArB', 10, 8, true)}
    ${membre('jambeArH', 'jambeArB', 17, 11, true)}${chaussure('piedArX', 'piedArY')}
    ${chemin('short', `fill="url(#${id}-s)"`)}
    ${membre('jambeAvH', 'jambeAvB', 17, 11)}${chaussure('piedAvX', 'piedAvY')}
    ${chemin('buste', `fill="url(#${id}-m)" stroke="#0f172a" stroke-opacity="0.35" stroke-width="1.2" stroke-linejoin="round"`)}
    ${dossard && N === 1 ? `<g transform="rotate(${i0.angle.toFixed(0)} ${P(d)})"><rect x="${f(d[0] - 11 * k)}" y="${f(d[1] - 7 * k)}" width="${f(22 * k)}" height="${f(14 * k)}" rx="2" fill="#f8fafc"/><text x="${f(d[0])}" y="${f(d[1] + 3.5 * k)}" text-anchor="middle" font-size="${f(8.5 * k)}" font-weight="700" fill="#0b1f2a" font-family="system-ui">${dossard}</text></g>` : ''}
    ${chemin('cou', `stroke="url(#${p}-membre)" stroke-width="${f(8 * k)}" stroke-linecap="round" fill="none"`)}
    ${membre('brasAvH', 'brasAvB', 10, 8)}
    <circle cx="${i0.teteX}" cy="${i0.teteY}" r="${f(12.5 * k)}" fill="url(#${p}-peau)">${anim('teteY', 'cy')}</circle>
    ${chemin('cheveux', `fill="url(#${p}-cheveux)"`)}
    <circle cx="${i0.oeilX}" cy="${i0.oeilY}" r="${f(1.4 * k)}" fill="#1c110a">${anim('oeilY', 'cy')}</circle>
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
    <text x="${x}" y="${y + r * 0.22}" text-anchor="middle" font-size="${(r * (affichage.length > 4 ? 0.46 : 0.62)).toFixed(0)}" font-weight="700" fill="${couleur}" font-family="system-ui">${affichage}</text>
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
export function billeSvt(p: string, nom: string, x: number, y: number, r: number, m?: Mvt, texte = '', couleurTexte = '#0b1f2a'): string {
  const [x0, y0] = depart(m, x, y);
  const op = m?.o ? ` opacity="${m.o[0]}"` : '';
  return `<g${op}>${m?.o ? anime('opacity', m.o, m.dur, m.debut) : ''}<circle cx="${n1(x0)}" cy="${n1(y0)}" r="${n1(r)}" fill="url(#${p}-b-${nom})">${mvNoO(m, 0, 0)}</circle>`
    + `<circle cx="${n1(x0 - r * 0.33)}" cy="${n1(y0 - r * 0.36)}" r="${n1(r * 0.28)}" fill="#fff" fill-opacity="0.55">${mvNoO(m, -r * 0.33, -r * 0.36)}</circle>`
    + (texte ? `<text x="${n1(x0)}" y="${n1(y0 + r * 0.4)}" text-anchor="middle" font-size="${n1(r * 1.05)}" font-weight="700" fill="${couleurTexte}" font-family="system-ui">${texte}${mvNoO(m, 0, r * 0.4, 'x', 'y')}</text>` : '') + '</g>';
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
export function carteAtp(p: string, x: number, y: number, etat: 'atp' | 'adp' = 'atp', k = 1, m?: Mvt): string {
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
export function taxiSvt(p: string, x: number, y: number, sorte: 'nad' | 'fad', reduit: boolean, k = 1, m?: Mvt): string {
  const txt = sorte === 'nad' ? (reduit ? 'NADH,H⁺' : 'NAD⁺') : (reduit ? 'FADH₂' : 'FAD');
  const w = (sorte === 'nad' ? (reduit ? 84 : 56) : (reduit ? 70 : 50)) * k, h = 24 * k, [x0, y0] = depart(m, x, y);
  const op = m?.o ? ` opacity="${m.o[0]}"` : '';
  const mv = (ox: number, oy: number) => mvNoO(m, ox, oy, 'x', 'y');
  return `<g${op}>${m?.o ? anime('opacity', m.o, m.dur, m.debut) : ''}<rect x="${n1(x0 - w / 2)}" y="${n1(y0 - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(h / 2)}" fill="url(#${p}-c-${sorte})" stroke="${rgbE(assombrir(TEINTES_SVT[sorte], 0.5))}" stroke-width="1">${mv(-w / 2, -h / 2)}</rect>`
    + `<text x="${n1(x0)}" y="${n1(y0 + 5 * k)}" text-anchor="middle" font-size="${n1(14 * k)}" font-weight="800" fill="#062a33" font-family="system-ui">${txt}${mv(0, 5 * k)}</text></g>`;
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
  parts.push(`<rect x="${n1(zs[0][0] - 8)}" y="${n1(y - h / 2 - 8)}" width="${n1(zs[0][n] - zs[0][0] + 16)}" height="${n1(h + 16)}" rx="10" fill="url(#${p}-fibre)" fill-opacity="0.2"/>`);
  for (let i = 0; i < n; i++) {
    // myosine : au milieu du sarcomère i
    const mid = o.demi.map((_d, t) => (zs[t][i] + zs[t][i + 1]) / 2);
    for (const ry of rangs) {
      const x1 = mid.map(m => m - lm / 2), x2 = mid.map(m => m + lm / 2);
      parts.push(`<line x1="${n1(x1[0])}" y1="${n1(ry)}" x2="${n1(x2[0])}" y2="${n1(ry)}" stroke="#2563eb" stroke-width="11" stroke-linecap="round">${an('x1', x1)}${an('x2', x2)}</line>`
        + `<line x1="${n1(x1[0])}" y1="${n1(ry - 2.5)}" x2="${n1(x2[0])}" y2="${n1(ry - 2.5)}" stroke="#bfdbfe" stroke-opacity="0.8" stroke-width="2" stroke-linecap="round">${an('x1', x1)}${an('x2', x2)}</line>`);
      for (const s of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const off = s * (lm / 2 - 8 - j * 8), hx = mid.map(m => m + off);
          for (const dy of [-1, 1]) parts.push(`<ellipse cx="${n1(hx[0])}" cy="${n1(ry + dy * 8)}" rx="4.5" ry="3" fill="#4f9bff" stroke="#1e3a8a" stroke-width="0.8">${an('cx', hx)}</ellipse>`);
        }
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
        parts.push(`<line x1="${n1(x1[0])}" y1="${n1(ry)}" x2="${n1(x2[0])}" y2="${n1(ry)}" stroke="#b3300c" stroke-width="8" stroke-linecap="round" stroke-opacity="0.55">${an('x1', x1)}${an('x2', x2)}</line>`
          + `<line x1="${n1(x1[0])}" y1="${n1(ry)}" x2="${n1(x2[0])}" y2="${n1(ry)}" stroke="#ff7a2f" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="0 7.5">${an('x1', x1)}${an('x2', x2)}</line>`);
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
