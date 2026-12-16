// =========================================================
// نقطة البداية: يحمّل المحتوى، يجهّز الواجهة، ويشغّل المقدّمة.
// =========================================================
import { state, save, todayKey } from './store.js';
import { loadContent, line } from './content.js';
import { route, startRouter, buildNav, toast, go } from './ui.js';
import { buildAmbient, initParallax } from './fx.js';
import { initMascotTracking } from './mascot.js';
import { unlockAudio } from './sound.js';
import { initEggs } from './eggs.js';
import { COLORS } from './config.js';
import { runIntro } from './screens/intro.js';
import { onboardingScreen } from './screens/onboarding.js';
import { homeScreen } from './screens/home.js';
import { discoverScreen } from './screens/discover.js';
import { challengesScreen } from './screens/challenges.js';
import { favoritesScreen } from './screens/favorites.js';
import { profileScreen } from './screens/profile.js';
import { quizScreen } from './screens/quiz.js';
import { jokesScreen } from './screens/jokes.js';
import { speedScreen } from './screens/speed.js';
import { wheelScreen } from './screens/wheel.js';
import { dailyScreen } from './screens/daily.js';
import { gamesScreen, gameScreen } from './screens/minigames.js';
import { creatorScreen } from './screens/creator.js';
import { initVoice } from './voice.js';

// الألوان والخلفية والحركة حسب اختيارات المستخدم
export function applyTheme() {
  const root = document.documentElement;
  const c = COLORS.find((x) => x.id === state.profile?.color) || COLORS[0];
  root.style.setProperty('--accent', c.v);
  root.style.setProperty('--accent-ink', c.ink);
  root.dataset.bg = state.equipped.bg || 'bg-night';
  root.classList.toggle('reduce-motion', !!state.settings.reducedMotion);
}

// حماية: ما نفتحوش الصفحات قبل الـonboarding
const guard = (fn) => (v, p, q) => {
  if (!state.profile) { setTimeout(() => go('#/onboarding'), 0); return; }
  return fn(v, p, q);
};

function registerRoutes() {
  route('/onboarding', onboardingScreen);
  route('/home', guard(homeScreen));
  route('/discover', guard(discoverScreen));
  route('/challenges', guard(challengesScreen));
  route('/favorites', guard(favoritesScreen));
  route('/profile', guard(profileScreen));
  route('/creator', creatorScreen);
  route('/play/:cat', guard(quizScreen));
  route('/jokes', guard(jokesScreen));
  route('/speed', guard(speedScreen));
  route('/wheel', guard(wheelScreen));
  route('/daily', guard(dailyScreen));
  route('/games', guard(gamesScreen));
  route('/games/:game', guard(gameScreen));
}

async function boot() {
  applyTheme();
  buildAmbient();
  initParallax();
  initMascotTracking(); initVoice();
  initEggs();
  document.addEventListener('pointerdown', unlockAudio, { once: true });

  const [, ] = await Promise.all([loadContent(), runIntro()]);
  registerRoutes();
  buildNav();

  // زيارة جديدة / رجوع بعد غياب
  const today = todayKey();
  if (state.profile && state.lastVisit && state.lastVisit !== today) {
    const days = (new Date(today) - new Date(state.lastVisit)) / 86400000;
    if (days >= 3) setTimeout(() => toast(line('return'), '🐱', 3200), 900);
  }
  state.visits++; state.lastVisit = today; save();

  if (!state.profile && !location.hash.startsWith('#/onboarding')) location.hash = '#/onboarding';
  startRouter();
}

boot();

// PWA: نسجّلو الـService Worker (على localhost كان بـ ?sw=1 باش ما يعطّلش التطوير)
if ('serviceWorker' in navigator) {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (!local || location.search.includes('sw=1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
}
