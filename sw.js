// Service Worker: يخلّي Tfadlika يخدم حتى بلا إنترنت بعد أوّل زيارة.
// كي تبدّل ملفات التطبيق، زيد رقم النسخة باش الكاش يتجدّد.
const VERSION = 'tfadlika-v5';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/styles.css',
  './data/content.json', './icons/icon.svg',
  './js/app.js', './js/config.js', './js/store.js', './js/content.js', './js/sound.js',
  './js/fx.js', './js/mascot.js', './js/ui.js', './js/game.js', './js/share.js',
  './js/kosay-studio.js', './js/eggs.js', './js/voice.js', './assets/voice/felfoul/lines.json',
  './js/screens/intro.js', './js/screens/onboarding.js', './js/screens/home.js',
  './js/screens/discover.js', './js/screens/challenges.js', './js/screens/favorites.js',
  './js/screens/profile.js', './js/screens/quiz.js', './js/screens/jokes.js',
  './js/screens/speed.js', './js/screens/wheel.js', './js/screens/daily.js',
  './js/screens/minigames.js', './js/screens/creator.js', './js/screens/surprise.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate: نعطيو النسخة المحفوظة فوراً ونجدّدوها في الخلفية.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.host.includes('fonts.googleapis.com') || url.host.includes('fonts.gstatic.com');
  if (url.origin !== self.location.origin && !isFont) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
