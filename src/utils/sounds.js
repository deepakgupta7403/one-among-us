// Tiny WebAudio-based SFX. Avoids shipping audio assets so deploys stay small
// and we don't need any binary files in the repo.

let ctx = null;
let muted = localStorage.getItem('oau:muted') === '1';

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

function blip({ freq = 440, duration = 0.15, type = 'sine', gain = 0.15, slide = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + duration);
  }
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration + 0.02);
}

export const sfx = {
  vote: () => blip({ freq: 660, duration: 0.12, type: 'triangle' }),
  tick: () => blip({ freq: 880, duration: 0.05, type: 'square', gain: 0.06 }),
  reveal: () => {
    blip({ freq: 220, duration: 0.25, type: 'sawtooth', slide: 240, gain: 0.18 });
    setTimeout(() => blip({ freq: 520, duration: 0.4, type: 'triangle', slide: 200, gain: 0.18 }), 180);
  },
  winner: () => {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => blip({ freq: f, duration: 0.18, type: 'triangle', gain: 0.18 }), i * 110);
    });
  },
  loser: () => {
    [392, 311, 261].forEach((f, i) => {
      setTimeout(() => blip({ freq: f, duration: 0.22, type: 'sawtooth', gain: 0.16 }), i * 140);
    });
  },
  join: () => blip({ freq: 540, duration: 0.1, type: 'sine' }),
};

export function toggleMute() {
  muted = !muted;
  localStorage.setItem('oau:muted', muted ? '1' : '0');
  return muted;
}

export function isMuted() {
  return muted;
}
