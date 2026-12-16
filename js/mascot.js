// =========================================================
// فلفول 🐱 — الشخصية الرئيسية: قطّوس تونسي مدوّر لابس شاشية.
// SVG مرسوم بالكود: يتنفّس، يرمش، يتبّع الفأرة بعينيه،
// يضحك، يخمّم، يقفز، يشطح، يرقد…
// الحالات (moods): idle, wave, think, happy, laugh, oops, dance, sleep, surprise, spin
// =========================================================
import { state } from './store.js';
import { SHOP } from './config.js';
import { finePointer, reduced } from './fx.js';

const BODY = '#FFB547', BODY_D = '#E8922A', BELLY = '#FFF1D6', INK = '#2A1B12';
const registry = new Set();

function svg() {
  return `
<svg viewBox="0 0 200 222" aria-hidden="true">
  <defs>
    <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3A3"/><stop offset=".5" stop-color="#FFC81A"/><stop offset="1" stop-color="#D99100"/></linearGradient>
  </defs>
  <ellipse cx="100" cy="212" rx="52" ry="7" fill="rgba(0,0,0,.28)"/>
  <g class="m-all">
    <path class="m-tail" d="M138 190 C176 194 194 160 180 132 C175 123 164 127 167 136 C177 158 166 180 140 178 Z" fill="${BODY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="78" cy="206" rx="17" ry="9" fill="${BODY}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="122" cy="206" rx="17" ry="9" fill="${BODY}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="100" cy="172" rx="48" ry="38" fill="${BODY}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="100" cy="180" rx="29" ry="23" fill="${BELLY}"/>
    <g class="acc acc-scarf" style="display:none">
      <path d="M58 146 Q100 166 142 146 L144 158 Q100 178 56 158 Z" fill="#E8323C" stroke="${INK}" stroke-width="2.5"/>
      <path d="M62 152 Q100 170 138 152" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="6 6"/>
      <path d="M120 160 L128 188 L114 186 Z" fill="#E8323C" stroke="${INK}" stroke-width="2.5"/>
    </g>
    <g class="m-arm-l"><ellipse cx="57" cy="176" rx="11" ry="20" fill="${BODY}" stroke="${INK}" stroke-width="3" transform="rotate(18 57 176)"/></g>
    <g class="m-arm-r"><ellipse cx="143" cy="176" rx="11" ry="20" fill="${BODY}" stroke="${INK}" stroke-width="3" transform="rotate(-18 143 176)"/></g>
    <g class="m-head">
      <polygon points="46,76 56,26 88,58" fill="${BODY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="55,66 59,40 77,58" fill="#FF9AA8"/>
      <polygon points="154,76 144,26 112,58" fill="${BODY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="145,66 141,40 123,58" fill="#FF9AA8"/>
      <ellipse cx="100" cy="100" rx="63" ry="55" fill="${BODY}" stroke="${INK}" stroke-width="3"/>
      <path d="M92 50 Q95 60 92 68 M100 48 L100 66 M108 50 Q105 60 108 68" stroke="${BODY_D}" stroke-width="4" stroke-linecap="round" fill="none"/>
      <!-- الشاشية -->
      <g class="m-hat">
        <path class="m-hat-main" d="M70 56 L77 22 Q100 14 123 22 L130 56 Q100 64 70 56 Z" fill="#E8323C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="100" cy="21" rx="23" ry="5.5" fill="rgba(0,0,0,.18)"/>
        <path d="M73 46 Q100 53 127 46" stroke="rgba(0,0,0,.15)" stroke-width="3" fill="none"/>
        <g class="m-tassel" style="transform-origin:100px 18px">
          <path d="M100 18 Q120 14 126 38" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <ellipse cx="127" cy="45" rx="5.5" ry="9" fill="${INK}"/>
        </g>
      </g>
      <g class="acc acc-jasmine" style="display:none">
        <g transform="translate(146 70)">
          ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-8" rx="5" ry="8" fill="#fff" stroke="${INK}" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}
          <circle r="4" fill="#FFDA35"/>
        </g>
      </g>
      <!-- العينين -->
      <ellipse cx="78" cy="100" rx="15" ry="17" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="122" cy="100" rx="15" ry="17" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <g class="m-pupil"><circle cx="78" cy="102" r="8" fill="${INK}"/><circle cx="75" cy="98" r="3" fill="#fff"/></g>
      <g class="m-pupil"><circle cx="122" cy="102" r="8" fill="${INK}"/><circle cx="119" cy="98" r="3" fill="#fff"/></g>
      <ellipse class="m-lid" cx="78" cy="100" rx="16.5" ry="18.5" fill="${BODY}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse class="m-lid r" cx="122" cy="100" rx="16.5" ry="18.5" fill="${BODY}" stroke="${INK}" stroke-width="2.5"/>
      <g class="acc acc-glasses" style="display:none">
        <rect x="58" y="88" width="38" height="26" rx="10" fill="#191919" stroke="${INK}" stroke-width="2"/>
        <rect x="104" y="88" width="38" height="26" rx="10" fill="#191919" stroke="${INK}" stroke-width="2"/>
        <path d="M96 98 L104 98" stroke="#191919" stroke-width="4"/>
        <path d="M64 94 L74 94" stroke="rgba(255,255,255,.5)" stroke-width="3" stroke-linecap="round"/>
        <path d="M110 94 L120 94" stroke="rgba(255,255,255,.5)" stroke-width="3" stroke-linecap="round"/>
      </g>
      <circle cx="60" cy="122" r="8" fill="#FF7E8A" opacity=".55"/>
      <circle cx="140" cy="122" r="8" fill="#FF7E8A" opacity=".55"/>
      <path d="M95 115 L105 115 L100 121 Z" fill="#E8566A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <g stroke="${INK}" stroke-width="2" stroke-linecap="round">
        <path d="M58 116 L34 110"/><path d="M58 123 L33 125"/><path d="M142 116 L166 110"/><path d="M142 123 L167 125"/>
      </g>
      <!-- الفم حسب الحالة -->
      <path class="mouth smile" d="M87 125 Q93.5 134 100 125 Q106.5 134 113 125" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="mouth laugh"><path d="M84 123 Q100 150 116 123 Z" fill="#6B1F2A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="100" cy="137" rx="8" ry="4.5" fill="#FF7A8A"/></g>
      <path class="mouth hmm" d="M90 131 Q100 126 111 132" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path class="mouth oops" d="M85 132 Q90 126 95 132 Q100 138 105 132 Q110 126 115 132" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path class="mouth sleep" d="M94 130 Q100 134 106 130" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse class="mouth o" cx="100" cy="131" rx="6" ry="8" fill="#6B1F2A" stroke="${INK}" stroke-width="2"/>
      <!-- فم الحكي: يتحلّ ويتسكّر حسب علوّ الصوت (--talk) -->
      <g class="mouth talk"><ellipse cx="100" cy="130" rx="10" ry="9" fill="#6B1F2A" stroke="${INK}" stroke-width="2.5"/><ellipse cx="100" cy="135" rx="5.5" ry="3" fill="#FF7A8A"/></g>
      <!-- مؤثرات -->
      <g class="fx tears"><path d="M58 106 q-6 10 0 14 q6 -4 0 -14Z" fill="#7FD3FF"/><path d="M142 106 q-6 10 0 14 q6 -4 0 -14Z" fill="#7FD3FF"/></g>
      <path class="fx sweat" d="M156 70 q-9 14 0 19 q9 -5 0 -19Z" fill="#9FE1FF" stroke="${INK}" stroke-width="1.5"/>
    </g>
    <g class="fx think"><circle cx="160" cy="42" r="15" fill="#FFF8E8" stroke="${INK}" stroke-width="2"/><circle cx="146" cy="62" r="4" fill="#FFF8E8" stroke="${INK}" stroke-width="1.5"/><text x="160" y="49" text-anchor="middle" font-size="20" font-weight="900" fill="#8B5CF6" font-family="Alexandria">?</text></g>
    <g class="fx zzz" font-family="Alexandria" font-weight="900" fill="#BFB2DD"><text x="150" y="40" font-size="16">z</text><text x="162" y="26" font-size="20">z</text><text x="176" y="10" font-size="24">Z</text></g>
    <g class="fx stars" font-size="20"><text x="18" y="60">✨</text><text x="166" y="70">⭐</text><text x="30" y="150">⭐</text><text x="172" y="160">✨</text></g>
  </g>
</svg>`;
}

