export type AmbientSoundId = 'none' | 'rain' | 'wind' | 'brown' | 'zen';
export type CompletionSoundId = 'bell' | 'gong' | 'alarm' | 'none';

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private stopFns: Array<() => void> = [];
  private activeId: AmbientSoundId = 'none';
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  public async unlock(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // ignore if called outside gesture
      }
    }
    try {
      // Play 1 silent sample to permanently unlock audio output on Safari/Android/Chrome
      const buffer = ctx.createBuffer(1, 1, ctx.sampleRate || 44100);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.08);
    }
  }

  public stop(): void {
    for (const fn of this.stopFns) {
      try {
        fn();
      } catch {
        // ignore audio teardown errors
      }
    }
    this.stopFns = [];
    this.gainNode = null;
    this.activeId = 'none';
  }

  public play(soundId: AmbientSoundId, volume = this.volume): void {
    this.stop();
    this.volume = volume;
    if (soundId === 'none') return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.volume * 0.45;
    masterGain.connect(ctx.destination);
    this.gainNode = masterGain;
    this.activeId = soundId;

    if (soundId === 'zen') {
      const freqs = [174, 261.63, 392];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        oscGain.gain.value = idx === 0 ? 0.14 : 0.04;
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        this.stopFns.push(() => {
          osc.stop();
          osc.disconnect();
        });
      });
      return;
    }

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (soundId === 'brown') {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      } else {
        data[i] = white * 0.4;
      }
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    if (soundId === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.7;
    } else if (soundId === 'wind') {
      filter.type = 'lowpass';
      filter.frequency.value = 420;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 260;
    }

    noise.connect(filter);
    filter.connect(masterGain);
    noise.start();
    this.stopFns.push(() => {
      noise.stop();
      noise.disconnect();
      filter.disconnect();
    });
  }

  public async playCompletionChime(style: CompletionSoundId = 'bell'): Promise<void> {
    if (style === 'none') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // ignore
      }
    }

    const now = ctx.currentTime;

    const scheduleNote = (
      freq: number,
      startOffset: number,
      duration: number,
      peakGain: number,
      type: OscillatorType = 'sine'
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.05);
    };

    if (style === 'gong') {
      // Deep resonant meditation gong repeated softly twice
      [0, 1.35].forEach((offset) => {
        scheduleNote(196.0, offset, 1.6, 0.36, 'sine');
        scheduleNote(293.66, offset, 1.3, 0.18, 'triangle');
        scheduleNote(392.0, offset + 0.02, 1.1, 0.12, 'sine');
      });
      return;
    }

    if (style === 'alarm') {
      // Crisp 3-pulse digital chime alert
      [0, 0.6, 1.2].forEach((offset) => {
        scheduleNote(880, offset, 0.18, 0.3, 'triangle');
        scheduleNote(1174.66, offset + 0.18, 0.22, 0.34, 'triangle');
      });
      return;
    }

    // Default 'bell': bright 2-phrase ascending bell chime
    const phrases = [0, 1.15];
    const notes = [523.25, 659.25, 783.99, 1046.5];
    phrases.forEach((phraseOffset) => {
      notes.forEach((freq, i) => {
        scheduleNote(freq, phraseOffset + i * 0.12, 0.9, 0.28, 'sine');
      });
    });
  }

  public getActiveSound(): AmbientSoundId {
    return this.activeId;
  }
}

export const ambientAudio = new AmbientSoundEngine();
