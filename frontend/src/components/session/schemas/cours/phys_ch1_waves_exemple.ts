/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch1_waves_exemple » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Ondes mécaniques progressives. Toutes les courbes sont CALCULÉES (perturbation dissymétrique du cours :
 * montée rapide sur 30 % de θ, descente lente ; y_M(t) = y_S(t − τ) ; aspect y(x, t) = y_S(t − x/v)).
 * Charte de la craie : titres jaunes, résultats verts, pièges roses ; S cyan, M orange (voies 1 et 2 de l'oscilloscope).
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL_FONT, BAC_PENCIL_PALETTE_ID } from '../pencilPalette';

const C = {
  ink: '#e2e8f0', faible: '#94a3b8', jaune: '#facc15', vert: '#4ade80', rose: '#f472b6',
  cyan: '#22d3ee', orange: '#fb923c',
} as const;
type Ancre = 'start' | 'middle' | 'end';

/** Texte à la craie (police du tableau). */
function tx(x: number, y: number, s: string, o: { c?: string; s?: number; a?: Ancre; g?: boolean } = {}): string {
  return `<text x="${x}" y="${y}" font-size="${o.s ?? 20}" fill="${o.c ?? C.ink}" text-anchor="${o.a ?? 'start'}"${o.g ? ' font-weight="700"' : ''} font-family='${BAC_PENCIL_FONT}'>${s}</text>`;
}
/** Indice (y_S, y_M…). */
const sub = (s: string) => `<tspan baseline-shift="sub" font-size="70%">${s}</tspan>`;
/** Vraie fraction centrée en x, ligne de base de la phrase en y. */
function frac(x: number, y: number, num: string, den: string, c: string, s = 22, larg?: number): string {
  const w = larg ?? Math.max(num.replace(/<[^>]+>/g, '').length, den.replace(/<[^>]+>/g, '').length) * s * 0.48 + 10;
  return tx(x, y - s * 0.62, num, { c, s: s * 0.86, a: 'middle' })
    + `<line x1="${x - w / 2}" y1="${y - s * 0.32}" x2="${x + w / 2}" y2="${y - s * 0.32}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`
    + tx(x, y + s * 0.62, den, { c, s: s * 0.86, a: 'middle' });
}
function ligne(x1: number, y1: number, x2: number, y2: number, c: string, o: { w?: number; dash?: string; fin?: string; debut?: string } = {}): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${o.w ?? 2.4}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.fin ? ` marker-end="url(#${o.fin})"` : ''}${o.debut ? ` marker-start="url(#${o.debut})"` : ''}/>`;
}
/** Marqueurs de flèche colorés, préfixés par le croquis (pas de collision d'id). */
function fleches(p: string): string {
  const m = Object.entries({ ink: C.ink, jaune: C.jaune, vert: C.vert, rose: C.rose, cyan: C.cyan, orange: C.orange, faible: C.faible })
    .map(([k, c]) => `<marker id="${p}-${k}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto-start-reverse"><path d="M0,0 L10,4 L0,8" fill="none" stroke="${c}" stroke-width="1.6"/></marker>`).join('');
  return `<defs>${m}</defs>`;
}
/** Chemin SVG d'une fonction échantillonnée (x, y en px). */
function chemin(f: (u: number) => [number, number], n = 160): string {
  let d = '';
  for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `; }
  return d.trim();
}
const courbe = (d: string, c: string, w = 3.2, dash?: string) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
/** Cote ↔ entre deux points, texte au milieu. */
function cote(x1: number, y: number, x2: number, s: string, c: string, p: string, dessous = false, taille = 19): string {
  const k = Object.entries({ ink: C.ink, jaune: C.jaune, vert: C.vert, rose: C.rose, cyan: C.cyan, orange: C.orange }).find(([, v]) => v === c)?.[0] ?? 'ink';
  return ligne(x1, y, x2, y, c, { w: 2, fin: `${p}-${k}`, debut: `${p}-${k}` }) + (s ? tx((x1 + x2) / 2, y + (dessous ? 24 : -9), s, { c, s: taille, a: 'middle' }) : '');
}
/** Axes d'un graphe (origine ox, oy ; longueurs lx, ly) avec libellés. */
function axes(p: string, ox: number, oy: number, lx: number, ly: number, nomX: string, nomY: string, grad: [number, string][] = []): string {
  let s = ligne(ox, oy, ox + lx, oy, C.faible, { w: 1.8, fin: `${p}-faible` }) + ligne(ox, oy, ox, oy - ly, C.faible, { w: 1.8, fin: `${p}-faible` });
  for (const [x, l] of grad) s += ligne(x, oy - 5, x, oy + 5, C.faible, { w: 1.6 }) + tx(x, oy + 24, l, { c: C.faible, s: 17, a: 'middle' });
  return s + tx(ox + lx + 6, oy + 6, nomX, { c: C.faible, s: 18 }) + tx(ox - 10, oy - ly + 4, nomY, { c: C.faible, s: 18, a: 'end' });
}

/* La perturbation du cours : montée rapide sur 30 % de θ, descente lente. */
const MONTEE = 0.3;
const forme = (u: number) => (u < 0 || u > 1 ? 0 : u < MONTEE ? Math.sin(Math.PI / 2 * u / MONTEE) : Math.cos(Math.PI / 2 * (u - MONTEE) / (1 - MONTEE)));

