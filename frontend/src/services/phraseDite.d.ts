export interface SuiviPhrase { flux: { texte: string; blocs: { debut: number; duree: number }[]; termine: boolean }[]; debit: number }
export const DEBIT_PAR_DEFAUT: number;
export function phrases(texte: string): string[];
export function nouveauSuivi(): SuiviPhrase;
export function ouvrirFlux(suivi: SuiviPhrase, texte: string): void;
export function ajouterBloc(suivi: SuiviPhrase, debut: number, duree: number): void;
export function fermerFlux(suivi: SuiviPhrase): void;
export function phraseAuTemps(suivi: SuiviPhrase, maintenant: number, vitesse?: number): string | null;
