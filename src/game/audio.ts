/** Every sound of the game, synthesized with the Web Audio API: an original tune and cartoon effects. */

const NOTE_LENGTH = 0.15;
const LOOKAHEAD = 0.25;

// Original two-part tune in C major, as MIDI notes per eighth (0 is a rest).
const MELODY = [
  76, 0, 79, 76, 72, 0, 74, 76, 77, 0, 81, 77, 74, 0, 0, 0, 74, 0, 77, 74, 71, 0, 72, 74, 76, 79, 76, 72, 67, 0, 0, 0,
  76, 0, 79, 76, 84, 0, 83, 81, 77, 0, 81, 84, 81, 0, 77, 0, 79, 77, 76, 74, 71, 0, 74, 0, 72, 0, 76, 0, 72, 0, 0, 0,
];
const BASS = [48, 53, 55, 48, 48, 53, 55, 48];

const frequency = (note: number) => 440 * 2 ** ((note - 69) / 12);

export class GameAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private noteIndex = 0;
  private noteTime = 0;
  private muted: boolean;

  constructor(muted: boolean) {
    this.muted = muted;
  }

  /** Browsers only allow sound after a gesture, so call this from a tap or key press. */
  unlock(): void {
    if (!this.context) {
      if (typeof window.AudioContext === 'undefined') return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.context.destination);
    }
    if (this.context.state !== 'running') void this.context.resume();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 1;
  }

  startMusic(): void {
    this.stopMusic();
    if (!this.context || !this.master) return;
    this.music = this.context.createGain();
    this.music.connect(this.master);
    this.noteIndex = 0;
    this.noteTime = this.context.currentTime + 0.05;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), 60);
  }

  stopMusic(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.music?.disconnect();
    this.music = null;
  }

  suspend(): void {
    void this.context?.suspend();
  }

  dispose(): void {
    this.stopMusic();
    void this.context?.close();
    this.context = null;
    this.master = null;
  }

  jump(): void {
    this.tone(260, 0, 0.22, 'square', 0.07, 720);
  }

  pickup(): void {
    this.tone(988, 0, 0.07, 'triangle', 0.16);
    this.tone(1319, 0.07, 0.14, 'triangle', 0.16);
  }

  /** "Au au!" */
  bark(): void {
    for (const delay of [0, 0.19]) {
      this.tone(520, delay, 0.13, 'sawtooth', 0.14, 190);
      this.noise(delay, 0.08, 0.12, 900);
    }
  }

  /** Slide whistle down, a thud and a whine. */
  crash(): void {
    this.noise(0, 0.25, 0.4, 500);
    this.tone(1100, 0.05, 0.6, 'sine', 0.2, 140);
    this.noise(0.66, 0.18, 0.35, 250);
    this.tone(700, 0.95, 0.35, 'triangle', 0.14, 480);
  }

  horn(): void {
    for (const delay of [0, 0.16]) {
      this.tone(620, delay, 0.11, 'square', 0.07);
      this.tone(780, delay, 0.11, 'square', 0.05);
    }
  }

  whoosh(): void {
    this.noise(0, 0.3, 0.14, 2200);
  }

  fanfare(): void {
    [72, 76, 79, 84].forEach((note, i) => this.tone(frequency(note), 1.4 + i * 0.11, 0.2, 'square', 0.07));
  }

  private schedule(): void {
    if (!this.context || !this.music) return;
    // A suspended tab may leave the clock far ahead of the last scheduled note.
    if (this.noteTime < this.context.currentTime) this.noteTime = this.context.currentTime;
    while (this.noteTime < this.context.currentTime + LOOKAHEAD) {
      const at = this.noteTime - this.context.currentTime;
      const note = MELODY[this.noteIndex % MELODY.length] ?? 0;
      if (note) this.tone(frequency(note), at, NOTE_LENGTH * 0.9, 'square', 0.035, undefined, this.music);
      const root = BASS[Math.floor(this.noteIndex / 8) % BASS.length] ?? 48;
      // Syncopated bass, in the swing of a baião.
      const beat = this.noteIndex % 8;
      if (beat === 0 || beat === 3 || beat === 4) {
        this.tone(frequency(beat === 3 ? root + 7 : root), at, 0.2, 'triangle', 0.16, undefined, this.music);
      }
      if (beat % 2 === 1) this.noise(at, 0.04, 0.035, 6000, this.music);
      this.noteIndex += 1;
      this.noteTime += NOTE_LENGTH;
    }
  }

  private tone(
    from: number,
    delay: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    to?: number,
    output: AudioNode | null = this.master,
  ): void {
    if (!this.context || !output) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(output);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  private noise(delay: number, duration: number, volume: number, cutoff: number, output = this.master): void {
    if (!this.context || !output) return;
    const length = Math.ceil(this.context.sampleRate * duration);
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(output);
    source.start(this.context.currentTime + delay);
  }
}
