import type { ScientificSchema } from './types';
import { pencilDefs } from './pencilPalette';
import { defsPeinture, urne, boule, placeDansUrne, de, pieceLancee, carte } from './peintureSvg';
import { M, craie, seTrace, repere, axes, asymptote, courbe, courbeQuiSeTrace, pointQuiFile, tangenteQuiGlisse, pointQuiParcourt, apparait } from './mathsAnimeSvg';

// ═══════════════════════════════════════════════════════════════
// MATH — Limites et continuité
// ═══════════════════════════════════════════════════════════════

/**
 * Limites MONTRÉES (05/12/2026) : trois courbes EXACTES qui se tracent, et des points qui filent.
 * f(x) = x/(x−1) : le point monte le long de x = 1 (x → 1⁺), un autre file vers y = 1 (x → +∞).
 * g(x) = x + 1/x : l'écart vertical entre la courbe et y = x fond quand x grandit (asymptote oblique).
 * h(x) = sin(x)/x, coincée entre −1/x et 1/x : elle tend vers 0 (gendarmes).
 */
const LIM = 'math-lim';
const limF = (x: number) => x / (x - 1);
const limG = (x: number) => x + 1 / x;
const limH = (x: number) => Math.sin(x) / x;
const limR1 = repere(40, 70, 230, 220, -1.5, 5, -2.5, 5);
const limR2 = repere(320, 70, 230, 220, -0.5, 5, -0.5, 5.5);
const limR3 = repere(600, 70, 230, 220, 0, 20, -1, 1.1);
const limEcart = (() => {
  const R = limR2, n = 40, T = 6;
  const xs = Array.from({ length: n + 1 }, (_, k) => 0.55 + 4.3 * (k / n)).concat([4.85, 4.85, 4.85, 4.85]);
  const v = (fn: (x: number) => number) => xs.map(x => fn(x).toFixed(1)).join(';');
  return `<line x1="${R.X(xs[0]).toFixed(1)}" y1="${R.Y(xs[0]).toFixed(1)}" x2="${R.X(xs[0]).toFixed(1)}" y2="${R.Y(limG(xs[0])).toFixed(1)}" stroke="${M.point}" stroke-width="4">
    <animate attributeName="x1" values="${v(R.X)}" dur="${T}s" repeatCount="indefinite"/><animate attributeName="x2" values="${v(R.X)}" dur="${T}s" repeatCount="indefinite"/>
    <animate attributeName="y1" values="${v(x => R.Y(x))}" dur="${T}s" repeatCount="indefinite"/><animate attributeName="y2" values="${v(x => R.Y(limG(x)))}" dur="${T}s" repeatCount="indefinite"/></line>
    <circle cx="${R.X(xs[0]).toFixed(1)}" cy="${R.Y(limG(xs[0])).toFixed(1)}" r="7.5" fill="${M.point}" stroke="#0f172a" stroke-width="1.5"><animate attributeName="cx" values="${v(R.X)}" dur="${T}s" repeatCount="indefinite"/><animate attributeName="cy" values="${v(x => R.Y(limG(x)))}" dur="${T}s" repeatCount="indefinite"/></circle>`;
})();

