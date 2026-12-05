import type { ScientificSchema } from './types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from './pencilPalette';
import {
  animerValeurs, appareilPhoto, bosse, cordeOndulante, cuveEtGouttes, defsPeinture, defsPhysique, hautParleur, instants, mainQuiTient, regle,
} from './peintureSvg';

/** Une légende courte à la craie. */
const T = (x: number, y: number, s: string, c: string, taille = 21, ancre = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${c}" font-family="${FONT}">${s}</text>`;
const META = (lesson: string) => ({ courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson, visualStyle: 'diagram' as const, resourceRole: 'reference_figure' as const, learningObjectives: [lesson], llmIntents: [lesson], auditStatus: 'curriculum_reviewed' as const });

// Cuve : 1 cm = 10 unités ; une goutte toutes les 0,5 s ; rides à v = 0,20 m·s⁻¹ = 200 unités/s (temps réel).
export const ONDES_EAU_SOURCE: ScientificSchema = {
  id: 'phys_croquis_eau_source',
  title: 'Une perturbation à la surface de l’eau',
  subject: 'physics',
  keywords: ['eau', 'source', 'front circulaire', 'goutte', 'cuve à ondes', 'rides'],
  metadata: { ...META('Une perturbation à la surface de l’eau'), drawingSteps: ['Une goutte tombe du compte-gouttes en S', 'Une ride circulaire s’étale à partir de S', 'Chaque goutte crée un nouveau front', 'La règle donne l’échelle : 10 cm'] },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [{ id: 'observation', label: 'Cuve et gouttes', delay: 0, svgContent: `${pencilDefs('phes')}${defsPeinture('phes')}${defsPhysique('phes')}
    ${cuveEtGouttes('phes', 450, 300, 330, 135, { v: 200, periode: 0.5, rides: 4, images: 48 })}
    ${T(478, 318, 'S', P.control, 24)}
    <path d="M700 165 L640 235" stroke="${P.ink}" stroke-width="3" marker-end="url(#phes-arrow)"/>${T(720, 150, 'fronts circulaires', P.ink, 21)}
    ${T(170, 120, 'compte-gouttes', P.muted, 19)}<path d="M240 125 L428 145" stroke="${P.muted}" stroke-width="2" marker-end="url(#phes-arrow)"/>
    ${regle(400, 478, 100, 10)}${T(450, 470, '10 cm', P.ink, 19)}
    ${T(700, 500, 'v ≈ 0,20 m·s⁻¹', P.positive, 21)}` }],
  annotations: [
    { id: 'source', x: 380, y: 250, width: 140, height: 100, label: 'Source S', description: 'La goutte qui tombe en S crée une perturbation locale de la surface.', color: P.control },
    { id: 'fronts', x: 120, y: 165, width: 660, height: 270, label: 'Fronts circulaires', description: 'La perturbation se propage dans le plan de la surface, à la même célérité dans toutes les directions : les fronts sont des cercles centrés sur S.', color: P.ink },
  ],
  highlights: [{ id: 'source', cx: 450, cy: 300, radius: 60, label: 'Source S' }],
};

// 1D : corde ; 2D : surface de l'eau ; 3D : le son autour d'un haut-parleur (sphères qui grandissent).
const DI_DUR = 2.4, DI_IM = 36;
const diY = (x: number, t: number) => bosse(t - 0.1 - (x - 90) / 160, 0.5, 34);
const diSphere = (k: number) => {
  const r = instants(DI_DUR, DI_IM).map(t => 18 + ((((t / DI_DUR) + k / 3) % 1) * 105));
  const op = r.map(v => Math.max(0, 1 - (v - 18) / 105).toFixed(2));
  return `<circle cx="735" cy="250" r="${r[0].toFixed(1)}" fill="#fbbf24" fill-opacity="0.06" stroke="#fbbf24" stroke-width="3" opacity="${op[0]}">${animerValeurs('r', r.map(v => v.toFixed(1)), DI_DUR)}${animerValeurs('opacity', op, DI_DUR)}</circle>
    <ellipse cx="735" cy="250" rx="${r[0].toFixed(1)}" ry="${(r[0] * 0.3).toFixed(1)}" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="5 5" opacity="${op[0]}">${animerValeurs('rx', r.map(v => v.toFixed(1)), DI_DUR)}${animerValeurs('ry', r.map(v => (v * 0.3).toFixed(1)), DI_DUR)}${animerValeurs('opacity', op, DI_DUR)}</ellipse>`;
};

export const ONDES_DIMENSIONS: ScientificSchema = {
  id: 'phys_croquis_dimensions',
  title: 'Propagation en une, deux ou trois dimensions',
  subject: 'physics',
  keywords: ['dimension', '1D', '2D', '3D', 'corde', 'surface de l’eau', 'son dans l’air'],
  metadata: { ...META('Propagation en une, deux ou trois dimensions'), drawingSteps: ['Corde : la bosse suit une ligne (1D)', 'Eau : les rides s’étalent dans un plan (2D)', 'Air : le son part dans tout le volume (3D)'] },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [{ id: 'observation', label: 'Trois milieux', delay: 0, svgContent: `${pencilDefs('phdi')}${defsPeinture('phdi')}${defsPhysique('phdi')}
    ${T(165, 45, 'Corde : 1D', P.observed, 24)}${T(450, 45, 'Surface : 2D', P.input, 24)}${T(735, 45, 'Air : 3D', P.control, 24)}
    ${cordeOndulante(90, 295, 250, diY, { dur: DI_DUR, images: DI_IM, pas: 8, epaisseur: 6 })}
    ${mainQuiTient('phdi', t => [90, 250 - diY(90, t)], { dur: DI_DUR, images: DI_IM, depuis: 'bas' })}
    ${cuveEtGouttes('phdi', 450, 300, 125, 60, { v: 120, periode: 0.8, rides: 3, images: 40, hPipette: 115 })}
    ${diSphere(0)}${diSphere(1)}${diSphere(2)}
    ${hautParleur('phdi', 735, 250, 70, t => 3 * Math.sin(2 * Math.PI * t * 5), { dur: 0.8, images: 16 })}
    ${T(165, 420, 'une ligne', P.ink, 22)}${T(450, 420, 'un plan', P.ink, 22)}${T(735, 420, 'un volume', P.ink, 22)}` }],
  annotations: [
    { id: 'd1', x: 30, y: 60, width: 270, height: 330, label: '1D', description: 'Sur une corde, la perturbation ne peut avancer que le long de la corde : une seule direction.', color: P.observed },
    { id: 'd2', x: 315, y: 60, width: 270, height: 330, label: '2D', description: 'À la surface de l’eau, la perturbation s’étale dans le plan : fronts circulaires.', color: P.input },
    { id: 'd3', x: 600, y: 60, width: 270, height: 330, label: '3D', description: 'Le son se propage dans tout le volume de l’air : fronts sphériques.', color: P.control },
  ],
  highlights: [],
};

// Air : λ = 240 unités (≙ 0,50 m pour f = 680 Hz, v = 340 m·s⁻¹), ralenti ; ξ(x, t) = a·sin 2π(t/T − x/λ), amplitude
// très exagérée. Les compressions sont là où ∂ξ/∂x est le plus négatif : elles avancent de λ par période.
const AIR_T = 1.2, AIR_IM = 24, AIR_L = 240, AIR_X0 = 170;
const airXi = (x: number, t: number) => 9 * Math.sin(2 * Math.PI * (t / AIR_T - (x - AIR_X0) / AIR_L));
const airGrains = () => {
  let s = '';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 41; c++) {
    const x0 = AIR_X0 + c * 17 + (r % 2) * 8, y = 200 + r * 30, rep = r === 2 && c === 20;
    const cx = instants(AIR_T, AIR_IM).map(t => (x0 + airXi(x0, t)).toFixed(1));
    s += `<circle cx="${cx[0]}" cy="${y}" r="${rep ? 7 : 4.5}" fill="${rep ? 'url(#phal-bille)' : '#93c5fd'}" opacity="${rep ? 1 : 0.85}">${animerValeurs('cx', cx, AIR_T)}</circle>`;
  }
  return s;
};
const airSuit = (x: number, y: number, s: string, c: string) => {
  const xs = Array.from({ length: AIR_IM + 1 }, (_, i) => (x + (AIR_L * i) / AIR_IM).toFixed(1)).join(';');
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" fill="${c}" font-family="${FONT}">${s}<animate attributeName="x" values="${xs}" dur="${AIR_T}s" repeatCount="indefinite"/></text>`;
};

