// =========================================================
// Easter Eggs 🥚 — مفاجآت مخبّية في المنصّة.
//  1. اضغط على الشعار 5 مرّات
//  2. دغدغ فلفول (اضغط عليه 7 مرّات)
//  3. اكتب "harissa" بالكلافيي
//  4. فلفول الذهبي النادر (يظهر مرّة على 25 في الرئيسية)
//  5. زيارة في الليل (بين 00:00 و 05:00)
//  6. عيد ميلادك (إذا حطّيتو في الإعدادات)
//  7. جيب 3 أسرار → الشاشية الذهبية تتفتح
// =========================================================
import { state, save } from './store.js';
import { toast, speak } from './ui.js';
import { confetti, rain, stars } from './fx.js';
import { play } from './sound.js';
import { setMood } from './mascot.js';
import { line } from './content.js';
import { checkAchievements } from './game.js';

const EGGS = {
  logo: 'لقيت سرّ الشعار! دوّختني 😵‍💫',
  tickle: 'تي هاو يدغدغ! 😹 لقيت سرّ فلفول',
  harissa: 'شطّة هريسة! 🌶️ لقيت السرّ الحار',
  golden: 'شفت فلفول الذهبي النادر! ✨',
  owl: 'بومة الليل 🦉 — لقيت سرّ السهّارة',
  konami: 'كود سرّي قديم! 🎮',
};

export function findEgg(id) {
  if (state.eggs.includes(id)) return false;
  state.eggs.push(id);
  if (state.eggs.length >= 3 && !state.owned.includes('hat-gold')) {
    state.owned.push('hat-gold');
    setTimeout(() => toast('الشاشية الذهبية تفتحت في المتجر! 👑', '🎁', 3500), 1800);
  }
  save();
  play('box');
  toast(EGGS[id] || 'سرّ جديد!', '🥚', 3200);
  confetti({ count: 70 });
  checkAchievements();
  return true;
}

export function initEggs() {
  // 1. الشعار
  let logoTaps = 0, logoT;
  document.addEventListener('click', (e) => {
    const logo = e.target.closest('[data-logo]');
    if (!logo) return;
    logoTaps++; clearTimeout(logoT); logoT = setTimeout(() => (logoTaps = 0), 1500);
    logo.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 300 });
    play('pop');
    if (logoTaps >= 5) {
      logoTaps = 0;
      document.querySelectorAll('.mascot').forEach((m) => setMood(m, 'spin', 1000));
      setTimeout(() => document.querySelectorAll('.mascot').forEach((m) => setMood(m, 'dance', 2500)), 1000);
      findEgg('logo');
    }
  });

  // 2. دغدغة فلفول
  let taps = 0, tapT;
  window.addEventListener('mascot-tap', (e) => {
    const el = e.detail;
    taps++; clearTimeout(tapT); tapT = setTimeout(() => (taps = 0), 2500);
    const moods = ['surprise', 'laugh', 'spin', 'happy'];
    setMood(el, moods[taps % moods.length], 1100);
    play(taps % 2 ? 'pop' : 'laugh');
    stars(el, 5, ['💛', '✨']);
    if (taps >= 7) { taps = 0; speak(el, 'تي هاو يدغدغ! 😹'); findEgg('tickle'); }
    else speak(el, line('tap'), 1500);
  });

  // 3. كلمات سرّية بالكلافيي + كود Konami
  let buf = '';
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kpos = 0;
  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    buf = (buf + e.key.toLowerCase()).slice(-12);
    if (buf.endsWith('harissa')) { rain(['🌶️', '🔥', '🌶️']); findEgg('harissa'); buf = ''; }
    kpos = e.key === KONAMI[kpos] || e.key.toLowerCase() === KONAMI[kpos] ? kpos + 1 : 0;
    if (kpos === KONAMI.length) { kpos = 0; rain(['⭐', '🎮', '👾']); findEgg('konami'); }
  });
}

// يتنادى من الرئيسية
export function homeSurprises(mascotEl) {
  const h = new Date().getHours();
  if (h < 5) { setMood(mascotEl, 'sleep'); setTimeout(() => findEgg('owl'), 1200); return line('night'); }
  if (Math.random() < 0.04) {
    mascotEl.classList.add('golden');
    mascotEl.querySelector('.m-hat-main')?.setAttribute('fill', 'url(#goldGrad)');
    setTimeout(() => findEgg('golden'), 1200);
    return 'شفتني؟ أنا فلفول الذهبي النادر! ✨';
  }
  // عيد الميلاد
  const bd = state.profile?.birthday;
  if (bd) {
    const now = new Date();
    const mmdd = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (bd.slice(-5) === mmdd) {
      if (state.birthdayCelebrated !== now.getFullYear()) {
        state.birthdayCelebrated = now.getFullYear(); save();
        setTimeout(() => { confetti({ count: 200, emojis: ['🎂', '🎉', '🎈', '⭐'] }); play('win'); }, 900);
      }
      setMood(mascotEl, 'dance', 4000);
      return `عيد ميلاد سعيد يا ${state.profile.name}! 🎂`;
    }
  }
  return null;
}
