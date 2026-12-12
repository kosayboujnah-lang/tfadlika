// الترحيب لأوّل مرّة: اسم مستعار، Avatar، لون، اهتمامات، صوت. بلا حساب.
import { state, save } from '../store.js';
import { AVATARS, COLORS, NAME_IDEAS, SECTIONS } from '../config.js';
import { createMascot, setMood } from '../mascot.js';
import { play, unlockAudio } from '../sound.js';
import { confetti } from '../fx.js';
import { go, buildNav } from '../ui.js';
import { esc } from '../content.js';
import { applyTheme } from '../app.js';
import { award } from '../game.js';

export function onboardingScreen(view) {
  const draft = { name: '', avatar: AVATARS[0], color: 'yellow', interests: ['riddles', 'jokes'], sound: false };
  let step = 0;
  const STEPS = 5;

  view.innerHTML = `<div class="page onb">
    <div class="onb-dots" aria-hidden="true">${'<i></i>'.repeat(STEPS)}</div>
    <div class="onb-body"></div>
  </div>`;
  const body = view.querySelector('.onb-body');
  const dots = view.querySelectorAll('.onb-dots i');

  const mascot = createMascot({ mood: 'wave' });
  mascot.style.margin = '0 auto';

  function previewAccent() {
    const c = COLORS.find((x) => x.id === draft.color);
    document.documentElement.style.setProperty('--accent', c.v);
    document.documentElement.style.setProperty('--accent-ink', c.ink);
  }

  function render() {
    dots.forEach((d, i) => d.classList.toggle('on', i === step));
    const nav = (nextLabel = 'التالي ←', canSkip = true) => `<div class="row mt">
      ${step > 0 ? '<button class="btn ghost" data-prev>→ رجوع</button>' : ''}
      <button class="btn grow" data-next>${nextLabel}</button></div>
      ${canSkip && step < STEPS - 1 ? '<button class="btn ghost sm" data-skip style="margin:8px auto 0;display:flex">تخطّى وابدأ اللعب</button>' : ''}`;
    let html = '';
    if (step === 0) {
      html = `<div class="onb-step center">
        <div class="m-slot"></div>
        <div class="bubble" style="margin:0 auto">عسلامة! أنا فلفول 🐱 قطّوس تونسي بالشاشية.</div>
        <h1 class="title-xl">مرحبا بيك في <span class="logo md" data-logo>Tfadlika<span class="bang">!</span></span></h1>
        <p class="muted">ألغاز، نكت، أمثال وتحديات… شوية تخمام، برشة ضحك! ما تحتاجش حساب، كل شي يتحفظ عندك في التليفون.</p>
        ${nav('يلّا نبداو! 🚀')}</div>`;
    } else if (step === 1) {
      html = `<div class="onb-step">
        <h2 class="title-l center">شنوّة نعيّطولك؟ 🤔</h2>
        <label class="sr-only" for="nick">الاسم المستعار</label>
        <input id="nick" class="text-input" maxlength="16" placeholder="اكتب اسم مستعار" value="${esc(draft.name)}" autocomplete="off">
        <div class="row" style="flex-wrap:wrap;justify-content:center">${NAME_IDEAS.map((n) => `<button class="chip" data-name="${n}">${n}</button>`).join('')}</div>
        <p class="muted center" style="font-size:14px">ما تكتبش اسمك الحقيقي الكامل — اسم مستعار يكفي 😉</p>
        ${nav()}</div>`;
    } else if (step === 2) {
      html = `<div class="onb-step">
        <h2 class="title-l center">اختار شخصيتك ولونك 🎨</h2>
        <div class="avatar-grid">${AVATARS.map((a) => `<button class="avatar-opt ${a === draft.avatar ? 'on' : ''}" data-av="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
        <div class="colors">${COLORS.map((c) => `<button class="swatch ${c.id === draft.color ? 'on' : ''}" data-color="${c.id}" style="background:${c.v};color:${c.v}" aria-label="لون ${c.id}"></button>`).join('')}</div>
        ${nav()}</div>`;
    } else if (step === 3) {
      html = `<div class="onb-step">
        <h2 class="title-l center">شنوّة تحب أكثر؟ 💛</h2>
        <p class="muted center">اختار قدّ ما تحب — باش نرتّبولك الرئيسية على كيفك.</p>
        <div class="row" style="flex-wrap:wrap;justify-content:center">${SECTIONS.map((s) => `<button class="chip ${draft.interests.includes(s.id) ? 'on' : ''}" data-int="${s.id}" aria-pressed="${draft.interests.includes(s.id)}">${s.icon} ${s.title}</button>`).join('')}</div>
        ${nav()}</div>`;
    } else {
      html = `<div class="onb-step center">
        <div class="m-slot"></div>
        <h2 class="title-l">نخدمو الصوت؟ 🔊</h2>
        <p class="muted">مؤثرات صوتية خفيفة كي تجاوب، تربح، وإلا تدوّر العجلة. تنجم تبدّلها وقت ما تحب من «شخصيتي».</p>
        <div class="row" style="justify-content:center">
          <button class="btn ${draft.sound ? 'mint' : 'ghost'}" data-sound="1">🔊 إي، خدّمو</button>
          <button class="btn ${!draft.sound ? 'red' : 'ghost'}" data-sound="0">🔇 لا، بلاش</button>
        </div>
        ${nav('ابدأ اللعب! 🎉', false)}</div>`;
    }
    body.innerHTML = html;
    const slot = body.querySelector('.m-slot');
    if (slot) { slot.appendChild(mascot); setMood(mascot, step === 0 ? 'wave' : 'happy', 1500); }
    bind();
  }

  function next() {
    if (step === 1) {
      const v = body.querySelector('#nick').value.trim();
      if (!v) { body.querySelector('#nick').focus(); body.querySelector('#nick').classList.add('shake'); setTimeout(() => body.querySelector('#nick')?.classList.remove('shake'), 500); return; }
      draft.name = v;
    }
    play('tap');
    if (step < STEPS - 1) { step++; render(); } else finish();
  }

  function finish() {
    state.profile = { name: draft.name || 'ولد الجوّ', avatar: draft.avatar, color: draft.color, interests: draft.interests, birthday: '' };
    state.settings.sound = draft.sound;
    save();
    applyTheme();
    buildNav();
    confetti({ count: 150 });
    award(20);
    go('#/home');
  }

  function bind() {
    body.querySelector('[data-next]')?.addEventListener('click', next);
    body.querySelector('[data-prev]')?.addEventListener('click', () => { play('tap'); step--; render(); });
    body.querySelector('[data-skip]')?.addEventListener('click', () => {
      const inp = body.querySelector('#nick'); if (inp && inp.value.trim()) draft.name = inp.value.trim();
      finish();
    });
    const nick = body.querySelector('#nick');
    if (nick) { nick.focus(); nick.addEventListener('keydown', (e) => { if (e.key === 'Enter') next(); }); }
    body.querySelectorAll('[data-name]').forEach((b) => b.addEventListener('click', () => { nick.value = b.dataset.name; play('pop'); }));
    body.querySelectorAll('[data-av]').forEach((b) => b.addEventListener('click', () => {
      draft.avatar = b.dataset.av; play('pop');
      body.querySelectorAll('[data-av]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    body.querySelectorAll('[data-color]').forEach((b) => b.addEventListener('click', () => {
      draft.color = b.dataset.color; play('pop'); previewAccent();
      body.querySelectorAll('[data-color]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    body.querySelectorAll('[data-int]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.int; const i = draft.interests.indexOf(id);
      if (i >= 0) draft.interests.splice(i, 1); else draft.interests.push(id);
      b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)); play('pop');
    }));
    body.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => {
      draft.sound = b.dataset.sound === '1';
      state.settings.sound = draft.sound;
      if (draft.sound) { unlockAudio(); play('correct'); }
      render();
    }));
  }

  render();
}
