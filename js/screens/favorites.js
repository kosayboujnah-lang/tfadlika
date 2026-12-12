// المفضّلة: كل اللي حفظتو (ألغاز، نكت، أمثال، كلمات، ثقافة).
import { state, toggleFav } from '../store.js';
import { byId, CAT_KEY, CAT_META, esc } from '../content.js';
import { coinsPill, go } from '../ui.js';
import { play } from '../sound.js';
import { createMascot } from '../mascot.js';

const ROUTE = { riddle: 'riddles', proverb: 'proverbs', word: 'words', culture: 'culture' };

export function favLabel(f) {
  const it = byId(CAT_KEY[f.type], f.id);
  return it ? it.content : '';
}

export function favoritesScreen(view) {
  function render() {
    const groups = Object.keys(CAT_META).map((t) => [t, state.favorites.filter((f) => f.type === t && byId(CAT_KEY[t], f.id))]).filter(([, a]) => a.length);
    view.innerHTML = `<div class="page">
      <header class="topbar"><h1><span class="em">💛</span>المفضّلة</h1>${coinsPill()}</header>
      ${groups.length ? groups.map(([t, arr]) => `
        <div class="section-title"><h2>${CAT_META[t].icon} ${CAT_META[t].label} <small class="muted">(${arr.length})</small></h2></div>
        <div class="mini-list">${arr.map((f) => {
          const it = byId(CAT_KEY[t], f.id);
          const sub = t === 'joke' ? it.answer : t === 'proverb' ? it.explanation : t === 'word' ? it.answer : '🔒 الإجابة مخبّية — اضغط باش تلعب';
          return `<div class="mini-item"><button class="mi-txt" data-open="${t}:${f.id}" style="text-align:start"><b>${esc(it.content)}</b><small>${esc(sub)}</small></button>
            <button class="icon-btn" data-del="${t}:${f.id}" aria-label="نحّي من المفضّلة">🗑️</button></div>`;
        }).join('')}</div>`).join('')
        : `<div class="card center stack" style="padding:30px"><div class="m-slot" style="display:grid;justify-items:center"></div><p class="title-l">المفضّلة فارغة 🤍</p><p class="muted">كي يعجبك لغز وإلا نكتة، اضغط على 🤍 باش تلقاها هوني.</p><button class="btn" data-go>اكتشف المحتوى</button></div>`}
    </div>`;
    const slot = view.querySelector('.m-slot');
    if (slot) { const m = createMascot({ mood: 'idle' }); slot.appendChild(m); }
    view.querySelector('[data-go]')?.addEventListener('click', () => go('#/discover'));
    view.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
      const [t, id] = b.dataset.open.split(':'); play('tap');
      go(t === 'joke' ? `#/jokes?id=${id}` : `#/play/${ROUTE[t]}?id=${id}`);
    }));
    view.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const [t, id] = b.dataset.del.split(':'); toggleFav(t, id); play('pop'); render();
    }));
  }
  render();
}
