/**
 * La mise en page du cahier (24 novembre 2026, demande de l'utilisateur : « le cahier doit être plus organisé : les
 * définitions de côté, pas de texte écrit partout, des tableaux, des graphes, le titre au milieu, le début de paragraphe
 * à gauche… et une charte de couleurs »). Chaque ligne de `cahier` prend sa forme selon son début (skill
 * cahier-de-l-eleve, « Mise en page et charte ») ; la même charte dans tous les cours et toutes les matières :
 *
 *   « I. Titre »            titre de partie : au milieu, jaune craie, souligné
 *   « 1. Sous-titre »       à gauche, cyan, souligné          « a) … » : à gauche, vert clair
 *   « Définition : … »      encadré vert, étiquette « Définition »
 *   « Formule : … »         encadré jaune, la formule au milieu (avec ses unités)
 *   « Méthode : 1) … 2) …»  encadré bleu, une étape par ligne
 *   « Attention : … »       rose ; « Remarque : … » et « Exemple : … » : gris clair, en retrait
 *   « Donc … » / « Conclusion : … » / « Bilan : … »   ⇒ orange, en gras
 *   « | a | b | » (lignes qui se suivent)   un tableau ; la première ligne est l'en-tête ; « |---| » est ignorée
 *   le reste                 un paragraphe, blanc craie, qui commence à gauche
 */
import type { ReactNode } from 'react';
import { Formule } from '../Formule';

export const CHARTE = {
  titre: '#fde68a', sousTitre: '#67e8f9', sousSousTitre: '#86efac', texte: '#f5f1dc',
  definition: '#34d399', formule: '#fbbf24', methode: '#60a5fa', attention: '#fda4af', remarque: '#d4d4d8', conclusion: '#fdba74',
} as const;

// `i` : l'indice de la ligne source dans `textes` (le résumé à compléter y retrouve le trou de la ligne, 04/12/2026)
type Ligne =
  | { genre: 'titre' | 'sous-titre' | 'sous-sous-titre' | 'texte' | 'attention' | 'remarque' | 'exemple' | 'conclusion'; t: string; i: number }
  | { genre: 'definition' | 'formule'; t: string; i: number }
  | { genre: 'methode'; etapes: string[]; t: string; i: number }
  | { genre: 'tableau'; lignes: string[][]; sources: number[] };

const ROMAIN = /^\s*[IVXL]+\s*[.)\-–—]\s+/;
const NUMERO = /^\s*\d+\s*[.]\s+/;
const LETTRE = /^\s*[a-h]\)\s+/;
const PREFIXE = (mot: string) => new RegExp(`^\\s*${mot}\\s*:\\s*`, 'i');

function cellules(l: string) {
  return l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
}

/** Les lignes du cahier → leurs formes (les lignes « | … | » qui se suivent forment un seul tableau). */
export function formesCahier(textes: string[]): Ligne[] {
  const out: Ligne[] = [];
  for (const [i, brut] of textes.entries()) {
    const l = (brut || '').trim();
    if (!l) continue;
    if (l.startsWith('|')) {
      if (/^\|[\s:|-]+\|?$/.test(l)) continue;
      const der = out[out.length - 1];
      if (der && der.genre === 'tableau') { der.lignes.push(cellules(l)); der.sources.push(i); }
      else out.push({ genre: 'tableau', lignes: [cellules(l)], sources: [i] });
      continue;
    }
    if (ROMAIN.test(l)) out.push({ genre: 'titre', t: l, i });
    else if (NUMERO.test(l) && l.length <= 70 && !/[:;]\s*\S/.test(l.replace(NUMERO, ''))) out.push({ genre: 'sous-titre', t: l, i });
    else if (LETTRE.test(l) && l.length <= 70 && !/[:;]\s*\S/.test(l.replace(LETTRE, ''))) out.push({ genre: 'sous-sous-titre', t: l, i });
    else if (PREFIXE('Définition').test(l)) out.push({ genre: 'definition', t: l.replace(PREFIXE('Définition'), ''), i });
    else if (PREFIXE('Formules?').test(l)) out.push({ genre: 'formule', t: l.replace(PREFIXE('Formules?'), ''), i });
    else if (PREFIXE('Méthode').test(l)) {
      const reste = l.replace(PREFIXE('Méthode'), '');
      const etapes = reste.split(/\s*(?=\b\d\)\s)/).map(x => x.replace(/^\d\)\s*/, '').replace(/\s*;\s*$/, '').trim()).filter(Boolean);
      out.push({ genre: 'methode', etapes: etapes.length > 1 ? etapes : [reste], t: reste, i });
    }
    else if (PREFIXE('Attention').test(l)) out.push({ genre: 'attention', t: l.replace(PREFIXE('Attention'), ''), i });
    else if (PREFIXE('Remarque').test(l)) out.push({ genre: 'remarque', t: l.replace(PREFIXE('Remarque'), ''), i });
    else if (PREFIXE('Exemples?').test(l)) out.push({ genre: 'exemple', t: l.replace(PREFIXE('Exemples?'), ''), i });
    else if (/^\s*(Donc|Conclusion\s*:|Bilan\s*:|À retenir\s*:)/i.test(l)) out.push({ genre: 'conclusion', t: l.replace(/^\s*(Conclusion|Bilan|À retenir)\s*:\s*/i, ''), i });
    else out.push({ genre: 'texte', t: l, i });
  }
  return out;
}

