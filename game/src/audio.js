// SPDX-License-Identifier: MIT
// Synthesised sound: wooden taps, iron locks, a clock chime, keypad
// beeps, dial ratchets, and a low room tone. No audio files, no network.

let ctx = null;
let master = null;
let muted = false;

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  roomTone();
  return true;
}

function roomTone() {
  // Barely-there brown noise: the room breathing.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 320;
  const gain = ctx.createGain(); gain.gain.value = 0.035;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start();
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, { freq = 1200, gain = 0.12, delay = 0, q = 1 } = {}) {
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = q;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

const CUES = {
  tap() { noise(0.07, { freq: 700, gain: 0.1, q: 2 }); tone(180, 0.08, { type: 'triangle', gain: 0.06 }); },
  pickup() {
    tone(880, 0.16, { gain: 0.12 });
    tone(1318, 0.24, { gain: 0.12, delay: 0.08 });
    noise(0.1, { freq: 3200, gain: 0.05, q: 3 });
  },
  locked() {
    noise(0.09, { freq: 2400, gain: 0.14, q: 4 });
    noise(0.09, { freq: 1800, gain: 0.12, q: 4, delay: 0.11 });
    tone(140, 0.14, { type: 'square', gain: 0.045 });
  },
  unlock() {
    noise(0.06, { freq: 3000, gain: 0.16, q: 5 });
    tone(520, 0.1, { type: 'triangle', gain: 0.12, delay: 0.05 });
    tone(784, 0.28, { gain: 0.13, delay: 0.14 });
    tone(1046, 0.4, { gain: 0.1, delay: 0.24 });
  },
  chime() {
    // The grandfather clock remembering itself: three low bells.
    [392, 330, 262].forEach((f, i) => {
      tone(f, 1.1, { gain: 0.16, delay: i * 0.34 });
      tone(f * 2.76, 0.5, { gain: 0.045, delay: i * 0.34 });
      tone(f * 5.4, 0.22, { gain: 0.02, delay: i * 0.34 });
    });
    for (let i = 0; i < 6; i++) noise(0.04, { freq: 1500, gain: 0.06, q: 3, delay: i * 0.09 });
  },
  beep() { tone(1174, 0.09, { type: 'square', gain: 0.05 }); },
  error() {
    tone(196, 0.22, { type: 'sawtooth', gain: 0.07 });
    tone(185, 0.3, { type: 'sawtooth', gain: 0.07, delay: 0.16 });
  },
  ratchet() {
    noise(0.045, { freq: 2600, gain: 0.13, q: 4 });
    noise(0.045, { freq: 2100, gain: 0.1, q: 4, delay: 0.055 });
    tone(320, 0.06, { type: 'triangle', gain: 0.06 });
  },
  hint() { tone(659, 0.2, { gain: 0.09 }); tone(988, 0.3, { gain: 0.09, delay: 0.12 }); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      tone(f, 0.7, { gain: 0.13, delay: i * 0.13 }));
    noise(0.5, { freq: 500, gain: 0.05, q: 0.8, delay: 0.1 });
  },
  lose() {
    [330, 262, 196, 131].forEach((f, i) =>
      tone(f, 0.9, { gain: 0.14, delay: i * 0.4 }));
  },
};

export function play(cue) {
  if (!cue || muted) return;
  if (!ensure()) return;
  const fn = CUES[cue];
  if (fn) fn();
}
