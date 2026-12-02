// Procedural WebAudio sounds — no audio files, everything synthesized.
// The context wakes on the first user gesture; screenshot scenes never call it.

let ctx = null;
let master = null;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

function tone(freq, dur, { type = 'sine', from = null, delay = 0, gain = 1 } = {}) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from ?? freq, t0);
  if (from !== null) osc.frequency.exponentialRampToValueAtTime(freq, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function splash(dur = 0.35) {
  if (!ensure()) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1800, t0);
  filter.frequency.exponentialRampToValueAtTime(500, t0 + dur);
  const g = ctx.createGain();
  g.gain.value = 0.7;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.05, { type: 'triangle', gain: 0.5 }); },
  plant() { tone(160, 0.12, { from: 320, gain: 0.8 }); tone(520, 0.08, { delay: 0.07, gain: 0.4 }); },
  water() { splash(); },
  harvest() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, { delay: i * 0.07, type: 'triangle', gain: 0.6 })); },
  coin() { tone(988, 0.09, { gain: 0.5 }); tone(1319, 0.16, { delay: 0.08, gain: 0.5 }); },
  day() { tone(392, 0.2, { type: 'triangle', gain: 0.5 }); tone(523, 0.3, { delay: 0.12, type: 'triangle', gain: 0.5 }); },
  error() { tone(140, 0.14, { type: 'square', gain: 0.35 }); },
};
