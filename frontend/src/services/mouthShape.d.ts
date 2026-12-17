export interface VoiceBands { low: number; mid: number; front: number; high: number }
export declare class MouthShaper {
  push(rms: number, bands: VoiceBands, dt: number, now: number, latency?: number): { open: number; wide: number; hiss: number };
  reset(): void;
}
