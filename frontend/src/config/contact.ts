/** Le numéro WhatsApp de l'équipe : inscription, activation du compte, mot de passe oublié. */
export const WHATSAPP_NUMBER = '212641998700';
export const WHATSAPP_DISPLAY = '+212 641 998 700';

/** Lien WhatsApp vers l'équipe, avec un message déjà écrit. */
export function waLink(prefillText?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return prefillText ? `${base}?text=${encodeURIComponent(prefillText)}` : base;
}