/** Corde peinte (dégradé chanvre + ombre) passant par le chemin d. */
function cordePeinte(p: string, d: string): string {
  return `<defs><linearGradient id="${p}-chanvre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c48f"/><stop offset=".5" stop-color="#b9864b"/><stop offset="1" stop-color="#6b4521"/></linearGradient></defs>`
    + `<path d="${d}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="8" transform="translate(2 6)" stroke-linecap="round"/>`
    + `<path d="${d}" fill="none" stroke="#6b4521" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="url(#${p}-chanvre)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="rgba(255,238,205,.7)" stroke-width="1.2" transform="translate(0 -1.6)"/>`;
}
/** Perle ombrée (point du milieu). */
function perle(p: string, x: number, y: number, r: number, teinte: 'orange' | 'cyan' | 'jaune'): string {
  const T = { orange: ['#ffe2c2', '#f97316', '#7c2d12'], cyan: ['#e0fbff', '#22d3ee', '#155e75'], jaune: ['#fff7c2', '#facc15', '#854d0e'] }[teinte];
  const id = `${p}-perle-${teinte}`;
  return `<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${T[0]}"/><stop offset=".45" stop-color="${T[1]}"/><stop offset="1" stop-color="${T[2]}"/></radialGradient></defs>`
    + `<ellipse cx="${x + 2}" cy="${y + 5}" rx="${r}" ry="${r * 0.7}" fill="rgba(0,0,0,.3)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
}
const META = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: 'phys_ch1_waves_exemple', chapter: 'Ondes mécaniques progressives', lesson,
  visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const, paletteId: BAC_PENCIL_PALETTE_ID,
  auditStatus: 'curriculum_reviewed' as const, learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});

/* ───────────── 1. Le retard : deux courbes décalées de τ (C4) ───────────── */
const R = (() => {
  const p = 'wx-ret', V = 2, SM = 0.6, TH = 0.2, TAU = SM / V;
  const X = (x: number) => 90 + x * 560, y0 = 150;              // corde : 0 → 1,2 m
  const ox = 90, oy = 400, Tx = (t: number) => ox + t / 0.7 * 560, Yg = (v: number) => oy - v * 110;
  const corde = chemin(u => [X(1.2 * u), y0], 2);
  const yS = chemin(u => { const t = u * 0.26; return [Tx(t), Yg(forme(t / TH))]; });
  const yM = chemin(u => { const t = TAU + u * 0.26; return [Tx(t), Yg(forme((t - TAU) / TH))]; });
  return { p, V, SM, TAU, X, y0, ox, oy, Tx, Yg, corde, yS, yM };
})();
export const PHYS_CH1_WX_RETARD_COURBES: ScientificSchema = {
  id: 'phys_ch1_wx_retard_courbes',
  title: 'Le retard τ = SM/v : la courbe de M est celle de S décalée de τ',
  subject: 'physics',
  keywords: ['retard', 'tau', 'τ = SM/v', 'y_M(t) = y_S(t − τ)', 'élongation', 'source S point M', 'décalage temporel', 'onde corde'],
  metadata: META('Le retard τ = SM/v', ['Calculer τ = SM/v', 'Écrire y_M(t) = y_S(t − τ) et la lire sur deux courbes décalées'],
    ['montrer le retard sur deux courbes', 'expliquer y_M(t) = y_S(t − τ)', 'le signe moins dans t − τ'],
    ['Corde avec S et M, cote SM', 'Courbe y_S(t)', 'Même courbe décalée de τ : y_M(t)', 'Relation et piège du signe']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'corde', label: 'S, M et la distance SM', delay: 0, svgContent: `${fleches(R.p)}
      ${tx(40, 44, 'Le retard : M refait le mouvement de S, τ plus tard', { c: C.jaune, s: 26 })}
      ${cordePeinte(R.p, R.corde)}
      <rect x="${R.X(0) - 14}" y="${R.y0 - 24}" width="14" height="48" rx="6" fill="#a8743f" stroke="#5a3216" stroke-width="1.5"/>
      ${tx(R.X(0) - 7, R.y0 + 50, 'S', { c: C.cyan, s: 24, a: 'middle' })}
      ${perle(R.p, R.X(R.SM), R.y0, 8, 'orange')}
      ${tx(R.X(R.SM), R.y0 - 20, 'M', { c: C.orange, s: 24, a: 'middle' })}
      ${cote(R.X(0), R.y0 + 30, R.X(R.SM), `SM = 0,60 m`, C.ink, R.p, true)}
      ${ligne(R.X(0.85), R.y0 - 40, R.X(1.15), R.y0 - 40, C.jaune, { w: 2.6, fin: `${R.p}-jaune` })}
      ${tx(R.X(1.0), R.y0 - 52, 'v = 2 m/s', { s: 20, a: 'middle' })}` },
    { id: 'source', label: 'Le mouvement de S', delay: 600, svgContent: `
      ${axes(R.p, R.ox, R.oy, 590, 150, 't (s)', 'y', [0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map(t => [R.Tx(t), String(t).replace('.', ',')] as [number, string]))}
      ${courbe(R.yS, C.cyan)}
      ${tx(R.Tx(0.06), R.Yg(1) - 14, `y${sub('S')}(t)`, { c: C.cyan, s: 22, a: 'middle' })}` },
    { id: 'point', label: 'Le même mouvement, τ plus tard', delay: 1200, svgContent: `
      ${courbe(R.yM, C.orange)}
      ${tx(R.Tx(R.TAU + 0.06), R.Yg(1) - 14, `y${sub('M')}(t)`, { c: C.orange, s: 22, a: 'middle' })}
      ${ligne(R.Tx(R.TAU), R.oy, R.Tx(R.TAU), R.oy - 132, C.jaune, { w: 1.6, dash: '5 5' })}
      ${cote(R.Tx(0), R.oy - 132, R.Tx(R.TAU), '', C.jaune, R.p)}
      ${tx(R.Tx(R.TAU / 2), R.oy - 142, 'τ', { c: C.jaune, s: 24, a: 'middle' })}
      ${tx(R.ox, 478, 'τ =', { c: C.jaune, s: 24 })}${frac(R.ox + 62, 478, 'SM', 'v', C.jaune, 24)}
      ${tx(R.ox + 92, 478, '=', { c: C.jaune, s: 24 })}${frac(R.ox + 140, 478, '0,60', '2', C.jaune, 24)}
      ${tx(R.ox + 182, 478, '= 0,30 s', { c: C.vert, s: 24 })}` },
    { id: 'relation', label: 'La relation et le piège', delay: 1800, svgContent: `
      <rect x="620" y="300" width="260" height="70" rx="14" fill="rgba(250,204,21,.08)" stroke="${C.jaune}" stroke-width="2"/>
      ${tx(750, 344, `y${sub('M')}(t) = y${sub('S')}(t − τ)`, { c: C.jaune, s: 25, a: 'middle' })}
      ${tx(750, 420, '⚠ t − τ, pas t + τ :', { c: C.rose, s: 20, a: 'middle' })}
      ${tx(750, 446, 'M est en retard sur S.', { c: C.rose, s: 20, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'tau', x: R.Tx(0), y: R.oy - 160, width: R.Tx(R.TAU) - R.Tx(0), height: 40, label: 'τ', description: 'Le décalage horizontal entre les deux courbes est le retard τ = SM/v = 0,30 s.', color: C.jaune },
    { id: 'relation', x: 620, y: 300, width: 260, height: 70, label: 'y_M(t) = y_S(t − τ)', description: 'M reproduit le mouvement de S avec le retard τ.', color: C.jaune },
  ],
  highlights: [{ id: 'decalage', cx: R.Tx(0.3), cy: R.oy - 60, radius: 140, label: 'Même forme, décalée de τ' }],
};

/* ───────────── 2. Aspect y(x) ou élongation y(t) (C6) ───────────── */
const A = (() => {
  const p = 'wx-asp', V = 1, TH = 0.4, T1 = 1.1, XM = 0.5;
  const gx = 50, gy = 250, Xg = (x: number) => gx + x / 1.4 * 360, Yg = (v: number) => gy - v * 110;
  const hx = 480, hy = 250, Tt = (t: number) => hx + t / 1.2 * 360, Yt = (v: number) => hy - v * 110;
  const aspect = chemin(u => { const x = u * 1.35; return [Xg(x), Yg(forme((T1 - x / V) / TH))]; }, 220);
  const elong = chemin(u => { const t = u * 1.15; return [Tt(t), Yt(forme((t - XM / V) / TH))]; }, 220);
  return { p, V, TH, T1, XM, gx, gy, Xg, Yg, hx, hy, Tt, Yt, aspect, elong };
})();
export const PHYS_CH1_WX_ASPECT_ELONGATION: ScientificSchema = {
  id: 'phys_ch1_wx_aspect_elongation',
  title: 'Aspect y(x) ou élongation y(t) : même forme, renversée',
  subject: 'physics',
  keywords: ['aspect de la corde', 'élongation', 'y en fonction de x', 'y en fonction de t', 'front', 'lire une courbe', 'photo et film', 'courbe renversée'],
  metadata: META('Lire l’aspect et l’élongation', ['Distinguer y(x) (photo du milieu) et y(t) (mouvement d’un point)', 'Situer le front sur chaque courbe'],
    ['comparer aspect et élongation', 'où est le front sur y(x) et sur y(t)', 'lire l’axe avant de lire une valeur'],
    ['Graphe y(x) à t = 1,1 s, front à droite', 'Graphe y_M(t), front à gauche', 'Comparer les axes', 'Le piège']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'aspect', label: 'L’aspect y(x) : une photo de la corde', delay: 0, svgContent: `${fleches(A.p)}
      ${tx(40, 44, 'Lire une courbe : y(x) ou y(t) ?', { c: C.jaune, s: 26 })}
      ${tx(A.gx, 92, 'Aspect à t = 1,1 s : une PHOTO', { c: C.cyan, s: 21 })}
      ${axes(A.p, A.gx, A.gy, 380, 135, 'x (m)', 'y', [0.5, 1].map(x => [A.Xg(x), String(x).replace('.', ',')] as [number, string]))}
      ${courbe(A.aspect, C.cyan)}
      ${perle(A.p, A.Xg(A.XM), A.gy, 6, 'orange')}${tx(A.Xg(A.XM), A.gy - 14, 'M', { c: C.orange, s: 18, a: 'middle' })}
      ${ligne(A.Xg(1.1) + 54, A.Yg(1) + 6, A.Xg(1.1) + 8, A.gy - 10, C.jaune, { w: 2, fin: `${A.p}-jaune` })}
      ${tx(A.Xg(1.1) + 28, A.Yg(1) - 8, 'front', { c: C.jaune, s: 19 })}
      ${ligne(A.Xg(0.15), 122, A.Xg(0.5), 122, C.jaune, { w: 2.2, fin: `${A.p}-jaune` })}${tx(A.Xg(0.55), 128, 'propagation', { c: C.jaune, s: 17 })}` },
    { id: 'elongation', label: 'L’élongation y_M(t) : le film d’un point', delay: 700, svgContent: `
      ${tx(A.hx, 92, `Élongation de M (x = 0,5 m) : un FILM`, { c: C.orange, s: 21 })}
      ${axes(A.p, A.hx, A.hy, 380, 135, 't (s)', `y${sub('M')}`, [0.5, 1].map(t => [A.Tt(t), String(t).replace('.', ',')] as [number, string]))}
      ${courbe(A.elong, C.orange)}
      ${ligne(A.Tt(0.5) - 50, A.Yt(1) + 6, A.Tt(0.5) - 6, A.hy - 10, C.jaune, { w: 2, fin: `${A.p}-jaune` })}
      ${tx(A.Tt(0.5) - 56, A.Yt(1) - 8, 'front', { c: C.jaune, s: 19, a: 'end' })}` },
    { id: 'comparer', label: 'Comparer', delay: 1400, svgContent: `
      ${tx(50, 330, 'y(x) : axe en mètres ; le front est du côté où va l’onde.', { s: 20 })}
      ${tx(50, 364, 'y(t) : axe en secondes ; le front est ce qui arrive en premier (à gauche).', { s: 20 })}
      ${tx(50, 410, 'Même forme, renversée : la montée raide est devant sur la photo, au début sur le film.', { c: C.vert, s: 20 })}` },
    { id: 'piege', label: 'Le piège', delay: 2000, svgContent: `
      ${tx(50, 470, '⚠ Lis l’axe avant de lire une valeur : sur y(t), une « longueur » est une durée (θ, τ).', { c: C.rose, s: 20 })}` },
  ],
  annotations: [
    { id: 'front_x', x: A.Xg(0.95), y: A.Yg(1) - 30, width: 110, height: 140, label: 'front (photo)', description: 'Sur y(x), le front est à droite quand l’onde va vers la droite.', color: C.jaune },
    { id: 'front_t', x: A.Tt(0.4), y: A.Yt(1) - 30, width: 110, height: 140, label: 'front (film)', description: 'Sur y(t), le front est le début de la courbe : à gauche.', color: C.jaune },
  ],
  highlights: [{ id: 'axes', cx: 450, cy: 340, radius: 200, label: 'Lire l’axe d’abord' }],
};

/* ───────────── 3. θ, τ et L = v·θ (C5) ───────────── */
const L5 = (() => {
  const p = 'wx-thl', V = 1, TH = 0.4, T1 = 1.1, XM = 0.5;
  const X = (x: number) => 70 + x * 380, y0 = 175, K = 70;
  const corde = chemin(u => { const x = u * 2; return [X(x), y0 - K * forme((T1 - x / V) / TH)]; }, 260);
  const ox = 70, oy = 430, Tt = (t: number) => ox + t / 1.1 * 420, Yt = (v: number) => oy - v * 90;
  const yM = chemin(u => { const t = u * 1.05; return [Tt(t), Yt(forme((t - XM / V) / TH))]; }, 200);
  return { p, V, TH, T1, XM, X, y0, K, corde, ox, oy, Tt, Yt, yM };
})();
export const PHYS_CH1_WX_THETA_TAU_LONGUEUR: ScientificSchema = {
  id: 'phys_ch1_wx_theta_tau_longueur',
  title: 'Durée θ, retard τ et longueur L = v·θ : ne pas les confondre',
  subject: 'physics',
  keywords: ['durée θ', 'longueur de la perturbation', 'L = v·θ', 'retard τ', 'theta', 'confusion θ et τ', 'longueur L', 'perturbation'],
  metadata: META('Durée et longueur de la perturbation', ['Relier L = v·θ', 'Distinguer θ (durée du passage) et τ (retard)'],
    ['différence entre θ et τ', 'calculer la longueur de la perturbation', 'où lire θ et τ sur y_M(t)'],
    ['Photo de la corde, cote L', 'y_M(t) : cote τ puis cote θ', 'Définitions', 'Calcul de L et piège']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'photo', label: 'La longueur L sur la photo', delay: 0, svgContent: `${fleches(L5.p)}
      ${tx(40, 44, 'θ, τ et L : trois grandeurs différentes', { c: C.jaune, s: 26 })}
      ${tx(70, 86, 'Photo à t = 1,1 s (v = 1 m/s, θ = 0,4 s)', { c: C.faible, s: 18 })}
      ${cordePeinte(L5.p, L5.corde)}
      ${perle(L5.p, L5.X(L5.XM), L5.y0, 6, 'orange')}${tx(L5.X(L5.XM), L5.y0 + 30, 'M', { c: C.orange, s: 20, a: 'middle' })}
      ${tx(L5.X(0), L5.y0 + 30, 'S', { c: C.cyan, s: 20, a: 'middle' })}
      ${ligne(L5.X(0.7), L5.y0 + 6, L5.X(0.7), L5.y0 + 40, C.jaune, { w: 1.4, dash: '4 4' })}${ligne(L5.X(1.1), L5.y0 + 6, L5.X(1.1), L5.y0 + 40, C.jaune, { w: 1.4, dash: '4 4' })}
      ${cote(L5.X(0.7), L5.y0 + 40, L5.X(1.1), 'L', C.jaune, L5.p, true, 22)}
      ${tx(L5.X(1.1) + 8, L5.y0 - 8, 'front', { c: C.faible, s: 17 })}${tx(L5.X(0.7) - 8, L5.y0 - 8, 'queue', { c: C.faible, s: 17, a: 'end' })}` },
    { id: 'film', label: 'τ et θ sur y_M(t)', delay: 700, svgContent: `
      ${tx(70, 300, `Le point M : y${sub('M')}(t)`, { c: C.orange, s: 20 })}
      ${axes(L5.p, L5.ox, L5.oy, 450, 110, 't (s)', '', [0.5, 0.9].map(t => [L5.Tt(t), String(t).replace('.', ',')] as [number, string]))}
      ${courbe(L5.yM, C.orange)}
      ${cote(L5.Tt(0), L5.oy - 104, L5.Tt(0.5), 'τ : M attend', C.cyan, L5.p, false, 18)}
      ${cote(L5.Tt(0.5), L5.oy + 44, L5.Tt(0.9), 'θ : M bouge', C.jaune, L5.p, true, 18)}` },
    { id: 'definitions', label: 'Définitions', delay: 1400, svgContent: `
      ${tx(580, 300, 'θ : durée de la perturbation', { c: C.jaune, s: 19 })}
      ${tx(580, 324, '(fixée par la source)', { c: C.faible, s: 17 })}
      ${tx(580, 362, 'τ =', { c: C.cyan, s: 19 })}${frac(632, 362, 'SM', 'v', C.cyan, 19)}${tx(656, 362, ': retard de M', { c: C.cyan, s: 19 })}
      ${tx(580, 384, '(dépend de la distance SM)', { c: C.faible, s: 17 })}` },
    { id: 'calcul', label: 'L = v·θ et le piège', delay: 2000, svgContent: `
      <rect x="575" y="404" width="300" height="46" rx="12" fill="rgba(74,222,128,.08)" stroke="${C.vert}" stroke-width="2"/>
      ${tx(725, 435, 'L = v · θ = 1 × 0,4 = 0,40 m', { c: C.vert, s: 20, a: 'middle' })}
      ${tx(580, 484, '⚠ L n’est pas SM, θ n’est pas τ.', { c: C.rose, s: 19 })}` },
  ],
  annotations: [
    { id: 'L', x: L5.X(0.7), y: L5.y0 + 20, width: L5.X(1.1) - L5.X(0.7), height: 50, label: 'L', description: 'Longueur de la perturbation sur la corde : L = v·θ = 0,40 m.', color: C.jaune },
    { id: 'theta', x: L5.Tt(0.5), y: L5.oy + 20, width: L5.Tt(0.9) - L5.Tt(0.5), height: 50, label: 'θ', description: 'Durée pendant laquelle M bouge : θ = 0,4 s.', color: C.jaune },
  ],
  highlights: [{ id: 'confusion', cx: 725, cy: 400, radius: 150, label: 'θ ≠ τ, L ≠ SM' }],
};

