// All sound is synthesized with WebAudio: no audio files, no network.
// Wind is looped filtered noise; chimes, clicks and the win melody are
// short oscillator phrases. Sound starts on the first user gesture
// (browsers block audio before that) and M or the speaker button mutes.

let ctx = null;
let master = null;
let windGain = null;
let muted = false;
let windStarted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

// Start the audio graph. Called from the first click / keypress.
export function unlockAudio() {
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  if (!windStarted) {
    windStarted = true;
    startWind(ac);
  }
}

function startWind(ac) {
  // Two seconds of noise, looped through a lowpass that slowly breathes.
  const len = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.94 + white * 0.06; // brown-ish, soft
    data[i] = last * 2.2;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  windGain = ac.createGain();
  windGain.gain.value = 0.05;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(windGain.gain);
  src.connect(filter);
  filter.connect(windGain);
  windGain.connect(master);
  src.start();
  lfo.start();
}

function tone(freq, at, dur, type = 'sine', vol = 0.16) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function now() {
  return ctx ? ctx.currentTime : 0;
}

// A bright two-note chime when something is picked up.
export function playPickup() {
  if (!ctx) return;
  const t = now();
  tone(659.25, t, 0.35);
  tone(880, t + 0.09, 0.5);
}

// A warm rising triad when a puzzle step works.
export function playSuccess() {
  if (!ctx) return;
  const t = now();
  tone(523.25, t, 0.4);
  tone(659.25, t + 0.1, 0.4);
  tone(783.99, t + 0.2, 0.7);
}

// A soft low thud when a combination does not work.
export function playNope() {
  if (!ctx) return;
  const t = now();
  tone(140, t, 0.25, 'triangle', 0.12);
  tone(98, t + 0.05, 0.3, 'sine', 0.1);
}

// A short wooden click for UI and footsteps.
export function playClick() {
  if (!ctx) return;
  const t = now();
  tone(1200, t, 0.05, 'square', 0.05);
}

// The door hinge drinking oil: a slow descending creak.
export function playCreak() {
  if (!ctx) return;
  const t = now();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.7);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.06, t + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + 0.85);
}

// The lamp catching: a rising shimmer, then the win melody.
export function playLight() {
  if (!ctx) return;
  const t = now();
  tone(392, t, 0.5);
  tone(523.25, t + 0.12, 0.5);
  tone(659.25, t + 0.24, 0.5);
  tone(783.99, t + 0.36, 0.6);
  tone(1046.5, t + 0.5, 1.1);
  tone(1318.5, t + 0.62, 1.2, 'sine', 0.08);
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}
