// الألعاب الصغيرة: لعبة الذاكرة، رتّب الحروف، المثل بالإيموجي، سرعة ردّ الفعل.
import { state, save, setLast } from '../store.js';
import { POINTS } from '../config.js';
import { list, shuffle, esc, line } from '../content.js';
import { topbar, bindBack, bindHref, go, wait } from '../ui.js';
import { createMascot, setMood, setBase } from '../mascot.js';
import { play } from '../sound.js';
import { confetti, stars, shake, enhance } from '../fx.js';
import { award, checkAchievements } from '../game.js';
import { say as voice } from '../voice.js';

const GAMES = [
  { id: 'memory', title: 'لعبة الذاكرة', sub: 'لقّى الكلمة ومعناها', icon: '🧠', color: 'c-violet' },
  { id: 'scramble', title: 'رتّب الحروف', sub: 'كوّن الكلمة التونسية', icon: '🔤', color: 'c-orange' },
  { id: 'emoji', title: 'المثل بالإيموجي', sub: 'خمّن المثل من الرموز', icon: '🤔', color: 'c-pink' },
  { id: 'reaction', title: 'سرعة ردّ الفعل', sub: 'قدّاش إنت سريع؟', icon: '🎯', color: 'c-mint' },
];

export function gamesScreen(view) {
  view.innerHTML = `<div class="page wide">${topbar('ألعاب صغيرة', '🎮', '#/challenges')}
    <div class="tiles">${GAMES.map((g) => `<button class="tile ${g.color}" data-href="#/games/${g.id}" data-tilt><span class="t-ico">${g.icon}</span><span class="t-title">${g.title}</span><span class="t-sub">${g.sub}</span></button>`).join('')}</div>
    <div class="card mt-l"><b>🔜 قريباً:</b> <span class="muted">اكتشف الاختلافات، تحدّي عدم الضحك، اكتشف الإجابة الغريبة، وخريطة تونس التفاعلية!</span></div></div>`;
  bindBack(view);
  view.querySelectorAll('[data-href]').forEach(bindHref);
}

function gameDone(pts, el) {
  state.stats.games++; save();
  award(pts, el); confetti(); play('win'); checkAchievements();
  voice('win');
}

export function gameScreen(view, { game }) {
  const g = GAMES.find((x) => x.id === game);
  if (!g) { go('#/games'); return; }
  setLast(`#/games/${g.id}`, g.title, g.icon);
  view.innerHTML = `<div class="page">${topbar(g.title, g.icon, '#/games')}<div class="g-main"></div></div>`;
  bindBack(view);
  const main = view.querySelector('.g-main');
  return ({ memory, scramble, emoji, reaction })[game](main);
}

// ---------- 🧠 الذاكرة ----------
function memory(main) {
  let first = null, lock = false, moves = 0, matched = 0;
  const words = shuffle(list('words')).slice(0, 6);
  const cards = shuffle(words.flatMap((w) => [{ k: w.id, t: w.content }, { k: w.id, t: w.answer }]));
  main.innerHTML = `<div class="row between"><span class="pill">🔄 <b data-moves>0</b> محاولة</span><span class="pill">✅ <b data-m>0</b>/6</span></div>
    <p class="muted center">اقلب زوز كروت: الكلمة التونسية ومعناها.</p>
    <div class="mem-grid">${cards.map((c, i) => `<button class="mem-card" data-i="${i}" aria-label="كارطة ${i + 1}"><span class="face front">❓</span><span class="face back">${esc(c.t)}</span></button>`).join('')}</div>`;
  main.querySelectorAll('.mem-card').forEach((el) => el.addEventListener('click', async () => {
    if (lock || el.classList.contains('flip') || el.classList.contains('matched')) return;
    el.classList.add('flip'); play('flip');
    if (!first) { first = el; return; }
    moves++; main.querySelector('[data-moves]').textContent = moves;
    const a = cards[first.dataset.i], b = cards[el.dataset.i];
    if (a.k === b.k) {
      first.classList.add('matched'); el.classList.add('matched'); play('correct'); stars(el, 6);
      matched++; main.querySelector('[data-m]').textContent = matched; first = null;
      if (matched === 6) {
        await wait(500);
        const bonus = Math.max(0, 20 - moves) ;
        main.insertAdjacentHTML('afterbegin', `<div class="card center mt" style="margin-bottom:14px"><p class="title-l">🎉 كمّلتها في ${moves} محاولة!</p><button class="btn" data-again>🔁 عاود</button></div>`);
        main.querySelector('[data-again]').addEventListener('click', () => memory(main));
        gameDone(POINTS.memory + bonus, main);
      }
    } else {
      lock = true; play('wrong');
      await wait(850);
      first.classList.remove('flip'); el.classList.remove('flip'); first = null; lock = false;
    }
  }));
}

