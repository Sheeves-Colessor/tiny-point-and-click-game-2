// audio.js — tiny WebAudio blips, synthesized on the spot, no sound files:
// a soft tick for a click, a chime for picking something up, a warm chord
// for a puzzle solved. Silent until the player's first gesture, as the
// browser requires, and silent ever after if audio never starts.

let audio = null;

export function initAudio() {
  if (audio) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = new Ctx();
  } catch {
    audio = null;
  }
}

function tone(freq, when, length, type, gain) {
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, audio.currentTime + when);
  amp.gain.linearRampToValueAtTime(gain, audio.currentTime + when + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + when + length);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(audio.currentTime + when);
  osc.stop(audio.currentTime + when + length + 0.05);
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.05);
}

export function playPickup() {
  tone(523, 0, 0.12, 'sine', 0.08);
  tone(784, 0.08, 0.16, 'sine', 0.08);
}

export function playSolve() {
  tone(392, 0, 0.18, 'triangle', 0.08);
  tone(523, 0.12, 0.18, 'triangle', 0.08);
  tone(659, 0.24, 0.3, 'triangle', 0.09);
}

export function playStep() {
  tone(180, 0, 0.05, 'sine', 0.02);
}
