// =========================================================
// المشاركة: WhatsApp، نسخ، بطاقة صورة فيها شعار Tfadlika.
// بلا حسابات وبلا جمع معلومات.
// =========================================================
import { modal, toast } from './ui.js';
import { esc } from './content.js';

export const appUrl = (hash = '') => location.origin + location.pathname.replace(/index\.html$/, '') + hash;

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('تنسخ! 📋', '✅'); }
  catch { prompt('انسخ من هوني:', text); }
}

// نافذة المشاركة: نص + رابط + (اختياري) بطاقة صورة
export function shareSheet({ title = 'شارك', text, hash = '', card = null }) {
  const url = appUrl(hash);
  const full = `${text}\n\n${url}`;
  const actions = [
    { label: '💬 WhatsApp', cls: 'mint', onClick: () => window.open('https://wa.me/?text=' + encodeURIComponent(full), '_blank', 'noopener') },
    { label: '📋 انسخ النص', cls: 'ghost', onClick: () => copy(full) },
  ];
  if (hash) actions.push({ label: '🔗 انسخ رابط التحدّي', cls: 'ghost', onClick: () => copy(url) });
  if (card) actions.push({ label: '🖼️ بطاقة صورة', cls: 'violet', onClick: () => shareCard(card) });
  if (navigator.share) actions.unshift({ label: '📤 مشاركة', onClick: () => navigator.share({ title: 'Tfadlika', text, url }).catch(() => {}) });
  modal({ title, body: `<div class="card cream" style="white-space:pre-line;font-weight:700">${esc(text)}</div>`, actions });
}

// ---------- بطاقة رقمية (Canvas) ----------
function wrap(g, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let lineTxt = '';
    for (const w of para.split(' ')) {
      const test = lineTxt ? lineTxt + ' ' + w : w;
      if (g.measureText(test).width > maxW && lineTxt) { out.push(lineTxt); lineTxt = w; } else lineTxt = test;
    }
    out.push(lineTxt);
  }
  return out;
}

export async function makeCard({ kicker = '', title = '', body = '', footer = 'شوية تخمام، برشة ضحك!' }) {
  try { await Promise.all([document.fonts.load('900 60px Alexandria'), document.fonts.load('800 40px Alexandria')]); } catch { /* */ }
  const W = 1080, H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#3A1F7A'); bg.addColorStop(1, '#1B1035');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // نجوم
  g.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 2.5, 0, 7); g.fill(); }
  // الشعار
  g.save(); g.translate(W / 2, 170); g.rotate(-0.07);
  g.font = '900 110px Alexandria'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
  g.lineWidth = 18; g.strokeStyle = '#191919'; g.lineJoin = 'round';
  g.strokeText('Tfadlika!', 0, 0); g.fillStyle = '#FFDA35'; g.fillText('Tfadlika!', 0, 0);
  g.restore();
  // البطاقة الكريمية
  const x = 90, y = 320, w = W - 180, h = 820;
  g.fillStyle = '#FFF8E8'; g.beginPath(); g.roundRect(x, y, w, h, 60); g.fill();
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let cy = y + 110;
  if (kicker) { g.fillStyle = '#8B5CF6'; g.font = '800 44px Alexandria'; g.fillText(kicker, W / 2, cy); cy += 90; }
  g.fillStyle = '#191919'; g.font = '800 56px Alexandria';
  const tl = wrap(g, title, w - 120);
  for (const l of tl) { g.fillText(l, W / 2, cy); cy += 84; }
  if (body) {
    cy += 20; g.fillStyle = '#D92D3A'; g.font = '900 54px Alexandria';
    for (const l of wrap(g, body, w - 120)) { g.fillText(l, W / 2, cy); cy += 80; }
  }
  g.fillStyle = '#FFF8E8'; g.font = '800 44px Alexandria'; g.fillText(footer, W / 2, H - 120);
  g.fillStyle = 'rgba(255,248,232,.6)'; g.font = '500 30px Alexandria'; g.direction = 'ltr'; g.fillText('Tfadlika — by Kosay Studio', W / 2, H - 60);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}

export async function shareCard(cardOpts) {
  const blob = await makeCard(cardOpts);
  const file = new File([blob], 'tfadlika.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Tfadlika' }); return; } catch { /* المستخدم سكّر */ return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'tfadlika.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('البطاقة تحمّلت 🖼️', '✅');
}
