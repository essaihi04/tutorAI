/**
 * Constructions mathématiques ANIMÉES et EXACTES pour les schémas SVG de maths (05/12/2026).
 *
 * Règle de l'utilisateur : « la simulation doit être réelle et bouger ». En maths, le mouvement construit la notion
 * (une courbe qui se trace, un point qui file vers une asymptote, une tangente qui glisse), et il reste EXACT : chaque
 * point est calculé à partir de la fonction, jamais une Bézier à vue.
 *
 * Contraintes du lecteur (`SVGSchemaViewer.tsx`) :
 * - seul `<animate attributeName="…" values="…">` sur une géométrie passe le nettoyeur (pas de `from`/`to`, pas
 *   d'`animateTransform`) ; tout boucle (`repeatCount="indefinite"`), car le SVG est réécrit à la fin de la mise en place ;
 * - jamais de `transform` sur un groupe : coordonnées absolues partout.
 *
 * Couleurs : `docs/lexique-visuel/maths.md` — courbe cyan (2ᵉ courbe violet), point jaune, tangente orange, asymptote en
 * pointillé blanc, + vert, − rouge.
 */

export const M = {
  courbe: '#67e8f9',
  courbe2: '#c4b5fd',
  point: '#fde047',
  tangente: '#fb923c',
  asymptote: '#f1f5f9',
  positif: '#86efac',
  negatif: '#fda4af',
  craie: '#e2e8f0',
  faible: '#94a3b8',
} as const;

export const FONTE = '"Segoe Print", "Comic Sans MS", cursive';

const f1 = (v: number) => (Math.round(v * 10) / 10).toString();

export interface Repere {
  x0: number; y0: number; w: number; h: number;
  xmin: number; xmax: number; ymin: number; ymax: number;
  X: (x: number) => number; Y: (y: number) => number;
}

/** Un repère : la boîte (x0, y0, w, h) du dessin montre [xmin ; xmax] × [ymin ; ymax]. */
export function repere(x0: number, y0: number, w: number, h: number, xmin: number, xmax: number, ymin: number, ymax: number): Repere {
  return {
    x0, y0, w, h, xmin, xmax, ymin, ymax,
    X: x => x0 + (x - xmin) / (xmax - xmin) * w,
    Y: y => y0 + h - (y - ymin) / (ymax - ymin) * h,
  };
}

/** Un texte à la craie (légende courte, valeur ou formule en notation). */
export function craie(x: number, y: number, t: string, { couleur = M.craie as string, taille = 20, ancre = 'start', gras = false } = {}): string {
  return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${ancre}" font-size="${taille}"${gras ? ' font-weight="700"' : ''} fill="${couleur}" font-family="${FONTE}">${t}</text>`;
}

/** Les axes du repère (flèches), avec des graduations et leurs valeurs. `pfx` : le préfixe de `pencilDefs`. */
export function axes(R: Repere, pfx: string, { gx = [] as number[], gy = [] as number[], nomX = 'x', nomY = 'y', taille = 17, origine = true } = {}): string {
  const ax = Math.min(Math.max(0, R.ymin), R.ymax), ay = Math.min(Math.max(0, R.xmin), R.xmax);
  const Yx = R.Y(ax), Xy = R.X(ay);
  let s = `<line x1="${f1(R.x0 - 6)}" y1="${f1(Yx)}" x2="${f1(R.x0 + R.w + 10)}" y2="${f1(Yx)}" stroke="${M.faible}" stroke-width="2.4" marker-end="url(#${pfx}-arrow)"/>`
    + `<line x1="${f1(Xy)}" y1="${f1(R.y0 + R.h + 6)}" x2="${f1(Xy)}" y2="${f1(R.y0 - 10)}" stroke="${M.faible}" stroke-width="2.4" marker-end="url(#${pfx}-arrow)"/>`
    + craie(R.x0 + R.w + 4, Yx + 22, nomX, { couleur: M.faible, taille })
    + craie(Xy - 10, R.y0 - 2, nomY, { couleur: M.faible, taille, ancre: 'end' });
  if (origine) s += craie(Xy - 6, Yx + 20, 'O', { couleur: M.faible, taille: taille - 1, ancre: 'end' });
  for (const g of gx) s += `<line x1="${f1(R.X(g))}" y1="${f1(Yx - 5)}" x2="${f1(R.X(g))}" y2="${f1(Yx + 5)}" stroke="${M.faible}" stroke-width="2"/>` + craie(R.X(g), Yx + 23, String(g).replace('-', '−'), { couleur: M.faible, taille, ancre: 'middle' });
  for (const g of gy) s += `<line x1="${f1(Xy - 5)}" y1="${f1(R.Y(g))}" x2="${f1(Xy + 5)}" y2="${f1(R.Y(g))}" stroke="${M.faible}" stroke-width="2"/>` + craie(Xy - 9, R.Y(g) + 6, String(g).replace('-', '−'), { couleur: M.faible, taille, ancre: 'end' });
  return s;
}

