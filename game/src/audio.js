// Verdant Acres — tiny WebAudio synth. No sound files: every effect is a
// short oscillator blip made on the spot, and it stays silent until the
// player first clicks (browsers block audio before a gesture).

let audioCtx = null;

function context() {
  if (audioCtx) return audioCtx;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  } catch {
    return null;
  }
  return audioCtx;
}

function blip(muted, freq, durMs, type, gainVal, slideTo) {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + durMs / 1000);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durMs / 1000);
  } catch {
    // Headless or blocked audio: the game plays on silently.
  }
}

export const sfx = {
  plant(muted) { blip(muted, 320, 120, 'sine', 0.12, 520); },
  water(muted) { blip(muted, 700, 180, 'sine', 0.08, 240); },
  harvest(muted) { blip(muted, 520, 90, 'triangle', 0.14, 780); blip(muted, 780, 140, 'triangle', 0.1, 1040); },
  coin(muted) { blip(muted, 880, 90, 'square', 0.06, 1320); },
  till(muted) { blip(muted, 180, 100, 'sawtooth', 0.07, 120); },
  day(muted) { blip(muted, 440, 200, 'sine', 0.1, 660); },
  error(muted) { blip(muted, 160, 140, 'square', 0.06, 110); },
};
