// =========================================================
// صوت فلفول 🐱🎙️ — جمل محضّرة مسبقاً (MP3 في assets/voice/felfoul/)
// مولّدة مرّة وحدة بمحرّك Kosay Voice Studio (صوت فلفول)، يعني حتى
// نموذج ذكاء اصطناعي ما يخدم وقت اللعب.
//
// القواعد:
//  - جملة وحدة في نفس الوقت (ما يتراكبوش أبداً)
//  - وقت راحة بين الجمل، وأطول للأحداث اللي تتكرّر برشا (صحيح/غالط)
//  - كل حدث عندو برشا جمل، تتخلّط وما تتعاودش قبل ما يكملو الكل
//  - الفم يتحرّك حسب علوّ الصوت (مسجّل مسبقاً في lines.json)
// =========================================================
import { state, save } from './store.js';
import { visibleMascots, setMood } from './mascot.js';

const BASE = 'assets/voice/felfoul/';
// الأحداث: الأولوية (عالية = تستنّى دورها، عادية = تتلغى كي فلفول يحكي)، وقت الراحة، والحالة
const EVENTS = {
  enter:     { prio: 2, gap: 0,     mood: 'wave',     ms: 2600 },
  win:       { prio: 2, gap: 0,     mood: 'dance',    ms: 3000 },
  lose:      { prio: 2, gap: 0,     mood: 'oops',     ms: 2200 },
  record:    { prio: 3, gap: 0,     mood: 'surprise', ms: 900, then: 'dance' },
  reward:    { prio: 2, gap: 0,     mood: 'happy',    ms: 2200 },
  challenge: { prio: 1, gap: 4000,  mood: 'wave',     ms: 2000 },
  correct:   { prio: 0, gap: 9000,  mood: 'happy',    ms: 1800 },
  wrong:     { prio: 0, gap: 9000,  mood: 'think',    ms: 1800 },
};
const MIN_GAP = 1800;     // أقلّ وقت بين جملتين
const DEFAULTS = { voice: true, voiceVolume: 0.8 };

let lines = null, loading = null;
let audio = null, current = null, queued = null, lastEnd = 0, raf = 0;
const lastByEvent = {}, bags = {};
let unlocked = false, pendingEnter = null;

export const voiceOn = () => (state.settings.voice ?? DEFAULTS.voice);
export const voiceVolume = () => (state.settings.voiceVolume ?? DEFAULTS.voiceVolume);
export function setVoice(on) { state.settings.voice = !!on; save(); if (!on) stop(); syncButtons(); }
export function setVoiceVolume(v) { state.settings.voiceVolume = Math.max(0, Math.min(1, Number(v))); save(); if (audio) audio.volume = voiceVolume(); }

function load() {
  if (lines) return Promise.resolve(lines);
  if (!loading) loading = fetch(BASE + 'lines.json').then((r) => r.json()).then((d) => (lines = d)).catch(() => (lines = {}));
  return loading;
}

// كيس مخلّط لكل حدث: ما نعاودو حتى جملة قبل ما نكمّلو الكل
function pick(event) {
  const all = lines?.[event];
  if (!all?.length) return null;
  if (!bags[event]?.length) {
    const ids = all.map((_, i) => i);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    if (ids.length > 1 && ids[ids.length - 1] === bags[event]?.last) ids.unshift(ids.pop());
    bags[event] = ids;
  }
  const i = bags[event].pop(); bags[event].last = i;
  return all[i];
}

/**
 * فلفول يحكي على حدث. يرجّع نصّ الجملة (باش تتكتب في الفقاعة) ولّا null.
 * opts.el: فلفول المعني (بالافتراض: الكل اللي ظاهرين) — opts.mood=false: ما نبدّلوش التعبير
 */
export function say(event, opts = {}) {
  const ev = EVENTS[event];
  if (!ev || !voiceOn() || document.hidden) return null;
  if (!lines) { if (ev.prio >= 2) load().then(() => say(event, opts)); else load(); return null; }
  const now = Date.now();
  if (ev.gap && now - (lastByEvent[event] || 0) < ev.gap) return null;
  if (current) {
    // ما يتراكبوش: العادية تتلغى، المهمّة تستنّى دورها (وحدة برك في الطابور)
    if (ev.prio >= 2 && (!queued || ev.prio >= EVENTS[queued.event].prio)) { queued = { event, opts }; }
    return null;
  }
  if (ev.prio < 2 && now - lastEnd < MIN_GAP) return null;
  const ln = pick(event);
  if (!ln) return null;
  lastByEvent[event] = now;
  start(ln, event, opts);
  return ln.text;
}

function targets(opts) { return opts.el ? [opts.el].filter((e) => e?.isConnected) : visibleMascots(); }

function start(ln, event, opts) {
  const ev = EVENTS[event];
  audio = audio || new Audio();
  audio.src = BASE + ln.file;
  audio.volume = voiceVolume();
  current = { ln, event, els: targets(opts) };
  if (opts.mood !== false) for (const m of current.els) { setMood(m, ev.mood, ev.ms); if (ev.then) setTimeout(() => setMood(m, ev.then, 2600), ev.ms); }
  current.els.forEach((m) => m.classList.add('talking'));
  audio.onended = audio.onerror = () => finish();
  audio.play().then(() => { unlocked = true; tick(); }).catch(() => {
    // المتصفّح يمنع الصوت قبل أوّل لمسة: نخلّيو الترحيب لأوّل تفاعل
    if (event === 'enter') pendingEnter = opts;
    finish(true);
  });
}

function tick() {
  cancelAnimationFrame(raf);
  if (!current || !audio) return;
  const env = current.ln.env, f = Math.floor(audio.currentTime * 30);
  const v = env[f] ?? 0;
  for (const m of current.els) m.style.setProperty('--talk', v.toFixed(2));
  raf = requestAnimationFrame(tick);
}

function finish(silent = false) {
  cancelAnimationFrame(raf);
  if (current) current.els.forEach((m) => { m.classList.remove('talking'); m.style.removeProperty('--talk'); });
  current = null;
  if (!silent) lastEnd = Date.now();
  if (queued) { const q = queued; queued = null; setTimeout(() => say(q.event, q.opts), 350); }
}

export function stop() { queued = null; if (audio) { audio.pause(); audio.currentTime = 0; } finish(true); }

// ---------- زرّ كتم سريع (يتزاد في أيّ شريط) ----------
export function voiceButton() {
  return `<button class="icon-btn voice-btn" type="button" data-voice-btn aria-pressed="${voiceOn()}" aria-label="صوت فلفول" title="صوت فلفول">${voiceOn() ? '🗣️' : '🔇'}</button>`;
}
function syncButtons() {
  document.querySelectorAll('[data-voice-btn]').forEach((b) => { b.setAttribute('aria-pressed', String(voiceOn())); b.textContent = voiceOn() ? '🗣️' : '🔇'; });
}

export function initVoice() {
  load();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-voice-btn]');
    if (!b) return;
    setVoice(!voiceOn());
    if (voiceOn()) say('enter', { mood: false });
  });
  const firstTouch = () => {
    if (pendingEnter && !unlocked) { const o = pendingEnter; pendingEnter = null; setTimeout(() => say('enter', o), 150); }
  };
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, firstTouch, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('hashchange', () => { queued = null; });
}
