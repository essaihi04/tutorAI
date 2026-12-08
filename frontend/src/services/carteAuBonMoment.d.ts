export interface AttenteCarte { recueA: number; aParle: boolean; silenceDepuis: number | null; question?: string }
export function motsDe(texte: string): string[];
export function laVoixPoseLaQuestion(phrase: string | null | undefined, question: string | null | undefined): boolean;
export const ATTENTE_SANS_VOIX_MS: number;
export const SILENCE_FIN_MS: number;
export const ATTENTE_MAX_MS: number;
export function etape(
  attente: AttenteCarte,
  voix: { maintenant: number; parle: boolean; phrase: string | null },
): { montrer: boolean; raison?: string; attente: AttenteCarte };
