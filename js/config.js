// =========================================================
// إعدادات عامة: المبدع، المستويات، الأقسام، الإنجازات، المتجر.
// بدّل القيم هوني بلا ما تمسّ بقية الكود.
// =========================================================

export const CREATOR = {
  name: 'Kosay',
  studio: 'Kosay Studio',
  // الموقع الرسمي متاع الاستوديو (زر «تعرّف على Kosay Studio»)
  site: 'https://kosay-studio.vercel.app',
  // قناة YouTube الرسمية. إذا فارغ، الزر يتخبّى.
  youtube: 'https://www.youtube.com/@KosayStudio',
};

// المستويات حسب الخبرة XP
export const LEVELS = [
  { min: 0, name: 'مفدلك مبتدئ', icon: '🐣' },
  { min: 200, name: 'ولد الجوّ', icon: '😎' },
  { min: 600, name: 'مخّ خطير', icon: '🧠' },
  { min: 1200, name: 'معلّم التفدليك', icon: '🎩' },
  { min: 2500, name: 'سلطان التفدليك', icon: '👑' },
];

// أقسام المنصّة (الألوان مربوطة بـ css: .tile.c-*)
export const SECTIONS = [
  { id: 'riddles', route: '#/play/riddles', title: 'خمّم يا معلّم', sub: 'ألغاز تونسية', icon: '💡', color: 'c-violet', cat: 'riddle' },
  { id: 'jokes', route: '#/jokes', title: 'ضحّكني', sub: 'نكت وتفدليك', icon: '😆', color: 'c-red', cat: 'joke' },
  { id: 'proverbs', route: '#/play/proverbs', title: 'كمّل المثل', sub: 'أمثال شعبية', icon: '📜', color: 'c-orange', cat: 'proverb' },
  { id: 'culture', route: '#/play/culture', title: 'تونسي بالرسمي', sub: 'ثقافة وعادات', icon: '🏺', color: 'c-blue', cat: 'culture' },
  { id: 'words', route: '#/play/words', title: 'زعمة تعرفها؟', sub: 'كلمات تونسية', icon: '🗣️', color: 'c-mint', cat: 'word' },
  { id: 'speed', route: '#/speed', title: 'تحدّي السرعة', sub: 'سابق الوقت', icon: '⚡', color: 'c-yellow' },
  { id: 'wheel', route: '#/wheel', title: 'عجلة التفدليك', sub: 'دوّر وتفاجأ', icon: '🎡', color: 'c-pink' },
  { id: 'games', route: '#/games', title: 'ألعاب صغيرة', sub: 'ذاكرة، حروف…', icon: '🎮', color: 'c-indigo' },
];

export const AVATARS = ['😺', '🦊', '🐪', '🐢', '🦉', '🐬', '🦁', '🐸', '🐼', '🦄', '🐧', '🌶️'];
export const COLORS = [
  { id: 'yellow', v: '#FFDA35', ink: '#191919' },
  { id: 'red', v: '#FF4747', ink: '#FFFFFF' },
  { id: 'violet', v: '#A57BFF', ink: '#191919' },
  { id: 'sky', v: '#38BDF8', ink: '#191919' },
  { id: 'mint', v: '#2ED47A', ink: '#191919' },
  { id: 'pink', v: '#FF6FB5', ink: '#191919' },
];
export const NAME_IDEAS = ['ولد الجوّ', 'نجمة الحومة', 'مخّ خطير', 'فلفل حار', 'سلطان الضحك', 'بنت البلاد'];

// النقاط لكل نوع إجابة صحيحة
export const POINTS = {
  riddle: { easy: 10, medium: 15, hard: 20 },
  proverb: 12, culture: 12, word: 8,
  jokeRead: 2, jokeLaugh: 1,
  speed: 5, daily: 50, memory: 30, scramble: 10, emoji: 15, reaction: 10,
};