export const ONDES_AIR_LONGITUDINAL: ScientificSchema = {
  id: 'phys_croquis_air_longitudinal',
  title: 'Le son dans l’air : compressions et dilatations',
  subject: 'physics',
  keywords: ['son', 'air', 'longitudinale', 'compression', 'haut-parleur', 'dilatation', 'couches d’air'],
  metadata: { ...META('Le son dans l’air : compressions et dilatations'), drawingSteps: ['La membrane du haut-parleur avance et recule', 'Les couches d’air se serrent (compression) puis s’écartent (dilatation)', 'Les compressions avancent : c’est le son', 'Le grain orange oscille sur place'] },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [{ id: 'observation', label: 'Haut-parleur et couches d’air', delay: 0, svgContent: `${pencilDefs('phal')}${defsPeinture('phal')}${defsPhysique('phal')}
    ${hautParleur('phal', 115, 260, 190, t => 9 * Math.sin(2 * Math.PI * t / AIR_T), { dur: AIR_T, images: AIR_IM })}
    ${airGrains()}
    ${airSuit(AIR_X0, 180, 'compression', P.control)}${airSuit(AIR_X0 + AIR_L, 180, 'compression', P.control)}
    ${airSuit(AIR_X0 + AIR_L / 2, 355, 'dilatation', P.input)}${airSuit(AIR_X0 + AIR_L * 1.5, 355, 'dilatation', P.input)}
    <path d="M420 90 L700 90" stroke="${P.positive}" stroke-width="4" marker-end="url(#phal-green-arrow)"/>${T(560, 75, 'propagation', P.positive, 21)}
    <path d="M${AIR_X0 + 20 * 17} 385 L${AIR_X0 + 20 * 17 - 34} 385" stroke="${P.control}" stroke-width="3" marker-end="url(#phal-arrow)"/><path d="M${AIR_X0 + 20 * 17} 385 L${AIR_X0 + 20 * 17 + 34} 385" stroke="${P.control}" stroke-width="3" marker-end="url(#phal-arrow)"/>
    <path d="M${AIR_X0} 410 L${AIR_X0 + AIR_L} 410" stroke="${P.ink}" stroke-width="2.5" marker-end="url(#phal-arrow)"/><path d="M${AIR_X0 + AIR_L} 410 L${AIR_X0} 410" stroke="${P.ink}" stroke-width="2.5" marker-end="url(#phal-arrow)"/>
    ${T(AIR_X0 + AIR_L / 2, 440, 'λ', P.ink, 24)}
    ${T(640, 445, 'le grain oscille sur place', P.control, 20)}
    ${T(640, 490, 'ralenti · amplitude exagérée', P.muted, 18)}` }],
  annotations: [
    { id: 'hp', x: 30, y: 130, width: 140, height: 260, label: 'Haut-parleur', description: 'La membrane avance et recule : elle pousse puis tire la couche d’air voisine.', color: P.ink },
    { id: 'couches', x: 170, y: 180, width: 700, height: 150, label: 'Compressions et dilatations', description: 'Les couches d’air se serrent puis s’écartent ; ces compressions avancent : c’est le son, une onde longitudinale. Chaque grain d’air oscille sur place autour de sa position, il ne voyage pas avec le son.', color: P.control },
  ],
  highlights: [{ id: 'grain', cx: AIR_X0 + 20 * 17, cy: 260, radius: 40, label: 'Un grain d’air' }],
};