type Pt = [number, number];

/**
 * Les morceaux de la courbe de f sur [a ; b], en coordonnées du dessin, coupés EXACTEMENT au bord haut/bas du repère
 * (bissection), et interrompus là où f n'est pas définie.
 */
export function morceaux(R: Repere, f: (x: number) => number, a: number, b: number, n = 240): Pt[][] {
  const dedans = (y: number) => Number.isFinite(y) && y >= R.ymin && y <= R.ymax;
  const bord = (xi: number, xo: number): number => { // xi dedans, xo dehors : abscisse du passage au bord
    let u = xi, v = xo;
    for (let k = 0; k < 50; k++) { const m = (u + v) / 2; if (dedans(f(m))) u = m; else v = m; }
    return u;
  };
  const res: Pt[][] = [];
  let cur: Pt[] = [];
  let xp = a, yp = f(a);
  if (dedans(yp)) cur.push([R.X(a), R.Y(yp)]);
  for (let i = 1; i <= n; i++) {
    const x = a + (b - a) * i / n, y = f(x);
    const din = dedans(y), dprev = dedans(yp);
    if (din && !dprev) { const xb = bord(x, xp); if (Number.isFinite(f(xb))) cur.push([R.X(xb), R.Y(f(xb))]); }
    if (din) cur.push([R.X(x), R.Y(y)]);
    if (!din && dprev) { const xb = bord(xp, x); cur.push([R.X(xb), R.Y(f(xb))]); if (cur.length > 1) res.push(cur); cur = []; }
    xp = x; yp = y;
  }
  if (cur.length > 1) res.push(cur);
  return res;
}

export const cheminDe = (pts: Pt[]) => 'M' + pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join(' L');
export const longueurDe = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/** Le point situé à l'abscisse curviligne s le long de la ligne brisée. */
function aLaLongueur(pts: Pt[], s: number): Pt {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + l >= s) { const t = l ? (s - acc) / l : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }
    acc += l;
  }
  return pts[pts.length - 1];
}

/**
 * Une ligne brisée qui SE TRACE (stroke-dasharray + stroke-dashoffset), en `trace` secondes, puis reste `tient`
 * secondes, et recommence. `debut` : secondes d'attente (invisible) au début de chaque cycle.
 */
export function seTrace(pts: Pt[], { couleur = M.courbe as string, largeur = 4, trace = 2.4, tient = 7, debut = 0, pointille = '' } = {}): string {
  const L = Math.ceil(longueurDe(pts)) + 2;
  const T = debut + trace + tient, n = 24;
  const vals: string[] = [];
  for (let k = 0; k <= n; k++) {
    const t = T * k / n;
    vals.push(f1(t <= debut ? L : t >= debut + trace ? 0 : L * (1 - (t - debut) / trace)));
  }
  // pointillé : le tracé progressif se fait par l'opacité (un dasharray ne peut pas porter les deux)
  if (pointille) {
    const op = Array.from({ length: n + 1 }, (_, k) => { const t = T * k / n; return t < debut ? 0 : Math.min(1, (t - debut) / Math.max(0.1, trace)); }).map(v => v.toFixed(2)).join(';');
    return `<path d="${cheminDe(pts)}" fill="none" stroke="${couleur}" stroke-width="${largeur}" stroke-dasharray="${pointille}" stroke-linecap="round"><animate attributeName="opacity" values="${op}" dur="${T}s" repeatCount="indefinite"/></path>`;
  }
  return `<path d="${cheminDe(pts)}" fill="none" stroke="${couleur}" stroke-width="${largeur}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L} ${L}" stroke-dashoffset="0"><animate attributeName="stroke-dashoffset" values="${vals.join(';')}" dur="${T}s" repeatCount="indefinite"/></path>`;
}

