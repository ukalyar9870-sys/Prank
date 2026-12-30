export type PrankSoundId = 'boing' | 'siren' | 'whistle' | 'fail';

export interface PrankSoundOption {
  id: PrankSoundId;
  label: string;
  durationSec: number;
  description: string;
}

export const PRANK_SOUND_OPTIONS: PrankSoundOption[] = [
  {
    id: 'boing',
    label: 'Boing Fanfare',
    durationSec: 2.8,
    description: 'Bouncy spring boing followed by a goofy brass ta-da.',
  },
  {
    id: 'siren',
    label: 'Goofy Airhorn',
    durationSec: 2.6,
    description: 'Classic triple-blast comedic airhorn with wiggle tail.',
  },
  {
    id: 'whistle',
    label: 'Slide Whistle',
    durationSec: 2.5,
    description: 'Cartoon slide up, crisp pop, rapid wobble, and dive.',
  },
  {
    id: 'fail',
    label: 'Comic Wah-Wah',
    durationSec: 2.9,
    description: 'Dramatic descending cartoon trombone punchline.',
  },
];

const SAMPLE_RATE = 22050;

function clampSample(v: number): number {
  if (v > 1) return 1;
  if (v < -1) return -1;
  return v;
}

function envelope(t: number, start: number, end: number, attack = 0.015, release = 0.06): number {
  if (t < start || t > end) return 0;
  const local = t - start;
  const dur = end - start;
  const a = Math.min(1, local / Math.max(0.001, attack));
  const r = Math.min(1, (dur - local) / Math.max(0.001, release));
  return Math.max(0, Math.min(a, r));
}

function renderSoundSamples(soundId: PrankSoundId, sampleRate = SAMPLE_RATE): Float32Array<ArrayBuffer> {
  const option = PRANK_SOUND_OPTIONS.find((s) => s.id === soundId) ?? PRANK_SOUND_OPTIONS[0];
  const length = Math.floor(option.durationSec * sampleRate);
  const out = new Float32Array(new ArrayBuffer(length * 4));

  let phase1 = 0;
  let phase2 = 0;
  let phase3 = 0;

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const dt = 1 / sampleRate;
    let sample = 0;

    if (soundId === 'boing') {
      // 1. Goofy spring boing (0.0 -> 0.85s)
      if (t < 0.85) {
        const p = t / 0.85;
        const baseFreq = 190 + 210 * Math.pow(p, 0.7);
        const vib = Math.sin(2 * Math.PI * 16 * t) * (1 - p * 0.65) * 95;
        phase1 += 2 * Math.PI * (baseFreq + vib) * dt;
        const env = envelope(t, 0, 0.85, 0.01, 0.16);
        sample += (Math.sin(phase1) * 0.7 + Math.sin(phase1 * 2) * 0.25) * env * 0.7;
      }

      // 2. Comedy pop (0.88 -> 1.02s)
      if (t >= 0.88 && t <= 1.02) {
        const lt = t - 0.88;
        const f = 540 * Math.exp(-lt * 18) + 120;
        phase2 += 2 * Math.PI * f * dt;
        sample += Math.sin(phase2) * envelope(t, 0.88, 1.02, 0.004, 0.05) * 0.55;
      }

      // 3. Silly ta-da triad chord (1.06 -> 2.15s)
      if (t >= 1.06 && t <= 2.15) {
        const env = envelope(t, 1.06, 2.15, 0.02, 0.35);
        const wob = Math.sin(2 * Math.PI * 6.5 * t) * 4;
        const f1 = 523.25 + wob;
        const f2 = 659.25 + wob;
        const f3 = 783.99 + wob;
        sample +=
          (Math.sin(2 * Math.PI * f1 * t) * 0.34 +
            Math.sin(2 * Math.PI * f2 * t) * 0.28 +
            Math.sin(2 * Math.PI * f3 * t) * 0.24 +
            Math.sin(2 * Math.PI * f1 * 2 * t) * 0.08) *
          env *
          0.62;
      }

      // 4. Quick giggle chirp (2.2 -> 2.75s)
      if (t >= 2.2 && t <= 2.75) {
        const lt = t - 2.2;
        const chirpIdx = Math.floor(lt / 0.13);
        const local = lt - chirpIdx * 0.13;
        if (chirpIdx < 4) {
          const cf = 680 + chirpIdx * 95 + Math.sin(local * 45) * 90;
          phase3 += 2 * Math.PI * cf * dt;
          sample += Math.sin(phase3) * envelope(local, 0, 0.1, 0.008, 0.03) * 0.42;
        }
      }
    } else if (soundId === 'siren') {
      // Three comical party-horn blasts + goofy tail
      const blasts: Array<[number, number, number]> = [
        [0.02, 0.34, 415],
        [0.42, 0.74, 466],
        [0.82, 1.75, 523],
      ];
      for (const [s, e, freq] of blasts) {
        if (t >= s && t <= e) {
          const lt = t - s;
          const vibrato = s > 0.8 ? Math.sin(2 * Math.PI * 11 * lt) * 26 : 0;
          const f = freq + vibrato;
          const brass =
            Math.sin(2 * Math.PI * f * t) * 0.45 +
            Math.sin(2 * Math.PI * f * 1.5 * t) * 0.28 +
            Math.sin(2 * Math.PI * f * 2 * t) * 0.24 +
            Math.sin(2 * Math.PI * f * 3 * t) * 0.1;
          sample += Math.tanh(brass * 1.35) * envelope(t, s, e, 0.015, 0.08) * 0.58;
        }
      }
      if (t >= 1.82 && t <= 2.52) {
        const lt = t - 1.82;
        const f = 560 - lt * 420 + Math.sin(2 * Math.PI * 22 * lt) * 55;
        phase1 += 2 * Math.PI * f * dt;
        sample += Math.sin(phase1) * envelope(t, 1.82, 2.52, 0.01, 0.15) * 0.48;
      }
    } else if (soundId === 'whistle') {
      if (t < 0.75) {
        const p = t / 0.75;
        const f = 460 + 1320 * Math.pow(p, 1.15);
        phase1 += 2 * Math.PI * f * dt;
        sample += Math.sin(phase1) * envelope(t, 0, 0.75, 0.02, 0.03) * 0.45;
      } else if (t >= 0.78 && t < 0.94) {
        const lt = t - 0.78;
        const f = 900 * Math.exp(-lt * 20) + 160;
        phase2 += 2 * Math.PI * f * dt;
        sample += Math.sin(phase2) * envelope(t, 0.78, 0.94, 0.004, 0.04) * 0.65;
      } else if (t >= 0.98 && t < 2.38) {
        const p = (t - 0.98) / 1.4;
        const f = 1580 - 1200 * p + Math.sin(2 * Math.PI * 14 * t) * 120;
        phase3 += 2 * Math.PI * Math.max(180, f) * dt;
        sample += Math.sin(phase3) * envelope(t, 0.98, 2.38, 0.015, 0.18) * 0.45;
      }
    } else {
      // Comic descending trombone wah-wah-wah-wahh
      const notes: Array<[number, number, number, number]> = [
        [0.04, 0.44, 311.13, 293.66],
        [0.50, 0.90, 293.66, 277.18],
        [0.96, 1.36, 277.18, 261.63],
        [1.42, 2.75, 261.63, 220.0],
      ];
      for (const [s, e, fStart, fEnd] of notes) {
        if (t >= s && t <= e) {
          const p = (t - s) / (e - s);
          const vib = s > 1.4 ? Math.sin(2 * Math.PI * 6.5 * (t - s)) * 9 : 0;
          const f = fStart + (fEnd - fStart) * Math.pow(p, 1.4) + vib;
          phase1 += 2 * Math.PI * f * dt;
          const raw =
            Math.sin(phase1) * 0.6 +
            Math.sin(phase1 * 2) * 0.3 +
            Math.sin(phase1 * 3) * 0.16;
          sample += Math.tanh(raw * 1.15) * envelope(t, s, e, 0.025, 0.14) * 0.62;
        }
      }
    }

    out[i] = clampSample(sample * 0.88);
  }

  return out;
}