export const math_limites: ScientificSchema = {
  id: 'math_limites',
  title: 'Limites et continuité — asymptotes, gendarmes',
  subject: 'math',
  keywords: ['limite', 'continuité', 'asymptote', 'infini', 'indétermination', 'théorème', 'نهاية', 'دالة', 'استمرارية', 'asymptote oblique', 'gendarmes', 'croissances comparées'],
  category: 'graph',
  viewBox: '0 0 850 480',
  layers: [
    { id: 'asymptotes', label: 'Asymptotes', delay: 0, svgContent: `${pencilDefs(LIM)}
      ${axes(limR1, LIM, { gx: [3], gy: [3] })}
      ${asymptote(limR1, { x: 1 })}${asymptote(limR1, { y: 1 })}
      ${courbeQuiSeTrace(limR1, limF, -1.5, 0.97, { trace: 1.2, tient: 9.8 })}${courbeQuiSeTrace(limR1, limF, 1.03, 5, { trace: 1.6, debut: 1.2, tient: 8.2 })}
      ${pointQuiFile(limR1, limF, 2.6, 1.06, { duree: 3.5, tient: 1, loi: u => 1 - Math.pow(1 - u, 0.6) })}
      ${pointQuiFile(limR1, limF, 1.6, 5, { duree: 4.5, tient: 1, couleur: M.positif })}
      ${craie(limR1.X(1) - 8, 96, 'x = 1', { couleur: M.asymptote, taille: 17, ancre: 'end' })}${craie(limR1.X(-1.4), limR1.Y(1) - 8, 'y = 1', { couleur: M.asymptote, taille: 17 })}
      ${craie(155, 40, 'f(x) = x/(x−1)', { couleur: M.courbe, taille: 19, ancre: 'middle' })}
      ${craie(40, 318, 'x→1⁺ : f(x)→+∞', { couleur: M.point, taille: 17 })}
      ${craie(40, 342, 'x→+∞ : f(x)→1', { couleur: M.positif, taille: 17 })}` },
    { id: 'oblique', label: 'Asymptote oblique', delay: 500, svgContent: `
      ${axes(limR2, LIM, { gx: [1, 3], gy: [1, 3] })}
      ${asymptote(limR2, { a: 1, b: 0 })}
      ${courbeQuiSeTrace(limR2, limG, 0.05, 5, { trace: 2, tient: 9 })}${limEcart}
      ${craie(482, 192, 'y = x', { couleur: M.asymptote, taille: 18 })}
      ${craie(435, 40, 'g(x) = x + 1/x', { couleur: M.courbe, taille: 19, ancre: 'middle' })}
      ${craie(320, 318, 'g(x) − x → 0', { couleur: M.point, taille: 17 })}
      ${craie(320, 342, 'quand x → +∞', { couleur: M.faible, taille: 17 })}` },
    { id: 'gendarmes', label: 'Gendarmes', delay: 1000, svgContent: `
      ${axes(limR3, LIM, { gx: [5, 10, 15], gy: [1] })}
      ${courbe(limR3, x => 1 / x, 0.95, 20, { couleur: M.courbe2, largeur: 2.6, pointille: '7 5' })}${courbe(limR3, x => -1 / x, 0.95, 20, { couleur: M.courbe2, largeur: 2.6, pointille: '7 5' })}
      ${courbeQuiSeTrace(limR3, limH, 0.3, 20, { trace: 2.6, tient: 8.4, n: 400 })}
      ${pointQuiFile(limR3, limH, 1, 20, { duree: 6, tient: 1, n: 120 })}
      ${craie(715, 40, 'h(x) = sin x / x', { couleur: M.courbe, taille: 19, ancre: 'middle' })}
      ${craie(600, 318, '−1/x ≤ h(x) ≤ 1/x', { couleur: M.courbe2, taille: 17 })}
      ${craie(600, 342, '⇒ h(x) → 0 (x→+∞)', { couleur: M.point, taille: 17 })}` },
    { id: 'regles', label: 'Formes et théorèmes', delay: 1500, svgContent: `
      <line x1="30" y1="368" x2="820" y2="368" stroke="${M.faible}" stroke-width="1.5" stroke-dasharray="4 6"/>
      ${craie(40, 402, 'F.I. : ∞ − ∞ ; 0 × ∞ ; ∞/∞ ; 0/0', { couleur: M.negatif, taille: 19 })}
      ${craie(40, 438, 'x→+∞ : eˣ/xⁿ → +∞ ; ln x / x → 0 ; xⁿe⁻ˣ → 0', { taille: 18 })}
      ${craie(40, 472, 'f continue en a ⟺ lim f(x) = f(a) (x→a)', { couleur: M.positif, taille: 18 })}
      ${craie(560, 402, 'f(x)→L : y = L', { couleur: M.asymptote, taille: 18 })}
      ${craie(560, 438, 'f(x)→±∞ en a : x = a', { couleur: M.asymptote, taille: 18 })}` },
  ],
  annotations: [
    { id: 'a1', x: 25, y: 20, width: 265, height: 330, label: 'Asymptotes', description: 'Quand x tend vers 1 par la droite, f(x) devient infiniment grand : la droite x = 1 est asymptote verticale. Quand x tend vers plus l’infini, f(x) tend vers 1 : la droite y = 1 est asymptote horizontale.', color: M.courbe },
    { id: 'a2', x: 305, y: 20, width: 265, height: 330, label: 'Asymptote oblique', description: 'g(x) moins x tend vers 0 quand x tend vers plus l’infini : l’écart vertical fond, la droite y = x est asymptote oblique.', color: M.point },
    { id: 'a3', x: 585, y: 20, width: 255, height: 330, label: 'Gendarmes', description: 'h est coincée entre moins un sur x et un sur x, qui tendent toutes deux vers 0 : h tend aussi vers 0.', color: M.courbe2 },
    { id: 'a4', x: 25, y: 375, width: 800, height: 105, label: 'Formes indéterminées', description: 'Les quatre formes indéterminées demandent une transformation : factoriser, terme dominant, même dénominateur ou conjugué. Les croissances comparées donnent les limites des quotients d’exponentielle, de puissance et de logarithme.', color: M.negatif },
  ],
  highlights: [{ id: 'av', cx: 125, cy: 120, radius: 70, label: 'x → 1⁺' }],
};

// ═══════════════════════════════════════════════════════════════
// MATH — Dérivation et étude de fonctions
// ═══════════════════════════════════════════════════════════════

/**
 * Dérivation CONSTRUITE (05/12/2026) : la courbe EXACTE de f(x) = x³ − 3x se trace ; la tangente glisse le long de la
 * courbe avec sa pente exacte f'(x) ; en dessous, le point (x, f'(x)) de la courbe de f' suit la même abscisse :
 * il est au-dessus de l'axe quand la tangente monte, dessous quand elle descend, sur l'axe aux extremums (x = ±1).
 */
const DER = 'math-der';
const derF = (x: number) => x * x * x - 3 * x;
const derFp = (x: number) => 3 * x * x - 3;
const derR = repere(50, 50, 370, 230, -2.3, 2.3, -3.6, 3.6);
const derRp = repere(50, 330, 370, 140, -2.3, 2.3, -3.5, 8.5);
const DER_T = 9, DER_A = -1.9, DER_B = 1.9, DER_N = 64;
const derSuivi = (() => {
  const xs = Array.from({ length: DER_N + 1 }, (_, k) => DER_A + (DER_B - DER_A) * (1 - Math.cos(2 * Math.PI * k / DER_N)) / 2);
  const v = (fn: (x: number) => number) => xs.map(x => fn(x).toFixed(1)).join(';');
  const an = (att: string, fn: (x: number) => number) => `<animate attributeName="${att}" values="${v(fn)}" dur="${DER_T}s" repeatCount="indefinite"/>`;
  const X = (x: number) => derR.X(x);
  return `<line x1="${X(xs[0]).toFixed(1)}" y1="${derR.Y(derF(xs[0])).toFixed(1)}" x2="${X(xs[0]).toFixed(1)}" y2="${derRp.Y(derFp(xs[0])).toFixed(1)}" stroke="${M.faible}" stroke-width="1.8" stroke-dasharray="5 5">${an('x1', X)}${an('x2', X)}${an('y1', x => derR.Y(derF(x)))}${an('y2', x => derRp.Y(derFp(x)))}</line>`
    + `<circle cx="${X(xs[0]).toFixed(1)}" cy="${derRp.Y(derFp(xs[0])).toFixed(1)}" r="7.5" fill="${M.tangente}" stroke="#0f172a" stroke-width="1.5">${an('cx', X)}${an('cy', x => derRp.Y(derFp(x)))}</circle>`;
})();
const derSigne = (() => { // le signe de f' sur l'axe : vert puis rouge puis vert
  const y = derRp.Y(0).toFixed(1), X = (x: number) => derRp.X(x).toFixed(1);
  return `<line x1="${X(-2.3)}" y1="${y}" x2="${X(-1)}" y2="${y}" stroke="${M.positif}" stroke-width="6" opacity="0.8"/><line x1="${X(-1)}" y1="${y}" x2="${X(1)}" y2="${y}" stroke="${M.negatif}" stroke-width="6" opacity="0.8"/><line x1="${X(1)}" y1="${y}" x2="${X(2.3)}" y2="${y}" stroke="${M.positif}" stroke-width="6" opacity="0.8"/>`;
})();

