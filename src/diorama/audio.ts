/**
 * audio.ts — Web Audio music box & sfx for The Gardener's Window.
 * Generates a soft looping melody from oscillators (no asset files).
 */

type Mode = "major" | "minor";

// Two simple melodies (frequencies in Hz). Major = warm. Minor = uneasy.
const MAJOR = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63]; // C E G A G E
const MINOR = [261.63, 311.13, 392.0, 415.3, 392.0, 311.13]; // C Eb G Ab G Eb

class MusicBox {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private muted = false;
  private mode: Mode = "major";
  private step = 0;

  /** Create AudioContext lazily — browsers require a user gesture. */
  private ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.06;
    this.master.connect(this.ctx.destination);
  }

  start() {
    this.ensure();
    if (!this.ctx || this.timer != null) return;
    const tick = () => {
      this.playNote();
      this.step = (this.step + 1) % 6;
      this.timer = window.setTimeout(tick, 540);
    };
    tick();
  }

  setMute(muted: boolean) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.06;
  }

  isMuted() { return this.muted; }

  setMode(mode: Mode) {
    this.mode = mode;
  }

  /** A single plucked-string-ish note via triangle osc + envelope. */
  private playNote() {
    if (!this.ctx || !this.master) return;
    const seq = this.mode === "minor" ? MINOR : MAJOR;
    const freq = seq[this.step];
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.7, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.55);
  }

  /** Short low "woof" — noise burst + low square. */
  bark() {
    this.ensure();
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.18);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  /** Soft chime for petals / key sparkles. */
  chime() {
    this.ensure();
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    [880, 1320].forEach((f, i) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.04 + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6 + i * 0.05);
      o.connect(g).connect(this.master!);
      o.start(t + i * 0.05);
      o.stop(t + 0.7 + i * 0.05);
    });
  }
}

export const musicBox = new MusicBox();
