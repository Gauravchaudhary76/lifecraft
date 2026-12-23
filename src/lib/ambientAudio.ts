export type AmbientSoundId = 'none' | 'rain' | 'wind' | 'brown' | 'zen';

class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private stopFns: Array<() => void> = [];
  private activeId: AmbientSoundId = 'none';
  private volume = 0.35;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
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

    // Filtered noise generator for rain, wind, brown noise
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

  public playCompletionChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.11 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.9);
    });
  }

  public getActiveSound(): AmbientSoundId {
    return this.activeId;
  }
}

export const ambientAudio = new AmbientSoundEngine();