export const math_derivation: ScientificSchema = {
  id: 'math_derivation',
  title: 'Dérivation — la tangente qui glisse et le signe de f′',
  subject: 'math',
  keywords: ['dérivée', 'dérivation', 'tangente', 'variation', 'tableau', 'extremum', 'مشتقة', 'اشتقاق', 'دراسة دالة', 'pente', 'nombre dérivé', 'signe de la dérivée'],
  category: 'graph',
  viewBox: '0 0 850 500',
  layers: [
    { id: 'courbe', label: 'Courbe et tangente', delay: 0, svgContent: `${pencilDefs(DER)}
      ${axes(derR, DER, { gx: [-1, 1, 2], gy: [-2, 2] })}
      ${courbeQuiSeTrace(derR, derF, -2.3, 2.3, { trace: 2, tient: 9 })}
      ${tangenteQuiGlisse(derR, derF, derFp, DER_A, DER_B, { duree: DER_T, demi: 80, n: DER_N })}
      ${craie(derR.X(-1), derR.Y(2) - 16, 'max', { couleur: M.negatif, taille: 16, ancre: 'middle' })}${craie(derR.X(1), derR.Y(-2) + 28, 'min', { couleur: M.positif, taille: 16, ancre: 'middle' })}
      ${craie(60, 40, 'f(x) = x³ − 3x', { couleur: M.courbe, taille: 19 })}
      ${craie(286, 40, 'pente f′(x)', { couleur: M.tangente, taille: 19 })}` },
    { id: 'derivee', label: 'Signe de f′', delay: 600, svgContent: `
      ${axes(derRp, DER, { gx: [], gy: [], nomY: '', origine: false })}${derSigne}
      ${courbe(derRp, derFp, -2.3, 2.3, { couleur: M.courbe2, largeur: 3 })}
      ${derSuivi}
      ${craie(60, 466, 'f′(x) = 3x² − 3', { couleur: M.courbe2, taille: 18 })}
      ${craie(derRp.X(-1), derRp.Y(0) + 24, '−1', { couleur: M.faible, taille: 16, ancre: 'middle' })}${craie(derRp.X(1), derRp.Y(0) + 24, '1', { couleur: M.faible, taille: 16, ancre: 'middle' })}
      ${craie(derRp.X(-1.75), derRp.Y(0) - 12, '+', { couleur: M.positif, taille: 22, ancre: 'middle' })}${craie(derRp.X(0), derRp.Y(0) - 12, '−', { couleur: M.negatif, taille: 22, ancre: 'middle' })}${craie(derRp.X(1.75), derRp.Y(0) - 12, '+', { couleur: M.positif, taille: 22, ancre: 'middle' })}` },
    { id: 'formules', label: 'Dérivées usuelles', delay: 1100, svgContent: `
      ${craie(462, 66, 'y = f′(a)(x − a) + f(a)', { couleur: M.tangente, taille: 21 })}
      ${['(xⁿ)′ = nxⁿ⁻¹', '(1/x)′ = −1/x²', '(√x)′ = 1/(2√x)', '(eˣ)′ = eˣ', '(ln x)′ = 1/x', '(uv)′ = u′v + uv′'].map((t, i) => craie(462, 112 + 32 * i, t, { taille: 17 })).join('')}
      ${['(sin x)′ = cos x', '(cos x)′ = −sin x', '(tan x)′ = 1 + tan²x', '(uⁿ)′ = nu′uⁿ⁻¹', '(u∘v)′ = v′·u′∘v', '(eᵘ)′ = u′eᵘ'].map((t, i) => craie(660, 112 + 32 * i, t, { taille: 17 })).join('')}
      ${craie(462, 304, '(u/v)′ = (u′v − uv′)/v²', { taille: 17 })}${craie(700, 304, '(ln u)′ = u′/u', { taille: 17 })}` },
    { id: 'etude', label: 'Variations', delay: 1600, svgContent: `
      <line x1="452" y1="328" x2="840" y2="328" stroke="${M.faible}" stroke-width="1.5" stroke-dasharray="4 6"/>
      ${craie(462, 366, 'f′ > 0 ⇒ f ↗', { couleur: M.positif, taille: 20 })}${craie(660, 366, 'f′ < 0 ⇒ f ↘', { couleur: M.negatif, taille: 20 })}
      ${craie(462, 404, 'f′ s’annule et change de signe ⇒ extremum', { couleur: M.point, taille: 17 })}
      ${craie(462, 442, 'f″ > 0 : convexe ∪', { taille: 18 })}${craie(660, 442, 'f″ < 0 : concave ∩', { taille: 18 })}
      ${craie(462, 478, 'f″ s’annule et change de signe ⇒ inflexion', { couleur: M.faible, taille: 17 })}` },
  ],
  annotations: [
    { id: 'a1', x: 40, y: 20, width: 395, height: 290, label: 'Tangente', description: 'En chaque point de la courbe, la pente de la tangente est le nombre dérivé f′(a). La tangente a pour équation y = f′(a)(x − a) + f(a). Aux points d’abscisse −1 et 1, elle est horizontale : f admet un maximum puis un minimum.', color: M.tangente },
    { id: 'a2', x: 40, y: 315, width: 395, height: 175, label: 'Signe de f′', description: 'Le point orange a pour hauteur la pente de la tangente : positive, la fonction croît ; négative, elle décroît.', color: M.courbe2 },
    { id: 'a3', x: 452, y: 40, width: 390, height: 275, label: 'Dérivées usuelles', description: 'Formules de dérivation de base et règles pour dériver sommes, produits, quotients et composées.', color: M.craie },
  ],
  highlights: [{ id: 'extremums', cx: 235, cy: 165, radius: 120, label: 'f′ = 0' }],
};

