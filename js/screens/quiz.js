// محرّك الأسئلة الموحّد: خمّم يا معلّم، كمّل المثل، تونسي بالرسمي، زعمة تعرفها؟
import { state, save, isFav, toggleFav, markSeen, setLast } from '../store.js';
import { POINTS } from '../config.js';
import { freshOrder, toQuestion, byId, CAT_KEY, line, esc, similar } from '../content.js';
import { createMascot, setMood, setBase } from '../mascot.js';
import { topbar, bindBack, go, speak } from '../ui.js';
import { play } from '../sound.js';
import { stars, shake, confetti } from '../fx.js';
import { award, recordAnswer } from '../game.js';
import { shareSheet } from '../share.js';
import { say as voice } from '../voice.js';

const CATS = {
  riddles: { cat: 'riddle', title: 'خمّم يا معلّم', icon: '💡', modes: [['choices', 'اختيارات'], ['hidden', 'إجابة مخفية']], timer: true },
  proverbs: { cat: 'proverb', title: 'كمّل المثل', icon: '📜', modes: [['choices', 'اختيارات'], ['type', 'اكتب']] },
  culture: { cat: 'culture', title: 'تونسي بالرسمي', icon: '🏺', modes: null, timer: true },
  words: { cat: 'word', title: 'زعمة تعرفها؟', icon: '🗣️', modes: null },
};
const DIFF = { easy: ['سهل', '#2ED47A'], medium: ['متوسّط', '#FFB627'], hard: ['صعيب', '#FF4747'] };
const SESSION = 10;
const TIMER_S = 20;

