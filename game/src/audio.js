// audio.js — tiny WebAudio synth: no files, no network. Every sound is a few oscillators.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
export function unlockAudio() { ensureContext(); }

export function playFind(streak = 1) {
  const base = 660 * Math.pow(1.059, Math.min(streak - 1, 6));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.28, 'sine', 0.16);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.10);
}
export function playWrong() {
  tone(150, 0, 0.22, 'sawtooth', 0.07);
  tone(112, 0.05, 0.26, 'sawtooth', 0.06);
}
export function playHint() {
  tone(1180, 0, 0.3, 'sine', 0.10);
  tone(1560, 0.1, 0.36, 'sine', 0.09);
}
export function playClick() { tone(520, 0, 0.08, 'triangle', 0.08); }
export function playWin() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.15));
}
export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.45, 'sine', 0.13));
}
