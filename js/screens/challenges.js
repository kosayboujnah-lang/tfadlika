// التحديات: السرعة، العجلة، فازة النهار، الألعاب الصغيرة + أرقامك القياسية.
import { state, todayKey } from '../store.js';
import { coinsPill, bindHref } from '../ui.js';

export function challengesScreen(view) {
  const s = state.stats;
  const doneToday = state.daily.lastDone === todayKey();
  view.innerHTML = `<div class="page wide">
    <header class="topbar"><h1><span class="em">🏆</span>التحديات</h1>${coinsPill()}</header>
    <div class="tiles">
      <button class="tile c-yellow" data-href="#/daily" data-tilt data-reveal><span class="t-ico">🎁</span>${doneToday ? '<span class="t-badge">✅ اليوم</span>' : '<span class="t-badge">جديد!</span>'}<span class="t-title">فازة النهار</span><span class="t-sub">تحدّي كل يوم + صندوق</span></button>
      <button class="tile c-red" data-href="#/speed" data-tilt data-reveal><span class="t-ico">⚡</span><span class="t-title">تحدّي السرعة</span><span class="t-sub">15 · 30 · 60 ثانية</span></button>
      <button class="tile c-pink" data-href="#/wheel" data-tilt data-reveal><span class="t-ico">🎡</span><span class="t-title">عجلة التفدليك</span><span class="t-sub">دوّر وتفاجأ</span></button>
      <button class="tile c-indigo" data-href="#/games" data-tilt data-reveal><span class="t-ico">🎮</span><span class="t-title">ألعاب صغيرة</span><span class="t-sub">ذاكرة، حروف، إيموجي…</span></button>
    </div>
    <div class="section-title"><h2>📈 أرقامك القياسية</h2></div>
    <div class="stats">
      <div class="stat"><div class="s-ico">⚡</div><b>${Math.max(s.speedBest[15], s.speedBest[30], s.speedBest[60])}</b><small>أحسن سرعة</small></div>
      <div class="stat"><div class="s-ico">🔥</div><b>${s.bestStreak}</b><small>أطول سلسلة صحيحة</small></div>
      <div class="stat"><div class="s-ico">🎯</div><b>${s.reactionBest ? s.reactionBest : '—'}</b><small>ردّ الفعل (ms)</small></div>
      <div class="stat"><div class="s-ico">📅</div><b>${state.daily.streak}</b><small>أيام متتالية</small></div>
      <div class="stat"><div class="s-ico">🎡</div><b>${s.spins}</b><small>دورات العجلة</small></div>
      <div class="stat"><div class="s-ico">✅</div><b>${s.correct}</b><small>إجابات صحيحة</small></div>
    </div>
    <div class="card mt-l center"><p style="margin:0">🤝 <b>تحدّي الأصحاب</b> — كمّل أي تحدّي واضغط «تحدّى صاحبك» باش تبعثلو الرابط على WhatsApp.<br><small class="muted">غرف التحديات الخاصة جاية في نسخة قادمة.</small></p></div>
  </div>`;
  view.querySelectorAll('[data-href]').forEach(bindHref);
  import('../fx.js').then(({ observeReveal }) => observeReveal(view));
}