export function quizScreen(view, { cat: key }, query) {
  const C = CATS[key];
  if (!C) { go('#/home'); return; }
  let queue = freshOrder(C.cat);
  if (query.id) { const it = byId(CAT_KEY[C.cat], query.id); if (it) queue = [it, ...queue.filter((x) => x.id !== it.id)]; }
  const total = Math.min(SESSION, queue.length);
  let idx = 0, score = 0, mode = C.modes ? C.modes[0][0] : 'choices';
  let timerOn = false, timerId = null, timeLeft = TIMER_S;
  let q = null, answered = false, hintUsed = false;

  view.innerHTML = `<div class="page wide">${topbar(C.title, C.icon)}
    <div class="play-layout">
      <div class="play-mascot"><div class="bubble pm-bubble">${line('think')}</div></div>
      <div class="play-main"></div>
    </div></div>`;
  bindBack(view);
  const main = view.querySelector('.play-main');
  const bubble = view.querySelector('.pm-bubble');
  const m = createMascot({ mood: 'think' });
  m.dataset.base = 'think';
  view.querySelector('.play-mascot').prepend(m);
  const say = (t) => { bubble.textContent = t; bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = ''; };

  setLast(`#/play/${key}`, C.title, C.icon);

  function stopTimer() { clearInterval(timerId); timerId = null; }

  function renderQuestion() {
    stopTimer();
    if (idx >= total) return renderEnd();
    q = toQuestion(queue[idx]);
    answered = false; hintUsed = false;
    const it = q.item;
    const d = DIFF[it.difficulty] || DIFF.easy;
    main.innerHTML = `
      <div class="row between" style="flex-wrap:wrap;gap:8px">
        <b class="muted">السؤال ${idx + 1} من ${total}</b>
        <div class="row" style="gap:8px">
          ${C.modes ? `<div class="seg" role="tablist">${C.modes.map(([id, lab]) => `<button role="tab" aria-selected="${mode === id}" class="${mode === id ? 'on' : ''}" data-mode="${id}">${lab}</button>`).join('')}</div>` : ''}
          ${C.timer ? `<button class="chip ${timerOn ? 'on' : ''}" data-timer aria-pressed="${timerOn}">⏱️ مؤقّت</button>` : ''}
        </div>
      </div>
      <div class="progress" style="margin:10px 0 30px"><i style="width:${(idx / total) * 100}%"></i></div>
      <div class="card cream q-card">
        <span class="q-mark" aria-hidden="true">؟</span>
        <div>
          <span class="chip" style="background:${d[1]}22;color:${d[1] === '#FFB627' ? '#9A6400' : d[1]};font-size:12px;padding:3px 10px;margin-bottom:10px">${d[0]}</span>
          <div class="q-text">${esc(q.prompt)}</div>
          ${timerOn ? '<div class="progress" style="margin-top:14px;height:8px;background:rgba(0,0,0,.08)"><i data-tbar style="width:100%;transition:width 1s linear;background:linear-gradient(90deg,#FF4747,#FFB627)"></i></div>' : ''}
        </div>
      </div>
      <div class="row mt" style="justify-content:center">
        ${q.hint ? '<button class="icon-btn" data-hint aria-label="تلميح" title="تلميح (النقاط تنقص للنص)">💡</button>' : ''}
        <button class="icon-btn ${isFav(it.category, it.id) ? 'on' : ''}" data-fav aria-label="مفضّلة">${isFav(it.category, it.id) ? '❤️' : '🤍'}</button>
        <button class="icon-btn" data-share aria-label="شارك بلا ما تبيّن الإجابة">📤</button>
      </div>
      <div class="hint-slot"></div>
      <div class="answer-slot"></div>
      <div class="feedback-slot"></div>`;
    renderAnswerArea();
    bindCommon();
    setBase(m, 'think');
    say(line('think'));
    if (timerOn) startTimer();
  }

  function renderAnswerArea() {
    const slot = main.querySelector('.answer-slot');
    if (mode === 'hidden') {
      slot.innerHTML = `<div class="center mt"><button class="btn block violet" data-reveal-ans>👀 اكشف الإجابة</button></div>`;
      slot.querySelector('[data-reveal-ans]').addEventListener('click', revealHidden);
    } else if (mode === 'type') {
      slot.innerHTML = `<form class="stack mt" data-typeform>
        <label class="sr-only" for="typed">كمّل المثل</label>
        <input id="typed" class="text-input" placeholder="كمّل المثل…" autocomplete="off">
        <button class="btn block" type="submit">تأكّد ✅</button></form>`;
      slot.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const v = slot.querySelector('#typed').value;
        if (!v.trim()) return;
        finish(similar(v, q.answer), slot.querySelector('#typed'));
      });
    } else {
      slot.innerHTML = `<div class="options ${q.options.length === 4 ? 'two' : ''}">${q.options.map((o) => `<button class="opt" data-opt="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      slot.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => choose(b)));
    }
  }

  function bindCommon() {
    main.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      if (answered) return;
      mode = b.dataset.mode; play('tap');
      main.querySelectorAll('[data-mode]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); });
      renderAnswerArea();
    }));
    main.querySelector('[data-timer]')?.addEventListener('click', () => { if (answered) return; timerOn = !timerOn; play('tap'); renderQuestion(); });
    main.querySelector('[data-hint]')?.addEventListener('click', (e) => {
      if (hintUsed || answered) return;
      hintUsed = true; play('pop');
      e.currentTarget.style.opacity = '.4';
      main.querySelector('.hint-slot').innerHTML = `<div class="explain">💡 <b>تلميح:</b> ${esc(q.hint)}</div>`;
      say('تلميح صغير… النقاط تنقص للنص 😉');
    });
    main.querySelector('[data-fav]').addEventListener('click', (e) => {
      const it = q.item; const on = toggleFav(it.category, it.id);
      e.currentTarget.textContent = on ? '❤️' : '🤍'; e.currentTarget.classList.toggle('on', on);
      play('pop'); if (on) stars(e.currentTarget, 6, ['❤️', '💛']);
    });
    main.querySelector('[data-share]').addEventListener('click', () => {
      const it = q.item;
      shareSheet({
        title: 'تحدّي صاحبك 😏',
        text: `${C.icon} ${C.title} — Tfadlika\n«${q.prompt}»\nتعرف الإجابة؟ جرّب!`,
        hash: `#/play/${key}?id=${it.id}`,
        card: { kicker: `${C.title} ${C.icon}`, title: q.prompt, footer: 'تعرف الإجابة؟ 😏' },
      });
    });
  }

  function startTimer() {
    timeLeft = TIMER_S;
    const bar = main.querySelector('[data-tbar]');
    timerId = setInterval(() => {
      timeLeft--;
      if (bar) bar.style.width = (timeLeft / TIMER_S) * 100 + '%';
      if (timeLeft <= 3 && timeLeft > 0) play('tick');
      if (timeLeft <= 0) { stopTimer(); play('timeup'); finish(false, null, true); }
    }, 1000);
  }

  function choose(btn) {
    if (answered) return;
    finish(btn.dataset.opt === q.answer, btn);
  }

  function revealHidden() {
    stopTimer();
    const slot = main.querySelector('.answer-slot');
    slot.innerHTML = `<div class="center mt"><div class="answer-reveal">${esc(q.answer)}</div>
      ${q.explanation ? `<div class="explain">${q.explanation}</div>` : ''}
      <p class="muted">بالصراحة… عرفتها؟</p>
      <div class="react-row"><button class="btn mint" data-knew="1">عرفتها ✅</button><button class="btn red" data-knew="0">ما عرفتهاش 😅</button></div></div>`;
    play('pop');
    slot.querySelectorAll('[data-knew]').forEach((b) => b.addEventListener('click', () => finish(b.dataset.knew === '1', b, false, true)));
  }

  function finish(correct, el, timeout = false, hiddenMode = false) {
    if (answered) return;
    answered = true; stopTimer();
    const it = q.item;
    markSeen(it.category, it.id);
    recordAnswer(it.category, correct);
    const opts = main.querySelector('.options');
    if (opts) {
      opts.classList.add('locked');
      opts.querySelectorAll('.opt').forEach((b) => {
        if (b.dataset.opt === q.answer) { b.classList.add('correct'); b.insertAdjacentHTML('beforeend', '<span class="tick">✓</span>'); }
        else if (b === el) b.classList.add('wrong');
        else b.classList.add('dim');
      });
    }
    if (correct) {
      score++;
      const base = it.category === 'riddle' ? POINTS.riddle[it.difficulty] || 10 : POINTS[it.category] || 10;
      const pts = hintUsed ? Math.ceil(base / 2) : base;
      play('correct'); stars(el || m, 12); award(pts, el || m);
      setMood(m, 'happy', 1800); say(voice('correct', { el: m, mood: false }) || line('correct'));
    } else {
      play(timeout ? 'timeup' : 'wrong');
      if (el) shake(el.closest('.opt') || el);
      setMood(m, 'oops', 1500); say(voice('wrong', { el: m, mood: false }) || line(timeout ? 'timeout' : 'wrong'));
    }
    const fb = main.querySelector('.feedback-slot');
    const showAns = !hiddenMode && (!correct || mode === 'type');
    fb.innerHTML = `
      ${showAns ? `<div class="explain">الإجابة الصحيحة: <b>${esc(q.answer)}</b></div>` : ''}
      ${!hiddenMode && q.explanation ? `<div class="explain">${q.explanation}</div>` : ''}
      <button class="btn block mt" data-next>${idx + 1 < total ? 'التالي ←' : 'شوف النتيجة 🏁'}</button>`;
    const nb = fb.querySelector('[data-next]');
    nb.addEventListener('click', () => { play('tap'); idx++; renderQuestion(); });
    nb.focus({ preventScroll: true });
    nb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderEnd() {
    const ratio = score / total;
    const starsN = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio > 0 ? 1 : 0;
    main.innerHTML = `<div class="card center stack" style="padding:30px 20px">
      <div style="font-size:54px;letter-spacing:6px">${'⭐'.repeat(starsN)}${'☆'.repeat(3 - starsN)}</div>
      <h2 class="title-xl">${score} / ${total}</h2>
      <p class="title-l">${ratio === 1 ? line('win') : ratio >= 0.6 ? 'برافو عليك! 👏' : line('encourage')}</p>
      ${score === total ? '<p class="eyebrow">مكافأة المجموعة الكاملة: +25 🎁</p>' : ''}
      <div class="stack">
        <button class="btn block" data-again>🔁 عاود جولة جديدة</button>
        <button class="btn block ghost" data-share-score>📤 شارك نتيجتك</button>
        <button class="btn block ghost" data-home>🏠 الرئيسية</button>
      </div></div>`;
    if (ratio >= 0.6) { confetti(); play('win'); setBase(m, 'dance'); } else setBase(m, 'idle');
    say(voice(ratio >= 0.6 ? 'win' : 'lose', { el: m, mood: false }) || (ratio >= 0.6 ? line('win') : line('encourage')));
    if (score === total) setTimeout(() => award(25, main.querySelector('.title-xl')), 500);
    main.querySelector('[data-again]').addEventListener('click', () => { queue = freshOrder(C.cat); idx = 0; score = 0; renderQuestion(); });
    main.querySelector('[data-home]').addEventListener('click', () => go('#/home'));
    main.querySelector('[data-share-score]').addEventListener('click', () => shareSheet({
      title: 'شارك نتيجتك',
      text: `${C.icon} جبت ${score}/${total} في «${C.title}» على Tfadlika! تنجم تغلبني؟ 😎`,
      hash: `#/play/${key}`,
      card: { kicker: `${C.title} ${C.icon}`, title: `جبت ${score} على ${total}!`, body: '⭐'.repeat(starsN) || '💪', footer: 'تنجم تغلبني؟ 😎' },
    }));
  }

  renderQuestion();
  return () => stopTimer();
}
