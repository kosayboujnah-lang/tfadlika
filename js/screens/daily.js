// فازة النهار: سؤال جديد كل نهار (نفس السؤال للناس الكل)، سلسلة أيام، صندوق مكافآت، عدّ تنازلي.
import { state, save, todayKey, setLast } from '../store.js';
import { POINTS } from '../config.js';
import { list, seeded, toQuestion, esc, line, CAT_META } from '../content.js';
import { topbar, bindBack } from '../ui.js';
import { createMascot, setMood } from '../mascot.js';
import { play } from '../sound.js';
import { confetti, stars, shake } from '../fx.js';
import { award, recordAnswer, checkAchievements } from '../game.js';
import { shareSheet } from '../share.js';
import { say as voice } from '../voice.js';

const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الإربعاء', 'الخميس', 'الجمعة', 'السبت'];

export function itemForDay(key) {
  const pool = [...list('culture'), ...list('riddles'), ...list('words')];
  const rnd = seeded('tfadlika-' + key);
  rnd();
  return pool[Math.floor(rnd() * pool.length)];
}

export function dailyScreen(view) {
  const today = todayKey();
  let timer = null;
  setLast('#/daily', 'فازة النهار', '🎁');
  view.innerHTML = `<div class="page">${topbar('فازة النهار', '🎁', '#/challenges')}<div class="d-main stack"></div></div>`;
  bindBack(view);
  const main = view.querySelector('.d-main');

  function week() {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = todayKey(d);
      out.push(`<div class="d ${state.daily.history[k] ? 'done' : ''} ${i === 0 ? 'today' : ''}"><span class="f">🔥</span>${DAYS[d.getDay()].slice(0, 3)}</div>`);
    }
    return `<div class="week">${out.join('')}</div>`;
  }

  function render() {
    clearInterval(timer);
    const done = state.daily.history[today];
    const item = itemForDay(today);
    const q = toQuestion(item);
    main.innerHTML = `
      <div class="card"><div class="row between"><b>🔥 سلسلة: ${state.daily.streak} ${state.daily.streak === 1 ? 'نهار' : 'أيام'}</b><span class="muted" style="font-size:13px">${CAT_META[item.category].icon} ${CAT_META[item.category].label}</span></div>
        <div class="mt">${week()}</div></div>
      <h2 class="title-l center" style="color:var(--yellow)">تحدّي اليوم</h2>
      <div class="card cream q-card"><span class="q-mark">؟</span><div class="q-text">${esc(q.prompt)}</div></div>
      <div class="d-area"></div>
      <div class="card center"><p class="muted" style="margin:0">التحدّي الجاي بعد</p><div class="countdown" data-cd>--:--:--</div></div>
      <details class="card"><summary style="cursor:pointer;font-weight:800">📚 التحديات اللي فاتت</summary><div class="mini-list mt past"></div></details>`;
    const area = main.querySelector('.d-area');
    if (!done) {
      area.innerHTML = `<div class="options">${q.options.map((o) => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      area.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => answer(b, q, item)));
    } else {
      area.innerHTML = `<div class="explain center">${done.correct ? '✅ جاوبت صحيح اليوم! ' + line('correct') : '❌ المرّة هاذي ما جاتش… الإجابة: <b>' + esc(q.answer) + '</b>'}</div>`;
      renderBox(area);
    }
    // التحديات اللي فاتت
    const past = [];
    for (let i = 1; i <= 6; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = todayKey(d); const it = itemForDay(k); const h = state.daily.history[k];
      past.push(`<div class="mini-item"><span class="mi-ico">${h ? (h.correct ? '✅' : '❌') : '⏳'}</span><span class="mi-txt"><b>${DAYS[d.getDay()]} — ${esc(it.content.length > 40 ? it.content.slice(0, 40) + '…' : it.content)}</b><small>الإجابة: ${esc(it.category === 'word' ? it.answer : it.answer)}</small></span></div>`);
    }
    main.querySelector('.past').innerHTML = past.join('');
    tick(); timer = setInterval(tick, 1000);
  }

  function tick() {
    const now = new Date(); const t = new Date(now); t.setHours(24, 0, 0, 0);
    const s = Math.floor((t - now) / 1000);
    const el = main.querySelector('[data-cd]');
    if (!el) return;
    el.textContent = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
    if (s <= 0) render();
  }

  function answer(btn, q, item) {
    const ok = btn.dataset.o === q.answer;
    const area = main.querySelector('.d-area');
    area.querySelector('.options').classList.add('locked');
    area.querySelectorAll('.opt').forEach((x) => { if (x.dataset.o === q.answer) x.classList.add('correct'); else if (x === btn) x.classList.add('wrong'); else x.classList.add('dim'); });
    // السلسلة
    const y = new Date(); y.setDate(y.getDate() - 1);
    state.daily.streak = state.daily.lastDone === todayKey(y) ? state.daily.streak + 1 : 1;
    state.daily.lastDone = today;
    state.daily.history[today] = { id: item.id, correct: ok };
    save();
    recordAnswer(item.category, ok);
    if (ok) { play('correct'); stars(btn, 12); award(POINTS.daily, btn); confetti(); voice('win'); }
    else { play('wrong'); shake(btn); award(15, btn); voice('lose'); }
    checkAchievements();
    setTimeout(render, 1600);
  }

  function renderBox(area) {
    if (state.daily.boxOpened === today) {
      area.insertAdjacentHTML('beforeend', `<div class="center"><p class="muted">حلّيت صندوق اليوم 🎉 ارجع غدوة لصندوق جديد!</p>
        <button class="btn ghost sm" data-share>📤 تحدّى صاحبك بسؤال اليوم</button></div>`);
    } else {
      area.insertAdjacentHTML('beforeend', `<div class="center stack"><p class="title-l">🎁 صندوق المكافأة!</p>
        <button class="giftbox" data-box aria-label="حلّ الصندوق">🎁</button><p class="muted">اضغط باش تحلّو</p></div>`);
      const box = area.querySelector('[data-box]');
      box.addEventListener('click', () => {
        if (box.classList.contains('shaking')) return;
        box.classList.add('shaking'); play('tick');
        setTimeout(() => {
          box.classList.remove('shaking'); box.classList.add('open'); play('box'); voice('reward');
          const prize = 20 + Math.floor(Math.random() * 5) * 10;
          state.daily.boxOpened = today; save();
          // انفجار صغير وخفيف يخرج من الصندوق برك
          confetti({ count: 14, emojis: ['🪙', '✨'], el: box, power: 0.55, size: 22 });
          setTimeout(() => {
            box.parentElement.innerHTML = `<div class="answer-reveal">+${prize} 🪙</div><p class="title-l">مبروك! ${line('win')}</p>`;
            award(prize, area);
            const m = createMascot({ mood: 'dance' }); m.dataset.base = 'dance'; m.style.margin = '0 auto';
            area.appendChild(m);
          }, 500);
        }, 900);
      });
    }
    area.querySelector('[data-share]')?.addEventListener('click', () => {
      const it = itemForDay(today);
      shareSheet({ title: 'تحدّى صاحبك', text: `🎁 فازة النهار على Tfadlika:\n«${toQuestion(it).prompt}»\nتعرف الإجابة؟`, hash: '#/daily' });
    });
  }

  render();
  return () => clearInterval(timer);
}