/** La courbe exacte de f sur [a ; b] qui se trace (chaque morceau à son tour), puis reste. */
export function courbeQuiSeTrace(R: Repere, f: (x: number) => number, a: number, b: number, o: { couleur?: string; largeur?: number; trace?: number; tient?: number; debut?: number; n?: number } = {}): string {
  const ms = morceaux(R, f, a, b, o.n ?? 240);
  const total = ms.reduce((s, m) => s + longueurDe(m), 0) || 1;
  const trace = o.trace ?? 2.4, debut = o.debut ?? 0, T = debut + trace + (o.tient ?? 7);
  let fait = 0;
  return ms.map(m => {
    const part = longueurDe(m) / total * trace;
    const s = seTrace(m, { couleur: o.couleur ?? M.courbe, largeur: o.largeur ?? 4, trace: part, debut: debut + fait, tient: T - debut - fait - part });
    fait += part;
    return s;
  }).join('');
}

/** La courbe exacte de f, fixe. */
export function courbe(R: Repere, f: (x: number) => number, a: number, b: number, { couleur = M.courbe as string, largeur = 4, pointille = '', opacite = 1, n = 240 } = {}): string {
  return morceaux(R, f, a, b, n).map(m => `<path d="${cheminDe(m)}" fill="none" stroke="${couleur}" stroke-width="${largeur}" stroke-linecap="round" stroke-linejoin="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}${opacite < 1 ? ` opacity="${opacite}"` : ''}/>`).join('');
}

/**
 * Un point (rond peint) qui parcourt des positions EXACTES `pts` (coordonnées du dessin), à vitesse constante le long
 * de la ligne qu'elles forment, en `duree` s ; il reste `tient` s à l'arrivée puis repart. `retour` : il revient.
 */
export function pointQuiParcourt(pts: Pt[], { couleur = M.point as string, r = 8, duree = 4, tient = 1.5, debut = 0, n = 48, halo = true } = {}): string {
  const L = longueurDe(pts) || 1;
  const T = debut + duree + tient;
  const cx: string[] = [], cy: string[] = [];
  const K = n + 2;
  for (let k = 0; k <= K; k++) {
    const t = T * k / K;
    const s = t <= debut ? 0 : t >= debut + duree ? L : L * (t - debut) / duree;
    const p = aLaLongueur(pts, s);
    cx.push(f1(p[0])); cy.push(f1(p[1]));
  }
  const an = `<animate attributeName="cx" values="${cx.join(';')}" dur="${T}s" repeatCount="indefinite"/><animate attributeName="cy" values="${cy.join(';')}" dur="${T}s" repeatCount="indefinite"/>`;
  return (halo ? `<circle cx="${cx[0]}" cy="${cy[0]}" r="${r + 6}" fill="${couleur}" opacity="0.22">${an}</circle>` : '')
    + `<circle cx="${cx[0]}" cy="${cy[0]}" r="${r}" fill="${couleur}" stroke="#0f172a" stroke-width="1.5">${an}</circle>`;
}

/** Les positions exactes du point M(x, f(x)) pour x de a à b, en coordonnées du dessin (n pas réguliers en x). */
export function surLaCourbe(R: Repere, f: (x: number) => number, a: number, b: number, n = 120): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return [R.X(x), R.Y(f(x))] as Pt; });
}

/**
 * Le point M(x, f(x)) qui file de x = a à x = b avec une VITESSE EN x constante (pour « x → … », c'est x qui avance),
 * pendant `duree` s, puis reste `tient` s ; avec un repère vertical (pointillé vers l'axe des x) si `projection`.
 */
export function pointQuiFile(R: Repere, f: (x: number) => number, a: number, b: number, { couleur = M.point as string, r = 8, duree = 4, tient = 1.5, debut = 0, n = 60, projection = false, loi = (u: number) => u } = {}): string {
  const T = debut + duree + tient;
  const K = n + 2;
  const xs = Array.from({ length: K + 1 }, (_, k) => { const t = T * k / K; const u = t <= debut ? 0 : t >= debut + duree ? 1 : (t - debut) / duree; return a + (b - a) * loi(u); });
  const cx = xs.map(x => f1(R.X(x))), cy = xs.map(x => f1(Math.max(R.y0 - 4, Math.min(R.y0 + R.h + 4, R.Y(f(x))))));
  const an = (att: string, v: string[]) => `<animate attributeName="${att}" values="${v.join(';')}" dur="${T}s" repeatCount="indefinite"/>`;
  let s = '';
  if (projection) {
    const y0 = f1(R.Y(Math.min(Math.max(0, R.ymin), R.ymax)));
    s += `<line x1="${cx[0]}" y1="${y0}" x2="${cx[0]}" y2="${cy[0]}" stroke="${couleur}" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.8">${an('x1', cx)}${an('x2', cx)}${an('y2', cy)}</line>`;
  }
  s += `<circle cx="${cx[0]}" cy="${cy[0]}" r="${r + 6}" fill="${couleur}" opacity="0.22">${an('cx', cx)}${an('cy', cy)}</circle>`;
  s += `<circle cx="${cx[0]}" cy="${cy[0]}" r="${r}" fill="${couleur}" stroke="#0f172a" stroke-width="1.5">${an('cx', cx)}${an('cy', cy)}</circle>`;
  return s;
}

