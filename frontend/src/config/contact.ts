/** Le numéro WhatsApp de l'équipe : inscription, activation du compte, mot de passe oublié. */
export const WHATSAPP_NUMBER = '212641998700';
export const WHATSAPP_DISPLAY = '+212 641 998 700';

/** Lien WhatsApp vers l'équipe, avec un message déjà écrit. */
export function waLink(prefillText?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return prefillText ? `${base}?text=${encodeURIComponent(prefillText)}` : base;
}

/** Un numéro marocain saisi librement → forme internationale sans « + » (06… → 2126…). */
export function numeroInternational(brut: string): string {
  const d = (brut || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('212')) return d;
  if (d.startsWith('0')) return '212' + d.slice(1);
  if (d.length === 9) return '212' + d;
  return d;
}

/** Lien WhatsApp vers un numéro donné (un parent, un élève), avec le message déjà écrit. */
export function waVers(numero: string, texte: string): string {
  return `https://wa.me/${numeroInternational(numero)}?text=${encodeURIComponent(texte)}`;
}
