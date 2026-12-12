/**
 * Les émojis du tableau clair (12/12/2026, capture de l'utilisateur : 🤔, ✏️, ✅ devenaient des taches sombres).
 *
 * Le filtre #encre recolore tout ce qui est écrit sur le tableau, émojis compris. Un émoji n'est pas une craie : il
 * doit garder ses couleurs. On l'entoure donc d'un <span data-couleurs-vraies> (que index.css rétablit).
 *
 * React garde la main sur le texte : on ne touche QUE les nœuds de texte que React ne suit pas un à un, c'est-à-dire
 * le texte unique d'un élément (React le remplace alors en bloc, et on recommence). Un nœud de texte suivi par React
 * (il porte une clé `__reactFiber$…`) est laissé tel quel : le couper ferait planter sa prochaine mise à jour. Si ce
 * nœud n'est fait que d'émojis et qu'il est seul dans son élément, c'est l'élément qui reçoit l'attribut.
 */
const EMOJI = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)(?:‍(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️?)|[\u{1F3FB}-\u{1F3FF}])*/gu;
const A_UN_EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️/u;
const HORS = 'script,style,textarea,input,select,svg,math,.katex,[contenteditable],[data-couleurs-vraies],[data-emoji-vrai]';

const suiviParReact = (n: Node) => Object.keys(n).some(k => k.startsWith('__reactFiber$'));

function traiter(texte: Text) {
  const v = texte.nodeValue || '';
  if (!A_UN_EMOJI.test(v)) return;
  const parent = texte.parentElement;
  if (!parent || !parent.closest('[data-tableau-surface]') || parent.closest(HORS)) return;
  if (suiviParReact(texte)) {
    // suivi par React : on ne le coupe pas ; s'il est seul et tout en émojis, son élément garde ses couleurs
    if (parent.childNodes.length === 1 && !v.replace(EMOJI, '').trim()) marquer(parent);
    return;
  }
  if (!v.replace(EMOJI, '').trim() && parent.childNodes.length === 1 && marquer(parent)) return;
  const morceaux = document.createDocumentFragment();
  let fin = 0;
  for (const m of v.matchAll(EMOJI)) {
    if (m.index! > fin) morceaux.append(v.slice(fin, m.index));
    const s = document.createElement('span');
    s.setAttribute('data-emoji-vrai', ''); s.textContent = m[0];
    morceaux.append(s);
    fin = m.index! + m[0].length;
  }
  if (!fin) return;
  if (fin < v.length) morceaux.append(v.slice(fin));
  texte.replaceWith(morceaux);
}
/** L'élément qui ne contient que l'émoji garde ses couleurs — sauf s'il a un fond ou un cadre (un bouton rond) :
 *  c'est tout le bouton qui serait retourné. `data-emoji-vrai` n'est jamais écrit par React. */
function marquer(el: Element): boolean {
  if (el.hasAttribute('data-emoji-vrai')) return true;
  const s = getComputedStyle(el);
  const nu = /rgba\(.*, 0\)|transparent/.test(s.backgroundColor) && s.backgroundImage === 'none' && parseFloat(s.borderTopWidth) === 0;
  if (nu) el.setAttribute('data-emoji-vrai', '');
  return nu;
}

function parcourir(racine: Node) {
  if (racine.nodeType === Node.TEXT_NODE) { traiter(racine as Text); return; }
  if (racine.nodeType !== Node.ELEMENT_NODE) return;
  const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  const textes: Text[] = [];
  while (marche.nextNode()) textes.push(marche.currentNode as Text);
  textes.forEach(traiter);
}

let lance = false;
/** À appeler quand le tableau passe en clair : une seule mise en route, puis les nouveaux textes sont suivis. */
export function garderLesEmojis() {
  if (lance || typeof MutationObserver === 'undefined') return;
  lance = true;
  let attente: Node[] = [], prevu = false;
  const vider = () => { prevu = false; const lot = attente; attente = []; lot.forEach(n => { if (n.isConnected) parcourir(n); }); };
  new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') attente.push(m.target);
      else m.addedNodes.forEach(n => { if (!(n instanceof Element && n.hasAttribute('data-emoji-vrai'))) attente.push(n); });
    }
    if (attente.length && !prevu) { prevu = true; requestAnimationFrame(vider); }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (document.body) parcourir(document.body);
}
