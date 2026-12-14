// Tiny WebAudio sound effects, synthesized live: no audio files, no network.
// The context is created lazily on the first user gesture (browser policy).

let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, startOffset, duration, type = 'sine', volume = 0.16) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/** A bright two-note chime; pitch climbs a little with each find in a row. */
export function playFound(combo = 0) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.18, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.28, 'sine', 0.16);
}

/** A soft low thud for a wrong click. */
export function playWrong() {
  tone(150, 0, 0.22, 'triangle', 0.2);
  tone(105, 0.02, 0.26, 'triangle', 0.16);
}

/** A gentle sparkle when a hint is used. */
export function playHint() {
  tone(1180, 0, 0.16, 'sine', 0.1);
  tone(1560, 0.09, 0.22, 'sine', 0.09);
}

/** A short fanfare for finishing a level. */
export function playComplete() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.13, 0.4, 'sine', 0.17));
}

/** A descending sigh when time runs out. */
export function playTimeout() {
  [440, 349, 262].forEach((freq, i) => tone(freq, i * 0.18, 0.35, 'triangle', 0.15));
}
