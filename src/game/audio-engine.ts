// Procedural Nusantara Dark Fantasy Soundscape & SFX via Web Audio API
// Zero external MP3 bloat; strictly gated behind user gesture and PlayerSettings.

class NusantaraAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private droneNodes: { stop: () => void }[] = [];
  private isPlayingBgm = false;
  private config = {
    master: 0.72,
    bgm: 0.6,
    sfx: 0.85,
    muted: false,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyGains();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public updateSettings(masterVolume: number, bgmVolume: number, sfxVolume: number, isMuted: boolean) {
    this.config = {
      master: Math.max(0, Math.min(1, masterVolume / 100)),
      bgm: Math.max(0, Math.min(1, bgmVolume / 100)),
      sfx: Math.max(0, Math.min(1, sfxVolume / 100)),
      muted: isMuted,
    };
    this.applyGains();
  }

  private applyGains() {
    if (!this.ctx || !this.masterGain || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const masterVal = this.config.muted ? 0 : this.config.master;
    this.masterGain.gain.setTargetAtTime(masterVal, now, 0.08);
    this.bgmGain.gain.setTargetAtTime(this.config.bgm * 0.24, now, 0.12);
    this.sfxGain.gain.setTargetAtTime(this.config.sfx * 0.55, now, 0.05);
  }

  public startAmbient(mode: 'hub' | 'lorong' | 'boss' = 'hub') {
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;
    if (this.isPlayingBgm) this.stopAmbient();

    // Javanese Pelog-inspired dark drone (D2 + A2 + F3 eerie shimmer)
    const freqs = mode === 'boss' ? [65.41, 98.0, 146.83] : mode === 'lorong' ? [73.42, 110.0, 164.81] : [82.41, 123.47, 196.0];
    const nodes: { stop: () => void }[] = [];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const voiceGain = ctx.createGain();

      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = f;

      filter.type = 'lowpass';
      filter.frequency.value = mode === 'boss' ? 420 : 300;

      lfo.frequency.value = 0.12 + idx * 0.07;
      lfoGain.gain.value = idx === 0 ? 0.04 : 0.025;
      voiceGain.gain.value = idx === 0 ? 0.35 : 0.15;

      lfo.connect(lfoGain);
      lfoGain.connect(voiceGain.gain);
      osc.connect(filter);
      filter.connect(voiceGain);
      voiceGain.connect(this.bgmGain!);

      osc.start();
      lfo.start();
      nodes.push({
        stop: () => {
          try {
            osc.stop();
            lfo.stop();
            osc.disconnect();
            voiceGain.disconnect();
          } catch {
            // ignore
          }
        },
      });
    });

    this.droneNodes = nodes;
    this.isPlayingBgm = true;
  }

  public stopAmbient() {
    this.droneNodes.forEach((n) => n.stop());
    this.droneNodes = [];
    this.isPlayingBgm = false;
  }

  public playSfx(kind: 'click' | 'keris' | 'rajah' | 'tangkis' | 'tulah' | 'victory' | 'defeat') {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.config.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (kind === 'keris') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (kind === 'rajah') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.44);
    } else if (kind === 'tangkis') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(410, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (kind === 'tulah') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.38);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.42);
    } else if (kind === 'victory') {
      [293.66, 369.99, 440, 587.33].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.2, now + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.45);
        o.connect(g);
        g.connect(this.sfxGain!);
        o.start(now + i * 0.09);
        o.stop(now + i * 0.09 + 0.46);
      });
      return;
    } else if (kind === 'defeat') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(196, now);
      osc.frequency.exponentialRampToValueAtTime(73.42, now + 0.65);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.72);
    }
  }
}

export const audioEngine = new NusantaraAudioEngine();
