// =========================================================
// نظام اللعب: النقاط، المستويات، الإنجازات.
// XP = الخبرة (تحدّد المستوى) — Coins = النقاط اللي تصرفهم في المتجر.
// =========================================================
import { state, save } from './store.js';
import { LEVELS, ACHIEVEMENTS } from './config.js';
import { play } from './sound.js';
import { floatText, confetti } from './fx.js';
import { toast, modal, refreshHud } from './ui.js';
import { createMascot } from './mascot.js';
import { line } from './content.js';
import { say as voice } from './voice.js';

export function levelOf(xp = state.xp) {
  let idx = 0;
  LEVELS.forEach((l, i) => { if (xp >= l.min) idx = i; });
  const cur = LEVELS[idx]; const next = LEVELS[idx + 1];
  const progress = next ? (xp - cur.min) / (next.min - cur.min) : 1;
  return { idx, num: idx + 1, ...cur, next, progress };
}

export function award(points, el = null) {
  if (!points) return;
  const before = levelOf().idx;
  state.xp += points; state.coins += points;
  save(); refreshHud();
  floatText(el, '+' + points);
  play('coin');
  const after = levelOf();
  if (after.idx > before) setTimeout(() => levelUp(after), 600);
  checkAchievements();
}

export function spend(n) {
  if (state.coins < n) return false;
  state.coins -= n; save(); refreshHud(); return true;
}

export function recordAnswer(cat, correct) {
  const s = state.stats;
  s.answered++;
  if (correct) {
    s.correct++; s.byCat[cat] = (s.byCat[cat] || 0) + 1;
    s.curStreak++; s.bestStreak = Math.max(s.bestStreak, s.curStreak);
  } else s.curStreak = 0;
  save();
  checkAchievements();
}

export function checkAchievements() {
  for (const a of ACHIEVEMENTS) {
    if (!state.achievements[a.id] && a.test(state)) {
      state.achievements[a.id] = Date.now();
      save();
      setTimeout(() => { toast(`إنجاز جديد: <b>${a.name}</b>`, a.icon, 3200); play('box'); voice('reward'); }, 400);
    }
  }
}

function levelUp(lvl) {
  play('levelup');
  setTimeout(() => voice('reward'), 500);
  confetti({ count: 160 });
  const wrap = document.createElement('div');
  wrap.className = 'center stack';
  const m = createMascot({ mood: 'dance' }); m.dataset.base = 'dance'; m.style.margin = '0 auto';
  wrap.appendChild(m);
  wrap.insertAdjacentHTML('beforeend', `<p class="title-l">${lvl.icon} ${lvl.name}</p><p class="muted">${line('levelup')}</p>`);
  modal({ title: `مستوى ${lvl.num}!`, body: wrap, actions: [{ label: 'يا سلام! 🎉' }] });
}

export function unlockedAchievements() {
  return ACHIEVEMENTS.filter((a) => state.achievements[a.id]).sort((a, b) => state.achievements[b.id] - state.achievements[a.id]);
}
