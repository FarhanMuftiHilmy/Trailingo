/**
 * Melancholy Instrument Audio Engine (Web Audio API)
 *
 * Synthesizes a rich, expressive, dramatic bowed cello/strings instrument
 * with formant filtering, delayed vibrato LFO, sub-harmonic body resonance,
 * synthetic cathedral convolution reverb, and automated melancholy compositions.
 */

// Note frequency mapping for Melancholy D Minor / Dorian / Harmonic scale
export const MELANCHOLY_NOTES: Record<string, { freq: number; label: string; key: string }> = {
  D2: { freq: 73.42, label: 'D2 (Bass)', key: '1' },
  F2: { freq: 87.31, label: 'F2', key: '2' },
  G2: { freq: 98.0, label: 'G2', key: '3' },
  A2: { freq: 110.0, label: 'A2 (Drone)', key: '4' },
  Bb2: { freq: 116.54, label: 'B♭2', key: '5' },
  C3: { freq: 130.81, label: 'C3', key: '6' },
  'C#3': { freq: 138.59, label: 'C♯3', key: '7' },
  D3: { freq: 146.83, label: 'D3 (Tonic)', key: 'Q' },
  E3: { freq: 164.81, label: 'E3', key: 'W' },
  F3: { freq: 174.61, label: 'F3 (Minor 3rd)', key: 'E' },
  G3: { freq: 196.0, label: 'G3', key: 'R' },
  A3: { freq: 220.0, label: 'A3 (Dominant)', key: 'T' },
  Bb3: { freq: 233.08, label: 'B♭3 (Mournful)', key: 'Y' },
  'C#4': { freq: 277.18, label: 'C♯4 (Leading)', key: 'U' },
  D4: { freq: 293.66, label: 'D4 (High)', key: 'I' },
  E4: { freq: 329.63, label: 'E4 (Cry)', key: 'O' },
  F4: { freq: 349.23, label: 'F4', key: 'P' },
};

export interface MelancholyPiece {
  id: string;
  title: string;
  subtitle: string;
  bpm: number;
  timeSignature: string;
  notes: Array<{ note: string; duration: number; velocity?: number; delayAfter?: number }>;
  droneNote?: string;
}

