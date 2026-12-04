import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Formule } from '../Formule';

/**
 * Toute la leçon en un schéma circulaire (4 décembre 2026, demande de l'utilisateur : « l'élément essentiel au milieu,
 * les autres en cercle autour, et les liaisons de chaque élément »). La leçon au centre ; ses séances sur un premier
 * anneau, reliées au centre ; les blocs de chaque séance sur l'anneau extérieur, reliés à leur séance, avec leurs
 * mots-clés. Chaque branche a la couleur de sa séance. Un bloc touché rouvre sa page du résumé.
 *
 * Le dessin est calculé à une largeur de référence (au moins LARGEUR_MIN) puis réduit si l'écran est plus étroit :
 * jamais de défilement de côté.
 */
export interface MotSchema { cle: string; mot: string; etat: 'vide' | 'juste' | 'rate' }
export interface BlocSchema { pg: number; titre: string; mots: MotSchema[]; complet: boolean }
export interface SeanceSchema { titre: string; couleur: string; blocs: BlocSchema[] }

const LARGEUR_MIN = 700;
const L_BLOC = 156;
const L_SEANCE = 118;
const L_CENTRE = 150;

interface Point { x: number; y: number; a: number }

export default function SchemaLecon({ titre, seances, onOuvrir }: {
  titre: string; seances: SeanceSchema[]; onOuvrir: (pg: number) => void;
}) {
  const cadre = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(0);
  useLayoutEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const mesure = () => setLargeur(el.clientWidth);
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const W = Math.max(LARGEUR_MIN, largeur || LARGEUR_MIN);
  const echelle = largeur && largeur < LARGEUR_MIN ? largeur / LARGEUR_MIN : 1;

  // Les angles : chaque bloc a une place égale sur le tour, une demi-place sépare deux séances ; la séance se met au
  // milieu de ses blocs. On part du haut et on tourne dans le sens des aiguilles d'une montre.
  const plan = useMemo(() => {
    const nBlocs = seances.reduce((n, s) => n + s.blocs.length, 0);
    const places = nBlocs + seances.length * 0.6;
    const pas = (2 * Math.PI) / Math.max(1, places);
    const rx2 = W / 2 - L_BLOC / 2 - 6;
    const ry2 = Math.max(200, Math.min(320, nBlocs * 27));
    const rx1 = rx2 * 0.5;
    const ry1 = ry2 * 0.52;
    const H = 2 * ry2 + 150;
    const cx = W / 2;
    const cy = H / 2;
    let a = -Math.PI / 2 + pas * 0.3;
    const out = seances.map(s => {
      const blocs: (BlocSchema & Point)[] = s.blocs.map(b => {
        const p = { ...b, a, x: cx + rx2 * Math.cos(a), y: cy + ry2 * Math.sin(a) };
        a += pas;
        return p;
      });
      a += pas * 0.6;
      const am = blocs.length ? (blocs[0].a + blocs[blocs.length - 1].a) / 2 : a;
      return { ...s, blocs, a: am, x: cx + rx1 * Math.cos(am), y: cy + ry1 * Math.sin(am) };
    });
    return { seances: out, H, cx, cy };
  }, [seances, W]);

  // les liaisons : centre → séance en trait plein ; séance → bloc en courbe qui part vers l'extérieur
  const lien = (x1: number, y1: number, a1: number, x2: number, y2: number, a2: number) => {
    const k = 0.35 * Math.hypot(x2 - x1, y2 - y1);
    return `M ${x1} ${y1} C ${x1 + k * Math.cos(a1)} ${y1 + k * Math.sin(a1)}, ${x2 - k * Math.cos(a2)} ${y2 - k * Math.sin(a2)}, ${x2} ${y2}`;
  };

  return (
    <div ref={cadre} className="w-full overflow-hidden" style={{ height: plan.H * echelle }}>
      <div className="relative origin-top-left" style={{ width: W, height: plan.H, transform: echelle < 1 ? `scale(${echelle})` : undefined }}>
        {/* taille donnée en style : la feuille de base met `height: auto` aux svg, ce qui couperait les liaisons */}
        <svg className="absolute left-0 top-0 max-w-none overflow-visible" width={W} height={plan.H}
          style={{ width: W, height: plan.H }} viewBox={`0 0 ${W} ${plan.H}`} aria-hidden>
          {plan.seances.map((s, si) => (
            <g key={si}>
              <path d={lien(plan.cx, plan.cy, s.a, s.x, s.y, s.a)} stroke={s.couleur} strokeWidth={3.5} fill="none" strokeLinecap="round" />
              {s.blocs.map(b => (
                <path key={b.pg} d={lien(s.x, s.y, s.a, b.x, b.y, b.a)} stroke={s.couleur} strokeOpacity={0.75} strokeWidth={2} fill="none" strokeLinecap="round" />
              ))}
            </g>
          ))}
        </svg>

        {/* au centre : l'élément essentiel, la leçon */}
        <div className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] px-4 py-5 text-center text-[15px] font-bold leading-tight shadow-[0_0_30px_#fde68a33]"
          style={{ left: plan.cx, top: plan.cy, width: L_CENTRE, borderColor: '#fde68a', color: '#fde68a', background: '#173a2b' }}>
          {titre}
        </div>

        {plan.seances.map((s, si) => (
          <div key={si}>
            <div className="absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 px-2 py-1.5 text-center text-[12.5px] font-semibold leading-tight"
              style={{ left: s.x, top: s.y, width: L_SEANCE, borderColor: s.couleur, color: s.couleur, background: '#123326' }}>
              {s.titre}
            </div>
            {s.blocs.map(b => (
              <button key={b.pg} type="button" data-carte={b.pg} onClick={() => onOuvrir(b.pg)}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-[#102c21] px-2 py-1 text-left transition hover:brightness-125 print:border-black/40"
                style={{ left: b.x, top: b.y, width: L_BLOC, borderColor: `${s.couleur}aa` }}>
                <div className="text-[12px] font-medium leading-tight text-white/90">
                  <span className="mr-1 tabular-nums text-white/45">{b.pg + 1}.</span>{b.titre}
                  {b.complet && b.mots.length > 0 && <span className="pas-imprime ml-1 text-[10px]">✅</span>}
                </div>
                {b.mots.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-0.5">
                    {b.mots.map(m => (
                      <span key={m.cle} className="rounded-full px-1.5 py-px text-[10.5px] leading-tight"
                        style={m.etat === 'vide'
                          ? { background: '#ffffff10', color: '#ffffff60' }
                          : { background: m.etat === 'rate' ? '#fdba7422' : '#86efac1c', color: m.etat === 'rate' ? '#fdba74' : '#86efac' }}>
                        {m.etat === 'vide' ? '• • •' : <Formule t={m.mot} />}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