// يطبّق الشاشية/الإكسسوار المختارين
export function applyOutfit(el, opts = {}) {
  const hatId = opts.hat || state.equipped.hat;
  const hat = SHOP.hat.find((h) => h.id === hatId) || SHOP.hat[0];
  const main = el.querySelector('.m-hat-main');
  if (main) main.setAttribute('fill', hat.color);
  el.querySelectorAll('.acc').forEach((a) => (a.style.display = 'none'));
  const acc = opts.acc !== undefined ? opts.acc : state.equipped.acc;
  if (acc) { const a = el.querySelector('.' + acc); if (a) a.style.display = ''; }
}

export function createMascot({ mood = 'idle', className = '', label = 'فلفول' } = {}) {
  const el = document.createElement('div');
  el.className = 'mascot ' + className;
  el.dataset.mood = mood;
  el.dataset.base = mood;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', label);
  el.innerHTML = svg();
  applyOutfit(el);
  registry.add(el);
  el.addEventListener('click', () => window.dispatchEvent(new CustomEvent('mascot-tap', { detail: el })));
  return el;
}

// فلافل الظاهرين في الشاشة توّا (باش يحرّكو فمّهم كي يحكي)
export function visibleMascots() {
  return [...registry].filter((el) => {
    if (!el.isConnected) { registry.delete(el); return false; }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  });
}

