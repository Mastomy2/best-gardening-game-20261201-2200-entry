// Sunpatch Garden — tiny WebAudio sound effects, synthesized, no audio files.
// One job: four short sounds (plant, water, harvest, coin) built from
// oscillators and filtered noise, started lazily on the first user gesture.
let audio = null;

function ensureAudio() {
  if (audio) return audio;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    audio = new Ctor();
  } catch {
    audio = null;
  }
  return audio;
}

function tone(freq, dur, type, gain, when = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ctx.currentTime + when;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
}

export function unlockSound() { ensureAudio(); }
export function soundPlant() { tone(520, 0.12, 'sine', 0.18); tone(780, 0.14, 'sine', 0.12, 0.06); }
export function soundWater() { noiseBurst(0.35, 0.22); tone(300, 0.2, 'sine', 0.05); }
export function soundHarvest() { tone(660, 0.1, 'triangle', 0.2); tone(880, 0.12, 'triangle', 0.2, 0.08); tone(1320, 0.16, 'triangle', 0.16, 0.16); }
export function soundCoin() { tone(988, 0.09, 'square', 0.08); tone(1319, 0.18, 'square', 0.08, 0.07); }
export function soundDay() { tone(392, 0.12, 'sine', 0.15); tone(523, 0.12, 'sine', 0.15, 0.1); tone(659, 0.2, 'sine', 0.15, 0.2); }
