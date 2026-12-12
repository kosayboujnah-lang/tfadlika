// اكتشف: رحلة بالـScroll من بنزرت لبن قردان 🚗 — كل محطّة قسم،
// فلفول يرافقك ويتبدّل حسب القسم، والزينة تتحرّك (parallax).
import { createMascot, setMood, setBase } from '../mascot.js';
import { bindHref, signature } from '../ui.js';
import { observeReveal, reduced } from '../fx.js';
import { list, pick, esc } from '../content.js';
import { play } from '../sound.js';

const ZONES = [
  { id: 'start', cls: '', title: 'رحلة في عالم تفدليكة', text: 'اهبط بالـScroll وتعرّف على كل ركن في المنصّة. فلفول باش يرافقك في الطريق! 👇', icon: '🧭', mood: 'wave', say: 'يلّا نبداو الرحلة! اهبط 👇', deco: ['☁️', '✦', '🌙'] },
  { id: 'riddles', cls: 'tile c-violet', title: 'خمّم يا معلّم', text: 'ألغاز تونسية سهلة ومتوسطة وصعيبة. تلميحات، مؤقّت، وإجابات مخفية للي يحبّ يتحدّى روحو.', icon: '💡', mood: 'think', say: 'هوني الألغاز… خمّم مليح! 🤔', go: '#/play/riddles', cta: 'جرّب لغز', deco: ['❓', '💭', '🔍'] },
  { id: 'jokes', cls: 'tile c-red', title: 'ضحّكني', text: 'نكت وتفدليك تونسي نظيف للعايلة الكل. اسحب، اضحك، وشارك مع صحابك.', icon: '😆', mood: 'laugh', say: 'هههه هاذي منطقتي المفضّلة! 😂', go: '#/jokes', cta: 'ضحّكني توّا', deco: ['😂', '🤣', '😹'] },
  { id: 'proverbs', cls: 'tile c-orange', title: 'كمّل المثل', text: 'أمثال جدودنا: كمّل المثل، اعرف معناه، ووقتاش نقولوه.', icon: '📜', mood: 'idle', say: 'جدّتي ديما تقول: الصبر مفتاح الفرج 👵', go: '#/play/proverbs', cta: 'كمّل مثل', deco: ['📜', '🫖', '🌿'] },
  { id: 'culture', cls: 'tile c-blue', title: 'تونسي بالرسمي', text: 'ماكلة، عادات، مدن، لباس تقليدي وتراث… قدّاش تعرف على بلادك؟', icon: '🏺', mood: 'happy', say: 'بريك، لبلابي، هريسة… جعت! 🌶️', go: '#/play/culture', cta: 'اختبر روحك', deco: ['🏛️', '🌊', '🌴'], fact: true },
  { id: 'words', cls: 'tile c-mint', title: 'زعمة تعرفها؟', text: 'كلمات تونسية ومعانيها بأمثلة. اقلب الكارطة!', icon: '🗣️', mood: 'surprise', say: 'برشة كلمات… توا نوريك! 🗣️', go: '#/play/words', cta: 'العب بالكلمات', deco: ['🔤', '💬', '📖'], flip: true },
  { id: 'challenges', cls: 'tile c-yellow', title: 'التحديات', text: 'تحدّي السرعة، عجلة التفدليك، وفازة النهار مع صندوق مكافآت كل يوم.', icon: '⚡', mood: 'dance', say: 'هوني الجوّ الحقيقي! ⚡', go: '#/challenges', cta: 'شوف التحديات', deco: ['⏱️', '🎡', '🎁'] },
  { id: 'games', cls: 'tile c-indigo', title: 'ألعاب صغيرة', text: 'الذاكرة، رتّب الحروف، المثل بالإيموجي، وسرعة ردّ الفعل.', icon: '🎮', mood: 'happy', say: 'نحبّ لعبة الذاكرة… أما ديما ننسى 😹', go: '#/games', cta: 'العب', deco: ['🧠', '🎯', '🔤'] },
  { id: 'end', cls: '', title: 'وصلت لبن قردان! 🎉', text: 'كمّلت الرحلة الكل. توّا وقت اللعب الحقيقي!', icon: '🏁', mood: 'dance', say: 'برافو! كمّلت الرحلة 🎉', go: '#/home', cta: 'ارجع للرئيسية', deco: ['🎉', '⭐', '🎈'], creator: true },
];

