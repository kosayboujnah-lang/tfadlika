// =========================================================
// المؤثرات الصوتية: كلها مصنوعة بالكود (Web Audio API)،
// يعني أصلية 100% وبلا مشاكل حقوق. ما تخدم كان بعد موافقة المستخدم.
//
// النسخة 2: أصوات أنعم وأكثر "لعبة":
//  - غلاف صوتي (attack/decay) ناعم بلا "تكتكة"
//  - رنّة جرس (نغمة + أصداء عالية) للإجابات الصحيحة والمكافآت
//  - صدى خفيف (reverb) وضاغط (compressor) باش الصوت يكون متوازن
//  - تغيير صغير عشوائي في النغمة باش الصوت ما يقلّقش كي يتعاود
//  - كل النغمات من سلّم موسيقي واحد (pentatonic) باش يتناسقو مع بعضهم
// =========================================================
import { state } from './store.js';

let ctx = null, master = null, dry = null, wet = null, noiseBuf = null;

function ensure() {
  if (!state.settings.sound) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // السلسلة: أصوات → (dry + reverb) → compressor → master → السمّاعة
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.004; comp.release.value = 0.2;
    master = ctx.createGain();
    comp.connect(master).connect(ctx.destination);
    dry = ctx.createGain(); dry.connect(comp);
    const rev = ctx.createConvolver(); rev.buffer = impulse(1.4, 3.2);
    wet = ctx.createGain(); wet.gain.value = 0.16;
    wet.connect(rev).connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  master.gain.value = state.settings.volume * 0.9;
  return ctx;
}

// صدى صناعي (impulse response) مصنوع بالكود
function impulse(seconds, decay) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

// مخرج فيه panning + إرسال للصدى
function out(pan = 0, reverb = 1) {
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
  if (p.pan) p.pan.value = pan;
  p.connect(dry);
  if (reverb) { const s = ctx.createGain(); s.gain.value = reverb; p.connect(s).connect(wet); }
  return p;
}

const jitter = (f, cents = 25) => f * Math.pow(2, ((Math.random() * 2 - 1) * cents) / 1200);

// نغمة وحدة بغلاف ناعم
function tone(freq, { type = 'sine', dur = 0.15, vol = 0.3, attack = 0.005, slide = 0, delay = 0, pan = 0, reverb = 1, lp = 0 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o.connect(g);
  if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node = g.connect(f); }
  node.connect(out(pan, reverb));
  o.start(t); o.stop(t + dur + 0.05);
}

// جرس: نغمة أساسية + أصداء أعلى تخفت أسرع → صوت "كلينغ" لامع
function bell(freq, { vol = 0.22, dur = 0.9, delay = 0, pan = 0 } = {}) {
  tone(freq, { vol, dur, delay, pan, attack: 0.003 });
  tone(freq * 2.01, { vol: vol * 0.35, dur: dur * 0.5, delay, pan, attack: 0.002 });
  tone(freq * 3.98, { vol: vol * 0.12, dur: dur * 0.25, delay, pan, attack: 0.001 });
}

// ضجيج مفلتر (خشخشة، ريح، تكتكة)
function noise({ dur = 0.2, vol = 0.2, type = 'bandpass', from = 800, to = 2400, q = 1, delay = 0, pan = 0, reverb = 0.5 } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const src = c.createBufferSource(); src.buffer = noiseBuf;
  const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out(pan, reverb));
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
}

// سلّم موسيقي (C major pentatonic)
const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093 };

