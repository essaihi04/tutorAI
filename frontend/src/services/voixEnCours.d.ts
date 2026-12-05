declare class VoixEnCours {
  readonly texte: string | null;
  publier(texte: string | null | undefined): void;
  subscribe(fn: (texte: string | null) => void): () => void;
}
export const voixEnCours: VoixEnCours;
