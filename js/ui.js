// =========================================================
// الواجهة العامة: التنقّل (router)، القوائم، النوافذ، الإشعارات.
// الروابط تخدم بـ hash (#/home) باش تخدم على أي استضافة.
// =========================================================
import { state, onChange } from './store.js';
import { play } from './sound.js';
import { countUp, enhance, reduced, clearFx } from './fx.js';
import { createMascot } from './mascot.js';
import { CREATOR } from './config.js';
import { esc } from './content.js';
import { voiceButton } from './voice.js';

const view = () => document.getElementById('view');
const routes = [];
let cleanup = null;
let internalNavs = 0;

export function route(pattern, fn) {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ re, keys, fn });
}

export function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
export function back(fallback = '#/home') {
  if (internalNavs > 1) history.back(); else go(fallback);
}

function render() {
  const raw = location.hash.slice(1) || '/home';
  const [path, qs] = raw.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  if (typeof cleanup === 'function') { try { cleanup(); } catch { /* */ } }
  cleanup = null;
  const v = view();
  v.innerHTML = '';
  document.body.classList.toggle('bare', path === '/onboarding');
  clearFx();
  window.scrollTo(0, 0);
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      cleanup = r.fn(v, params, query) || null;
      highlightNav(path);
      enhance(v);
      v.focus({ preventScroll: true });
      return;
    }
  }
  go('#/home');
}

export function startRouter() {
  window.addEventListener('hashchange', () => { internalNavs++; render(); });
  internalNavs = 1;
  render();
}

// ---------- القوائم ----------
const NAV = [
  { hash: '#/home', label: 'الرئيسية', icon: '🏠', match: ['/home'] },
  { hash: '#/discover', label: 'اكتشف', icon: '🧭', match: ['/discover'] },
  { hash: '#/challenges', label: 'التحديات', icon: '🏆', match: ['/challenges', '/speed', '/wheel', '/daily', '/games'] },
  { hash: '#/favorites', label: 'المفضّلة', icon: '💛', match: ['/favorites'] },
  { hash: '#/profile', label: 'شخصيتي', icon: 'avatar', match: ['/profile', '/creator'] },
];

export function buildNav() {
  const ico = (n) => (n.icon === 'avatar' ? (state.profile?.avatar || '😺') : n.icon);
  const bottom = document.getElementById('bottomnav');
  bottom.innerHTML = NAV.map((n) => `<button class="nav-btn" data-href="${n.hash}" aria-label="${n.label}"><span class="ico">${ico(n)}</span>${n.label}</button>`).join('');
  const side = document.getElementById('sidebar');
  side.innerHTML = `
    <div class="side-logo" data-logo role="button" tabindex="0" aria-label="Tfadlika"><span class="logo sm">Tfadlika<span class="bang">!</span></span></div>
    ${NAV.map((n) => `<button class="side-btn" data-href="${n.hash}"><span class="ico">${ico(n)}</span>${n.label}</button>`).join('')}
    <div class="side-foot">
      <div class="side-mascot-slot"></div>
      <div class="row between" style="padding:0 6px">${coinsPill()}<span class="level-chip" data-level-chip></span></div>
      <p class="signature" style="margin:6px 0 0" dir="ltr">Developed by <button data-href="#/creator">Kosay Studio</button> · ${TN_FLAG}</p>
    </div>`;
  const slot = side.querySelector('.side-mascot-slot');
  const m = createMascot({ className: 'side-mascot' });
  slot.appendChild(m);
  document.querySelectorAll('[data-href]').forEach(bindHref);
  refreshHud();
}

export function bindHref(el) {
  if (el._bound) return; el._bound = true;
  el.addEventListener('click', () => { play('tap'); go(el.dataset.href); });
}

function highlightNav(path) {
  NAV.forEach((n) => {
    const on = n.match.some((m) => path.startsWith(m)) || (n.hash === '#/home' && path.startsWith('/play')) || (n.hash === '#/home' && path.startsWith('/jokes'));
    document.querySelectorAll(`[data-href="${n.hash}"]`).forEach((b) => { b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  });
}

// ---------- النقاط في كل بلاصة ----------
export const coinsPill = () => `<span class="pill" title="النقاط"><span class="coin">★</span><b data-coins>${state.coins.toLocaleString('en-US')}</b></span>`;
let shownCoins = state.coins;
export function refreshHud() {
  const from = shownCoins; shownCoins = state.coins;
  document.querySelectorAll('[data-coins]').forEach((el) => countUp(el, from, state.coins));
  import('./game.js').then(({ levelOf }) => { const l = levelOf(); document.querySelectorAll('[data-level-chip]').forEach((el) => { el.textContent = `${l.icon} ${l.num}`; el.title = l.name; }); });
}
onChange(() => { if (state.coins !== shownCoins) refreshHud(); });

// شريط العنوان لكل صفحة
export function topbar(title, icon, backTo = '#/home') {
  return `<header class="topbar">
    <button class="icon-btn" data-back="${backTo}" aria-label="رجوع">→</button>
    <h1><span class="em" aria-hidden="true">${icon}</span>${title}</h1>
    ${voiceButton()}
    ${coinsPill()}
  </header>`;
}
export function bindBack(root) {
  root.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => { play('tap'); back(b.dataset.back); }));
}