// ---------- 🔤 رتّب الحروف ----------
function scramble(main) {
  const pool = shuffle(list('words').filter((w) => { const n = [...w.content.replace(/\s/g, '')].length; return n >= 3 && n <= 7; })).slice(0, 5);
  let round = 0, score = 0;
  function renderRound() {
    if (round >= pool.length) {
      main.innerHTML = `<div class="card center stack"><p class="title-xl">${score} / ${pool.length}</p><p class="title-l">${score >= 4 ? line('win') : line('encourage')}</p><button class="btn" data-again>🔁 عاود</button></div>`;
      main.querySelector('[data-again]').addEventListener('click', () => scramble(main));
      gameDone(score * POINTS.scramble, main);
      return;
    }
    const w = pool[round];
    const target = [...w.content.replace(/\s/g, '')];
    let letters = shuffle(target.map((ch, i) => ({ ch, i })));
    if (letters.map((l) => l.ch).join('') === target.join('') && target.length > 1) letters = letters.reverse();
    const picked = [];
    main.innerHTML = `<p class="muted center">الجولة ${round + 1} من ${pool.length} · المعنى: <b style="color:var(--yellow)">${esc(w.answer)}</b></p>
      <div class="slots">${target.map(() => '<span class="slot"></span>').join('')}</div>
      <div class="letters">${letters.map((l, i) => `<button class="letter" data-li="${i}">${l.ch}</button>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn ghost sm" data-undo>↩️ رجّع</button><button class="btn ghost sm" data-skip>⏭️ تعدّى</button></div>`;
    const slots = main.querySelectorAll('.slot');
    const paint = () => slots.forEach((s, i) => { s.textContent = picked[i]?.ch || ''; s.classList.toggle('filled', !!picked[i]); });
    main.querySelectorAll('.letter').forEach((b) => b.addEventListener('click', async () => {
      picked.push({ ...letters[b.dataset.li], btn: b }); b.classList.add('used'); play('tap'); paint();
      if (picked.length === target.length) {
        const ok = picked.map((p) => p.ch).join('') === target.join('');
        if (ok) { score++; play('correct'); stars(main.querySelector('.slots'), 10); }
        else { play('wrong'); shake(main.querySelector('.slots')); main.querySelector('.slots').insertAdjacentHTML('afterend', `<p class="center">الكلمة: <b style="color:var(--yellow)">${esc(w.content)}</b></p>`); }
        await wait(ok ? 800 : 1500); round++; renderRound();
      }
    }));
    main.querySelector('[data-undo]').addEventListener('click', () => { const p = picked.pop(); if (p) { p.btn.classList.remove('used'); paint(); play('tap'); } });
    main.querySelector('[data-skip]').addEventListener('click', () => { round++; renderRound(); });
  }
  renderRound();
}

