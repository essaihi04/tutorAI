import type { ScientificSchema } from './types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from './pencilPalette';
import {
  afficheur, bosse, bouchon, capteur, chariot, cordeOndulante, coureur, defsPeinture, defsPhysique, flecheAnimee, fusee, instants, mainQuiTient,
  POSE_PATINEUR, POSE_POUSSE, regle, surfaceEau,
} from './peintureSvg';

// Une main secoue la corde : la bosse passe sous A puis sous B (diodes), y(x, t) = s(t − (x − xS)/v), v = 260 unités/s.
// En bas, une onde à la surface de l'eau : le bouchon monte et descend sur place.
const OM_DUR = 4, OM_IM = 48, OM_XS = 170, OM_Y0 = 190, OM_XA = 390, OM_XB = 650;
const omY = (x: number, t: number) => bosse(t - 0.2 - (x - OM_XS) / 260, 0.6, 52);
const omLed = (x: number) => instants(OM_DUR, OM_IM).map(t => (omY(x, t) > 4 ? 1 : 0));
const omVu = (x: number) => instants(OM_DUR, OM_IM).map(t => (t - 0.2 - (x - OM_XS) / 260 >= 0 && t < OM_DUR - 0.1 ? 1 : 0));
const omEau = (x: number, t: number) => 9 * Math.sin(2 * Math.PI * (t / 1 - (x - 40) / 180));
const TX = (x: number, y: number, s: string, c: string, taille = 21, ancre = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${c}" font-family="${FONT}">${s}</text>`;

export const phys_ondes_mecaniques: ScientificSchema = {
  id: 'phys_ondes_mecaniques',
  title: 'Ondes mécaniques progressives — propagation et retard',
  subject: 'physics',
  keywords: ['onde', 'mécanique', 'progressive', 'perturbation', 'propagation', 'retard', 'célérité', 'transversale', 'longitudinale', 'موجة', 'انتشار', 'corde', 'capteurs'],
  category: 'diagram',
  viewBox: '0 0 850 480',
  layers: [
    { id: 'propagation', label: 'Propagation', delay: 0, svgContent: `${pencilDefs('phom')}${defsPeinture('phom')}${defsPhysique('phom')}
      ${capteur('phom', OM_XA, 72, 270, omLed(OM_XA), OM_DUR, { bague: P.observed, faisceau: 40 })}
      ${capteur('phom', OM_XB, 72, 270, omLed(OM_XB), OM_DUR, { bague: P.control, faisceau: 40 })}
      ${cordeOndulante(OM_XS, 850, OM_Y0, omY, { dur: OM_DUR, images: OM_IM })}
      ${mainQuiTient('phom', t => [OM_XS, OM_Y0 - omY(OM_XS, t)], { dur: OM_DUR, images: OM_IM })}
      ${TX(OM_XA - 38, 82, 'A', P.observed, 26)}${TX(OM_XB - 38, 82, 'B', P.control, 26)}
      <path d="M200 40 L360 40" stroke="${P.positive}" stroke-width="4" marker-end="url(#phom-green-arrow)"/>${TX(280, 28, 'propagation', P.positive, 19)}` },
    { id: 'retard', label: 'Retard et célérité', delay: 600, svgContent: `
      ${afficheur(OM_XA + 70, 52, 'tA', { couleur: P.observed, taille: 19, visible: omVu(OM_XA), dur: OM_DUR })}
      ${afficheur(OM_XB + 70, 52, 'tB', { couleur: P.control, taille: 19, visible: omVu(OM_XB), dur: OM_DUR })}
      ${regle(OM_XA, 280, OM_XB - OM_XA, 10)}${TX((OM_XA + OM_XB) / 2, 330, 'd = AB', P.ink, 21)}
      ${TX(760, 290, 'τ = tB − tA', P.reference, 22)}${TX(760, 325, 'v = d / τ', P.positive, 24)}` },
    { id: 'bilan', label: 'Énergie sans matière', delay: 1100, svgContent: `
      ${surfaceEau('phom', 30, 820, 410, 470, omEau, { dur: 1, images: 24 })}
      ${bouchon('phom', 300, t => 401 - omEau(300, t), { dur: 1, images: 24 })}
      ${TX(300, 370, 'le bouchon reste', P.control, 20)}
      <path d="M520 370 L740 370" stroke="${P.positive}" stroke-width="3" marker-end="url(#phom-green-arrow)"/>${TX(630, 356, 'énergie transportée', P.positive, 20)}` },
  ],
  annotations: [
    { id: 'a1', x: 160, y: 20, width: 680, height: 230, label: 'Propagation', description: 'La perturbation avance de proche en proche dans un milieu matériel : elle passe sous A, puis sous B.', color: '#60a5fa' },
    { id: 'a2', x: 380, y: 270, width: 460, height: 70, label: 'Retard τ', description: 'Le retard entre A et B vaut τ = tB − tA ; la célérité est v = d/τ (d en m, τ en s, v en m·s⁻¹).', color: '#c4b5fd' },
    { id: 'a3', x: 30, y: 350, width: 790, height: 120, label: 'Transport', description: 'Une onde transporte de l’énergie et une information, sans transport global de matière : le bouchon monte et descend sur place.', color: '#86efac' },
  ],
  highlights: [
    { id: 'h1', cx: 390, cy: 150, radius: 50, label: 'Capteur A', targetLayerId: 'propagation' },
    { id: 'h2', cx: 650, cy: 150, radius: 50, label: 'Capteur B', targetLayerId: 'propagation' },
    { id: 'h3', cx: 520, cy: 300, radius: 120, label: 'Distance AB', targetLayerId: 'retard' },
  ],
};

export const phys_dipole_rc: ScientificSchema = {
  id: 'phys_dipole_rc',
  title: 'Dipôle RC — Charge et décharge',
  subject: 'physics',
  keywords: ['rc', 'condensateur', 'charge', 'décharge', 'constante temps', 'tau', 'exponentielle', 'مكثف', 'ثنائي القطب'],
  category: 'diagram',
  viewBox: '0 0 850 460',
  layers: [
    { id: 'title', label: 'Titre', delay: 0, svgContent: `<text x="425" y="35" text-anchor="middle" font-size="22" font-weight="bold" fill="#0f172a" font-family="system-ui">DIPÔLE RC — Charge et décharge</text><text x="425" y="55" text-anchor="middle" font-size="13" fill="#64748b" font-family="system-ui">ثنائي القطب RC — شحن وتفريغ المكثف</text>` },
    { id: 'charge', label: 'Charge', delay: 300, svgContent: `<rect x="50" y="75" width="370" height="170" rx="10" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="235" y="97" text-anchor="middle" font-size="14" font-weight="bold" fill="#2563eb" font-family="system-ui">CHARGE — uC(t)</text><line x1="90" y1="225" x2="380" y2="225" stroke="#94a3b8" stroke-width="1"/><line x1="90" y1="105" x2="90" y2="230" stroke="#94a3b8" stroke-width="1"/><line x1="85" y1="115" x2="385" y2="115" stroke="#16a34a" stroke-width="1" stroke-dasharray="4,3"/><text x="390" y="118" font-size="10" fill="#16a34a" font-family="system-ui">E</text><path d="M 90 225 Q 140 125, 200 118 Q 260 115, 380 115" fill="none" stroke="#2563eb" stroke-width="3"/><line x1="165" y1="225" x2="165" y2="115" stroke="#ea580c" stroke-width="1.5" stroke-dasharray="4,3"/><text x="165" y="238" text-anchor="middle" font-size="11" font-weight="bold" fill="#ea580c" font-family="system-ui">τ=RC</text><text x="250" y="145" font-size="11" fill="#2563eb" font-family="system-ui">uC = E(1−e^(−t/τ))</text>` },
    { id: 'decharge', label: 'Décharge', delay: 700, svgContent: `<rect x="460" y="75" width="370" height="170" rx="10" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="645" y="97" text-anchor="middle" font-size="14" font-weight="bold" fill="#dc2626" font-family="system-ui">DÉCHARGE — uC(t)</text><line x1="500" y1="225" x2="790" y2="225" stroke="#94a3b8" stroke-width="1"/><line x1="500" y1="105" x2="500" y2="230" stroke="#94a3b8" stroke-width="1"/><text x="487" y="118" font-size="10" fill="#16a34a" font-family="system-ui">E</text><path d="M 500 115 Q 550 218, 610 223 Q 670 225, 790 225" fill="none" stroke="#dc2626" stroke-width="3"/><line x1="575" y1="225" x2="575" y2="115" stroke="#ea580c" stroke-width="1.5" stroke-dasharray="4,3"/><text x="575" y="238" text-anchor="middle" font-size="11" font-weight="bold" fill="#ea580c" font-family="system-ui">τ=RC</text><text x="660" y="160" font-size="11" fill="#dc2626" font-family="system-ui">uC = E×e^(−t/τ)</text>` },
    { id: 'formules', label: 'Formules', delay: 1100, svgContent: `<rect x="50" y="270" width="380" height="170" rx="12" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/><text x="240" y="295" text-anchor="middle" font-size="15" font-weight="bold" fill="#854d0e" font-family="system-ui">Relations fondamentales</text><text x="70" y="320" font-size="13" fill="#374151" font-family="system-ui">τ = R×C (constante de temps)</text><text x="70" y="342" font-size="13" fill="#374151" font-family="system-ui">q = C×uC | i = C×duC/dt</text><text x="70" y="364" font-size="13" fill="#374151" font-family="system-ui">E = uR + uC = Ri + uC</text><text x="70" y="386" font-size="13" fill="#ea580c" font-family="system-ui">Régime permanent ≈ 5τ</text><text x="70" y="408" font-size="13" fill="#0891b2" font-family="system-ui">Énergie: EC = ½Cu²C</text><text x="70" y="430" font-size="13" fill="#374151" font-family="system-ui">À t=τ: charge→0.63E | décharge→0.37E</text><rect x="460" y="270" width="370" height="170" rx="12" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="645" y="295" text-anchor="middle" font-size="14" font-weight="bold" fill="#0f172a" font-family="system-ui">Dipôle RL (comparaison)</text><text x="480" y="320" font-size="12" fill="#374151" font-family="system-ui">τ = L/R | grandeur: i(t)</text><text x="480" y="342" font-size="12" fill="#2563eb" font-family="system-ui">Établ.: i=(E/R)(1−e^(−t/τ))</text><text x="480" y="364" font-size="12" fill="#dc2626" font-family="system-ui">Rupture: i=(E/R)×e^(−t/τ)</text><text x="480" y="386" font-size="12" fill="#374151" font-family="system-ui">E = uR + uL = Ri + L(di/dt)</text><text x="480" y="408" font-size="12" fill="#0891b2" font-family="system-ui">Énergie bobine: EL = ½Li²</text><text x="480" y="430" font-size="12" fill="#ea580c" font-family="system-ui">Auto-induction (loi de Lenz)</text>` },
  ],
  annotations: [
    { id: 'a1', x: 50, y: 75, width: 370, height: 170, label: 'Charge', description: 'uC croît vers E. À t=τ: uC≈0.63E. Régime permanent≈5τ.', color: '#2563eb' },
    { id: 'a2', x: 460, y: 75, width: 370, height: 170, label: 'Décharge', description: 'uC décroît vers 0. À t=τ: uC≈0.37E.', color: '#dc2626' },
  ],
  highlights: [],
};

export const phys_rlc: ScientificSchema = {
  id: 'phys_rlc',
  title: 'Oscillations RLC série',
  subject: 'physics',
  keywords: ['rlc', 'oscillations', 'libres', 'amorties', 'pseudo-période', 'résonance', 'énergie', 'تذبذبات', 'حرة', 'رنين'],
  category: 'diagram',
  viewBox: '0 0 850 460',
  layers: [
    { id: 'title', label: 'Titre', delay: 0, svgContent: `<text x="425" y="35" text-anchor="middle" font-size="22" font-weight="bold" fill="#0f172a" font-family="system-ui">OSCILLATIONS — Circuit RLC série</text><text x="425" y="55" text-anchor="middle" font-size="13" fill="#64748b" font-family="system-ui">التذبذبات الحرة في دارة RLC متوالية</text>` },
    { id: 'non_amorti', label: 'R=0', delay: 300, svgContent: `<rect x="50" y="75" width="370" height="175" rx="10" fill="white" stroke="#16a34a" stroke-width="1.5"/><text x="235" y="97" text-anchor="middle" font-size="13" font-weight="bold" fill="#16a34a" font-family="system-ui">Non amorti (R=0) — LC idéal</text><line x1="90" y1="168" x2="380" y2="168" stroke="#94a3b8" stroke-width="1"/><line x1="90" y1="105" x2="90" y2="235" stroke="#94a3b8" stroke-width="1"/><path d="M 90 118 Q 115 118, 128 168 Q 141 218, 167 218 Q 193 218, 206 168 Q 219 118, 245 118 Q 271 118, 284 168 Q 297 218, 323 218 Q 349 218, 362 168 Q 375 118, 380 118" fill="none" stroke="#16a34a" stroke-width="2.5"/><text x="235" y="245" text-anchor="middle" font-size="11" fill="#16a34a" font-family="system-ui">Amplitude constante — T₀ = 2π√(LC)</text>` },
    { id: 'amorti', label: 'R>0', delay: 700, svgContent: `<rect x="460" y="75" width="370" height="175" rx="10" fill="white" stroke="#dc2626" stroke-width="1.5"/><text x="645" y="97" text-anchor="middle" font-size="13" font-weight="bold" fill="#dc2626" font-family="system-ui">Amorti (R>0)</text><line x1="500" y1="168" x2="790" y2="168" stroke="#94a3b8" stroke-width="1"/><line x1="500" y1="105" x2="500" y2="235" stroke="#94a3b8" stroke-width="1"/><path d="M 500 118 Q 522 118, 535 168 Q 548 208, 570 208 Q 590 208, 600 168 Q 610 140, 628 140 Q 646 140, 654 168 Q 662 190, 680 190 Q 696 190, 703 168 Q 710 155, 725 155 Q 740 155, 746 168 Q 752 178, 770 178" fill="none" stroke="#dc2626" stroke-width="2.5"/><path d="M 500 118 Q 580 118, 650 148 Q 720 162, 790 167" fill="none" stroke="#ea580c" stroke-width="1.5" stroke-dasharray="4,3"/><text x="645" y="245" text-anchor="middle" font-size="11" fill="#dc2626" font-family="system-ui">Amplitude décroissante — pseudo-période T</text>` },
    { id: 'formules', label: 'Formules', delay: 1100, svgContent: `<rect x="50" y="270" width="380" height="170" rx="12" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/><text x="240" y="295" text-anchor="middle" font-size="15" font-weight="bold" fill="#854d0e" font-family="system-ui">Équation différentielle</text><text x="70" y="320" font-size="13" fill="#374151" font-family="system-ui">L(d²q/dt²)+R(dq/dt)+q/C=0</text><text x="70" y="342" font-size="13" fill="#374151" font-family="system-ui">R=0: d²q/dt²+ω₀²q=0</text><text x="70" y="364" font-size="13" fill="#16a34a" font-family="system-ui">ω₀=1/√(LC) | T₀=2π√(LC)</text><text x="70" y="386" font-size="13" fill="#ea580c" font-family="system-ui">E = ½Li² + ½q²/C</text><text x="70" y="410" font-size="12" fill="#2563eb" font-family="system-ui">R=0: E=cte | R>0: E décroît (Joule)</text><text x="70" y="432" font-size="12" fill="#7c3aed" font-family="system-ui">Résonance forcée: f=f₀=1/(2π√LC)</text><rect x="460" y="270" width="370" height="170" rx="12" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="645" y="295" text-anchor="middle" font-size="14" font-weight="bold" fill="#0f172a" font-family="system-ui">Régime sinusoïdal forcé</text><text x="480" y="320" font-size="12" fill="#374151" font-family="system-ui">Impédance: Z=√(R²+(Lω−1/Cω)²)</text><text x="480" y="342" font-size="12" fill="#374151" font-family="system-ui">Résonance: Lω₀=1/(Cω₀)</text><text x="480" y="364" font-size="12" fill="#374151" font-family="system-ui">→ Z=R (minimum) → I=E/R (max)</text><text x="480" y="386" font-size="12" fill="#374151" font-family="system-ui">Déphasage: tanφ=(Lω−1/Cω)/R</text><text x="480" y="408" font-size="12" fill="#ea580c" font-family="system-ui">Bande passante: Δf=R/(2πL)</text><text x="480" y="430" font-size="12" fill="#7c3aed" font-family="system-ui">Facteur qualité: Q=Lω₀/R=1/(RCω₀)</text>` },
  ],
  annotations: [
    { id: 'a1', x: 50, y: 75, width: 370, height: 175, label: 'Non amorti', description: 'R=0: oscillations sinusoïdales constantes. Échange permanent EC↔EL.', color: '#16a34a' },
    { id: 'a2', x: 460, y: 75, width: 370, height: 175, label: 'Amorti', description: 'R>0: amplitude décroît. Énergie dissipée par Joule.', color: '#dc2626' },
  ],
  highlights: [],
};

// Newton : trois scènes réelles qui bougent.
// 1ʳᵉ loi : un patineur glisse sur la glace sans frottement, x = v·t (positions également espacées).
// 2ᵉ loi : quelqu'un pousse un chariot avec une force constante, x = ½·a·t² (positions de plus en plus espacées).
// 3ᵉ loi : la fusée pousse les gaz vers le bas, les gaz poussent la fusée vers le haut (forces opposées, même valeur).
const NW_SOL = 400;
const nwPat = (t: number) => (190 * t) / 3;                       // 1ʳᵉ loi : v constante (3 s de glisse)
const nwPou = (t: number) => (t < 2.4 ? 60 * (t / 2.4) ** 2 : 60); // 2ᵉ loi : a constante, puis arrêt avant la boucle
const nwFus = (t: number) => 20 * t * t;                          // 3ᵉ loi : décollage, a constante
const NW_X1 = 50, NW_X2 = 345, NW_CH = NW_X2 + 87;                // départs du patineur, de celui qui pousse, du chariot

export const phys_newton: ScientificSchema = {
  id: 'phys_newton',
  title: 'Les trois lois de Newton',
  subject: 'physics',
  keywords: ['newton', 'lois', 'inertie', 'accélération', 'action réaction', 'force', 'قوانين نيوتن', 'مركز القصور', 'patineur', 'chariot', 'fusée'],
  category: 'diagram',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'loi1', label: '1ère loi', delay: 0, svgContent: `${pencilDefs('phnw')}${defsPeinture('phnw')}${defsPhysique('phnw')}
      ${TX(160, 40, '1ʳᵉ loi : inertie', P.input, 23)}
      <rect x="20" y="${NW_SOL}" width="280" height="26" rx="4" fill="url(#phnw-glace)"/>
      <path d="M40 ${NW_SOL + 9} L120 ${NW_SOL + 7} M150 ${NW_SOL + 15} L260 ${NW_SOL + 12}" stroke="#fff" stroke-opacity="0.7" stroke-width="1.5"/>
      ${coureur('phnw', NW_X1, NW_SOL, { pose: POSE_PATINEUR, nom: 'patineur', echelle: 0.9, maillot: '#60a5fa', glisse: instants(3, 30).map(nwPat), duree: 3 })}
      ${flecheAnimee(t => [NW_X1 + nwPat(t) + 10, 222], t => [NW_X1 + nwPat(t) + 70, 222], '#86efac', { dur: 3, images: 30 })}
      ${flecheAnimee(t => [NW_X1 + nwPat(t), 330], t => [NW_X1 + nwPat(t), 382], '#f87171', { dur: 3, images: 30, largeur: 4 })}
      ${flecheAnimee(t => [NW_X1 + nwPat(t) + 14, NW_SOL], t => [NW_X1 + nwPat(t) + 14, 348], '#60a5fa', { dur: 3, images: 30, largeur: 4 })}
      ${[0, 1, 2, 3, 4, 5, 6].map(k => `<circle cx="${(NW_X1 + k * 190 / 6).toFixed(1)}" cy="455" r="5" fill="#f472b6"/>`).join('')}
      ${TX(160, 495, 'ΣF = 0 ⇒ v = cte', P.input, 22)}` },
    { id: 'loi2', label: '2ème loi', delay: 500, svgContent: `
      ${TX(460, 40, '2ᵉ loi', P.positive, 23)}
      <rect x="310" y="${NW_SOL}" width="300" height="26" rx="4" fill="url(#phnw-route)"/>
      ${chariot('phnw', NW_CH, NW_SOL, nwPou, { dur: 2.8, images: 28, k: 0.75 })}
      ${coureur('phnw', NW_X2, NW_SOL, { pose: POSE_POUSSE, nom: 'pousse', echelle: 0.9, maillot: '#a78bfa', foulee: 0.7, glisse: instants(2.8, 28).map(nwPou), duree: 2.8 })}
      ${flecheAnimee(t => [NW_CH + nwPou(t) + 30, 285], t => [NW_CH + nwPou(t) + 100, 285], '#a78bfa', { dur: 2.8, images: 28 })}
      ${[0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4].map(t => `<circle cx="${(NW_CH + 56 + nwPou(t)).toFixed(1)}" cy="455" r="5" fill="#f472b6"/>`).join('')}
      ${TX(460, 495, 'ΣF = m·aG', P.positive, 22)}` },
    { id: 'loi3', label: '3ème loi', delay: 1000, svgContent: `
      ${TX(760, 40, '3ᵉ loi', P.alert, 23)}
      <rect x="680" y="${NW_SOL}" width="160" height="16" rx="3" fill="url(#phnw-metalV)"/>
      <rect x="686" y="200" width="14" height="200" fill="url(#phnw-metalH)"/>
      <path d="M686 220 L700 250 M700 220 L686 250 M686 270 L700 300 M700 270 L686 300 M686 320 L700 350 M700 320 L686 350" stroke="#475569" stroke-width="2"/>
      ${fusee('phnw', 770, NW_SOL - 6, nwFus, { dur: 3, images: 36 })}
      ${flecheAnimee(t => [800, NW_SOL - 6 - nwFus(t) - 100], t => [800, NW_SOL - 6 - nwFus(t) - 165], '#c4b5fd', { dur: 3, images: 36 })}
      ${flecheAnimee(t => [722, NW_SOL - 6 - nwFus(t) + 10], t => [722, NW_SOL - 6 - nwFus(t) + 75], '#fda4af', { dur: 3, images: 36 })}
      ${TX(760, 505, 'Fgaz/fusée = −Ffusée/gaz', P.alert, 19)}` },
  ],
  annotations: [
    { id: 'a1', x: 20, y: 60, width: 280, height: 410, label: '1ère loi', description: 'Inertie : sur la glace sans frottement, le poids et la réaction se compensent (ΣF⃗ = 0⃗) ; le patineur glisse en ligne droite à vitesse constante : ses positions à intervalles égaux sont également espacées.', color: '#60a5fa' },
    { id: 'a2', x: 310, y: 60, width: 300, height: 410, label: '2ème loi', description: 'ΣF⃗ = m·a⃗G dans un référentiel galiléen : la force constante de la poussée accélère le chariot ; ses positions à intervalles égaux sont de plus en plus espacées.', color: '#86efac' },
    { id: 'a3', x: 620, y: 60, width: 260, height: 410, label: '3ème loi', description: 'Action-réaction : la fusée pousse les gaz vers le bas, les gaz poussent la fusée vers le haut ; les deux forces ont la même droite d’action, la même intensité et des sens opposés.', color: '#fda4af' },
  ],
  highlights: [],
};

export const PHYSICS_SCHEMAS = [
  phys_ondes_mecaniques,
  phys_dipole_rc,
  phys_rlc,
  phys_newton,
];
