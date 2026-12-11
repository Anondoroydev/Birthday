/**
 * Audio Manager handling both custom uploaded audio and synthesized romantic music box chimes
 */

class RomanticAudioManager {
  private audioCtx: AudioContext | null = null;
  private isPlayingSynth = false;
  private synthInterval: any = null;
  private customAudio: HTMLAudioElement | null = null;
  private currentCustomUrl: string | null = null;
  private volume = 0.5;
  private isMuted = false;
  private onStateChange: ((isPlaying: boolean) => void) | null = null;

  constructor() {
    // Custom audio element
    if (typeof window !== 'undefined') {
      this.customAudio = new Audio();
      this.customAudio.loop = true;
      this.customAudio.volume = this.volume;
    }
  }

  public registerStateListener(listener: (isPlaying: boolean) => void) {
    this.onStateChange = listener;
  }

  private notify() {
    if (this.onStateChange) {
      this.onStateChange(this.isPlaying());
    }
  }

  public isPlaying(): boolean {
    if (this.customAudio && this.currentCustomUrl) {
      return !this.customAudio.paused;
    }
    return this.isPlayingSynth;
  }

  public setCustomAudio(url: string | null) {
    if (this.currentCustomUrl === url) return;

    const wasPlaying = this.isPlaying();
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.src = '';
    }
    this.stopSynth();

    this.currentCustomUrl = url;

    if (this.customAudio && url) {
      this.customAudio.src = url;
      this.customAudio.volume = this.isMuted ? 0 : this.volume;
      if (wasPlaying) {
        this.customAudio.play().catch(() => {});
      }
    } else if (wasPlaying) {
      this.startSynth();
    }
    this.notify();
  }

  public togglePlay(userInitiated = true) {
    if (this.isPlaying()) {
      this.pause();
    } else {
      this.play(userInitiated);
    }
  }

  public play(userInitiated = true) {
    if (this.customAudio && this.currentCustomUrl) {
      this.customAudio.play().then(() => {
        this.notify();
      }).catch(err => {
        console.warn('Audio play error:', err);
      });
      return;
    }

    this.startSynth();
    this.notify();
  }

  public pause() {
    if (this.customAudio && this.currentCustomUrl) {
      this.customAudio.pause();
    }
    this.stopSynth();
    this.notify();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.customAudio) {
      this.customAudio.volume = this.isMuted ? 0 : this.volume;
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.customAudio) {
      this.customAudio.volume = this.isMuted ? 0 : this.volume;
    }
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  // Romantic music box chime synthesizer using Web Audio API
  private initAudioContext() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  private playTone(freq: number, duration: number, timeOffset: number) {
    if (!this.audioCtx || this.isMuted) return;

    try {
      const startTime = this.audioCtx.currentTime + timeOffset;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const filter = this.audioCtx.createBiquadFilter();

      // Gentle bell / music box timbre (sine with warm overtone)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, startTime);

      // Bell envelope
      const baseGain = (this.isMuted ? 0 : this.volume) * 0.22;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(baseGain, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.1);
    } catch {
      // Ignore audio synthesis errors
    }
  }

  private startSynth() {
    this.initAudioContext();
    if (this.isPlayingSynth) return;
    this.isPlayingSynth = true;

    // F frequencies: C4, D4, E4, F4, G4, A4, B4, C5, D5, E5, F5, G5, A5
    const notes: Record<string, number> = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
      A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
      F5: 698.46, G5: 783.99, A5: 880.00, C6: 1046.50
    };

    // Romantic music box melody & gentle chords: Happy Birthday & sweet romantic arpeggios
    const pattern = [
      // Phrase 1 (Happy Birthday intro)
      { note: notes.C5, delay: 0.0, dur: 1.2 },
      { note: notes.G4, delay: 0.0, dur: 2.0 },
      { note: notes.C5, delay: 0.5, dur: 1.0 },
      { note: notes.D5, delay: 1.0, dur: 1.4 },
      { note: notes.C5, delay: 1.5, dur: 1.4 },
      { note: notes.F5, delay: 2.2, dur: 1.6 },
      { note: notes.A4, delay: 2.2, dur: 2.5 },
      { note: notes.E5, delay: 2.8, dur: 2.0 },

      // Phrase 2
      { note: notes.C5, delay: 4.0, dur: 1.0 },
      { note: notes.F4, delay: 4.0, dur: 2.0 },
      { note: notes.C5, delay: 4.5, dur: 1.0 },
      { note: notes.D5, delay: 5.0, dur: 1.4 },
      { note: notes.C5, delay: 5.5, dur: 1.4 },
      { note: notes.G5, delay: 6.2, dur: 1.8 },
      { note: notes.E4, delay: 6.2, dur: 2.5 },
      { note: notes.F5, delay: 7.0, dur: 2.2 },

      // Phrase 3 (Sweet romantic chime cascade)
      { note: notes.A4, delay: 8.5, dur: 1.4 },
      { note: notes.C5, delay: 8.8, dur: 1.4 },
      { note: notes.E5, delay: 9.1, dur: 1.4 },
      { note: notes.A5, delay: 9.4, dur: 2.0 },
      { note: notes.F5, delay: 10.0, dur: 1.6 },
      { note: notes.D5, delay: 10.6, dur: 1.6 },
      { note: notes.C5, delay: 11.2, dur: 2.5 },
      { note: notes.C4, delay: 11.2, dur: 3.0 },
    ];

    const loopLength = 13.5;

    const playSequence = () => {
      if (!this.isPlayingSynth) return;
      pattern.forEach(p => {
        this.playTone(p.note, p.dur, p.delay);
      });
    };

    playSequence();
    this.synthInterval = setInterval(() => {
      if (this.isPlayingSynth) {
        playSequence();
      }
    }, loopLength * 1000);
  }

  private stopSynth() {
    this.isPlayingSynth = false;
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  // Sound effects: celebratory sparkle chime or candle puff
  public playCandlePuff() {
    this.initAudioContext();
    if (!this.audioCtx || this.isMuted) return;
    try {
      const t = this.audioCtx.currentTime;
      // Soft gentle whoosh
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.3);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.35);

      // Chime of fulfillment
      setTimeout(() => {
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          this.playTone(freq, 1.2, idx * 0.12);
        });
      }, 250);
    } catch {}
  }

  // Cake cutting sound effect (crisp gentle whoosh + cheerful bell)
  public playKnifeCut() {
    this.initAudioContext();
    if (!this.audioCtx || this.isMuted) return;
    try {
      const t = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.25);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.3);

      setTimeout(() => {
        [783.99, 1046.50, 1318.51].forEach((freq, idx) => {
          this.playTone(freq, 0.9, idx * 0.08);
        });
      }, 180);
    } catch {}
  }

  // Eating / bite sound effect (cute pop & bright sparkle)
  public playBiteSound() {
    this.initAudioContext();
    if (!this.audioCtx || this.isMuted) return;
    try {
      const t = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, t);
      osc.frequency.exponentialRampToValueAtTime(850, t + 0.1);
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.2);

      setTimeout(() => {
        this.playTone(1046.50, 0.6, 0.05);
      }, 80);
    } catch {}
  }

  public playPaperUnfold() {
    this.initAudioContext();
    if (!this.audioCtx || this.isMuted) return;
    try {
      [659.25, 880.00, 1046.50].forEach((freq, idx) => {
        this.playTone(freq, 0.8, idx * 0.1);
      });
    } catch {}
  }
}

export const romanticAudio = new RomanticAudioManager();