// ═══════════════════════════════════════════════════════════════
// MATH — Fonctions exp et ln
// ═══════════════════════════════════════════════════════════════

export const math_exp_ln: ScientificSchema = {
  id: 'math_exp_ln',
  title: 'Fonctions exponentielle et logarithme',
  subject: 'math',
  keywords: ['exponentielle', 'logarithme', 'ln', 'exp', 'croissance', 'décroissance', 'أسية', 'لوغاريتم'],
  category: 'comparison',
  viewBox: '0 0 850 480',
  layers: [
    { id: 'title', label: 'Titre', delay: 0, svgContent: `<text x="425" y="35" text-anchor="middle" font-size="22" font-weight="bold" fill="#0f172a" font-family="system-ui">EXPONENTIELLE ET LOGARITHME</text><text x="425" y="55" text-anchor="middle" font-size="13" fill="#64748b" font-family="system-ui">الدالة الأسية واللوغاريتمية</text>` },
    { id: 'exp_graph', label: 'Courbe exp', delay: 300, svgContent: `<rect x="50" y="70" width="370" height="230" rx="10" fill="white" stroke="#2563eb" stroke-width="1.5"/><text x="235" y="92" text-anchor="middle" font-size="14" font-weight="bold" fill="#1d4ed8" font-family="system-ui">f(x) = eˣ</text><line x1="90" y1="270" x2="380" y2="270" stroke="#94a3b8" stroke-width="1"/><line x1="230" y1="100" x2="230" y2="285" stroke="#94a3b8" stroke-width="1"/><path d="M 90 268 Q 140 265, 180 255 Q 220 230, 240 200 Q 260 160, 290 110 Q 310 80, 330 60" fill="none" stroke="#2563eb" stroke-width="3"/><line x1="85" y1="200" x2="380" y2="200" stroke="#16a34a" stroke-width="1" stroke-dasharray="3,3"/><text x="385" y="203" font-size="10" fill="#16a34a" font-family="system-ui">1</text><circle cx="230" cy="200" r="4" fill="#2563eb"/><text x="218" y="195" font-size="10" fill="#2563eb" font-family="system-ui">(0,1)</text><text x="100" y="295" font-size="10" fill="#64748b" font-family="system-ui">AH: y=0 (x→−∞)</text>` },
    { id: 'ln_graph', label: 'Courbe ln', delay: 600, svgContent: `<rect x="460" y="70" width="370" height="230" rx="10" fill="white" stroke="#16a34a" stroke-width="1.5"/><text x="645" y="92" text-anchor="middle" font-size="14" font-weight="bold" fill="#15803d" font-family="system-ui">g(x) = ln(x)</text><line x1="500" y1="270" x2="790" y2="270" stroke="#94a3b8" stroke-width="1"/><line x1="500" y1="100" x2="500" y2="285" stroke="#94a3b8" stroke-width="1"/><path d="M 502 285 Q 510 250, 530 220 Q 560 180, 600 160 Q 660 135, 790 110" fill="none" stroke="#16a34a" stroke-width="3"/><circle cx="570" cy="270" r="4" fill="#16a34a"/><text x="575" y="262" font-size="10" fill="#16a34a" font-family="system-ui">(1,0)</text><text x="505" y="295" font-size="10" fill="#64748b" font-family="system-ui">AV: x=0 (x→0⁺)</text>` },
    { id: 'proprietes', label: 'Propriétés', delay: 900, svgContent: `<rect x="50" y="320" width="370" height="145" rx="12" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/><text x="235" y="345" text-anchor="middle" font-size="14" font-weight="bold" fill="#854d0e" font-family="system-ui">Propriétés de exp</text><text x="70" y="368" font-size="12" fill="#374151" font-family="system-ui">Df = ℝ | eˣ > 0 ∀x</text><text x="70" y="388" font-size="12" fill="#374151" font-family="system-ui">e⁰ = 1 | e¹ = e ≈ 2.718</text><text x="70" y="408" font-size="12" fill="#374151" font-family="system-ui">eᵃ⁺ᵇ = eᵃ×eᵇ | eᵃ⁻ᵇ = eᵃ/eᵇ</text><text x="70" y="428" font-size="12" fill="#374151" font-family="system-ui">(eᵃ)ⁿ = eⁿᵃ</text><text x="70" y="448" font-size="12" fill="#2563eb" font-family="system-ui">(eˣ)' = eˣ | (eᵘ)' = u'eᵘ</text><rect x="460" y="320" width="370" height="145" rx="12" fill="white" stroke="#16a34a" stroke-width="1.5"/><text x="645" y="345" text-anchor="middle" font-size="14" font-weight="bold" fill="#15803d" font-family="system-ui">Propriétés de ln</text><text x="480" y="368" font-size="12" fill="#374151" font-family="system-ui">Df = ]0,+∞[ | ln(1) = 0</text><text x="480" y="388" font-size="12" fill="#374151" font-family="system-ui">ln(e) = 1 | ln(eˣ) = x</text><text x="480" y="408" font-size="12" fill="#374151" font-family="system-ui">ln(ab) = ln a + ln b</text><text x="480" y="428" font-size="12" fill="#374151" font-family="system-ui">ln(a/b) = ln a − ln b</text><text x="480" y="448" font-size="12" fill="#16a34a" font-family="system-ui">(ln x)' = 1/x | (ln u)' = u'/u</text>` },
  ],
  annotations: [
    { id: 'a1', x: 50, y: 70, width: 370, height: 230, label: 'Exponentielle', description: 'eˣ: croissante, strictement positive, dérivée=elle-même. AH y=0.', color: '#2563eb' },
    { id: 'a2', x: 460, y: 70, width: 370, height: 230, label: 'Logarithme', description: 'ln: croissante sur ]0,+∞[. Réciproque de exp. AV x=0.', color: '#16a34a' },
  ],
  highlights: [],
};

