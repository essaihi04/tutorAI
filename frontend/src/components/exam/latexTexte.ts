/**
 * 08/12/2026 — le LaTeX « de texte » des sujets du national, hors des maths `$…$`.
 *
 * Capture de l'utilisateur (Physique-Chimie, rattrapage 2023, ex. 2, Q1) : le QCM s'affichait en
 * `\newline\begin{tabular}{|c|l|}\hline A & … \\\hline …` brut. KaTeX ne rend que les maths ; ce module
 * traduit, avant lui, ce que les saisies contiennent hors maths :
 *   - `\begin{tabular}…\end{tabular}` → un vrai tableau (jeton remplacé par du HTML) ;
 *   - `\newline`, `\par`, `\\`, `\n` écrit en toutes lettres, `\` en fin de ligne → retour à la ligne ;
 *   - `\boxed{…}` et `\begin{array}…\end{array}` laissés sans `$` → remis en maths ;
 *   - `\textbf{…}` → gras, `\textit{…}` / `\emph{…}` → texte, `\quad` → espace,
 *     `\begin{center}` / `\end{center}` → rien.
 */

/** Segments de maths, une fois `\(…\)` / `\[…\]` ramenés à `$…$` / `$$…$$`. */
export const MATHS = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;

/** Jeton d'un tableau extrait : `\u0000T3\u0000`. */
export const JETON_TABLEAU = /\u0000T(\d+)\u0000/g;

// `\n` suivi de lettres : ces commandes-là ne sont pas des retours à la ligne écrits en toutes lettres.
const COMMANDES_EN_N = new Set([
  'ne', 'neq', 'nu', 'nabla', 'nearrow', 'nwarrow', 'not', 'ni', 'neg', 'notin', 'nleq', 'ngeq',
  'newline', 'noindent', 'nolimits', 'normalsize',
]);

function nbDollars(s: string): number {
  let n = 0;
  for (let i = 0; i < s.length; i++) if (s[i] === '$' && s[i - 1] !== '\\') n++;
  return n;
}

/** Indice juste après l'accolade fermante qui répond à celle en `debut` (s[debut] === '{'), ou -1. */
function finAccolade(s: string, debut: number): number {
  let prof = 0;
  for (let i = debut; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') { i++; continue; }
    if (c === '{') prof++;
    else if (c === '}') { prof--; if (prof === 0) return i + 1; }
  }
  return -1;
}

/** Coupe `s` sur `sep` hors des maths `$…$` (et hors `\&` pour `&`). */
function couperHorsMaths(s: string, sep: '&' | '\\\\'): string[] {
  const out: string[] = [];
  let cour = '';
  let dollars = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && sep === '&' && s[i + 1] === '&') { cour += '\\&'; i++; continue; }
    if (c === '$' && s[i - 1] !== '\\') dollars++;
    if (dollars % 2 === 0 && s.startsWith(sep, i)) {
      out.push(cour); cour = ''; i += sep.length - 1; continue;
    }
    cour += c;
  }
  out.push(cour);
  return out;
}

export interface Tableau { lignes: string[][]; colonnes: number }

/** Remplace chaque `\begin{tabular}` hors maths par un jeton sur sa propre ligne. */
export function extraireTableaux(src: string, tableaux: Tableau[]): string {
  const OUVRE = '\\begin{tabular}';
  const FERME = '\\end{tabular}';
  let out = '';
  let i = 0;
  for (;;) {
    const a = src.indexOf(OUVRE, i);
    if (a < 0) break;
    const b = src.indexOf(FERME, a);
    if (b < 0 || nbDollars(src.slice(0, a)) % 2 === 1) {
      out += src.slice(i, a + OUVRE.length); i = a + OUVRE.length; continue;
    }
    let corps = a + OUVRE.length;
    while (src[corps] === ' ') corps++;
    if (src[corps] === '{') { const f = finAccolade(src, corps); if (f > 0 && f <= b) corps = f; }
    const lignes = couperHorsMaths(src.slice(corps, b), '\\\\')
      .map((l) => l.replace(/\\hline|\\cline\{[^}]*\}|\\toprule|\\midrule|\\bottomrule/g, '').trim())
      .filter((l) => l.length > 0)
      .map((l) => couperHorsMaths(l, '&').map((c) => c.trim()));
    if (!lignes.length) { out += src.slice(i, b + FERME.length); i = b + FERME.length; continue; }
    const colonnes = Math.max(...lignes.map((l) => l.length));
    tableaux.push({ lignes, colonnes });
    out += src.slice(i, a) + `\n\u0000T${tableaux.length - 1}\u0000\n`;
    i = b + FERME.length;
  }
  return out + src.slice(i);
}