// ---------- إشعارات صغيرة ----------
export function toast(text, icon = '✨', ms = 2600) {
  const layer = document.getElementById('toast-layer');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="t-ico">${icon}</span><span>${text}</span>`;
  layer.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 380); }, ms);
}

// ---------- نافذة (Modal) ----------
let lastFocus = null;
export function modal({ title = '', body = '', actions = [], onClose, dismissable = true } = {}) {
  const layer = document.getElementById('modal-layer');
  lastFocus = document.activeElement;
  layer.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    ${dismissable ? '<button class="icon-btn m-close" aria-label="سكّر">✕</button>' : ''}
    ${title ? `<h2>${title}</h2>` : ''}
    <div class="m-body"></div>
    <div class="modal-actions"></div></div>`;
  const box = layer.querySelector('.modal');
  const bodyEl = box.querySelector('.m-body');
  if (typeof body === 'string') bodyEl.innerHTML = body; else if (body) bodyEl.appendChild(body);
  const acts = box.querySelector('.modal-actions');
  const close = () => {
    layer.classList.remove('open'); layer.innerHTML = '';
    document.removeEventListener('keydown', onKey);
    onClose?.();
    lastFocus?.focus?.();
  };
  actions.forEach((a) => {
    const b = document.createElement('button');
    b.className = 'btn block ' + (a.cls || '');
    b.innerHTML = a.label;
    b.addEventListener('click', () => { play('tap'); if (a.close !== false) close(); a.onClick?.(b); });
    acts.appendChild(b);
  });
  if (!actions.length) acts.remove();
  const onKey = (e) => { if (e.key === 'Escape' && dismissable) close(); };
  document.addEventListener('keydown', onKey);
  box.querySelector('.m-close')?.addEventListener('click', close);
  layer.onclick = (e) => { if (e.target === layer && dismissable) close(); };
  layer.classList.add('open');
  setTimeout(() => (box.querySelector('.modal-actions .btn') || box.querySelector('.m-close'))?.focus(), 60);
  return { el: box, body: bodyEl, close };
}

// فقاعة كلام مؤقتة فوق الشخصية
export function speak(mascotEl, text, ms = 2400) {
  if (!mascotEl?.isConnected) return;
  const r = mascotEl.getBoundingClientRect();
  const b = document.createElement('div');
  b.className = 'bubble';
  b.style.cssText = `position:fixed;z-index:75;left:${Math.max(10, Math.min(innerWidth - 230, r.left + r.width / 2 - 40))}px;top:${Math.max(10, r.top - 60)}px;pointer-events:none`;
  b.textContent = text;
  document.body.appendChild(b);
  setTimeout(() => { b.style.transition = 'opacity .3s'; b.style.opacity = '0'; setTimeout(() => b.remove(), 320); }, ms);
}

// علم تونس مرسوم (الإيموجي 🇹🇳 يطلع «TN» على Windows)
export const TN_FLAG = '<svg class="tn-flag" viewBox="0 0 30 20" role="img" aria-label="Tunisia"><rect width="30" height="20" fill="#E70013"/><circle cx="15" cy="10" r="5" fill="#fff"/><circle cx="15" cy="10" r="3.75" fill="#E70013"/><circle cx="15.95" cy="10" r="3" fill="#fff"/><polygon fill="#E70013" points="13.9,10 15.35,9.53 15.35,8 16.25,9.24 17.7,8.77 16.8,10 17.7,11.23 16.25,10.76 15.35,12 15.35,10.47"/></svg>';
export const signature = () => `<p class="signature" dir="ltr">Developed by <button data-href="#/creator">${CREATOR.studio}</button> · Made in Tunisia ${TN_FLAG}${CREATOR.site ? ` · <a href="${CREATOR.site}/?ref=tfadlika" target="_blank" rel="noopener" data-studio-link>kosay-studio.vercel.app</a>` : ''}</p>`;

// تأخير بسيط يحترم reduced-motion
export const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 60) : ms));