// الإنجازات: test(state) ترجع true كي يتفتح
export const ACHIEVEMENTS = [
  { id: 'first', icon: '🌱', name: 'أوّل خطوة', desc: 'أوّل إجابة صحيحة', test: (s) => s.stats.correct >= 1 },
  { id: 'riddles10', icon: '💡', name: 'مخمّم', desc: '10 ألغاز صحيحة', test: (s) => (s.stats.byCat.riddle || 0) >= 10 },
  { id: 'jokes10', icon: '😂', name: 'ضحّاك', desc: 'قريت 10 نكت', test: (s) => s.stats.jokesRead >= 10 },
  { id: 'proverbs10', icon: '📜', name: 'حكيم الحومة', desc: '10 أمثال صحيحة', test: (s) => (s.stats.byCat.proverb || 0) >= 10 },
  { id: 'culture10', icon: '🏺', name: 'تونسي بالرسمي', desc: '10 أسئلة ثقافة صحيحة', test: (s) => (s.stats.byCat.culture || 0) >= 10 },
  { id: 'words10', icon: '📖', name: 'قاموس متنقّل', desc: '10 كلمات صحيحة', test: (s) => (s.stats.byCat.word || 0) >= 10 },
  { id: 'streak5', icon: '🔥', name: 'على الخطّ', desc: '5 إجابات صحيحة متتالية', test: (s) => s.stats.bestStreak >= 5 },
  { id: 'speed10', icon: '⚡', name: 'البرق', desc: '10 صحيحة في تحدّي سرعة واحد', test: (s) => s.stats.speedRecordAnswers >= 10 },
  { id: 'wheel5', icon: '🎡', name: 'دوّار', desc: 'دوّرت العجلة 5 مرّات', test: (s) => s.stats.spins >= 5 },
  { id: 'daily3', icon: '📅', name: 'وفي', desc: '3 أيام متتالية في فازة النهار', test: (s) => s.daily.streak >= 3 },
  { id: 'fav5', icon: '💎', name: 'جامع الكنوز', desc: '5 عناصر في المفضّلة', test: (s) => s.favorites.length >= 5 },
  { id: 'egg1', icon: '🥚', name: 'مكتشف', desc: 'لقيت سرّ مخبّي', test: (s) => s.eggs.length >= 1 },
  { id: 'egg3', icon: '🕵️', name: 'صيّاد الأسرار', desc: 'لقيت 3 أسرار', test: (s) => s.eggs.length >= 3 },
  { id: 'games3', icon: '🎮', name: 'لعّيب', desc: 'كمّلت 3 ألعاب صغيرة', test: (s) => s.stats.games >= 3 },
  { id: 'sultan', icon: '👑', name: 'سلطان', desc: 'وصلت لمستوى سلطان التفدليك', test: (s) => s.xp >= 2500 },
];

// المتجر: كل شي افتراضي بالنقاط، بلا فلوس حقيقية
export const SHOP = {
  hat: [
    { id: 'hat-red', name: 'شاشية حمراء', price: 0, color: '#E8323C', preview: '🟥' },
    { id: 'hat-blue', name: 'شاشية زرقاء', price: 150, color: '#2F7DE1', preview: '🟦' },
    { id: 'hat-violet', name: 'شاشية بنفسجية', price: 200, color: '#8B5CF6', preview: '🟪' },
    { id: 'hat-gold', name: 'شاشية ذهبية', price: 800, color: 'url(#goldGrad)', preview: '🟨', secret: 'تتفتح زادة كي تلقى 3 أسرار' },
  ],
  acc: [
    { id: 'acc-jasmine', name: 'مشموم ياسمين', price: 120, preview: '🌼' },
    { id: 'acc-glasses', name: 'مرايات شمس', price: 250, preview: '🕶️' },
    { id: 'acc-scarf', name: 'كشكول البلاد', price: 300, preview: '🧣' },
  ],
  bg: [
    { id: 'bg-night', name: 'ليلة بنفسجية', price: 0, preview: '🌌' },
    { id: 'bg-sidi', name: 'سيدي بوسعيد', price: 300, preview: '🏘️' },
    { id: 'bg-sea', name: 'بحر الحمّامات', price: 300, preview: '🌊' },
    { id: 'bg-sahara', name: 'صحراء دوز', price: 400, preview: '🏜️' },
  ],
};
