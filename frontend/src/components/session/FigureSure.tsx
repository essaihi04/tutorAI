import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * Un filet sous chaque figure de la séance (point 1 de l'audit du mode libre, 07/12/2026).
 *
 * Avant, une erreur dans un moteur de figure (tableau, scène 3D, simulation, exercice) remontait jusqu'à la racine :
 * React démontait tout et l'élève se retrouvait devant une page blanche, sans micro ni moyen de continuer. Ici, seule la
 * figure est remplacée par un message calme ; la séance continue (le prof, le micro, la discussion restent là).
 *
 * `resetKey` : quand il change (une nouvelle figure arrive), on réessaie d'afficher.
 */
interface Props {
  children: ReactNode;
  /** nom du moteur, pour le journal de la console */
  nom: string;
  resetKey?: unknown;
  /** ferme la figure (le bouton « Fermer » du message) */
  onFermer?: () => void;
  /** rien à la place (ex. l'avatar : la séance continue simplement sans lui) */
  silencieux?: boolean;
  /** la phrase affichée, quand ce n'est pas une figure de la séance (ex. une diapositive du cours) */
  message?: string;
  /** le libellé du second bouton (« Fermer » par défaut) */
  libelleFermer?: string;
}

interface State {
  erreur: Error | null;
  resetKey: unknown;
}

export default class FigureSure extends Component<Props, State> {
  state: State = { erreur: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(erreur: Error): Partial<State> {
    return { erreur };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (props.resetKey !== state.resetKey) return { resetKey: props.resetKey, erreur: null };
    return null;
  }

  componentDidCatch(erreur: Error, info: ErrorInfo) {
    console.error(`[FigureSure] ${this.props.nom} a planté :`, erreur, info.componentStack);
  }

  render() {
    if (!this.state.erreur) return this.props.children;
    if (this.props.silencieux) return null;
    return (
      <div role="alert" className="w-full h-full min-h-[8rem] flex flex-col items-center justify-center gap-3 p-4 text-center"
        style={{ fontFamily: "'Patrick Hand', cursive" }}>
        <p className="text-lg text-amber-100" dir="rtl">ما قدرتش نبين هاد الرسم، ولكن نقدرو نكملو</p>
        <p className="text-sm text-white/60">{this.props.message || "Cette figure n'a pas pu s'afficher. La séance continue : pose ta question."}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => this.setState({ erreur: null })}
            className="px-4 py-1.5 rounded-full text-sm text-white/85 border border-white/20 hover:bg-white/10 transition">
            Réessayer
          </button>
          {this.props.onFermer && (
            <button type="button" onClick={this.props.onFermer}
              className="px-4 py-1.5 rounded-full text-sm font-semibold text-[#0f2219] bg-amber-300 hover:bg-amber-200 transition">
              {this.props.libelleFermer || 'Fermer'}
            </button>
          )}
        </div>
      </div>
    );
  }
}