// ---------- 🤔 المثل بالإيموجي ----------
function emoji(main) {
  const all = list('proverbs').filter((p) => p.emoji);
  const rounds = shuffle(all).slice(0, 5);
  let r = 0, score = 0;
  const m = createMascot({ mood: 'think' }); m.dataset.base = 'think'; m.style.cssText = 'width:90px;margin:0 auto';
  function renderRound() {
    if (r >= rounds.length) {
      main.innerHTML = `<div class="card center stack"><p class="title-xl">${score} / ${rounds.length}</p><p class="title-l">${score >= 4 ? line('win') : line('encourage')}</p><button class="btn" data-again>🔁 عاود</button></div>`;
      main.querySelector('[data-again]').addEventListener('click', () => emoji(main));
      gameDone(score * POINTS.emoji, main);
      return;
    }
    const p = rounds[r];
    const opts = shuffle([p, ...shuffle(all.filter((x) => x.id !== p.id)).slice(0, 3)]);
    main.innerHTML = `<p class="muted center">الجولة ${r + 1} من ${rounds.length}</p><div class="m-slot"></div>
      <div class="card cream"><div class="emoji-big">${p.emoji}</div></div>
      <div class="options">${opts.map((o) => `<button class="opt" data-id="${o.id}">${esc(o.content)}</button>`).join('')}</div><div class="fb"></div>`;
    main.querySelector('.m-slot').appendChild(m); setBase(m, 'think');
    main.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', async () => {
      const ok = b.dataset.id === p.id;
      main.querySelector('.options').classList.add('locked');
      main.querySelectorAll('.opt').forEach((x) => { if (x.dataset.id === p.id) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); else x.classList.add('dim'); });
      if (ok) { score++; play('correct'); stars(b, 8); setMood(m, 'happy', 1200); } else { play('wrong'); shake(b); setMood(m, 'oops', 1200); }
      main.querySelector('.fb').innerHTML = `<div class="explain"><b>المعنى:</b> ${esc(p.explanation)}</div><button class="btn block mt" data-n>التالي ←</button>`;
      main.querySelector('[data-n]').addEventListener('click', () => { r++; renderRound(); });
    }));
  }
  renderRound();
}

// ---------- 🎯 سرعة ردّ الفعل ----------
function reaction(main) {
  let state2 = 'idle', t0 = 0, to = null, tries = [];
  main.innerHTML = `<p class="muted center">كي يولّي الأخضر، اضغط بأسرع ما يمكن! 3 محاولات.</p>
    <div class="reaction-pad idle" role="button" tabindex="0" data-pad>اضغط باش تبدا 🎯</div>
    <p class="center mt">أحسن نتيجة: <b data-best>${state.stats.reactionBest ? state.stats.reactionBest + ' ms' : '—'}</b></p>`;
  const pad = main.querySelector('[data-pad]');
  const set = (cls, txt) => { pad.className = 'reaction-pad ' + cls; pad.textContent = txt; };
  const press = () => {
    if (state2 === 'idle' || state2 === 'result') {
      if (tries.length >= 3) tries = [];
      state2 = 'wait'; set('wait', 'استنّى… 🔴');
      to = setTimeout(() => { state2 = 'go'; t0 = performance.now(); set('go', 'توّا! اضغط! 🟢'); }, 1500 + Math.random() * 2500);
    } else if (state2 === 'wait') {
      clearTimeout(to); state2 = 'result'; play('wrong'); set('idle', 'بكري برشة! 😅 اضغط وعاود');
    } else if (state2 === 'go') {
      const ms = Math.round(performance.now() - t0);
      tries.push(ms); state2 = 'result'; play('correct');
      if (tries.length < 3) set('idle', `${ms} ms ⚡ — اضغط للمحاولة ${tries.length + 1}`);
      else {
        const avg = Math.round(tries.reduce((a, b) => a + b, 0) / 3);
        const best = state.stats.reactionBest;
        if (!best || avg < best) { state.stats.reactionBest = avg; save(); main.querySelector('[data-best]').textContent = avg + ' ms'; if (best) voice('record'); }
        set('idle', `المعدّل: ${avg} ms ${avg < 300 ? '🚀 يا وحش!' : avg < 450 ? '👏 باهي!' : '🐢 زيد ركّز!'} — اضغط باش تعاود`);
        gameDone(POINTS.reaction + (avg < 300 ? 10 : 0), pad);
      }
    }
  };
  pad.addEventListener('pointerdown', press);
  pad.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } });
  return () => clearTimeout(to);
}