export function discoverScreen(view) {
  view.innerHTML = `<div class="page wide">
    <div class="journey">
      <div class="journey-path" aria-hidden="true"></div>
      ${ZONES.map((z, i) => `<section class="zone" data-zone="${i}">
        ${z.deco.map((d, j) => `<span class="z-deco" aria-hidden="true" data-speed="${(j + 1) * 0.15 * (j % 2 ? -1 : 1)}" style="top:${15 + j * 28}%;${(i + j) % 2 ? 'right' : 'left'}:${4 + j * 9}%">${d}</span>`).join('')}
        <div class="zone-card ${z.cls || 'card'}" data-reveal style="${z.cls ? 'min-height:auto;display:block;cursor:default' : ''}">
          <span class="z-ico">${z.icon}</span>
          <h2>${z.title}</h2>
          <p>${z.text}</p>
          ${z.fact ? `<p style="background:rgba(0,0,0,.18);padding:10px 14px;border-radius:14px;font-size:15px">💡 هل تعرف؟ ${esc(pick(list('culture')).explanation)}</p>` : ''}
          ${z.flip ? flipCard() : ''}
          ${z.go ? `<button class="btn ${z.cls ? 'ghost' : ''}" data-href="${z.go}" style="${z.cls ? 'background:rgba(255,255,255,.92);color:#191919;--bs:rgba(0,0,0,.25)' : ''}">${z.cta} ←</button>` : ''}
          ${z.creator ? '<button class="btn ghost mt" data-href="#/creator" style="margin-inline-start:8px">✦ Meet the Creator</button>' : ''}
        </div>
      </section>`).join('')}
    </div>
    ${signature()}
    <div class="depth pill" aria-hidden="true">🚗 <span data-km>بنزرت · 0 كم</span></div>
    <div class="journey-guide"><div class="bubble" data-gb>${ZONES[0].say}</div></div>
  </div>`;

  // نطلّعوهم برّا .page (الأنيميشن متاعها يخرّب position:fixed)
  view.append(view.querySelector('.depth'), view.querySelector('.journey-guide'));
  const guide = view.querySelector('.journey-guide');
  const gb = view.querySelector('[data-gb]');
  const m = createMascot({ mood: 'wave' });
  guide.prepend(m);
  view.querySelectorAll('[data-href]').forEach(bindHref);
  observeReveal(view);

  // كارطة الكلمة تتقلب
  view.querySelectorAll('[data-flip]').forEach((c) => c.addEventListener('click', () => {
    if (c.dataset.side === 'b') {
      // نوريو المعنى
      c.innerHTML = `«${esc(c.dataset.w)}» = ${esc(c.dataset.a)} <small style="display:block;font-size:12px;color:#6E6380">اضغط لكلمة أخرى</small>`;
      c.dataset.side = 'a';
    } else {
      // كلمة جديدة
      const w = pick(list('words'));
      c.dataset.w = w.content; c.dataset.a = w.answer; c.dataset.side = 'b';
      c.innerHTML = `«${esc(w.content)}» = ؟ <small style="display:block;font-size:12px;color:#6E6380">اضغط باش تقلب</small>`;
    }
    c.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], { duration: 350 });
    play('flip');
  }));

  // فلفول يتبدّل حسب القسم اللي قدّامك
  let current = 0;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const i = Number(en.target.dataset.zone);
      if (i === current) return;
      current = i;
      const z = ZONES[i];
      setBase(m, z.mood === 'laugh' || z.mood === 'dance' ? z.mood : 'idle');
      setMood(m, z.mood, z.mood === 'laugh' || z.mood === 'dance' ? 0 : 1800);
      gb.textContent = z.say; gb.style.animation = 'none'; void gb.offsetWidth; gb.style.animation = '';
    });
  }, { threshold: 0.55 });
  view.querySelectorAll('.zone').forEach((z) => io.observe(z));

  // parallax + عدّاد الكيلومترات
  const decos = [...view.querySelectorAll('.z-deco')];
  const km = view.querySelector('[data-km]');
  const STOPS = [[0, 'بنزرت'], [70, 'تونس'], [210, 'سوسة'], [270, 'المهدية'], [340, 'صفاقس'], [480, 'قابس'], [560, 'مدنين'], [640, 'بن قردان']];
  let pending = false;
  const onScroll = () => {
    if (pending) return; pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const k = max > 0 ? Math.min(1, scrollY / max) : 0;
      const d = Math.round(k * 640);
      const stop = STOPS.filter((s) => s[0] <= d).pop();
      km.textContent = `${stop[1]} · ${d} كم`;
      if (reduced()) return;
      for (const el of decos) {
        const r = el.parentElement.getBoundingClientRect();
        const off = (r.top + r.height / 2 - innerHeight / 2);
        el.style.transform = `translateY(${off * Number(el.dataset.speed)}px) rotate(${off * 0.03}deg)`;
      }
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); };
}

function flipCard() {
  const w = pick(list('words'));
  return `<button class="card cream" data-flip data-side="b" data-w="${esc(w.content)}" data-a="${esc(w.answer)}" style="display:block;width:100%;margin:0 0 14px;font-family:var(--font-display);font-weight:900;font-size:22px;text-align:center">«${esc(w.content)}» = ؟ <small style="display:block;font-size:12px;color:#6E6380">اضغط باش تقلب</small></button>`;
}