// ═══════════════════════════════════════════════════════════════
// MATH — Suites numériques
// ═══════════════════════════════════════════════════════════════

/**
 * Suites CONSTRUITES (05/12/2026) : à gauche, les termes apparaissent l'un après l'autre — arithmétique (points
 * alignés), géométrique q > 1 (elle s'envole), géométrique 0 < q < 1 (elle tend vers 0). À droite, uₙ₊₁ = f(uₙ) avec
 * f(x) = √(2x + 3) : l'escalier se construit sur la courbe EXACTE et la droite y = x, et monte vers ℓ = 3 = f(3).
 */
const SUI = 'math-sui';
const suiR = repere(60, 62, 330, 290, -0.4, 8.6, -0.3, 5);
const suiRf = repere(486, 46, 300, 300, -0.2, 4.4, -0.2, 4.4);
const suiF = (x: number) => Math.sqrt(2 * x + 3);
const suiU = (() => { const U = [0.2]; for (let i = 0; i < 7; i++) U.push(suiF(U[i])); return U; })();
const suiTermes = (() => {
  const series: [string, (n: number) => number][] = [[M.courbe, n => 0.5 + 0.5 * n], [M.courbe2, n => 0.3 * Math.pow(1.4, n)], [M.positif, n => 4 * Math.pow(0.6, n)]];
  let s = '';
  for (let n = 0; n <= 8; n++) for (const [c, u] of series) {
    s += `<circle cx="${suiR.X(n).toFixed(1)}" cy="${suiR.Y(u(n)).toFixed(1)}" r="6.5" fill="${c}" stroke="#0f172a" stroke-width="1.2" opacity="0">${apparait(n, 9, { dur: 9, fin: 4 })}</circle>`;
  }
  return s;
})();
const suiEscalier = (() => {
  const R = suiRf, pts: [number, number][] = [[R.X(suiU[0]), R.Y(0)]];
  for (let i = 0; i < suiU.length - 1; i++) { pts.push([R.X(suiU[i]), R.Y(suiU[i + 1])]); pts.push([R.X(suiU[i + 1]), R.Y(suiU[i + 1])]); }
  return seTrace(pts, { couleur: M.point, largeur: 2.8, trace: 5, tient: 3, debut: 0.5 })
    + pointQuiParcourt(pts, { couleur: M.tangente, r: 7, duree: 5, tient: 3, debut: 0.5, n: 80 });
})();

export const math_suites: ScientificSchema = {
  id: 'math_suites',
  title: 'Suites numériques — terme après terme',
  subject: 'math',
  keywords: ['suite', 'arithmétique', 'géométrique', 'convergence', 'raison', 'terme général', 'somme', 'متتالية', 'حسابية', 'هندسية', 'récurrence', 'point fixe', 'escalier', 'toile d’araignée'],
  category: 'graph',
  viewBox: '0 0 850 480',
  layers: [
    { id: 'termes', label: 'Termes successifs', delay: 0, svgContent: `${pencilDefs(SUI)}
      ${axes(suiR, SUI, { gx: [2, 4, 6, 8], gy: [1, 2, 3, 4], nomX: 'n', nomY: '' })}
      ${suiTermes}
      ${craie(70, 40, 'uₙ = 0,5 + 0,5n', { couleur: M.courbe, taille: 18 })}
      ${craie(250, 40, 'vₙ = 0,3 × 1,4ⁿ', { couleur: M.courbe2, taille: 18 })}
      ${craie(suiR.X(1.4), suiR.Y(3.6), 'wₙ = 4 × 0,6ⁿ', { couleur: M.positif, taille: 18 })}` },
    { id: 'escalier', label: 'Escalier', delay: 600, svgContent: `
      ${axes(suiRf, SUI, { gx: [1, 2, 3, 4], gy: [1, 2, 3, 4] })}
      <line x1="${suiRf.X(-0.2)}" y1="${suiRf.Y(-0.2)}" x2="${suiRf.X(4.4)}" y2="${suiRf.Y(4.4)}" stroke="${M.craie}" stroke-width="2.4"/>
      ${courbeQuiSeTrace(suiRf, suiF, -0.2, 4.4, { trace: 1.5, tient: 7 })}
      ${suiEscalier}
      ${asymptote(suiRf, { x: 3 }, { couleur: M.positif })}
      ${craie(suiRf.X(4.3), suiRf.Y(4.35) - 6, 'y = x', { taille: 17, ancre: 'end' })}
      ${craie(suiRf.X(0.18), suiRf.Y(3.35), 'y = √(2x + 3)', { couleur: M.courbe, taille: 18 })}
      ${['u₀', 'u₁', 'u₂'].map((t, i) => craie(suiRf.X(suiU[i]), suiRf.Y(0) + 42, t, { couleur: M.tangente, taille: 17, ancre: 'middle' })).join('')}
      ${craie(suiRf.X(3) + 8, suiRf.Y(1.2), 'ℓ = f(ℓ) = 3', { couleur: M.positif, taille: 18 })}` },
    { id: 'formules', label: 'Formules', delay: 1200, svgContent: `
      <line x1="30" y1="392" x2="830" y2="392" stroke="${M.faible}" stroke-width="1.5" stroke-dasharray="4 6"/>
      ${craie(40, 424, 'uₙ₊₁ = uₙ + r ; uₙ = u₀ + nr', { couleur: M.courbe, taille: 18 })}
      ${craie(40, 452, 'u₀ + … + uₙ = (n+1)(u₀ + uₙ)/2', { couleur: M.courbe, taille: 17 })}
      ${craie(40, 478, '1 + q + … + qⁿ = (1 − qⁿ⁺¹)/(1 − q)', { couleur: M.courbe2, taille: 17 })}
      ${craie(440, 424, 'vₙ₊₁ = q·vₙ ; vₙ = v₀qⁿ ; |q| < 1 ⇒ qⁿ → 0', { couleur: M.courbe2, taille: 17 })}
      ${craie(440, 452, 'croissante et majorée ⇒ convergente', { couleur: M.positif, taille: 17 })}
      ${craie(440, 478, 'récurrence : P(0) ; P(n) ⇒ P(n+1)', { couleur: M.point, taille: 17 })}` },
  ],
  annotations: [
    { id: 'a1', x: 30, y: 20, width: 390, height: 365, label: 'Arithmétique et géométrique', description: 'Une suite arithmétique ajoute la même raison à chaque terme : ses points sont alignés. Une suite géométrique multiplie par q : elle s’envole si q est plus grand que 1 et tend vers 0 si q est entre 0 et 1.', color: M.courbe },
    { id: 'a2', x: 440, y: 20, width: 400, height: 365, label: 'uₙ₊₁ = f(uₙ)', description: 'On reporte chaque terme sur la droite y = x pour lire le suivant sur la courbe. La suite est croissante et majorée par 3 : elle converge, et sa limite vérifie f(ℓ) = ℓ, donc ℓ = 3.', color: M.point },
  ],
  highlights: [{ id: 'limite', cx: 655, cy: 135, radius: 60, label: 'ℓ = 3' }],
};

