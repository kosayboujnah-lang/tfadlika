// =========================================================
// المؤثرات الصوتية: كلها مصنوعة بالكود (Web Audio API)،
// يعني أصلية 100% وبلا مشاكل حقوق. ما تخدم كان بعد موافقة المستخدم.
// =========================================================
import { state } from './store.js';

let ctx = null;
let master = null;

function ensure() {
  if (!state.settings.sound) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  master.gain.value = state.settings.volume * 0.5;
  return ctx;
}

// المتصفحات تمنع الصوت قبل أوّل لمسة: نفتحو الـAudioContext عند أوّل تفاعل
export function unlockAudio() { ensure(); }

function tone(freq, dur = 0.12, { type = 'sine', vol = 0.5, slide = 0, delay = 0 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur = 0.2, { vol = 0.25, freq = 1200, delay = 0 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq * 3, t + dur);
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  tap: () => tone(620, 0.06, { type: 'triangle', vol: 0.25, slide: 120 }),
  pop: () => tone(400, 0.09, { type: 'sine', vol: 0.4, slide: 500 }),
  correct: () => { [660, 880, 1320].forEach((f, i) => tone(f, 0.16, { type: 'triangle', vol: 0.35, delay: i * 0.08 })); },
  wrong: () => { tone(300, 0.18, { type: 'sawtooth', vol: 0.15, slide: -120 }); tone(220, 0.25, { type: 'sawtooth', vol: 0.15, slide: -90, delay: 0.14 }); },
  win: () => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.2, { type: 'square', vol: 0.12, delay: i * 0.1 })); },
  levelup: () => { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.3, delay: i * 0.07 })); },
  box: () => { noise(0.3, { vol: 0.2, freq: 900 }); [1200, 1500, 1800, 2400].forEach((f, i) => tone(f, 0.12, { vol: 0.2, delay: 0.25 + i * 0.06 })); },
  tick: () => tone(1500, 0.025, { type: 'square', vol: 0.08 }),
  timeup: () => { tone(200, 0.4, { type: 'sawtooth', vol: 0.18 }); tone(150, 0.5, { type: 'sawtooth', vol: 0.15, delay: 0.2 }); },
  whoosh: () => noise(0.35, { vol: 0.25, freq: 500 }),
  // "ها ها ها" مصنوعة بنغمات قصيرة نازلة
  laugh: () => { [520, 480, 440, 400].forEach((f, i) => tone(f, 0.11, { type: 'square', vol: 0.1, slide: -60, delay: i * 0.13 })); },
  coin: () => { tone(988, 0.08, { type: 'square', vol: 0.12 }); tone(1319, 0.2, { type: 'square', vol: 0.12, delay: 0.07 }); },
  flip: () => noise(0.08, { vol: 0.15, freq: 2500 }),
};

export function play(name) { try { sfx[name]?.(); } catch { /* صوت موش ضروري */ } }
