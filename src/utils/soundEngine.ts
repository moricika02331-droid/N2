import {
  KeyConfig,
  KeySoundCategory,
  KeySoundType,
  KeyboardTheme,
} from '../types/keyboard';

const PUNCTUATION_REGEX = /^[.,।॥!?;:'"()[\]{}\-—…@#$%^&*+=/\\~<>`]+$/;

export function resolveKeySoundCategory(
  key: KeyConfig,
  shifted = false
): KeySoundCategory | null {
  switch (key.type) {
    case 'enter':
      return 'enter';
    case 'backspace':
      return 'backspace';
    case 'space':
      return 'space';
    case 'shift':
      return 'shift';
    case 'mode_voice':
      return 'voice';
    case 'mode_symbols':
    case 'mode_numpad':
      return 'symbols';
    case 'char': {
      const ch = (shifted && key.shiftOutput ? key.shiftOutput : key.output).trim();
      if (ch.length > 0 && PUNCTUATION_REGEX.test(ch)) {
        return 'punctuation';
      }
      return null;
    }
    default:
      return null;
  }
}

class KeySoundEngine {
  private ctx: AudioContext | null = null;
  private audioPools = new Map<string, { pool: HTMLAudioElement[]; index: number }>();

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playCustomUrl(url: string, volume: number) {
    let entry = this.audioPools.get(url);
    if (!entry) {
      entry = {
        pool: Array.from({ length: 4 }, () => {
          const audio = new Audio(url);
          audio.preload = 'auto';
          return audio;
        }),
        index: 0,
      };
      this.audioPools.set(url, entry);
    }
    const audio = entry.pool[entry.index % entry.pool.length];
    entry.index += 1;
    audio.volume = volume;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  public playForKey(
    theme: KeyboardTheme,
    category: KeySoundCategory | null,
    isSpecial = false
  ) {
    if (theme.soundVolume <= 0) return;

    const override = category ? theme.keySounds?.[category] : undefined;
    if (override && override.soundType !== 'inherit') {
      this.play(
        override.soundType,
        theme.soundVolume,
        override.customSoundUrl,
        isSpecial
      );
      return;
    }

    this.play(theme.soundType, theme.soundVolume, theme.customSoundUrl, isSpecial);
  }

  public play(
    type: KeySoundType,
    volume: number,
    customUrl?: string,
    isSpecial = false
  ) {
    if (type === 'none' || volume <= 0) return;

    const clampedVol = Math.max(0, Math.min(1, volume));

    if (type === 'custom' && customUrl) {
      this.playCustomUrl(customUrl, clampedVol);
      return;
    }

    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === 'mechanical') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = isSpecial ? 320 : 460 + Math.random() * 45;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.035);

      gain.gain.setValueAtTime(clampedVol * 0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    } else if (type === 'soft_pop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const startFreq = isSpecial ? 280 : 380;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);

      gain.gain.setValueAtTime(clampedVol * 0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (type === 'typewriter') {
      const bufferSize = Math.floor(ctx.sampleRate * 0.035);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isSpecial ? 1200 : 2100, now);
      filter.Q.setValueAtTime(1.5, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(clampedVol * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.035);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } else if (type === 'waterdrop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isSpecial ? 420 : 580, now);
      osc.frequency.exponentialRampToValueAtTime(isSpecial ? 680 : 960, now + 0.055);

      gain.gain.setValueAtTime(clampedVol * 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    } else if (type === 'thock') {
      // Deep warm PBT keycap thock (great for Spacebar & Enter)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.065);

      gain.gain.setValueAtTime(clampedVol * 0.36, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (type === 'chime') {
      // Pleasant dual-tone chime (great for Voice key)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.setValueAtTime(988, now + 0.04);

      gain.gain.setValueAtTime(clampedVol * 0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === 'click_crisp') {
      // Sharp high-frequency micro-switch click (great for Shift & Punctuation)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1250, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);

      gain.gain.setValueAtTime(clampedVol * 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.024);
    }
  }
}

export const soundEngine = new KeySoundEngine();