// Deux photos de la même bosse : v = 2,0 m·s⁻¹, 1 m = 500 unités, ralenti ×5 ; t₁ = 0,25 s (pic en x₁ = 350),
// t₂ = 0,55 s (pic en x₂ = 650) → d = 300 unités = 0,60 m, Δt = 0,30 s. y(x, t) = s(t − (x − 150)/1000), s = bosse de 0,1 s.
const FD_DUR = 5, FD_IM = 50, FD_K = 5;
const fdY = (x: number, t: number) => bosse(t - (x - 150) / 1000, 0.1, 34);
const fdLive = (x: number, t: number) => fdY(x, t / FD_K - 0.02);
const fdFlash = (tr: number) => instants(FD_DUR, FD_IM).map(t => { const u = t / FD_K - 0.02 - tr; return u >= 0 && u < 0.025 ? 1 : 0; });
const fdPhoto = (y: number, tr: number, nom: string, c: string) => `
  <rect x="236" y="${y + 6}" width="650" height="112" rx="4" fill="#000" opacity="0.35"/>
  <rect x="230" y="${y}" width="650" height="112" rx="4" fill="#f8fafc"/>
  <rect x="240" y="${y + 8}" width="630" height="76" fill="#1e293b"/>
  ${cordeOndulante(240, 870, y + 66, x => fdY(x, tr), { images: 1, pas: 6, epaisseur: 5 })}
  <text x="250" y="${y + 105}" font-size="19" font-weight="700" fill="${c === P.observed ? '#0e7490' : '#b45309'}" font-family="system-ui">${nom}</text>`;

