import { SyllableEnvelope } from './syllableEnvelope.js';

/**
 * Forme de la bouche tirée de la voix jouée, quelle que soit la langue.
 *
 * - `open` (0…1) : ouverture syllabe par syllabe (SyllableEnvelope), plus grande sur « a », fermée dans les silences ;
 * - `wide` (−1…1) : large sur « i, é » (second formant haut), arrondie sur « ou, o » ;
 * - `hiss` (0…1) : dents serrées sur « s, ch, f ».
 * La moyenne glissante de la voix sert de repère : les mêmes réglages valent pour toutes les voix.
 * La sortie est retardée de la latence audio, comme l'enveloppe.
 */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export class MouthShaper {
  constructor() { this.envelope = new SyllableEnvelope(); this.reset(); }

  /**
   * @param {number} rms
   * @param {{low:number, mid:number, front:number, high:number}} bands puissances moyennes : 250-600, 600-1100, 1700-2900, 4200-8000 Hz
   */
  push(rms, bands, dt, now, latency = 0) {
    const k = rate => 1 - Math.pow(1 - rate, dt * 60);               // mêmes vitesses à 30, 60 ou 120 images par seconde
    let syllable = this.envelope.push(rms, dt, now, 0);
    const voiced = rms > 0.012;
    if (voiced) {
      const low = bands.low + 1e-12, mid = bands.mid + 1e-12, ratio = Math.log10((bands.front + 1e-12) / (mid + low * 0.25));
      this.mean += (ratio - this.mean) * k(0.03);
      this.wide += (clamp((ratio - this.mean) / 0.75, -1, 1) - this.wide) * k(0.45);
      this.hiss += ((bands.high > low * 0.12 ? 1 : 0) - this.hiss) * k(0.5);
      this.vowel = clamp(0.97 + 0.45 * Math.log10(mid / low + 0.05), 0.45, 1);
    } else { this.wide -= this.wide * k(0.2); this.hiss -= this.hiss * k(0.3); }
    this.level += ((voiced ? Math.min(1, rms / Math.max(this.envelope.peak, 0.02) * 1.3) : 0) - this.level) * k(0.5);
    syllable = Math.min(1.05, 0.42 * this.level + 0.95 * syllable);
    const open = syllable * this.vowel * (1 - 0.22 * Math.max(0, this.wide)) * (1 - 0.45 * this.hiss);
    this.trail.push([now, open, this.wide, this.hiss]);
    while (this.trail.length > 2 && this.trail[0][0] < now - 0.6) this.trail.shift();
    const wanted = now - clamp(latency, 0, 0.45);
    let shape = this.trail[0];
    for (const entry of this.trail) { if (entry[0] <= wanted) shape = entry; else break; }
    return { open: shape[1], wide: shape[2], hiss: shape[3] };
  }

  reset() { this.envelope.reset(); this.mean = -1.2; this.wide = 0; this.hiss = 0; this.vowel = 0.8; this.level = 0; this.trail = []; }
}