// ═══════════════════════════════════════════════════════════════
// MATH — Intégration
// ═══════════════════════════════════════════════════════════════

export const math_integrales: ScientificSchema = {
  id: 'math_integrales',
  title: 'Intégration — Primitives et calcul d\'aires',
  subject: 'math',
  keywords: ['intégrale', 'calcul intégral', 'primitive', 'aire sous la courbe', 'intégration', 'intégration par parties', 'تكامل', 'مساحة', 'دالة أصلية'],
  category: 'diagram',
  viewBox: '0 0 850 480',
  layers: [
    { id: 'title', label: 'Titre', delay: 0, svgContent: `<text x="425" y="35" text-anchor="middle" font-size="22" font-weight="bold" fill="#0f172a" font-family="system-ui">INTÉGRATION — التكامل</text>` },
    { id: 'graphe', label: 'Aire', delay: 300, svgContent: `<rect x="50" y="60" width="370" height="220" rx="10" fill="white" stroke="#7c3aed" stroke-width="1.5"/><text x="235" y="82" text-anchor="middle" font-size="14" font-weight="bold" fill="#7c3aed" font-family="system-ui">Interprétation géométrique</text><line x1="90" y1="240" x2="380" y2="240" stroke="#94a3b8" stroke-width="1"/><line x1="90" y1="95" x2="90" y2="250" stroke="#94a3b8" stroke-width="1"/><path d="M 120 220 Q 180 120, 250 140 Q 320 160, 360 100" fill="none" stroke="#2563eb" stroke-width="2.5"/><path d="M 160 240 L 160 190 Q 200 140, 240 148 Q 280 155, 310 130 L 310 240 Z" fill="#7c3aed" opacity="0.2"/><line x1="160" y1="190" x2="160" y2="240" stroke="#7c3aed" stroke-width="1.5" stroke-dasharray="3,3"/><line x1="310" y1="130" x2="310" y2="240" stroke="#7c3aed" stroke-width="1.5" stroke-dasharray="3,3"/><text x="160" y="255" text-anchor="middle" font-size="11" fill="#7c3aed" font-family="system-ui">a</text><text x="310" y="255" text-anchor="middle" font-size="11" fill="#7c3aed" font-family="system-ui">b</text><text x="235" y="210" text-anchor="middle" font-size="12" font-weight="bold" fill="#7c3aed" font-family="system-ui">∫ₐᵇ f(x)dx</text><text x="235" y="272" text-anchor="middle" font-size="11" fill="#64748b" font-family="system-ui">Aire = ∫ₐᵇ f(x)dx si f≥0</text>` },
    { id: 'primitives', label: 'Primitives', delay: 600, svgContent: `<rect x="460" y="60" width="360" height="220" rx="10" fill="white" stroke="#2563eb" stroke-width="1.5"/><text x="640" y="82" text-anchor="middle" font-size="14" font-weight="bold" fill="#1d4ed8" font-family="system-ui">Primitives usuelles</text><line x1="460" y1="92" x2="820" y2="92" stroke="#e5e7eb" stroke-width="1"/><line x1="640" y1="92" x2="640" y2="280" stroke="#e5e7eb" stroke-width="1"/><text x="550" y="112" text-anchor="middle" font-size="11" font-weight="bold" fill="#374151" font-family="system-ui">f(x)</text><text x="730" y="112" text-anchor="middle" font-size="11" font-weight="bold" fill="#374151" font-family="system-ui">F(x)</text><text x="550" y="132" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">xⁿ (n≠−1)</text><text x="730" y="132" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">xⁿ⁺¹/(n+1)</text><text x="550" y="152" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">1/x</text><text x="730" y="152" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">ln|x|</text><text x="550" y="172" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">eˣ</text><text x="730" y="172" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">eˣ</text><text x="550" y="192" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">cos(x)</text><text x="730" y="192" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">sin(x)</text><text x="550" y="212" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">sin(x)</text><text x="730" y="212" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">−cos(x)</text><text x="550" y="232" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">u'eᵘ</text><text x="730" y="232" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">eᵘ</text><text x="550" y="252" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">u'/u</text><text x="730" y="252" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">ln|u|</text><text x="550" y="272" text-anchor="middle" font-size="11" fill="#374151" font-family="system-ui">u'uⁿ</text><text x="730" y="272" text-anchor="middle" font-size="11" fill="#2563eb" font-family="system-ui">uⁿ⁺¹/(n+1)</text>` },
    { id: 'proprietes', label: 'Propriétés', delay: 900, svgContent: `<rect x="50" y="300" width="370" height="165" rx="12" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/><text x="235" y="325" text-anchor="middle" font-size="14" font-weight="bold" fill="#854d0e" font-family="system-ui">Propriétés de l'intégrale</text><text x="70" y="350" font-size="12" fill="#374151" font-family="system-ui">∫ₐᵇ f = F(b)−F(a)</text><text x="70" y="370" font-size="12" fill="#374151" font-family="system-ui">∫ₐᵇ (αf+βg) = α∫f + β∫g</text><text x="70" y="390" font-size="12" fill="#374151" font-family="system-ui">∫ₐᵇ f + ∫ᵇᶜ f = ∫ₐᶜ f (Chasles)</text><text x="70" y="410" font-size="12" fill="#374151" font-family="system-ui">∫ₐᵃ f = 0 | ∫ₐᵇ f = −∫ᵇₐ f</text><text x="70" y="435" font-size="12" fill="#2563eb" font-family="system-ui">f≥0 sur [a,b] → ∫ₐᵇ f ≥ 0</text><text x="70" y="455" font-size="12" fill="#ea580c" font-family="system-ui">Valeur moyenne: μ = (1/(b−a))∫ₐᵇ f</text><rect x="460" y="300" width="360" height="165" rx="12" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="640" y="325" text-anchor="middle" font-size="14" font-weight="bold" fill="#0f172a" font-family="system-ui">Intégration par parties</text><text x="480" y="355" font-size="13" font-weight="600" fill="#7c3aed" font-family="system-ui">∫ₐᵇ u'v = [uv]ₐᵇ − ∫ₐᵇ uv'</text><text x="480" y="382" font-size="12" fill="#374151" font-family="system-ui">Choisir u' et v de façon à</text><text x="480" y="402" font-size="12" fill="#374151" font-family="system-ui">simplifier ∫uv'</text><text x="480" y="430" font-size="12" fill="#64748b" font-family="system-ui">Ex: ∫xeˣdx → u'=eˣ, v=x</text><text x="480" y="450" font-size="12" fill="#64748b" font-family="system-ui">= xeˣ − ∫eˣdx = xeˣ − eˣ + C</text>` },
  ],
  annotations: [
    { id: 'a1', x: 50, y: 60, width: 370, height: 220, label: 'Aire sous la courbe', description: '∫ₐᵇ f(x)dx = aire algébrique entre la courbe et l\'axe Ox.', color: '#7c3aed' },
    { id: 'a2', x: 460, y: 60, width: 360, height: 220, label: 'Primitives', description: 'F\'(x)=f(x). Toute primitive diffère d\'une constante C.', color: '#2563eb' },
  ],
  highlights: [],
};