export const ONDES_FRONT_DATES: ScientificSchema = {
  id: 'phys_croquis_front_dates',
  title: 'Mesurer la célérité entre deux photographies',
  subject: 'physics',
  keywords: ['célérité', 'front', 'distance', 'durée', 'photographies', 'chronophotographie', 'corde'],
  metadata: { ...META('Mesurer la célérité entre deux photographies'), drawingSteps: ['La bosse court le long de la corde', 'Photo à t₁ = 0,25 s : la bosse est en x₁', 'Photo à t₂ = 0,55 s : elle est en x₂', 'd = x₂ − x₁ = 0,60 m ; Δt = 0,30 s ; v = d / Δt = 2,0 m·s⁻¹'] },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'observation', label: 'La corde et les photos', delay: 0, svgContent: `${pencilDefs('phfd')}${defsPeinture('phfd')}${defsPhysique('phfd')}
      ${cordeOndulante(150, 900, 92, fdLive, { dur: FD_DUR, images: FD_IM, pas: 10, epaisseur: 6 })}
      ${mainQuiTient('phfd', t => [150, 92 - fdLive(150, t)], { dur: FD_DUR, images: FD_IM })}
      ${T(890, 40, 'ralenti ×5', P.muted, 18, 'end')}
      ${fdPhoto(160, 0.25, 't₁ = 0,25 s', P.observed)}${fdPhoto(300, 0.55, 't₂ = 0,55 s', P.control)}
      ${appareilPhoto('phfd', 840, 140, fdFlash(0.25), FD_DUR)}${appareilPhoto('phfd', 840, 280, fdFlash(0.55), FD_DUR)}` },
    { id: 'mesure', label: 'Mesure', delay: 600, svgContent: `
      <line x1="350" y1="190" x2="350" y2="455" stroke="${P.observed}" stroke-width="2.5" stroke-dasharray="7 6"/>
      <line x1="650" y1="330" x2="650" y2="455" stroke="${P.control}" stroke-width="2.5" stroke-dasharray="7 6"/>
      ${regle(300, 455, 400, 10)}
      ${T(350, 505, 'x₁', P.observed, 22)}${T(650, 505, 'x₂', P.control, 22)}
      ${T(500, 505, 'd = 0,60 m', P.ink, 21)}
      ${T(120, 455, 'Δt = 0,30 s', P.reference, 21)}${T(810, 505, 'v = 2,0 m·s⁻¹', P.positive, 21)}${T(120, 495, 'v = d / Δt', P.positive, 21)}` },
  ],
  annotations: [
    { id: 'photos', x: 230, y: 160, width: 650, height: 255, label: 'Deux photos', description: 'La même bosse photographiée à deux dates : elle a avancé de d = x₂ − x₁ pendant Δt = t₂ − t₁.', color: P.observed },
    { id: 'calc', x: 40, y: 430, width: 850, height: 85, label: 'Célérité', description: 'd = 0,60 m et Δt = 0,30 s, donc v = d / Δt = 2,0 m·s⁻¹ (d en m, Δt en s).', color: P.positive },
  ],
  highlights: [{ id: 'd', cx: 500, cy: 470, radius: 170, label: 'd = x₂ − x₁' }],
};
