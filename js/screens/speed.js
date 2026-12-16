// تحدّي السرعة: 15 / 30 / 60 ثانية، كومبو للإجابات المتتالية، أفضل نتيجة شخصية.
import { state, save, setLast } from '../store.js';
import { POINTS } from '../config.js';
import { list, shuffle, toQuestion, esc, line } from '../content.js';
import { createMascot, setMood, setBase } from '../mascot.js';
import { topbar, bindBack, wait } from '../ui.js';
import { play } from '../sound.js';
import { confetti, shake, stars } from '../fx.js';
import { award, recordAnswer, checkAchievements } from '../game.js';
import { shareSheet } from '../share.js';
import { say as voice } from '../voice.js';

const C = 2 * Math.PI * 70;

export function speedScreen(view) {
  let timer = null;
  setLast('#/speed', 'تحدّي السرعة', '⚡');
  view.innerHTML = `<div class="page">${topbar('تحدّي السرعة', '⚡', '#/challenges')}<div class="sp-main"></div></div>`;
  bindBack(view);
  const main = view.querySelector('.sp-main');
  const stop = () => { clearInterval(timer); timer = null; };

  function menu() {
    stop();
    main.innerHTML = `<div class="stack center">
      <p class="muted">جاوب على أكثر ما يمكن من الأسئلة قبل ما يوفى الوقت! كل 3 صحاح متتاليين = كومبو 🔥</p>
      <div class="tiles" style="grid-template-columns:repeat(3,1fr)">
        ${[15, 30, 60].map((s, i) => `<button class="tile ${['c-mint', 'c-yellow', 'c-red'][i]}" data-dur="${s}" data-tilt style="min-height:130px">
          <span class="t-ico">${['🐇', '⚡', '🔥'][i]}</span><span class="t-title" style="font-size:28px">${s}s</span>
          <span class="t-sub">أحسن: ${state.stats.speedBest[s] || 0}</span></button>`).join('')}
      </div></div>`;
    main.querySelectorAll('[data-dur]').forEach((b) => b.addEventListener('click', () => { play('tap'); countdown(Number(b.dataset.dur)); }));
    import('../fx.js').then(({ enhance }) => enhance(main));
  }

  async function countdown(dur) {
    for (const n of ['3', '2', '1', 'يلّا!']) {
      main.innerHTML = `<div class="center" style="padding:80px 0"><div class="title-xl reveal-anim" style="font-size:90px">${n}</div></div>`;
      play(n === 'يلّا!' ? 'correct' : 'tick');
      if (n === '3') voice('challenge');
      await wait(n === 'يلّا!' ? 450 : 650);
      if (!main.isConnected) return;
    }
    run(dur);
  }

  function run(dur) {
    const pool = shuffle([...list('culture'), ...list('words'), ...list('riddles')]);
    let qi = 0, score = 0, right = 0, combo = 0, left = dur, locked = false;
    main.innerHTML = `
      <div class="row between"><span class="pill">✅ <b data-right>0</b></span><span class="combo" data-combo></span><span class="pill">⭐ <b data-score>0</b></span></div>
      <div class="timer-ring mt"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="70" stroke="rgba(255,255,255,.1)" stroke-width="12" fill="none"/>
        <circle data-ring cx="80" cy="80" r="70" stroke="url(#spg)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0" style="transition:stroke-dashoffset 1s linear"/>
        <defs><linearGradient id="spg"><stop offset="0" stop-color="#FF4747"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs></svg>
        <div class="t-num" data-left>00:${String(dur).padStart(2, '0')}</div></div>
      <div class="card q-card mt" style="min-height:120px"><div class="q-text" data-q></div></div>
      <div class="options two" data-opts></div>`;
    const ring = main.querySelector('[data-ring]');
    const ringBox = main.querySelector('.timer-ring');

    function next() {
      const q = toQuestion(pool[qi++ % pool.length]);
      main.querySelector('[data-q]').textContent = q.prompt;
      const box = main.querySelector('[data-opts]');
      box.innerHTML = q.options.map((o) => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('');
      box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', async () => {
        if (locked) return; locked = true;
        const ok = b.dataset.o === q.answer;
        recordAnswer(q.item.category, ok);
        if (ok) {
          right++; combo++;
          const pts = POINTS.speed + (combo >= 3 ? 2 * Math.min(combo - 2, 5) : 0);
          score += pts; b.classList.add('correct'); play('correct'); stars(b, 6);
          main.querySelector('[data-combo]').textContent = combo >= 3 ? `🔥 كومبو ×${combo}` : '';
        } else {
          combo = 0; b.classList.add('wrong'); shake(b); play('wrong');
          box.querySelector(`[data-o="${CSS.escape(q.answer)}"]`)?.classList.add('correct');
          main.querySelector('[data-combo]').textContent = '';
        }
        main.querySelector('[data-right]').textContent = right;
        main.querySelector('[data-score]').textContent = score;
        await wait(ok ? 280 : 550);
        locked = false;
        if (left > 0 && main.isConnected) next();
      }));
    }
    next();
    timer = setInterval(() => {
      left--;
      ring.style.strokeDashoffset = String(C * (1 - left / dur));
      main.querySelector('[data-left]').textContent = `00:${String(Math.max(0, left)).padStart(2, '0')}`;
      ringBox.classList.toggle('low', left <= 5);
      if (left <= 5 && left > 0) play('tick');
      if (left <= 0) { stop(); play('timeup'); end(dur, score, right); }
    }, 1000);
  }

  function end(dur, score, right) {
    const prev = state.stats.speedBest[dur] || 0;
    const record = right > prev;
    if (record) state.stats.speedBest[dur] = right;
    state.stats.speedRecordAnswers = Math.max(state.stats.speedRecordAnswers || 0, right);
    save(); checkAchievements();
    main.innerHTML = `<div class="card center stack" style="padding:28px 20px">
      <div class="m-slot" style="display:grid;justify-items:center"></div>
      <h2 class="title-xl">${right} إجابات صحيحة</h2>
      <p class="title-l">${record ? '🏆 رقم قياسي جديد!' : `أحسن نتيجة: ${prev}`}</p>
      <p class="muted">${score} نقطة في ${dur} ثانية</p>
      <button class="btn block" data-again>🔁 عاود التحدّي</button>
      <button class="btn block ghost" data-menu>⏱️ بدّل الوقت</button>
      <button class="btn block ghost" data-share>📤 تحدّى صاحبك</button></div>`;
    const m = createMascot({ mood: record ? 'dance' : right ? 'happy' : 'oops' });
    if (record) setBase(m, 'dance');
    main.querySelector('.m-slot').appendChild(m);
    voice(record && prev > 0 ? 'record' : right >= 5 ? 'win' : 'lose', { el: m, mood: false });
    if (record || right >= 5) { confetti(); play('win'); }
    award(score, main.querySelector('.title-xl'));
    main.querySelector('[data-again]').addEventListener('click', () => countdown(dur));
    main.querySelector('[data-menu]').addEventListener('click', menu);
    main.querySelector('[data-share]').addEventListener('click', () => shareSheet({
      title: 'تحدّى صاحبك ⚡',
      text: `⚡ جبت ${right} إجابات صحيحة في ${dur} ثانية على Tfadlika! تنجم تغلبني؟`,
      hash: '#/speed',
      card: { kicker: 'تحدّي السرعة ⚡', title: `${right} إجابات في ${dur} ثانية!`, footer: 'تنجم تغلبني؟ 😎' },
    }));
  }

  menu();
  return stop;
}