// ═══════════════════════════════════════════════════════════════
// MATH — Probabilités et dénombrement
// ═══════════════════════════════════════════════════════════════

/**
 * Probabilités MONTRÉES (05/12/2026, règle du réalisme) : une vraie urne de verre dont on tire une boule, un dé qui
 * roule, une pièce lancée, la loi binomiale B(4 ; 1/2) dont les barres EXACTES montent, cinq cartes où l'on choisit
 * deux cartes (C₅² = 10 choix, parcourus un à un), l'arbre pondéré qui se trace. La craie ne garde que les formules.
 */
const PRB = 'math-prb';
const ROUGE = '#ef4444', BLANCHE = '#f1f5f9';
const prbTirage = (() => {
  const [bx, by] = placeDansUrne(120, 222, 150, 4, 5);
  const cx = [bx, bx, 120, 205, 205, 205, 120, bx, bx].join(';');
  const cy = [by, by, 38, 52, 52, 52, 38, by, by].join(';');
  return boule(PRB, 'tiree', bx, by, 16, ROUGE, { cx, cy, dur: 4.5 });
})();
const prbBinomiale = (() => {
  const base = 214, haut = 150, x0 = 660, pas = 36, k6 = 6 / 16;
  return [1, 4, 6, 4, 1].map((c, k) => {
    const h = (c / 16) / k6 * haut, x = x0 + k * pas, d = 0.35 * k;
    const T = 7, hs = [0, 0, h, h, h, 0].map(v => v.toFixed(1)).join(';'), ys = [base, base, base - h, base - h, base - h, base].map(v => v.toFixed(1)).join(';');
    const kt = `0;${(d / T).toFixed(3)};${((d + 1) / T).toFixed(3)};0.85;0.97;1`;
    return `<rect x="${x}" y="${(base - h).toFixed(1)}" width="26" height="${h.toFixed(1)}" rx="3" fill="${M.courbe}" fill-opacity="0.75" stroke="${M.courbe}" stroke-width="2"><animate attributeName="height" values="${hs}" keyTimes="${kt}" dur="${T}s" repeatCount="indefinite"/><animate attributeName="y" values="${ys}" keyTimes="${kt}" dur="${T}s" repeatCount="indefinite"/></rect>`
      + craie(x + 13, base + 24, String(k), { couleur: M.faible, taille: 18, ancre: 'middle' })
      + craie(x + 13, base - h - 8, `${c}/16`, { couleur: M.point, taille: 15, ancre: 'middle' });
  }).join('');
})();
const prbCartes = (() => {
  const xs = [28, 86, 144, 202, 260], y = 300, l = 54;
  const jeu: [string, '♥' | '♦' | '♣' | '♠'][] = [['A', '♥'], ['R', '♠'], ['D', '♦'], ['V', '♣'], ['10', '♥']];
  const cartes = jeu.map(([v, e], i) => carte(`${PRB}-c${i}`, xs[i], y, l, v, e)).join('');
  // les 10 choix de deux cartes parmi cinq, l'un après l'autre : deux jetons jaunes au-dessus des cartes choisies
  const paires: [number, number][] = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) paires.push([i, j]);
  const cx = (t: 0 | 1) => paires.flatMap(pq => [xs[pq[t]] + l / 2, xs[pq[t]] + l / 2]).concat([xs[paires[0][t]] + l / 2]).join(';');
  const jeton = (t: 0 | 1) => `<circle cx="${xs[paires[0][t]] + l / 2}" cy="${y - 16}" r="9" fill="${M.point}" stroke="#0f172a" stroke-width="1.5"><animate attributeName="cx" values="${cx(t)}" dur="12s" repeatCount="indefinite"/></circle>`;
  return cartes + jeton(0) + jeton(1);
})();
const prbArbre = (() => {
  const r: [number, number] = [380, 392], A: [number, number] = [480, 336], Ab: [number, number] = [480, 448];
  const feuilles: [[number, number], [number, number], string][] = [[A, [585, 312], 'B'], [A, [585, 360], 'B̄'], [Ab, [585, 424], 'B'], [Ab, [585, 472], 'B̄']];
  const branche = (a: [number, number], b: [number, number], debut: number) => seTrace([a, b], { couleur: M.craie, largeur: 2.6, trace: 0.6, debut, tient: 6 - debut });
  return branche(r, A, 0) + branche(r, Ab, 0.4)
    + feuilles.map(([a, b], i) => branche([a[0] + 16, a[1]], b, 1 + 0.4 * i)).join('')
    + craie(A[0] + 2, A[1] + 7, 'A', { couleur: M.positif, taille: 20, ancre: 'middle' }) + craie(Ab[0] + 2, Ab[1] + 7, 'Ā', { couleur: M.negatif, taille: 20, ancre: 'middle' })
    + feuilles.map(([, b, n]) => craie(b[0] + 6, b[1] + 6, n, { taille: 18 })).join('')
    + craie(405, 352, 'P(A)', { couleur: M.faible, taille: 15, ancre: 'end' }) + craie(405, 446, 'P(Ā)', { couleur: M.faible, taille: 15, ancre: 'end' })
    + craie(520, 312, 'P(B/A)', { couleur: M.faible, taille: 15, ancre: 'middle' });
})();

