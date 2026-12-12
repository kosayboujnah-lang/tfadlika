// المقدّمة: KOSAY STUDIO presents… ← شعار Tfadlika + فلفول ← التطبيق
// قصيرة (≈ 3.5 ثواني) وتتعدّى بلمسة.
import { playKosayIntro } from '../kosay-studio.js';
import { createMascot } from '../mascot.js';
import { reduced } from '../fx.js';
import { state } from '../store.js';

export async function runIntro() {
  const el = document.getElementById('intro');
  el.classList.add('show');
  let skipped = false;
  let skipRes;
  const skip = new Promise((r) => (skipRes = r));
  const doSkip = () => { skipped = true; skipRes(); };
  el.addEventListener('pointerdown', doSkip, { once: true });
  const onKey = () => doSkip();
  window.addEventListener('keydown', onKey, { once: true });

  const fast = reduced();
  const returning = !!state.profile;

  el.innerHTML = '<div class="ks-stage"></div><p class="skip-hint">اضغط باش تتعدّى</p>';
  await Promise.race([playKosayIntro(el.querySelector('.ks-stage'), { duration: fast ? 700 : returning ? 1700 : 2200 }), skip]);

  if (!skipped) {
    el.innerHTML = `<div class="splash">
      <div>
        <div class="mascot-slot"></div>
        <div class="logo lg" style="margin-top:6px">Tfadlika<span class="bang">!</span></div>
        <p class="tag">شوية تخمام، برشة ضحك!</p>
        <div class="progress load"><i></i></div>
      </div>
      <p class="skip-hint">Tfadlika — موش أي جوّ، جوّ تونسي! 🇹🇳</p>
    </div>`;
    const m = createMascot({ mood: 'wave' });
    el.querySelector('.mascot-slot').appendChild(m);
    await Promise.race([new Promise((r) => setTimeout(r, fast ? 600 : 1600)), skip]);
  }

  window.removeEventListener('keydown', onKey);
  el.classList.add('leave');
  setTimeout(() => { el.classList.remove('show', 'leave'); el.innerHTML = ''; }, 560);
}
