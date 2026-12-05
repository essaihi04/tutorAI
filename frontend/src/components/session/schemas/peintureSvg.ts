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
