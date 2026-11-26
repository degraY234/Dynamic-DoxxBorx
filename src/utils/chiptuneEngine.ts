// ============================================================================
// Retro 8-Bit Chiptune Web Audio Synthesizer Engine
// Generates authentic multi-channel NES/GameBoy style music using Web Audio API
// ============================================================================

export interface ChiptuneTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  bpm: number;
  genre: string;
  albumArt: string;
  duration: number;
}

export const CHIPTUNE_TRACKS: ChiptuneTrack[] = [
  {
    id: '1',
    title: 'Pixel Quest 8-Bit',
    artist: 'Chiptune Hero',
    album: 'Retro Arcade Odyssey',
    bpm: 138,
    genre: 'Arcade Adventure',
    albumArt: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=200&auto=format&fit=crop&q=80',
    duration: 144,
  },
  {
    id: '2',
    title: 'Cyber Neon Horizon',
    artist: 'Vapor Wave 1984',
    album: 'Future Arcade OST',
    bpm: 126,
    genre: 'Synth Arcade',
    albumArt: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=200&auto=format&fit=crop&q=80',
    duration: 160,
  },
  {
    id: '3',
    title: 'Starlight Dungeon',
    artist: '8-Bit Knight',
    album: 'Lofi Castle Ruins',
    bpm: 108,
    genre: 'Chiptune Lo-Fi',
    albumArt: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=200&auto=format&fit=crop&q=80',
    duration: 180,
  },
  {
    id: '4',
    title: 'Arcade Boss Rush',
    artist: 'Glitch Master',
    album: 'Final Stage 99',
    bpm: 150,
    genre: 'Speed Chiptune',
    albumArt: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
    duration: 132,
  },
];

// Note frequencies in Hz
const N = {
  REST: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77,
  C6: 1046.50, Cs6: 1108.73, D6: 1174.66, Ds6: 1244.51, E6: 1318.51, G6: 1567.98,
};

// Melodies and basslines for each track (16 steps per pattern)
interface PatternStep {
  lead: number;
  bass: number;
  drum?: 'kick' | 'snare' | 'hihat' | null;
}