export const sfx = {
  // لمسة خفيفة: "بوب" صغير
  tap: () => tone(jitter(900), { type: 'sine', dur: 0.07, vol: 0.12, slide: 1.5, reverb: 0.2 }),
  // فقاعة
  pop: () => { tone(jitter(380), { dur: 0.12, vol: 0.22, slide: 2.6, reverb: 0.4 }); tone(jitter(1200), { dur: 0.05, vol: 0.05, delay: 0.05 }); },
  // صحيح: زوز أجراس طالعين "تي-رينغ"
  correct: () => { bell(N.E6, { vol: 0.18, dur: 0.5, pan: -0.15 }); bell(N.A6, { vol: 0.2, dur: 0.8, delay: 0.09, pan: 0.15 }); },
  // غلط: "بونك" ناعم موش مزعج
  wrong: () => {
    tone(jitter(240, 10), { type: 'triangle', dur: 0.22, vol: 0.28, slide: 0.7, lp: 900, reverb: 0.3 });
    tone(jitter(180, 10), { type: 'triangle', dur: 0.32, vol: 0.24, slide: 0.72, lp: 700, delay: 0.13, reverb: 0.3 });
  },
  // ربح: أربيج صغير + كورد في الآخر
  win: () => {
    [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bell(f, { vol: 0.16, dur: 0.5, delay: i * 0.09, pan: -0.3 + i * 0.2 }));
    [N.C6, N.E6, N.G6].forEach((f) => bell(f, { vol: 0.1, dur: 1.4, delay: 0.4 }));
  },
  // مستوى جديد: سلّم طالع + لمعة
  levelup: () => {
    [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.E6].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.25, vol: 0.14, delay: i * 0.06, pan: -0.4 + i * 0.13 }));
    [N.C7, N.G6, N.E6].forEach((f, i) => bell(f, { vol: 0.08, dur: 1, delay: 0.45 + i * 0.07 }));
    noise({ dur: 0.8, vol: 0.05, type: 'highpass', from: 5000, to: 9000, delay: 0.4, reverb: 1 });
  },
  // صندوق المكافأة: خشخشة ورق + أجراس سحرية نازلة
  box: () => {
    noise({ dur: 0.18, vol: 0.18, from: 1500, to: 4000, q: 2, reverb: 0.2 });
    noise({ dur: 0.14, vol: 0.12, from: 2500, to: 5000, q: 2, delay: 0.12, reverb: 0.2 });
    [N.C7, N.A6, N.G6, N.E6, N.C6].forEach((f, i) => bell(f, { vol: 0.09, dur: 0.7, delay: 0.22 + i * 0.055, pan: (i % 2 ? 0.3 : -0.3) }));
  },
  // تكتكة خشب (العجلة، العدّاد)
  tick: () => { noise({ dur: 0.03, vol: 0.18, type: 'highpass', from: 2500, to: 3000, reverb: 0.1 }); tone(jitter(1900, 40), { dur: 0.025, vol: 0.05, reverb: 0 }); },
  // الوقت وفى: "غونغ" ناعم
  timeup: () => { tone(196, { dur: 1.2, vol: 0.22, attack: 0.01 }); tone(197.5, { dur: 1.2, vol: 0.16, attack: 0.01, pan: 0.3 }); tone(294, { dur: 0.6, vol: 0.06 }); },
  // ريح سريعة
  whoosh: () => noise({ dur: 0.38, vol: 0.2, from: 300, to: 2600, q: 0.8, pan: 0, reverb: 0.4 }),
  // ضحكة "ها-ها-ها": صوت بحروف (formant) يهبط بالشوية
  laugh: () => {
    const c = ensure(); if (!c) return;
    [0, 1, 2, 3].forEach((i) => {
      const t = c.currentTime + i * 0.14;
      const o = c.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(jitter(330 - i * 22, 15), t);
      o.frequency.exponentialRampToValueAtTime(280 - i * 22, t + 0.1);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      const o2 = out(i % 2 ? 0.2 : -0.2, 0.3);
      // فلترين على حرف "آ" (800Hz و1200Hz)
      [[800, 6], [1200, 8]].forEach(([fr, q]) => { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = q; g.connect(f).connect(o2); });
      o.connect(g); o.start(t); o.stop(t + 0.15);
    });
  },
  // قطعة نقدية: "كلينغ" كلاسيكي بجرس
  coin: () => { tone(jitter(N.G6 * 0.63, 10), { type: 'square', dur: 0.06, vol: 0.05, lp: 3000, reverb: 0.2 }); bell(N.E6 * 1.26, { vol: 0.13, dur: 0.45, delay: 0.05 }); },
  // قلبة كارطة
  flip: () => noise({ dur: 0.07, vol: 0.14, type: 'highpass', from: 1800, to: 4500, reverb: 0.1 }),
};

export function unlockAudio() { ensure(); }
export function play(name) { try { sfx[name]?.(); } catch { /* الصوت موش ضروري */ } }
