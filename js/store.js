// =========================================================
// الحفظ المحلّي (LocalStorage): كل تقدّم المستخدم يتسجّل هوني.
// ما فماش حسابات ولا سيرفر في النسخة الأولى.
// =========================================================
const KEY = 'tfadlika:v1';

const defaults = () => ({
  profile: null, // { name, avatar, color, interests: [], birthday: 'MM-DD' }
  xp: 0,
  coins: 0,
  settings: { sound: false, volume: 0.6, reducedMotion: false },
  stats: { answered: 0, correct: 0, byCat: {}, bestStreak: 0, curStreak: 0, jokesRead: 0, laughs: 0, spins: 0, speedBest: { 15: 0, 30: 0, 60: 0 }, speedRecordAnswers: 0, games: 0, reactionBest: 0 },
  achievements: {}, // id -> timestamp
  favorites: [], // { type, id }
  daily: { streak: 0, lastDone: null, history: {}, boxOpened: null },
  eggs: [],
  owned: ['hat-red', 'bg-night'],
  equipped: { hat: 'hat-red', acc: null, bg: 'bg-night' },
  last: null, // { route, label, icon }
  seen: {}, // cat -> [ids] باش ما نعاودوش نفس السؤال بسرعة
  visits: 0,
  lastVisit: null,
  birthdayCelebrated: null,
});

function merge(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  for (const k of Object.keys(saved)) {
    const v = saved[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      base[k] = merge(base[k], v);
    } else {
      base[k] = v;
    }
  }
  return base;
}

function load() {
  try { return merge(defaults(), JSON.parse(localStorage.getItem(KEY))); } catch { return defaults(); }
}

export const state = load();
const listeners = new Set();
let timer = null;

export function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* مساحة ممتلئة؟ */ }
  }, 120);
  listeners.forEach((fn) => fn(state));
}

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function resetAll() {
  localStorage.removeItem(KEY);
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, defaults());
  save();
}

// المفضّلة
export const isFav = (type, id) => state.favorites.some((f) => f.type === type && f.id === id);
export function toggleFav(type, id) {
  const i = state.favorites.findIndex((f) => f.type === type && f.id === id);
  if (i >= 0) state.favorites.splice(i, 1); else state.favorites.unshift({ type, id });
  save();
  return i < 0;
}

export function markSeen(cat, id) {
  const arr = (state.seen[cat] ||= []);
  if (!arr.includes(id)) arr.push(id);
  save();
}

export function setLast(route, label, icon) { state.last = { route, label, icon }; save(); }

export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
