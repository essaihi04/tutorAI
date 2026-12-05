export function normaliser(texte: string): string;
export function motsCles(texte: string): { forts: Set<string>; nombres: Set<string> };
export function choisirCible(phrase: string, candidats: { id: string; texte: string; priorite?: number }[]): string | null;
export function ligneDeCraie(intitule: string, description?: string, cle?: string): string;
