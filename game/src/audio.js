// Sprout & Season — tiny generated sounds: a pop for planting, a splash
// for watering, a little chime for harvesting and a clink for coins.
// Everything is synthesised with WebAudio; the game ships no audio files
// and stays silent where audio is unavailable or not yet unlocked.

let ctx = null;

function audio() {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (!ctx) ctx = new window.AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur);
}

export function soundPlant() {
  tone(320, 0, 0.09, 'triangle', 0.1);
  tone(520, 0.05, 0.08, 'triangle', 0.07);
}

export function soundWater() {
  tone(900, 0, 0.16, 'sine', 0.04);
  tone(620, 0.04, 0.18, 'sine', 0.045);
  tone(430, 0.08, 0.2, 'sine', 0.04);
}

export function soundHarvest() {
  tone(660, 0, 0.09, 'triangle', 0.08);
  tone(880, 0.07, 0.12, 'triangle', 0.08);
}

export function soundCoin() {
  tone(1240, 0, 0.07, 'square', 0.05);
  tone(1560, 0.06, 0.12, 'square', 0.05);
}

export function soundError() {
  tone(180, 0, 0.14, 'sawtooth', 0.05);
}