function Etiquette({ texte, couleur }: { texte: string; couleur: string }) {
  return <span data-etiquette className="mr-2 inline-block rounded px-1.5 align-middle text-[0.62em] font-bold uppercase tracking-wide text-slate-950" style={{ background: couleur, fontFamily: 'system-ui, sans-serif' }}>{texte}</span>;
}

/** Le texte d'une partie du cahier, mis en page (craie sur le tableau vert). */
export default function LignesCahier({ textes, className = '', rendre }: {
  textes: string[]; className?: string;
  /** dessine un texte de la ligne source `i` (défaut : la formule telle quelle) ; le résumé à compléter y pose ses trous */
  rendre?: (t: string, i: number) => ReactNode;
}) {
  const formes = formesCahier(textes);
  const R = (t: string, i: number) => (rendre ? rendre(t, i) : <Formule t={t} />);
  return (
    <div data-encre="fond-texte" className={`space-y-2.5 text-xl leading-snug md:text-2xl ${className}`} style={{ color: CHARTE.texte }}>
      {formes.map((f, k) => {
        switch (f.genre) {
          case 'titre':
            return <p key={k} data-encre="titre" className="pt-1 text-center text-[1.15em] font-semibold underline decoration-2 underline-offset-8" style={{ color: CHARTE.titre, textDecorationColor: `${CHARTE.titre}88` }}>{R(f.t, f.i)}</p>;
          case 'sous-titre':
            return <p key={k} data-encre="sous-titre" className="pt-1 underline underline-offset-4" style={{ color: CHARTE.sousTitre, textDecorationColor: `${CHARTE.sousTitre}66` }}>{R(f.t, f.i)}</p>;
          case 'sous-sous-titre':
            return <p key={k} data-encre="sous-sous-titre" className="pl-3" style={{ color: CHARTE.sousSousTitre }}>{R(f.t, f.i)}</p>;
          case 'definition':
            return <div key={k} data-encre="cadre-definition" className="rounded-lg border-2 px-3 py-1.5" style={{ borderColor: CHARTE.definition, background: '#34d39914' }} dir="auto"><Etiquette texte="Définition" couleur={CHARTE.definition} />{R(f.t, f.i)}</div>;
          case 'formule': {
            // la formule seule, en grand ; ce que veut dire chaque lettre (après le premier « ; »), en petit dessous
            const [formule, ...sens] = f.t.split(/\s+;\s+/);
            return (
              <div key={k} data-encre="cadre-formule" className="mx-auto w-fit max-w-full rounded-lg border-2 px-4 py-1.5 text-center" style={{ borderColor: CHARTE.formule, background: '#fbbf2414' }}>
                <div className="text-[1.05em]">{R(formule, f.i)}</div>
                {sens.length > 0 && <div className="mt-0.5 text-[0.72em]" style={{ color: CHARTE.remarque }}>{R(sens.join(' ; '), f.i)}</div>}
              </div>);
          }
          case 'methode':
            return (
              <div key={k} data-encre="cadre-methode" className="rounded-lg border-2 px-3 py-1.5" style={{ borderColor: CHARTE.methode, background: '#60a5fa14' }}>
                <Etiquette texte="Méthode" couleur={CHARTE.methode} />
                {f.etapes.length > 1
                  ? <ol className="mt-1 list-decimal space-y-0.5 pl-7">{f.etapes.map((e, j) => <li key={j}>{R(e, f.i)}</li>)}</ol>
                  : R(f.t, f.i)}
              </div>);
          case 'attention':
            return <p key={k} data-encre="attention" style={{ color: CHARTE.attention }}><Etiquette texte="Attention" couleur={CHARTE.attention} />{R(f.t, f.i)}</p>;
          case 'remarque':
            return <p key={k} data-encre="remarque" className="pl-4 text-[0.92em]" style={{ color: CHARTE.remarque }}><Etiquette texte="Remarque" couleur={CHARTE.remarque} />{R(f.t, f.i)}</p>;
          case 'exemple':
            return <p key={k} data-encre="remarque" className="pl-4 text-[0.92em] italic" style={{ color: CHARTE.remarque }}><Etiquette texte="Exemple" couleur={CHARTE.remarque} />{R(f.t, f.i)}</p>;
          case 'conclusion':
            return <p key={k} data-encre="conclusion" className="font-semibold" style={{ color: CHARTE.conclusion }}>⇒ {R(f.t, f.i)}</p>;
          case 'tableau': {
            const [tete, ...corps] = f.lignes;
            return (
              <div key={k} className="overflow-x-auto">
                <table className="mx-auto border-collapse text-[0.85em]">
                  <thead><tr>{tete.map((c, j) => <th key={j} data-encre="sous-titre" className={`border px-2.5 py-1 font-semibold ${c.length <= 12 ? 'whitespace-nowrap' : ''}`} style={{ borderColor: '#f5f1dc66', color: CHARTE.titre }}>{R(c, f.sources[0])}</th>)}</tr></thead>
                  <tbody>{corps.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`border px-2.5 py-1 text-center ${c.length <= 12 ? 'whitespace-nowrap' : ''}`} style={{ borderColor: '#f5f1dc66' }}>{R(c, f.sources[i + 1])}</td>)}</tr>)}</tbody>
                </table>
              </div>);
          }
          default:
            return <p key={k} dir="auto">{R(f.t, f.i)}</p>;
        }
      })}
    </div>
  );
}