/* ───────────── 4. Lire τ sur un oscillogramme (C7) ───────────── */
const O4 = (() => {
  const p = 'wx-osc', SH = 1, D = 1.02, V = 340, TAU = D / V * 1000, N = 3;   // ms/div ; m ; m/s ; 3 ms ; 3 div
  const ox = 50, oy = 110, dx = 48, dy = 40, W = 10 * dx, H = 6 * dy;
  const sig = (t: number, t0: number, a: number) => { const u = t - t0; return u < 0 ? 0 : a * (u / 0.6) * Math.exp(1 - u / 0.6) * Math.sin(2 * Math.PI * 2 * u); };
  const v1 = chemin(u => { const t = u * 10; return [ox + t * dx, oy + 1.5 * dy - 26 * sig(t, 1, 1)]; }, 400);
  const v2 = chemin(u => { const t = u * 10; return [ox + t * dx, oy + 4.5 * dy - 26 * sig(t, 1 + TAU / SH, 0.65)]; }, 400);
  let grille = '';
  for (let i = 1; i < 10; i++) grille += ligne(ox + i * dx, oy, ox + i * dx, oy + H, 'rgba(134,239,172,.22)', { w: 1 });
  for (let j = 1; j < 6; j++) grille += ligne(ox, oy + j * dy, ox + W, oy + j * dy, 'rgba(134,239,172,.22)', { w: 1 });
  return { p, SH, D, V, TAU, N, ox, oy, dx, dy, W, H, v1, v2, grille };
})();
export const PHYS_CH1_WX_OSCILLO_LECTURE: ScientificSchema = {
  id: 'phys_ch1_wx_oscillo_lecture',
  title: 'Lire le retard τ sur un oscillogramme : début avec début',
  subject: 'physics',
  keywords: ['oscilloscope', 'oscillogramme', 'divisions', 'sensibilité horizontale', 'deux micros', 'retard τ', 'célérité du son', 'ms/div', 'début du signal'],
  metadata: META('Mesurer la célérité du son', ['Lire τ = n × sensibilité', 'Comparer les débuts des signaux', 'Calculer v = d/τ'],
    ['lire un retard sur l’oscilloscope', 'compter les divisions entre deux signaux', 'calculer la célérité du son'],
    ['Écran et deux voies', 'Lignes des deux débuts', 'Compter les divisions', 'τ puis v']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'ecran', label: 'L’oscillogramme', delay: 0, svgContent: `${fleches(O4.p)}
      ${tx(40, 44, 'Lire τ sur l’oscilloscope : début avec début', { c: C.jaune, s: 26 })}
      <defs><radialGradient id="${O4.p}-ecr" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#12382a"/><stop offset="1" stop-color="#06180f"/></radialGradient>
      <linearGradient id="${O4.p}-boit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7480"/><stop offset=".5" stop-color="#3b434c"/><stop offset="1" stop-color="#22282e"/></linearGradient></defs>
      <rect x="${O4.ox - 10 + 5}" y="${O4.oy - 10 + 7}" width="${O4.W + 20}" height="${O4.H + 20}" rx="11" fill="rgba(0,0,0,.35)"/>
      <rect x="${O4.ox - 10}" y="${O4.oy - 10}" width="${O4.W + 20}" height="${O4.H + 20}" rx="11" fill="url(#${O4.p}-boit)"/>
      <rect x="${O4.ox}" y="${O4.oy}" width="${O4.W}" height="${O4.H}" rx="5" fill="url(#${O4.p}-ecr)"/>
      ${O4.grille}
      ${courbe(O4.v1, C.cyan, 2.4)}${courbe(O4.v2, C.orange, 2.4)}
      ${tx(O4.ox + O4.W - 8, O4.oy + 26, 'voie 1 : M₁', { c: C.cyan, s: 17, a: 'end' })}
      ${tx(O4.ox + O4.W - 8, O4.oy + 3 * O4.dy + 26, 'voie 2 : M₂', { c: C.orange, s: 17, a: 'end' })}
      ${tx(590, 120, 'Sensibilité horizontale :', { s: 19 })}${tx(590, 146, '1 ms/div ; d = M₁M₂ = 1,02 m', { s: 19 })}` },
    { id: 'debuts', label: 'Les deux débuts', delay: 600, svgContent: `
      ${ligne(O4.ox + O4.dx, O4.oy + 20, O4.ox + O4.dx, O4.oy + O4.H + 8, C.jaune, { w: 1.8, dash: '5 4' })}
      ${ligne(O4.ox + 4 * O4.dx, O4.oy + 3 * O4.dy + 20, O4.ox + 4 * O4.dx, O4.oy + O4.H + 8, C.jaune, { w: 1.8, dash: '5 4' })}
      ${tx(O4.ox + O4.dx - 6, O4.oy + 1.5 * O4.dy - 10, 'début', { c: C.jaune, s: 16, a: 'end' })}
      ${tx(O4.ox + 4 * O4.dx - 6, O4.oy + 4.5 * O4.dy - 10, 'début', { c: C.jaune, s: 16, a: 'end' })}` },
    { id: 'compter', label: 'Compter les divisions', delay: 1200, svgContent: `
      ${[1, 2, 3].map(k => `<rect x="${O4.ox + k * O4.dx + 1}" y="${O4.oy + 1}" width="${O4.dx - 2}" height="${O4.H - 2}" fill="rgba(250,204,21,.13)"/>${tx(O4.ox + (k + 0.5) * O4.dx, O4.oy + O4.H + 30, String(k), { c: C.jaune, s: 21, a: 'middle' })}`).join('')}
      ${cote(O4.ox + O4.dx, O4.oy + O4.H + 46, O4.ox + 4 * O4.dx, '3 divisions', C.jaune, O4.p, true, 20)}` },
    { id: 'calcul', label: 'τ puis v', delay: 1800, svgContent: `
      ${tx(590, 210, 'τ = 3 div × 1 ms/div', { s: 21 })}
      ${tx(590, 244, 'τ = 3 ms = 3 × 10⁻³ s', { c: C.vert, s: 21 })}
      ${tx(590, 306, 'v =', { s: 22 })}${frac(645, 306, 'd', 'τ', C.ink, 22)}${tx(664, 306, '=', { s: 22 })}${frac(730, 306, '1,02', '3 × 10⁻³', C.ink, 22, 100)}
      ${tx(590, 364, 'v = 340 m/s', { c: C.vert, s: 24 })}
      ${tx(590, 430, '⚠ Début avec début,', { c: C.rose, s: 19 })}${tx(590, 456, 'pas sommet avec sommet.', { c: C.rose, s: 19 })}` },
  ],
  annotations: [
    { id: 'divisions', x: O4.ox + O4.dx, y: O4.oy, width: 3 * O4.dx, height: O4.H, label: '3 divisions', description: 'Entre le début du signal de M₁ et celui de M₂ : 3 divisions de 1 ms.', color: C.jaune },
  ],
  highlights: [{ id: 'debut', cx: O4.ox + 2.5 * O4.dx, cy: O4.oy + O4.H / 2, radius: 120, label: 'Début avec début' }],
};