const TRACK_PATTERNS: PatternStep[][] = [
  // Track 1: Pixel Quest 8-Bit (Upbeat adventure, Key of C / Am)
  [
    { lead: N.E5, bass: N.C3, drum: 'kick' },
    { lead: N.E5, bass: N.C3, drum: 'hihat' },
    { lead: N.REST, bass: N.G3, drum: null },
    { lead: N.E5, bass: N.G3, drum: 'hihat' },
    { lead: N.REST, bass: N.C3, drum: 'snare' },
    { lead: N.C5, bass: N.C3, drum: 'hihat' },
    { lead: N.E5, bass: N.G3, drum: null },
    { lead: N.G5, bass: N.G3, drum: 'hihat' },
    { lead: N.REST, bass: N.A3, drum: 'kick' },
    { lead: N.G4, bass: N.A3, drum: 'hihat' },
    { lead: N.A4, bass: N.E3, drum: null },
    { lead: N.C5, bass: N.E3, drum: 'hihat' },
    { lead: N.D5, bass: N.F3, drum: 'snare' },
    { lead: N.B4, bass: N.F3, drum: 'hihat' },
    { lead: N.C5, bass: N.G3, drum: null },
    { lead: N.D5, bass: N.G3, drum: 'hihat' },

    { lead: N.G5, bass: N.C3, drum: 'kick' },
    { lead: N.E5, bass: N.C3, drum: 'hihat' },
    { lead: N.C5, bass: N.G3, drum: null },
    { lead: N.A4, bass: N.G3, drum: 'hihat' },
    { lead: N.B4, bass: N.A3, drum: 'snare' },
    { lead: N.C5, bass: N.A3, drum: 'hihat' },
    { lead: N.D5, bass: N.E3, drum: null },
    { lead: N.E5, bass: N.E3, drum: 'hihat' },
    { lead: N.F5, bass: N.F3, drum: 'kick' },
    { lead: N.E5, bass: N.F3, drum: 'hihat' },
    { lead: N.D5, bass: N.G3, drum: null },
    { lead: N.C5, bass: N.G3, drum: 'hihat' },
    { lead: N.B4, bass: N.G3, drum: 'snare' },
    { lead: N.C5, bass: N.G3, drum: 'hihat' },
    { lead: N.C5, bass: N.C3, drum: null },
    { lead: N.REST, bass: N.C3, drum: 'hihat' },
  ],

  // Track 2: Cyber Neon Horizon (Synthwave arcade, Key of Dm)
  [
    { lead: N.D5, bass: N.D3, drum: 'kick' },
    { lead: N.A4, bass: N.D3, drum: 'hihat' },
    { lead: N.F5, bass: N.A3, drum: null },
    { lead: N.E5, bass: N.A3, drum: 'hihat' },
    { lead: N.D5, bass: N.D3, drum: 'snare' },
    { lead: N.F5, bass: N.D3, drum: 'hihat' },
    { lead: N.A5, bass: N.A3, drum: null },
    { lead: N.G5, bass: N.A3, drum: 'hihat' },
    { lead: N.F5, bass: N.As4, drum: 'kick' },
    { lead: N.D5, bass: N.As4, drum: 'hihat' },
    { lead: N.G5, bass: N.F3, drum: null },
    { lead: N.F5, bass: N.F3, drum: 'hihat' },
    { lead: N.E5, bass: N.C3, drum: 'snare' },
    { lead: N.Cs5, bass: N.C3, drum: 'hihat' },
    { lead: N.D5, bass: N.D3, drum: null },
    { lead: N.E5, bass: N.D3, drum: 'hihat' },
  ],

  // Track 3: Starlight Dungeon (Lofi chill 8-bit, Key of G)
  [
    { lead: N.B4, bass: N.G3, drum: 'kick' },
    { lead: N.REST, bass: N.G3, drum: null },
    { lead: N.D5, bass: N.D3, drum: 'hihat' },
    { lead: N.G5, bass: N.D3, drum: null },
    { lead: N.Fs5, bass: N.E3, drum: 'snare' },
    { lead: N.E5, bass: N.E3, drum: null },
    { lead: N.D5, bass: N.B3, drum: 'hihat' },
    { lead: N.REST, bass: N.B3, drum: null },
    { lead: N.C5, bass: N.C3, drum: 'kick' },
    { lead: N.E5, bass: N.C3, drum: null },
    { lead: N.G5, bass: N.G3, drum: 'hihat' },
    { lead: N.B5, bass: N.G3, drum: null },
    { lead: N.A5, bass: N.D3, drum: 'snare' },
    { lead: N.G5, bass: N.D3, drum: null },
    { lead: N.Fs5, bass: N.D3, drum: 'hihat' },
    { lead: N.G5, bass: N.G3, drum: null },
  ],

  // Track 4: Arcade Boss Rush (Fast 150 bpm, Key of Em)
  [
    { lead: N.E5, bass: N.E3, drum: 'kick' },
    { lead: N.G5, bass: N.E3, drum: 'hihat' },
    { lead: N.B5, bass: N.E3, drum: 'kick' },
    { lead: N.E6, bass: N.E3, drum: 'snare' },
    { lead: N.Ds6, bass: N.B3, drum: 'hihat' },
    { lead: N.D6, bass: N.B3, drum: 'kick' },
    { lead: N.Cs6, bass: N.B3, drum: 'snare' },
    { lead: N.C6, bass: N.B3, drum: 'hihat' },
    { lead: N.B5, bass: N.C3, drum: 'kick' },
    { lead: N.A5, bass: N.C3, drum: 'hihat' },
    { lead: N.G5, bass: N.C3, drum: 'kick' },
    { lead: N.Fs5, bass: N.C3, drum: 'snare' },
    { lead: N.G5, bass: N.D3, drum: 'hihat' },
    { lead: N.A5, bass: N.D3, drum: 'kick' },
    { lead: N.B5, bass: N.Ds4, drum: 'snare' },
    { lead: N.Ds5, bass: N.Ds4, drum: 'hihat' },
  ],
];

class ChiptuneSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timerId: number | null = null;
  private currentTrackIdx: number = 0;
  private stepIdx: number = 0;
  private isPlaying: boolean = false;
  private volume: number = 0.35;
  private elapsedTime: number = 0;
  private listeners: Set<() => void> = new Set();

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public subscribe(cb: () => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentTrack(): ChiptuneTrack {
    return CHIPTUNE_TRACKS[this.currentTrackIdx];
  }

  public getCurrentTrackIndex(): number {
    return this.currentTrackIdx;
  }

  public getElapsedTime(): number {
    return Math.floor(this.elapsedTime);
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
    this.notify();
  }

  public seek(ratio: number) {
    const track = this.getCurrentTrack();
    this.elapsedTime = Math.max(0, Math.min(track.duration, ratio * track.duration));
    this.notify();
  }

  public getFrequencyData(): Uint8Array {
    if (!this.analyser) {
      return new Uint8Array(16);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public playTrack(trackIdx: number) {
    this.initContext();
    this.currentTrackIdx = (trackIdx + CHIPTUNE_TRACKS.length) % CHIPTUNE_TRACKS.length;
    this.stepIdx = 0;
    this.elapsedTime = 0;
    this.startPlayback();
  }

  public togglePlayPause(): boolean {
    this.initContext();
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.startPlayback();
      return true;
    }
  }

  public nextTrack() {
    this.playTrack(this.currentTrackIdx + 1);
  }

  public prevTrack() {
    this.playTrack(this.currentTrackIdx - 1);
  }

  public pause() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.notify();
  }

  private startPlayback() {
    if (!this.ctx || !this.masterGain) return;
    this.isPlaying = true;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
    }

    const track = CHIPTUNE_TRACKS[this.currentTrackIdx];
    // 16th note duration in ms
    const stepDurationMs = (60 / track.bpm / 4) * 1000;

    this.timerId = window.setInterval(() => {
      this.playStep();
      this.elapsedTime += stepDurationMs / 1000;
      if (this.elapsedTime >= track.duration) {
        this.nextTrack();
      }
      this.notify();
    }, stepDurationMs);

    this.notify();
  }

  private playStep() {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;

    const pattern = TRACK_PATTERNS[this.currentTrackIdx % TRACK_PATTERNS.length];
    const step = pattern[this.stepIdx % pattern.length];
    this.stepIdx++;

    const now = this.ctx.currentTime;
    const noteDuration = (60 / CHIPTUNE_TRACKS[this.currentTrackIdx].bpm / 4) * 0.9;

    // Channel 1: Lead Square Wave
    if (step.lead && step.lead > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(step.lead, now);

      // Chiptune vibrato (classic 8-bit vibrato)
      const vibrato = this.ctx.createOscillator();
      const vibratoGain = this.ctx.createGain();
      vibrato.frequency.value = 6;
      vibratoGain.gain.value = 4;
      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.frequency);
      vibrato.start(now);
      vibrato.stop(now + noteDuration);

      // Snappy envelope (ADSR)
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + noteDuration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + noteDuration);
    }

    // Channel 2: Triangle Bassline
    if (step.bass && step.bass > 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();

      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(step.bass, now);

      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.24, now + 0.01);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + noteDuration * 1.2);

      bassOsc.connect(bassGain);
      bassGain.connect(this.masterGain);

      bassOsc.start(now);
      bassOsc.stop(now + noteDuration * 1.25);
    }

    // Channel 3: Drums (Kick / Snare / Hi-Hat)
    if (step.drum === 'kick') {
      const kickOsc = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();

      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(140, now);
      kickOsc.frequency.exponentialRampToValueAtTime(32, now + 0.08);

      kickGain.gain.setValueAtTime(0.3, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      kickOsc.connect(kickGain);
      kickGain.connect(this.masterGain);

      kickOsc.start(now);
      kickOsc.stop(now + 0.09);
    } else if (step.drum === 'snare') {
      // Noise burst for 8-bit snare
      this.playNoiseBurst(now, 0.08, 0.15);
    } else if (step.drum === 'hihat') {
      // Short crisp noise burst
      this.playNoiseBurst(now, 0.025, 0.06);
    }
  }

  private playNoiseBurst(startTime: number, duration: number, volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1000, startTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(volume, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    whiteNoise.start(startTime);
    whiteNoise.stop(startTime + duration);
  }
}

// Global Singleton Chiptune Engine
export const chiptuneEngine = new ChiptuneSynthEngine();