export const MELANCHOLY_PIECES: MelancholyPiece[] = [
  {
    id: 'elegy_lost_echo',
    title: 'Elegy for Forgotten Echoes',
    subtitle: 'A somber, weeping D minor cello lament over a deep acoustic drone',
    bpm: 52,
    timeSignature: '3/4',
    droneNote: 'D2',
    notes: [
      { note: 'D3', duration: 1.8, velocity: 0.75, delayAfter: 0.2 },
      { note: 'F3', duration: 1.2, velocity: 0.85, delayAfter: 0.1 },
      { note: 'E3', duration: 1.6, velocity: 0.7, delayAfter: 0.2 },
      { note: 'D3', duration: 2.4, velocity: 0.65, delayAfter: 0.4 },
      { note: 'A2', duration: 1.5, velocity: 0.7, delayAfter: 0.2 },
      { note: 'Bb2', duration: 2.0, velocity: 0.85, delayAfter: 0.2 },
      { note: 'A2', duration: 2.8, velocity: 0.7, delayAfter: 0.5 },

      { note: 'D3', duration: 1.4, velocity: 0.8, delayAfter: 0.1 },
      { note: 'F3', duration: 1.5, velocity: 0.85, delayAfter: 0.1 },
      { note: 'A3', duration: 2.2, velocity: 0.95, delayAfter: 0.2 },
      { note: 'Bb3', duration: 2.4, velocity: 0.9, delayAfter: 0.2 },
      { note: 'A3', duration: 1.8, velocity: 0.85, delayAfter: 0.2 },
      { note: 'G3', duration: 1.5, velocity: 0.75, delayAfter: 0.1 },
      { note: 'F3', duration: 1.8, velocity: 0.7, delayAfter: 0.2 },
      { note: 'E3', duration: 2.2, velocity: 0.65, delayAfter: 0.3 },
      { note: 'C#3', duration: 2.0, velocity: 0.75, delayAfter: 0.2 },
      { note: 'D3', duration: 3.5, velocity: 0.8, delayAfter: 0.8 },
    ],
  },
  {
    id: 'lachrymae_chronos',
    title: 'Lachrymae of the Memory Devourer',
    subtitle: 'Dramatic G minor rising cello swells with dark melancholic accents',
    bpm: 56,
    timeSignature: '4/4',
    droneNote: 'G2',
    notes: [
      { note: 'G2', duration: 2.0, velocity: 0.7, delayAfter: 0.2 },
      { note: 'D3', duration: 1.8, velocity: 0.8, delayAfter: 0.1 },
      { note: 'Bb3', duration: 2.5, velocity: 0.95, delayAfter: 0.3 },
      { note: 'A3', duration: 1.8, velocity: 0.85, delayAfter: 0.2 },
      { note: 'F#3', duration: 2.0, velocity: 0.75, delayAfter: 0.2 },
      { note: 'G3', duration: 3.2, velocity: 0.85, delayAfter: 0.5 },

      { note: 'D3', duration: 1.4, velocity: 0.75, delayAfter: 0.1 },
      { note: 'Bb3', duration: 1.8, velocity: 0.9, delayAfter: 0.1 },
      { note: 'C4', duration: 2.0, velocity: 0.95, delayAfter: 0.2 },
      { note: 'D4', duration: 2.8, velocity: 1.0, delayAfter: 0.3 },
      { note: 'Bb3', duration: 2.0, velocity: 0.8, delayAfter: 0.2 },
      { note: 'A3', duration: 2.4, velocity: 0.75, delayAfter: 0.3 },
      { note: 'G3', duration: 3.8, velocity: 0.8, delayAfter: 0.8 },
    ],
  },
  {
    id: 'adagio_lost_synapses',
    title: 'Adagio for Lost Synapses',
    subtitle: 'Deep, brooding slow solo cello meditation in A minor',
    bpm: 48,
    timeSignature: '3/4',
    droneNote: 'A2',
    notes: [
      { note: 'A2', duration: 2.5, velocity: 0.75, delayAfter: 0.3 },
      { note: 'E3', duration: 2.0, velocity: 0.8, delayAfter: 0.2 },
      { note: 'F3', duration: 2.2, velocity: 0.9, delayAfter: 0.2 },
      { note: 'E3', duration: 1.8, velocity: 0.7, delayAfter: 0.2 },
      { note: 'D3', duration: 2.4, velocity: 0.65, delayAfter: 0.3 },
      { note: 'C3', duration: 2.8, velocity: 0.8, delayAfter: 0.3 },
      { note: 'B2', duration: 2.0, velocity: 0.7, delayAfter: 0.2 },
      { note: 'A2', duration: 4.0, velocity: 0.75, delayAfter: 0.8 },
    ],
  },
];

class MelancholyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;

  // Active playing note references
  private activeVoices: Map<string, { stop: () => void }> = new Map();
  private droneVoice: { stop: () => void } | null = null;

  // Sequencer state
  private isSequencePlaying: boolean = false;
  private currentPieceId: string | null = null;
  private sequenceTimeoutId: any = null;
  private currentNoteIndex: number = -1;
  private onNoteChangeCallback: ((note: string | null) => void) | null = null;
  private onPlayStateChangeCallback: ((isPlaying: boolean) => void) | null = null;

  // Sound settings
  public volume: number = 0.55;
  public reverbAmount: number = 0.45;
  public vibratoDepth: number = 1.0;
  public bowIntensity: number = 1.0;

  constructor() {
    // Lazy initialized on first interaction
  }

  private initContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master output
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Reverb routing
      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.setValueAtTime(1 - this.reverbAmount * 0.5, this.ctx.currentTime);
      this.dryGain.connect(this.masterGain);

      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.setValueAtTime(this.reverbAmount, this.ctx.currentTime);
      this.reverbGain.connect(this.masterGain);

      // Synthetic Cathedral Impulse
      this.reverbNode = this.createCathedralImpulse(this.ctx, 3.2, 2.2);
      this.reverbNode.connect(this.reverbGain);

      // Subtle warm feedback delay
      this.delayNode = this.ctx.createDelay();
      this.delayNode.delayTime.setValueAtTime(0.42, this.ctx.currentTime);
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.setValueAtTime(0.28, this.ctx.currentTime);

      const delayDamping = this.ctx.createBiquadFilter();
      delayDamping.type = 'lowpass';
      delayDamping.frequency.setValueAtTime(1200, this.ctx.currentTime);

      this.delayNode.connect(delayDamping);
      delayDamping.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayDamping.connect(this.reverbNode);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  /**
   * Generates a lush, dark synthetic impulse response for cathedral / gothic chamber reverb
   */
  private createCathedralImpulse(ctx: AudioContext, durationSec: number, decay: number): ConvolverNode {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = ctx.createBuffer(2, length, rate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const n = length - i;
      const factor = Math.pow(n / length, decay);
      // Soft high-frequency damping
      const t = i / rate;
      const damping = Math.exp(-t * 2.5);
      left[i] = ((Math.random() * 2 - 1) * factor * damping);
      right[i] = ((Math.random() * 2 - 1) * factor * damping);
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setReverb(val: number) {
    this.reverbAmount = Math.max(0, Math.min(1, val));
    if (this.reverbGain && this.dryGain && this.ctx) {
      this.reverbGain.gain.setTargetAtTime(this.reverbAmount, this.ctx.currentTime, 0.05);
      this.dryGain.gain.setTargetAtTime(1 - this.reverbAmount * 0.4, this.ctx.currentTime, 0.05);
    }
  }

  /**
   * Synthesize a single dramatic melancholy cello voice
   */
  public playNote(
    freqOrName: number | string,
    duration: number = 2.0,
    velocity: number = 0.8,
    isDrone: boolean = false
  ): { stop: () => void } {
    const ctx = this.initContext();
    const now = ctx.currentTime;

    let freq: number;
    if (typeof freqOrName === 'string') {
      const lookup = MELANCHOLY_NOTES[freqOrName];
      freq = lookup ? lookup.freq : 146.83; // fallback D3
    } else {
      freq = freqOrName;
    }

    // 1. Voice Gain & Envelope
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0, now);

    // Bowing attack curve: slow and expressive
    const attackTime = isDrone ? 0.8 : 0.22 / this.bowIntensity;
    const peakGain = (isDrone ? 0.35 : 0.65) * velocity;
    voiceGain.gain.linearRampToValueAtTime(peakGain, now + attackTime);

    // Sustain level
    const sustainLevel = peakGain * 0.85;
    voiceGain.gain.setTargetAtTime(sustainLevel, now + attackTime, 0.3);

    // Release phase
    const releaseTime = isDrone ? 1.5 : 0.75;
    const noteEndTime = now + duration;
    voiceGain.gain.setValueAtTime(sustainLevel, noteEndTime);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, noteEndTime + releaseTime);

    // 2. Primary Bowed Sawtooth Oscillators (detuned for acoustic warmth)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq * 1.0035, now); // slight chorus detune

    // 3. Sub-harmonic Body Resonance (Sine 1 octave down)
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq * 0.5, now);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(isDrone ? 0.5 : 0.25, now);
    subOsc.connect(subGain);

    // 4. Delayed Vibrato LFO (crucial for melancholy cello expression)
    const vibrato = ctx.createOscillator();
    vibrato.frequency.setValueAtTime(5.2, now); // 5.2 Hz cello vibrato
    const vibratoGain = ctx.createGain();
    // Delayed vibrato swell
    const vibDepth = (freq * 0.015) * this.vibratoDepth;
    vibratoGain.gain.setValueAtTime(0, now);
    vibratoGain.gain.setValueAtTime(0, now + (isDrone ? 0.6 : 0.25));
    vibratoGain.gain.linearRampToValueAtTime(vibDepth, now + (isDrone ? 1.5 : 0.8));

    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc1.frequency);
    vibratoGain.connect(osc2.frequency);

    // 5. Formant & Body Resonance Filters (Cello Body Simulation)
    // Lowpass filter (warmth)
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    const cutoffFreq = Math.min(freq * 4.5, 1600);
    bodyFilter.frequency.setValueAtTime(cutoffFreq * 0.7, now);
    bodyFilter.frequency.linearRampToValueAtTime(cutoffFreq * 1.2, now + attackTime);
    bodyFilter.Q.setValueAtTime(2.2, now);

    // Formant Peaking Filter (woody cello cavity resonance around 450Hz)
    const formantFilter = ctx.createBiquadFilter();
    formantFilter.type = 'peaking';
    formantFilter.frequency.setValueAtTime(450, now);
    formantFilter.Q.setValueAtTime(1.8, now);
    formantFilter.gain.setValueAtTime(5.0, now);

    // Wiring voice graph
    osc1.connect(bodyFilter);
    osc2.connect(bodyFilter);
    subGain.connect(bodyFilter);

    bodyFilter.connect(formantFilter);
    formantFilter.connect(voiceGain);

    // Connect to dry output, reverb convolver, and delay
    if (this.dryGain) voiceGain.connect(this.dryGain);
    if (this.reverbNode) voiceGain.connect(this.reverbNode);
    if (this.delayNode && !isDrone) voiceGain.connect(this.delayNode);

    // Start oscillators
    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);
    vibrato.start(now);

    const stopTime = noteEndTime + releaseTime + 0.1;
    osc1.stop(stopTime);
    osc2.stop(stopTime);
    subOsc.stop(stopTime);
    vibrato.stop(stopTime);

    const voiceHandle = {
      stop: () => {
        try {
          const stopNow = ctx.currentTime;
          voiceGain.gain.cancelScheduledValues(stopNow);
          voiceGain.gain.setTargetAtTime(0.0001, stopNow, 0.15);
          setTimeout(() => {
            try {
              osc1.stop();
              osc2.stop();
              subOsc.stop();
              vibrato.stop();
            } catch (_) {}
          }, 300);
        } catch (_) {}
      },
    };

    return voiceHandle;
  }

  /**
   * Play an interactive note on the virtual cello keyboard/strings
   */
  public triggerInteractiveNote(noteName: string): { stop: () => void } {
    // If this note is already ringing, stop previous
    const existing = this.activeVoices.get(noteName);
    if (existing) {
      existing.stop();
      this.activeVoices.delete(noteName);
    }

    const voice = this.playNote(noteName, 2.5, 0.85);
    this.activeVoices.set(noteName, voice);
    return voice;
  }

  public releaseInteractiveNote(noteName: string) {
    const existing = this.activeVoices.get(noteName);
    if (existing) {
      existing.stop();
      this.activeVoices.delete(noteName);
    }
  }

  /**
   * Sequencer: Play a complete Melancholy Piece
   */
  public playPiece(pieceId: string = 'elegy_lost_echo', loop: boolean = true) {
    this.initContext();
    this.stopPiece(); // Stop any active sequence

    const piece = MELANCHOLY_PIECES.find((p) => p.id === pieceId) || MELANCHOLY_PIECES[0];
    this.isSequencePlaying = true;
    this.currentPieceId = piece.id;
    this.currentNoteIndex = 0;

    if (this.onPlayStateChangeCallback) {
      this.onPlayStateChangeCallback(true);
    }

    // Start deep acoustic drone if specified
    if (piece.droneNote) {
      this.droneVoice = this.playNote(piece.droneNote, 9999, 0.45, true);
    }

    const playNext = (index: number) => {
      if (!this.isSequencePlaying) return;

      if (index >= piece.notes.length) {
        if (loop) {
          // Restart after a breath
          this.sequenceTimeoutId = setTimeout(() => {
            playNext(0);
          }, 1500);
        } else {
          this.stopPiece();
        }
        return;
      }

      const noteDef = piece.notes[index];
      this.currentNoteIndex = index;

      if (this.onNoteChangeCallback) {
        this.onNoteChangeCallback(noteDef.note);
      }

      this.playNote(noteDef.note, noteDef.duration, noteDef.velocity || 0.8);

      const delayMs = (noteDef.duration + (noteDef.delayAfter || 0.2)) * 1000;
      this.sequenceTimeoutId = setTimeout(() => {
        playNext(index + 1);
      }, delayMs);
    };

    playNext(0);
  }

  public stopPiece() {
    this.isSequencePlaying = false;
    if (this.sequenceTimeoutId) {
      clearTimeout(this.sequenceTimeoutId);
      this.sequenceTimeoutId = null;
    }
    if (this.droneVoice) {
      this.droneVoice.stop();
      this.droneVoice = null;
    }
    this.currentNoteIndex = -1;
    if (this.onNoteChangeCallback) {
      this.onNoteChangeCallback(null);
    }
    if (this.onPlayStateChangeCallback) {
      this.onPlayStateChangeCallback(false);
    }
  }

  public isPlaying(): boolean {
    return this.isSequencePlaying;
  }

  public getCurrentPieceId(): string | null {
    return this.currentPieceId;
  }

  public subscribe(
    onNoteChange: (note: string | null) => void,
    onPlayStateChange: (isPlaying: boolean) => void
  ) {
    this.onNoteChangeCallback = onNoteChange;
    this.onPlayStateChangeCallback = onPlayStateChange;
  }
}

// Global Singleton for easy persistent playback across views
export const melancholyAudio = new MelancholyAudioEngine();
