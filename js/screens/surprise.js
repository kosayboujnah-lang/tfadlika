// فاجئني 🎲 + عرض أي محتوى في نافذة (يستعملو زادة: العجلة).
// كل نوع محتوى عندو أنيميشن خاصة بيه.
import { list, pick, toQuestion, esc, CAT_META, line } from '../content.js';
import { modal, wait } from '../ui.js';
import { play } from '../sound.js';
import { confetti, rain, stars, shake } from '../fx.js';
import { createMascot, setMood } from '../mascot.js';
import { award, recordAnswer } from '../game.js';
import { POINTS } from '../config.js';
import { markSeen, toggleFav, isFav } from '../store.js';
import { shareSheet } from '../share.js';
import { say as voice } from '../voice.js';

const KEYS = { riddle: 'riddles', joke: 'jokes', proverb: 'proverbs', culture: 'culture', word: 'words' };
const ANIM = { riddle: 'reveal-anim', joke: 'reveal-anim', proverb: 'scroll-unroll', culture: 'reveal-anim', word: 'reveal-anim' };

export async function surprise(btn) {
  btn?.classList.add('pressed'); setTimeout(() => btn?.classList.remove('pressed'), 200);
  const types = Object.keys(KEYS);
  const type = pick(types);
  // آلة الحظ: الإيموجيات يدوروا قبل ما يوقفو
  const { body, close } = modal({ title: 'شنوّة باش يطلعلك؟ 🤔', body: '<div class="slot-machine"><span>🎲</span></div>', dismissable: false });
  const slot = body.querySelector('.slot-machine');
  const icons = types.map((t) => CAT_META[t].icon);
  for (let i = 0; i < 12; i++) {
    slot.innerHTML = `<span>${icons[i % icons.length]}</span>`;
    play('tick');
    await wait(60 + i * 12);
  }
  slot.innerHTML = `<span>${CAT_META[type].icon}</span>`;
  play('pop');
  await wait(350);
  close();
  showContent(type, `${CAT_META[type].icon} طلعتلك ${CAT_META[type].label}!`);
}

export function showContent(type, title) {
  const item = pick(list(KEYS[type]));
  const wrap = document.createElement('div');
  wrap.className = 'stack ' + ANIM[type];
  const m = createMascot({ mood: type === 'joke' ? 'idle' : 'think' });
  m.style.cssText = 'width:96px;margin:0 auto';
  wrap.appendChild(m);
  const box = document.createElement('div');
  wrap.appendChild(box);

  if (type === 'joke') {
    box.innerHTML = `<div class="card cream center"><div class="j-setup" style="font-family:var(--font-display);font-weight:800;font-size:20px">${esc(item.content)}</div>
      <div class="pslot"><button class="btn violet mt" data-p>وبعد؟ 🤭</button></div></div>`;
    box.querySelector('[data-p]').addEventListener('click', () => {
      box.querySelector('.pslot').innerHTML = `<div class="j-punch" style="font-family:var(--font-display);font-weight:900;font-size:20px;color:var(--red-deep);margin-top:12px">${esc(item.answer)}</div>`;
      setMood(m, 'laugh', 2200); play('laugh'); rain(['😂', '🤣'], 24); markSeen('joke', item.id);
      award(POINTS.jokeRead, box);
    });
  } else {
    const q = toQuestion(item);
    if (type === 'proverb') rain(['📜'], 8);
    if (type === 'culture') rain(['🏺', '🌶️', '🫒'], 12);
    box.innerHTML = `<div class="card cream center"><div class="q-text" style="font-family:var(--font-display);font-weight:800;font-size:20px">${esc(q.prompt)}</div></div>
      <div class="options">${q.options.map((o) => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="fb"></div>`;
    box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
      const ok = b.dataset.o === q.answer;
      box.querySelector('.options').classList.add('locked');
      box.querySelectorAll('.opt').forEach((x) => { if (x.dataset.o === q.answer) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); else x.classList.add('dim'); });
      recordAnswer(item.category, ok); markSeen(item.category, item.id);
      if (ok) {
        play('correct'); stars(b, 10); setMood(m, 'happy', 1800); voice('correct', { el: m, mood: false });
        const pts = item.category === 'riddle' ? POINTS.riddle[item.difficulty] : POINTS[item.category];
        award(pts, b);
      } else { play('wrong'); shake(b); setMood(m, 'oops', 1500); voice('wrong', { el: m, mood: false }); }
      box.querySelector('.fb').innerHTML = `<p class="center" style="font-weight:800">${ok ? line('correct') : line('wrong')}</p>${q.explanation ? `<div class="explain">${q.explanation}</div>` : ''}`;
    }));
  }
  play('pop');
  const fav = isFav(item.category, item.id);
  modal({
    title, body: wrap,
    actions: [
      { label: '🎲 فاجئني مرّة أخرى', cls: 'red', onClick: () => setTimeout(() => surprise(), 50) },
      { label: fav ? '❤️ في المفضّلة' : '🤍 زيدها للمفضّلة', cls: 'ghost', close: false, onClick: (btn) => { const on = toggleFav(item.category, item.id); btn.innerHTML = on ? '❤️ في المفضّلة' : '🤍 زيدها للمفضّلة'; play('pop'); } },
      { label: '📤 شارك', cls: 'ghost', close: false, onClick: () => shareSheet({ title: 'شارك', text: `${CAT_META[type].icon} ${item.content}${type === 'joke' ? '\n' + item.answer : '\nتعرف الإجابة؟ 😏'}`, hash: type === 'joke' ? `#/jokes?id=${item.id}` : `#/play/${KEYS[type]}?id=${item.id}` }) },
    ],
  });
  if (type !== 'joke') confetti({ count: 40 });
}
