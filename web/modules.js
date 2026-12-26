'use strict';
/* ===================== Новые модули «Школы Колобка» v1.9.0 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file://.
 * Все 5 модулей выключены по умолчанию и включаются в меню «Для взрослых».
 * Экспортирует window.KBModules.
 */
(function (global) {
  let C = null; // runtime context from app.js

  /* ---------- утилиты ---------- */
  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function dateSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }
  function fmtAlt(m) {
    const n = Math.max(0, Math.round(Number(m) || 0));
    if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace('.', ',')} тыс. км`;
    if (n >= 1000) return `${Math.round(n / 1000)} км`;
    return `${n} м`;
  }
  function fmtRuPlural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }

  /* ---------- каталоги ---------- */
  const ROCKET_LAYERS = [
    { id: 'houses',  name: 'Домики и лес',     emoji: '🏡', minFuel: 1,  altM: 120,       sky0: '#64B5F6', sky1: '#C8E6FF' },
    { id: 'clouds',  name: 'Облака и радуга',  emoji: '🌈', minFuel: 3,  altM: 850,       sky0: '#42A5F5', sky1: '#9ED8FF' },
    { id: 'planes',  name: 'Высота самолётов', emoji: '✈️', minFuel: 6,  altM: 10000,     sky0: '#1E88E5', sky1: '#64B5F6' },
    { id: 'strato',  name: 'Стратосфера',      emoji: '🌌', minFuel: 10, altM: 45000,     sky0: '#1A237E', sky1: '#283593' },
    { id: 'orbit',   name: 'Орбита Земли',     emoji: '🛰️', minFuel: 15, altM: 400000,    sky0: '#0B102E', sky1: '#16204A' },
    { id: 'moon',    name: 'Луна',             emoji: '🌕', minFuel: 22, altM: 384000000, sky0: '#06081A', sky1: '#0D1333' },
    { id: 'mars',    name: 'Марс',             emoji: '🔴', minFuel: 30, altM: 780000000, sky0: '#050512', sky1: '#1C0D12' },
    { id: 'saturn',  name: 'Сатурн',           emoji: '🪐', minFuel: 40, altM: 1200000000, sky0: '#04030E', sky1: '#151226' },
    { id: 'galaxy',  name: 'Дальний космос',   emoji: '✨', minFuel: 52, altM: 2500000000, sky0: '#020209', sky1: '#160B29' }
  ];

  const ROCKET_BODIES = [
    { id: 'red',    name: 'Огненная',  main: '#FF5A5F', dark: '#C82D32', stripe: '#FFF3E0', minAlt: 0 },
    { id: 'blue',   name: 'Небесная',  main: '#2596FF', dark: '#1462B8', stripe: '#E3F2FD', minAlt: 0 },
    { id: 'mint',   name: 'Изумруд',   main: '#14C49B', dark: '#0B8A6B', stripe: '#E0F7F2', minAlt: 850 },
    { id: 'violet', name: 'Звёздная',  main: '#7D52FF', dark: '#4B24B8', stripe: '#EDE7FF', minAlt: 10000 },
    { id: 'gold',   name: 'Солнечная', main: '#FFB800', dark: '#CC8A00', stripe: '#FFF8E1', minAlt: 400000 }
  ];
  const ROCKET_WINGS = [
    { id: 'classic', name: 'Классика', minAlt: 0 },
    { id: 'delta',   name: 'Стрела',   minAlt: 0 },
    { id: 'star',    name: 'Крылья',   minAlt: 45000 }
  ];
  const ROCKET_TRAILS = [
    { id: 'fire',    name: 'Огонь',          emoji: '🔥', minAlt: 0 },
    { id: 'rainbow', name: 'Радуга',         emoji: '🌈', minAlt: 850 },
    { id: 'stars',   name: 'Звёздная пыль',  emoji: '✨', minAlt: 45000 }
  ];

  function altForFuel(fuel) {
    const f = Math.max(0, Number(fuel) || 0);
    if (f <= 0) return { altM: 0, layerIdx: -1, layer: null };
    let layerIdx = 0;
    for (let i = 0; i < ROCKET_LAYERS.length; i++) {
      if (f >= ROCKET_LAYERS[i].minFuel) layerIdx = i;
    }
    const cur = ROCKET_LAYERS[layerIdx];
    const next = ROCKET_LAYERS[layerIdx + 1];
    if (!next) {
      return { altM: cur.altM + (f - cur.minFuel) * 50000000, layerIdx, layer: cur };
    }
    const frac = Math.max(0, Math.min(0.96, (f - cur.minFuel) / Math.max(1, next.minFuel - cur.minFuel)));
    const altM = Math.round(cur.altM + (next.altM - cur.altM) * frac * 0.65);
    return { altM, layerIdx, layer: cur };
  }

  const STICKERS = [
    // Лесные друзья
    { id: 'st_cat',    e: '🐱', name: 'Котик',     grp: 'friends' },
    { id: 'st_bear',   e: '🐻', name: 'Мишка',     grp: 'friends' },
    { id: 'st_bunny',  e: '🐰', name: 'Зайка',     grp: 'friends' },
    { id: 'st_fox',    e: '🦊', name: 'Лисичка',   grp: 'friends' },
    { id: 'st_owl',    e: '🦉', name: 'Совушка',   grp: 'friends' },
    { id: 'st_hedge',  e: '🦔', name: 'Ёжик',      grp: 'friends' },
    // Космос
    { id: 'st_rocket', e: '🚀', name: 'Ракета',    grp: 'space' },
    { id: 'st_moon',   e: '🌙', name: 'Луна',      grp: 'space' },
    { id: 'st_star',   e: '⭐', name: 'Звезда',    grp: 'space' },
    { id: 'st_planet', e: '🪐', name: 'Сатурн',    grp: 'space' },
    { id: 'st_comet',  e: '☄️', name: 'Комета',    grp: 'space' },
    { id: 'st_astro',  e: '🧑‍🚀', name: 'Космонавт', grp: 'space' },
    // Природа
    { id: 'st_sun',    e: '☀️', name: 'Солнце',    grp: 'nature' },
    { id: 'st_flower', e: '🌸', name: 'Цветок',    grp: 'nature' },
    { id: 'st_rainb',  e: '🌈', name: 'Радуга',    grp: 'nature' },
    { id: 'st_butter', e: '🦋', name: 'Бабочка',   grp: 'nature' },
    { id: 'st_mush',   e: '🍄', name: 'Грибок',    grp: 'nature' },
    { id: 'st_berry',  e: '🍓', name: 'Ягодка',    grp: 'nature' },
    // Транспорт и сказка
    { id: 'st_ball',   e: '🎈', name: 'Шарик',     grp: 'fun' },
    { id: 'st_train',  e: '🚂', name: 'Паровоз',   grp: 'fun' },
    { id: 'st_ship',   e: '⛵', name: 'Кораблик',  grp: 'fun' },
    { id: 'st_dino',   e: '🦕', name: 'Динозавр',  grp: 'fun' },
    { id: 'st_crown',  e: '👑', name: 'Корона',    grp: 'fun' },
    { id: 'st_gift',   e: '🎁', name: 'Подарок',   grp: 'fun' }
  ];

  const OUTFITS = [
    { id: 'none',       name: 'Без наряда',  minStars: 0,  emoji: '🙂' },
    { id: 'space',      name: 'Скафандр',    minStars: 0,  emoji: '🧑‍🚀' },
    { id: 'crown',      name: 'Корона',      minStars: 0,  emoji: '👑' },
    { id: 'glasses',    name: 'Звездочёт',   minStars: 0,  emoji: '👓' },
    { id: 'bow',        name: 'Бантик',      minStars: 5,  emoji: '🎀' },
    { id: 'cap',        name: 'Кепка',       minStars: 12, emoji: '🧢' },
    { id: 'wreath',     name: 'Венок',       minStars: 20, emoji: '🌸' },
    { id: 'wizard',     name: 'Волшебник',   minStars: 30, emoji: '🧙' }
  ];

  function getOutfitSvg(outfitId) {
    switch (outfitId) {
      case 'space':
        return `<g pointer-events="none">
          <circle cx="60" cy="60" r="49" fill="#BFE8FF" fill-opacity=".18" stroke="#FFFFFF" stroke-width="5"/>
          <circle cx="60" cy="60" r="52" fill="none" stroke="#80BFFF" stroke-width="2" opacity=".7"/>
          <path d="M27 37 Q38 22 57 20" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".65"/>
          <rect x="26" y="99" width="68" height="12" rx="6" fill="#E3EEF9" stroke="#7A94B5" stroke-width="2.5"/>
          <circle cx="44" cy="105" r="2.8" fill="#FF5A5F"/>
          <circle cx="60" cy="105" r="2.8" fill="#14C49B"/>
          <circle cx="76" cy="105" r="2.8" fill="#FFC107"/>
        </g>`;
      case 'crown':
        return `<g pointer-events="none">
          <path d="M35 28 L38 9 L50 21 L60 5 L70 21 L82 9 L85 28 Z" fill="#FFD447" stroke="#A86F00" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="34" y="25" width="52" height="7" rx="3" fill="#FFBB00" stroke="#A86F00" stroke-width="2"/>
          <circle cx="60" cy="17" r="3" fill="#FF4D5E"/>
          <circle cx="44" cy="21" r="2.2" fill="#2596FF"/>
          <circle cx="76" cy="21" r="2.2" fill="#14C49B"/>
        </g>`;
      case 'glasses':
        return `<g pointer-events="none">
          <circle cx="45" cy="57" r="12" fill="#C9EEFF" fill-opacity=".28" stroke="#1E293B" stroke-width="3.2"/>
          <circle cx="75" cy="57" r="12" fill="#C9EEFF" fill-opacity=".28" stroke="#1E293B" stroke-width="3.2"/>
          <path d="M57 57 h6" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M39 52 L44 49" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
          <path d="M69 52 L74 49" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
          <path d="M33 56 L22 52 M87 56 L98 52" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>
        </g>`;
      case 'bow':
        return `<g pointer-events="none" transform="translate(60 22) rotate(-8)">
          <path d="M0 0 C-14 -14 -26 -8 -22 6 C-18 14 -6 10 0 2 Z" fill="#FF5E9C" stroke="#A62156" stroke-width="2.2"/>
          <path d="M0 0 C14 -14 26 -8 22 6 C18 14 6 10 0 2 Z" fill="#FF5E9C" stroke="#A62156" stroke-width="2.2"/>
          <circle cx="0" cy="2" r="5.5" fill="#FF94BE" stroke="#A62156" stroke-width="2"/>
        </g>`;
      case 'cap':
        return `<g pointer-events="none">
          <path d="M26 36 C28 14 92 14 94 36 Z" fill="#2596FF" stroke="#10539C" stroke-width="2.5"/>
          <path d="M24 35 Q60 28 96 35 Q108 38 99 42 Q66 37 24 38 Z" fill="#1878DB" stroke="#10539C" stroke-width="2.2"/>
          <circle cx="60" cy="18" r="4" fill="#FFD447"/>
        </g>`;
      case 'wreath':
        return `<g pointer-events="none">
          <path d="M27 32 Q60 17 93 32" stroke="#3FA65A" stroke-width="5" fill="none" stroke-linecap="round"/>
          ${[[32,30,'#FF6B8A'],[46,23,'#FFD447'],[60,20,'#FFFFFF'],[74,23,'#B07CFF'],[88,30,'#FF9A3D']].map(([x,y,c]) =>
            `<circle cx="${x}" cy="${y}" r="6.5" fill="${c}" stroke="#2E6B3E" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.4" fill="#F2A900"/>`
          ).join('')}
        </g>`;
      case 'wizard':
        return `<g pointer-events="none">
          <ellipse cx="60" cy="30" rx="40" ry="8" fill="#5A35C9" stroke="#2D1573" stroke-width="2.5"/>
          <path d="M35 30 L60 2 L85 30 Z" fill="#6F45E6" stroke="#2D1573" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M40 24 Q60 29 80 24" stroke="#FFD447" stroke-width="4" fill="none"/>
          <circle cx="60" cy="14" r="3" fill="#FFD447"/>
          <circle cx="51" cy="21" r="2" fill="#FFF3B0"/>
        </g>`;
      default:
        return '';
    }
  }

  /* ---------- состояние профиля ---------- */
  function ensureProfileModules(p) {
    if (!p) return null;
    if (!p.rocket || typeof p.rocket !== 'object') {
      p.rocket = {
        fuel: Math.min(C ? C.totalStars(p) : 0, 10),
        maxAltM: 0,
        flights: 0,
        planets: [],
        body: 'red',
        wings: 'classic',
        trail: 'fire',
        inited: true
      };
    }
    if (!Array.isArray(p.rocket.planets)) p.rocket.planets = [];
    if (!p.daily || typeof p.daily !== 'object') {
      p.daily = { dates: [], today: '', doneSteps: [] };
    }
    if (!Array.isArray(p.daily.dates)) p.daily.dates = [];
    if (!Array.isArray(p.daily.doneSteps)) p.daily.doneSteps = [];
    if (!p.stickers || typeof p.stickers !== 'object') {
      p.stickers = {
        unlocked: ['st_cat', 'st_sun', 'st_rocket', 'st_flower'],
        placed: { meadow: [], space: [] }
      };
    }
    if (!Array.isArray(p.stickers.unlocked)) p.stickers.unlocked = ['st_cat', 'st_sun', 'st_rocket', 'st_flower'];
    if (!p.stickers.placed || typeof p.stickers.placed !== 'object') p.stickers.placed = { meadow: [], space: [] };
    if (!Array.isArray(p.stickers.placed.meadow)) p.stickers.placed.meadow = [];
    if (!Array.isArray(p.stickers.placed.space)) p.stickers.placed.space = [];
    if (!p.outfit) p.outfit = 'none';
    return p;
  }

  function unlockNextSticker(p) {
    ensureProfileModules(p);
    const have = new Set(p.stickers.unlocked);
    const next = STICKERS.find(s => !have.has(s.id));
    if (next) {
      p.stickers.unlocked.push(next.id);
      return next;
    }
    return null;
  }

  function onLessonDone(p, info) {
    if (!p || !info) return;
    ensureProfileModules(p);
    const st = Math.max(1, Math.min(3, Number(info.stars) || 1));
    // Всегда наполняем топливный бак (Вариант А) и открываем наклейки
    p.rocket.fuel = Math.min(120, (Number(p.rocket.fuel) || 0) + st);
    unlockNextSticker(p);

    if (info.mode === 'daily' && info.dailyStep != null) {
      const tk = todayKey();
      if (p.daily.today !== tk) {
        p.daily.today = tk;
        p.daily.doneSteps = [];
      }
      if (!p.daily.doneSteps.includes(info.dailyStep)) {
        p.daily.doneSteps.push(info.dailyStep);
      }
      if (p.daily.doneSteps.length >= 3 && !p.daily.dates.includes(tk)) {
        p.daily.dates.push(tk);
        if (p.daily.dates.length > 60) p.daily.dates = p.daily.dates.slice(-60);
        p.rocket.fuel = Math.min(120, (Number(p.rocket.fuel) || 0) + 5);
        p.bankedStars = (Number(p.bankedStars) || 0) + 3;
        unlockNextSticker(p);
      }
    }
  }

  /* ---------- Web Audio синтезатор (ксилофон, барабан, ракета) ---------- */
  let modCtx = null;
  function getAudioCtx() {
    if (!modCtx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      try { modCtx = new AC(); } catch (e) { return null; }
    }
    if (modCtx.state === 'suspended') {
      try { modCtx.resume(); } catch (e) {}
    }
    return modCtx;
  }
  function playNote(freq, dur = 0.28, type = 'triangle', vol = 0.22, delay = 0) {
    if (C && !C.settings.sound) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }
  function playDrum(dur = 0.14, delay = 0) {
    if (C && !C.settings.sound) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, t0);
    osc.frequency.exponentialRampToValueAtTime(52, t0 + dur);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.32, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function startRocketAudio() {
    if (C && !C.settings.sound) return { stop: () => {}, chime: () => {} };
    const ctx = getAudioCtx();
    if (!ctx) return { stop: () => {}, chime: () => {} };
    let stopped = false;
    let src = null, osc = null, gNoise = null, gOsc = null;
    try {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(220, ctx.currentTime);
      flt.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 2.5);
      gNoise = ctx.createGain();
      gNoise.gain.setValueAtTime(0.001, ctx.currentTime);
      gNoise.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.5);
      src.connect(flt); flt.connect(gNoise); gNoise.connect(ctx.destination);
      src.start();

      osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(52, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(92, ctx.currentTime + 3.5);
      gOsc = ctx.createGain();
      gOsc.gain.setValueAtTime(0.001, ctx.currentTime);
      gOsc.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.6);
      osc.connect(gOsc); gOsc.connect(ctx.destination);
      osc.start();
    } catch (e) {}

    return {
      chime(idx) {
        if (stopped) return;
        const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98];
        playNote(notes[idx % notes.length], 0.35, 'triangle', 0.16, 0);
      },
      stop() {
        if (stopped) return;
        stopped = true;
        try {
          if (gNoise && ctx) gNoise.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
          if (gOsc && ctx) gOsc.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
          setTimeout(() => {
            try { if (src) src.stop(); } catch (e) {}
            try { if (osc) osc.stop(); } catch (e) {}
          }, 300);
        } catch (e) {}
      }
    };
  }

  /* ---------- МОДУЛЬ 1: КОСМОДРОМ С РАКЕТОЙ ---------- */
  function openRocketScreen() {
    const p = ensureProfileModules(C.curProfile());
    if (!p) return C.go(C.home);
    let tab = 'launch';
    let rafId = null;
    let rAudio = null;
    let phase = 'idle'; // idle | countdown | flying | done
    let startTs = 0;
    let curAlt = 0;
    let targetInfo = altForFuel(p.rocket.fuel);
    let fuelUsed = 0;
    let reachedLayer = -1;
    let isRecord = false;
    let countVal = 3;
    let countTimer = null;
    let starsBg = [];
    for (let i = 0; i < 90; i++) {
      starsBg.push({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 2.1, tw: Math.random() * 6.28 });
    }
    const heroImg = new Image();
    const rawSvg = (C.CH[p.avatar] ? C.CH[p.avatar].svg : C.CH.kolobok.svg);
    const outfitAdd = (C.settings.featOutfits && p.outfit && p.outfit !== 'none') ? getOutfitSvg(p.outfit) : '';
    const fullSvg = outfitAdd ? rawSvg.replace('</svg>', outfitAdd + '</svg>') : rawSvg;
    heroImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fullSvg);

    const el = C.h(`<div class="screen rocket-screen">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${C.IC.back}</button>
        <h1>Космодром<small>Звёзды с уроков — топливо для ракеты!</small></h1>
        <div class="pill"><span class="st">★</span>${C.totalStars(p)}</div>
      </div>
      <div class="rocket-tabs">
        <button type="button" class="r-tab on" data-tab="launch">🚀 Запуск</button>
        <button type="button" class="r-tab" data-tab="shop">🔧 Мастерская</button>
      </div>
      <div class="scroll rocket-scroll" id="rBody"></div>
    </div>`);
    global.document.getElementById('app').appendChild(el);
    const body = el.querySelector('#rBody');

    let launchResizeFn = null;
    function stopAnim() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (countTimer) { clearInterval(countTimer); countTimer = null; }
      if (rAudio) { rAudio.stop(); rAudio = null; }
      if (launchResizeFn) { global.removeEventListener('resize', launchResizeFn); launchResizeFn = null; }
    }

    function drawRocket(ctx, cx, cy, scale, t, flying) {
      const b = ROCKET_BODIES.find(x => x.id === p.rocket.body) || ROCKET_BODIES[0];
      const wStyle = p.rocket.wings || 'classic';
      const tr = p.rocket.trail || 'fire';
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Trail / flame
      if (flying) {
        const flick = 0.85 + Math.sin(t * 36) * 0.22;
        if (tr === 'rainbow') {
          const cols = ['#FF4D5E', '#FF9F1C', '#FFD447', '#14C49B', '#2596FF', '#7D52FF'];
          cols.forEach((c, i) => {
            ctx.fillStyle = c;
            const ox = (i - 2.5) * 6;
            const h = (58 + (i % 2) * 16) * flick;
            ctx.beginPath();
            ctx.moveTo(ox - 4, 44);
            ctx.lineTo(ox + 4, 44);
            ctx.lineTo(ox, 44 + h);
            ctx.closePath();
            ctx.fill();
          });
        } else if (tr === 'stars') {
          const grad = ctx.createLinearGradient(0, 40, 0, 125 * flick);
          grad.addColorStop(0, '#FFF6B8');
          grad.addColorStop(0.5, '#A78BFA');
          grad.addColorStop(1, 'rgba(125,82,255,0)');
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.moveTo(-16, 44); ctx.quadraticCurveTo(0, 130 * flick, 16, 44); ctx.closePath(); ctx.fill();
          for (let i = 0; i < 6; i++) {
            const sy = 52 + ((t * 140 + i * 23) % 72);
            const sx = Math.sin(t * 9 + i * 2.1) * 18;
            ctx.fillStyle = i % 2 ? '#FFF3A8' : '#7DD3FC';
            ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, 6.28); ctx.fill();
          }
        } else {
          ctx.fillStyle = '#FF5722';
          ctx.beginPath(); ctx.moveTo(-18, 44); ctx.quadraticCurveTo(0, 125 * flick, 18, 44); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#FFD447';
          ctx.beginPath(); ctx.moveTo(-10, 44); ctx.quadraticCurveTo(0, 96 * flick, 10, 44); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#FFFDE7';
          ctx.beginPath(); ctx.moveTo(-5, 44); ctx.quadraticCurveTo(0, 72 * flick, 5, 44); ctx.closePath(); ctx.fill();
        }
      }

      // Wings
      ctx.fillStyle = b.dark;
      if (wStyle === 'delta') {
        ctx.beginPath(); ctx.moveTo(-22, 16); ctx.lineTo(-46, 52); ctx.lineTo(-20, 42); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(22, 16); ctx.lineTo(46, 52); ctx.lineTo(20, 42); ctx.closePath(); ctx.fill();
      } else if (wStyle === 'star') {
        ctx.beginPath(); ctx.moveTo(-20, 6); ctx.quadraticCurveTo(-56, 20, -44, 54); ctx.lineTo(-18, 42); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(20, 6); ctx.quadraticCurveTo(56, 20, 44, 54); ctx.lineTo(18, 42); ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(-22, 20); ctx.lineTo(-40, 46); ctx.lineTo(-22, 42); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(22, 20); ctx.lineTo(40, 46); ctx.lineTo(22, 42); ctx.closePath(); ctx.fill();
      }

      // Nozzle
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.moveTo(-14, 38); ctx.lineTo(14, 38); ctx.lineTo(18, 48); ctx.lineTo(-18, 48); ctx.closePath(); ctx.fill();

      // Body
      ctx.fillStyle = b.main;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(28, -28, 28, 12, 22, 42);
      ctx.lineTo(-22, 42);
      ctx.bezierCurveTo(-28, 12, -28, -28, 0, -56);
      ctx.closePath();
      ctx.fill();

      // Stripe
      ctx.fillStyle = b.stripe;
      ctx.fillRect(-24, 18, 48, 9);

      // Nose cone highlight
      ctx.fillStyle = b.dark;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(13, -43, 18, -32, 19, -24);
      ctx.lineTo(-19, -24);
      ctx.bezierCurveTo(-18, -32, -13, -43, 0, -56);
      ctx.closePath();
      ctx.fill();

      // Porthole with hero
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -2, 15, 0, 6.28);
      ctx.fillStyle = '#DFF5FF';
      ctx.fill();
      ctx.clip();
      if (heroImg.complete && heroImg.naturalWidth > 0) {
        ctx.drawImage(heroImg, -15, -17, 30, 30);
      }
      ctx.restore();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath(); ctx.arc(0, -2, 15, 0, 6.28); ctx.stroke();

      ctx.restore();
    }

    function lerpHex(a, b, t) {
      const pa = [parseInt(a.slice(1,3),16), parseInt(a.slice(3,5),16), parseInt(a.slice(5,7),16)];
      const pb = [parseInt(b.slice(1,3),16), parseInt(b.slice(3,5),16), parseInt(b.slice(5,7),16)];
      const r = Math.round(pa[0] + (pb[0]-pa[0])*t);
      const g = Math.round(pa[1] + (pb[1]-pa[1])*t);
      const bl = Math.round(pa[2] + (pb[2]-pa[2])*t);
      return `rgb(${r},${g},${bl})`;
    }

    function renderLaunchView() {
      const fuel = Math.max(0, Number(p.rocket.fuel) || 0);
      const preview = altForFuel(fuel);
      const pct = Math.min(100, Math.round((fuel / 22) * 100));
      const planetChips = ROCKET_LAYERS.map(l => {
        const got = (p.rocket.maxAltM || 0) >= l.altM;
        return `<span class="r-chip ${got ? 'on' : ''}">${l.emoji} ${l.name}</span>`;
      }).join('');

      body.innerHTML = `
        <div class="rocket-hud">
          <div class="r-fuel">
            <div><small>Топливный бак</small><b>⚡ ${fuel} ${fmtRuPlural(fuel, 'звезда', 'звезды', 'звёзд')}</b></div>
            <div class="r-rec"><small>Рекорд</small><b>${p.rocket.maxAltM ? fmtAlt(p.rocket.maxAltM) : '—'}</b></div>
          </div>
          <div class="bar r-bar"><i style="width:${pct}%"></i></div>
          <p class="r-hint">${fuel > 0 ? `С этим топливом ракета долетит до слоя «${preview.layer.emoji} ${preview.layer.name}» (~${fmtAlt(preview.altM)})!` : 'Бак пуст — пройди занятие, чтобы заправить ракету звёздами!'}</p>
        </div>
        <div class="rocket-stage">
          <canvas id="rCanvas"></canvas>
          <div class="r-alt" id="rAlt">0 м</div>
          <div class="r-layer" id="rLayer">Стартовая площадка</div>
          <div class="r-count" id="rCount" style="display:none">3</div>
          <div class="r-result" id="rResult" style="display:none"></div>
        </div>
        <div class="rocket-actions">
          ${fuel > 0
            ? `<button type="button" class="big-btn" id="btnLaunch" style="--c:#FF6B35;--cd:#D94A17;--fg:#fff;width:100%">🚀 ЗАПУСТИТЬ РАКЕТУ! (⚡ ${fuel})</button>`
            : `<button type="button" class="big-btn" id="btnGoLearn" style="--c:#14C49B;--cd:#0E9B79;--fg:#fff;width:100%">📚 К занятиям за топливом</button>`}
        </div>
        <div class="r-chips">${planetChips}</div>
        <p class="r-note">При запуске сжигается только топливо из бака — общие звёзды профиля навсегда остаются с тобой!</p>
      `;

      const cv = body.querySelector('#rCanvas');
      const ctx = cv.getContext('2d');
      const altEl = body.querySelector('#rAlt');
      const layEl = body.querySelector('#rLayer');
      const cntEl = body.querySelector('#rCount');
      const resEl = body.querySelector('#rResult');

      let W = 320, H = 320, lastProg = 0, lastElapsed = 0;
      function size() {
        if (!cv.isConnected || !cv.parentElement) return;
        const rect = cv.parentElement.getBoundingClientRect();
        W = Math.max(240, Math.round(rect.width));
        H = Math.max(180, Math.min(390, Math.round(rect.height || 260)));
        const dpr = global.devicePixelRatio || 1;
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawScene(lastProg, lastElapsed);
      }

      function drawScene(prog, elapsed) {
        lastProg = prog;
        lastElapsed = elapsed;
        // prog in [0..targetLayerPos], max is ROCKET_LAYERS.length - 1
        const lFloat = Math.max(0, Math.min(ROCKET_LAYERS.length - 1, prog));
        const li = Math.floor(lFloat);
        const lf = lFloat - li;
        const lA = ROCKET_LAYERS[li];
        const lB = ROCKET_LAYERS[Math.min(ROCKET_LAYERS.length - 1, li + 1)];
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, lerpHex(lA.sky0, lB.sky0, lf));
        sky.addColorStop(1, lerpHex(lA.sky1, lB.sky1, lf));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Stars fade in from layer 2.5+
        const starAlpha = Math.max(0, Math.min(1, (lFloat - 2.0) / 1.4));
        if (starAlpha > 0) {
          starsBg.forEach(s => {
            const tw = 0.55 + 0.45 * Math.sin(elapsed * 3.5 + s.tw);
            ctx.fillStyle = `rgba(255,255,255,${(starAlpha * tw).toFixed(2)})`;
            const sy = ((s.y * H + (phase === 'flying' ? elapsed * 90 : 0)) % H);
            ctx.beginPath(); ctx.arc(s.x * W, sy, s.r, 0, 6.28); ctx.fill();
          });
        }

        // Aurora in stratosphere (layer 2.5..4.2)
        const aurAlpha = Math.max(0, 1 - Math.abs(lFloat - 3.2) / 1.1);
        if (aurAlpha > 0.05) {
          ctx.save();
          ctx.globalAlpha = aurAlpha * 0.45;
          const g = ctx.createLinearGradient(0, H * 0.15, W, H * 0.55);
          g.addColorStop(0, '#14C49B'); g.addColorStop(0.5, '#7D52FF'); g.addColorStop(1, '#2596FF');
          ctx.strokeStyle = g; ctx.lineWidth = 28; ctx.lineCap = 'round';
          ctx.beginPath();
          for (let x = -20; x <= W + 20; x += 20) {
            const y = H * 0.34 + Math.sin(x * 0.015 + elapsed * 1.6) * 24;
            x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();
        }

        // Ground & houses at layer < 1.2
        if (lFloat < 1.3) {
          const drop = lFloat * H * 0.95;
          const gy = H - 52 + drop;
          ctx.fillStyle = '#5CC273';
          ctx.fillRect(0, gy, W, H + 40);
          // Launchpad
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(W / 2 - 48, gy - 8, 96, 12);
          // Little houses
          const hx1 = 22, hx2 = W - 76;
          [hx1, hx2].forEach((hx, i) => {
            ctx.fillStyle = i === 0 ? '#FFE0B2' : '#FFF9C4';
            ctx.fillRect(hx, gy - 30, 44, 30);
            ctx.fillStyle = i === 0 ? '#E53935' : '#5E35B1';
            ctx.beginPath(); ctx.moveTo(hx - 6, gy - 30); ctx.lineTo(hx + 22, gy - 54); ctx.lineTo(hx + 50, gy - 30); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#29B6F6';
            ctx.fillRect(hx + 15, gy - 20, 14, 12);
          });
        }

        // Curved Earth horizon in stratosphere/orbit (2.4..5.0)
        if (lFloat >= 2.2 && lFloat <= 5.4) {
          const ey = H + 150 + (lFloat - 3.0) * 180;
          ctx.fillStyle = '#1E88E5';
          ctx.beginPath(); ctx.arc(W / 2, ey, 260, 0, 6.28); ctx.fill();
          ctx.strokeStyle = 'rgba(144,202,249,.6)'; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(W / 2, ey, 264, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        }

        // Fluffy clouds & rainbow (0.3..2.6)
        if (lFloat >= 0.1 && lFloat <= 2.6) {
          const ca = Math.max(0, Math.min(1, 1 - Math.abs(lFloat - 1.2) / 1.3));
          ctx.save(); ctx.globalAlpha = ca * 0.9;
          // Rainbow
          if (lFloat < 1.8) {
            const rbCols = ['#FF4D5E', '#FF9A3D', '#FFD447', '#14C49B', '#2596FF', '#7D52FF'];
            rbCols.forEach((c, i) => {
              ctx.strokeStyle = c; ctx.lineWidth = 5;
              ctx.beginPath(); ctx.arc(W * 0.82, H * 0.72 + (lFloat - 0.8) * 120, 90 - i * 5, Math.PI, Math.PI * 1.75); ctx.stroke();
            });
          }
          // Clouds
          ctx.fillStyle = '#FFFFFF';
          [[0.18, 0.25], [0.76, 0.42], [0.28, 0.72]].forEach(([cx, cy], idx) => {
            const y = ((cy * H + elapsed * (40 + idx * 14) * (phase === 'flying' ? 2.2 : 0.2)) % (H + 80)) - 40;
            const x = cx * W;
            ctx.beginPath(); ctx.arc(x, y, 22, 0, 6.28); ctx.arc(x + 20, y + 4, 18, 0, 6.28); ctx.arc(x - 18, y + 6, 16, 0, 6.28); ctx.fill();
          });
          ctx.restore();
        }

        // Airplane at layer 1.5..2.7
        if (lFloat >= 1.4 && lFloat <= 2.8) {
          const px = ((elapsed * 110) % (W + 100)) - 50;
          ctx.font = '30px sans-serif';
          ctx.fillText('✈️', px, H * 0.34);
        }

        // Satellite & comet at orbit (3.6..5.4)
        if (lFloat >= 3.5 && lFloat <= 5.6) {
          const sx = W * 0.16 + Math.sin(elapsed * 0.9) * 18;
          ctx.font = '28px sans-serif';
          ctx.fillText('🛰️', sx, H * 0.22);
          ctx.fillText('☄️', W - ((elapsed * 130) % (W + 80)), H * 0.16);
        }

        // Moon at layer 4.6..6.1
        if (lFloat >= 4.4 && lFloat <= 6.2) {
          const my = H * 0.22 + (lFloat - 5.0) * 60;
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath(); ctx.arc(W * 0.76, my, 42, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#CBD5E1';
          ctx.beginPath(); ctx.arc(W * 0.72, my - 10, 9, 0, 6.28); ctx.arc(W * 0.80, my + 12, 11, 0, 6.28); ctx.fill();
          if (phase === 'done' && reachedLayer >= 5) {
            ctx.fillStyle = '#FF4D5E';
            ctx.fillRect(W * 0.76, my - 66, 3, 26);
            ctx.fillRect(W * 0.76 + 3, my - 66, 28, 15);
            ctx.fillStyle = '#fff'; ctx.font = 'bold 8px sans-serif';
            ctx.fillText(String(p.name || '').slice(0, 6), W * 0.76 + 5, my - 56);
          }
        }

        // Mars (5.7..7.1), Saturn (6.6..8.2), Galaxy (7.4+)
        if (lFloat >= 5.6 && lFloat <= 7.2) {
          ctx.fillStyle = '#E05A47';
          ctx.beginPath(); ctx.arc(W * 0.22, H * 0.26, 34, 0, 6.28); ctx.fill();
        }
        if (lFloat >= 6.5) {
          ctx.save(); ctx.translate(W * 0.76, H * 0.24);
          ctx.strokeStyle = '#F6D365'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.ellipse(0, 0, 48, 13, -0.25, 0, 6.28); ctx.stroke();
          ctx.fillStyle = '#E9C46A';
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, 6.28); ctx.fill();
          ctx.restore();
        }
        if (lFloat >= 7.3) {
          const gg = ctx.createRadialGradient(W * 0.5, H * 0.22, 4, W * 0.5, H * 0.22, 95);
          gg.addColorStop(0, 'rgba(255,255,255,.75)');
          gg.addColorStop(0.4, 'rgba(167,139,250,.45)');
          gg.addColorStop(1, 'rgba(125,82,255,0)');
          ctx.fillStyle = gg;
          ctx.beginPath(); ctx.arc(W * 0.5, H * 0.22, 95, 0, 6.28); ctx.fill();
        }

        // Rocket position with subtle launch shake
        const shake = phase === 'flying' && elapsed < 1.2 ? Math.sin(elapsed * 90) * 3.5 : 0;
        const ry = phase === 'idle' || phase === 'countdown' ? H - 102 : H * 0.56 + Math.sin(elapsed * 5) * 4;
        drawRocket(ctx, W / 2 + shake, ry, 0.92, elapsed, phase === 'flying');
      }

      const btnLaunch = body.querySelector('#btnLaunch');
      const btnGoLearn = body.querySelector('#btnGoLearn');
      if (btnGoLearn) btnGoLearn.onclick = () => C.go(C.home);
      if (btnLaunch) {
        btnLaunch.onclick = () => {
          if (phase !== 'idle') return;
          fuelUsed = p.rocket.fuel;
          if (fuelUsed < 1) return;
          targetInfo = altForFuel(fuelUsed);
          isRecord = targetInfo.altM > (p.rocket.maxAltM || 0);
          p.rocket.fuel = 0; // Вариант А: сжигается только бак, общие звёзды профиля НЕ уменьшаются!
          p.rocket.flights = (p.rocket.flights || 0) + 1;
          if (isRecord) p.rocket.maxAltM = targetInfo.altM;
          for (let i = 0; i <= targetInfo.layerIdx; i++) {
            const lid = ROCKET_LAYERS[i].id;
            if (!p.rocket.planets.includes(lid)) p.rocket.planets.push(lid);
          }
          C.saveProfiles();

          btnLaunch.disabled = true;
          btnLaunch.textContent = 'Обратный отсчёт…';
          phase = 'countdown';
          countVal = 3;
          cntEl.style.display = 'flex';
          cntEl.textContent = '3';
          playNote(440, 0.16, 'sine', 0.2);
          C.speak('Три!');

          countTimer = setInterval(() => {
            countVal--;
            if (countVal > 0) {
              cntEl.textContent = String(countVal);
              playNote(440 + (3 - countVal) * 110, 0.16, 'sine', 0.2);
              C.speak(countVal === 2 ? 'Два!' : 'Один!');
            } else {
              clearInterval(countTimer); countTimer = null;
              cntEl.textContent = 'ПУСК!';
              C.speak('Пуск!');
              playNote(880, 0.35, 'triangle', 0.26);
              setTimeout(() => { cntEl.style.display = 'none'; }, 550);
              phase = 'flying';
              startTs = performance.now();
              reachedLayer = -1;
              rAudio = startRocketAudio();
              const durMs = Math.max(4800, 3800 + targetInfo.layerIdx * 950);

              function tick(now) {
                const elapsed = (now - startTs) / 1000;
                const u = Math.min(1, (now - startTs) / durMs);
                const ease = 1 - Math.pow(1 - u, 2.2);
                const prog = ease * targetInfo.layerIdx;
                curAlt = Math.round(ease * targetInfo.altM);
                altEl.textContent = fmtAlt(curAlt);
                const curL = Math.floor(prog + 0.05);
                if (curL > reachedLayer && curL < ROCKET_LAYERS.length) {
                  reachedLayer = curL;
                  layEl.textContent = `${ROCKET_LAYERS[curL].emoji} ${ROCKET_LAYERS[curL].name}`;
                  if (rAudio) rAudio.chime(curL);
                }
                drawScene(prog, elapsed);
                if (u < 1) {
                  rafId = requestAnimationFrame(tick);
                } else {
                  phase = 'done';
                  if (rAudio) { rAudio.stop(); rAudio = null; }
                  C.sfx.win();
                  const lay = targetInfo.layer;
                  resEl.style.display = 'flex';
                  resEl.innerHTML = `
                    <div class="r-res-card">
                      <div class="r-res-em">${lay.emoji}</div>
                      <h3>${isRecord ? '🏆 Новый рекорд!' : 'Полёт завершён!'}</h3>
                      <p>Высота: <b>${fmtAlt(targetInfo.altM)}</b><br>Слой: <b>${lay.name}</b></p>
                      <button type="button" class="big-btn" id="rAgain" style="--c:#14C49B;--cd:#0E9B79;--fg:#fff;padding:10px 18px;font-size:15px">Отлично!</button>
                    </div>`;
                  resEl.querySelector('#rAgain').onclick = () => {
                    phase = 'idle';
                    renderLaunchView();
                  };
                  C.speak(isRecord ? 'Ура! Новый рекорд!' : 'Здорово! Отличный полёт!');
                }
              }
              rafId = requestAnimationFrame(tick);
            }
          }, 900);
        };
      }

      if (launchResizeFn) global.removeEventListener('resize', launchResizeFn);
      launchResizeFn = () => { if (cv.isConnected && tab === 'launch') size(); };
      global.addEventListener('resize', launchResizeFn);
      global.requestAnimationFrame(size);
    }

    function renderShopView() {
      const maxAlt = p.rocket.maxAltM || 0;
      const bodyCards = ROCKET_BODIES.map(b => {
        const locked = maxAlt < b.minAlt;
        const on = p.rocket.body === b.id;
        return `<button type="button" class="ws-item ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-body="${b.id}" ${locked ? 'disabled' : ''}>
          <span class="ws-dot" style="background:${b.main};border-color:${b.dark}"></span>
          <b>${b.name}</b><small>${locked ? 'с ' + fmtAlt(b.minAlt) : on ? 'выбрано' : 'открыто'}</small>
        </button>`;
      }).join('');
      const wingCards = ROCKET_WINGS.map(w => {
        const locked = maxAlt < w.minAlt;
        const on = p.rocket.wings === w.id;
        return `<button type="button" class="ws-item ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-wing="${w.id}" ${locked ? 'disabled' : ''}>
          <b>${w.name}</b><small>${locked ? 'с ' + fmtAlt(w.minAlt) : on ? 'выбрано' : 'открыто'}</small>
        </button>`;
      }).join('');
      const trailCards = ROCKET_TRAILS.map(tr => {
        const locked = maxAlt < tr.minAlt;
        const on = p.rocket.trail === tr.id;
        return `<button type="button" class="ws-item ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-trail="${tr.id}" ${locked ? 'disabled' : ''}>
          <span style="font-size:22px">${tr.emoji}</span>
          <b>${tr.name}</b><small>${locked ? 'с ' + fmtAlt(tr.minAlt) : on ? 'выбрано' : 'открыто'}</small>
        </button>`;
      }).join('');

      body.innerHTML = `
        <div class="p-card"><h3>Цвет корпуса</h3><div class="workshop-grid">${bodyCards}</div></div>
        <div class="p-card"><h3>Форма крыльев</h3><div class="workshop-grid">${wingCards}</div></div>
        <div class="p-card"><h3>Звёздный след</h3><div class="workshop-grid">${trailCards}</div></div>
        <div class="p-card" style="text-align:center"><canvas id="wsPrev" width="160" height="170" style="width:160px;height:170px"></canvas></div>
      `;
      const pcv = body.querySelector('#wsPrev');
      const pctx = pcv.getContext('2d');
      function paintPrev() {
        pctx.clearRect(0, 0, 160, 170);
        pctx.fillStyle = '#0B102E';
        pctx.fillRect(0, 0, 160, 170);
        drawRocket(pctx, 80, 74, 0.9, 1.2, true);
      }
      heroImg.addEventListener('load', paintPrev, { once: true });
      paintPrev();

      body.querySelectorAll('[data-body]').forEach(btn => btn.onclick = () => {
        p.rocket.body = btn.dataset.body; C.saveProfiles(); C.sfx.tap(); renderShopView();
      });
      body.querySelectorAll('[data-wing]').forEach(btn => btn.onclick = () => {
        p.rocket.wings = btn.dataset.wing; C.saveProfiles(); C.sfx.tap(); renderShopView();
      });
      body.querySelectorAll('[data-trail]').forEach(btn => btn.onclick = () => {
        p.rocket.trail = btn.dataset.trail; C.saveProfiles(); C.sfx.tap(); renderShopView();
      });
    }

    el.querySelectorAll('.r-tab').forEach(btn => btn.onclick = () => {
      stopAnim();
      phase = 'idle';
      tab = btn.dataset.tab;
      el.querySelectorAll('.r-tab').forEach(x => x.classList.toggle('on', x === btn));
      if (tab === 'launch') renderLaunchView();
      else renderShopView();
    });
    el.querySelector('#bk').onclick = () => { stopAnim(); C.go(C.home); };
    renderLaunchView();
    return stopAnim;
  }

  /* ---------- МОДУЛЬ 2: ПРИКЛЮЧЕНИЕ ДНЯ ---------- */
  function getDailyPlan(p) {
    ensureProfileModules(p);
    const tk = todayKey();
    if (p.daily.today !== tk) {
      p.daily.today = tk;
      p.daily.doneSteps = [];
    }
    const pool = C.activeSections().map(s => s.id);
    const seed = dateSeed(tk + ':' + p.id);
    // Deterministic pick of 3 distinct sections
    const chosen = [];
    let s = seed;
    const avail = pool.slice();
    while (chosen.length < 3 && avail.length) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const idx = s % avail.length;
      chosen.push(avail.splice(idx, 1)[0]);
    }
    return { today: tk, steps: chosen, doneSteps: p.daily.doneSteps, completedToday: p.daily.dates.includes(tk) };
  }

  function openDailyScreen() {
    const p = ensureProfileModules(C.curProfile());
    if (!p) return C.go(C.home);
    const plan = getDailyPlan(p);
    const dayLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const now = new Date();
    const dow = (now.getDay() + 6) % 7; // Mon=0..Sun=6
    const calHtml = dayLabels.map((lbl, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (dow - i));
      const dk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const ok = p.daily.dates.includes(dk);
      const isToday = i === dow;
      return `<div class="d-day ${ok ? 'ok' : ''} ${isToday ? 'today' : ''}"><span>${lbl}</span><b>${ok ? '★' : d.getDate()}</b></div>`;
    }).join('');

    const stepsHtml = plan.steps.map((sid, i) => {
      const sec = C.secById(sid);
      const done = plan.doneSteps.includes(i);
      return `<button type="button" class="d-step ${done ? 'done' : ''}" data-i="${i}" style="--c:${sec.color};--cd:${sec.dark}">
        ${C.chEl(sec.guide, 'd-av')}
        <div class="d-txt"><b>Шаг ${i + 1}: ${C.esc(sec.name)}</b><small>${done ? 'Выполнено!' : '3–4 минуты · нажми, чтобы начать'}</small></div>
        <span class="d-mark">${done ? '✅' : '▶'}</span>
      </button>`;
    }).join('');

    const el = C.h(`<div class="screen">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${C.IC.back}</button>
        <h1>Приключение дня<small>3 коротких задания из разных разделов</small></h1>
      </div>
      <div class="scroll">
        <div class="p-card">
          <h3>Календарь недели</h3>
          <div class="daily-cal">${calHtml}</div>
          <p style="margin:10px 0 0;font-size:13px;color:var(--ink2)">
            ${plan.completedToday ? '🎉 Миссия дня выполнена! Награда получена: +5 топлива в ракету и +3 звезды!' : 'Выполни все 3 шага и получи супер-награду: <b>+5 ⚡ топлива в ракету</b> и новую наклейку!'}
          </p>
        </div>
        <div class="daily-steps">${stepsHtml}</div>
        ${plan.completedToday
          ? `<button type="button" class="big-btn" id="goRocket" style="width:100%;margin-top:12px;--c:#FF6B35;--cd:#D94A17;--fg:#fff">🚀 К запуску ракеты!</button>`
          : `<button type="button" class="big-btn" id="startNext" style="width:100%;margin-top:12px;--c:#14C49B;--cd:#0E9B79;--fg:#fff">▶ Продолжить приключение</button>`}
      </div>
    </div>`);
    global.document.getElementById('app').appendChild(el);

    function startStep(i) {
      const sid = plan.steps[i];
      C.sfx.tap();
      C.go(C.lesson, sid, -1, {
        mode: 'daily',
        dailyStep: i,
        onDailyDone: () => C.go(openDailyScreen)
      });
    }
    el.querySelectorAll('.d-step').forEach(b => b.onclick = () => startStep(+b.dataset.i));
    const nxt = el.querySelector('#startNext');
    if (nxt) nxt.onclick = () => {
      const idx = plan.steps.findIndex((_, i) => !plan.doneSteps.includes(i));
      startStep(idx >= 0 ? idx : 0);
    };
    const gr = el.querySelector('#goRocket');
    if (gr) gr.onclick = () => C.go(openRocketScreen);
    el.querySelector('#bk').onclick = () => C.go(C.home);
  }

  /* ---------- МОДУЛЬ 3: ЖИВОЙ АЛЬБОМ НАКЛЕЕК ---------- */
  function sceneBgSvg(kind) {
    if (kind === 'space') {
      return `<svg viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id="spg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1033"/><stop offset="1" stop-color="#221754"/></linearGradient></defs>
        <rect width="600" height="400" fill="url(#spg)"/>
        <circle cx="90" cy="80" r="34" fill="#FDE68A"/><circle cx="104" cy="70" r="28" fill="#0A1033"/>
        <circle cx="490" cy="110" r="46" fill="#3B82F6"/><path d="M465 95 q25 18 45 -5 q-5 35 -35 30 z" fill="#22C55E" opacity=".7"/>
        ${[[40,180],[180,60],[260,120],[340,55],[420,160],[540,220],[130,260],[310,210],[220,300],[460,290]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3===0?3:1.8}" fill="#fff" opacity=".85"/>`).join('')}
        <ellipse cx="300" cy="400" rx="340" ry="70" fill="#475569"/>
        <ellipse cx="300" cy="395" rx="280" ry="45" fill="#64748B"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="mdg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD4FF"/><stop offset="1" stop-color="#E7F7FF"/></linearGradient></defs>
      <rect width="600" height="400" fill="url(#mdg)"/>
      <circle cx="510" cy="70" r="42" fill="#FFD447"/>
      <ellipse cx="140" cy="80" rx="52" ry="18" fill="#fff" opacity=".88"/><ellipse cx="170" cy="74" rx="32" ry="16" fill="#fff" opacity=".88"/>
      <ellipse cx="360" cy="60" rx="44" ry="14" fill="#fff" opacity=".78"/>
      <path d="M0 250 Q160 190 320 250 T600 230 V400 H0 Z" fill="#7BD389"/>
      <path d="M0 300 Q200 250 380 305 T600 285 V400 H0 Z" fill="#5CC273"/>
      <rect x="64" y="190" width="16" height="58" fill="#8B5A2B"/><circle cx="72" cy="175" r="36" fill="#3FA65A"/>
      <rect x="498" y="210" width="14" height="48" fill="#8B5A2B"/><path d="M505 130 L542 220 H468 Z" fill="#2E8F4A"/>
    </svg>`;
  }

  function openStickerScreen() {
    const p = ensureProfileModules(C.curProfile());
    if (!p) return C.go(C.home);
    let scene = 'meadow';
    let selUid = null;
    let uidSeq = Date.now();

    const el = C.h(`<div class="screen">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${C.IC.back}</button>
        <h1>Альбом наклеек<small>Открыто: ${p.stickers.unlocked.length} из ${STICKERS.length}</small></h1>
        <button type="button" class="icon-btn sm-bar" id="stClear" title="Очистить сцену" aria-label="Очистить">🗑</button>
      </div>
      <div class="rocket-tabs">
        <button type="button" class="r-tab on" data-sc="meadow">🌿 Поляна</button>
        <button type="button" class="r-tab" data-sc="space">🌌 Космос</button>
      </div>
      <div class="sticker-wrap">
        <div class="sticker-stage" id="stStage"></div>
        <div class="sticker-ctrl" id="stCtrl" style="display:none">
          <button type="button" class="sc-btn" id="scMinus">➖</button>
          <button type="button" class="sc-btn" id="scPlus">➕</button>
          <button type="button" class="sc-btn del" id="scDel">🗑</button>
        </div>
        <div class="sticker-tray" id="stTray"></div>
      </div>
    </div>`);
    global.document.getElementById('app').appendChild(el);
    const stage = el.querySelector('#stStage');
    const ctrl = el.querySelector('#stCtrl');
    const tray = el.querySelector('#stTray');

    function renderStage() {
      const placed = p.stickers.placed[scene] || [];
      stage.innerHTML = `<div class="st-bg">${sceneBgSvg(scene)}</div>` +
        placed.map(it => {
          const st = STICKERS.find(s => s.id === it.id);
          if (!st) return '';
          const sz = it.s || 1.0;
          return `<div class="st-item ${selUid === it.u ? 'sel' : ''}" data-u="${it.u}" style="left:${it.x}%;top:${it.y}%;font-size:${Math.round(42 * sz)}px">${st.e}</div>`;
        }).join('');
      ctrl.style.display = selUid ? 'flex' : 'none';

      stage.querySelectorAll('.st-item').forEach(node => {
        const u = +node.dataset.u;
        let dragId = null;
        node.addEventListener('pointerdown', ev => {
          ev.stopPropagation();
          selUid = u;
          dragId = ev.pointerId;
          try { node.setPointerCapture(ev.pointerId); } catch (e) {}
          stage.querySelectorAll('.st-item').forEach(x => x.classList.toggle('sel', x === node));
          ctrl.style.display = 'flex';
        });
        node.addEventListener('pointermove', ev => {
          if (ev.pointerId !== dragId) return;
          const r = stage.getBoundingClientRect();
          const x = Math.max(6, Math.min(94, ((ev.clientX - r.left) / r.width) * 100));
          const y = Math.max(10, Math.min(90, ((ev.clientY - r.top) / r.height) * 100));
          node.style.left = x + '%';
          node.style.top = y + '%';
          const item = (p.stickers.placed[scene] || []).find(it => it.u === u);
          if (item) { item.x = Math.round(x * 10) / 10; item.y = Math.round(y * 10) / 10; }
        });
        const end = ev => {
          if (ev.pointerId !== dragId) return;
          dragId = null;
          C.saveProfiles();
        };
        node.addEventListener('pointerup', end);
        node.addEventListener('pointercancel', end);
      });
    }

    function renderTray() {
      const unlocked = new Set(p.stickers.unlocked);
      tray.innerHTML = STICKERS.map(st => {
        const ok = unlocked.has(st.id);
        return `<button type="button" class="st-pick ${ok ? '' : 'locked'}" data-sid="${st.id}" ${ok ? '' : 'disabled'} title="${C.esc(st.name)}">
          <span>${ok ? st.e : '🔒'}</span>
        </button>`;
      }).join('');
      tray.querySelectorAll('[data-sid]').forEach(btn => btn.onclick = () => {
        const id = btn.dataset.sid;
        const u = ++uidSeq;
        p.stickers.placed[scene].push({ u, id, x: 30 + Math.random() * 40, y: 30 + Math.random() * 40, s: 1.0 });
        selUid = u;
        C.sfx.ok();
        C.saveProfiles();
        renderStage();
      });
    }

    stage.addEventListener('pointerdown', () => {
      if (selUid) { selUid = null; renderStage(); }
    });
    el.querySelector('#scMinus').onclick = () => {
      const it = p.stickers.placed[scene].find(x => x.u === selUid);
      if (it) { it.s = Math.max(0.6, +(Number(it.s || 1) - 0.2).toFixed(1)); C.saveProfiles(); renderStage(); }
    };
    el.querySelector('#scPlus').onclick = () => {
      const it = p.stickers.placed[scene].find(x => x.u === selUid);
      if (it) { it.s = Math.min(2.0, +(Number(it.s || 1) + 0.2).toFixed(1)); C.saveProfiles(); renderStage(); }
    };
    el.querySelector('#scDel').onclick = () => {
      p.stickers.placed[scene] = p.stickers.placed[scene].filter(x => x.u !== selUid);
      selUid = null; C.sfx.tap(); C.saveProfiles(); renderStage();
    };
    el.querySelector('#stClear').onclick = () => {
      if (!p.stickers.placed[scene].length) return;
      p.stickers.placed[scene] = []; selUid = null; C.sfx.tap(); C.saveProfiles(); renderStage();
    };
    el.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => {
      scene = b.dataset.sc; selUid = null;
      el.querySelectorAll('[data-sc]').forEach(x => x.classList.toggle('on', x === b));
      renderStage();
    });
    el.querySelector('#bk').onclick = () => C.go(C.home);
    renderTray();
    renderStage();
  }

  /* ---------- МОДУЛЬ 5: ГАРДЕРОБ, КАРТА НАВЫКОВ, ПЕРЕНОС ПРОФИЛЕЙ ---------- */
  function openWardrobeScreen() {
    const p = ensureProfileModules(C.curProfile());
    if (!p) return C.go(C.home);
    const stars = C.totalStars(p);

    const el = C.h(`<div class="screen">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${C.IC.back}</button>
        <h1>Гардероб<small>Укрась своего героя!</small></h1>
        <div class="pill"><span class="st">★</span>${stars}</div>
      </div>
      <div class="scroll">
        <div class="p-card" style="text-align:center">
          <div id="wPrev" class="wardrobe-prev">${C.chEl(p.avatar, 'w-av', p.outfit)}</div>
          <p style="margin:6px 0 0;font-weight:800">${C.esc(p.name)}</p>
        </div>
        <div class="wardrobe-grid" id="wGrid"></div>
      </div>
    </div>`);
    global.document.getElementById('app').appendChild(el);
    const grid = el.querySelector('#wGrid');
    const prev = el.querySelector('#wPrev');

    function render() {
      grid.innerHTML = OUTFITS.map(o => {
        const locked = stars < o.minStars;
        const on = (p.outfit || 'none') === o.id;
        return `<button type="button" class="ws-item ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-o="${o.id}" ${locked ? 'disabled' : ''}>
          <span style="font-size:28px">${o.emoji}</span>
          <b>${o.name}</b>
          <small>${locked ? 'с ' + o.minStars + ' ★' : on ? 'надето' : 'открыто'}</small>
        </button>`;
      }).join('');
      grid.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        p.outfit = b.dataset.o;
        C.saveProfiles();
        C.sfx.ok();
        prev.innerHTML = C.chEl(p.avatar, 'w-av', p.outfit);
        render();
      });
    }
    el.querySelector('#bk').onclick = () => C.go(C.home);
    render();
  }

  function renderSkillRadarSvg(p) {
    const secs = C.activeSections();
    const n = secs.length;
    const cx = 130, cy = 120, R = 78;
    const pts = [];
    const axes = [];
    const labels = [];
    const rings = [0.33, 0.66, 1.0].map(f => {
      const rp = secs.map((_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
        return `${(cx + Math.cos(a) * R * f).toFixed(1)},${(cy + Math.sin(a) * R * f).toFixed(1)}`;
      }).join(' ');
      return `<polygon points="${rp}" fill="none" stroke="#DCE7F5" stroke-width="1.5"/>`;
    }).join('');

    let best = null, worst = null;
    secs.forEach((s, i) => {
      const sk = C.KBEngine.getSkill(p, s.id);
      const frac = Math.max(0.12, Math.min(1, (sk - 0.2) / 2.8));
      if (!best || sk > best.sk) best = { name: s.name, sk };
      if (!worst || sk < worst.sk) worst = { name: s.name, sk };
      const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
      const ax = cx + Math.cos(a) * R, ay = cy + Math.sin(a) * R;
      axes.push(`<line x1="${cx}" y1="${cy}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#DCE7F5" stroke-width="1.2"/>`);
      pts.push(`${(cx + Math.cos(a) * R * frac).toFixed(1)},${(cy + Math.sin(a) * R * frac).toFixed(1)}`);
      const lx = cx + Math.cos(a) * (R + 24), ly = cy + Math.sin(a) * (R + 18);
      const shortName = s.name.split(' ')[0];
      labels.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="10.5" font-weight="800" fill="#3B4966" text-anchor="middle" dominant-baseline="middle">${C.esc(shortName)}</text>`);
    });

    const poly = `<polygon points="${pts.join(' ')}" fill="rgba(125,82,255,.22)" stroke="#7D52FF" stroke-width="2.5" stroke-linejoin="round"/>`;
    const insight = best && worst
      ? `Сильная сторона: <b>${C.esc(best.name)}</b>${best.name !== worst.name ? ` · На этой неделе полезно потренировать: <b>${C.esc(worst.name)}</b>` : ''}.`
      : '';
    return `<div class="radar-wrap"><svg viewBox="0 0 260 240" class="radar-svg">${rings}${axes.join('')}${poly}${labels.join('')}</svg></div><p style="margin:6px 0 0;font-size:12.5px;color:var(--ink2)">${insight}</p>`;
  }

  function encodeUtf8B64(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }
  function decodeUtf8B64(b64) {
    return decodeURIComponent(escape(atob(b64.trim())));
  }
  function buildTransferPayload() {
    return JSON.stringify({
      app: 'kids-learning',
      v: 1,
      ts: Date.now(),
      profiles: C.getProfiles()
    });
  }
  function applyImportedPayload(rawText) {
    let txt = String(rawText || '').trim();
    if (!txt) return { ok: false, msg: 'Пустые данные' };
    if (txt[0] !== '{') {
      try { txt = decodeUtf8B64(txt); } catch (e) { return { ok: false, msg: 'Неверный код переноса' }; }
    }
    let parsed;
    try { parsed = JSON.parse(txt); } catch (e) { return { ok: false, msg: 'Не удалось прочитать JSON' }; }
    const arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.profiles) ? parsed.profiles : null);
    if (!arr || !arr.length) return { ok: false, msg: 'В файле нет профилей' };
    const clean = arr.filter(x => x && typeof x === 'object' && typeof x.name === 'string' && x.name.trim());
    if (!clean.length) return { ok: false, msg: 'Не найден ни один корректный профиль' };
    C.replaceProfiles(clean);
    return { ok: true, msg: `Импортировано профилей: ${clean.length}` };
  }

  function renderTransferHtml() {
    return `<div class="transfer-box">
      <div class="t-row">
        <button type="button" class="big-btn ghost" id="expJson" style="font-size:13px;padding:8px 12px">📤 Скачать .json</button>
        <button type="button" class="big-btn ghost" id="expCode" style="font-size:13px;padding:8px 12px">📋 Код переноса</button>
        <label class="big-btn ghost" style="font-size:13px;padding:8px 12px;cursor:pointer">📥 Из файла<input type="file" id="impFile" accept=".json,application/json" style="display:none"></label>
      </div>
      <textarea id="trText" class="tr-text" rows="2" placeholder="Код переноса (можно вставить сюда и нажать «Загрузить код»)"></textarea>
      <div class="t-row">
        <button type="button" class="big-btn" id="impCodeBtn" style="font-size:13px;padding:8px 14px;--c:#2596FF;--cd:#1462B8;--fg:#fff">Загрузить код</button>
        <span id="trMsg" style="font-size:12.5px;color:var(--ink2);align-self:center"></span>
      </div>
    </div>`;
  }

  function bindTransferHandlers(el, onReload) {
    const txt = el.querySelector('#trText');
    const msg = el.querySelector('#trMsg');
    if (!txt || !msg) return;
    const ej = el.querySelector('#expJson');
    if (ej) ej.onclick = () => {
      const data = buildTransferPayload();
      try {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = global.document.createElement('a');
        a.href = url; a.download = 'kolobok-profiles.json';
        global.document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        msg.textContent = 'Файл сохранён!';
      } catch (e) {
        txt.value = encodeUtf8B64(data);
        msg.textContent = 'Код сформирован в поле ниже';
      }
    };
    const ec = el.querySelector('#expCode');
    if (ec) ec.onclick = () => {
      const code = encodeUtf8B64(buildTransferPayload());
      txt.value = code;
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(code).then(() => { msg.textContent = 'Код скопирован!'; }).catch(() => { msg.textContent = 'Код готов в поле!'; });
      } else {
        msg.textContent = 'Код готов в поле!';
      }
    };
    const ifl = el.querySelector('#impFile');
    if (ifl) ifl.onchange = ev => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const res = applyImportedPayload(r.result);
        msg.textContent = res.msg;
        if (res.ok) { C.sfx.ok(); setTimeout(() => { if (el.isConnected) onReload(); }, 400); }
      };
      r.readAsText(f);
    };
    const icb = el.querySelector('#impCodeBtn');
    if (icb) icb.onclick = () => {
      const res = applyImportedPayload(txt.value);
      msg.textContent = res.msg;
      if (res.ok) { C.sfx.ok(); setTimeout(() => { if (el.isConnected) onReload(); }, 400); }
    };
  }

  /* ---------- МОДУЛЬ 4: НОВЫЕ РАЗДЕЛЫ (Музыка и ритм + Окружающий мир) ---------- */
  const XYLO_NOTES = [
    { name: 'До',  freq: 261.63, col: '#FF5A5F' },
    { name: 'Ре',  freq: 293.66, col: '#FF9A3D' },
    { name: 'Ми',  freq: 329.63, col: '#FFD447' },
    { name: 'Фа',  freq: 349.23, col: '#22C55E' },
    { name: 'Соль',freq: 392.00, col: '#2596FF' },
    { name: 'Ля',  freq: 440.00, col: '#7D52FF' },
    { name: 'Си',  freq: 493.88, col: '#EC4899' }
  ];

  function registerRunners(RUN) {
    // 1. Ксилофон: повтори мелодию
    RUN.xylorepeat = (stage, L, api) => {
      const bars = XYLO_NOTES.slice(0, Math.max(5, Math.min(7, L.poolSize || 5)));
      const wrap = C.h(`<div class="center xylo-wrap">
        <button type="button" class="listen" id="xPlay">${C.IC.sound}Послушать</button>
        <div class="xylo-bars">${bars.map((n, i) => `<button type="button" class="xylo-bar" data-i="${i}" style="background:${n.col};height:${130 - i * 8}px"><span>${n.name}</span></button>`).join('')}</div>
      </div>`);
      stage.appendChild(wrap);
      const btns = wrap.querySelectorAll('.xylo-bar');
      let round = 0, seq = [], pos = 0, lock = true, alive = true, timers = [];
      const later = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); };
      function flash(i) {
        const b = btns[i]; if (!b) return;
        b.classList.add('hit');
        playNote(bars[i].freq, 0.36, 'triangle', 0.28);
        later(() => b.classList.remove('hit'), 260);
      }
      function playSeq() {
        lock = true;
        api.say('Слушай мелодию!', { silent: true });
        seq.forEach((nIdx, k) => later(() => flash(nIdx), 350 + k * 560));
        later(() => { lock = false; api.say('Повтори на ксилофоне!', { silent: true }); }, 420 + seq.length * 560);
      }
      function nextRound() {
        api.dots(L.rounds, round);
        pos = 0;
        seq = Array.from({ length: L.notes || 2 }, () => C.rnd(bars.length));
        playSeq();
      }
      btns.forEach(b => b.onclick = () => {
        if (lock) return;
        const i = +b.dataset.i;
        flash(i);
        if (i === seq[pos]) {
          pos++;
          if (pos >= seq.length) {
            lock = true; round++; api.dots(L.rounds, round);
            api.good('Молодец! Точно!', { silent: true });
            if (round >= (L.rounds || 3)) api.done(0);
            else later(nextRound, 900);
          }
        } else {
          lock = true;
          api.bad('Почти! Послушай ещё раз.', { silent: true });
          pos = 0;
          later(playSeq, 900);
        }
      });
      wrap.querySelector('#xPlay').onclick = () => { if (!lock) playSeq(); };
      api.onHint(() => { if (!lock) playSeq(); });
      later(nextRound, 500);
      return () => { alive = false; timers.forEach(clearTimeout); };
    };

    // 2. Выше или ниже?
    RUN.pitchcmp = (stage, L, api) => {
      const rounds = L.rounds || 4;
      const minSemi = L.minSemi || 3;
      const basePool = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00];
      const tasks = Array.from({ length: rounds }, () => {
        const up = C.rnd(2) === 0;
        const f1 = basePool[C.rnd(basePool.length - 1)];
        const semi = minSemi + C.rnd(4);
        const f2 = f1 * Math.pow(2, (up ? semi : -semi) / 12);
        const playPair = () => { playNote(f1, 0.35, 'sine', 0.25, 0); playNote(f2, 0.4, 'sine', 0.25, 0.55); };
        return {
          display: `<button type="button" class="listen big-listen" data-pp="1">${C.IC.sound}Послушать два звука</button>`,
          prompt: 'Второй звук выше или ниже?',
          options: [
            { html: '⬆️ Выше', txt: 1, correct: up },
            { html: '⬇️ Ниже', txt: 1, correct: !up }
          ],
          onShow: playPair
        };
      });
      let alive = true, ts = [];
      const wrap = C.h('<div class="center"></div>'); stage.appendChild(wrap);
      let k = 0, busy = false;
      function show() {
        const t = tasks[k]; busy = false; api.dots(tasks.length, k);
        wrap.innerHTML = `<div class="display">${t.display}</div><div class="options">${t.options.map((o, i) => `<button type="button" class="opt txt" data-i="${i}">${o.html}</button>`).join('')}</div>`;
        api.say(t.prompt, { silent: true });
        wrap.querySelector('[data-pp]').onclick = () => t.onShow();
        ts.push(setTimeout(() => { if (alive) t.onShow(); }, 350));
        wrap.querySelectorAll('.opt').forEach(b => b.onclick = async () => {
          if (busy) return;
          const o = t.options[+b.dataset.i];
          if (o.correct) {
            busy = true; b.classList.add('right');
            await api.good('Верно!', { silent: true });
            ts.push(setTimeout(() => { if (!alive) return; k++; if (k < tasks.length) show(); else { api.dots(tasks.length, tasks.length); api.done(0); } }, 550));
          } else {
            b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
            api.bad('Послушай ещё раз!', { silent: true });
            t.onShow();
          }
        });
      }
      api.onHint(() => { tasks[k].onShow(); api.say('Сравни второй звук с первым!', { silent: true }); });
      show();
      return () => { alive = false; ts.forEach(clearTimeout); };
    };

    // 3. Длинный и короткий звук
    RUN.soundlen = (stage, L, api) => {
      const rounds = L.rounds || 4;
      let k = 0, busy = false, alive = true, ts = [];
      const tasks = Array.from({ length: rounds }, (_, i) => {
        const isLong = (i + C.rnd(2)) % 2 === 0;
        const freq = [329.63, 392.00, 440.00][C.rnd(3)];
        const play = () => playNote(freq, isLong ? 0.95 : 0.16, 'triangle', 0.25, 0);
        return { isLong, play };
      });
      const wrap = C.h('<div class="center"></div>'); stage.appendChild(wrap);
      function show() {
        const t = tasks[k]; busy = false; api.dots(tasks.length, k);
        wrap.innerHTML = `<div class="display"><button type="button" class="listen big-listen" id="slBtn">${C.IC.sound}Послушать звук</button></div>
          <div class="options">
            <button type="button" class="opt txt" data-l="0">⚡ Короткий</button>
            <button type="button" class="opt txt" data-l="1">〰️ Длинный</button>
          </div>`;
        api.say('Звук короткий или длинный?', { silent: true });
        wrap.querySelector('#slBtn').onclick = t.play;
        ts.push(setTimeout(() => { if (alive) t.play(); }, 350));
        wrap.querySelectorAll('.opt').forEach(b => b.onclick = () => {
          if (busy) return;
          if ((+b.dataset.l === 1) === t.isLong) {
            busy = true; b.classList.add('right');
            api.good('Правильно!', { silent: true });
            ts.push(setTimeout(() => { if (!alive) return; k++; if (k < tasks.length) show(); else { api.dots(tasks.length, tasks.length); api.done(0); } }, 550));
          } else {
            b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
            api.bad('Попробуй послушать ещё раз!', { silent: true });
            t.play();
          }
        });
      }
      api.onHint(() => tasks[k].play());
      show();
      return () => { alive = false; ts.forEach(clearTimeout); };
    };

    // 4. Повтори ритм (барабан)
    RUN.rhythm = (stage, L, api) => {
      const rounds = L.rounds || 3;
      const beats = L.beats || 3;
      let round = 0, pattern = [], pos = 0, lock = true, alive = true, ts = [];
      const wrap = C.h(`<div class="center">
        <button type="button" class="listen" id="rhPlay">${C.IC.sound}Послушать ритм</button>
        <div class="rh-dots" id="rhDots"></div>
        <button type="button" class="rh-drum" id="rhDrum">🥁<span>ТУК!</span></button>
      </div>`);
      stage.appendChild(wrap);
      const dotsEl = wrap.querySelector('#rhDots');
      const drum = wrap.querySelector('#rhDrum');
      const later = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); ts.push(id); };
      function paintDots(activeIdx) {
        dotsEl.innerHTML = pattern.map((gap, i) => `<i class="${gap === 2 ? 'wide' : ''} ${i < activeIdx ? 'on' : ''}"></i>`).join('');
      }
      function playPat() {
        lock = true; paintDots(0);
        let t = 350;
        pattern.forEach((gap, i) => {
          later(() => { playDrum(); paintDots(i + 1); }, t);
          t += gap === 2 ? 620 : 320;
        });
        later(() => { lock = false; paintDots(0); api.say('Постучи по барабану!', { silent: true }); }, t + 200);
      }
      function nextRound() {
        api.dots(rounds, round); pos = 0;
        pattern = Array.from({ length: beats }, (_, i) => i === beats - 1 ? 1 : (C.rnd(2) === 0 ? 1 : 2));
        playPat();
      }
      drum.onpointerdown = ev => {
        ev.preventDefault();
        if (lock) return;
        playDrum();
        drum.classList.remove('hit'); void drum.offsetWidth; drum.classList.add('hit');
        pos++;
        paintDots(pos);
        if (pos >= pattern.length) {
          lock = true; round++; api.dots(rounds, round);
          api.good('Отличный ритм!', { silent: true });
          if (round >= rounds) api.done(0);
          else later(nextRound, 900);
        }
      };
      wrap.querySelector('#rhPlay').onclick = () => { if (!lock) playPat(); };
      api.onHint(() => { if (!lock) playPat(); });
      later(nextRound, 500);
      return () => { alive = false; ts.forEach(clearTimeout); };
    };

    // 5. Цвета вокруг + смешивание красок
    const COLOR_BANK = [
      { n: 'красный', hex: '#EF4444' }, { n: 'синий', hex: '#2563EB' }, { n: 'жёлтый', hex: '#FACC15' },
      { n: 'зелёный', hex: '#22C55E' }, { n: 'оранжевый', hex: '#F97316' }, { n: 'фиолетовый', hex: '#8B5CF6' },
      { n: 'розовый', hex: '#EC4899' }, { n: 'голубой', hex: '#38BDF8' }
    ];
    const MIX_BANK = [
      { a: '#2563EB', b: '#FACC15', res: 'зелёный', hex: '#22C55E' },
      { a: '#EF4444', b: '#FACC15', res: 'оранжевый', hex: '#F97316' },
      { a: '#EF4444', b: '#2563EB', res: 'фиолетовый', hex: '#8B5CF6' },
      { a: '#EF4444', b: '#FFFFFF', res: 'розовый', hex: '#F472B6' },
      { a: '#2563EB', b: '#FFFFFF', res: 'голубой', hex: '#38BDF8' }
    ];
    RUN.colors = (stage, L, api) => {
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      const tasks = Array.from({ length: rounds }, (_, i) => {
        if (L.mix && i % 2 === 1) {
          const m = MIX_BANK[C.rnd(MIX_BANK.length)];
          const wrongs = C.shuffle(COLOR_BANK.filter(c => c.n !== m.res)).slice(0, optN - 1);
          const ans = { n: m.res, hex: m.hex };
          return {
            display: `<div class="mix-row"><span class="sw" style="background:${m.a}"></span><b>+</b><span class="sw" style="background:${m.b}"></span><b>= ?</b></div>`,
            prompt: 'Какой цвет получится?',
            options: C.shuffle([ans, ...wrongs]).map(c => ({ html: `<span class="sw-sm" style="background:${c.hex}"></span>`, correct: c.n === ans.n }))
          };
        }
        const ans = COLOR_BANK[C.rnd(COLOR_BANK.length)];
        const wrongs = C.shuffle(COLOR_BANK.filter(c => c.n !== ans.n)).slice(0, optN - 1);
        return {
          display: `<div class="q-word">Где ${ans.n}?</div>`,
          prompt: `Найди ${ans.n} цвет!`,
          options: C.shuffle([ans, ...wrongs]).map(c => ({ html: `<span class="sw-sm" style="background:${c.hex}"></span>`, correct: c.n === ans.n }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 6. Геометрические фигуры
    const SHAPES = [
      { n: 'круг', svg: '<circle cx="50" cy="50" r="36" fill="#2596FF"/>' },
      { n: 'квадрат', svg: '<rect x="16" y="16" width="68" height="68" rx="6" fill="#FF6B35"/>' },
      { n: 'треугольник', svg: '<polygon points="50,12 88,84 12,84" fill="#14C49B"/>' },
      { n: 'овал', svg: '<ellipse cx="50" cy="50" rx="42" ry="26" fill="#7D52FF"/>' },
      { n: 'прямоугольник', svg: '<rect x="10" y="26" width="80" height="48" rx="6" fill="#EC4899"/>' },
      { n: 'ромб', svg: '<polygon points="50,10 88,50 50,90 12,50" fill="#F59E0B"/>' },
      { n: 'звезда', svg: '<polygon points="50,8 61,35 90,37 68,56 75,85 50,70 25,85 32,56 10,37 39,35" fill="#FFC107"/>' },
      { n: 'пятиугольник', svg: '<polygon points="50,10 88,38 74,84 26,84 12,38" fill="#10B981"/>' }
    ];
    RUN.shapes = (stage, L, api) => {
      const pool = SHAPES.slice(0, Math.min(SHAPES.length, L.maxShapes || 4));
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      const tasks = Array.from({ length: rounds }, () => {
        const ans = pool[C.rnd(pool.length)];
        const wrongs = C.shuffle(pool.filter(x => x.n !== ans.n)).slice(0, optN - 1);
        return {
          display: `<div class="q-word">Где ${ans.n}?</div>`,
          prompt: `Найди ${ans.n}!`,
          options: C.shuffle([ans, ...wrongs]).map(sh => ({ html: `<svg viewBox="0 0 100 100" class="sh-svg">${sh.svg}</svg>`, correct: sh.n === ans.n }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 7. Времена года
    const SEASONS = [
      { n: 'Зима', e: '❄️', clues: ['⛄ ❄️ 🎿', '🧤 🎄 🌨️', '🛷 🧊 ⛄'] },
      { n: 'Весна', e: '🌸', clues: ['🌱 🌷 🐦', '🌸 ☀️ 🦋', '💧 🌼 🐝'] },
      { n: 'Лето', e: '☀️', clues: ['☀️ 🏖️ 🍉', '🍓 🌻 🍦', '🦋 🏊 ☀️'] },
      { n: 'Осень', e: '🍂', clues: ['🍂 🍄 ☔', '🍁 🦔 🎃', '🌧️ 🍂 🧣'] }
    ];
    RUN.seasons = (stage, L, api) => {
      const rounds = L.rounds || 4;
      const tasks = Array.from({ length: rounds }, (_, i) => {
        const ans = SEASONS[i % 4];
        const clue = ans.clues[C.rnd(ans.clues.length)];
        return {
          display: `<div class="season-clue">${clue}</div>`,
          prompt: 'Какое это время года?',
          options: SEASONS.map(s => ({ html: `${s.e} ${s.n}`, txt: 1, correct: s.n === ans.n }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 8. Съедобное / несъедобное
    const EDIBLE = ['🍎', '🍌', '🍓', '🥕', '🍞', '🧀', '🍉', '🍐', '🍪', '🍯'];
    const NON_EDIBLE = ['🪨', '🔨', '👟', '📚', '🔑', '⚽', '🧸', '🪑', '🎈', '🚗'];
    RUN.edible = (stage, L, api) => {
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      const tasks = Array.from({ length: rounds }, (_, i) => {
        const askNon = L.allowNon && i % 2 === 1;
        const goodPool = askNon ? NON_EDIBLE : EDIBLE;
        const badPool = askNon ? EDIBLE : NON_EDIBLE;
        const ans = goodPool[C.rnd(goodPool.length)];
        const wrongs = C.shuffle(badPool).slice(0, optN - 1);
        return {
          display: `<div class="q-word">${askNon ? 'Что НЕЛЬЗЯ есть?' : 'Что можно съесть?'}</div>`,
          prompt: askNon ? 'Выбери несъедобное!' : 'Выбери то, что можно съесть!',
          options: C.shuffle([ans, ...wrongs]).map(em => ({ html: em, correct: em === ans }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 9. Кто где живёт?
    const HABITATS = [
      { n: 'В лесу', e: '🌲', animals: ['🐻', '🦊', '🦉', '🦔', '🐺'] },
      { n: 'В море', e: '🌊', animals: ['🐳', '🐬', '🐙', '🐠', '🦀'] },
      { n: 'На ферме', e: '🏡', animals: ['🐮', '🐷', '🐔', '🐑', '🐴'] },
      { n: 'На Севере', e: '🧊', animals: ['🐧', '🐻‍❄️', '🦭'] }
    ];
    RUN.habitat = (stage, L, api) => {
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      const tasks = Array.from({ length: rounds }, (_, i) => {
        const hab = HABITATS[i % HABITATS.length];
        const ans = hab.animals[C.rnd(hab.animals.length)];
        const otherAnimals = HABITATS.filter(h => h.n !== hab.n).flatMap(h => h.animals);
        const wrongs = C.shuffle(otherAnimals).slice(0, optN - 1);
        return {
          display: `<div class="q-word">${hab.e} Кто живёт: ${hab.n.toLowerCase()}?</div>`,
          prompt: `Кто живёт ${hab.n.toLowerCase()}?`,
          options: C.shuffle([ans, ...wrongs]).map(em => ({ html: em, correct: em === ans }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };
  }

  function init(ctx) {
    C = ctx;
    if (C && C.RUN) registerRunners(C.RUN);
  }

  global.KBModules = {
    init,
    ensureProfileModules,
    onLessonDone,
    openRocketScreen,
    openDailyScreen,
    openStickerScreen,
    openWardrobeScreen,
    getOutfitSvg,
    renderSkillRadarSvg,
    renderTransferHtml,
    bindTransferHandlers,
    getDailyPlan,
    altForFuel,
    STICKERS,
    OUTFITS
  };
})(window);
