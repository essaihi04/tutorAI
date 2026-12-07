import { useState } from 'react';
import LearningSession from '../pages/LearningSession';
import { wsService } from '../services/websocket';
import { useAuthStore } from '../stores/authStore';

/**
 * Banc local de la salle du mode libre (04/12/2026), DEV seulement : la vraie page `LearningSession mode="libre"`,
 * sans serveur. La connexion est simulée et `window.__rejouer(messages)` envoie à la page les messages que le
 * serveur enverrait (capturés depuis `_ouvrir_de_la_banque`), pour voir chaque figure de la banque à l'écran.
 */
function preparer() {
  const exp = Math.floor(Date.now() / 1000) + 3600 * 24;
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '');
  const jeton = `${b64({ alg: 'HS256' })}.${b64({ exp, sub: 'banc' })}.x`;
  localStorage.setItem('token', jeton);
  localStorage.removeItem('refresh_token');
  useAuthStore.setState({ token: jeton, isAuthenticated: true, student: { id: 'banc', full_name: 'Banc' } as never });
  const ws = wsService as unknown as {
    connect: () => Promise<void>; sendJson: (m: unknown) => void; handlers: Map<string, ((d: unknown) => void)[]>;
  };
  ws.connect = async () => {};
  // (07/12/2026) Banc de la conversation : ce que la page envoie est gardé (window.__envois), et le micro
  // continu se croit connecté.
  const envois: { t: number; type: string; octets?: number }[] = [];
  (window as unknown as { __envois: typeof envois }).__envois = envois;
  ws.sendJson = (m: unknown) => { envois.push({ t: performance.now(), type: String((m as { type?: string })?.type) }); };
  (ws as unknown as { sendAudio: (b: Blob) => void }).sendAudio = (b: Blob) => {
    envois.push({ t: performance.now(), type: 'audio', octets: b.size });
    (window as unknown as { __dernierAudio: Blob }).__dernierAudio = b;
  };
  Object.defineProperty(ws, 'isConnected', { get: () => true, configurable: true });
  (window as unknown as { __rejouer: (m: { type: string }[]) => void }).__rejouer = (messages) => {
    for (const m of messages) (ws.handlers.get(m.type) || []).forEach(h => h(m));
  };
}

export default function SalleLibreAudit() {
  const [pret] = useState(() => { preparer(); return true; });
  return pret ? <LearningSession mode="libre" /> : null;
}
