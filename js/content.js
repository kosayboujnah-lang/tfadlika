// =========================================================
// تحميل المحتوى من data/content.json + أدوات مساعدة.
// =========================================================
import { state } from './store.js';

let DB = null;

export async function loadContent() {
  const res = await fetch('data/content.json');
  DB = await res.json();
  // نخبّيو العناصر اللي تستنّى مراجعة العائلة
  for (const k of ['riddles', 'jokes', 'proverbs', 'words', 'culture']) DB[k] = DB[k].filter((x) => !x.needsReview);
  return DB;
}

export const db = () => DB;
export const list = (key) => DB[key] || [];
export const byId = (key, id) => list(key).find((x) => x.id === id);
export const lines = (kind) => DB.mascotLines[kind] || [''];
export const line = (kind) => pick(lines(kind));

export const CAT_KEY = { riddle: 'riddles', joke: 'jokes', proverb: 'proverbs', word: 'words', culture: 'culture' };
export const CAT_META = {
  riddle: { label: 'لغز', icon: '💡' }, joke: { label: 'نكتة', icon: '😆' }, proverb: { label: 'مثل', icon: '📜' },
  word: { label: 'كلمة', icon: '🗣️' }, culture: { label: 'ثقافة', icon: '🏺' },
};

export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ترتيب: الجديد (اللي ما شافوش) قبل، ثم البقية
export function freshOrder(cat) {
  const items = list(CAT_KEY[cat]);
  const seen = new Set(state.seen[cat] || []);
  const unseen = shuffle(items.filter((x) => !seen.has(x.id)));
  if (unseen.length === 0) state.seen[cat] = [];
  return unseen.concat(shuffle(items.filter((x) => seen.has(x.id))));
}

// رقم عشوائي ثابت حسب النهار (لفازة النهار)
export function seeded(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

// يحوّل أي عنصر لسؤال اختيارات موحّد
export function toQuestion(item) {
  switch (item.category) {
    case 'riddle':
      return { item, prompt: item.content, answer: item.answer, options: shuffle(item.options), hint: item.hint, explanation: item.explanation };
    case 'culture':
      return { item, prompt: item.content, answer: item.answer, options: shuffle(item.options), explanation: item.explanation };
    case 'word': {
      const others = shuffle(list('words').filter((w) => w.id !== item.id)).slice(0, 3).map((w) => w.answer);
      return { item, prompt: `شنوّة معنى «${item.content}»؟`, answer: item.answer, options: shuffle([item.answer, ...others]), explanation: `مثال: «${item.example}»` };
    }
    case 'proverb': {
      const others = shuffle(list('proverbs').filter((p) => p.id !== item.id)).slice(0, 3).map((p) => p.end);
      return { item, prompt: `${item.start} …`, answer: item.end, options: shuffle([item.end, ...others]), explanation: `<b>المعنى:</b> ${item.explanation}<br><b>وقتاش نقولوه؟</b> ${item.usage}` };
    }
    default: return null;
  }
}

// تطبيع النص العربي لمقارنة الإجابات المكتوبة
export function normalizeAr(s) {
  return String(s).trim()
    .replace(/[ً-ْـ]/g, '') // التشكيل والتطويل
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[^؀-ۿ0-9a-z ]/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/(^| )ال/g, '$1');
}

export function similar(a, b) {
  a = normalizeAr(a); b = normalizeAr(b);
  if (!a || !b) return false;
  if (a === b) return true;
  const d = lev(a, b);
  return d <= Math.max(1, Math.floor(b.length / 6));
}
function lev(a, b) {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return m[a.length][b.length];
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
