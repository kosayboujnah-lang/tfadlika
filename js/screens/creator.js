// Meet the Creator — صفحة تعريفية بـ KOSAY STUDIO (بلا معلومات شخصية).
import { CREATOR } from '../config.js';
import { kosayLogo } from '../kosay-studio.js';
import { topbar, bindBack, bindHref } from '../ui.js';
import { play } from '../sound.js';

export function creatorScreen(view) {
  view.innerHTML = `<div class="page">${topbar('Meet the Creator', '✦', '#/profile')}
    <section class="creator-hero">
      <div class="ks-slot">${kosayLogo()}</div>
      <button class="btn sm ghost mt" data-replay style="--b:#222;--bi:#FFF8E8">↻ عاود الأنيميشن</button>
    </section>
    <section class="card mt stack">
      <h2 class="title-l">👋 أنا ${CREATOR.name}</h2>
      <p style="margin:0">مصمّم ومطوّر، ومؤسّس <b>${CREATOR.studio}</b>. نحبّ نحوّل الضحكة التونسية والثقافة متاعنا لتجارب رقمية حيّة تجمع العايلة.</p>
      <p style="margin:0"><b>Tfadlika</b> هو أوّل مشروع كبير من الاستوديو: منصّة فيها تخمام وضحك وجوّ تونسي، مصنوعة بكل حبّ 🇹🇳</p>
      ${CREATOR.youtube ? `<a class="btn red" href="${CREATOR.youtube}" target="_blank" rel="noopener">▶️ قناتي على YouTube</a>` : '<button class="btn ghost" disabled>▶️ قناة YouTube — قريباً</button>'}
    </section>
    <section class="card mt stack">
      <h2 class="title-l">🛠️ كيفاش تصنع Tfadlika؟</h2>
      <ul style="margin:0;padding-inline-start:20px;line-height:2">
        <li>HTML + CSS + JavaScript (ES Modules) — بلا مكتبات ثقيلة</li>
        <li>فلفول مرسوم بـ SVG ومتحرّك بـ CSS</li>
        <li>الأصوات مصنوعة بالكود (Web Audio API)</li>
        <li>PWA: يتثبّت ويخدم بلا إنترنت</li>
        <li>الخطوط: Alexandria و Tajawal (Google Fonts، رخصة OFL)</li>
      </ul>
    </section>
    <p class="signature">Tfadlika — موش أي جوّ، جوّ تونسي! 🇹🇳<br>Designed &amp; Developed by ${CREATOR.name} · ${CREATOR.studio}</p>
    <div class="center"><button class="btn" data-href="#/home">🏠 الرئيسية</button></div>
  </div>`;
  bindBack(view);
  view.querySelectorAll('[data-href]').forEach(bindHref);
  view.querySelector('[data-replay]').addEventListener('click', () => {
    play('whoosh');
    view.querySelector('.ks-slot').innerHTML = kosayLogo();
  });
}
