/**
 * Écoute continue du mode libre (07/12/2026) : « parler au prof comme au téléphone ».
 *
 * Le micro reste ouvert. Un détecteur de voix (niveau RMS au-dessus du bruit de fond mesuré) ouvre une prise
 * quand l'élève parle et la ferme après un silence ; la prise part alors au serveur (MoulSot) en WAV 16 kHz.
 *
 * Pourquoi du PCM et pas MediaRecorder : l'enregistreur démarre APRÈS la détection, et la première syllabe
 * (« ش… ») était perdue. Ici on garde en permanence les 400 dernières ms : la prise commence avant le mot.
 *
 * La voix du prof : `echoCancellation` la retire du micro (Chrome l'applique aussi au son WebAudio de la page),
 * et pendant qu'il parle le seuil monte et la voix doit tenir plus longtemps — un reste d'écho ne coupe pas
 * le prof, l'élève qui parle vraiment, si.
 */

export interface EcouteContinueOptions {
  /** Le prof (ou le tableau) parle-t-il en ce moment ? */
  tuteurParle: () => boolean;
  /** L'élève vient de commencer à parler (le prof doit se taire tout de suite). */
  onDebut: () => void;
  /** Fin de la prise : WAV mono 16 kHz, durée de voix entendue (ms), niveau de crête (0..100). */
  onFin: (wav: Blob, voixMs: number, crete: number) => void;
  /** Prise trop courte pour être une phrase (toux, claquement) : rien n'est envoyé. */
  onAnnule?: () => void;
  /** Niveau du micro, 0..100, ~20 fois par seconde (anneau autour du bouton). */
  onNiveau?: (niveau: number) => void;
}

const SR_SORTIE = 16000;
const PRE_ROLL_MS = 400;
const SILENCE_FIN_MS = 1100;     // « ~1-1,5 s de silence » : 1,1 s, la fin de phrase la plus courte qui ne coupe pas l'élève qui réfléchit
const VOIX_MIN_MS = 350;         // en dessous : toux, « euh » isolé, claquement
const PRISE_MAX_MS = 30000;
const DEBUT_MS = 90;             // voix tenue avant d'ouvrir une prise (prof silencieux)
// (09/12/2026, l'utilisateur : « il doit arrêter de parler quand je parle, dans l'appel ») Sur 90 minutes d'appel en
// prod, une seule coupure pour une dizaine de prises de parole : pendant que le prof parle, l'annulation d'écho du
// navigateur écrase aussi la voix de l'élève, qui restait sous le seuil. Seuil plafonné plus bas, voix confirmée plus tôt.
const DEBUT_PENDANT_TUTEUR_MS = 220;  // voix tenue avant d'ouvrir une prise pendant que le prof parle
const SEUIL_MAX_PENDANT_TUTEUR = 0.07;
const VOIX_CONFIRMEE_PENDANT_TUTEUR_MS = 420;  // voix entendue (attente comprise) avant de couper le prof  // une voix normale (rms ~0,08-0,2 au téléphone) coupe toujours le prof
// (07/12/2026 soir, prod : « le tuteur et le croquis bougent et clignotent ») Avec le seuil plus bas, un reste
// d'écho ou une voix dans la pièce ouvrait une prise : le prof était coupé, l'avatar passait « écoute » puis la
// prise était annulée — à répétition. Pendant que le prof parle, onDebut (qui le coupe) n'est appelé qu'une fois
// VOIX_MIN_MS de vraie voix entendus ; une prise annulée avant ne change rien à l'écran.

export class EcouteContinue {
  private ctx: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private proc: ScriptProcessorNode | null = null;
  private puits: GainNode | null = null;
  private opts: EcouteContinueOptions;

  private ratio = 3;               // échantillons d'entrée par échantillon de sortie
  private reste = 0;               // phase du sous-échantillonnage
  private preRoll: Float32Array[] = [];
  private preRollEch = 0;
  private prise: Float32Array[] = [];
  private enPrise = false;
  private debutVoix = 0;           // début de la voix tenue (avant ouverture)
  private dernierSon = 0;
  private debutPrise = 0;
  private voixMs = 0;
  private crete = 0;
  private bruit = 0.004;           // bruit de fond estimé (RMS)
  private echo = 0;                // niveau moyen du micro pendant que le prof parle (son écho)
  private annonce = false;         // onDebut appelé pour la prise en cours
  private dernierNiveau = 0;