/**
 * Generates a real, self-contained 16-bit PCM mono WAV file bytes array.
 * Packed into app/src/main/res/raw/prank_sound.wav inside the Android ZIP export.
 */
export function generatePrankWavBytes(soundId: PrankSoundId = 'boing'): Uint8Array<ArrayBuffer> {
  const samples = renderSoundSamples(soundId, SAMPLE_RATE);
  const dataByteLength = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Audio format: PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Uint8Array(buffer);
}

/**
 * Lightweight Web Audio playback engine with lifecycle-safe start/stop/mute/loop.
 */
export class PrankAudioEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private buffers = new Map<PrankSoundId, AudioBuffer>();
  private currentId: PrankSoundId = 'boing';
  private isLooping = true;
  private isMuted = false;
  private onEndedCallback: (() => void) | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = this.isMuted ? 0 : 0.85;
      this.gainNode.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private getBuffer(id: PrankSoundId, ctx: AudioContext): AudioBuffer {
    const cached = this.buffers.get(id);
    if (cached) return cached;
    const samples = renderSoundSamples(id, SAMPLE_RATE);
    const buffer = ctx.createBuffer(1, samples.length, SAMPLE_RATE);
    buffer.copyToChannel(samples, 0);
    this.buffers.set(id, buffer);
    return buffer;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public setLoop(loop: boolean) {
    this.isLooping = loop;
    if (this.sourceNode) {
      this.sourceNode.loop = loop;
    }
  }

  public async play(
    id: PrankSoundId,
    loop: boolean,
    muted: boolean,
    onEnded?: () => void
  ): Promise<'playing' | 'blocked'> {
    this.currentId = id;
    this.isLooping = loop;
    this.isMuted = muted;
    this.onEndedCallback = onEnded ?? null;

    const ctx = this.ensureContext();
    if (!ctx || !this.gainNode) return 'blocked';

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      return 'blocked';
    }

    if (ctx.state !== 'running') {
      return 'blocked';
    }

    this.stopSourceOnly();

    const source = ctx.createBufferSource();
    source.buffer = this.getBuffer(this.currentId, ctx);
    source.loop = this.isLooping;
    this.gainNode.gain.setValueAtTime(this.isMuted ? 0 : 0.85, ctx.currentTime);
    source.connect(this.gainNode);

    source.onended = () => {
      if (this.sourceNode === source) {
        this.sourceNode = null;
        if (!this.isLooping && this.onEndedCallback) {
          this.onEndedCallback();
        }
      }
    };

    this.sourceNode = source;
    source.start(0);
    return 'playing';
  }

  private stopSourceOnly() {
    if (this.sourceNode) {
      const old = this.sourceNode;
      this.sourceNode = null;
      old.onended = null;
      try {
        old.stop();
      } catch {
        // already stopped
      }
      try {
        old.disconnect();
      } catch {
        // ignore
      }
    }
  }

  public stop() {
    this.onEndedCallback = null;
    this.stopSourceOnly();
  }

  public dispose() {
    this.stop();
    if (this.ctx) {
      const c = this.ctx;
      this.ctx = null;
      this.gainNode = null;
      void c.close();
    }
  }
}