/** `\boxed{…}` et `\begin{array}…\end{array}` laissés sans `$` : on les remet en maths. */
function remettreEnMaths(seg: string, gardes: string[]): string {
  let out = '';
  let i = 0;
  for (;;) {
    const box = seg.indexOf('\\boxed{', i);
    const arr = seg.indexOf('\\begin{array}', i);
    const a = box < 0 ? arr : arr < 0 ? box : Math.min(box, arr);
    if (a < 0) break;
    let fin: number;
    let affichage: boolean;
    if (a === arr) {
      const f = seg.indexOf('\\end{array}', a);
      fin = f < 0 ? -1 : f + '\\end{array}'.length;
      affichage = true;
    } else {
      fin = finAccolade(seg, a + '\\boxed'.length);
      affichage = false;
    }
    if (fin < 0) { out += seg.slice(i, a + 1); i = a + 1; continue; }
    const maths = seg.slice(a, fin).replace(/\n/g, ' ');
    gardes.push(affichage ? `$$${maths}$$` : `$${maths}$`);
    out += seg.slice(i, a) + `\u0001${gardes.length - 1}\u0001`;
    i = fin;
  }
  return out + seg.slice(i);
}

/** Le LaTeX de mise en page d'un segment de texte (hors maths). */
export function nettoyerTexte(seg: string): string {
  const gardes: string[] = [];
  let s = remettreEnMaths(seg, gardes);
  s = s
    .replace(/\\(?:begin|end)\{(?:center|flushleft|flushright)\}/g, '')
    .replace(/\\textbf\{([^{}]*)\}/g, '**$1**')
    .replace(/\\(?:textit|emph|text|mbox)\{([^{}]*)\}/g, '$1')
    .replace(/\\newline/g, '\n')
    .replace(/\\par(?![a-zA-Z])/g, '\n')
    .replace(/\\\\(?:\[[^\]]*\])?/g, '\n')
    .replace(/\\\n/g, '\n')
    .replace(/\\n([a-z]*)/g, (m, mot: string) => (COMMANDES_EN_N.has('n' + mot) ? m : '\n' + mot))
    .replace(/\\(?:quad|qquad)(?![a-zA-Z])/g, ' ')
    .replace(/\\(?:medskip|smallskip|bigskip|noindent)(?![a-zA-Z])/g, '');
  return s.replace(/\u0001(\d+)\u0001/g, (_, k: string) => gardes[Number(k)]);
}

/** Tout le texte : tableaux extraits, puis chaque segment hors maths nettoyé. */
export function preparerTexte(src: string, tableaux: Tableau[]): string {
  // `$\begin{array}…\end{array}$` sur plusieurs lignes : le `$…$` en ligne ne passe pas les retours,
  // on en fait des maths en bloc.
  const sansTableaux = extraireTableaux(src, tableaux)
    .replace(/(^|[^$])\$(\\begin\{array\}[\s\S]*?\\end\{array\})\$(?!\$)/g, (_, av: string, a: string) => `${av}$$${a.replace(/\n/g, ' ')}$$`);
  return sansTableaux
    .split(MATHS)
    .map((p, i) => (i % 2 === 0 ? nettoyerTexte(p) : p))
    .join('');
}
