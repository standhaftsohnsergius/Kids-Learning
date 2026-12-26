'use strict';
/* ===================== Адаптивный движок «Школы Колобка» v1.6 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file://.
 * Экспортирует window.KBEngine.
 */
(function (global) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ruPlural = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  };

  /* ---------- возрастные группы ---------- */
  const AGE_GROUPS = {
    '3-4': { id: '3-4', label: '3–4 года', short: '3–4', sub: 'Первые шаги', emoji: '🐣', baseSkill: 0.65 },
    '5-6': { id: '5-6', label: '5–6 лет', short: '5–6', sub: 'Готовимся к школе', emoji: '🚀', baseSkill: 1.50 },
    '7-8': { id: '7-8', label: '7–8 лет', short: '7–8', sub: 'Юный знаток', emoji: '🏆', baseSkill: 2.35 }
  };
  const AGE_ORDER = ['3-4', '5-6', '7-8'];

  const tierOf = v => (v < 1.05 ? 0 : v < 2.0 ? 1 : 2);
  const TIER_NAMES = ['Лёгкий', 'Средний', 'Сложный'];
  const SKILL_LABELS = v => ['Лёгкий (3–4)', 'Средний (5–6)', 'Сложный (7–8)'][tierOf(v)];
  const groupOfSkill = v => AGE_ORDER[tierOf(v)];

  /* ---------- говорящая детская клавиатура (33 русские буквы) ---------- */
  const KB_ROWS = [
    ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ё', 'Ж', 'З'],
    ['И', 'Й', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р'],
    ['С', 'Т', 'У', 'Ф', 'Х', 'Ц', 'Ч', 'Ш', 'Щ'],
    ['Ъ', 'Ы', 'Ь', 'Э', 'Ю', 'Я']
  ];
  const VOWELS = new Set(['А', 'Е', 'Ё', 'И', 'О', 'У', 'Ы', 'Э', 'Ю', 'Я']);
  const SIGNS = new Set(['Ъ', 'Ь']);
  const KB_SOUND = {
    'А': 'а', 'Б': 'бэ', 'В': 'вэ', 'Г': 'гэ', 'Д': 'дэ', 'Е': 'е', 'Ё': 'ё', 'Ж': 'жэ', 'З': 'зэ',
    'И': 'и', 'Й': 'и краткое', 'К': 'ка', 'Л': 'эль', 'М': 'эм', 'Н': 'эн', 'О': 'о', 'П': 'пэ', 'Р': 'эр',
    'С': 'эс', 'Т': 'тэ', 'У': 'у', 'Ф': 'эф', 'Х': 'ха', 'Ц': 'цэ', 'Ч': 'че', 'Ш': 'ша', 'Щ': 'ща',
    'Ъ': 'твёрдый знак', 'Ы': 'ы', 'Ь': 'мягкий знак', 'Э': 'э', 'Ю': 'ю', 'Я': 'я'
  };

  /* ---------- детерминированный PRNG ---------- */
  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rInt = (rng, n) => Math.floor(rng() * n);
  function seededShuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rInt(rng, i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------- метаданные возраста и сложности для 54 занятий ---------- */
  const LESSON_META = {
    motor: [
      { age: '3-4', diff: 0.4 }, { age: '3-4', diff: 0.6 }, { age: '3-4', diff: 0.8 }, { age: '3-4', diff: 1.0 },
      { age: '5-6', diff: 1.2 }, { age: '5-6', diff: 1.4 }, { age: '5-6', diff: 1.6 }, { age: '5-6', diff: 1.8 }, { age: '5-6', diff: 2.0 },
      { age: '7-8', diff: 2.3 }, { age: '7-8', diff: 2.5 }, { age: '7-8', diff: 2.7 }
    ],
    neuro: [
      { age: '3-4', diff: 0.4 }, { age: '3-4', diff: 0.7 }, { age: '3-4', diff: 0.9 },
      { age: '5-6', diff: 1.2 }, { age: '5-6', diff: 1.4 }, { age: '5-6', diff: 1.6 }, { age: '5-6', diff: 1.9 },
      { age: '7-8', diff: 2.2 }, { age: '7-8', diff: 2.4 }, { age: '7-8', diff: 2.8 }
    ],
    read: [
      { age: '3-4', diff: 0.4 }, { age: '3-4', diff: 0.6 }, { age: '3-4', diff: 0.8 }, { age: '3-4', diff: 1.0 },
      { age: '5-6', diff: 1.2 }, { age: '5-6', diff: 1.5 }, { age: '5-6', diff: 1.7 }, { age: '5-6', diff: 1.9 },
      { age: '7-8', diff: 2.2 }, { age: '7-8', diff: 2.5 }, { age: '7-8', diff: 2.6 }, { age: '7-8', diff: 2.8 }
    ],
    puzzle: [
      { age: '3-4', diff: 0.4 }, { age: '3-4', diff: 0.7 }, { age: '3-4', diff: 0.9 },
      { age: '5-6', diff: 1.2 }, { age: '5-6', diff: 1.4 }, { age: '5-6', diff: 1.7 }, { age: '5-6', diff: 2.0 },
      { age: '7-8', diff: 2.3 }, { age: '7-8', diff: 2.6 }, { age: '7-8', diff: 2.8 }
    ],
    math: [
      { age: '3-4', diff: 0.4 }, { age: '3-4', diff: 0.7 }, { age: '3-4', diff: 0.9 },
      { age: '5-6', diff: 1.2 }, { age: '5-6', diff: 1.5 }, { age: '5-6', diff: 1.7 }, { age: '5-6', diff: 2.0 },
      { age: '7-8', diff: 2.2 }, { age: '7-8', diff: 2.5 }, { age: '7-8', diff: 2.8 }
    ]
  };
  function lessonMeta(sid, idx) {
    const arr = LESSON_META[sid];
    if (arr && arr[idx]) return arr[idx];
    return { age: '5-6', diff: 1.5 };
  }
  function ageStartIndex(sid, ageGroup) {
    const arr = LESSON_META[sid] || [];
    const idx = arr.findIndex(m => m.age === ageGroup);
    return idx >= 0 ? idx : 0;
  }

  /* ---------- рекомендуемый стартовый уровень на тропинке ---------- */
  function recommendedStart(sid, lessons, profile) {
    const prog = (profile && profile.progress) || {};
    const ag = (profile && profile.ageGroup) || '5-6';
    const baseDiff = (AGE_GROUPS[ag] || AGE_GROUPS['5-6']).baseSkill;
    const isDone = i => (prog[sid + i] || 0) > 0;

    // 1. Первое не пройденное в своей возрастной группе
    for (let i = 0; i < lessons.length; i++) {
      if (!isDone(i) && lessonMeta(sid, i).age === ag) return i;
    }
    // 2. Если группа пройдена — идём выше по сложности
    for (let i = 0; i < lessons.length; i++) {
      if (!isDone(i) && lessonMeta(sid, i).diff > baseDiff) return i;
    }
    // 3. Любое оставшееся не пройденное
    for (let i = 0; i < lessons.length; i++) {
      if (!isDone(i)) return i;
    }
    return -1;
  }

  /* ---------- запись попытки и динамическое обновление навыка ---------- */
  function defaultSkill(ageGroup) {
    const base = (AGE_GROUPS[ageGroup] || AGE_GROUPS['5-6']).baseSkill;
    return { motor: base, neuro: base, read: base, puzzle: base, math: base, musiclab: base, world: base };
  }
  function getSkill(profile, sid) {
    const base = (AGE_GROUPS[profile && profile.ageGroup] || AGE_GROUPS['5-6']).baseSkill;
    if (!profile || !profile.skill) return base;
    const v = Number(profile.skill[sid]);
    return Number.isFinite(v) ? clamp(v, 0.2, 3.0) : base;
  }
  function recordAttempt(profile, entry) {
    if (!profile) return { prevSkill: 1.5, nextSkill: 1.5, perf: 0.7 };
    profile.skill = Object.assign(defaultSkill(profile.ageGroup), profile.skill || {});
    profile.history = Array.isArray(profile.history) ? profile.history : [];

    const sid = entry.sid;
    const diff = clamp(Number(entry.diff) || 1.2, 0.2, 3.0);
    const mistakes = Math.max(0, entry.mistakes || 0);
    const hints = Math.max(0, entry.hints || 0);
    const durationSec = Math.max(1, entry.durationSec || 20);
    const stars = clamp(entry.stars || 1, 1, 3);

    const expSec = 35 + diff * 18;
    const acc = clamp(1 - mistakes * 0.16 - hints * 0.08, 0.1, 1.0);
    const speedAdj = (durationSec > 4 && durationSec < expSec * 0.85 && mistakes <= 1) ? 0.08
      : (durationSec > expSec * 2.2 ? -0.08 : 0);
    const perf = clamp(acc + speedAdj, 0.1, 1.0);

    const prevSkill = getSkill(profile, sid);
    const expected = clamp(0.55 + (prevSkill - diff) * 0.28, 0.15, 0.95);
    let delta = clamp((perf - expected) * 0.45, -0.25, 0.30);
    if (diff >= prevSkill && stars === 3 && mistakes === 0) delta = Math.max(delta, 0.22);
    if (stars === 1 && mistakes >= 5) delta = Math.min(delta, -0.20);

    const nextSkill = +clamp(prevSkill + delta, 0.2, 3.0).toFixed(2);
    profile.skill[sid] = nextSkill;

    profile.history.push({
      ts: Date.now(),
      sid,
      type: entry.type || '',
      diff: +diff.toFixed(2),
      mistakes,
      hints,
      durationSec: Math.round(durationSec),
      stars,
      perf: +perf.toFixed(2),
      mode: entry.mode || 'hybrid'
    });
    if (profile.history.length > 60) profile.history = profile.history.slice(-60);

    return { prevSkill, nextSkill, perf };
  }

  /* ---------- прогноз возраста ребёнка по статистике ---------- */
  function estimateAge(profile) {
    const sids = ['motor', 'neuro', 'read', 'puzzle', 'math', 'musiclab', 'world'];
    const hist = (profile && Array.isArray(profile.history)) ? profile.history : [];
    const sections = {};
    sids.forEach(sid => {
      const sk = getSkill(profile, sid);
      const cnt = hist.filter(e => e.sid === sid).length;
      sections[sid] = {
        skill: +sk.toFixed(2),
        pct: Math.round(((sk - 0.2) / 2.8) * 100),
        tier: tierOf(sk),
        label: SKILL_LABELS(sk),
        group: groupOfSkill(sk),
        count: cnt
      };
    });

    if (!hist.length) {
      return {
        ready: false,
        count: 0,
        needed: 3,
        confidence: 'none',
        years: null,
        group: (profile && profile.ageGroup) || '5-6',
        label: 'Пока нет данных',
        sections
      };
    }

    const recent = hist.slice(-25);
    let sumW = 0, sumD = 0;
    recent.forEach((e, idx) => {
      const w = 1 + idx / 10;
      const demo = clamp(e.diff + (e.perf - 0.72) * 1.15, 0.2, 3.0);
      sumW += w;
      sumD += w * demo;
    });
    const avgDemo = sumD / (sumW || 1);
    const years = +clamp(3.0 + (avgDemo / 3.0) * 5.2, 3.0, 8.5).toFixed(1);
    const group = years < 4.7 ? '3-4' : years < 6.7 ? '5-6' : '7-8';
    const count = hist.length;
    const confidence = count < 3 ? 'low' : count < 7 ? 'medium' : 'high';
    const ready = count >= 3;
    const label = `~${years.toFixed(1).replace('.', ',')} года (${AGE_GROUPS[group].label})`;

    return { ready, count, needed: Math.max(0, 3 - count), confidence, years, group, label, sections };
  }

  /* ---------- адаптация существующего занятия под текущий уровень ---------- */
  function adaptLesson(sid, baseLesson, idx, skillVal) {
    const L = Object.assign({}, baseLesson);
    const sk = clamp(Number(skillVal) || 1.5, 0.2, 3.0);
    const tier = tierOf(sk);
    L._idx = idx;
    L._skill = +sk.toFixed(2);
    L._diff = lessonMeta(sid, idx).diff;
    L._tier = tier;
    L._tierLabel = TIER_NAMES[tier];

    switch (L.type) {
      case 'trace':
        L.tolScale = [1.28, 1.0, 0.84][tier];
        break;
      case 'memory':
        L.pairs = clamp((L.pairs || 3) + (tier - 1), 3, Math.min(6, (L.set || []).length || 6));
        L.peekMs = [3200, 2400, 1750][tier];
        break;
      case 'simon':
        L.max = clamp((L.max || 4) + (tier - 1), 3, 7);
        break;
      case 'whack':
        L.speed = tier === 0 ? (L.speed || 1500) + 350 : tier === 2 ? Math.max(950, (L.speed || 1500) - 220) : (L.speed || 1500);
        L.goal = clamp((L.goal || 10) + (tier - 1) * 2, 6, 14);
        break;
      case 'bihand':
        L.rounds = clamp((L.rounds || 8) + (tier - 1) * 2, 5, 10);
        L.syncMs = [1700, 1300, 950][tier];
        break;
      case 'mirror':
        L.rounds = clamp((L.rounds || 3) + (tier - 1), 2, 4);
        break;
      case 'jigsaw':
        L.ghost = tier === 0 ? Math.min(0.5, (L.ghost ?? 0.25) + 0.14) : tier === 2 ? Math.max(0.06, (L.ghost ?? 0.25) - 0.08) : (L.ghost ?? 0.25);
        break;
      case 'maze':
        L.n = clamp((L.n || 5) + (tier - 1), 4, 8);
        break;
      case 'count':
        L.rounds = clamp((L.rounds || 5) + (tier - 1), 4, 6);
        break;
      case 'compare':
        L.rounds = clamp((L.rounds || 5) + (tier - 1), 4, 6);
        if (tier === 2) L.max = Math.min(9, (L.max || 6) + 2);
        else if (tier === 0) L.max = Math.max(4, (L.max || 6) - 1);
        break;
      case 'neighbors':
        L.rounds = clamp((L.rounds || 5) + (tier - 1), 4, 6);
        if (tier === 2 && (L.max || 10) >= 10) L.max = 15;
        else if (tier === 0) L.max = Math.min(L.max || 10, 7);
        break;
      case 'mathops':
        L.rounds = clamp((L.rounds || 5) + (tier - 1), 4, 6);
        if (tier === 2) {
          if (L.maxSum && L.maxSum >= 10) L.maxSum = 16;
          if (L.maxNum && L.maxNum >= 10) L.maxNum = 16;
        }
        break;
      case 'letters':
      case 'syll':
        L.optCount = tier === 2 ? 4 : 3;
        L.taskCount = [4, 6, 7][tier];
        break;
      default:
        break;
    }
    return L;
  }

  /* ---------- процедурные строители дорожек (Моторика) ---------- */
  const fnPts = (f, n = 120) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const circPts = (cx, cy, r, ry = r, start = -Math.PI / 2, turns = 1) =>
    fnPts(t => [cx + r * Math.cos(start + t * turns * 2 * Math.PI), cy + ry * Math.sin(start + t * turns * 2 * Math.PI)]);

  const TRACE_BANK = {
    0: [
      { n: 'Ровная тропинка', p: [[.1, .5], [.9, .5]] },
      { n: 'Прыг-скок', p: [[.1, .65], [.32, .38], [.54, .65], [.76, .38], [.9, .58]] },
      { n: 'Лёгкая волна', p: fnPts(t => [.1 + .8 * t, .5 + .14 * Math.sin(t * Math.PI * 2)]) },
      { n: 'Капелька вниз', p: [[.5, .12], [.5, .88]] },
      { n: 'Солнышко', p: circPts(.5, .5, .3) },
      { n: 'Горка вниз', p: [[.14, .18], [.86, .82]] }
    ],
    1: [
      { n: 'Речка-волна', p: fnPts(t => [.08 + .84 * t, .5 + .18 * Math.sin(t * Math.PI * 4)]) },
      { n: 'Высокие горки', p: [[.08, .76], [.26, .24], [.44, .76], [.62, .24], [.8, .76], [.92, .4]] },
      { n: 'Окошко', p: [[.2, .2], [.8, .2], [.8, .8], [.2, .8], [.2, .2]] },
      { n: 'Ёлочка', p: [[.5, .12], [.84, .82], [.16, .82], [.5, .12]] },
      { n: 'Заборчик', p: [[.1, .72], [.1, .3], [.3, .3], [.3, .72], [.5, .72], [.5, .3], [.7, .3], [.7, .72], [.9, .72]] },
      { n: 'Облачко', p: fnPts(t => [.12 + .76 * t, .58 - .2 * Math.abs(Math.sin(t * Math.PI * 4))], 160) }
    ],
    2: [
      { n: 'Улитка', p: fnPts(t => { const a = t * Math.PI * 5, r = .4 * (1 - t * .85); return [.5 + r * Math.cos(a), .5 + r * Math.sin(a)]; }, 220) },
      { n: 'Восьмёрка', p: fnPts(t => { const a = t * 2 * Math.PI; return [.5 + .38 * Math.sin(a), .5 + .22 * Math.sin(2 * a)]; }, 200) },
      { n: 'Звёздочка', p: [[.5, .1], [.73, .85], [.12, .38], [.88, .38], [.27, .85], [.5, .1]] },
      { n: 'Буква М', p: [[.16, .86], [.22, .16], [.5, .58], [.78, .16], [.84, .86]] },
      { n: 'Цифра 2', p: [...fnPts(t => { const a = -Math.PI * .92 + t * Math.PI * 1.1; return [.5 + .23 * Math.cos(a), .32 + .18 * Math.sin(a)]; }, 60), [.26, .84], [.76, .84]] },
      { n: 'Пружинка', p: fnPts(t => [.12 + .7 * t + .08 * Math.cos(t * Math.PI * 8 + Math.PI), .5 + .15 * Math.sin(t * Math.PI * 8 + Math.PI)], 200) },
      { n: 'Молния', p: [[.62, .1], [.3, .54], [.62, .5], [.36, .9]] }
    ]
  };

  /* ---------- банки контента для процедурной генерации ---------- */
  const MEM_SETS = [
    ['🍓', '🍯', '🍄', '🌰', '🍎', '🥕'],
    ['🐻', '🦊', '🐰', '🦔', '🐸', '🦉'],
    ['🚗', '🚌', '🚲', '🚀', '⛵', '🚂'],
    ['🌸', '🌻', '🌷', '🍀', '🌼', '🌹'],
    ['⚽', '🏀', '🎈', '🎁', '⭐', '🎵']
  ];
  const WHACK_SETS = [
    { target: '🍓', other: ['🐝', '🍄'], label: 'ягодки' },
    { target: '🍎', other: ['🐛', '🍂'], label: 'яблочки' },
    { target: '⭐', other: ['☁️', '⚡'], label: 'звёздочки' },
    { target: '🥕', other: ['🌶️', '🪨'], label: 'морковки' }
  ];
  const READ_LETTERS = [
    // Ступень 0: гласные (6)
    { intro: ['А', 'У', 'О'], pool: ['А', 'У', 'О', 'Ы', 'И', 'Э'], extra: ['М', 'Н'] },
    // Ступень 1: оставшиеся гласные + первые сонорные
    { intro: ['Ы', 'И', 'Э', 'М', 'Н'], pool: ['Ы', 'И', 'Э', 'М', 'Н', 'Л', 'Р'], extra: ['А', 'О'] },
    // Ступень 2: сонорные + базовые согласные
    { intro: ['Л', 'Р', 'С', 'П'], pool: ['Л', 'Р', 'С', 'П', 'К', 'Т', 'В'], extra: ['М', 'Н'] },
    // Ступень 3: К, Т, В, Д, Б
    { intro: ['К', 'Т', 'В', 'Д', 'Б'], pool: ['К', 'Т', 'В', 'Д', 'Б', 'Г', 'З'], extra: ['С', 'П'] },
    // Ступень 4: Г, З, Х, Е, Ё
    { intro: ['Г', 'З', 'Х', 'Е', 'Ё'], pool: ['Г', 'З', 'Х', 'Е', 'Ё', 'Ю', 'Я'], extra: ['Д', 'Б'] },
    // Ступень 5: Ю, Я, Ь, Ж, Ш
    { intro: ['Ю', 'Я', 'Ь', 'Ж', 'Ш'], pool: ['Ю', 'Я', 'Ь', 'Ж', 'Ш', 'Ф', 'Ч'], extra: ['Е', 'Ё'] },
    // Ступень 6: Ф, Ч, Щ, Ц, Й, Ъ (все 33 буквы!)
    { intro: ['Ф', 'Ч', 'Щ', 'Ц', 'Й', 'Ъ'], pool: ['Ф', 'Ч', 'Щ', 'Ц', 'Й', 'Ъ', 'Ь', 'Ж', 'Ш'], extra: ['Я', 'Ю'] }
  ];
  const READ_SYLLS = [
    { intro: ['МА', 'МУ', 'ПА', 'ПО'], pool: ['МА', 'МО', 'МУ', 'МЫ', 'ПА', 'ПО', 'ПУ'] },
    { intro: ['ЛА', 'ЛУ', 'НА', 'НО'], pool: ['ЛА', 'ЛО', 'ЛУ', 'ЛЫ', 'НА', 'НО', 'НУ', 'НЫ'] },
    { intro: ['СА', 'ТУ', 'КО'], pool: ['СА', 'СО', 'СУ', 'ТА', 'ТО', 'ТУ', 'КА', 'КО', 'КУ'] },
    { intro: ['РА', 'ВА', 'БА', 'ША'], pool: ['РА', 'РО', 'РУ', 'ВА', 'ВО', 'БА', 'БУ', 'ДА', 'ДО', 'ША', 'ШУ'] },
    { intro: ['МЯ', 'ЛЮ', 'НЕ', 'СИ'], pool: ['МЯ', 'МЕ', 'МИ', 'ЛЮ', 'ЛЕ', 'ЛИ', 'НЕ', 'НИ', 'СЯ', 'СИ', 'РЕ', 'РИ'] },
    { intro: ['ЖА', 'ЧА', 'ЩУ', 'ЦА'], pool: ['ЖА', 'ЖУ', 'ЖИ', 'ЧА', 'ЧУ', 'ЧИ', 'ЩА', 'ЩУ', 'ЦА', 'ЦО', 'ЗА', 'ЗУ'] }
  ];
  const READ_FUSION = {
    0: [['М', 'А'], ['М', 'У'], ['М', 'О'], ['П', 'А'], ['П', 'О'], ['Л', 'А'], ['Л', 'У'], ['Н', 'А'], ['С', 'А'], ['С', 'О']],
    1: [['Р', 'А'], ['Р', 'У'], ['К', 'О'], ['Т', 'А'], ['В', 'А'], ['Д', 'О'], ['Б', 'А'], ['Г', 'У'], ['З', 'А'], ['Ш', 'А']],
    2: [['М', 'Я'], ['Л', 'Ю'], ['Н', 'Е'], ['С', 'И'], ['Р', 'И'], ['В', 'Е'], ['Ч', 'А'], ['Ж', 'У'], ['Щ', 'У'], ['З', 'Е']]
  };
  const READ_MISSING_GAP = [
    { word: 'КОТ', pic: '🐱', idx: 1, bad: ['А', 'У', 'И'] },
    { word: 'ДОМ', pic: '🏠', idx: 1, bad: ['Ы', 'А', 'Э'] },
    { word: 'СОК', pic: '🧃', idx: 1, bad: ['У', 'А', 'Ы'] },
    { word: 'ЛЕС', pic: '🌲', idx: 1, bad: ['О', 'А', 'И'] },
    { word: 'СЫР', pic: '🧀', idx: 1, bad: ['О', 'У', 'А'] },
    { word: 'СУП', pic: '🍲', idx: 1, bad: ['О', 'А', 'Ы'] },
    { word: 'НОС', pic: '👃', idx: 1, bad: ['А', 'У', 'И'] },
    { word: 'МАК', pic: '🌺', idx: 1, bad: ['О', 'У', 'Ы'] },
    { word: 'ЖУК', pic: '🪲', idx: 1, bad: ['А', 'О', 'И'] },
    { word: 'ЛУНА', pic: '🌙', idx: 1, bad: ['О', 'А', 'Ы'] },
    { word: 'РЫБА', pic: '🐟', idx: 1, bad: ['О', 'У', 'И'] },
    { word: 'СОВА', pic: '🦉', idx: 1, bad: ['А', 'У', 'Ы'] },
    { word: 'КОЗА', pic: '🐐', idx: 3, bad: ['О', 'У', 'Ы'] },
    { word: 'ЛИСА', pic: '🦊', idx: 1, bad: ['О', 'У', 'А'] },
    { word: 'РОЗА', pic: '🌹', idx: 1, bad: ['А', 'У', 'И'] },
    { word: 'ВОДА', pic: '💧', idx: 3, bad: ['О', 'У', 'Ы'] }
  ];
  const READ_MISSING_SPELL = [
    { word: 'КОТ', pic: '🐱', decoys: ['М', 'А'] },
    { word: 'ДОМ', pic: '🏠', decoys: ['К', 'А'] },
    { word: 'СЫР', pic: '🧀', decoys: ['О', 'Л'] },
    { word: 'ЛЕС', pic: '🌲', decoys: ['М', 'О'] },
    { word: 'ЛУНА', pic: '🌙', decoys: ['Р', 'О'] },
    { word: 'РОЗА', pic: '🌹', decoys: ['М', 'У'] },
    { word: 'СЛОН', pic: '🐘', decoys: ['К', 'А'] },
    { word: 'ВОЛК', pic: '🐺', decoys: ['Б', 'А'] },
    { word: 'ТИГР', pic: '🐯', decoys: ['Д', 'О'] },
    { word: 'ГРИБ', pic: '🍄', decoys: ['К', 'А'] },
    { word: 'МОСТ', pic: '🌉', decoys: ['Н', 'А'] },
    { word: 'СНЕГ', pic: '❄️', decoys: ['Т', 'О'] }
  ];
  const READ_CLAP = [
    // 1 слог
    { word: 'КОТ', syls: ['КОТ'], pic: '🐱' },
    { word: 'ДОМ', syls: ['ДОМ'], pic: '🏠' },
    { word: 'СЫР', syls: ['СЫР'], pic: '🧀' },
    { word: 'МЯЧ', syls: ['МЯЧ'], pic: '⚽' },
    { word: 'ШАР', syls: ['ШАР'], pic: '🎈' },
    { word: 'СЛОН', syls: ['СЛОН'], pic: '🐘' },
    // 2 слога
    { word: 'МАМА', syls: ['МА', 'МА'], pic: '👩' },
    { word: 'ЛУНА', syls: ['ЛУ', 'НА'], pic: '🌙' },
    { word: 'РЫБА', syls: ['РЫ', 'БА'], pic: '🐟' },
    { word: 'СОВА', syls: ['СО', 'ВА'], pic: '🦉' },
    { word: 'ЛИСА', syls: ['ЛИ', 'СА'], pic: '🦊' },
    { word: 'РОЗА', syls: ['РО', 'ЗА'], pic: '🌹' },
    // 3 слога
    { word: 'РАКЕТА', syls: ['РА', 'КЕ', 'ТА'], pic: '🚀' },
    { word: 'КОРОВА', syls: ['КО', 'РО', 'ВА'], pic: '🐄' },
    { word: 'МАШИНА', syls: ['МА', 'ШИ', 'НА'], pic: '🚗' },
    { word: 'СОБАКА', syls: ['СО', 'БА', 'КА'], pic: '🐕' },
    { word: 'РАДУГА', syls: ['РА', 'ДУ', 'ГА'], pic: '🌈' },
    { word: 'БАНАНЫ', syls: ['БА', 'НА', 'НЫ'], pic: '🍌' }
  ];
  const READ_LOOKALIKE = [
    { word: 'КИТ', pic: '🐋', bad: ['КОТ', 'КРОТ', 'КИНО'] },
    { word: 'КОТ', pic: '🐱', bad: ['КИТ', 'РОТ', 'КРОТ'] },
    { word: 'ДОМ', pic: '🏠', bad: ['ДЫМ', 'СОМ', 'ТОМ'] },
    { word: 'МЫШКА', pic: '🐭', bad: ['МИШКА', 'МИСКА', 'МОШКА'] },
    { word: 'МИШКА', pic: '🐻', bad: ['МЫШКА', 'МИСКА', 'ШИШКА'] },
    { word: 'КОЗА', pic: '🐐', bad: ['КОСА', 'РОЗА', 'ГРОЗА'] },
    { word: 'РОЗА', pic: '🌹', bad: ['КОЗА', 'КОСА', 'ГРОЗА'] },
    { word: 'ЛУК', pic: '🧅', bad: ['ЖУК', 'СУК', 'ЛУГ'] },
    { word: 'ЖУК', pic: '🪲', bad: ['ЛУК', 'СУК', 'СТУК'] },
    { word: 'МАК', pic: '🌺', bad: ['РАК', 'ЛАК', 'БАК'] },
    { word: 'ШАР', pic: '🎈', bad: ['ЖАР', 'ПАР', 'ДАР'] },
    { word: 'ЛИСА', pic: '🦊', bad: ['ЛЕС', 'ЛИСТ', 'ЛИПА'] },
    { word: 'СЫР', pic: '🧀', bad: ['СЫН', 'СОР', 'МИР'] },
    { word: 'СОК', pic: '🧃', bad: ['СОН', 'СОМ', 'БОК'] },
    { word: 'ВОЛК', pic: '🐺', bad: ['ПОЛК', 'ТОЛК', 'ШЁЛК'] },
    { word: 'УТКА', pic: '🦆', bad: ['ШУТКА', 'УЛИТКА', 'БУДКА'] }
  ];
  const READ_TRUEFALSE = [
    // Правда (12)
    { text: 'КОТ ПЬЁТ МОЛОКО.', isTrue: true, pic: '🐱🥛' },
    { text: 'РЫБА ПЛАВАЕТ В ВОДЕ.', isTrue: true, pic: '🐟🌊' },
    { text: 'СОЛНЦЕ СВЕТИТ ДНЁМ.', isTrue: true, pic: '☀️' },
    { text: 'ЗИМОЙ ИДЁТ СНЕГ.', isTrue: true, pic: '❄️⛄' },
    { text: 'ПТИЦЫ ЛЕТАЮТ В НЕБЕ.', isTrue: true, pic: '🐦☁️' },
    { text: 'У КОРОВЫ ЕСТЬ РОГА.', isTrue: true, pic: '🐄' },
    { text: 'ЗАЯЦ ЛЮБИТ МОРКОВКУ.', isTrue: true, pic: '🐰🥕' },
    { text: 'ЛЕТОМ ТЕПЛО И ЗЕЛЕНО.', isTrue: true, pic: '🌻🌳' },
    { text: 'ЛУНА ВИДНА НОЧЬЮ.', isTrue: true, pic: '🌙✨' },
    { text: 'СЛОН БОЛЬШОЙ И СИЛЬНЫЙ.', isTrue: true, pic: '🐘' },
    { text: 'МЕДВЕДЬ ЛЮБИТ МЁД.', isTrue: true, pic: '🐻🍯' },
    { text: 'ТРАВА РАСТЁТ НА ПОЛЯНЕ.', isTrue: true, pic: '🌿' },
    // Небылицы (12)
    { text: 'РЫБА ЕДЕТ НА МАШИНЕ.', isTrue: false, pic: '🐟🚗' },
    { text: 'КОТ ЛЕТАЕТ НА ЛУНУ.', isTrue: false, pic: '🐱🚀' },
    { text: 'СУП ЕДЯТ ВИЛКОЙ.', isTrue: false, pic: '🍲' },
    { text: 'АРБУЗ РАСТЁТ НА ЁЛКЕ.', isTrue: false, pic: '🍉🌲' },
    { text: 'СОБАКА СПИТ В ЧАЙНИКЕ.', isTrue: false, pic: '🐶🫖' },
    { text: 'СЛОН ПОМЕЩАЕТСЯ В КАРМАН.', isTrue: false, pic: '🐘' },
    { text: 'ЗИМОЙ ЦВЕТУТ ТЮЛЬПАНЫ.', isTrue: false, pic: '❄️🌷' },
    { text: 'ЛЯГУШКА ГОВОРИТ ГАВ-ГАВ.', isTrue: false, pic: '🐸' },
    { text: 'ХЛЕБ РАСТЁТ НА ЯБЛОНЕ.', isTrue: false, pic: '🍞🌳' },
    { text: 'МЫШЬ ГОНИТСЯ ЗА КОТОМ.', isTrue: false, pic: '🐭🐱' },
    { text: 'НОЧЬЮ СВЕТИТ ГОРЯЧЕЕ СОЛНЦЕ.', isTrue: false, pic: '🌙☀️' },
    { text: 'КОРОВА ПОЁТ, КАК СОЛОВЕЙ.', isTrue: false, pic: '🐄🎵' }
  ];
  const READ_FILLPHRASE = [
    { before: 'НА НЕБЕ СВЕТИТ', ans: 'ЛУНА', after: '', bad: ['КАША', 'ШУБА', 'СТОЛ'], pic: '🌙' },
    { before: 'КОТ ЛЮБИТ', ans: 'МОЛОКО', after: '', bad: ['МОЛОТОК', 'САПОГ', 'КАМЕНЬ'], pic: '🐱' },
    { before: 'ЗИМОЙ ПАДАЕТ', ans: 'СНЕГ', after: '', bad: ['АРБУЗ', 'СОК', 'МЯЧ'], pic: '❄️' },
    { before: 'В ЛЕСУ РАСТУТ', ans: 'ГРИБЫ', after: '', bad: ['ЛОЖКИ', 'НОСКИ', 'ЧАСЫ'], pic: '🍄' },
    { before: 'РЫБА ЖИВЁТ В', ans: 'ВОДЕ', after: '', bad: ['ШКАФУ', 'ШАПКЕ', 'СУПЕ'], pic: '🐟' },
    { before: 'ЗАЙКА ГРЫЗЁТ', ans: 'МОРКОВКУ', after: '', bad: ['КНИЖКУ', 'ПОДУШКУ', 'ТАПКУ'], pic: '🐰' },
    { before: 'ПТИЦА ВЬЁТ', ans: 'ГНЕЗДО', after: '', bad: ['ВЕДРО', 'КОЛЕСО', 'ПИРОГ'], pic: '🐦' },
    { before: 'МЕДВЕДЬ СПИТ В', ans: 'БЕРЛОГЕ', after: '', bad: ['ТАРЕЛКЕ', 'КОРОБКЕ', 'ЛОДКЕ'], pic: '🐻' },
    { before: 'МЫ МОЕМ РУКИ', ans: 'МЫЛОМ', after: '', bad: ['МЁДОМ', 'СУПОМ', 'КРАСКОЙ'], pic: '🧼' },
    { before: 'УТРОМ ПОЁТ', ans: 'ПЕТУХ', after: '', bad: ['КИТ', 'КРОТ', 'РАК'], pic: '🐓' },
    { before: 'ДЕТИ ИГРАЮТ В', ans: 'МЯЧ', after: '', bad: ['ШКАФ', 'МОСТ', 'ДОЖДЬ'], pic: '⚽' },
    { before: 'ЛИСА ЖИВЁТ В', ans: 'НОРЕ', after: '', bad: ['НЕБЕ', 'ЧАШКЕ', 'РЕКЕ'], pic: '🦊' },
    { before: 'НА ДЕРЕВЕ ПОСПЕЛО', ans: 'ЯБЛОКО', after: '', bad: ['КОЛЕСО', 'ОДЕЯЛО', 'ОКНО'], pic: '🍎' },
    { before: 'В ДОЖДЬ МЫ БЕРЁМ', ans: 'ЗОНТ', after: '', bad: ['ТОРТ', 'СЫР', 'ШАРФ'], pic: '☂️' },
    { before: 'ЧАЙ НАЛИВАЮТ В', ans: 'ЧАШКУ', after: '', bad: ['ШАПКУ', 'ЛОДКУ', 'СУМКУ'], pic: '🍵' },
    { before: 'РАКЕТА ЛЕТИТ К', ans: 'ЗВЁЗДАМ', after: '', bad: ['ЛУЖАМ', 'ПАРТАМ', 'ТУФЛЯМ'], pic: '🚀' },
    { before: 'ЁЖИК СОБИРАЕТ', ans: 'ЛИСТЬЯ', after: '', bad: ['КАСТРЮЛИ', 'ЛАМПЫ', 'ЗОНТЫ'], pic: '🦔' },
    { before: 'ЛЕТОМ ЯРКО СВЕТИТ', ans: 'СОЛНЦЕ', after: '', bad: ['МЫЛО', 'ВЕДРО', 'СТЕНА'], pic: '☀️' }
  ];
  const READ_BUILD_2 = [['МА', 'МА', '👩'], ['ЛУ', 'НА', '🌙'], ['РЫ', 'БА', '🐟'], ['СО', 'ВА', '🦉'], ['КО', 'ЗА', '🐐'], ['ШУ', 'БА', '🧥'], ['ВО', 'ДА', '💧'], ['ГО', 'РА', '⛰️'], ['РО', 'ЗА', '🌹'], ['ЛИ', 'СА', '🦊'], ['КА', 'ША', '🥣'], ['ТУ', 'ЧА', '☁️']];
  const READ_BUILD_3 = [['КО', 'РО', 'ВА', '🐄'], ['МА', 'ШИ', 'НА', '🚗'], ['СО', 'БА', 'КА', '🐕'], ['РА', 'КЕ', 'ТА', '🚀'], ['БА', 'НА', 'НЫ', '🍌'], ['ДО', 'РО', 'ГА', '🛣️'], ['МО', 'ЛО', 'КО', '🥛'], ['РА', 'ДУ', 'ГА', '🌈']];
  const READ_WORDPIC_1 = [['КОТ', '🐱', ['🐶', '🐟']], ['ДОМ', '🏠', ['🌳', '🚗']], ['СОК', '🧃', ['🍞', '⚽']], ['ЛЕС', '🌲', ['🌊', '🏠']], ['МАК', '🌺', ['🍄', '🐝']], ['СЫР', '🧀', ['🍎', '🥕']], ['МЯЧ', '⚽', ['🚗', '📚']], ['ЖУК', '🪲', ['🦋', '🐟']], ['СУП', '🍲', ['🍦', '🍪']], ['НОС', '👃', ['👂', '👀']]];
  const READ_WORDPIC_2 = [['КОТ СПИТ', '😴🐱', ['🏃🐱', '🍽️🐱']], ['МАМА И Я', '👩👧', ['🐻🦊', '🚗🏠']], ['РЫБА В ВОДЕ', '🐟🌊', ['🐟🍳', '🐦🌳']], ['ДОМ И ЛЕС', '🏠🌲', ['🌊⛵', '🍎🍐']], ['ЛУНА НА НЕБЕ', '🌙✨', ['☀️🌻', '🌧️☂️']], ['ЛИСА ИДЕТ', '🦊🌲', ['🐻💤', '🐸🌊']]];
  const READ_FIRST = [['УТКА', '🦆', 'У', ['А', 'О']], ['МЯЧ', '⚽', 'М', ['Н', 'П']], ['ЛУНА', '🌙', 'Л', ['М', 'С']], ['СЛОН', '🐘', 'С', ['К', 'Т']], ['РЫБА', '🐟', 'Р', ['Л', 'Б']], ['ДОМ', '🏠', 'Д', ['Т', 'М']], ['КОТ', '🐱', 'К', ['Г', 'П']], ['АРБУЗ', '🍉', 'А', ['О', 'У']], ['ЁЖИК', '🦔', 'Ё', ['О', 'Е']], ['ТИГР', '🐯', 'Т', ['Д', 'К']], ['ШАР', '🎈', 'Ш', ['Ж', 'С']], ['ВОЛК', '🐺', 'В', ['Б', 'Ф']]];
  const READ_DECOYS = ['ПУ', 'НО', 'ТЫ', 'КИ', 'ЛО', 'ША', 'БУ', 'ВА', 'ДО', 'РА', 'МИ', 'СА'];

  const JIG_SCENES = [
    { sky: 'day', chars: [['kolobok', 120, 170, 170]] },
    { sky: 'dusk', chars: [['bear', 140, 160, 180], ['hedgehog', 40, 270, 90]] },
    { sky: 'night', chars: [['owl', 130, 150, 150], ['bunny', 250, 250, 110]] },
    { sky: 'spring', chars: [['fox', 60, 180, 140], ['kolobok', 220, 210, 120]] },
    { sky: 'day', chars: [['hedgehog', 70, 190, 130], ['bunny', 230, 170, 130]] },
    { sky: 'spring', chars: [['owl', 110, 120, 150], ['bear', 220, 220, 140]] }
  ];
  const PATTERNS_SIMPLE = [['🔴🔵🔴🔵🔴', '🔵', ['🔴', '🟢']], ['🍎🍐🍎🍐🍎', '🍐', ['🍌', '🍎']], ['⭐⭐🌙⭐⭐', '🌙', ['⭐', '☀️']], ['🐻🦊🐻🦊🐻', '🦊', ['🐰', '🐻']], ['🟡🟡🟢🟡🟡', '🟢', ['🟡', '🔴']], ['🌸🍀🌸🍀🌸', '🍀', ['🌸', '🍁']]];
  const PATTERNS_HARD = [['🔺🟦🟡🔺🟦', '🟡', ['🔺', '🟦']], ['🍓🍓🍋🍋🍓🍓', '🍋', ['🍓', '🍏']], ['🐣🐥🐔🐣🐥', '🐔', ['🐣', '🦆']], ['1️⃣2️⃣3️⃣1️⃣2️⃣', '3️⃣', ['1️⃣', '4️⃣']], ['🌑🌓🌕🌑🌓', '🌕', ['🌑', '🌗']], ['🚗🚌🚲🚗🚌', '🚲', ['🚗', '🚂']]];
  const SHADOW_POOL = ['🐘', '🦒', '🚲', '🍐', '🦋', '🐢', '🐇', '🦉', '🚗', '🚀', '🌳', '🍄', '🐟', '🦆', '⭐', '🍎', '🐱', '🐻'];
  const ODD_BANK = [
    [['🍎', '🍐', '🍌'], '🚗', 'Яблоко, груша и банан — фрукты, а машина нет.'],
    [['🐶', '🐱', '🐰'], '🌷', 'Это звери, а цветок — растение.'],
    [['🚗', '🚌', '🚲'], '🍓', 'Это транспорт, а ягодка — нет.'],
    [['☀️', '⭐', '🌙'], '🍪', 'Всё это на небе, а печенье на тарелке.'],
    [['👟', '🧦', '🥾'], '🎩', 'Это надевают на ноги, а шляпу — на голову.'],
    [['🥕', '🥒', '🍅'], '🧁', 'Это овощи, а кекс — сладость.'],
    [['🦊', '🐺', '🐻'], '🐄', 'Это дикие звери, а корова — домашняя.'],
    [['🐟', '🐬', '🐙'], '🐿️', 'Они живут в море, а белка — в лесу.'],
    [['🦅', '🦉', '🦆'], '🐢', 'Это птицы, а черепаха — нет.'],
    [['📚', '✏️', '📐'], '🍦', 'Это школьные вещи, а мороженое — лакомство.']
  ];

  /* ---------- процедурный генератор одного занятия ---------- */
  function generateLesson(sid, skillVal, seed, opts) {
    const rng = mulberry32(seed);
    const sk = clamp(Number(skillVal) || 1.5, 0.2, 3.0);
    const tier = tierOf(sk);
    const age = AGE_ORDER[tier];
    const base = { _diff: +sk.toFixed(2), _skill: +sk.toFixed(2), _tier: tier, _tierLabel: TIER_NAMES[tier], _generated: true, age };
    const preferredType = opts && opts.type;
    const stepIdx = (opts && Number.isInteger(opts.stepIdx)) ? opts.stepIdx : null;

    const pick = arr => arr[rInt(rng, arr.length)];
    const chooseType = list => (preferredType && list.includes(preferredType)) ? preferredType : pick(list);

    if (sid === 'motor') {
      const bank = TRACE_BANK[tier];
      const count = [2, 3, 4][tier];
      const paths = seededShuffle(bank, rng).slice(0, count);
      const titlesByTier = [
        ['Прямые дорожки', 'Весёлые волны', 'Первые кружочки', 'Тропинка малыша'],
        ['Тропинка ловкости', 'Фигуры и углы', 'Речка и облачко', 'Заборчик'],
        ['Секретный узор', 'Уроки каллиграфии', 'Спираль и восьмёрка', 'Звезда и молния']
      ];
      const tPool = titlesByTier[tier];
      const title = stepIdx != null ? tPool[stepIdx % tPool.length] : pick(tPool);
      return Object.assign(base, {
        t: title,
        s: `${count} ${ruPlural(count, 'дорожка', 'дорожки', 'дорожек')} · ${TIER_NAMES[tier].toLowerCase()}`,
        type: 'trace',
        paths,
        tolScale: [1.32, 1.0, 0.80][tier],
        hint: 'Поставь пальчик на зелёный кружок и веди по дорожке!'
      });
    }

    if (sid === 'neuro') {
      const type = chooseType(tier === 0 ? ['memory', 'whack', 'bihand'] : ['memory', 'simon', 'whack', 'bihand', 'mirror']);
      if (type === 'memory') {
        const set = pick(MEM_SETS);
        const pairs = [3, 4, 6][tier];
        return Object.assign(base, {
          t: 'Найди пару', s: `Память · ${pairs} ${ruPlural(pairs, 'пара', 'пары', 'пар')}`, type: 'memory',
          pairs, set, peekMs: [3400, 2200, 1500][tier],
          hint: 'Запомни картинки и открой все одинаковые пары!'
        });
      }
      if (type === 'simon') {
        const max = [3, 4, 6][tier];
        return Object.assign(base, {
          t: 'Огоньки', s: `До ${max} огоньков`, type: 'simon', max,
          hint: 'Смотри, какие огоньки зажгутся, и повтори порядок!'
        });
      }
      if (type === 'whack') {
        const ws = pick(WHACK_SETS);
        const goal = [6, 9, 13][tier];
        const speed = [1900, 1400, 1050][tier];
        return Object.assign(base, {
          t: `Лови ${ws.label}`, s: `Цель: ${goal}`, type: 'whack',
          target: ws.target, other: ws.other, label: ws.label, goal, speed,
          hint: `Нажимай только на ${ws.label}! Остальных не трогай.`
        });
      }
      if (type === 'bihand') {
        const rounds = [5, 8, 10][tier];
        return Object.assign(base, {
          t: 'Две ладошки', s: `${rounds} ${ruPlural(rounds, 'раунд', 'раунда', 'раундов')}`, type: 'bihand',
          rounds, syncMs: [1800, 1250, 850][tier],
          hint: 'Нажми на оба кружка одновременно — двумя руками!'
        });
      }
      const rows = [4, 4, 5][tier];
      const half = [3, 3, 4][tier];
      const rounds = [2, 3, 4][tier];
      return Object.assign(base, {
        t: 'Зеркало', s: `${rounds} ${ruPlural(rounds, 'отражение', 'отражения', 'отражений')} · ${rows}×${half * 2}`, type: 'mirror',
        rows, half, rounds,
        hint: 'Закрась клеточки справа так, как в зеркале.'
      });
    }

    if (sid === 'read') {
      const types = tier === 0 ? ['letters', 'first', 'fusion', 'clapsyll']
        : tier === 1 ? ['fusion', 'syll', 'clapsyll', 'missing', 'build', 'wordpic', 'lookalike', 'truefalse']
          : ['lookalike', 'truefalse', 'fillphrase', 'missing', 'build', 'wordpic', 'clapsyll'];
      const type = preferredType === 'letters' ? 'letters' : chooseType(types);
      const lStats = (opts && opts.profile && opts.profile.letterStats) || {};
      const letterPriority = ch => {
        const s = lStats[ch];
        if (!s || (!(s.ok > 0) && !(s.bad > 0))) return 1; // unseen
        if (s.bad > s.ok) return 0; // weak -> highest priority!
        if (s.ok >= 2 && s.ok >= s.bad * 2) return 3; // mastered
        return 2; // learning
      };

      if (type === 'lookalike') {
        const count = tier === 2 ? 6 : 5;
        const badCnt = tier === 2 ? 3 : 2;
        const items = seededShuffle(READ_LOOKALIKE, rng).slice(0, count).map(it => ({
          word: it.word, pic: it.pic, bad: seededShuffle(it.bad, rng).slice(0, badCnt)
        }));
        return Object.assign(base, {
          t: 'Ловушка для глаз', s: `${count} слов · читай до конца`, type: 'lookalike', items,
          hint: 'Не торопись! Дочитай каждую букву слова до конца.'
        });
      }
      if (type === 'truefalse') {
        const count = tier === 2 ? 6 : 4;
        const half = Math.floor(count / 2);
        const trues = seededShuffle(READ_TRUEFALSE.filter(x => x.isTrue), rng).slice(0, half);
        const falses = seededShuffle(READ_TRUEFALSE.filter(x => !x.isTrue), rng).slice(0, count - half);
        const items = seededShuffle([...trues, ...falses], rng);
        return Object.assign(base, {
          t: 'Правда или небылица?', s: `${count} фраз · читай сам`, type: 'truefalse', items,
          hint: 'Прочитай предложение. Так бывает на самом деле или это шутка?'
        });
      }
      if (type === 'fillphrase') {
        const count = tier === 2 ? 5 : 4;
        const badCnt = tier === 2 ? 3 : 2;
        const items = seededShuffle(READ_FILLPHRASE, rng).slice(0, count).map(it => ({
          before: it.before, ans: it.ans, after: it.after, pic: it.pic,
          bad: seededShuffle(it.bad, rng).slice(0, badCnt)
        }));
        return Object.assign(base, {
          t: 'Допиши фразу', s: `${count} предложений`, type: 'fillphrase', items,
          hint: 'Выбери слово, которое подходит по смыслу!'
        });
      }

      if (type === 'letters') {
        const maxStage = tier === 0 ? 3 : tier === 1 ? 5 : READ_LETTERS.length;
        const allowed = READ_LETTERS.slice(0, maxStage);
        // Prefer stage containing weak or unseen letters
        const scored = allowed.map((g, idx) => ({
          g, idx,
          score: Math.min(...g.intro.map(letterPriority))
        }));
        const bestScore = Math.min(...scored.map(x => x.score));
        const grp = (bestScore <= 1 ? pick(scored.filter(x => x.score === bestScore)).g : pick(allowed));
        const biasedIntro = grp.intro.slice().sort((a, b) => letterPriority(a) - letterPriority(b));
        return Object.assign(base, {
          t: 'Угадай букву', s: biasedIntro.slice(0, 3).join(', '), type: 'letters',
          intro: biasedIntro.slice(0, tier === 0 ? 3 : 4), pool: grp.pool, extra: grp.extra,
          optCount: 3, taskCount: [4, 5, 6][tier],
          hint: 'Послушай и найди нужную букву!'
        });
      }
      if (type === 'fusion') {
        const src = READ_FUSION[tier] || READ_FUSION[1];
        const count = [4, 5, 6][tier];
        const pairs = seededShuffle(src, rng).slice(0, count);
        return Object.assign(base, {
          t: 'Поезд слияния', s: `${count} ${ruPlural(count, 'слог', 'слога', 'слогов')} · соедини буквы`, type: 'fusion',
          pairs,
          hint: 'Подвези согласный вагончик к гласной станции — получится слог!'
        });
      }
      if (type === 'missing') {
        const isSpell = tier === 2;
        const count = isSpell ? 4 : 5;
        const items = seededShuffle(isSpell ? READ_MISSING_SPELL : READ_MISSING_GAP, rng).slice(0, count);
        return Object.assign(base, {
          t: isSpell ? 'Слово по буквам' : 'Пропавшая буква',
          s: isSpell ? `${count} слова из букв` : `${count} слов · вставь букву`,
          type: 'missing', mode: isSpell ? 'spell' : 'gap', items,
          hint: isSpell ? 'Нажимай буквы по порядку, чтобы собрать слово!' : 'Какая буква спряталась в слове?'
        });
      }
      if (type === 'clapsyll') {
        const count = [4, 5, 6][tier];
        const pool = tier === 0 ? READ_CLAP.filter(x => x.syls.length <= 2) : READ_CLAP;
        const items = seededShuffle(pool, rng).slice(0, count);
        return Object.assign(base, {
          t: 'Хлопни слоги', s: `${count} слов · посчитай слоги`, type: 'clapsyll',
          items,
          hint: 'Хлопай по кнопке на каждый слог и выбери число!'
        });
      }
      if (type === 'syll') {
        const grp = tier === 0 ? pick(READ_SYLLS.slice(0, 3)) : pick(READ_SYLLS);
        return Object.assign(base, {
          t: 'Читаем слоги', s: grp.intro.slice(0, 3).join(', '), type: 'syll',
          intro: grp.intro, pool: grp.pool,
          optCount: tier === 2 ? 4 : 3, taskCount: [4, 6, 7][tier],
          hint: 'Слушай, как буквы поют вместе, и найди слог!'
        });
      }
      if (type === 'build') {
        const isHard = tier === 2;
        const wordCnt = isHard ? 5 : 4;
        const decoyCnt = isHard ? 6 : 4;
        const src = seededShuffle(isHard ? READ_BUILD_3 : READ_BUILD_2, rng).slice(0, wordCnt);
        return Object.assign(base, {
          t: isHard ? 'Длинные слова' : 'Собери слово',
          s: `${src.length} ${ruPlural(src.length, 'слово', 'слова', 'слов')} из слогов`, type: 'build',
          words: src, decoys: seededShuffle(READ_DECOYS, rng).slice(0, decoyCnt),
          hint: 'Собери слово из слогов по порядку!'
        });
      }
      if (type === 'wordpic') {
        const isPhrase = tier === 2;
        const itemCnt = isPhrase ? 6 : 5;
        const items = seededShuffle(isPhrase ? READ_WORDPIC_2 : READ_WORDPIC_1, rng).slice(0, itemCnt);
        return Object.assign(base, {
          t: isPhrase ? 'Читаем фразы' : 'Слово и картинка',
          s: isPhrase ? `${itemCnt} предложений` : `${itemCnt} слов`,
          type: 'wordpic', small: isPhrase, items,
          hint: 'Прочитай внимательно и выбери подходящую картинку!'
        });
      }
      const firstCnt = [4, 5, 6][tier];
      const extraLetters = ['А', 'Б', 'В', 'Г', 'Д', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ш'];
      const sortedFirst = seededShuffle(READ_FIRST, rng).sort((a, b) => letterPriority(a[2]) - letterPriority(b[2]));
      const items = sortedFirst.slice(0, firstCnt).map(([w, pic, l, bad]) => {
        if (tier !== 2) return [w, pic, l, bad.slice()];
        const avail = extraLetters.filter(ch => ch !== l && !bad.includes(ch));
        const extra = avail.length ? pick(avail) : 'Я';
        return [w, pic, l, [...bad, extra]];
      });
      return Object.assign(base, {
        t: 'Первый звук', s: tier === 2 ? `${firstCnt} слов · 4 варианта` : `${firstCnt} слов · с какой буквы?`, type: 'first', items,
        hint: 'Скажи слово медленно. Какой звук первый?'
      });
    }

    if (sid === 'puzzle') {
      const type = chooseType(tier === 0 ? ['jigsaw', 'shadow', 'pattern'] : ['jigsaw', 'pattern', 'shadow', 'odd', 'maze']);
      if (type === 'jigsaw') {
        const dims = [[2, 2, .42], [2, 3, .24], [3, 4, .10]][tier];
        const pieces = dims[0] * dims[1];
        const sc = pick(JIG_SCENES);
        return Object.assign(base, {
          t: 'Собери пазл', s: `${pieces} ${ruPlural(pieces, 'кусочек', 'кусочка', 'кусочков')}`, type: 'jigsaw',
          r: dims[0], c: dims[1], ghost: dims[2], sc,
          hint: 'Перетащи кусочки на свои места!'
        });
      }
      if (type === 'pattern') {
        const pCnt = [4, 5, 6][tier];
        const src = tier === 2 ? PATTERNS_HARD : tier === 0 ? PATTERNS_SIMPLE : [...PATTERNS_SIMPLE, ...PATTERNS_HARD];
        const tasks = seededShuffle(src, rng).slice(0, pCnt);
        return Object.assign(base, {
          t: tier === 2 ? 'Хитрые узоры' : 'Продолжи узор',
          s: `${tasks.length} ${ruPlural(tasks.length, 'загадка', 'загадки', 'загадок')}`, type: 'pattern', tasks,
          hint: 'Найди, как повторяются картинки, и продолжи ряд!'
        });
      }
      if (type === 'shadow') {
        const sCnt = [4, 5, 6][tier];
        const decoyCnt = [2, 3, 3][tier];
        const chosen = seededShuffle(SHADOW_POOL, rng).slice(0, sCnt);
        const tasks = chosen.map(a => [a, seededShuffle(SHADOW_POOL.filter(x => x !== a), rng).slice(0, decoyCnt)]);
        return Object.assign(base, {
          t: 'Чья тень?', s: tier === 0 ? 'Узнай по силуэту' : `${sCnt} силуэтов · ${decoyCnt + 1} варианта`, type: 'shadow', tasks,
          hint: 'Сравни очертания силуэта с картинками!'
        });
      }
      if (type === 'odd') {
        const oCnt = [4, 5, 6][tier];
        const tasks = seededShuffle(ODD_BANK, rng).slice(0, oCnt);
        return Object.assign(base, {
          t: 'Что лишнее?', s: `${oCnt} ${ruPlural(oCnt, 'загадка', 'загадки', 'загадок')}`, type: 'odd', tasks,
          hint: 'Три картинки дружат между собой, а одна лишняя!'
        });
      }
      const n = [4, 5, 7][tier];
      return Object.assign(base, {
        t: 'Лабиринт', s: `Поле ${n}×${n}`, type: 'maze', n,
        hint: 'Веди Лисичку пальчиком к Колобку!'
      });
    }

    if (sid === 'musiclab') {
      const mPool = tier === 0 ? ['soundlen', 'pitchcmp', 'xylorepeat']
        : tier === 1 ? ['xylorepeat', 'pitchcmp', 'soundlen', 'rhythm']
          : ['xylorepeat', 'pitchcmp', 'rhythm', 'soundlen'];
      const mType = chooseType(mPool);
      if (mType === 'xylorepeat') {
        const notes = [2, 3, 5][tier];
        const poolSize = [4, 6, 7][tier];
        const rounds = [3, 4, 4][tier];
        return Object.assign(base, {
          t: 'Повтори мелодию', s: `${notes} ${ruPlural(notes, 'нота', 'ноты', 'нот')} · ${rounds} ${ruPlural(rounds, 'раунд', 'раунда', 'раундов')}`,
          type: 'xylorepeat', notes, poolSize, rounds, seed,
          hint: 'Послушай нотки на ксилофоне и повтори их в том же порядке!'
        });
      }
      if (mType === 'pitchcmp') {
        const rounds = [4, 5, 6][tier];
        const minSemi = [7, 4, 2][tier];
        return Object.assign(base, {
          t: 'Выше или ниже?', s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
          type: 'pitchcmp', rounds, minSemi, seed,
          hint: 'Послушай два звука и выбери: второй выше или ниже?'
        });
      }
      if (mType === 'soundlen') {
        const rounds = [4, 5, 6][tier];
        return Object.assign(base, {
          t: 'Длинный и короткий', s: `${rounds} ${ruPlural(rounds, 'звук', 'звука', 'звуков')}`,
          type: 'soundlen', rounds, seed,
          hint: 'Послушай звук: он короткий или длинный?'
        });
      }
      const beats = [3, 4, 6][tier];
      const rounds = [3, 3, 4][tier];
      return Object.assign(base, {
        t: 'Повтори ритм', s: `${beats} ${ruPlural(beats, 'удар', 'удара', 'ударов')} · ${rounds} ${ruPlural(rounds, 'раунд', 'раунда', 'раундов')}`,
        type: 'rhythm', beats, rounds, seed,
        hint: 'Послушай барабанчик и отстучи такой же ритм!'
      });
    }

    if (sid === 'world') {
      const wPool = tier === 0 ? ['colors', 'shapes', 'edible', 'habitat']
        : ['colors', 'shapes', 'seasons', 'edible', 'habitat'];
      const wType = chooseType(wPool);
      const rounds = [4, 5, 6][tier];
      const optCount = [3, 3, 4][tier];
      if (wType === 'colors') {
        return Object.assign(base, {
          t: tier === 2 ? 'Смешиваем краски' : 'Цвета вокруг',
          s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
          type: 'colors', rounds, optCount, mix: tier >= 1, seed,
          hint: tier >= 1 ? 'Подумай, какой цвет получится или какой нужен!' : 'Найди нужный цвет!'
        });
      }
      if (wType === 'shapes') {
        return Object.assign(base, {
          t: 'Фигуры', s: `${rounds} ${ruPlural(rounds, 'фигура', 'фигуры', 'фигур')}`,
          type: 'shapes', rounds, optCount, maxShapes: [4, 6, 8][tier], seed,
          hint: 'Найди правильную геометрическую фигуру!'
        });
      }
      if (wType === 'seasons') {
        const sRounds = [4, 4, 5][tier];
        return Object.assign(base, {
          t: 'Времена года', s: `${sRounds} ${ruPlural(sRounds, 'загадка', 'загадки', 'загадок')}`,
          type: 'seasons', rounds: sRounds, seed,
          hint: 'Посмотри на картинку и угадай время года!'
        });
      }
      if (wType === 'edible') {
        return Object.assign(base, {
          t: tier === 2 ? 'Съедобное и нет' : 'Что можно съесть?',
          s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
          type: 'edible', rounds, optCount, allowNon: tier === 2, seed,
          hint: tier === 2 ? 'Читай внимательно: просим съедобное или несъедобное!' : 'Выбери то, что можно скушать!'
        });
      }
      return Object.assign(base, {
        t: 'Кто где живёт?', s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
        type: 'habitat', rounds, optCount, seed,
        hint: 'Выбери зверушку, которая живёт в этом месте!'
      });
    }

    // math (default)
    const types = tier === 0 ? ['numintro', 'count', 'compare']
      : tier === 1 ? ['count', 'compare', 'neighbors', 'compose', 'mathops']
        : ['mathops', 'neighbors', 'compose', 'compare'];
    const type = chooseType(types);
    if (type === 'numintro') {
      const nums = tier === 0 ? [1, 2, 3, 4, 5] : (rng() < 0.5 ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10]);
      return Object.assign(base, {
        t: `Цифры ${nums[0]}–${nums[nums.length - 1]}`, s: 'Учим и находим', type: 'numintro', nums,
        hint: 'Познакомься с цифрами, а потом найди каждую!'
      });
    }
    if (type === 'count') {
      const min = tier === 0 ? 1 : tier === 1 ? 4 : 5;
      const max = [5, 10, 10][tier];
      const rounds = [4, 5, 6][tier];
      return Object.assign(base, {
        t: `Посчитай до ${max}`, s: `${rounds} ${ruPlural(rounds, 'картинка', 'картинки', 'картинок')}`, type: 'count', min, max, rounds,
        hint: 'Посчитай картинки по порядку и нажми цифру!'
      });
    }
    if (type === 'compare') {
      const min = tier === 2 ? 6 : 1;
      const max = [5, 8, 20][tier];
      const rounds = [4, 5, 6][tier];
      const numeric = tier === 2;
      return Object.assign(base, {
        t: numeric ? 'Сравни числа' : 'Больше или меньше?',
        s: `Числа до ${max}`, type: 'compare', min, max, rounds, numeric,
        hint: numeric ? 'Сравни два числа: больше, меньше или равно?' : 'Сравни две группы: больше, меньше или равно?'
      });
    }
    if (type === 'neighbors') {
      const min = tier === 2 ? 6 : 1;
      const max = tier === 2 ? 20 : tier === 1 ? 10 : 6;
      const rounds = [4, 5, 6][tier];
      return Object.assign(base, {
        t: 'Соседи числа', s: min > 1 ? `Ряд ${min}–${max}` : `Ряд до ${max}`, type: 'neighbors', min, max, rounds,
        hint: 'Какая цифра спряталась на месте вопроса?'
      });
    }
    if (type === 'compose') {
      if (tier === 2) {
        const targets = seededShuffle([11, 12, 14, 15, 16, 18], rng);
        return Object.assign(base, {
          t: 'Состав числа до 20', s: 'В уме до 18', type: 'compose',
          targets, noFrame: true,
          hint: 'Подумай в уме, сколько не хватает до нужного числа!'
        });
      }
      const targets = tier === 0 ? [3, 4, 4, 5] : [4, 5, 6, 7, 8];
      return Object.assign(base, {
        t: 'Состав числа', s: `До ${Math.max(...targets)}`, type: 'compose',
        targets: seededShuffle(targets, rng), noFrame: false,
        hint: 'Посчитай, сколько пустых клеточек нужно заполнить!'
      });
    }
    const op = tier === 0 ? '+' : pick(['+', '-', 'mix']);
    const minVal = tier === 2 ? 11 : tier === 1 ? 3 : 2;
    const maxVal = [5, 10, 20][tier];
    const rounds = [4, 5, 6][tier];
    return Object.assign(base, {
      t: op === '+' ? `Сложение до ${maxVal}` : op === '-' ? `Вычитание до ${maxVal}` : `Задачки до ${maxVal}`,
      s: tier === 2 ? `Примеры ${minVal}–${maxVal}` : `${rounds} ${ruPlural(rounds, 'пример', 'примера', 'примеров')}`,
      type: 'mathops', op, minSum: minVal, maxSum: maxVal, minNum: minVal, maxNum: maxVal, rounds,
      hint: op === '-' ? 'Посчитай, сколько осталось!' : 'Внимательно смотри на знак: плюс или минус!'
    });
  }

  /* ---------- генерация полной авто-тропинки из 8 уровней (Вариант Б) ---------- */
  const TIER_TYPE_POOLS = {
    motor: {
      0: ['trace'],
      1: ['trace'],
      2: ['trace']
    },
    neuro: {
      0: ['memory', 'whack', 'bihand'],
      1: ['memory', 'simon', 'whack', 'bihand', 'mirror'],
      2: ['memory', 'simon', 'whack', 'bihand', 'mirror']
    },
    read: {
      0: ['letters', 'first', 'fusion', 'clapsyll'],
      1: ['fusion', 'syll', 'clapsyll', 'missing', 'build', 'wordpic', 'lookalike', 'truefalse'],
      2: ['lookalike', 'truefalse', 'fillphrase', 'missing', 'build', 'wordpic', 'clapsyll']
    },
    puzzle: {
      0: ['jigsaw', 'shadow', 'pattern'],
      1: ['jigsaw', 'pattern', 'shadow', 'odd', 'maze'],
      2: ['jigsaw', 'pattern', 'shadow', 'odd', 'maze']
    },
    math: {
      0: ['numintro', 'count', 'compare'],
      1: ['count', 'compare', 'neighbors', 'compose', 'mathops'],
      2: ['mathops', 'neighbors', 'compose', 'compare']
    },
    musiclab: {
      0: ['soundlen', 'pitchcmp', 'xylorepeat'],
      1: ['xylorepeat', 'pitchcmp', 'soundlen', 'rhythm'],
      2: ['xylorepeat', 'pitchcmp', 'rhythm', 'soundlen']
    },
    world: {
      0: ['colors', 'shapes', 'edible', 'habitat'],
      1: ['colors', 'shapes', 'seasons', 'edible', 'habitat'],
      2: ['colors', 'shapes', 'seasons', 'edible', 'habitat']
    }
  };

  function generateTrail(sid, profile) {
    const baseSeed = ((profile && profile.genSeed && profile.genSeed[sid]) || 1) * 9973 + sid.length * 131 + (sid.charCodeAt(0) * 17);
    const rng = mulberry32(baseSeed);
    const pinnedRaw = profile && profile.genTrailSkill && profile.genTrailSkill[sid];
    const pinned = Number.isFinite(Number(pinnedRaw)) ? clamp(Number(pinnedRaw), 0.2, 3.0) : null;
    const skill = pinned != null ? pinned : getSkill(profile, sid);
    if (profile && pinned == null) {
      profile.genTrailSkill = (profile.genTrailSkill && typeof profile.genTrailSkill === 'object') ? profile.genTrailSkill : {};
      profile.genTrailSkill[sid] = skill;
    }
    const count = 8;
    const secPools = TIER_TYPE_POOLS[sid] || TIER_TYPE_POOLS.math;
    const baseTier = tierOf(skill);
    const basePool = (secPools[baseTier] || secPools[1]).slice();

    // Build shuffled round-robin sequence so every allowed game type appears cleanly without starvation or back-to-back repeats
    const typeSeq = [];
    let cycle = [];
    for (let i = 0; i < count; i++) {
      if (!cycle.length) {
        cycle = seededShuffle(basePool, rng);
        if (basePool.length > 1 && typeSeq.length && cycle[0] === typeSeq[typeSeq.length - 1]) {
          [cycle[0], cycle[cycle.length - 1]] = [cycle[cycle.length - 1], cycle[0]];
        }
      }
      typeSeq.push(cycle.shift());
    }

    const out = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      // Narrow intra-trail curve (±0.18) keeps 3-4 (0.65) -> 0.47..0.83, 5-6 (1.50) -> 1.32..1.68, 7-8 (2.35) -> 2.17..2.53
      const targetDiff = clamp(skill - 0.18 + t * 0.36, 0.3, 2.95);
      const lessonSeed = baseSeed + (i + 1) * 7919;
      const L = generateLesson(sid, targetDiff, lessonSeed, { type: typeSeq[i], stepIdx: i, profile });
      L._idx = i;
      out.push(L);
    }
    return out;
  }

  global.KBEngine = {
    AGE_GROUPS,
    AGE_ORDER,
    KB_ROWS,
    VOWELS,
    SIGNS,
    KB_SOUND,
    READ_LETTERS,
    SKILL_LABELS,
    TIER_NAMES,
    tierOf,
    groupOfSkill,
    lessonMeta,
    ageStartIndex,
    recommendedStart,
    defaultSkill,
    getSkill,
    recordAttempt,
    estimateAge,
    adaptLesson,
    generateLesson,
    generateTrail
  };
})(window);