/* ───────────── 5. L'écho : aller et retour (C8) ───────────── */
const E5 = { p: 'wx-eco' };
export const PHYS_CH1_WX_ECHO_ALLER_RETOUR: ScientificSchema = {
  id: 'phys_ch1_wx_echo_aller_retour',
  title: 'L’écho : l’onde fait l’aller et le retour, 2d = v·τ',
  subject: 'physics',
  keywords: ['écho', 'sonar', 'ultrasons', 'aller-retour', '2d = v·τ', 'd = v·τ/2', 'réflexion', 'profondeur', 'distance obstacle'],
  metadata: META('Exploiter un écho', ['Écrire 2d = v·τ', 'Calculer d = v·τ/2'],
    ['expliquer pourquoi on divise par 2', 'calculer une profondeur au sonar', 'le piège de l’écho'],
    ['Émetteur-récepteur et obstacle', 'Flèche aller (d) et flèche retour (d)', '2d = v·τ', 'Application et piège']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'Émetteur-récepteur et obstacle', delay: 0, svgContent: `${fleches(E5.p)}
      ${tx(40, 44, 'L’écho : l’onde fait l’aller ET le retour', { c: C.jaune, s: 26 })}
      <defs><linearGradient id="${E5.p}-hp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7280"/><stop offset=".5" stop-color="#374151"/><stop offset="1" stop-color="#111827"/></linearGradient>
      <linearGradient id="${E5.p}-pav" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ca3af"/><stop offset="1" stop-color="#374151"/></linearGradient>
      <linearGradient id="${E5.p}-roc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d6c3a0"/><stop offset=".25" stop-color="#a88a62"/><stop offset="1" stop-color="#5b4630"/></linearGradient></defs>
      <rect x="66" y="128" width="30" height="54" rx="6" fill="rgba(0,0,0,.3)"/><rect x="60" y="120" width="30" height="54" rx="6" fill="url(#${E5.p}-hp)"/>
      <path d="M90 134 L112 120 L112 174 L90 160 Z" fill="url(#${E5.p}-pav)"/>
      ${tx(86, 206, 'émetteur', { s: 18, a: 'middle' })}${tx(86, 228, 'et récepteur', { s: 18, a: 'middle' })}
      <rect x="760" y="100" width="70" height="180" fill="rgba(0,0,0,.3)" transform="translate(6 8)"/>
      <path d="M752 108 L780 98 L822 104 L822 280 L752 280 Z" fill="url(#${E5.p}-roc)"/>
      ${tx(787, 304, 'obstacle', { s: 18, a: 'middle' })}
      ${ligne(40, 280, 860, 280, C.faible, { w: 1.6 })}` },
    { id: 'chemin', label: 'Aller d, retour d', delay: 700, svgContent: `
      ${ligne(120, 132, 744, 132, C.jaune, { w: 3, fin: `${E5.p}-jaune` })}${tx(430, 120, 'aller : d', { c: C.jaune, s: 22, a: 'middle' })}
      ${ligne(744, 168, 120, 168, C.orange, { w: 3, fin: `${E5.p}-orange` })}${tx(430, 196, 'retour : d', { c: C.orange, s: 22, a: 'middle' })}
      ${cote(120, 250, 752, 'd', C.ink, E5.p, false, 22)}` },
    { id: 'relation', label: '2d = v·τ', delay: 1400, svgContent: `
      ${tx(60, 350, 'Pendant τ (entre l’émission et l’écho), l’onde parcourt 2d :', { s: 21 })}
      ${tx(60, 398, '2d = v · τ', { c: C.jaune, s: 26 })}
      ${tx(240, 398, 'donc', { s: 22 })}${tx(310, 398, 'd =', { c: C.jaune, s: 26 })}${frac(386, 398, 'v · τ', '2', C.jaune, 26)}` },
    { id: 'application', label: 'Application et piège', delay: 2000, svgContent: `
      ${tx(480, 398, 'Sonar : v = 1500 m/s ; τ = 40 ms', { s: 20 })}
      ${tx(60, 470, 'd =', { c: C.vert, s: 24 })}${frac(150, 470, '1500 × 0,040', '2', C.vert, 24, 150)}${tx(232, 470, '= 30 m', { c: C.vert, s: 24 })}
      ${tx(480, 450, '⚠ d = v · τ = 60 m : faux,', { c: C.rose, s: 20 })}${tx(480, 476, 'on a oublié le retour.', { c: C.rose, s: 20 })}` },
  ],
  annotations: [
    { id: 'aller_retour', x: 120, y: 110, width: 630, height: 100, label: '2d', description: 'L’onde va jusqu’à l’obstacle (d) puis revient (d) : elle parcourt 2d pendant τ.', color: C.jaune },
  ],
  highlights: [{ id: 'formule', cx: 300, cy: 390, radius: 160, label: 'd = v·τ/2' }],
};

