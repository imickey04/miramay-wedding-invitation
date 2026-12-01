// Flowing, graceful wedding-waltz tempo (F Major)
const MELODY = [
  [349.23, 0.95], // F4
  [392.00, 0.48], // G4
  [261.63, 0.48], // C4
  [523.25, 0.95], // C5
  [466.16, 0.48], // Bb4
  [440.00, 0.48], // A4
  [392.00, 1.05], // G4
  [440.00, 0.48], // A4
  [466.16, 0.48], // Bb4
  [440.00, 0.95], // A4
  [392.00, 0.48], // G4
  [349.23, 0.48], // F4
  [329.63, 0.48], // E4
  [349.23, 1.05], // F4
  [329.63, 0.48], // E4
  [293.66, 0.48], // D4
  [261.63, 1.45], // C4 (warm hold)
  [0, 0.65],
];

class AmbientWeddingAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.delay = null;
    this.droneOscs = [];
    this.timeoutId = null;
    this.isPlaying = false;
    this.noteIndex = 0;
    this.htmlAudio = null;
  }

  initSynthGraph() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Master volume
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.ctx.destination);

      // Warm Low-Pass Filter (removes toy/harsh high frequencies)
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 950;
      this.filter.Q.value = 0.8;

      // Lush Hall Echo / Reverb Loop
      this.delay = this.ctx.createDelay();
      this.delay.delayTime.value = 0.38;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.35;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.4;

      this.filter.connect(this.masterGain);
      this.filter.connect(this.delay);
      this.delay.connect(feedback);
      feedback.connect(this.delay);
      this.delay.connect(wetGain);
      wetGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  startWarmPad() {
    // Soft low-octave F3 + C4 velvet pad underneath
    const padFreqs = [174.61, 261.63];
    this.droneOscs = padFreqs.map((f) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.022, this.ctx.currentTime + 2.0);
      osc.connect(gain);
      gain.connect(this.filter);
      osc.start();
      return { osc, gain };
    });
  }

  stopWarmPad() {
    this.droneOscs.forEach(({ osc, gain }) => {
      try {
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);
        osc.stop(this.ctx.currentTime + 0.55);
      } catch {}
    });
    this.droneOscs = [];
  }

  playHarpNote(freq, duration) {
    if (!this.ctx || freq === 0) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Soft triangle wave shaped like a gentle harp/felt piano
    osc.type = 'triangle';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 1.4);

    osc.connect(gain);
    gain.connect(this.filter);

    osc.start(now);
    osc.stop(now + duration + 1.5);
  }

  scheduleNext() {
    if (!this.isPlaying) return;
    const [freq, duration] = MELODY[this.noteIndex];
    this.playHarpNote(freq, duration);
    this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    this.timeoutId = setTimeout(() => this.scheduleNext(), duration * 1000);
  }

  async start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // 1. Try playing real instrumental MP3 if placed at public/music/theme.mp3
    try {
      if (!this.htmlAudio) {
        this.htmlAudio = new Audio('/music/theme.mp3');
        this.htmlAudio.loop = true;
        this.htmlAudio.volume = 0.35;
      }
      await this.htmlAudio.play();
      return;
    } catch {
      // No MP3 file yet — fall back to upgraded reverb synth
      this.htmlAudio = null;
    }

    // 2. Upgraded Warm Pad + Reverb Harp Synth
    if (this.initSynthGraph()) {
      this.startWarmPad();
      this.scheduleNext();
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.ctx) {
      this.stopWarmPad();
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }
}

export const ambientAudio = new AmbientWeddingAudio();