  constructor(opts: EcouteContinueOptions) {
    this.opts = opts;
  }

  get actif(): boolean {
    return !!this.proc;
  }

  get enTrainDeParler(): boolean {
    return this.enPrise;
  }

  demarrer(stream: MediaStream): void {
    this.arreter();
    const AC = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
      .AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) throw new Error('AudioContext indisponible');
    const ctx = new AC();
    this.ctx = ctx;
    this.ratio = ctx.sampleRate / SR_SORTIE;
    this.source = ctx.createMediaStreamSource(stream);
    // ScriptProcessor : déprécié mais partout (Safari compris), et sans fichier de worklet à servir.
    this.proc = ctx.createScriptProcessor(2048, 1, 1);
    this.puits = ctx.createGain();
    this.puits.gain.value = 0;     // le processeur doit être relié à la sortie pour tourner ; on n'y entend rien
    this.proc.onaudioprocess = (e) => this.traiter(e.inputBuffer.getChannelData(0));
    this.source.connect(this.proc);
    this.proc.connect(this.puits);
    this.puits.connect(ctx.destination);
    if (ctx.state === 'suspended') void ctx.resume();
  }

  arreter(): void {
    try { this.proc?.disconnect(); } catch { /* noop */ }
    try { this.source?.disconnect(); } catch { /* noop */ }
    try { this.puits?.disconnect(); } catch { /* noop */ }
    if (this.proc) this.proc.onaudioprocess = null;
    try { void this.ctx?.close(); } catch { /* noop */ }
    this.ctx = null; this.proc = null; this.source = null; this.puits = null;
    this.preRoll = []; this.preRollEch = 0; this.prise = []; this.enPrise = false; this.debutVoix = 0;
    this.annonce = false; this.echo = 0;
    this.opts.onNiveau?.(0);
  }

  /** Bloc d'entrée (~43 ms à 48 kHz) : sous-échantillonné, mesuré, gardé. */
  private traiter(entree: Float32Array): void {
    const maintenant = performance.now();
    let somme = 0;
    for (let i = 0; i < entree.length; i++) somme += entree[i] * entree[i];
    const rms = Math.sqrt(somme / entree.length);
    const bloc = this.sousEchantillonner(entree);
    const blocMs = (entree.length / (this.ctx?.sampleRate || 48000)) * 1000;

    const tuteur = this.opts.tuteurParle();
    // Seuil : au-dessus du bruit de fond ; plus haut pendant que le prof parle (reste d'écho), mais PLAFONNÉ.
    // (07/12/2026, prod : « je parle et il ne baisse pas sa voix ») Le bruit de fond se mesurait aussi pendant que le
    // prof parlait : son écho le faisait monter, et le seuil (× 6) avec lui — il fallait crier pour couper le prof.
    const seuil = tuteur
      ? Math.min(SEUIL_MAX_PENDANT_TUTEUR, Math.max(0.035, this.bruit * 6, this.echo * 2.5))
      : Math.max(0.018, this.bruit * 3);
    const voix = rms >= seuil;
    if (tuteur && !this.enPrise) {
      // l'écho du prof se mesure pendant qu'il parle (lentement : 300 ms de voix de l'élève ne le montent que d'un tiers)
      this.echo = this.echo * 0.95 + Math.min(rms, 0.05) * 0.05;
    } else if (!tuteur) {
      this.echo *= 0.98;
    }
    if (!voix && !this.enPrise && !tuteur) {
      // Le bruit de fond se mesure dans le silence, lentement (une voix ne le fait pas monter).
      this.bruit = this.bruit * 0.97 + Math.min(rms, 0.05) * 0.03;
    }

    const niveau = Math.min(100, Math.round(rms * 300));
    if (maintenant - this.dernierNiveau > 50) { this.dernierNiveau = maintenant; this.opts.onNiveau?.(niveau); }

    if (!this.enPrise) {
      this.garderPreRoll(bloc);
      if (voix) {
        if (!this.debutVoix) this.debutVoix = maintenant - blocMs;
        if (maintenant - this.debutVoix >= (tuteur ? DEBUT_PENDANT_TUTEUR_MS : DEBUT_MS)) this.ouvrir(maintenant, niveau);
      } else {
        this.debutVoix = 0;
      }
      return;
    }

    this.prise.push(bloc);
    if (niveau > this.crete) this.crete = niveau;
    // Fin de voix : seuil un peu plus bas qu'à l'ouverture, pour ne pas couper sur une fin de mot douce.
    if (rms >= seuil * 0.7) { this.dernierSon = maintenant; this.voixMs += blocMs; }
    if (!this.annonce && this.voixMs >= VOIX_CONFIRMEE_PENDANT_TUTEUR_MS) this.annoncer();
    if (maintenant - this.dernierSon >= SILENCE_FIN_MS || maintenant - this.debutPrise >= PRISE_MAX_MS) this.fermer();
  }

  private ouvrir(maintenant: number, niveau: number): void {
    this.enPrise = true;
    this.prise = this.preRoll;      // la prise commence AVANT le mot
    this.preRoll = []; this.preRollEch = 0;
    this.debutPrise = maintenant;
    this.dernierSon = maintenant;
    this.voixMs = maintenant - this.debutVoix;
    this.crete = niveau;
    this.debutVoix = 0;
    this.annonce = false;
    // prof silencieux : tout de suite ; prof qui parle : une fois la voix confirmée (voir DEBUT_PENDANT_TUTEUR_MS)
    if (!this.opts.tuteurParle()) this.annoncer();
  }

  private annoncer(): void {
    this.annonce = true;
    try { this.opts.onDebut(); } catch { /* noop */ }
  }

  private fermer(): void {
    const morceaux = this.prise;
    this.prise = []; this.enPrise = false;
    // ouverte pendant que le prof parlait et jamais confirmée : un bruit, rien n'est envoyé ni affiché
    if (!this.annonce && this.voixMs < VOIX_CONFIRMEE_PENDANT_TUTEUR_MS) return;
    if (this.voixMs < VOIX_MIN_MS) {
      if (this.annonce) this.opts.onAnnule?.();
      this.annonce = false;
      return;
    }
    if (!this.annonce) this.annoncer();
    // Le silence de fin ne sert à rien au serveur : on n'en garde que 300 ms.
    const total = morceaux.reduce((n, m) => n + m.length, 0);
    const garder = Math.max(0, total - Math.round(((SILENCE_FIN_MS - 300) / 1000) * SR_SORTIE));
    this.opts.onFin(wav16(morceaux, garder), Math.round(this.voixMs), this.crete);
  }

  private garderPreRoll(bloc: Float32Array): void {
    this.preRoll.push(bloc);
    this.preRollEch += bloc.length;
    const max = (PRE_ROLL_MS / 1000) * SR_SORTIE;
    while (this.preRoll.length > 1 && this.preRollEch - this.preRoll[0].length >= max) {
      this.preRollEch -= this.preRoll.shift()!.length;
    }
  }

  /** 48 kHz (ou 44,1) → 16 kHz, moyenne des échantillons de chaque pas (filtre passe-bas grossier, suffisant pour la parole). */
  private sousEchantillonner(entree: Float32Array): Float32Array {
    const r = this.ratio;
    const n = Math.floor((entree.length - this.reste) / r);
    const out = new Float32Array(Math.max(0, n));
    let pos = this.reste;
    for (let i = 0; i < n; i++) {
      const a = Math.floor(pos), b = Math.min(entree.length, Math.floor(pos + r));
      let s = 0;
      for (let j = a; j < b; j++) s += entree[j];
      out[i] = b > a ? s / (b - a) : 0;
      pos += r;
    }
    this.reste = pos - entree.length;
    if (this.reste < 0) this.reste = 0;
    return out;
  }
}

/** WAV PCM 16 bits mono 16 kHz, les `n` premiers échantillons des morceaux. */
function wav16(morceaux: Float32Array[], n: number): Blob {
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const ecrire = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ecrire(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ecrire(8, 'WAVE');
  ecrire(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR_SORTIE, true); v.setUint32(28, SR_SORTIE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  ecrire(36, 'data'); v.setUint32(40, n * 2, true);
  let o = 44, k = 0;
  for (const m of morceaux) {
    for (let i = 0; i < m.length && k < n; i++, k++, o += 2) {
      const x = Math.max(-1, Math.min(1, m[i]));
      v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true);
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}