/* ───────────── 6. La célérité : v = d/Δt, et ce dont elle dépend (C3) ───────────── */
const V6 = (() => {
  const p = 'wx-cel', V = 2, TH = 0.25;
  const X = (x: number) => 60 + x * 300;                          // 0 → 1,4 m
  const photo = (t: number, y0: number, k = 46) => chemin(u => { const x = u * 1.4; return [X(x), y0 - k * forme((t - x / V) / TH)]; }, 220);
  const ya = 140, yb = 250;
  const p1 = photo(0.15, ya), p2 = photo(0.55, yb);
  // droite : deux cordes identiques, deux amplitudes, même instant → fronts au même endroit
  const Xr = (x: number) => 560 + x * 280;
  const amp = (k: number, y0: number) => chemin(u => { const x = u * 1.1; return [Xr(x), y0 - k * forme((0.45 - x / V) / TH)]; }, 200);
  return { p, X, ya, yb, p1, p2, Xr, a1: amp(26, 150), a2: amp(62, 260) };
})();
export const PHYS_CH1_WX_CELERITE_METHODE: ScientificSchema = {
  id: 'phys_ch1_wx_celerite_methode',
  title: 'La célérité v = d/Δt : deux photos, des unités SI, et elle ne dépend pas de l’amplitude',
  subject: 'physics',
  keywords: ['célérité', 'v = d/Δt', 'vitesse de propagation', 'deux photos', 'front', 'unités', 'conversion', 'amplitude', 'dépend du milieu'],
  metadata: META('La célérité', ['Calculer v = d/Δt en unités SI', 'Savoir que v dépend du milieu, pas de l’amplitude'],
    ['calculer une célérité à partir de deux photos', 'la célérité dépend-elle de l’amplitude', 'convertir cm et ms'],
    ['Deux photos, fronts repérés', 'd et Δt', 'v = d/Δt', 'Amplitudes différentes, même célérité']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'photos', label: 'Deux photos de la corde', delay: 0, svgContent: `${fleches(V6.p)}
      ${tx(40, 50, 'La célérité : v =', { c: C.jaune, s: 26 })}${frac(232, 50, 'd', 'Δt', C.jaune, 26)}
      ${tx(60, 84, 'photo 1 : t₁ = 0,15 s', { s: 18 })}${cordePeinte(V6.p, V6.p1)}
      ${tx(60, 194, 'photo 2 : t₂ = 0,55 s', { s: 18 })}${cordePeinte(V6.p + 'b', V6.p2)}
      ${ligne(V6.X(0.3), V6.ya - 50, V6.X(0.3), V6.yb + 14, C.jaune, { w: 1.6, dash: '5 4' })}
      ${ligne(V6.X(1.1), V6.yb - 50, V6.X(1.1), V6.yb + 14, C.jaune, { w: 1.6, dash: '5 4' })}
      ${tx(V6.X(0.3) + 6, V6.ya + 22, 'front', { c: C.jaune, s: 16 })}${tx(V6.X(1.1) + 6, V6.yb + 22, 'front', { c: C.jaune, s: 16 })}` },
    { id: 'mesure', label: 'd et Δt', delay: 700, svgContent: `
      ${cote(V6.X(0.3), V6.yb + 44, V6.X(1.1), 'd = 1,10 − 0,30 = 0,80 m', C.ink, V6.p, true, 19)}
      ${tx(60, 350, 'Δt = t₂ − t₁ = 0,55 − 0,15 = 0,40 s', { s: 20 })}` },
    { id: 'calcul', label: 'v = d/Δt', delay: 1300, svgContent: `
      ${tx(60, 410, 'v =', { s: 24 })}${frac(118, 410, 'd', 'Δt', C.ink, 24)}${tx(142, 410, '=', { s: 24 })}${frac(196, 410, '0,80', '0,40', C.ink, 24)}${tx(240, 410, '= 2 m/s', { c: C.vert, s: 24 })}
      ${tx(60, 474, '⚠ En SI : 20 cm = 0,20 m ; 5 ms = 0,005 s.', { c: C.rose, s: 19 })}` },
    { id: 'amplitude', label: 'Elle ne dépend pas de l’amplitude', delay: 1900, svgContent: `
      ${ligne(520, 70, 520, 480, C.faible, { w: 1.2, dash: '3 6' })}
      ${tx(550, 84, 'Même corde, même instant :', { s: 19 })}
      ${cordePeinte(V6.p + 'c', V6.a1)}${cordePeinte(V6.p + 'd', V6.a2)}
      ${tx(Math.round(V6.Xr(0)), 178, 'petite amplitude', { c: C.faible, s: 16 })}${tx(Math.round(V6.Xr(0)), 288, 'grande amplitude', { c: C.faible, s: 16 })}
      ${ligne(V6.Xr(0.9), 100, V6.Xr(0.9), 280, C.jaune, { w: 1.6, dash: '5 4' })}
      ${tx(V6.Xr(0.9), 312, 'fronts au même endroit', { c: C.jaune, s: 17, a: 'middle' })}
      ${tx(550, 360, 'v dépend du milieu :', { c: C.vert, s: 20 })}
      ${tx(550, 388, 'tension et nature de la corde,', { c: C.vert, s: 19 })}
      ${tx(550, 414, 'température de l’air…', { c: C.vert, s: 19 })}
      ${tx(550, 452, '⚠ Pas de l’amplitude, ni de', { c: C.rose, s: 19 })}${tx(550, 478, 'la force de la frappe.', { c: C.rose, s: 19 })}` },
  ],
  annotations: [
    { id: 'd', x: V6.X(0.3), y: V6.yb + 30, width: V6.X(1.1) - V6.X(0.3), height: 40, label: 'd', description: 'Distance parcourue par le front entre les deux photos.', color: C.ink },
    { id: 'amplitude', x: 540, y: 70, width: 340, height: 250, label: 'amplitude', description: 'Deux amplitudes différentes, même célérité : les fronts sont au même endroit au même instant.', color: C.jaune },
  ],
  highlights: [{ id: 'formule', cx: 160, cy: 400, radius: 130, label: 'v = d/Δt' }],
};
