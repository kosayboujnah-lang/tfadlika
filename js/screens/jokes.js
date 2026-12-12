// ضحّكني: نكت تونسية بالسحب (Swipe)، ضحكتني/ما ضحكتنيش، مفضّلة، مشاركة كبطاقة.
import { state, save, isFav, toggleFav, markSeen, setLast } from '../store.js';
import { POINTS } from '../config.js';
import { freshOrder, byId, line, esc } from '../content.js';
import { createMascot, setMood, setBase } from '../mascot.js';
import { topbar, bindBack } from '../ui.js';
import { play } from '../sound.js';
import { stars, confetti, reduced } from '../fx.js';
import { award, checkAchievements } from '../game.js';
import { shareSheet } from '../share.js';

export function jokesScreen(view, _p, query) {
  let list = freshOrder('joke');
  if (query.id) { const j = byId('jokes', query.id); if (j) list = [j, ...list.filter((x) => x.id !== j.id)]; }
  let i = 0;
  let revealed = false;
  setLast('#/jokes', 'ضحّكني — نكت وتفدليك', '😆');

  view.innerHTML = `<div class="page wide">${topbar('ضحّكني', '😆')}
    <div class="play-layout">
      <div class="play-mascot"><div class="bubble pm-bubble">حاضر نضحّكك؟ 😄</div></div>
      <div>
        <div class="joke-stage"><div class="card cream joke-card" tabindex="0" aria-live="polite"></div></div>
        <p class="swipe-hint">⇠ اسحب البطاقة يمين وإلا يسار باش تبدّل النكتة ⇢</p>
        <div class="react-row">
          <button class="btn" data-laugh>😂 ضحكتني</button>
          <button class="btn ghost" data-meh>😐 ما ضحكتنيش</button>
        </div>
        <div class="row mt" style="justify-content:center">
          <button class="icon-btn" data-prev aria-label="النكتة اللي قبل">→</button>
          <button class="icon-btn" data-fav aria-label="مفضّلة">🤍</button>
          <button class="icon-btn" data-shuffle aria-label="نكتة عشوائية">🔀</button>
          <button class="icon-btn" data-share aria-label="شارك">📤</button>
          <button class="icon-btn" data-next aria-label="النكتة الجاية">←</button>
        </div>
      </div>
    </div></div>`;
  bindBack(view);
  const card = view.querySelector('.joke-card');
  const bubble = view.querySelector('.pm-bubble');
  const favBtn = view.querySelector('[data-fav]');
  const m = createMascot({ mood: 'idle' });
  view.querySelector('.play-mascot').prepend(m);
  const say = (t) => { bubble.textContent = t; bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = ''; };

  function render() {
    const j = list[i];
    revealed = false;
    card.innerHTML = `<span class="j-emoji a" aria-hidden="true">😂</span>
      <div class="j-setup">${esc(j.content)}</div>
      <div class="j-punch-slot"><button class="btn violet mt" data-punch style="margin-inline:auto">وبعد؟ 🤭</button></div>
      <span class="j-emoji b" aria-hidden="true">🤣</span>
      <small class="muted" style="margin-top:14px">${i + 1} / ${list.length}</small>`;
    card.querySelector('[data-punch]').addEventListener('click', (e) => { e.stopPropagation(); reveal(); });
    const fav = isFav('joke', j.id);
    favBtn.textContent = fav ? '❤️' : '🤍'; favBtn.classList.toggle('on', fav);
    setBase(m, 'idle');
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    const j = list[i];
    card.querySelector('.j-punch-slot').innerHTML = `<div class="j-punch">${esc(j.answer)}</div>`;
    setMood(m, 'laugh', 2200); play('laugh');
    say(line('joke'));
    if (!(state.seen.joke || []).includes(j.id)) {
      state.stats.jokesRead++; save();
      award(POINTS.jokeRead, card);
    }
    markSeen('joke', j.id);
    checkAchievements();
  }

  function goTo(delta, dir = delta) {
    const out = dir > 0 ? -1 : 1;
    if (!reduced()) {
      card.style.transition = 'transform .28s ease-in, opacity .28s';
      card.style.transform = `translateX(${out * 120}%) rotate(${out * -12}deg)`;
      card.style.opacity = '0';
    }
    play('whoosh');
    setTimeout(() => {
      i = (i + delta + list.length) % list.length;
      render();
      card.style.transition = 'none';
      card.style.transform = `translateX(${-out * 60}%) scale(.9)`;
      requestAnimationFrame(() => {
        card.style.transition = 'transform .45s cubic-bezier(.34,1.56,.64,1), opacity .3s';
        card.style.transform = ''; card.style.opacity = '1';
      });
    }, reduced() ? 0 : 260);
  }

  // السحب باللمس أو الفأرة
  let sx = 0, dx = 0, dragging = false;
  card.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true; sx = e.clientX; dx = 0; card.classList.add('dragging'); card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - sx;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  });
  const end = () => {
    if (!dragging) return;
    dragging = false; card.classList.remove('dragging');
    card.style.transition = 'transform .35s cubic-bezier(.34,1.56,.64,1)';
    if (Math.abs(dx) > 80) goTo(dx < 0 ? 1 : -1, dx < 0 ? 1 : -1);
    else { card.style.transform = ''; if (Math.abs(dx) < 6 && !revealed) reveal(); }
  };
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', end);
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
  const onKey = (e) => {
    if (e.target.matches('input')) return;
    if (e.key === 'ArrowLeft') goTo(1); else if (e.key === 'ArrowRight') goTo(-1);
  };
  window.addEventListener('keydown', onKey);

  view.querySelector('[data-next]').addEventListener('click', () => goTo(1));
  view.querySelector('[data-prev]').addEventListener('click', () => goTo(-1));
  view.querySelector('[data-shuffle]').addEventListener('click', () => {
    const r = Math.floor(Math.random() * (list.length - 1)) + 1; goTo(r, 1);
  });
  view.querySelector('[data-laugh]').addEventListener('click', (e) => {
    if (!revealed) reveal();
    state.stats.laughs++; save();
    award(POINTS.jokeLaugh, e.currentTarget);
    confetti({ count: 30, emojis: ['😂', '🤣', '😆'] });
    setMood(m, 'laugh', 2000); say('هههه! زيدني وحدة 😂');
    setTimeout(() => goTo(1), 1300);
  });
  view.querySelector('[data-meh]').addEventListener('click', () => {
    if (!revealed) reveal();
    setMood(m, 'oops', 1400); say('باهي باهي… نجيبلك وحدة خير! 😅'); play('wrong');
    setTimeout(() => goTo(1), 1100);
  });
  favBtn.addEventListener('click', () => {
    const on = toggleFav('joke', list[i].id);
    favBtn.textContent = on ? '❤️' : '🤍'; favBtn.classList.toggle('on', on);
    play('pop'); if (on) stars(favBtn, 6, ['❤️', '💛']);
    checkAchievements();
  });
  view.querySelector('[data-share]').addEventListener('click', () => {
    const j = list[i];
    shareSheet({
      title: 'شارك النكتة 😂',
      text: `😂 ${j.content}\n${j.answer}\n— من Tfadlika`,
      hash: `#/jokes?id=${j.id}`,
      card: { kicker: 'ضحّكني 😆', title: j.content, body: j.answer, footer: 'شوية تخمام، برشة ضحك!' },
    });
  });

  render();
  return () => window.removeEventListener('keydown', onKey);
}
