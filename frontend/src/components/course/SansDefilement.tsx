import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/**
 * Un tableau montré à l'élève tient TOUT ENTIER dans l'écran, sans défiler (user rule, 12 novembre 2026 — skill
 * cours-concentration « The screen »). Le contenu est mis à l'échelle (`zoom`) pour remplir la place disponible :
 * réduit s'il déborde, agrandi jusqu'à `agrandirMax` s'il reste de la place. Recalculé quand la place change
 * ou quand une ligne s'ajoute (la craie qui écrit).
 */
export default function SansDefilement({ children, agrandirMax = 1, className = '', style, centrer = false, zoomMin = 0.2 }: {
  children: ReactNode; agrandirMax?: number; className?: string; style?: CSSProperties; centrer?: boolean;
  /** Sous ce zoom, le texte serait illisible (téléphone en paysage) : il garde ce zoom et la zone défile. */
  zoomMin?: number;
}) {
  const zone = useRef<HTMLDivElement>(null);
  const contenu = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const z = zone.current, c = contenu.current;
    if (!z || !c) return;
    let derniere = 1, frame = 0;
    const ajuster = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const cs = getComputedStyle(z);
        const H = z.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const W = z.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        // Le plus grand zoom qui tient, cherché par dichotomie (14 novembre 2026) : à chaque zoom le texte revient à la
        // ligne autrement (plus étroit = plus haut), donc une seule estimation suivie de reculs restait bien trop petite
        // quand des dessins partagent la largeur (zoom 0,47 pour un contenu qui n'occupait qu'un tiers de la hauteur).
        const tient = (s: number) => {
          c.style.zoom = String(s);
          c.style.width = `${W / s}px`;
          return c.scrollHeight * s <= H + 1 && c.scrollWidth * s <= W + 1;
        };
        let bas = 0.2, haut = agrandirMax;
        if (tient(haut)) bas = haut;
        else for (let i = 0; i < 9; i++) { const m = (bas + haut) / 2; if (tient(m)) bas = m; else haut = m; }
        // trop petit pour être lu : il garde le zoom minimum et la zone défile (rare, surtout sur téléphone en paysage)
        if (bas < zoomMin) { tient(zoomMin); z.style.overflowY = 'auto'; derniere = zoomMin; }
        else { tient(bas); z.style.overflowY = ''; derniere = bas; }
      });
    };
    ajuster();
    const ro = new ResizeObserver(ajuster);
    ro.observe(z);
    // Une ligne qui grandit après son ajout (craie qui écrit, carte qui s'ouvre) ne change pas le DOM : sans ce second
    // observateur, le tableau débordait en bas jusqu'à la ligne suivante (04/12/2026, mode libre).
    ro.observe(c);
    const mo = new MutationObserver(ajuster);
    mo.observe(c, { childList: true, subtree: true, characterData: true });
    return () => { ro.disconnect(); mo.disconnect(); cancelAnimationFrame(frame); void derniere; };
  }, [agrandirMax, zoomMin]);
  return (
    <div ref={zone} className={`min-h-0 flex-1 overflow-hidden ${centrer ? 'flex flex-col justify-center' : ''} ${className}`} style={style}>
      <div ref={contenu} style={{ transformOrigin: 'top left' }}>{children}</div>
    </div>
  );
}
