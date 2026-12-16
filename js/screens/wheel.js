// عجلة التفدليك: دوران واقعي (يتباطأ تدريجياً)، صوت تكتكة، ومفاجأة حسب الخانة.
import { state, save, setLast } from '../store.js';
import { topbar, bindBack, go } from '../ui.js';
import { createMascot, setMood } from '../mascot.js';
import { play } from '../sound.js';
import { reduced, confetti } from '../fx.js';
import { award, checkAchievements } from '../game.js';
import { showContent } from './surprise.js';
import { say as voice } from '../voice.js';

const SEGS = [
  { label: 'لغز', icon: '💡', color: '#8B5CF6', act: { type: 'riddle' } },
  { label: 'نكتة', icon: '😆', color: '#FF4747', act: { type: 'joke' } },
  { label: 'مثل', icon: '📜', color: '#FF8A3D', act: { type: 'proverb' } },
  { label: 'ثقافة', icon: '🏺', color: '#38BDF8', act: { type: 'culture' } },
  { label: 'كلمة', icon: '🗣️', color: '#2ED47A', act: { type: 'word' } },
  { label: 'سرعة', icon: '⚡', color: '#FFB627', act: { go: '#/speed' } },
  { label: '+30', icon: '🪙', color: '#FF6FB5', act: { coins: 30 } },
  { label: 'ذاكرة', icon: '🧠', color: '#6366F1', act: { go: '#/games/memory' } },
];
const N = SEGS.length, A = 360 / N;

function wheelSVG() {
  const R = 100;
  const pt = (deg, r = R) => { const a = (deg - 90) * Math.PI / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; };
  return `<svg class="wheel" viewBox="-6 -6 212 212"><g class="w-rot" style="transform-origin:100px 100px">
    <circle cx="100" cy="100" r="104" fill="#191919"/>
    ${SEGS.map((s, i) => {
      const [x1, y1] = pt(i * A); const [x2, y2] = pt((i + 1) * A); const [tx, ty] = pt(i * A + A / 2, 66);
      return `<path d="M100 100 L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z" fill="${s.color}" stroke="#191919" stroke-width="2"/>
        <g transform="translate(${tx} ${ty}) rotate(${i * A + A / 2})"><text text-anchor="middle" font-size="20" y="-2">${s.icon}</text>
        <text text-anchor="middle" y="18" font-size="11" font-weight="900" font-family="Alexandria" fill="#fff" stroke="#191919" stroke-width=".6" paint-order="stroke">${s.label}</text></g>`;
    }).join('')}
    ${Array.from({ length: N }, (_, i) => { const [x, y] = pt(i * A, 101); return `<circle cx="${x}" cy="${y}" r="3" fill="#FFF8E8"/>`; }).join('')}
  </g></svg>`;
}

export function wheelScreen(view) {
  let rot = 0, spinning = false, raf = 0;
  setLast('#/wheel', 'عجلة التفدليك', '🎡');
  view.innerHTML = `<div class="page">${topbar('عجلة التفدليك', '🎡', '#/challenges')}
    <p class="muted center">دوّر العجلة وشوف شنوّة باش تطلعلك! 🤞</p>
    <div class="wheel-wrap"><div class="wheel-pointer"></div>${wheelSVG()}<button class="wheel-hub" data-spin aria-label="دوّر">دوّر!</button></div>
    <div class="row mt" style="justify-content:center;align-items:flex-end"><div class="m-slot"></div>
      <button class="btn red" data-spin2 style="min-width:180px">🎡 دوّر العجلة</button></div>
    <p class="center muted mt" style="font-size:14px">دوّرتها <b data-spins>${state.stats.spins}</b> مرّة</p></div>`;
  bindBack(view);
  const g = view.querySelector('.w-rot');
  const ptr = view.querySelector('.wheel-pointer');
  const m = createMascot({ mood: 'idle' }); m.style.width = '100px';
  view.querySelector('.m-slot').appendChild(m);

  function spin() {
    if (spinning) return;
    spinning = true; play('whoosh'); setMood(m, 'surprise', 600);
    const target = Math.floor(Math.random() * N);
    // نحسبو الزاوية باش السهم (فوق) يوقف في وسط الخانة target
    const final = rot + 360 * (5 + Math.floor(Math.random() * 3)) + (360 - (target * A + A / 2) - (rot % 360)) + (Math.random() - .5) * A * 0.6;
    const start = rot, dur = reduced() ? 300 : 4600, t0 = performance.now();
    let lastSeg = Math.floor(((start % 360) + 360) % 360 / A);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 4); // easeOutQuart = يتباطأ بشوية بشوية
      rot = start + (final - start) * e;
      g.style.transform = `rotate(${rot}deg)`;
      const seg = Math.floor((((rot % 360) + 360) % 360) / A);
      if (seg !== lastSeg) { lastSeg = seg; play('tick'); ptr.classList.remove('tick'); void ptr.offsetWidth; ptr.classList.add('tick'); }
      if (k < 1) raf = requestAnimationFrame(step); else done(target);
    };
    raf = requestAnimationFrame(step);
  }

  function done(target) {
    spinning = false;
    state.stats.spins++; save(); checkAchievements();
    view.querySelector('[data-spins]').textContent = state.stats.spins;
    const s = SEGS[target];
    setMood(m, 'happy', 1500); play('correct'); voice('reward', { el: m, mood: false });
    confetti({ count: 60 });
    if (s.act.coins) { award(s.act.coins, view.querySelector('.wheel-hub')); return; }
    if (s.act.go) { setTimeout(() => go(s.act.go), 700); return; }
    setTimeout(() => showContent(s.act.type, `طلعتلك: ${s.icon} ${s.label}`), 500);
  }

  view.querySelector('[data-spin]').addEventListener('click', spin);
  view.querySelector('[data-spin2]').addEventListener('click', spin);
  return () => cancelAnimationFrame(raf);
}
