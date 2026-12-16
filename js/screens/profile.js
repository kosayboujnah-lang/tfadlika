// شخصيتي: الملف، المستوى، الإحصائيات، الشارات، المتجر (ملابس فلفول/خلفيات)، الإعدادات.
import { state, save, resetAll } from '../store.js';
import { ACHIEVEMENTS, SHOP, AVATARS, COLORS, LEVELS } from '../config.js';
import { coinsPill, bindHref, modal, toast, buildNav, signature } from '../ui.js';
import { levelOf, spend } from '../game.js';
import { createMascot, applyOutfit, setMood } from '../mascot.js';
import { play, unlockAudio } from '../sound.js';
import { confetti, stars } from '../fx.js';
import { esc } from '../content.js';
import { applyTheme } from '../app.js';
import { say as voice, voiceOn, voiceVolume, setVoice, setVoiceVolume } from '../voice.js';

export function profileScreen(view) {
  let shopTab = 'hat';

  function render() {
    const p = state.profile;
    const lvl = levelOf();
    const badges = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
    view.innerHTML = `<div class="page wide">
      <header class="topbar"><h1><span class="em">${p.avatar}</span>شخصيتي</h1>${coinsPill()}</header>
      <div class="home-grid">
        <div class="stack">
          <section class="card profile-head stack">
            <button class="avatar lg" data-edit style="margin:0 auto" aria-label="بدّل الشخصية">${p.avatar}</button>
            <div><h2 class="title-l">${esc(p.name)} <button class="chip" data-edit style="font-size:12px;padding:3px 10px">✏️ بدّل</button></h2>
            <span class="level-chip">${lvl.icon} المستوى ${lvl.num} · ${lvl.name}</span></div>
            <div class="progress"><i data-xp></i></div>
            <small class="muted">${state.xp.toLocaleString('en-US')} ${lvl.next ? '/ ' + lvl.next.min.toLocaleString('en-US') : ''} XP</small>
          </section>
          <div class="stats">
            <div class="stat"><div class="s-ico">🏆</div><b>${state.stats.correct}</b><small>إجابة صحيحة</small></div>
            <div class="stat"><div class="s-ico">⭐</div><b>${badges}</b><small>شارات</small></div>
            <div class="stat"><div class="s-ico">🔥</div><b>${state.daily.streak}</b><small>سلسلة أيام</small></div>
          </div>
          <section class="card">
            <div class="row between"><h2 class="title-l">👗 خزانة فلفول</h2><div class="m-prev" style="width:90px"></div></div>
            <div class="tabs mt">${[['hat', '🎩 شواشي'], ['acc', '🌼 إكسسوار'], ['bg', '🖼️ خلفيات']].map(([id, l]) => `<button class="chip ${shopTab === id ? 'on' : ''}" data-tab="${id}">${l}</button>`).join('')}</div>
            <div class="shop mt">${SHOP[shopTab].map((it) => shopItem(it)).join('')}</div>
          </section>
        </div>
        <div class="stack">
          <section class="card">
            <h2 class="title-l">🏅 الشارات <small class="muted">${badges}/${ACHIEVEMENTS.length}</small></h2>
            <div class="badges mt">${ACHIEVEMENTS.map((a) => `<div class="badge ${state.achievements[a.id] ? '' : 'locked'}" title="${a.desc}"><span class="b-ico">${a.icon}</span><b>${a.name}</b><small>${a.desc}</small></div>`).join('')}</div>
          </section>
          <section class="card">
            <h2 class="title-l">🪜 المستويات</h2>
            <div class="mini-list mt">${LEVELS.map((l, i) => `<div class="mini-item" style="${i === lvl.idx ? 'border-color:var(--accent)' : ''};${state.xp < l.min ? 'opacity:.5' : ''}"><span class="mi-ico">${l.icon}</span><span class="mi-txt"><b>${l.name}</b><small>${l.min} XP</small></span>${i === lvl.idx ? '<span class="level-chip">إنت هوني</span>' : ''}</div>`).join('')}</div>
          </section>
          <section class="card">
            <h2 class="title-l">⚙️ الإعدادات</h2>
            <div class="setting"><span>🔊 المؤثرات الصوتية</span><button class="switch" role="switch" aria-checked="${state.settings.sound}" data-sw="sound" aria-label="الصوت"></button></div>
            <div class="setting"><label for="vol">🎚️ مستوى الصوت</label><input id="vol" type="range" min="0" max="1" step="0.1" value="${state.settings.volume}"></div>
            <div class="setting"><span>🗣️ صوت فلفول</span><button class="switch" role="switch" aria-checked="${voiceOn()}" data-voice-sw aria-label="صوت فلفول"></button></div>
            <div class="setting"><label for="vvol">🐱 علوّ صوت فلفول</label><input id="vvol" type="range" min="0" max="1" step="0.1" value="${voiceVolume()}"></div>
            <div class="setting"><span>🐢 تقليل الحركة</span><button class="switch" role="switch" aria-checked="${state.settings.reducedMotion}" data-sw="reducedMotion" aria-label="تقليل الحركة"></button></div>
            <div class="setting"><label for="bd">🎂 عيد ميلادك <small class="muted">(يتحفظ كان عندك)</small></label><input id="bd" type="date" value="${p.birthday ? '2000-' + p.birthday : ''}"></div>
            <div class="setting"><span>📲 ثبّت التطبيق</span><button class="btn sm ghost" data-install>كيفاش؟</button></div>
            <div class="setting"><span>🗑️ امسح التقدّم</span><button class="btn sm red" data-reset>امسح</button></div>
          </section>
          <button class="mini-item" data-href="#/creator"><span class="mi-ico">✦</span><span class="mi-txt"><b>Meet the Creator</b><small>تعرّف على Kosay Studio</small></span><span>←</span></button>
        </div>
      </div>
      ${signature()}
    </div>`;
    const prev = createMascot({ mood: 'idle' }); prev.style.width = '90px';
    view.querySelector('.m-prev').appendChild(prev);
    requestAnimationFrame(() => { const b = view.querySelector('[data-xp]'); if (b) b.style.width = Math.round(lvl.progress * 100) + '%'; });
    bind(prev);
  }

  function shopItem(it) {
    const owned = state.owned.includes(it.id);
    const equipped = state.equipped[shopTab] === it.id;
    return `<div class="shop-item ${equipped ? 'equipped' : ''}">
      <div class="si-prev">${it.preview}</div><b style="font-size:14px">${it.name}</b>
      ${equipped ? `<button class="btn sm ghost" data-unequip="${it.id}" ${shopTab !== 'acc' ? 'disabled' : ''}>${shopTab === 'acc' ? 'نحّي' : 'لابسو ✓'}</button>`
        : owned ? `<button class="btn sm" data-equip="${it.id}">البس</button>`
        : `<button class="btn sm violet" data-buy="${it.id}">★ ${it.price}</button>`}
      ${it.secret && !owned ? `<small class="muted" style="font-size:11px">${it.secret}</small>` : ''}
    </div>`;
  }

  function bind(prev) {
    view.querySelectorAll('[data-href]').forEach(bindHref);
    view.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { shopTab = b.dataset.tab; play('tap'); render(); }));
    // معاينة كي تعدّي على حاجة في المتجر
    view.querySelectorAll('.shop-item').forEach((el) => {
      const id = el.querySelector('[data-buy],[data-equip],[data-unequip]')?.dataset;
      const itemId = id?.buy || id?.equip || id?.unequip;
      if (!itemId || shopTab === 'bg') return;
      el.addEventListener('pointerenter', () => applyOutfit(prev, shopTab === 'hat' ? { hat: itemId } : { acc: itemId }));
      el.addEventListener('pointerleave', () => applyOutfit(prev));
    });
    view.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
      const it = SHOP[shopTab].find((x) => x.id === b.dataset.buy);
      if (state.coins < it.price) { play('wrong'); toast(`ناقصك ${it.price - state.coins} نقطة… زيد العب! 💪`, '🪙'); return; }
      modal({
        title: `تشري «${it.name}»؟`, body: `<p class="center" style="font-size:50px;margin:0">${it.preview}</p><p class="center muted">بـ ${it.price} نقطة (افتراضية، موش فلوس حقيقية)</p>`,
        actions: [{ label: 'إي، اشري! ✨', onClick: () => {
          if (!spend(it.price)) return;
          state.owned.push(it.id); state.equipped[shopTab] = it.id; save();
          play('box'); confetti({ count: 90 }); applyTheme(); render();
          toast(`مبروك! «${it.name}» ولّات متاعك`, '🎉');
        } }, { label: 'لا، بعد', cls: 'ghost' }],
      });
    }));
    view.querySelectorAll('[data-equip]').forEach((b) => b.addEventListener('click', () => {
      state.equipped[shopTab] = b.dataset.equip; save(); play('pop'); applyTheme(); render();
      const m = view.querySelector('.m-prev .mascot'); setMood(m, 'happy', 1400); stars(m, 8);
    }));
    view.querySelectorAll('[data-unequip]').forEach((b) => b.addEventListener('click', () => {
      if (shopTab !== 'acc') return; state.equipped.acc = null; save(); play('pop'); render();
    }));
    view.querySelectorAll('[data-sw]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.sw; state.settings[k] = !state.settings[k]; save();
      b.setAttribute('aria-checked', String(state.settings[k]));
      if (k === 'sound' && state.settings.sound) { unlockAudio(); play('correct'); }
      if (k === 'reducedMotion') applyTheme();
    }));
    const vsw = view.querySelector('[data-voice-sw]');
    vsw.addEventListener('click', () => { setVoice(!voiceOn()); vsw.setAttribute('aria-checked', String(voiceOn())); if (voiceOn()) voice('reward'); });
    view.querySelector('#vvol').addEventListener('change', (e) => { setVoiceVolume(e.target.value); voice('correct'); });
    view.querySelector('#vol').addEventListener('change', (e) => { state.settings.volume = Number(e.target.value); save(); play('coin'); });
    view.querySelector('#bd').addEventListener('change', (e) => { state.profile.birthday = e.target.value ? e.target.value.slice(5) : ''; save(); toast('تسجّل! نحتفلو بيك في نهارك 🎂', '🎈'); });
    view.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', editProfile));
    view.querySelector('[data-install]').addEventListener('click', () => modal({
      title: '📲 ثبّت Tfadlika',
      body: `<div class="stack"><p><b>Android (Chrome):</b> القائمة ⋮ ← «Installer l'application / Add to Home screen».</p>
        <p><b>iPhone (Safari):</b> زر المشاركة ⬆️ ← «Sur l'écran d'accueil / Add to Home Screen».</p>
        <p><b>الكمبيوتر (Chrome/Edge):</b> أيقونة التثبيت في شريط العنوان.</p></div>`,
      actions: [{ label: 'فهمت 👍' }],
    }));
    view.querySelector('[data-reset]').addEventListener('click', () => modal({
      title: 'متأكّد؟ 😱', body: '<p class="center">باش يتمسح كل شي: النقاط، الشارات، المفضّلة والإعدادات. ما تنجمش ترجّعهم.</p>',
      actions: [{ label: 'إي، امسح كل شي', cls: 'red', onClick: () => { resetAll(); location.hash = '#/onboarding'; location.reload(); } }, { label: 'لا، رجّعني', cls: 'ghost' }],
    }));
  }

  function editProfile() {
    const p = state.profile;
    const draft = { name: p.name, avatar: p.avatar, color: p.color };
    const body = document.createElement('div');
    body.className = 'stack';
    body.innerHTML = `<label class="sr-only" for="pn">الاسم</label><input id="pn" class="text-input" maxlength="16" value="${esc(p.name)}">
      <div class="avatar-grid">${AVATARS.map((a) => `<button class="avatar-opt ${a === p.avatar ? 'on' : ''}" data-av="${a}">${a}</button>`).join('')}</div>
      <div class="colors">${COLORS.map((c) => `<button class="swatch ${c.id === p.color ? 'on' : ''}" data-color="${c.id}" style="background:${c.v};color:${c.v}" aria-label="${c.id}"></button>`).join('')}</div>`;
    body.querySelectorAll('[data-av]').forEach((b) => b.addEventListener('click', () => { draft.avatar = b.dataset.av; body.querySelectorAll('[data-av]').forEach((x) => x.classList.toggle('on', x === b)); play('pop'); }));
    body.querySelectorAll('[data-color]').forEach((b) => b.addEventListener('click', () => { draft.color = b.dataset.color; body.querySelectorAll('[data-color]').forEach((x) => x.classList.toggle('on', x === b)); play('pop'); }));
    modal({ title: '✏️ بدّل ملفّك', body, actions: [{ label: 'سجّل ✅', onClick: () => {
      const n = body.querySelector('#pn').value.trim(); if (n) draft.name = n;
      Object.assign(state.profile, draft); save(); applyTheme(); buildNav(); render();
    } }] });
  }

  render();
}
