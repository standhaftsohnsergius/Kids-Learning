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

  const DEFAULT_START_SKILL = 1.05;
  const levelOf = v => (v < 0.65 ? 1 : v < 1.10 ? 2 : v < 1.55 ? 3 : v < 2.00 ? 4 : v < 2.45 ? 5 : 6);
  const LEVEL_NAMES = ['Уровень 1', 'Уровень 2', 'Уровень 3', 'Уровень 4', 'Уровень 5', 'Уровень 6'];
  const tierOf = v => (v < 1.05 ? 0 : v < 2.0 ? 1 : 2);
  const TIER_NAMES = ['Лёгкий', 'Средний', 'Сложный'];
  const SKILL_LABELS = v => 'Уровень ' + levelOf(v);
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
    const base = (ageGroup && AGE_GROUPS[ageGroup]) ? AGE_GROUPS[ageGroup].baseSkill : DEFAULT_START_SKILL;
    return { motor: base, neuro: base, read: base, puzzle: base, math: base, musiclab: base, world: base };
  }
  function getSkill(profile, sid) {
    if (!profile || !profile.skill) return DEFAULT_START_SKILL;
    const v = Number(profile.skill[sid]);
    return Number.isFinite(v) ? clamp(v, 0.2, 3.0) : DEFAULT_START_SKILL;
  }
  function recordAttempt(profile, entry) {
    if (!profile) return { prevSkill: DEFAULT_START_SKILL, nextSkill: DEFAULT_START_SKILL, perf: 0.7, prevLevel: levelOf(DEFAULT_START_SKILL), nextLevel: levelOf(DEFAULT_START_SKILL) };
    profile.skill = Object.assign(defaultSkill(), profile.skill || {});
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

    const secHist = profile.history.filter(e => e.sid === sid);
    const isCalib = secHist.length < 3;
    const prevEntry = secHist[secHist.length - 1];
    const streak3 = stars === 3 && mistakes === 0 && prevEntry && prevEntry.stars === 3 && prevEntry.mistakes === 0;

    const prevSkill = getSkill(profile, sid);
    const expected = clamp(0.55 + (prevSkill - diff) * 0.28, 0.15, 0.95);
    let delta;
    if (isCalib) {
      delta = clamp((perf - expected) * 0.65, -0.50, 0.55);
      if (stars === 3 && mistakes === 0) delta = Math.max(delta, 0.50);
      else if (stars === 3) delta = Math.max(delta, 0.34);
      if (stars === 1) delta = Math.min(delta, -0.45);
    } else {
      delta = clamp((perf - expected) * 0.48, -0.28, 0.34);
      if (stars === 3 && mistakes === 0) delta = Math.max(delta, streak3 ? 0.32 : 0.22);
      if (stars === 1 && mistakes >= 4) delta = Math.min(delta, -0.26);
    }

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

    return { prevSkill, nextSkill, perf, prevLevel: levelOf(prevSkill), nextLevel: levelOf(nextSkill) };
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
        level: levelOf(sk),
        pct: Math.round(((sk - 0.2) / 2.8) * 100),
        tier: tierOf(sk),
        label: SKILL_LABELS(sk),
        group: groupOfSkill(sk),
        count: cnt
      };
    });
    const avgLevel = Math.round(sids.reduce((s, id) => s + levelOf(getSkill(profile, id)), 0) / sids.length);

    if (!hist.length) {
      return {
        ready: false,
        count: 0,
        needed: 3,
        confidence: 'none',
        years: null,
        avgLevel,
        group: (profile && AGE_GROUPS[profile.ageGroup] ? profile.ageGroup : '5-6'),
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

    return { ready, count, needed: Math.max(0, 3 - count), confidence, years, avgLevel, group, label, sections };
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
        L.pairs = clamp((L.pairs || 3) + (tier - 1), 2, Math.min(5, (L.set || []).length || 5));
        L.peekMs = [5000, 4800, 4500][tier];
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
      { n: 'Капелька вниз', p: [[.5, .12], [.5, .88]] },
      { n: 'Горка вниз', p: [[.14, .18], [.86, .82]] },
      { n: 'Горка вверх', p: [[.14, .82], [.86, .18]] },
      { n: 'Лёгкая волна', p: fnPts(t => [.1 + .8 * t, .5 + .14 * Math.sin(t * Math.PI * 2)]) },
      { n: 'Прыг-скок', p: [[.1, .65], [.32, .38], [.54, .65], [.76, .38], [.9, .58]] },
      { n: 'Солнышко', p: circPts(.5, .5, .3) },
      { n: 'Радуга', p: fnPts(t => [.5 - .36 * Math.cos(t * Math.PI), .68 - .36 * Math.sin(t * Math.PI)]) },
      { n: 'Улыбка', p: fnPts(t => [.5 - .36 * Math.cos(t * Math.PI), .34 + .36 * Math.sin(t * Math.PI)]) },
      { n: 'Мостик', p: [[.1, .68], [.3, .36], [.7, .36], [.9, .68]] },
      { n: 'Крыша', p: [[.14, .72], [.5, .24], [.86, .72]] },
      { n: 'Галочка', p: [[.16, .48], [.42, .76], [.84, .24]] },
      { n: 'Буква Г', p: [[.3, .86], [.3, .16], [.76, .16]] },
      { n: 'Буква Л', p: [[.2, .86], [.5, .16], [.8, .86]] },
      { n: 'Флажок', p: [[.28, .86], [.28, .18], [.76, .34], [.28, .5]] },
      { n: 'Яичко', p: circPts(.5, .5, .22, .34) }
    ],
    1: [
      { n: 'Речка-волна', p: fnPts(t => [.08 + .84 * t, .5 + .18 * Math.sin(t * Math.PI * 4)]) },
      { n: 'Высокие горки', p: [[.08, .76], [.26, .24], [.44, .76], [.62, .24], [.8, .76], [.92, .4]] },
      { n: 'Окошко', p: [[.2, .2], [.8, .2], [.8, .8], [.2, .8], [.2, .2]] },
      { n: 'Кирпичик', p: [[.1, .3], [.9, .3], [.9, .7], [.1, .7], [.1, .3]] },
      { n: 'Ёлочка', p: [[.5, .12], [.84, .82], [.16, .82], [.5, .12]] },
      { n: 'Ромб', p: [[.5, .12], [.86, .5], [.5, .88], [.14, .5], [.5, .12]] },
      { n: 'Заборчик', p: [[.1, .72], [.1, .3], [.3, .3], [.3, .72], [.5, .72], [.5, .3], [.7, .3], [.7, .72], [.9, .72]] },
      { n: 'Облачко', p: fnPts(t => [.12 + .76 * t, .58 - .2 * Math.abs(Math.sin(t * Math.PI * 4))], 160) },
      { n: 'Змейка', p: fnPts(t => [.5 + .25 * Math.sin(t * Math.PI * 4), .1 + .8 * t]) },
      { n: 'Лесенка', p: [[.12, .84], [.12, .64], [.36, .64], [.36, .44], [.6, .44], [.6, .24], [.86, .24]] },
      { n: 'Корона', p: [[.14, .76], [.14, .3], [.34, .52], [.5, .22], [.66, .52], [.86, .3], [.86, .76], [.14, .76]] },
      { n: 'Кораблик', p: [[.12, .56], [.88, .56], [.74, .8], [.26, .8], [.12, .56]] },
      { n: 'Буква П', p: [[.25, .86], [.25, .16], [.75, .16], [.75, .86]] },
      { n: 'Буква С', p: fnPts(t => { const a = -Math.PI / 4 - t * Math.PI * 1.5; return [.52 + .28 * Math.cos(a), .5 + .34 * Math.sin(a)]; }) },
      { n: 'Цифра 1', p: [[.36, .34], [.54, .14], [.54, .86]] },
      { n: 'Цифра 7', p: [[.24, .18], [.76, .18], [.4, .86]] }
    ],
    2: [
      { n: 'Улитка', p: fnPts(t => { const a = t * Math.PI * 5, r = .4 * (1 - t * .85); return [.5 + r * Math.cos(a), .5 + r * Math.sin(a)]; }, 220) },
      { n: 'Водоворот', p: fnPts(t => { const a = -t * Math.PI * 6, r = .4 * (1 - t * .85); return [.5 + r * Math.cos(a), .5 + r * Math.sin(a)]; }, 260) },
      { n: 'Раскрутка', p: fnPts(t => { const a = t * Math.PI * 4, r = .06 + .34 * t; return [.5 + r * Math.cos(a), .5 + r * Math.sin(a)]; }, 220) },
      { n: 'Восьмёрка', p: fnPts(t => { const a = t * 2 * Math.PI; return [.5 + .38 * Math.sin(a), .5 + .22 * Math.sin(2 * a)]; }, 200) },
      { n: 'Восьмёрка стоит', p: fnPts(t => { const a = t * 2 * Math.PI; return [.5 + .22 * Math.sin(2 * a), .5 + .38 * Math.sin(a)]; }, 200) },
      { n: 'Сердечко', p: fnPts(t => { const a = t * 2 * Math.PI; return [.5 + .022 * 16 * Math.pow(Math.sin(a), 3), .48 - .022 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }, 200) },
      { n: 'Звёздочка', p: [[.5, .1], [.73, .85], [.12, .38], [.88, .38], [.27, .85], [.5, .1]] },
      { n: 'Конверт', p: [[.85, .4], [.85, .85], [.15, .85], [.15, .4], [.85, .4], [.5, .64], [.15, .4]], alts: [
        [[.15, .4], [.15, .85], [.85, .85], [.85, .4], [.15, .4], [.5, .64], [.85, .4]],
        [[.15, .4], [.5, .64], [.85, .4], [.15, .4], [.15, .85], [.85, .85], [.85, .4]],
        [[.15, .4], [.5, .64], [.85, .4], [.85, .85], [.15, .85], [.15, .4], [.85, .4]],
        [[.85, .4], [.5, .64], [.15, .4], [.15, .85], [.85, .85], [.85, .4], [.15, .4]]
      ] },
      { n: 'Молния', p: [[.62, .1], [.3, .54], [.62, .5], [.36, .9]] },
      { n: 'Пружинка', p: fnPts(t => [.16 + .66 * t + .07 * Math.cos(t * Math.PI * 8 + Math.PI), .5 + .15 * Math.sin(t * Math.PI * 8 + Math.PI)], 200) },
      { n: 'Колечки', p: fnPts(t => [.18 + .62 * t + .08 * Math.cos(t * Math.PI * 6 + Math.PI), .5 + .18 * Math.sin(t * Math.PI * 6 + Math.PI)], 200) },
      { n: 'Песочные часы', p: [[.22, .16], [.78, .16], [.22, .84], [.78, .84], [.22, .16]] },
      { n: 'Буква М', p: [[.16, .86], [.22, .16], [.5, .58], [.78, .16], [.84, .86]] },
      { n: 'Буква И', p: [[.25, .16], [.25, .86], [.75, .16], [.75, .86]] },
      { n: 'Буква З', p: fnPts(t => t <= .5 ? (() => { const a = -Math.PI * .78 + (t * 2) * Math.PI * 1.28; return [.46 + .2 * Math.cos(a), .34 + .16 * Math.sin(a)]; })() : (() => { const a = -Math.PI * .5 + ((t - .5) * 2) * Math.PI * 1.28; return [.46 + .23 * Math.cos(a), .68 + .18 * Math.sin(a)]; })(), 160) },
      { n: 'Цифра 2', p: [...fnPts(t => { const a = -Math.PI * .92 + t * Math.PI * 1.1; return [.5 + .23 * Math.cos(a), .32 + .18 * Math.sin(a)]; }, 60), [.26, .84], [.76, .84]] }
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
    { before: 'ДЕТИ ИГРАЮТ В', ans: 'МЯЧ', after: '', bad: ['ШКАФ', 'МОСТ', 'СУП'], pic: '⚽' },
    { before: 'ЛИСА ЖИВЁТ В', ans: 'НОРЕ', after: '', bad: ['НЕБЕ', 'ЧАШКЕ', 'РЕКЕ'], pic: '🦊' },
    { before: 'НА ДЕРЕВЕ ПОСПЕЛО', ans: 'ЯБЛОКО', after: '', bad: ['КОЛЕСО', 'ОДЕЯЛО', 'ОКНО'], pic: '🍎' },
    { before: 'В ДОЖДЬ МЫ БЕРЁМ', ans: 'ЗОНТ', after: '', bad: ['ТОРТ', 'СЫР', 'СТОЛ'], pic: '☂️' },
    { before: 'ЧАЙ НАЛИВАЮТ В', ans: 'ЧАШКУ', after: '', bad: ['ШАПКУ', 'ЛОДКУ', 'СУМКУ'], pic: '🍵' },
    { before: 'РАКЕТА ЛЕТИТ К', ans: 'ЗВЁЗДАМ', after: '', bad: ['ЛУЖАМ', 'ПАРТАМ', 'ТУФЛЯМ'], pic: '🚀' },
    { before: 'ЁЖИК СОБИРАЕТ', ans: 'ЛИСТЬЯ', after: '', bad: ['КАСТРЮЛИ', 'ЛАМПЫ', 'ЗОНТЫ'], pic: '🦔' },
    { before: 'ЛЕТОМ ЯРКО СВЕТИТ', ans: 'СОЛНЦЕ', after: '', bad: ['МЫЛО', 'ВЕДРО', 'СТЕНА'], pic: '☀️' }
  ];
  const READ_BUILD_2 = [['МА', 'МА', '👩'], ['ЛУ', 'НА', '🌙'], ['РЫ', 'БА', '🐟'], ['СО', 'ВА', '🦉'], ['КО', 'ЗА', '🐐'], ['ШУ', 'БА', '🧥'], ['ВО', 'ДА', '💧'], ['ГО', 'РА', '⛰️'], ['РО', 'ЗА', '🌹'], ['ЛИ', 'СА', '🦊'], ['КА', 'ША', '🥣'], ['ТУ', 'ЧА', '☁️']];
  const READ_BUILD_3 = [['КО', 'РО', 'ВА', '🐄'], ['МА', 'ШИ', 'НА', '🚗'], ['СО', 'БА', 'КА', '🐕'], ['РА', 'КЕ', 'ТА', '🚀'], ['БА', 'НА', 'НЫ', '🍌'], ['ДО', 'РО', 'ГА', '🛣️'], ['МО', 'ЛО', 'КО', '🥛'], ['РА', 'ДУ', 'ГА', '🌈']];
  const READ_WORDPIC_1 = [['КОТ', '🐱', ['🐶', '🐟']], ['ДОМ', '🏠', ['🌳', '🚗']], ['СОК', '🧃', ['🍞', '⚽']], ['ЛЕС', '🌲', ['🌊', '🏠']], ['МАК', '🌺', ['🍄', '🐝']], ['СЫР', '🧀', ['🍎', '🥕']], ['МЯЧ', '⚽', ['🚗', '📚']], ['ЖУК', '🪲', ['🦋', '🐟']], ['СУП', '🍲', ['🍦', '🍪']], ['НОС', '👃', ['👂', '👀']]];
  const READ_WORDPIC_2 = [['КОТ СПИТ', '😴🐱', ['🏃🐱', '🍽️🐱']], ['МАМА И Я', '👩👧', ['🐻🦊', '🚗🏠']], ['РЫБА В ВОДЕ', '🐟🌊', ['🐟🍳', '🐦🌳']], ['ДОМ И ЛЕС', '🏠🌲', ['🌊⛵', '🍎🍐']], ['ЛУНА НА НЕБЕ', '🌙✨', ['☀️🌻', '🌧️☂️']], ['ЛИСА ИДЁТ', '🦊🐾', ['🐻💤', '🐸🌊']]];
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
  const HERO_IDS_ALL = ['kolobok', 'fox', 'bear', 'bunny', 'owl', 'hedgehog'];
  function buildProceduralJigScene(rng, li) {
    const skies = ['day', 'dusk', 'night', 'spring'];
    const sky = skies[rInt(rng, skies.length)];
    const charCount = li <= 1 ? 1 + (rng() < 0.35 ? 1 : 0) : (li <= 3 ? 2 : (rng() < 0.5 ? 2 : 3));
    const heroes = seededShuffle(HERO_IDS_ALL, rng).slice(0, charCount);
    const slots = charCount === 1
      ? [[120, 165, 175]]
      : charCount === 2
      ? [[55 + rInt(rng, 25), 165 + rInt(rng, 25), 135], [220 + rInt(rng, 25), 185 + rInt(rng, 25), 125]]
      : [[35, 185, 115], [148, 138, 122], [255, 200, 110]];
    const chars = heroes.map((h, i) => [h, slots[i][0], slots[i][1], slots[i][2]]);
    return { sky, chars, rainbow: (sky === 'day' || sky === 'spring') && rng() < 0.6 };
  }

  /* Проверенные наборы WebP-иконок (все есть в web/art.js) */
  const PATTERN_GROUPS = [
    ['🔴', '🔵', '🟢', '🟡', '🔺', '🟦'],
    ['🍎', '🍐', '🍌', '🍓', '🍇', '🍋'],
    ['🐻', '🦊', '🐰', '🦔', '🦉', '🐱'],
    ['☀️', '🌙', '⭐', '🌸', '🌻', '🍀'],
    ['🚗', '🚌', '🚲', '🚀', '⛵', '🚂'],
    ['⚽', '🏀', '🎈', '🎁', '🔔', '🥁']
  ];
  const PATTERNS_SIMPLE = [['🔴🔵🔴🔵🔴', '🔵', ['🔴', '🟢']], ['🍎🍐🍎🍐🍎', '🍐', ['🍌', '🍎']], ['⭐⭐🌙⭐⭐', '🌙', ['⭐', '☀️']], ['🐻🦊🐻🦊🐻', '🦊', ['🐰', '🐻']], ['🟡🟡🟢🟡🟡', '🟢', ['🟡', '🔴']], ['🌸🍀🌸🍀🌸', '🍀', ['🌸', '🍁']]];
  const PATTERNS_HARD = [['🔺🟦🟡🔺🟦', '🟡', ['🔺', '🟦']], ['🍓🍓🍋🍋🍓🍓', '🍋', ['🍓', '🍏']], ['🐣🐥🐔🐣🐥', '🐔', ['🐣', '🦆']], ['🌑🌓🌕🌑🌓', '🌕', ['🌑', '🌗']], ['🚗🚌🚲🚗🚌', '🚲', ['🚗', '🚂']]];
  function buildProceduralPattern(rng, li, usedSet) {
    const g = PATTERN_GROUPS[rInt(rng, PATTERN_GROUPS.length)];
    const pool = seededShuffle(g, rng);
    const rules = li <= 1
      ? [[0, 1, 0, 1, 0, 1], [0, 0, 1, 0, 0, 1]]
      : li <= 3
      ? [[0, 1, 2, 0, 1, 2], [0, 0, 1, 1, 0, 0, 1], [0, 1, 1, 0, 1, 1]]
      : [[0, 1, 2, 3, 0, 1, 2, 3], [0, 1, 0, 2, 0, 1, 0, 2], [0, 0, 1, 1, 2, 0, 0, 1, 1, 2], [0, 1, 2, 1, 0, 1, 2, 1]];
    for (let attempt = 0; attempt < 8; attempt++) {
      const pat = rules[rInt(rng, rules.length)];
      const seq = pat.slice(0, -1).map(idx => pool[idx % pool.length]).join('');
      const ans = pool[pat[pat.length - 1] % pool.length];
      if (usedSet && usedSet.has(seq) && attempt < 7) continue;
      const decoyCount = li >= 4 ? 3 : 2;
      const bad = pool.filter(x => x !== ans).slice(0, decoyCount);
      if (usedSet) usedSet.add(seq);
      return [seq, ans, bad];
    }
    return PATTERNS_SIMPLE[0];
  }

  const SHADOW_POOL = [
    '🐘', '🦒', '🚲', '🍐', '🦋', '🐢', '🐇', '🦉', '🚗', '🚀', '🌳', '🍄', '🐟', '🦆', '⭐', '🍎', '🐱', '🐻',
    '🦕', '🐳', '🐬', '🐙', '🦀', '🦭', '🐧', '🦩', '🐓', '🐴', '🐮', '🐷', '🐑', '🐐', '🚌', '🚂', '✈️',
    '⛵', '☂️', '🔑', '🎩', '👑', '🥁', '🔔', '🎁', '🎈', '🌙', '🌲'
  ];

  const ODD_TAXONOMY = [
    { id: 'fruit', name: 'фрукты и ягоды', oddText: 'А лишняя — из фруктов и ягод!', near: ['veg', 'sweet'], items: ['🍎', '🍐', '🍌', '🍓', '🍇', '🍋', '🍏', '🫐', '🍉'] },
    { id: 'veg', name: 'овощи', oddText: 'А лишняя — овощ!', near: ['fruit'], items: ['🥕', '🥒', '🍅', '🧅', '🌶️'] },
    { id: 'sweet', name: 'сладости', oddText: 'А лишняя — сладость!', near: ['fruit'], items: ['🍪', '🧁', '🍦', '🍯'] },
    { id: 'transport', name: 'транспорт', oddText: 'А лишняя — транспорт!', near: ['sky_obj'], items: ['🚗', '🚌', '🚲', '🚀', '⛵', '🚂', '✈️'] },
    { id: 'wild', name: 'лесные звери', oddText: 'А лишняя — лесной зверь!', near: ['farm', 'sea'], items: ['🐺', '🦔', '🐿️', '🐻', '🦊', '🐰'] },
    { id: 'farm', name: 'домашние животные', oddText: 'А лишняя — домашнее животное!', near: ['wild', 'bird'], items: ['🐶', '🐱', '🐄', '🐷', '🐑', '🐴', '🐐'] },
    { id: 'sea', name: 'морские жители', oddText: 'А лишняя — морской житель!', near: ['wild', 'bird'], items: ['🐳', '🐬', '🐙', '🐟', '🐠', '🦀', '🦭'] },
    { id: 'bird', name: 'птицы', oddText: 'А лишняя — птица!', near: ['farm', 'sky_obj'], items: ['🦅', '🦉', '🦆', '🐔', '🐧', '🦩', '🐦'] },
    { id: 'clothes', name: 'одежда и обувь', oddText: 'А лишняя — одежда или обувь!', near: ['toys'], items: ['👟', '🧦', '🥾', '🎩', '👑', '🧢', '🧥', '🧤', '🧣'] },
    { id: 'sky_obj', name: 'небо и космос', oddText: 'А лишняя — про небо и космос!', near: ['transport', 'bird'], items: ['☀️', '🌙', '⭐', '🌟', '☁️', '🌈', '🪐', '☄️'] },
    { id: 'toys', name: 'вещи и игрушки', oddText: 'А лишняя — из вещей и игрушек!', near: ['clothes'], items: ['⚽', '🏀', '🎈', '🎁', '🧩', '📚', '✏️', '🥁', '🧸'] }
  ];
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
  function buildProceduralOdd(rng, li) {
    const catA = ODD_TAXONOMY[rInt(rng, ODD_TAXONOMY.length)];
    let catB;
    if (li >= 3 && catA.near && catA.near.length && rng() < 0.65) {
      const nearId = catA.near[rInt(rng, catA.near.length)];
      catB = ODD_TAXONOMY.find(c => c.id === nearId) || ODD_TAXONOMY[0];
    } else {
      const others = ODD_TAXONOMY.filter(c => c.id !== catA.id);
      catB = others[rInt(rng, others.length)];
    }
    const group = seededShuffle(catA.items, rng).slice(0, 3);
    const groupSet = new Set(group);
    const oddPool = catB.items.filter(x => !groupSet.has(x));
    const odd = oddPool.length ? oddPool[rInt(rng, oddPool.length)] : '🚂';
    return [group, odd, `Три картинки — это ${catA.name}. ${catB.oddText}`];
  }

  /* Расширенные банки для Neuro */
  const MEM_CATEGORIES = [
    ['🍓', '🍯', '🍄', '🌰', '🍎', '🥕', '🍐', '🍌'],
    ['🐻', '🦊', '🐰', '🦔', '🐸', '🦉', '🐺', '🐿️'],
    ['🚗', '🚌', '🚲', '🚀', '⛵', '🚂', '✈️'],
    ['🌸', '🌻', '🌷', '🍀', '🌼', '🌹', '🌺', '🌿'],
    ['⚽', '🏀', '🎈', '🎁', '⭐', '🥁', '🔔', '🧩'],
    ['🐳', '🐬', '🐙', '🐟', '🐠', '🦀', '🦭', '🐧'],
    ['🐶', '🐱', '🐄', '🐷', '🐔', '🐑', '🐴', '🐐']
  ];
  const WHACK_SETS_EXT = [
    { target: '🍓', other: ['🐝', '🍄'], label: 'ягодки' },
    { target: '🍎', other: ['🐛', '🍂'], label: 'яблочки' },
    { target: '⭐', other: ['☁️', '⚡'], label: 'звёздочки' },
    { target: '🥕', other: ['🌶️', '🪨'], label: 'морковки' },
    { target: '🦋', other: ['🐝', '🌸'], label: 'бабочек' },
    { target: '🍄', other: ['🍂', '🌰'], label: 'грибочки' },
    { target: '🌸', other: ['🌿', '🍀'], label: 'цветочки' },
    { target: '🐟', other: ['🦀', '🐚'], label: 'рыбок' }
  ];
  const WHACK_MULTI_SETS = [
    { targets: ['🍓', '🍎'], other: ['🐝', '🪨'], label: 'фрукты и ягодки' },
    { targets: ['🦋', '🐝'], other: ['🌸', '🍂'], label: 'насекомых' },
    { targets: ['⭐', '🌙'], other: ['☁️', '💧'], label: 'небесные огни' },
    { targets: ['🥕', '🍅'], other: ['🍪', '🧁'], label: 'овощи' }
  ];

  /* Расширенный словарь слов для Чтения (все иконки проверены в KBArt.META) */
  const READ_WORD_BANK = [
    { word: 'КОТ', pic: '🐱', syls: ['КОТ'], first: 'К' },
    { word: 'ДОМ', pic: '🏠', syls: ['ДОМ'], first: 'Д' },
    { word: 'СЫР', pic: '🧀', syls: ['СЫР'], first: 'С' },
    { word: 'МЯЧ', pic: '⚽', syls: ['МЯЧ'], first: 'М' },
    { word: 'ШАР', pic: '🎈', syls: ['ШАР'], first: 'Ш' },
    { word: 'СОК', pic: '🧃', syls: ['СОК'], first: 'С' },
    { word: 'ЛЕС', pic: '🌲', syls: ['ЛЕС'], first: 'Л' },
    { word: 'МАК', pic: '🌺', syls: ['МАК'], first: 'М' },
    { word: 'ЖУК', pic: '🪲', syls: ['ЖУК'], first: 'Ж' },
    { word: 'СУП', pic: '🍲', syls: ['СУП'], first: 'С' },
    { word: 'НОС', pic: '👃', syls: ['НОС'], first: 'Н' },
    { word: 'ЛУК', pic: '🧅', syls: ['ЛУК'], first: 'Л' },
    { word: 'КИТ', pic: '🐋', syls: ['КИТ'], first: 'К' },
    { word: 'СЛОН', pic: '🐘', syls: ['СЛОН'], first: 'С' },
    { word: 'ВОЛК', pic: '🐺', syls: ['ВОЛК'], first: 'В' },
    { word: 'ТИГР', pic: '🐯', syls: ['ТИГР'], first: 'Т' },
    { word: 'ГРИБ', pic: '🍄', syls: ['ГРИБ'], first: 'Г' },
    { word: 'МОСТ', pic: '🌉', syls: ['МОСТ'], first: 'М' },
    { word: 'СНЕГ', pic: '❄️', syls: ['СНЕГ'], first: 'С' },
    { word: 'ЛУНА', pic: '🌙', syls: ['ЛУ', 'НА'], first: 'Л' },
    { word: 'РЫБА', pic: '🐟', syls: ['РЫ', 'БА'], first: 'Р' },
    { word: 'СОВА', pic: '🦉', syls: ['СО', 'ВА'], first: 'С' },
    { word: 'ЛИСА', pic: '🦊', syls: ['ЛИ', 'СА'], first: 'Л' },
    { word: 'РОЗА', pic: '🌹', syls: ['РО', 'ЗА'], first: 'Р' },
    { word: 'КОЗА', pic: '🐐', syls: ['КО', 'ЗА'], first: 'К' },
    { word: 'УТКА', pic: '🦆', syls: ['УТ', 'КА'], first: 'У' },
    { word: 'МАМА', pic: '👩', syls: ['МА', 'МА'], first: 'М' },
    { word: 'ВОДА', pic: '💧', syls: ['ВО', 'ДА'], first: 'В' },
    { word: 'ГОРА', pic: '⛰️', syls: ['ГО', 'РА'], first: 'Г' },
    { word: 'КАША', pic: '🥣', syls: ['КА', 'ША'], first: 'К' },
    { word: 'ТУЧА', pic: '☁️', syls: ['ТУ', 'ЧА'], first: 'Т' },
    { word: 'КРАБ', pic: '🦀', syls: ['КРАБ'], first: 'К' },
    { word: 'ЗОНТ', pic: '☂️', syls: ['ЗОНТ'], first: 'З' },
    { word: 'КЛЮЧ', pic: '🔑', syls: ['КЛЮЧ'], first: 'К' },
    { word: 'СТУЛ', pic: '🪑', syls: ['СТУЛ'], first: 'С' },
    { word: 'ШУБА', pic: '🧥', syls: ['ШУ', 'БА'], first: 'Ш' },
    { word: 'АРБУЗ', pic: '🍉', syls: ['АР', 'БУЗ'], first: 'А' },
    { word: 'ЁЖИК', pic: '🦔', syls: ['Ё', 'ЖИК'], first: 'Ё' }
  ];

  /* Комбинаторная матрица правда/небылица (100% грамматически верный русский) */
  const TF_FACTS = [
    { subj: 'КОТ', ok: 'ПЬЁТ МОЛОКО', bad: 'ЛЕТАЕТ В НЕБЕ', picOk: '🐱🥛', picBad: '🐱☁️' },
    { subj: 'РЫБА', ok: 'ПЛАВАЕТ В ВОДЕ', bad: 'СПИТ В ГНЕЗДЕ', picOk: '🐟🌊', picBad: '🐟🌳' },
    { subj: 'ПТИЦА', ok: 'ЛЕТАЕТ В НЕБЕ', bad: 'ЕДЕТ НА ПОЕЗДЕ', picOk: '🐦☁️', picBad: '🐦🚂' },
    { subj: 'ЗАЙКА', ok: 'ГРЫЗЁТ МОРКОВКУ', bad: 'ПЛАВАЕТ В МОРЕ', picOk: '🐰🥕', picBad: '🐰🌊' },
    { subj: 'МЕДВЕДЬ', ok: 'ЛЮБИТ МЁД', bad: 'РАСТЁТ НА ЁЛКЕ', picOk: '🐻🍯', picBad: '🐻🌲' },
    { subj: 'СЛОН', ok: 'БОЛЬШОЙ И СИЛЬНЫЙ', bad: 'ЖИВЁТ В ЧАШКЕ', picOk: '🐘', picBad: '🐘🍵' },
    { subj: 'КОРОВА', ok: 'ДАЁТ МОЛОКО', bad: 'ПЛАВАЕТ С КИТАМИ', picOk: '🐄🥛', picBad: '🐄🐳' },
    { subj: 'СОБАКА', ok: 'ВИЛЯЕТ ХВОСТОМ', bad: 'ЦВЕТЁТ НА ГРЯДКЕ', picOk: '🐶', picBad: '🐶🌷' },
    { subj: 'ЛЯГУШКА', ok: 'ПРЫГАЕТ У ВОДЫ', bad: 'ЛЕТИТ К ЗВЁЗДАМ', picOk: '🐸💧', picBad: '🐸🚀' },
    { subj: 'ЁЖИК', ok: 'НОСИТ ИГОЛКИ', bad: 'ВАРИТ СУП', picOk: '🦔', picBad: '🦔🍲' },
    { subj: 'ПЧЕЛА', ok: 'ДЕЛАЕТ МЁД', bad: 'КАТАЕТСЯ НА САНКАХ', picOk: '🐝🍯', picBad: '🐝🛷' },
    { subj: 'УТКА', ok: 'ПЛАВАЕТ В ПРУДУ', bad: 'СПИТ В ЧАЙНИКЕ', picOk: '🦆💧', picBad: '🦆🫖' },
    { subj: 'МЫШКА', ok: 'ЛЮБИТ СЫР', bad: 'ГОНЯЕТСЯ ЗА КОТОМ', picOk: '🐭🧀', picBad: '🐭🐱' },
    { subj: 'СОВА', ok: 'ВИДИТ В ТЕМНОТЕ', bad: 'ЕСТ КАМНИ', picOk: '🦉🌙', picBad: '🦉🪨' },
    { subj: 'ПИНГВИН', ok: 'ЛЮБИТ ХОЛОДНЫЙ ЛЁД', bad: 'СПИТ НА ЯБЛОНЕ', picOk: '🐧🧊', picBad: '🐧🍎' },
    { subj: 'ЛОШАДЬ', ok: 'БЫСТРО СКАЧЕТ', bad: 'КВАКАЕТ В ТРАВЕ', picOk: '🐴', picBad: '🐴🌿' }
  ];

  /* Расширенный банк фраз для fillphrase (32 шт.) */
  const READ_FILLPHRASE_EXT = [
    ...READ_FILLPHRASE,
    { before: 'ЗИМОЙ МЫ ЛЕПИМ', ans: 'СНЕГОВИКА', after: '', bad: ['ПОМИДОР', 'БАНАН', 'КОРАБЛЬ'], pic: '⛄' },
    { before: 'НА ГОЛОВУ НАДЕВАЕМ', ans: 'ШАПКУ', after: '', bad: ['ЧАШКУ', 'ТАРЕЛКУ', 'ЛОЖКУ'], pic: '🧢' },
    { before: 'НОЧЬЮ НА НЕБЕ МЕРЦАЮТ', ans: 'ЗВЁЗДЫ', after: '', bad: ['ГРИБЫ', 'ЛОЖКИ', 'НОСКИ'], pic: '🌟' },
    { before: 'НА ЦВЕТОК СЕЛА', ans: 'БАБОЧКА', after: '', bad: ['МАШИНА', 'КАСТРЮЛЯ', 'ТАРЕЛКА'], pic: '🦋' },
    { before: 'В ОГОРОДЕ РАСТЁТ', ans: 'МОРКОВКА', after: '', bad: ['РАКЕТА', 'ЛАМПА', 'СУМКА'], pic: '🥕' },
    { before: 'В МОРЕ ПЛЫВЁТ БОЛЬШОЙ', ans: 'КИТ', after: '', bad: ['СТОЛ', 'ГРИБ', 'МЯЧ'], pic: '🐋' },
    { before: 'НА НОГИ НАДЕВАЮТ', ans: 'БОТИНКИ', after: '', bad: ['ПОДУШКИ', 'ПИРОЖКИ', 'ШАРЫ'], pic: '🥾' },
    { before: 'В ЛЕСУ КРУЖИТСЯ', ans: 'СНЕЖИНКА', after: '', bad: ['КАСТРЮЛЯ', 'АВТОБУС', 'КНИГА'], pic: '❄️' },
    { before: 'ХЛЕБ ХРАНЯТ В', ans: 'ХЛЕБНИЦЕ', after: '', bad: ['КЛУМБЕ', 'ЛУЖЕ', 'ШАПКЕ'], pic: '🍞' },
    { before: 'ГРИБЫ СОБИРАЮТ В', ans: 'КОРЗИНКУ', after: '', bad: ['ЧАШКУ', 'ШАПКУ', 'ЛОДКУ'], pic: '🧺' },
    { before: 'УТРОМ ЗВЕНИТ', ans: 'БУДИЛЬНИК', after: '', bad: ['ВАЛЕНКИ', 'ОГУРЦЫ', 'ОРЕХИ'], pic: '🔔' },
    { before: 'ДЛЯ СУПА НУЖНА', ans: 'ЛОЖКА', after: '', bad: ['ЛИНЕЙКА', 'ШАПКА', 'КНИЖКА'], pic: '🍲' },
    { before: 'ПО РЕЛЬСАМ ЕДЕТ', ans: 'ПОЕЗД', after: '', bad: ['ЯБЛОКО', 'ШАРФИК', 'ЗОНТИК'], pic: '🚂' },
    { before: 'ЦВЕТЫ ПОЛИВАЮТ ИЗ', ans: 'ЛЕЙКИ', after: '', bad: ['ЧАШКИ', 'КАСТРЮЛИ', 'ШАПКИ'], pic: '🚿' }
  ];

  function traceFamily(p) {
    const n = (p && p.n) || '';
    if (['Улитка', 'Водоворот', 'Раскрутка', 'Волшебная спираль', 'Домик улитки'].includes(n)) return 'spiral';
    if (['Восьмёрка', 'Восьмёрка стоит', 'Ленивая восьмёрка', 'Петли Лиссажу'].includes(n)) return 'eight';
    if (['Лёгкая волна', 'Речка-волна', 'Змейка', 'Волна-змейка', 'Речка', 'Большие волны'].includes(n)) return 'wave';
    if (['Прыг-скок', 'Высокие горки', 'Зубцы гор', 'Маленькие горки'].includes(n)) return 'zigzag';
    if (['Лесенка', 'Лесенка-чудесенка'].includes(n)) return 'steps';
    if (['Заборчик', 'Крепостная стена'].includes(n)) return 'castle';
    if (['Облачко', 'Прыжки зайки'].includes(n)) return 'arch';
    if (['Пружинка', 'Колечки'].includes(n)) return 'loops';
    return n;
  }

  /* ---------- процедурный генератор кривых для «Ловких пальчиков» ---------- */
  function generateProceduralTrace(li, rng, cycle, forcedFam) {
    const families = li <= 1
      ? ['wave', 'zigzag', 'steps']
      : li <= 3
      ? ['wave', 'zigzag', 'steps', 'castle', 'arch']
      : ['wave', 'zigzag', 'steps', 'castle', 'arch', 'spiral', 'lissajous'];
    const fam = forcedFam || families[rInt(rng, families.length)];
    const flip = rng() < 0.5;
    if (fam === 'wave') {
      const freq = 1.5 + Math.min(3, li * 0.5) + (cycle % 2) * 0.5;
      const amp = 0.14 + Math.min(0.14, li * 0.025);
      const pts = fnPts(t => flip
        ? [0.5 + amp * Math.sin(t * Math.PI * 2 * freq), 0.10 + 0.80 * t]
        : [0.09 + 0.82 * t, 0.5 + amp * Math.sin(t * Math.PI * 2 * freq)], 160);
      return { n: 'Волна-змейка', p: pts };
    }
    if (fam === 'zigzag') {
      const peaks = 2 + Math.min(4, Math.floor(li * 0.9) + (cycle % 2));
      const pts = [];
      for (let i = 0; i <= peaks * 2; i++) {
        const u = i / (peaks * 2);
        const y = i % 2 === 0 ? 0.76 : 0.24;
        pts.push(flip ? [y, 0.10 + 0.80 * u] : [0.09 + 0.82 * u, y]);
      }
      return { n: 'Зубцы гор', p: pts };
    }
    if (fam === 'steps') {
      const steps = 2 + Math.min(4, Math.floor(li * 0.85));
      const pts = [];
      for (let i = 0; i < steps; i++) {
        const x0 = 0.12 + (0.76 * i) / steps;
        const x1 = 0.12 + (0.76 * (i + 1)) / steps;
        const y = flip ? (0.20 + (0.60 * i) / steps) : (0.80 - (0.60 * i) / steps);
        pts.push([x0, y], [x1, y]);
      }
      return { n: 'Лесенка-чудесенка', p: pts };
    }
    if (fam === 'castle') {
      const teeth = 2 + Math.min(3, Math.floor(li * 0.6));
      const pts = [];
      for (let i = 0; i < teeth; i++) {
        const x0 = 0.10 + (0.80 * i) / teeth;
        const xm = x0 + 0.40 / teeth;
        const x1 = 0.10 + (0.80 * (i + 1)) / teeth;
        pts.push([x0, 0.72], [x0, 0.28], [xm, 0.28], [xm, 0.72], [x1, 0.72]);
      }
      return { n: 'Крепостная стена', p: pts };
    }
    if (fam === 'arch') {
      const arches = 2 + (li >= 3 ? 1 : 0);
      const pts = fnPts(t => [0.10 + 0.80 * t, 0.72 - 0.36 * Math.abs(Math.sin(t * Math.PI * arches))], 160);
      return { n: 'Прыжки зайки', p: pts };
    }
    if (fam === 'spiral') {
      const turns = 1.8 + Math.min(1.4, li * 0.22 + (cycle % 2) * 0.25);
      const dir = flip ? -1 : 1;
      const pts = fnPts(t => {
        const u = flip ? (1 - t) : t;
        const a = dir * t * Math.PI * 2 * turns;
        const r = 0.06 + 0.34 * u;
        return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)];
      }, 220);
      return { n: 'Волшебная спираль', p: pts };
    }
    // lissajous
    const kx = 2 + (cycle % 2);
    const ky = 3;
    const pts = fnPts(t => {
      const a = t * Math.PI * 2;
      return [0.5 + 0.36 * Math.sin(kx * a), 0.5 + 0.34 * Math.sin(ky * a + 0.3)];
    }, 220);
    return { n: 'Петли Лиссажу', p: pts };
  }

  /* ---------- защита от повторов в сессии, в профиле (localStorage) и внутри одной тропинки ---------- */
  const sessionHistory = {};
  function getCycle(profile, sid) {
    return Math.max(1, Number((profile && profile.genSeed && profile.genSeed[sid]) || 1));
  }
  function sessBucketSet(profile, bucket, create) {
    const pid = (profile && profile.id) ? profile.id : 'default';
    const k = pid + ':' + bucket;
    if (!sessionHistory[k] && create) sessionHistory[k] = new Set();
    return sessionHistory[k] || null;
  }
  function persistedBucketSet(profile, bucket) {
    if (!profile || !profile.recentUsed || !Array.isArray(profile.recentUsed[bucket])) return null;
    return new Set(profile.recentUsed[bucket]);
  }
  function markSessionUsed(profile, L) {
    if (!L || !L._usedKeys || typeof L._usedKeys !== 'object') return;
    if (profile && (!profile.recentUsed || typeof profile.recentUsed !== 'object')) {
      profile.recentUsed = {};
    }
    Object.keys(L._usedKeys).forEach(bucket => {
      const list = L._usedKeys[bucket];
      if (!Array.isArray(list) || !list.length) return;
      const set = sessBucketSet(profile, bucket, true);
      list.forEach(key => set.add(key));
      if (profile && profile.recentUsed) {
        const cur = Array.isArray(profile.recentUsed[bucket]) ? profile.recentUsed[bucket] : [];
        const merged = cur.filter(x => !list.includes(x)).concat(list);
        profile.recentUsed[bucket] = merged.slice(-40);
      }
    });
  }

  /* ---------- процедурный генератор одного занятия (6 уровней «Умная лестница» + циклы) ---------- */
  function generateLesson(sid, skillVal, seed, opts) {
    const rng = mulberry32(seed);
    const sk = clamp(Number(skillVal) || DEFAULT_START_SKILL, 0.2, 3.0);
    const lvl = levelOf(sk);
    const li = lvl - 1; // 0..5
    const tier = tierOf(sk);
    const age = AGE_ORDER[tier];
    const usedKeys = {};
    const preferredType = opts && opts.type;
    const stepIdx = (opts && Number.isInteger(opts.stepIdx)) ? opts.stepIdx : null;
    const profile = opts && opts.profile;
    const cycle = Math.max(1, Number((opts && opts.cycle) || getCycle(profile, sid)) || 1);
    const masterTier = li >= 4 ? Math.min(3, Math.max(0, cycle - 1)) : 0;
    const base = { _diff: +sk.toFixed(2), _skill: +sk.toFixed(2), _tier: tier, _level: lvl, _cycle: cycle, _levelLabel: 'Уровень ' + lvl, _tierLabel: 'Уровень ' + lvl, _seed: seed, _generated: true, _usedKeys: usedKeys, age };

    const pick = arr => arr[rInt(rng, arr.length)];
    const chooseType = list => (preferredType && list.includes(preferredType)) ? preferredType : pick(list);

    function pickFresh(items, count, bucket, keyFn, fallbackItems) {
      const trailUsedMap = opts && opts.used;
      let trailSet = null;
      if (trailUsedMap) {
        if (!trailUsedMap[bucket]) trailUsedMap[bucket] = new Set();
        trailSet = trailUsedMap[bucket];
      }
      const sessSet = (!opts || !opts.ignoreSession) ? sessBucketSet(profile, bucket, false) : null;
      const persSet = (!opts || !opts.ignoreSession) ? persistedBucketSet(profile, bucket) : null;
      const chosen = [];
      const chosenKeys = new Set();

      const addFrom = (pool, skipTrail, skipSess, skipPers) => {
        if (chosen.length >= count || !pool || !pool.length) return;
        const shuf = seededShuffle(pool, rng);
        for (let i = 0; i < shuf.length && chosen.length < count; i++) {
          const item = shuf[i];
          const k = keyFn(item);
          if (chosenKeys.has(k)) continue;
          if (skipTrail && trailSet && trailSet.has(k)) continue;
          if (skipSess && sessSet && sessSet.has(k)) continue;
          if (skipPers && persSet && persSet.has(k)) continue;
          chosen.push(item);
          chosenKeys.add(k);
        }
      };

      // 1. Fresh in trail + session + persisted history
      addFrom(items, true, true, true);
      addFrom(fallbackItems, true, true, true);
      // 2. Fresh in trail + session (allowing older persisted items)
      addFrom(items, true, true, false);
      addFrom(fallbackItems, true, true, false);
      // 3. Fresh in trail only
      addFrom(items, true, false, false);
      addFrom(fallbackItems, true, false, false);
      // 4. Last resort
      addFrom(items, false, false, false);
      addFrom(fallbackItems, false, false, false);

      if (!usedKeys[bucket]) usedKeys[bucket] = [];
      chosenKeys.forEach(k => {
        usedKeys[bucket].push(k);
        if (trailSet) trailSet.add(k);
      });
      return chosen;
    }

    const FINISH_DRAW_BANK = [
      { id: 'sun', short: 'Солнышко', minLvl: 1 },
      { id: 'cloud', short: 'Тучка', minLvl: 1 },
      { id: 'hedgehog', short: 'Ёжик', minLvl: 1 },
      { id: 'house', short: 'Домик', minLvl: 1 },
      { id: 'flower', short: 'Цветочек', minLvl: 1 },
      { id: 'tree', short: 'Дерево', minLvl: 1 },
      { id: 'caterpillar', short: 'Гусеница', minLvl: 1 },
      { id: 'fish', short: 'Рыбка', minLvl: 1 },
      { id: 'rocket', short: 'Ракета', minLvl: 3 },
      { id: 'butterfly', short: 'Бабочка', minLvl: 3 },
      { id: 'train', short: 'Паровозик', minLvl: 3 },
      { id: 'cake', short: 'Тортик', minLvl: 3 },
      { id: 'constellation', short: 'По точкам', minLvl: 3 },
      { id: 'symmetry', short: 'Симметрия', minLvl: 5 }
    ];

    const BIDRAW_BANK = [
      { id: 'tracks', short: 'Дорожки', band: 1 },
      { id: 'roof', short: 'Крыша', band: 1 },
      { id: 'rainbow', short: 'Дуги', band: 1 },
      { id: 'hills', short: 'Горки', band: 1 },
      { id: 'waves', short: 'Волны', band: 2 },
      { id: 'circles', short: 'Солнышки', band: 2 },
      { id: 'butterfly', short: 'Бабочка', band: 2 },
      { id: 'tree', short: 'Ёлочка', band: 2 },
      { id: 'heart', short: 'Сердечко', band: 3 },
      { id: 'diamonds', short: 'Кристаллы', band: 3 },
      { id: 'spirals', short: 'Улитки', band: 3 },
      { id: 'eights', short: 'Восьмёрки', band: 3 }
    ];

    if (sid === 'motor') {
      const mType = preferredType ? preferredType : pick(['trace', 'finishdraw', 'bidraw']);
      if (mType === 'bidraw') {
        const b1 = BIDRAW_BANK.filter(x => x.band === 1);
        const b2 = BIDRAW_BANK.filter(x => x.band === 2);
        const b3 = BIDRAW_BANK.filter(x => x.band === 3);
        let chosen;
        if (li <= 1) {
          chosen = pickFresh(b1, 2, 'motor_bidraw', x => x.id, b2);
        } else if (li <= 3) {
          chosen = pickFresh(b2, 2, 'motor_bidraw', x => x.id, [...b1, ...b3]);
        } else {
          chosen = pickFresh(b3, 3, 'motor_bidraw', x => x.id, b2);
        }
        const titles = ['Рисуем двумя руками', 'Две руки вместе', 'Симметрия двумя руками'];
        const title = li >= 4 ? titles[2] : li >= 2 ? titles[1] : titles[0];
        return Object.assign(base, {
          t: title,
          s: `${chosen.map(x => x.short).join(' · ')} · Ур. ${lvl}`,
          type: 'bidraw',
          shapes: chosen.map(x => x.id),
          tolScale: [1.30, 1.18, 1.06, 0.96, 0.88, 0.82][li],
          hint: 'Поставь два пальчика на зелёные кружки и рисуй двумя руками сразу!'
        });
      }
      if (mType === 'finishdraw') {
        const easyPool = FINISH_DRAW_BANK.filter(x => x.minLvl <= 1);
        const midPool = FINISH_DRAW_BANK.filter(x => x.minLvl <= 3);
        const hardSpecial = FINISH_DRAW_BANK.filter(x => x.id === 'symmetry' || x.id === 'constellation');
        let scenes;
        if (li <= 1) {
          scenes = pickFresh(easyPool, 2, 'motor_fd', x => x.id, midPool);
        } else if (li <= 3) {
          scenes = pickFresh(midPool, 2, 'motor_fd', x => x.id, easyPool);
        } else {
          const first = pickFresh(hardSpecial, 1, 'motor_fd', x => x.id, FINISH_DRAW_BANK);
          const rest = pickFresh(FINISH_DRAW_BANK.filter(x => x.id !== (first[0] && first[0].id)), 1, 'motor_fd', x => x.id, midPool);
          scenes = [...first, ...rest];
        }
        return Object.assign(base, {
          t: li >= 4 ? 'Мастер рисунка' : 'Дорисуй картинку',
          s: `${scenes.map(x => x.short).join(' и ')} · Ур. ${lvl}`,
          type: 'finishdraw',
          scenes: scenes.map(x => x.id),
          hint: 'Нарисуй пальчиком, чего не хватает на картинке, и нажми Готово!'
        });
      }
      const bankIdx = li < 2 ? 0 : li < 4 ? 1 : 2;
      const bank = TRACE_BANK[bankIdx];
      const fallbackBank = bankIdx === 2 ? TRACE_BANK[1] : bankIdx === 1 ? TRACE_BANK[2] : TRACE_BANK[1];
      const count = [2, 2, 3, 3, 4, 4][li];
      const procCount = (li >= 4 || cycle >= 2) ? 2 : 1;
      const handTarget = Math.max(1, count - procCount);
      const handCands = pickFresh(bank, bank.length, 'motor_trace', x => x.n, fallbackBank);
      const usedFams = new Set();
      const famTrailSet = (opts && opts.used) ? (opts.used.motor_trace_fam || (opts.used.motor_trace_fam = new Set())) : null;
      const handPaths = [];
      // Pass 1: prefer families not yet used in this trail or lesson
      for (let hi = 0; hi < handCands.length && handPaths.length < handTarget; hi++) {
        const f = traceFamily(handCands[hi]);
        if (usedFams.has(f) || (famTrailSet && famTrailSet.has(f))) continue;
        usedFams.add(f);
        handPaths.push(handCands[hi]);
      }
      // Pass 2: allow trail-used families, still forbidding duplicates within this lesson
      for (let hi = 0; hi < handCands.length && handPaths.length < handTarget; hi++) {
        const f = traceFamily(handCands[hi]);
        if (usedFams.has(f)) continue;
        usedFams.add(f);
        handPaths.push(handCands[hi]);
      }
      const procBaseFams = li <= 1
        ? ['wave', 'zigzag', 'steps']
        : li <= 3
        ? ['wave', 'zigzag', 'steps', 'castle', 'arch']
        : ['wave', 'zigzag', 'steps', 'castle', 'arch', 'spiral', 'lissajous'];
      const availProcFams = procBaseFams.filter(f => {
        const normF = f === 'lissajous' ? 'eight' : f;
        return !usedFams.has(normF);
      });
      const chosenProcFams = pickFresh(
        availProcFams.length ? availProcFams : procBaseFams,
        count - handPaths.length,
        'motor_proc_fam',
        f => f,
        procBaseFams
      );
      const procPaths = [];
      for (let pi = 0; pi < count - handPaths.length; pi++) {
        const pf = chosenProcFams[pi];
        const normF = pf === 'lissajous' ? 'eight' : pf;
        usedFams.add(normF);
        procPaths.push(generateProceduralTrace(li, mulberry32(seed + (pi + 1) * 3571 + cycle * 19), cycle + pi, pf));
      }
      if (!usedKeys.motor_trace_fam) usedKeys.motor_trace_fam = [];
      usedFams.forEach(f => {
        usedKeys.motor_trace_fam.push(f);
        if (famTrailSet) famTrailSet.add(f);
      });
      const paths = seededShuffle([...handPaths, ...procPaths], rng);
      const titlesByBand = [
        ['Прямые дорожки', 'Весёлые волны', 'Первые кружочки', 'Тропинка малыша', 'Дорожки для зайки', 'Мостик и радуга'],
        ['Тропинка ловкости', 'Фигуры и углы', 'Речка и облачко', 'Заборчик и лесенка', 'Корона и кораблик', 'Пишем по контуру'],
        ['Секретный узор', 'Уроки каллиграфии', 'Спираль и восьмёрка', 'Звезда и молния', 'Хитрые петельки', 'Мастер дорожек']
      ];
      const tPool = titlesByBand[bankIdx];
      const title = pickFresh(tPool, 1, 'motor_title', x => x)[0] || tPool[0];
      return Object.assign(base, {
        t: title,
        s: `${count} ${ruPlural(count, 'дорожка', 'дорожки', 'дорожек')} · Ур. ${lvl}`,
        type: 'trace',
        paths,
        tolScale: [1.38, 1.24, 1.08, 0.96, 0.86, Math.max(0.70, 0.78 - masterTier * 0.03)][li],
        hint: 'Поставь пальчик на зелёный кружок и веди по дорожке!'
      });
    }

    if (sid === 'neuro') {
      const nPools = [
        ['memory', 'whack'],
        ['memory', 'whack', 'bihand'],
        ['memory', 'simon', 'whack', 'bihand', 'mirror'],
        ['memory', 'simon', 'whack', 'bihand', 'mirror'],
        ['memory', 'simon', 'whack', 'bihand', 'mirror'],
        ['memory', 'simon', 'whack', 'bihand', 'mirror']
      ];
      const type = chooseType(nPools[li]);
      if (type === 'memory') {
        const pairs = [2, 3, 3, 4, 4, 5][li];
        let set;
        if (li >= 3) {
          // Сложнее: одна категория похожих картинок
          const cat = MEM_CATEGORIES[(rInt(rng, MEM_CATEGORIES.length) + cycle) % MEM_CATEGORIES.length];
          set = seededShuffle(cat, rng).slice(0, Math.min(cat.length, Math.max(pairs, 6)));
        } else {
          const allFlat = MEM_CATEGORIES.flat();
          set = seededShuffle([...new Set(allFlat)], rng).slice(0, Math.max(pairs, 6));
        }
        return Object.assign(base, {
          t: 'Найди пару', s: `Память · ${pairs} ${ruPlural(pairs, 'пара', 'пары', 'пар')}`, type: 'memory',
          pairs, set, peekMs: [4500, 5000, 4500, 5500, 4800, Math.max(4500, 5800 - masterTier * 300)][li],
          hint: 'Запомни картинки и открой все одинаковые пары!'
        });
      }
      if (type === 'simon') {
        const max = li === 5 && cycle >= 2 ? 7 : [3, 3, 4, 5, 6, 6][li];
        const padCount = li >= 4 ? (li === 5 && cycle >= 2 ? 6 : 5) : 4;
        const stepMs = [850, 780, 720, 660, 600, Math.max(480, 540 - masterTier * 20)][li];
        return Object.assign(base, {
          t: 'Огоньки', s: `До ${max} огоньков · ${padCount} цв.`, type: 'simon', max, padCount, stepMs,
          hint: 'Смотри, какие огоньки зажгутся, и повтори порядок!'
        });
      }
      if (type === 'whack') {
        const goal = [5, 6, 8, 10, 12, 14 + masterTier][li];
        const speed = [2050, 1800, 1550, 1350, 1180, Math.max(880, 1020 - masterTier * 50)][li];
        if (li >= 4 && rng() < 0.65) {
          const wm = pickFresh(WHACK_MULTI_SETS, 1, 'neuro_whack_m', x => x.label)[0] || WHACK_MULTI_SETS[0];
          return Object.assign(base, {
            t: `Лови ${wm.label}`, s: `Цель: ${goal} · 2 вида`, type: 'whack',
            target: wm.targets[0], targets: wm.targets, other: wm.other, label: wm.label, goal, speed,
            hint: 'Лови оба вида картинок! Другие не трогай.'
          });
        }
        const ws = pickFresh(WHACK_SETS_EXT, 1, 'neuro_whack', x => x.label)[0] || WHACK_SETS_EXT[0];
        return Object.assign(base, {
          t: `Лови ${ws.label}`, s: `Цель: ${goal}`, type: 'whack',
          target: ws.target, other: ws.other, label: ws.label, goal, speed,
          hint: `Нажимай только на ${ws.label}! Другие не трогай.`
        });
      }
      if (type === 'bihand') {
        const rounds = [4, 5, 6, 8, 9, 10 + masterTier][li];
        return Object.assign(base, {
          t: 'Две ладошки', s: `${rounds} ${ruPlural(rounds, 'раунд', 'раунда', 'раундов')}`, type: 'bihand',
          rounds, syncMs: [2000, 1750, 1450, 1200, 1000, Math.max(720, 850 - masterTier * 40)][li],
          hint: 'Нажми на оба кружка одновременно — двумя руками!'
        });
      }
      const rows = li >= 4 ? 5 : 4;
      const half = li >= 4 ? 4 : 3;
      const rounds = [2, 2, 2, 3, 3, 4][li];
      const colorCount = li >= 4 ? 2 : 1;
      const axis = (li === 5 && cycle >= 2 && rng() < 0.5) ? 'h' : 'v';
      return Object.assign(base, {
        t: colorCount === 2 ? 'Цветное зеркало' : 'Зеркало',
        s: `${rounds} ${ruPlural(rounds, 'отражение', 'отражения', 'отражений')} · ${rows}×${half * 2}${axis === 'h' ? ' · низ' : ''}`,
        type: 'mirror', rows, half, rounds, colorCount, axis,
        hint: colorCount === 2
          ? 'Закрась клеточки справа тем же цветом, как в зеркале!'
          : (axis === 'h' ? 'Закрась клеточки снизу так, как в зеркале!' : 'Закрась клеточки справа так, как в зеркале.')
      });
    }

    if (sid === 'read') {
      const rPools = [
        ['letters', 'first'],
        ['letters', 'first', 'fusion', 'clapsyll'],
        ['letters', 'fusion', 'syll', 'clapsyll', 'missing', 'wordpic'],
        ['letters', 'fusion', 'syll', 'missing', 'build', 'wordpic', 'lookalike'],
        ['lookalike', 'truefalse', 'missing', 'build', 'wordpic'],
        ['lookalike', 'truefalse', 'fillphrase', 'missing', 'build']
      ];
      const type = preferredType === 'letters' ? 'letters' : chooseType(rPools[li]);
      const lStats = (opts && opts.profile && opts.profile.letterStats) || {};
      const letterPriority = ch => {
        const s = lStats[ch];
        if (!s || (!(s.ok > 0) && !(s.bad > 0))) return 1;
        if (s.bad > s.ok) return 0;
        if (s.ok >= 2 && s.ok >= s.bad * 2) return 3;
        return 2;
      };

      if (type === 'lookalike') {
        const count = [4, 4, 5, 5, 6, 6][li];
        const badCnt = li >= 4 ? 3 : 2;
        const items = pickFresh(READ_LOOKALIKE, count, 'read_look', it => it.word).map(it => ({
          word: it.word, pic: it.pic, bad: seededShuffle(it.bad, rng).slice(0, badCnt)
        }));
        return Object.assign(base, {
          t: 'Ловушка для глаз', s: `${count} ${ruPlural(count, 'слово', 'слова', 'слов')} · читай до конца`, type: 'lookalike', items,
          hint: 'Не торопись! Дочитай каждую букву слова до конца.'
        });
      }
      if (type === 'truefalse') {
        const count = [4, 4, 4, 4, 5, 6][li];
        const comboTrue = TF_FACTS.map(f => ({ text: `${f.subj} ${f.ok}.`, isTrue: true, pic: f.picOk }));
        const comboFalse = TF_FACTS.map(f => ({ text: `${f.subj} ${f.bad}.`, isTrue: false, pic: f.picBad }));
        const allT = [...READ_TRUEFALSE.filter(x => x.isTrue), ...comboTrue];
        const allF = [...READ_TRUEFALSE.filter(x => !x.isTrue), ...comboFalse];
        const half = Math.floor(count / 2);
        const trues = pickFresh(allT, half, 'read_tf', x => x.text);
        const falses = pickFresh(allF, count - half, 'read_tf', x => x.text);
        const items = seededShuffle([...trues, ...falses], rng);
        return Object.assign(base, {
          t: 'Правда или небылица?', s: `${count} ${ruPlural(count, 'фраза', 'фразы', 'фраз')} · читай сам`, type: 'truefalse', items,
          hint: 'Прочитай предложение. Так бывает на самом деле или это шутка?'
        });
      }
      if (type === 'fillphrase') {
        const count = [4, 4, 4, 4, 5, 5][li];
        const badCnt = li >= 4 ? 3 : 2;
        const items = pickFresh(READ_FILLPHRASE_EXT, count, 'read_fill', it => it.before + it.ans).map(it => ({
          before: it.before, ans: it.ans, after: it.after, pic: it.pic,
          bad: seededShuffle(it.bad, rng).slice(0, badCnt)
        }));
        return Object.assign(base, {
          t: 'Допиши фразу', s: `${count} ${ruPlural(count, 'предложение', 'предложения', 'предложений')}`, type: 'fillphrase', items,
          hint: 'Выбери слово, которое подходит по смыслу!'
        });
      }

      if (type === 'letters') {
        const maxStage = [3, 5, READ_LETTERS.length, READ_LETTERS.length, READ_LETTERS.length, READ_LETTERS.length][li];
        const allowed = READ_LETTERS.slice(0, maxStage);
        const scored = allowed.map((g, idx) => ({
          g, idx,
          score: Math.min(...g.intro.map(letterPriority))
        }));
        const bestScore = Math.min(...scored.map(x => x.score));
        const grp = (bestScore <= 1 ? pick(scored.filter(x => x.score === bestScore)).g : pick(allowed));
        const biasedIntro = grp.intro.slice().sort((a, b) => letterPriority(a) - letterPriority(b));
        return Object.assign(base, {
          t: 'Угадай букву', s: biasedIntro.slice(0, 3).join(', '), type: 'letters',
          intro: biasedIntro.slice(0, li <= 1 ? 3 : 4), pool: grp.pool, extra: grp.extra,
          optCount: li >= 4 ? 4 : 3, taskCount: [4, 4, 5, 5, 6, 6][li],
          hint: 'Послушай и найди нужную букву!'
        });
      }
      if (type === 'fusion') {
        const fBand = li <= 1 ? 0 : li <= 2 ? 1 : 2;
        const src = READ_FUSION[fBand] || READ_FUSION[1];
        const fb = fBand === 2 ? READ_FUSION[1] : READ_FUSION[Math.min(2, fBand + 1)];
        const count = [4, 4, 5, 5, 6, 6][li];
        const pairs = pickFresh(src, count, 'read_fusion', pr => pr[0] + pr[1], fb);
        return Object.assign(base, {
          t: 'Поезд слияния', s: `${count} ${ruPlural(count, 'слог', 'слога', 'слогов')} · соедини буквы`, type: 'fusion',
          pairs,
          hint: 'Подвези согласный вагончик к гласной станции — получится слог!'
        });
      }
      if (type === 'missing') {
        const isSpell = li >= 4;
        const count = isSpell ? 4 : (li <= 2 ? 4 : 5);
        const src = isSpell ? READ_MISSING_SPELL : READ_MISSING_GAP;
        const items = pickFresh(src, count, isSpell ? 'read_miss_s' : 'read_miss_g', it => it.word);
        return Object.assign(base, {
          t: isSpell ? 'Слово по буквам' : 'Пропавшая буква',
          s: isSpell ? `${count} ${ruPlural(count, 'слово', 'слова', 'слов')} из букв` : `${count} ${ruPlural(count, 'слово', 'слова', 'слов')} · вставь букву`,
          type: 'missing', mode: isSpell ? 'spell' : 'gap', items,
          hint: isSpell ? 'Нажимай буквы по порядку, чтобы собрать слово!' : 'Какая буква спряталась в слове?'
        });
      }
      if (type === 'clapsyll') {
        const count = [4, 4, 5, 5, 6, 6][li];
        const extraClap = READ_WORD_BANK.filter(w => !READ_CLAP.some(x => x.word === w.word)).map(w => ({ word: w.word, syls: w.syls, pic: w.pic }));
        const combined = [...READ_CLAP, ...extraClap];
        const pool = li <= 1 ? combined.filter(x => x.syls.length <= 2) : combined;
        const items = pickFresh(pool, count, 'read_clap', it => it.word);
        return Object.assign(base, {
          t: 'Сколько слогов?', s: `${count} ${ruPlural(count, 'слово', 'слова', 'слов')} · посчитай слоги`, type: 'clapsyll',
          items,
          hint: 'Посчитай, сколько слогов в слове, и выбери число!'
        });
      }
      if (type === 'syll') {
        const allowedS = li <= 1 ? READ_SYLLS.slice(0, 3) : READ_SYLLS;
        const grp = pickFresh(allowedS, 1, 'read_syll', g => g.intro.join(','))[0] || allowedS[0];
        return Object.assign(base, {
          t: 'Читаем слоги', s: grp.intro.slice(0, 3).join(', '), type: 'syll',
          intro: grp.intro, pool: grp.pool,
          optCount: li >= 4 ? 4 : 3, taskCount: [4, 4, 5, 6, 7, 7][li],
          hint: 'Слушай, как буквы поют вместе, и найди слог!'
        });
      }
      if (type === 'build') {
        const isHard = li >= 4;
        const wordCnt = [3, 4, 4, 4, 5, 5][li];
        const decoyCnt = isHard ? 6 : 4;
        const src = pickFresh(isHard ? READ_BUILD_3 : READ_BUILD_2, wordCnt, 'read_build', w => w.slice(0, -1).join(''), isHard ? READ_BUILD_2 : READ_BUILD_3);
        return Object.assign(base, {
          t: isHard ? 'Длинные слова' : 'Собери слово',
          s: `${src.length} ${ruPlural(src.length, 'слово', 'слова', 'слов')} из слогов`, type: 'build',
          words: src, decoys: seededShuffle(READ_DECOYS, rng).slice(0, decoyCnt),
          hint: 'Собери слово из слогов по порядку!'
        });
      }
      if (type === 'wordpic') {
        const isPhrase = li >= 4;
        const itemCnt = [4, 4, 5, 5, 6, 6][li];
        const bankPics = READ_WORD_BANK.map(w => w.pic);
        const augWP = READ_WORD_BANK.filter(w => !READ_WORDPIC_1.some(x => x[0] === w.word))
          .map(w => [w.word, w.pic, seededShuffle(bankPics.filter(p => p !== w.pic), rng).slice(0, 2)]);
        const wp1 = [...READ_WORDPIC_1, ...augWP];
        const items = pickFresh(isPhrase ? READ_WORDPIC_2 : wp1, itemCnt, 'read_wp', it => it[0], isPhrase ? wp1 : READ_WORDPIC_2);
        return Object.assign(base, {
          t: isPhrase ? 'Читаем фразы' : 'Слово и картинка',
          s: isPhrase ? `${itemCnt} ${ruPlural(itemCnt, 'фраза', 'фразы', 'фраз')}` : `${itemCnt} ${ruPlural(itemCnt, 'слово', 'слова', 'слов')}`,
          type: 'wordpic', small: isPhrase, items,
          hint: 'Прочитай внимательно и выбери подходящую картинку!'
        });
      }
      const firstCnt = [4, 4, 5, 5, 6, 6][li];
      const extraLetters = ['А', 'Б', 'В', 'Г', 'Д', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ш'];
      const augFirst = READ_WORD_BANK.filter(w => !READ_FIRST.some(x => x[0] === w.word))
        .map(w => [w.word, w.pic, w.first, seededShuffle(extraLetters.filter(l => l !== w.first), rng).slice(0, 2)]);
      const allFirst = [...READ_FIRST, ...augFirst];
      const sortedFirst = seededShuffle(allFirst, rng).sort((a, b) => letterPriority(a[2]) - letterPriority(b[2]));
      const items = pickFresh(sortedFirst, firstCnt, 'read_first', it => it[0]).map(([w, pic, l, bad]) => {
        if (li < 4) return [w, pic, l, bad.slice()];
        const avail = extraLetters.filter(ch => ch !== l && !bad.includes(ch));
        const extra = avail.length ? pick(avail) : 'Я';
        return [w, pic, l, [...bad, extra]];
      });
      return Object.assign(base, {
        t: 'Первый звук', s: li >= 4 ? `${firstCnt} ${ruPlural(firstCnt, 'слово', 'слова', 'слов')} · 4 варианта` : `${firstCnt} ${ruPlural(firstCnt, 'слово', 'слова', 'слов')} · с какой буквы?`, type: 'first', items,
        hint: 'Скажи слово медленно. Какой звук первый?'
      });
    }

    if (sid === 'puzzle') {
      const pPools = [
        ['jigsaw', 'shadow'],
        ['jigsaw', 'shadow', 'pattern'],
        ['jigsaw', 'pattern', 'shadow', 'odd'],
        ['jigsaw', 'pattern', 'shadow', 'odd', 'maze'],
        ['jigsaw', 'pattern', 'shadow', 'odd', 'maze'],
        ['jigsaw', 'pattern', 'shadow', 'odd', 'maze']
      ];
      const type = chooseType(pPools[li]);
      if (type === 'jigsaw') {
        const dims = (li === 5 && cycle >= 2)
          ? [4, 4, 0.04]
          : [[2, 2, .45], [2, 2, .36], [2, 3, .26], [3, 3, .18], [3, 3, .12], [3, 4, .08]][li];
        const pieces = dims[0] * dims[1];
        const sc = (cycle >= 2 || rng() < 0.65)
          ? buildProceduralJigScene(rng, li)
          : (pickFresh(JIG_SCENES, 1, 'puzz_jig', x => x.sky + ':' + x.chars.map(c => c[0]).join(','))[0] || JIG_SCENES[0]);
        return Object.assign(base, {
          t: 'Собери пазл', s: `${pieces} ${ruPlural(pieces, 'кусочек', 'кусочка', 'кусочков')}`, type: 'jigsaw',
          r: dims[0], c: dims[1], ghost: dims[2], sc,
          hint: 'Перетащи кусочки на свои места!'
        });
      }
      if (type === 'pattern') {
        const pCnt = [4, 4, 5, 5, 6, 6][li];
        const patUsed = new Set();
        const tasks = [];
        for (let i = 0; i < pCnt; i++) {
          if (i === 0 && cycle === 1 && rng() < 0.4) {
            const src = li >= 4 ? PATTERNS_HARD : PATTERNS_SIMPLE;
            const c = pickFresh(src, 1, 'puzz_pat', t => t[0])[0];
            if (c) { patUsed.add(c[0]); tasks.push(c); continue; }
          }
          tasks.push(buildProceduralPattern(rng, li, patUsed));
        }
        return Object.assign(base, {
          t: li >= 4 ? 'Хитрые узоры' : 'Продолжи узор',
          s: `${tasks.length} ${ruPlural(tasks.length, 'загадка', 'загадки', 'загадок')}`, type: 'pattern', tasks,
          hint: 'Найди, как повторяются картинки, и продолжи ряд!'
        });
      }
      if (type === 'shadow') {
        const sCnt = [4, 4, 5, 5, 6, 6][li];
        const decoyCnt = li <= 1 ? 2 : 3;
        const chosen = pickFresh(SHADOW_POOL, sCnt, 'puzz_sh', a => a);
        const tasks = chosen.map(a => [a, seededShuffle(SHADOW_POOL.filter(x => x !== a), rng).slice(0, decoyCnt)]);
        const rotate = li >= 4;
        return Object.assign(base, {
          t: rotate ? 'Повёрнутая тень' : 'Чья тень?',
          s: li <= 1 ? 'Узнай по силуэту' : `${sCnt} силуэтов · ${decoyCnt + 1} варианта`,
          type: 'shadow', tasks, rotate,
          hint: 'Сравни очертания силуэта с картинками!'
        });
      }
      if (type === 'odd') {
        const oCnt = [4, 4, 5, 5, 6, 6][li];
        const procCnt = Math.max(2, Math.ceil(oCnt * 0.7));
        const curated = pickFresh(ODD_BANK, oCnt - procCnt, 'puzz_odd', t => t[1]);
        const proc = [];
        const usedOdd = new Set(curated.map(x => x[1]));
        for (let i = 0; i < 16 && proc.length < procCnt; i++) {
          const item = buildProceduralOdd(rng, li);
          if (usedOdd.has(item[1])) continue;
          usedOdd.add(item[1]);
          proc.push(item);
        }
        const tasks = seededShuffle([...curated, ...proc], rng);
        return Object.assign(base, {
          t: 'Что лишнее?', s: `${tasks.length} ${ruPlural(tasks.length, 'загадка', 'загадки', 'загадок')}`, type: 'odd', tasks,
          hint: 'Три картинки дружат между собой, а одна лишняя!'
        });
      }
      const n = (li === 5 && cycle >= 2) ? 8 : [4, 4, 5, 5, 6, 7][li];
      const collectStars = li >= 4 ? 2 : 0;
      return Object.assign(base, {
        t: 'Лабиринт', s: `Поле ${n}×${n}${collectStars ? ' · ⭐' : ''}`, type: 'maze', n, collectStars,
        hint: 'Веди Лисичку пальчиком к Колобку!'
      });
    }

    if (sid === 'musiclab') {
      const mPools = [
        ['soundlen', 'pitchcmp'],
        ['soundlen', 'pitchcmp', 'xylorepeat'],
        ['xylorepeat', 'pitchcmp', 'soundlen', 'rhythm'],
        ['xylorepeat', 'pitchcmp', 'soundlen', 'rhythm'],
        ['xylorepeat', 'pitchcmp', 'rhythm', 'soundlen'],
        ['xylorepeat', 'pitchcmp', 'rhythm', 'soundlen']
      ];
      const mType = chooseType(mPools[li]);
      if (mType === 'xylorepeat') {
        const notes = (li === 5 && cycle >= 2) ? 6 : [2, 2, 3, 4, 5, 5][li];
        const poolSize = [4, 4, 5, 6, 7, 7][li];
        const rounds = [3, 3, 4, 4, 4, 5][li];
        return Object.assign(base, {
          t: 'Повтори мелодию', s: `${notes} ${ruPlural(notes, 'нота', 'ноты', 'нот')} · ${rounds} ${ruPlural(rounds, 'раунд', 'раунда', 'раундов')}`,
          type: 'xylorepeat', notes, poolSize, rounds, seed,
          hint: 'Послушай нотки на ксилофоне и повтори их в том же порядке!'
        });
      }
      if (mType === 'pitchcmp') {
        const rounds = [4, 4, 5, 5, 6, 6][li];
        const minSemi = (li === 5 && cycle >= 2) ? 1 : [8, 7, 5, 4, 3, 2][li];
        return Object.assign(base, {
          t: 'Выше или ниже?', s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
          type: 'pitchcmp', rounds, minSemi, seed,
          hint: 'Послушай два звука и выбери: второй выше или ниже?'
        });
      }
      if (mType === 'soundlen') {
        const rounds = [4, 4, 5, 5, 6, 6][li];
        return Object.assign(base, {
          t: 'Длинный и короткий', s: `${rounds} ${ruPlural(rounds, 'звук', 'звука', 'звуков')}`,
          type: 'soundlen', rounds, seed,
          hint: 'Послушай звук: он короткий или длинный?'
        });
      }
      const beats = (li === 5 && cycle >= 2) ? 7 : [3, 3, 4, 4, 5, 6][li];
      const rounds = [3, 3, 3, 3, 4, 4][li];
      return Object.assign(base, {
        t: 'Повтори ритм', s: `${beats} ${ruPlural(beats, 'удар', 'удара', 'ударов')} · ${rounds} ${ruPlural(rounds, 'раунд', 'раунда', 'раундов')}`,
        type: 'rhythm', beats, rounds, seed,
        hint: 'Послушай барабанчик и отстучи такой же ритм!'
      });
    }

    if (sid === 'world') {
      const wPools = [
        ['colors', 'shapes', 'edible'],
        ['colors', 'shapes', 'edible', 'habitat'],
        ['colors', 'shapes', 'seasons', 'edible', 'habitat'],
        ['colors', 'shapes', 'seasons', 'edible', 'habitat'],
        ['colors', 'shapes', 'seasons', 'edible', 'habitat'],
        ['colors', 'shapes', 'seasons', 'edible', 'habitat']
      ];
      const wType = chooseType(wPools[li]);
      const rounds = [4, 4, 5, 5, 6, 6][li];
      const optCount = [3, 3, 3, 3, 4, 4][li];
      if (wType === 'colors') {
        const combo = li >= 4 && (cycle >= 2 || rng() < 0.6);
        const mix = !combo && li >= 2;
        return Object.assign(base, {
          t: combo ? 'Цвет и фигура' : (mix ? 'Смешиваем краски' : 'Цвета вокруг'),
          s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
          type: 'colors', rounds, optCount, mix, combo, seed,
          hint: combo ? 'Найди фигуру нужного цвета и формы!' : (mix ? 'Какой цвет получится?' : 'Найди нужный цвет!')
        });
      }
      if (wType === 'shapes') {
        const cornersMode = li >= 4 && (cycle >= 2 || rng() < 0.55);
        return Object.assign(base, {
          t: cornersMode ? 'Сколько углов?' : 'Фигуры',
          s: `${rounds} ${ruPlural(rounds, 'фигура', 'фигуры', 'фигур')}`,
          type: 'shapes', rounds, optCount, maxShapes: [4, 4, 5, 6, 7, 8][li], cornersMode, seed,
          hint: cornersMode ? 'Сколько углов у этой фигуры?' : 'Найди правильную геометрическую фигуру!'
        });
      }
      if (wType === 'seasons') {
        const sRounds = [4, 4, 4, 4, 5, 5][li];
        return Object.assign(base, {
          t: 'Времена года', s: `${sRounds} ${ruPlural(sRounds, 'загадка', 'загадки', 'загадок')}`,
          type: 'seasons', rounds: sRounds, seed,
          hint: 'Посмотри на картинку и угадай время года!'
        });
      }
      if (wType === 'edible') {
        return Object.assign(base, {
          t: li >= 2 ? 'Съедобное и нет' : 'Что можно съесть?',
          s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
          type: 'edible', rounds, optCount, allowNon: li >= 2, seed,
          hint: li >= 2 ? 'Выбери несъедобное!' : 'Выбери то, что можно съесть!'
        });
      }
      return Object.assign(base, {
        t: 'Кто где живёт?', s: `${rounds} ${ruPlural(rounds, 'задачка', 'задачки', 'задачек')}`,
        type: 'habitat', rounds, optCount, seed,
        hint: 'Выбери, кто живёт в этом месте!'
      });
    }

    // math (default) — 6 smooth levels + cycle 2+ escalation
    const maPools = [
      ['numintro', 'count'],
      ['numintro', 'count', 'compare'],
      ['count', 'compare', 'neighbors', 'compose'],
      ['count', 'compare', 'neighbors', 'compose', 'mathops'],
      ['compare', 'neighbors', 'compose', 'mathops'],
      ['mathops', 'neighbors', 'compose', 'compare']
    ];
    const type = chooseType(maPools[li]);
    const capMax = li === 5 && cycle >= 2 ? Math.min(30, 20 + (cycle - 1) * 5) : 20;
    if (type === 'numintro') {
      const nums = li === 0 ? [1, 2, 3, 4, 5] : (rng() < 0.5 ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10]);
      const isNums = nums[nums.length - 1] >= 10;
      return Object.assign(base, {
        t: `${isNums ? 'Числа' : 'Цифры'} ${nums[0]}–${nums[nums.length - 1]}`, s: 'Учим и находим', type: 'numintro', nums,
        hint: 'Познакомься с цифрами, а потом найди каждую!'
      });
    }
    if (type === 'count') {
      const min = [1, 1, 2, 4, 5, 5][li];
      const max = [5, 5, 8, 10, 10, 10][li];
      const rounds = [4, 4, 5, 5, 6, 6][li];
      return Object.assign(base, {
        t: `Посчитай до ${max}`, s: `${rounds} ${ruPlural(rounds, 'картинка', 'картинки', 'картинок')}`, type: 'count', min, max, rounds,
        hint: max >= 10 ? 'Посчитай картинки по порядку и нажми число!' : 'Посчитай картинки по порядку и нажми цифру!'
      });
    }
    if (type === 'compare') {
      const min = li >= 5 ? 6 : 1;
      const max = [4, 5, 7, 9, 15, capMax][li];
      const rounds = [4, 4, 5, 5, 6, 6][li];
      const numeric = li >= 5;
      const exprCompare = li === 5 && (cycle >= 2 || rng() < 0.55);
      return Object.assign(base, {
        t: exprCompare ? 'Сравни выражения' : (numeric ? 'Сравни числа' : 'Больше или меньше?'),
        s: exprCompare ? `Примеры до ${max}` : `Числа до ${max}`,
        type: 'compare', min, max, rounds, numeric, exprCompare,
        hint: exprCompare
          ? 'Сравни два выражения: больше, меньше или равно?'
          : (numeric ? 'Сравни два числа: больше, меньше или равно?' : 'Сравни две группы: больше, меньше или равно?')
      });
    }
    if (type === 'neighbors') {
      const step = li >= 4 && rng() < 0.5 ? 2 : 1;
      const min = step === 2 ? 2 : (li >= 5 ? 6 : 1);
      const max = [5, 6, 8, 10, 15, capMax][li];
      const rounds = [4, 4, 5, 5, 6, 6][li];
      return Object.assign(base, {
        t: step === 2 ? 'Счёт двойками' : 'Соседи числа',
        s: step === 2 ? `Через два до ${max}` : (min > 1 ? `Ряд ${min}–${max}` : `Ряд до ${max}`),
        type: 'neighbors', min, max, rounds, step,
        hint: step === 2
          ? 'Считай через два! Какое число спряталось?'
          : (max >= 10 ? 'Какое число спряталось на месте вопроса?' : 'Какая цифра спряталась на месте вопроса?')
      });
    }
    if (type === 'compose') {
      if (li >= 5) {
        const targets = seededShuffle(cycle >= 2 ? [12, 15, 16, 18, 20, 22] : [11, 12, 14, 15, 16, 18], rng);
        return Object.assign(base, {
          t: `Состав числа до ${Math.max(...targets)}`, s: `В уме до ${Math.max(...targets)}`, type: 'compose',
          targets, noFrame: true,
          hint: 'Подумай в уме, сколько не хватает до нужного числа!'
        });
      }
      const targets = li <= 1 ? [3, 4, 4, 5] : li === 2 ? [4, 5, 6, 7, 8] : li === 3 ? [5, 6, 7, 8, 9, 10] : [8, 9, 10, 11, 12];
      return Object.assign(base, {
        t: 'Состав числа', s: `До ${Math.max(...targets)}`, type: 'compose',
        targets: seededShuffle(targets, rng), noFrame: li === 4,
        hint: li === 4 ? 'Подумай в уме, сколько не хватает до нужного числа!' : 'Посчитай, сколько пустых клеточек нужно заполнить!'
      });
    }
    const opChoices = li <= 1 ? ['+'] : li <= 3 ? ['+', '-', 'mix'] : (li === 4 ? ['+', '-', 'mix', 'missing'] : ['+', '-', 'mix', 'missing', 'chain']);
    const op = pick(opChoices);
    const minVal = li >= 5 ? 11 : li === 4 ? 5 : li >= 2 ? 3 : 2;
    const maxVal = [5, 5, 8, 10, 15, capMax][li];
    const rounds = [4, 4, 5, 5, 6, 6][li];
    const title = op === '+' ? `Сложение до ${maxVal}`
      : op === '-' ? `Вычитание до ${maxVal}`
      : op === 'missing' ? `Пропущенное число до ${maxVal}`
      : op === 'chain' ? `Цепочки до ${maxVal}`
      : `Задачки до ${maxVal}`;
    const hint = op === '+' ? 'Посчитай, сколько стало вместе!'
      : op === '-' ? 'Посчитай, сколько осталось!'
      : op === 'missing' ? 'Найди пропущенное число!'
      : op === 'chain' ? 'Реши цепочку по порядку!'
      : 'Внимательно смотри на знак: плюс или минус!';
    return Object.assign(base, {
      t: title,
      s: li >= 5 ? `Примеры до ${maxVal}` : `${rounds} ${ruPlural(rounds, 'пример', 'примера', 'примеров')}`,
      type: 'mathops', op, minSum: minVal, maxSum: maxVal, minNum: minVal, maxNum: maxVal, rounds,
      hint
    });
  }

  /* ---------- живая авто-тропинка из 8 шагов («Умная лестница», Вариант Б) ---------- */
  const LEVEL_TYPE_POOLS = {
    motor: {
      1: ['trace', 'finishdraw', 'bidraw'], 2: ['trace', 'finishdraw', 'bidraw'], 3: ['trace', 'finishdraw', 'bidraw'],
      4: ['trace', 'finishdraw', 'bidraw'], 5: ['trace', 'finishdraw', 'bidraw'], 6: ['trace', 'finishdraw', 'bidraw']
    },
    neuro: {
      1: ['memory', 'whack'],
      2: ['memory', 'whack', 'bihand'],
      3: ['memory', 'simon', 'whack', 'bihand', 'mirror'],
      4: ['memory', 'simon', 'whack', 'bihand', 'mirror'],
      5: ['memory', 'simon', 'whack', 'bihand', 'mirror'],
      6: ['memory', 'simon', 'whack', 'bihand', 'mirror']
    },
    read: {
      1: ['letters', 'first'],
      2: ['letters', 'first', 'fusion', 'clapsyll'],
      3: ['letters', 'fusion', 'syll', 'clapsyll', 'missing', 'wordpic'],
      4: ['letters', 'fusion', 'syll', 'missing', 'build', 'wordpic', 'lookalike'],
      5: ['lookalike', 'truefalse', 'missing', 'build', 'wordpic'],
      6: ['lookalike', 'truefalse', 'fillphrase', 'missing', 'build']
    },
    puzzle: {
      1: ['jigsaw', 'shadow'],
      2: ['jigsaw', 'shadow', 'pattern'],
      3: ['jigsaw', 'pattern', 'shadow', 'odd'],
      4: ['jigsaw', 'pattern', 'shadow', 'odd', 'maze'],
      5: ['jigsaw', 'pattern', 'shadow', 'odd', 'maze'],
      6: ['jigsaw', 'pattern', 'shadow', 'odd', 'maze']
    },
    math: {
      1: ['numintro', 'count'],
      2: ['numintro', 'count', 'compare'],
      3: ['count', 'compare', 'neighbors', 'compose'],
      4: ['count', 'compare', 'neighbors', 'compose', 'mathops'],
      5: ['compare', 'neighbors', 'compose', 'mathops'],
      6: ['mathops', 'neighbors', 'compose', 'compare']
    },
    musiclab: {
      1: ['soundlen', 'pitchcmp'],
      2: ['soundlen', 'pitchcmp', 'xylorepeat'],
      3: ['xylorepeat', 'pitchcmp', 'soundlen', 'rhythm'],
      4: ['xylorepeat', 'pitchcmp', 'soundlen', 'rhythm'],
      5: ['xylorepeat', 'pitchcmp', 'rhythm', 'soundlen'],
      6: ['xylorepeat', 'pitchcmp', 'rhythm', 'soundlen']
    },
    world: {
      1: ['colors', 'shapes', 'edible'],
      2: ['colors', 'shapes', 'edible', 'habitat'],
      3: ['colors', 'shapes', 'seasons', 'edible', 'habitat'],
      4: ['colors', 'shapes', 'seasons', 'edible', 'habitat'],
      5: ['colors', 'shapes', 'seasons', 'edible', 'habitat'],
      6: ['colors', 'shapes', 'seasons', 'edible', 'habitat']
    }
  };

  function generateTrail(sid, profile) {
    const baseSeed = ((profile && profile.genSeed && profile.genSeed[sid]) || 1) * 9973 + sid.length * 131 + (sid.charCodeAt(0) * 17);
    const liveSkill = getSkill(profile, sid);
    const savedSteps = (profile && profile.genSteps && profile.genSteps[sid]) || {};
    const gp = (profile && profile.genProgress) || {};
    const secPools = LEVEL_TYPE_POOLS[sid] || LEVEL_TYPE_POOLS.math;
    const count = 8;

    let nextIdx = count;
    for (let i = 0; i < count; i++) {
      if (!(gp[sid + i] > 0)) { nextIdx = i; break; }
    }

    const out = [];
    const trailUsed = {};
    const typeCounts = {};
    const recentTypes = [];
    let prevType = null;
    for (let i = 0; i < count; i++) {
      const done = gp[sid + i] > 0;
      if (done && savedSteps[i]) {
        const snap = savedSteps[i];
        const L = generateLesson(sid, snap.skill, snap.seed, { type: snap.type, stepIdx: i, profile, ignoreSession: true });
        if (L._usedKeys) {
          Object.keys(L._usedKeys).forEach(bk => {
            if (!trailUsed[bk]) trailUsed[bk] = new Set();
            L._usedKeys[bk].forEach(k => trailUsed[bk].add(k));
          });
        }
        L._idx = i;
        prevType = L.type;
        typeCounts[L.type] = (typeCounts[L.type] || 0) + 1;
        recentTypes.push(L.type);
        out.push(L);
        continue;
      }
      const stepRng = mulberry32(baseSeed + (i + 1) * 104729);
      const offset = Math.max(0, i - nextIdx);
      const targetDiff = clamp(liveSkill + offset * 0.08, 0.2, 3.0);
      const pool = (secPools[levelOf(targetDiff)] || secPools[2]).slice();
      let chosenType;
      if (sid === 'motor') {
        const motorCycle = ['trace', 'finishdraw', 'bidraw'];
        const shift = baseSeed % 3;
        chosenType = motorCycle[(i + shift) % 3];
        if (prevType && chosenType === prevType) {
          chosenType = motorCycle[(motorCycle.indexOf(prevType) + 1) % 3];
        }
      } else {
        const win = Math.min(pool.length - 1, pool.length >= 4 ? 3 : 2);
        const recentSlice = win > 0 ? recentTypes.slice(-win) : [];
        let cand = pool.filter(t => !recentSlice.includes(t));
        if (!cand.length) cand = (pool.length > 1 && prevType) ? pool.filter(t => t !== prevType) : pool;
        if (!cand.length) cand = pool;
        const minCount = Math.min(...cand.map(t => typeCounts[t] || 0));
        const balanced = cand.filter(t => (typeCounts[t] || 0) === minCount);
        chosenType = balanced[rInt(stepRng, balanced.length)];
      }
      const lessonSeed = baseSeed + (i + 1) * 7919 + Math.round(targetDiff * 10) * 31;
      const L = generateLesson(sid, targetDiff, lessonSeed, { type: chosenType, stepIdx: i, profile, used: trailUsed });
      L._idx = i;
      prevType = L.type;
      typeCounts[L.type] = (typeCounts[L.type] || 0) + 1;
      recentTypes.push(L.type);
      out.push(L);
    }
    return out;
  }

  global.KBEngine = {
    AGE_GROUPS,
    AGE_ORDER,
    DEFAULT_START_SKILL,
    LEVEL_NAMES,
    levelOf,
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
    generateTrail,
    markSessionUsed
  };
})(window);