/**
 * La tangente qui GLISSE le long de la courbe : en chaque position x, un segment de demi-longueur `demi` (pixels)
 * centré sur M(x, f(x)), de pente EXACTE f'(x) (convertie à l'échelle du repère). Aller-retour de a à b en `duree` s.
 */
export function tangenteQuiGlisse(R: Repere, f: (x: number) => number, fp: (x: number) => number, a: number, b: number, { duree = 8, demi = 90, n = 64, couleur = M.tangente as string, point = M.point as string } = {}): string {
  const sx = R.w / (R.xmax - R.xmin), sy = R.h / (R.ymax - R.ymin);
  const xs = Array.from({ length: n + 1 }, (_, k) => { const u = (1 - Math.cos(2 * Math.PI * k / n)) / 2; return a + (b - a) * u; });
  const v = { x1: [] as string[], y1: [] as string[], x2: [] as string[], y2: [] as string[], cx: [] as string[], cy: [] as string[] };
  for (const x of xs) {
    const X = R.X(x), Y = R.Y(f(x));
    const dx = sx, dy = -fp(x) * sy, L = Math.hypot(dx, dy);
    const ux = dx / L * demi, uy = dy / L * demi;
    v.x1.push(f1(X - ux)); v.y1.push(f1(Y - uy)); v.x2.push(f1(X + ux)); v.y2.push(f1(Y + uy)); v.cx.push(f1(X)); v.cy.push(f1(Y));
  }
  const an = (att: keyof typeof v, nom = att) => `<animate attributeName="${nom}" values="${v[att].join(';')}" dur="${duree}s" repeatCount="indefinite"/>`;
  return `<line x1="${v.x1[0]}" y1="${v.y1[0]}" x2="${v.x2[0]}" y2="${v.y2[0]}" stroke="${couleur}" stroke-width="3.6" stroke-linecap="round">${an('x1')}${an('y1')}${an('x2')}${an('y2')}</line>`
    + `<circle cx="${v.cx[0]}" cy="${v.cy[0]}" r="14" fill="${point}" opacity="0.22">${an('cx')}${an('cy')}</circle>`
    + `<circle cx="${v.cx[0]}" cy="${v.cy[0]}" r="7.5" fill="${point}" stroke="#0f172a" stroke-width="1.5">${an('cx')}${an('cy')}</circle>`;
}

/** Une droite asymptote en pointillé blanc [8, 6], verticale (x = a) ou horizontale (y = b) ou oblique (y = a x + b). */
export function asymptote(R: Repere, d: { x?: number; y?: number; a?: number; b?: number }, { couleur = M.asymptote as string } = {}): string {
  const st = `stroke="${couleur}" stroke-width="2.4" stroke-dasharray="8 6" opacity="0.9"`;
  if (d.x !== undefined) return `<line x1="${f1(R.X(d.x))}" y1="${f1(R.y0)}" x2="${f1(R.X(d.x))}" y2="${f1(R.y0 + R.h)}" ${st}/>`;
  if (d.y !== undefined) return `<line x1="${f1(R.x0)}" y1="${f1(R.Y(d.y))}" x2="${f1(R.x0 + R.w)}" y2="${f1(R.Y(d.y))}" ${st}/>`;
  const m = morceaux(R, x => (d.a ?? 0) * x + (d.b ?? 0), R.xmin, R.xmax, 4)[0];
  return m ? `<line x1="${f1(m[0][0])}" y1="${f1(m[0][1])}" x2="${f1(m[m.length - 1][0])}" y2="${f1(m[m.length - 1][1])}" ${st}/>` : '';
}

/**
 * Apparitions successives : l'élément i (sur `n`) devient visible au i-ème temps du cycle et reste jusqu'à la fin.
 * Renvoie l'élément `<animate attributeName="opacity">` à placer dans la forme.
 */
export function apparait(i: number, n: number, { dur = 8, fin = 3 } = {}): string {
  const etapes = n + fin; // `fin` temps où tout reste visible
  const v = Array.from({ length: etapes + 1 }, (_, k) => (k > i && k < etapes ? 1 : k === etapes ? 0 : 0));
  return `<animate attributeName="opacity" values="${v.join(';')}" dur="${dur}s" repeatCount="indefinite"/>`;
}