// تبديل الحالة لمدّة ثم الرجوع للحالة الأساسية
export function setMood(el, mood, ms = 0) {
  if (!el) return;
  clearTimeout(el._moodT);
  el.dataset.mood = '';
  const head = el.querySelector('.m-head'); if (head) head.style.transform = '';
  void el.offsetWidth; // نعاودو نشغّلو الأنيميشن حتى لو نفس الحالة
  el.dataset.mood = mood;
  if (ms) el._moodT = setTimeout(() => { el.dataset.mood = el.dataset.base || 'idle'; }, ms);
}
export function setBase(el, mood) { if (!el) return; el.dataset.base = mood; setMood(el, mood); }

// ---------- متابعة الفأرة بالعينين + ميلان الراس ----------
let tracking = false;
export function initMascotTracking() {
  if (tracking) return; tracking = true;
  let mx = -1, my = -1, pending = false;
  const update = () => {
    pending = false;
    for (const el of registry) {
      if (!el.isConnected) { registry.delete(el); continue; }
      if (el.dataset.mood === 'sleep') continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
      const dx = mx - cx, dy = my - cy; const dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, dist / 160);
      const px = (dx / dist) * 5 * k, py = (dy / dist) * 5 * k;
      el.querySelectorAll('.m-pupil').forEach((p) => p.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`));
      const head = el.querySelector('.m-head');
      // الراس يميل كي المؤشر يقرب
      if (head && !['think', 'oops'].includes(el.dataset.mood)) {
        const near = dist < 320 ? (1 - dist / 320) : 0;
        head.style.transform = near ? `rotate(${(dx / dist) * 9 * near}deg) translateY(${-3 * near}px)` : '';
      }
    }
  };
  window.addEventListener('pointermove', (e) => {
    if (!finePointer() || reduced()) return;
    mx = e.clientX; my = e.clientY;
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }, { passive: true });

  // النوم كي المستخدم ما يتفاعلش مدّة
  let idleT;
  const wake = () => {
    clearTimeout(idleT);
    for (const el of registry) if (el.isConnected && el.dataset.mood === 'sleep' && el.dataset.base !== 'sleep') setMood(el, 'surprise', 700);
    idleT = setTimeout(() => {
      for (const el of registry) if (el.isConnected && el.dataset.mood === 'idle') setMood(el, 'sleep');
      window.dispatchEvent(new CustomEvent('mascot-sleep'));
    }, 45000);
  };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
  window.addEventListener('pointermove', () => { if ([...registry].some((e) => e.dataset.mood === 'sleep')) wake(); }, { passive: true });
  wake();
}
