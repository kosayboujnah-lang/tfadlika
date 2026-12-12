// =========================================================
// KOSAY STUDIO — هوية المطوّر + Logo Animation قابلة لإعادة الاستعمال.
// الملف هذا مستقل: تنجم تنسخو لأي مشروع آخر وتستعمل:
//   import { kosayLogo, playKosayIntro } from './kosay-studio.js'
// =========================================================

const STYLE_ID = 'kosay-studio-style';
const CSS = `
.ks-logo{display:grid;justify-items:center;gap:14px;font-family:'Alexandria',system-ui,sans-serif;color:#FFF8E8;direction:ltr}
.ks-mark{width:120px;height:120px;overflow:visible}
.ks-badge{fill:none;stroke:#FFF8E8;stroke-width:5;stroke-dasharray:330;stroke-dashoffset:330}
.ks-k{fill:none;stroke:#FFF8E8;stroke-width:10;stroke-linecap:round;stroke-dasharray:70;stroke-dashoffset:70}
.ks-spark{fill:#FFDA35;transform-box:fill-box;transform-origin:center;transform:scale(0)}
.ks-dot{fill:#FF4747;transform-box:fill-box;transform-origin:center;transform:scale(0)}
.ks-word{font-weight:900;font-size:34px;letter-spacing:.32em;margin-inline-start:.32em;line-height:1}
.ks-word span{display:inline-block;opacity:0;transform:translateY(16px)}
.ks-sub{font-weight:600;font-size:12px;letter-spacing:.9em;margin-inline-start:.9em;color:#FFDA35;opacity:0}
.ks-presents{font-weight:400;font-size:15px;letter-spacing:.2em;color:rgba(255,248,232,.7);opacity:0;font-style:italic}
.ks-logo.play .ks-badge{animation:ksDraw .9s cubic-bezier(.65,0,.35,1) forwards}
.ks-logo.play .ks-k{animation:ksDraw .45s cubic-bezier(.65,0,.35,1) forwards}
.ks-logo.play .ks-k.k1{animation-delay:.35s}.ks-logo.play .ks-k.k2{animation-delay:.55s}.ks-logo.play .ks-k.k3{animation-delay:.68s}
.ks-logo.play .ks-spark{animation:ksPop .6s cubic-bezier(.34,1.56,.64,1) .85s forwards, ksTwinkle 2.4s ease-in-out 1.5s infinite}
.ks-logo.play .ks-dot{animation:ksPop .5s cubic-bezier(.34,1.56,.64,1) 1s forwards}
.ks-logo.play .ks-word span{animation:ksUp .5s cubic-bezier(.22,1,.36,1) forwards}
.ks-logo.play .ks-sub{animation:ksFade .6s ease 1.15s forwards}
.ks-logo.play .ks-presents{animation:ksFade .6s ease 1.4s forwards}
.ks-logo.static *{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}
@keyframes ksDraw{to{stroke-dashoffset:0}}
@keyframes ksPop{0%{transform:scale(0) rotate(-90deg)}100%{transform:scale(1) rotate(0)}}
@keyframes ksTwinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.18) rotate(45deg)}}
@keyframes ksUp{to{opacity:1;transform:none}}
@keyframes ksFade{to{opacity:1}}
@media (prefers-reduced-motion:reduce){.ks-logo *{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}}
`;

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement('style'); s.id = STYLE_ID; s.textContent = CSS;
  document.head.appendChild(s);
}

export function kosayLogo({ presents = false, play = true } = {}) {
  injectStyle();
  const word = 'KOSAY'.split('').map((ch, i) => `<span style="animation-delay:${0.7 + i * 0.07}s">${ch}</span>`).join('');
  return `<div class="ks-logo ${play ? 'play' : 'static'}" role="img" aria-label="Kosay Studio">
    <svg class="ks-mark" viewBox="0 0 120 120" aria-hidden="true">
      <rect class="ks-badge" x="10" y="10" width="100" height="100" rx="28"/>
      <path class="ks-k k1" d="M44 34 L44 86"/>
      <path class="ks-k k2" d="M78 34 L50 60"/>
      <path class="ks-k k3" d="M58 54 L80 86"/>
      <path class="ks-spark" d="M98 4 L102 16 L114 20 L102 24 L98 36 L94 24 L82 20 L94 16 Z"/>
      <circle class="ks-dot" cx="88" cy="88" r="5"/>
    </svg>
    <div class="ks-word">${word}</div>
    <div class="ks-sub">STUDIO</div>
    ${presents ? '<div class="ks-presents">presents…</div>' : ''}
  </div>`;
}

// يشغّل المقدّمة داخل container ويرجع Promise كي تكمل
export function playKosayIntro(container, { duration = 2100 } = {}) {
  container.innerHTML = kosayLogo({ presents: true });
  return new Promise((res) => setTimeout(res, duration));
}
