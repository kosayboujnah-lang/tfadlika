// الرئيسية: ترحيب، فلفول، المستوى، فازة النهار، فاجئني، الأقسام، الإنجازات، المفضّلة.
import { state, todayKey } from '../store.js';
import { SECTIONS } from '../config.js';
import { createMascot, setMood } from '../mascot.js';
import { line, esc, CAT_META } from '../content.js';
import { coinsPill, bindHref, signature, speak } from '../ui.js';
import { levelOf, unlockedAchievements } from '../game.js';
import { homeSurprises } from '../eggs.js';
import { surprise } from './surprise.js';
import { play } from '../sound.js';
import { favLabel } from './favorites.js';
import { say as voice, voiceButton } from '../voice.js';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'سهران؟';
  if (h < 12) return 'صباح الخير';
  if (h < 18) return 'نهارك زين';
  return 'مساء الخير';
}

export function homeScreen(view) {
  const p = state.profile;
  const lvl = levelOf();
  const doneToday = state.daily.lastDone === todayKey();
  const order = [...SECTIONS].sort((a, b) => (p.interests.includes(b.id) ? 1 : 0) - (p.interests.includes(a.id) ? 1 : 0));
  const recent = unlockedAchievements().slice(0, 3);
  const favs = state.favorites.slice(0, 3);

  view.innerHTML = `<div class="page wide">
    <header class="home-head">
      <button class="avatar" data-href="#/profile" aria-label="شخصيتي">${p.avatar}</button>
      <div class="grow" style="min-width:0">
        <div style="font-family:var(--font-display);font-weight:800;font-size:18px">${greeting()} يا ${esc(p.name)} 👋</div>
        <span class="level-chip">${lvl.icon} المستوى ${lvl.num} · ${lvl.name}</span>
      </div>
      ${voiceButton()}
      ${coinsPill()}
    </header>

    <div class="home-grid">
      <div class="stack">
        <section class="card hero" data-reveal>
          <div class="hero-deco" aria-hidden="true">
            <span style="top:12%;right:8%;--d:-14px">✦</span><span style="top:70%;right:40%;--d:10px">🌼</span>
            <span style="top:20%;right:55%;--d:18px">⭐</span><span style="top:80%;right:6%;--d:-8px">🌶️</span>
          </div>
          <div style="position:relative">
            <div class="logo md" data-logo role="button" tabindex="0" aria-label="Tfadlika">Tfadlika<span class="bang">!</span></div>
            <p style="margin:6px 0 12px;font-weight:700">شوية تخمام، برشة ضحك!</p>
            <div class="row between" style="font-size:13px;font-weight:700"><span>${lvl.next ? `باقيلك ${lvl.next.min - state.xp} XP لـ«${lvl.next.name}»` : 'وصلت للقمّة! 👑'}</span></div>
            <div class="progress" style="margin-top:6px"><i data-xp></i></div>
          </div>
          <div class="hero-m" style="position:relative;display:grid;justify-items:center">
            <div class="bubble hero-bubble"></div>
          </div>
        </section>

        <button class="btn surprise-btn" data-surprise data-magnetic="0.12"><span class="dice">🎲</span> فاجئني!</button>

        <section class="card daily-card" data-href="#/daily" data-reveal role="button" tabindex="0">
          <span class="gift">🎁</span>
          <div class="grow" style="min-width:0">
            <b style="font-family:var(--font-display);font-size:18px">فازة النهار</b>
            <div class="muted" style="font-weight:700">${doneToday ? 'كمّلتها اليوم ✅ — ارجع غدوة!' : 'تحدّي جديد يستنّى فيك + مكافأة!'}</div>
          </div>
          <span class="pill" style="background:rgba(0,0,0,.12);border:0;color:var(--ink)">🔥 ${state.daily.streak}</span>
        </section>

        ${state.last ? `<button class="mini-item" data-href="${state.last.route}" data-reveal>
          <span class="mi-ico">${state.last.icon}</span>
          <span class="mi-txt"><b>كمّل وين وقفت</b><small>${esc(state.last.label)}</small></span><span>←</span></button>` : ''}
      </div>

      <div>
        <div class="section-title" style="margin-top:6px"><h2>🎯 الأقسام</h2></div>
        <div class="tiles">
          ${order.map((s, i) => `<button class="tile ${s.color}" data-href="${s.route}" data-tilt data-reveal data-reveal-delay="${i % 3}">
            <span class="t-ico">${s.icon}</span>
            ${p.interests.includes(s.id) ? '<span class="t-badge">تحبّو 💛</span>' : ''}
            <span class="t-title">${s.title}</span><span class="t-sub">${s.sub}</span></button>`).join('')}
        </div>
      </div>
    </div>

    <div class="home-grid">
      <section>
        <div class="section-title"><h2>🏅 آخر الإنجازات</h2><button class="chip" data-href="#/profile">الكل</button></div>
        <div class="mini-list">
          ${recent.length ? recent.map((a) => `<div class="mini-item" data-reveal><span class="mi-ico">${a.icon}</span><span class="mi-txt"><b>${a.name}</b><small>${a.desc}</small></span></div>`).join('')
            : '<div class="mini-item"><span class="mi-ico">🌱</span><span class="mi-txt"><b>مازال ما فمّا حتى إنجاز</b><small>جاوب على أوّل لغز وابدأ تلمّ الميداليات!</small></span></div>'}
        </div>
      </section>
      <section>
        <div class="section-title"><h2>💛 المفضّلة</h2><button class="chip" data-href="#/favorites">الكل</button></div>
        <div class="mini-list">
          ${favs.length ? favs.map((f) => `<button class="mini-item" data-href="#/favorites" data-reveal><span class="mi-ico">${CAT_META[f.type]?.icon || '⭐'}</span><span class="mi-txt"><b>${CAT_META[f.type]?.label || ''}</b><small>${esc(favLabel(f))}</small></span></button>`).join('')
            : '<div class="mini-item"><span class="mi-ico">💛</span><span class="mi-txt"><b>المفضّلة فارغة</b><small>اضغط على 🤍 في أي لغز وإلا نكتة باش تحفظها</small></span></div>'}
        </div>
      </section>
    </div>
    ${signature()}
  </div>`;

  // فلفول
  const m = createMascot({ mood: 'wave' });
  view.querySelector('.hero-m').appendChild(m);
  const bubble = view.querySelector('.hero-bubble');
  const special = homeSurprises(m);
  bubble.textContent = special || (state.visits <= 1 ? line('welcome') : `${line('welcome')} ${['جاهز للتخمام؟', 'نضحكو شوية؟', 'عندي لغز ليك!'][state.visits % 3]}`);
  if (!special) setTimeout(() => setMood(m, 'idle'), 2200);
  // ترحيب صوتي مرّة وحدة في كل زيارة
  if (!sessionStorage.getItem('tf:greeted')) { sessionStorage.setItem('tf:greeted', '1'); voice('enter', { el: m, mood: false }); }

  view.querySelectorAll('[data-href]').forEach(bindHref);
  view.querySelector('[data-surprise]').addEventListener('click', (e) => { play('whoosh'); surprise(e.currentTarget); });
  // الكلافيي: Enter على البطاقات
  view.querySelectorAll('[role="button"][data-href]').forEach((el) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') el.click(); }));
  requestAnimationFrame(() => { const bar = view.querySelector('[data-xp]'); if (bar) bar.style.width = Math.round(lvl.progress * 100) + '%'; });

  import('../fx.js').then(({ observeReveal }) => observeReveal(view));
  // كل شوية فلفول يقول حاجة
  const t = setInterval(() => { if (m.dataset.mood === 'idle' && !document.hidden) speak(m, line(Math.random() < .5 ? 'encourage' : 'welcome'), 2200); }, 22000);
  return () => clearInterval(t);
}
