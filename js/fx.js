// =========================================================
// المؤثرات البصرية: confetti، نجوم، أرقام متحركة،
// أزرار مغناطيسية، بطاقات 3D، parallax، وخلفية حيّة.
// =========================================================
import { state } from './store.js';

export const reduced = () => state.settings.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- Confetti (canvas) ----------
const canvas = () => document.getElementById('fx-canvas');
let parts = [];
let raf = 0;
const CONF_COLORS = ['#FFDA35', '#FF4747', '#8B5CF6', '#38BDF8', '#2ED47A', '#FFF8E8', '#FF6FB5'];

// power: قوّة الانفجار (1 = عادي)، size: حجم الإيموجي، el: يخرج من وسط العنصر
export function confetti({ count = 120, emojis = null, x = 0.5, y = 0.35, power = 1, size = 28, el = null } = {}) {
  if (reduced()) return;
  const c = canvas(); const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  let ox = innerWidth * x, oy = innerHeight * y;
  if (el) { const r = el.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; }
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2; const sp = (4 + Math.random() * 9) * power;
    parts.push({
      x: ox, y: oy, size, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6 * power,
      w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .4,
      color: CONF_COLORS[i % CONF_COLORS.length], life: 0, max: 90 + Math.random() * 60,
      emoji: emojis ? emojis[i % emojis.length] : null,
    });
  }
  if (!raf) loop(dpr);
}
// مطر (إيموجي يطيحو من فوق)
export function rain(emojis, count = 40) {
  if (reduced()) return;
  const c = canvas(); const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  for (let i = 0; i < count; i++) {
    parts.push({ x: Math.random() * innerWidth, y: -40 - Math.random() * innerHeight * .6, vx: (Math.random() - .5) * 1.5, vy: 2 + Math.random() * 3,
      w: 0, h: 0, r: 0, vr: (Math.random() - .5) * .08, life: 0, max: 260, emoji: emojis[i % emojis.length], noGrav: true });
  }
  if (!raf) loop(dpr);
}
// نمسحو الكانفاس الكل بأبعادو الحقيقية (موش innerHeight): على التليفون
// طول الشاشة يتبدّل كي شريط العنوان يبان/يتخبّى، وكان نمسحو بـ innerHeight يقعد شريط تحت موش ممسوح.
function wipe(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); }

// يمسح أي بقايا على الكانفاس (يتنادى كي نبدّلو الصفحة). الاحتفالات اللي تخدم توّا يكمّلو.
// force = true يوقف حتى الاحتفالات اللي تخدم.
export function clearFx(force = false) {
  if (force) { parts = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  const c = canvas(); if (c && !raf) wipe(c);
}

function loop(dpr) {
  const c = canvas(); const g = c.getContext('2d');
  // كي الشاشة تتبدّل (شريط العنوان، تدوير التليفون) نعاودو نقيسو الكانفاس
  if (c.width !== Math.round(innerWidth * dpr) || c.height !== Math.round(innerHeight * dpr)) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
  wipe(c);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  parts = parts.filter((p) => p.life < p.max && p.y < innerHeight + 60);
  for (const p of parts) {
    p.life++; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    if (!p.noGrav) { p.vy += 0.28; p.vx *= 0.985; }
    const alpha = Math.min(1, (p.max - p.life) / 30);
    g.save(); g.globalAlpha = alpha; g.translate(p.x, p.y); g.rotate(p.r);
    if (p.emoji) { g.font = `${p.size || 28}px serif`; g.textAlign = 'center'; g.fillText(p.emoji, 0, 0); }
    else { g.fillStyle = p.color; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
    g.restore();
  }
  if (parts.length) raf = requestAnimationFrame(() => loop(dpr));
  else { raf = 0; wipe(c); }
}

// ---------- نجوم صغيرة تخرج من عنصر ----------
export function stars(el, n = 10, chars = ['⭐', '✨', '🌟']) {
  if (reduced() || !el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'star-burst'; s.textContent = chars[i % chars.length];
    const a = (i / n) * Math.PI * 2; const d = 50 + Math.random() * 50;
    s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 850);
  }
}

// ---------- "+10" طايرة ----------
export function floatText(el, text) {
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const s = document.createElement('div');
  s.className = 'float-pts'; s.textContent = text;
  s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + 'px';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 1150);
}

// ---------- عدّاد أرقام متحرك ----------
export function countUp(el, from, to, ms = 700) {
  if (!el) return;
  if (reduced() || from === to) { el.textContent = to.toLocaleString('en-US'); return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms); const e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(from + (to - from) * e).toLocaleString('en-US');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

// ---------- تفاعلات الفأرة (Desktop فقط) ----------
export function enhance(root = document) {
  // تأثير الضغط على أي زر .btn (هاتف وكمبيوتر)
  if (!finePointer() || reduced()) return;
  root.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const mx = (e.clientX - r.left) / r.width - 0.5; const my = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(700px) rotateY(${mx * 14}deg) rotateX(${-my * 14}deg) translateY(-4px)`;
      el.style.setProperty('--mx', mx); el.style.setProperty('--my', my);
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); });
  });
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.25;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2); const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

// parallax عام: نحدّثو --px/--py على الـroot حسب الفأرة
let parallaxOn = false;
export function initParallax() {
  if (parallaxOn) return; parallaxOn = true;
  let tx = 0, ty = 0, pending = false;
  window.addEventListener('pointermove', (e) => {
    if (!finePointer() || reduced()) return;
    tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--px', tx.toFixed(3));
        document.documentElement.style.setProperty('--py', ty.toFixed(3));
        pending = false;
      });
    }
  }, { passive: true });
}

// ---------- الخلفية الحيّة ----------
export function buildAmbient() {
  const amb = document.getElementById('ambient');
  if (!amb || amb.childElementCount) return;
  const items = ['✦', '✧', '🌼', '⭐', '🌶️', '🫒', '✦', '🌙', '✧', '🍊'];
  const small = innerWidth < 700;
  const n = small ? 10 : 18;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.innerHTML = `<i>${items[i % items.length]}</i>`;
    s.style.left = Math.random() * 100 + 'vw';
    s.style.top = 100 + Math.random() * 30 + 'vh';
    s.style.fontSize = 12 + Math.random() * 16 + 'px';
    s.style.animationDuration = 28 + Math.random() * 40 + 's';
    s.style.animationDelay = -Math.random() * 60 + 's';
    s.style.setProperty('--depth', 6 + Math.random() * 22 + 'px');
    amb.appendChild(s);
  }
  for (let i = 0; i < (small ? 25 : 45); i++) {
    const d = document.createElement('span');
    d.className = 'dot';
    d.style.left = Math.random() * 100 + 'vw'; d.style.top = Math.random() * 100 + 'vh';
    d.style.animationDuration = 2 + Math.random() * 4 + 's'; d.style.animationDelay = -Math.random() * 4 + 's';
    amb.appendChild(d);
  }
  // نوقفو الحركة كي التاب موش ظاهرة (توفير بطارية)
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('paused', document.hidden));
}

// ---------- ظهور العناصر عند التمرير ----------
let io = null;
export function observeReveal(root = document) {
  const els = root.querySelectorAll('[data-reveal]');
  if (reduced() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  io ||= new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  els.forEach((e) => io.observe(e));
}