export const math_probabilites: ScientificSchema = {
  id: 'math_probabilites',
  title: 'Probabilités — urne, dé, pièce, loi binomiale',
  subject: 'math',
  keywords: ['probabilité', 'dénombrement', 'combinaison', 'arrangement', 'bernoulli', 'binomiale', 'variable aléatoire', 'espérance', 'احتمال', 'توزيع', 'ثنائي الحدين', 'urne', 'tirage', 'dé', 'pièce', 'cartes', 'arbre pondéré'],
  category: 'diagram',
  viewBox: '0 0 850 500',
  layers: [
    { id: 'experiences', label: 'Expériences aléatoires', delay: 0, svgContent: `${pencilDefs(PRB)}${defsPeinture(PRB)}
      ${urne(PRB, 120, 222, 150, 160, [ROUGE, BLANCHE, ROUGE, BLANCHE, ''])}${prbTirage}
      ${craie(120, 252, 'P(R) = 3/5', { couleur: M.point, taille: 20, ancre: 'middle' })}
      ${de(PRB, 320, 104, 82, [3, 6, 1, 5, 2, 4], 0.4)}
      ${craie(372, 252, 'P(6) = 1/6', { couleur: M.point, taille: 20, ancre: 'middle' })}
      ${pieceLancee(PRB, 560, 200, 30, { dur: 2.6, hauteur: 120 })}
      ${craie(560, 252, 'p = 1/2', { couleur: M.point, taille: 20, ancre: 'middle' })}` },
    { id: 'binomiale', label: 'Loi binomiale', delay: 500, svgContent: `
      <line x1="650" y1="214" x2="844" y2="214" stroke="${M.faible}" stroke-width="2"/>${prbBinomiale}
      ${craie(750, 34, 'X ~ B(4 ; 1/2)', { couleur: M.courbe, taille: 18, ancre: 'middle' })}
      ${craie(750, 264, 'E(X) = np = 2', { couleur: M.craie, taille: 18, ancre: 'middle' })}` },
    { id: 'denombrement', label: 'Dénombrement', delay: 1000, svgContent: `${prbCartes}
      ${craie(24, 422, 'C₅² = 10', { couleur: M.point, taille: 21 })}
      ${craie(24, 452, 'Cₙᵖ = n! / (p!(n−p)!)', { taille: 18 })}
      ${craie(24, 482, 'Aₙᵖ = n! / (n−p)!  (ordre)', { taille: 18 })}` },
    { id: 'arbre', label: 'Arbre et formules', delay: 1500, svgContent: `${prbArbre}
      ${craie(626, 320, 'P(Ā) = 1 − P(A)', { taille: 17 })}
      ${craie(626, 350, 'P(A∩B) = P(A)·P(B/A)', { taille: 17 })}
      ${craie(626, 380, 'indép. : P(A)·P(B)', { taille: 17 })}
      ${craie(626, 410, 'P(X=k) = Cₙᵏpᵏ(1−p)ⁿ⁻ᵏ', { couleur: M.courbe, taille: 17 })}
      ${craie(626, 440, 'V(X) = np(1−p)', { couleur: M.courbe, taille: 17 })}
      ${craie(626, 470, 'E(X) = Σ xᵢ·pᵢ', { taille: 17 })}` },
  ],
  annotations: [
    { id: 'urne', x: 30, y: 20, width: 200, height: 245, label: 'Tirage dans une urne', description: 'Trois boules rouges et deux blanches, toutes équiprobables : la probabilité de tirer une rouge est 3 sur 5.', color: ROUGE },
    { id: 'binomiale', x: 450, y: 20, width: 395, height: 255, label: 'Loi binomiale', description: 'On lance quatre fois la pièce, épreuves indépendantes de même probabilité un demi : X, le nombre de piles, suit la loi binomiale B(4 ; 1/2). P(X = k) = C4k divisé par 16, et l’espérance vaut n p = 2.', color: M.courbe },
    { id: 'cartes', x: 20, y: 275, width: 330, height: 220, label: 'Combinaisons', description: 'Choisir deux cartes parmi cinq sans tenir compte de l’ordre : C 5 2 = 10 choix. Si l’ordre compte, ce sont des arrangements.', color: M.point },
    { id: 'arbre', x: 360, y: 290, width: 480, height: 200, label: 'Arbre pondéré', description: 'Sur chaque chemin on multiplie les probabilités ; la probabilité de B est la somme sur les chemins qui mènent à B : c’est la formule des probabilités totales.', color: M.positif },
  ],
  highlights: [{ id: 'tirage', cx: 140, cy: 120, radius: 110, label: 'Tirage' }],
};

export const MATH_SCHEMAS = [
  math_limites,
  math_derivation,
  math_exp_ln,
  math_suites,
  math_integrales,
  math_probabilites,
];
