import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * Le filet sous chaque page (10 décembre 2026).
 *
 * Sans lui, une erreur d'affichage n'importe où dans une page remontait jusqu'à la racine : React démontait tout et
 * l'élève restait devant un écran blanc, sans rien pour repartir. `FigureSure` protège déjà les figures de la séance ;
 * ici c'est la page entière qui est remplacée par un message, avec de quoi continuer.
 *
 * Cas à part : après une mise en ligne, un onglet resté ouvert demande un morceau de code qui n'existe plus
 * (« Failed to fetch dynamically imported module »). La page est alors rechargée toute seule, une seule fois.
 *
 * `resetKey` : quand il change (l'élève va sur une autre page), on réessaie d'afficher.
 */
interface Props {
  children: ReactNode;
  resetKey?: unknown;
}

interface State {
  erreur: Error | null;
  resetKey: unknown;
}

const RECHARGE = 'moalim:recharge-auto';
const MORCEAU_MANQUANT = /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i;

/** Recharge la page une fois pour un morceau de code manquant ; `false` si c'est déjà fait depuis moins d'une minute. */
function rechargerUneFois(): boolean {
  try {
    const avant = Number(sessionStorage.getItem(RECHARGE) || 0);
    if (Date.now() - avant < 60_000) return false;
    sessionStorage.setItem(RECHARGE, String(Date.now()));
  } catch {
    return false;   // sans mémoire de séance, on ne risque pas une boucle de rechargements
  }
  window.location.reload();
  return true;
}

export default class PageSure extends Component<Props, State> {
  state: State = { erreur: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(erreur: Error): Partial<State> {
    return { erreur };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (props.resetKey !== state.resetKey) return { resetKey: props.resetKey, erreur: null };
    return null;
  }

  componentDidCatch(erreur: Error, info: ErrorInfo) {
    console.error('[PageSure] la page a planté :', erreur, info.componentStack);
    if (MORCEAU_MANQUANT.test(String(erreur?.message || erreur))) rechargerUneFois();
  }

  render() {
    if (!this.state.erreur) return this.props.children;
    return (
      <div role="alert" className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#070718] p-6 text-center text-white">
        <p className="text-2xl text-white" dir="rtl" lang="ar">وقع مشكل صغير، ما تخافش</p>
        <p className="text-lg font-semibold">Cette page n'a pas pu s'afficher</p>
        <p className="max-w-md text-base text-white/70">Réessaie ; si rien ne change, recharge la page.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => this.setState({ erreur: null })}
            className="min-h-11 rounded-full border border-white/25 px-5 py-2 text-base text-white/90 transition hover:bg-white/10">
            Réessayer
          </button>
          <button type="button" onClick={() => window.location.reload()}
            className="min-h-11 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-cyan-400">
            Recharger la page
          </button>
          <a href="/" className="inline-flex min-h-11 items-center rounded-full px-4 py-2 text-base text-white/70 underline hover:text-white">
            Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }
}
