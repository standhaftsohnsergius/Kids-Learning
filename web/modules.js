'use strict';
/* ===================== Новые модули «Школы Колобка» v1.9.0 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file://.
 * 4 активных модуля (Космодром/Мастерская, Миссия дня ×1,5, Музыка/Мир, Гардероб/Радар) включены по умолчанию.
 * Экспортирует window.KBModules.
 */
(function (global) {
  let C = null; // runtime context from app.js
  const rp = s => (C && C.renderPic) ? C.renderPic(s) : (global.renderPic ? global.renderPic(s) : String(s == null ? '' : s));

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
    if (n >= 1e12) return `${(n / 1e12).toFixed(1).replace('.', ',')} млрд км`;
    if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace('.', ',')} млн км`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.', ',')} тыс. км`;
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
    { id: 'houses',  name: 'Домики и лес',     emoji: '🏡', minFuel: 1,  altM: 120,           sky0: '#4EA8F5', skyM: '#84C9FF', sky1: '#D8F1FF' },
    { id: 'clouds',  name: 'Облака и радуга',  emoji: '🌈', minFuel: 3,  altM: 850,           sky0: '#2E8CE6', skyM: '#6AB8FA', sky1: '#BCE3FF' },
    { id: 'planes',  name: 'Высота самолётов', emoji: '✈️', minFuel: 6,  altM: 10000,         sky0: '#1357B8', skyM: '#2C82DE', sky1: '#7CC6FA' },
    { id: 'strato',  name: 'Стратосфера',      emoji: '🌌', minFuel: 10, altM: 45000,         sky0: '#091445', skyM: '#163585', sky1: '#3B82C4' },
    { id: 'orbit',   name: 'Орбита Земли',     emoji: '🛰️', minFuel: 15, altM: 400000,        sky0: '#04081D', skyM: '#0B163C', sky1: '#193569' },
    { id: 'moon',    name: 'Луна',             emoji: '🌕', minFuel: 22, altM: 384000000,     sky0: '#030513', skyM: '#080D24', sky1: '#121A3B' },
    { id: 'mars',    name: 'Марс',             emoji: '🔴', minFuel: 30, altM: 78000000000,   sky0: '#03030D', skyM: '#0A0818', sky1: '#211018' },
    { id: 'saturn',  name: 'Сатурн',           emoji: '🪐', minFuel: 40, altM: 1200000000000, sky0: '#02020A', skyM: '#080717', sky1: '#1B142C' },
    { id: 'galaxy',  name: 'Дальний космос',   emoji: '✨', minFuel: 52, altM: 2500000000000, sky0: '#020108', skyM: '#0C0720', sky1: '#23103D' }
  ];

  const ROCKET_BODIES = [
    { id: 'red',    name: 'Огненная',  main: '#FF5A5F', dark: '#C82D32', stripe: '#FFF3E0', minFinishes: 0 },
    { id: 'blue',   name: 'Небесная',  main: '#2596FF', dark: '#1462B8', stripe: '#E3F2FD', minFinishes: 1 },
    { id: 'mint',   name: 'Изумруд',   main: '#14C49B', dark: '#0B8A6B', stripe: '#E0F7F2', minFinishes: 2 },
    { id: 'violet', name: 'Звёздная',  main: '#7D52FF', dark: '#4B24B8', stripe: '#EDE7FF', minFinishes: 3 },
    { id: 'gold',   name: 'Солнечная', main: '#FFB800', dark: '#CC8A00', stripe: '#FFF8E1', minFinishes: 4 }
  ];
  const ROCKET_WINGS = [
    { id: 'classic', name: 'Классика', emoji: '🚀', main: null,      dark: null,      accent: null,      minFinishes: 0 },
    { id: 'delta',   name: 'Стрела',   dot: '#FF6B35', main: '#FF6B35', dark: '#C23C0E', accent: '#FFE4D6', minFinishes: 1 },
    { id: 'emerald', name: 'Изумруд',  dot: '#10B981', main: '#10B981', dark: '#047857', accent: '#A7F3D0', minFinishes: 2 },
    { id: 'turbo',   name: 'Турбо',    dot: '#FFB800', main: '#FFB800', dark: '#B45309', accent: '#FEF08A', minFinishes: 3 },
    { id: 'star',    name: 'Космос',   dot: '#8B5CF6', main: '#8B5CF6', dark: '#4C1D95', accent: '#38BDF8', minFinishes: 4 }
  ];
  const ROCKET_TRAILS = [
    { id: 'fire',      name: 'Огонь',     emoji: '🔥', minFinishes: 0 },
    { id: 'cyan',      name: 'Плазма',    emoji: '💎', minFinishes: 1 },
    { id: 'rainbow',   name: 'Радуга',    emoji: '🌈', minFinishes: 2 },
    { id: 'stars',     name: 'Звёзды',    emoji: '✨', minFinishes: 3 },
    { id: 'supernova', name: 'Супернова', emoji: '💥', minFinishes: 4 }
  ];
  const ROCKET_NOSES = [
    { id: 'default', name: 'В цвет',   emoji: '🚀', minFinishes: 0 },
    { id: 'chrome',  name: 'Хром',     dot: '#CBD5E1', dark: '#64748B', minFinishes: 1 },
    { id: 'gold',    name: 'Золото',   dot: '#FCD34D', dark: '#B45309', minFinishes: 2 },
    { id: 'antenna', name: 'Антенна',  emoji: '📡', minFinishes: 3 },
    { id: 'crystal', name: 'Кристалл', emoji: '🔷', minFinishes: 4 }
  ];
  const ROCKET_WINDOWS = [
    { id: 'steel',   name: 'Сталь',    dot: '#94A3B8', dark: '#475569', minFinishes: 0 },
    { id: 'gold',    name: 'Золото',   dot: '#FBBF24', dark: '#B45309', minFinishes: 1 },
    { id: 'neon',    name: 'Неон',     dot: '#22D3EE', dark: '#0284C7', minFinishes: 2 },
    { id: 'stars',   name: 'Звёздный', emoji: '🌟', minFinishes: 3 },
    { id: 'rainbow', name: 'Радуга',   emoji: '🌈', minFinishes: 4 }
  ];
  const ROCKET_PATTERNS = [
    { id: 'stripe',  name: 'Полоска', emoji: '➖', minFinishes: 0 },
    { id: 'notes',   name: 'Ноты',    emoji: '🎵', minFinishes: 1 },
    { id: 'bolts',   name: 'Молнии',  emoji: '⚡', minFinishes: 2 },
    { id: 'stars',   name: 'Звёзды',  emoji: '⭐', minFinishes: 3 },
    { id: 'checker', name: 'Шашка',   emoji: '🏁', minFinishes: 4 }
  ];
  const ROCKET_BADGES = [
    { id: 'none',    name: 'Нет',     emoji: '✨', minFinishes: 0 },
    { id: 'sun',     name: 'Солнце',  emoji: '☀️', minFinishes: 1 },
    { id: 'rainbow', name: 'Радуга',  emoji: '🌈', minFinishes: 2 },
    { id: 'planet',  name: 'Планета', emoji: '🪐', minFinishes: 3 },
    { id: 'crown',   name: 'Корона',  emoji: '👑', minFinishes: 4 }
  ];
  const ROCKET_PART_CATS = [
    { id: 'body',    name: 'Корпус', emoji: '🎨', sectionId: 'read',     sectionName: 'Читаем по слогам',  sectionEmoji: '📚', defaultId: 'red',     items: ROCKET_BODIES },
    { id: 'wings',   name: 'Крылья', emoji: '🔺', sectionId: 'motor',    sectionName: 'Ловкие пальчики',   sectionEmoji: '✋', defaultId: 'classic', items: ROCKET_WINGS },
    { id: 'trail',   name: 'Пламя',  emoji: '🔥', sectionId: 'neuro',    sectionName: 'Умная зарядка',     sectionEmoji: '🧠', defaultId: 'fire',    items: ROCKET_TRAILS },
    { id: 'nose',    name: 'Нос',    emoji: '🎯', sectionId: 'math',     sectionName: 'Счёт и математика', sectionEmoji: '🔢', defaultId: 'default', items: ROCKET_NOSES },
    { id: 'window',  name: 'Окно',   emoji: '⭕', sectionId: 'puzzle',   sectionName: 'Пазлы и логика',    sectionEmoji: '🧩', defaultId: 'steel',   items: ROCKET_WINDOWS },
    { id: 'pattern', name: 'Узор',   emoji: '🎵', sectionId: 'musiclab', sectionName: 'Музыка и ритм',     sectionEmoji: '🎵', defaultId: 'stripe',  items: ROCKET_PATTERNS },
    { id: 'badge',   name: 'Значок', emoji: '☀️', sectionId: 'world',    sectionName: 'Окружающий мир',    sectionEmoji: '🌍', defaultId: 'none',    items: ROCKET_BADGES }
  ];

  function ruFinishes(n) {
    const k = Math.abs(Math.floor(Number(n) || 0));
    const m100 = k % 100, m10 = k % 10;
    if (m100 >= 11 && m100 <= 19) return 'финишей';
    if (m10 === 1) return 'финиш';
    if (m10 >= 2 && m10 <= 4) return 'финиша';
    return 'финишей';
  }
  function ruTimes(n) {
    const k = Math.abs(Math.floor(Number(n) || 0));
    const m100 = k % 100, m10 = k % 10;
    if (m100 >= 11 && m100 <= 19) return 'раз';
    if (m10 >= 2 && m10 <= 4) return 'раза';
    return 'раз';
  }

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
      return { altM: cur.altM + (f - cur.minFuel) * 100000000000, layerIdx, layer: cur };
    }
    const frac = Math.max(0, Math.min(0.96, (f - cur.minFuel) / Math.max(1, next.minFuel - cur.minFuel)));
    const altM = Math.round(cur.altM + (next.altM - cur.altM) * frac * 0.65);
    return { altM, layerIdx, layer: cur };
  }

  function altAtProg(prog, targetProg, targetInfo) {
    if (!targetInfo || targetInfo.altM <= 0 || prog <= 0) return 0;
    const tProg = Math.max(0.65, targetProg);
    if (prog >= tProg - 1e-4) return Math.round(targetInfo.altM);
    const smooth = x => {
      const t = x < 0 ? 0 : x > 1 ? 1 : x;
      return t * t * (3 - 2 * t);
    };
    if (prog <= 0.65) {
      const top0 = targetInfo.layerIdx <= 0 ? targetInfo.altM : ROCKET_LAYERS[0].altM;
      return Math.round(top0 * (prog / 0.65));
    }
    const maxI = ROCKET_LAYERS.length - 1;
    const effProg = Math.min(maxI, prog);
    let rawAlt;
    if (effProg < 1) {
      const frac = (effProg - 0.65) / 0.35;
      const a = ROCKET_LAYERS[0].altM;
      const b = ROCKET_LAYERS[1].altM;
      rawAlt = a * Math.pow(b / a, smooth(frac));
    } else {
      const li = Math.min(maxI - 1, Math.floor(effProg));
      const frac = effProg - li;
      const a = ROCKET_LAYERS[li].altM;
      const b = ROCKET_LAYERS[li + 1].altM;
      rawAlt = a * Math.pow(b / a, smooth(frac));
    }
    // Smoothly blend into exact targetInfo.altM as prog approaches targetProg
    const tail = smooth((prog - Math.max(0.65, tProg - 0.7)) / Math.max(0.001, tProg - Math.max(0.65, tProg - 0.7)));
    return Math.round(rawAlt + (targetInfo.altM - rawAlt) * tail);
  }

  const SECTION_SHORT = {
    motor: 'Пальчики',
    neuro: 'Зарядка',
    read: 'Чтение',
    puzzle: 'Пазлы',
    math: 'Счёт',
    musiclab: 'Музыка',
    world: 'Мир'
  };

  const OUTFITS = [
    { id: 'none',       name: 'Без наряда',    emoji: '🙂',  sectionId: null,       minFinishes: 0 },
    { id: 'cap',        name: 'Кепка',         emoji: '🧢',  sectionId: 'motor',    minFinishes: 1 },
    { id: 'beret',      name: 'Художник',      emoji: '🎨',  sectionId: 'motor',    minFinishes: 2 },
    { id: 'glasses',    name: 'Звездочёт',     emoji: '👓',  sectionId: 'neuro',    minFinishes: 1 },
    { id: 'hero',       name: 'Супергерой',    emoji: '🦸',  sectionId: 'neuro',    minFinishes: 2 },
    { id: 'wizard',     name: 'Волшебник',     emoji: '🧙',  sectionId: 'read',     minFinishes: 1 },
    { id: 'scholar',    name: 'Умник',         emoji: '🎓',  sectionId: 'read',     minFinishes: 2 },
    { id: 'crown',      name: 'Корона',        emoji: '👑',  sectionId: 'puzzle',   minFinishes: 1 },
    { id: 'detective',  name: 'Сыщик',         emoji: '🕵️',  sectionId: 'puzzle',   minFinishes: 2 },
    { id: 'space',      name: 'Скафандр',      emoji: '🧑‍🚀', sectionId: 'math',     minFinishes: 1 },
    { id: 'visor',      name: 'Кибер-очки',    emoji: '🕶️',  sectionId: 'math',     minFinishes: 2 },
    { id: 'headphones', name: 'Наушники',      emoji: '🎧',  sectionId: 'musiclab', minFinishes: 1 },
    { id: 'bow',        name: 'Бантик',        emoji: '🎀',  sectionId: 'musiclab', minFinishes: 2 },
    { id: 'wreath',     name: 'Венок',         emoji: '🌸',  sectionId: 'world',    minFinishes: 1 },
    { id: 'safari',     name: 'Исследователь', emoji: '🤠',  sectionId: 'world',    minFinishes: 2 }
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
      case 'beret':
        return `<g pointer-events="none">
          <g transform="translate(88 18) rotate(32)">
            <rect x="-2" y="-12" width="4" height="24" rx="2" fill="#8B5A2B" stroke="#5A3818" stroke-width="1.2"/>
            <path d="M-3 -12 Q0 -19 3 -12 Z" fill="#FDE047" stroke="#A86F00" stroke-width="1"/>
          </g>
          <g transform="translate(58 24) rotate(-9)">
            <path d="M-33 8 C-34 -12 30 -16 34 6 C35 12 20 13 0 11 C-19 13 -32 13 -33 8 Z" fill="#EC4899" stroke="#9D174D" stroke-width="2.4"/>
            <path d="M-20 -3 Q0 -11 20 -2" stroke="#F9A8D4" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
            <path d="M-2 -8 L1 -14" stroke="#9D174D" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M-26 9 Q0 4 26 9" stroke="#BE185D" stroke-width="3" stroke-linecap="round" fill="none"/>
          </g>
        </g>`;
      case 'hero':
        return `<g pointer-events="none">
          <path d="M22 57 Q40 46 60 52 Q80 46 98 57 L93 69 Q80 64 69 68 Q60 61 51 68 Q40 64 27 69 Z" fill="#EF4444" stroke="#991B1B" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="45" cy="59" rx="9.5" ry="6.2" fill="#FFFFFF" fill-opacity=".22" stroke="#FDE047" stroke-width="1.4"/>
          <ellipse cx="75" cy="59" rx="9.5" ry="6.2" fill="#FFFFFF" fill-opacity=".22" stroke="#FDE047" stroke-width="1.4"/>
          <path d="M60 36 L62.2 41.2 L67.6 41.6 L63.5 45 L64.8 50.4 L60 47.4 L55.2 50.4 L56.5 45 L52.4 41.6 L57.8 41.2 Z" fill="#FDE047" stroke="#B45309" stroke-width="1.2"/>
        </g>`;
      case 'scholar':
        return `<g pointer-events="none">
          <path d="M36 23 L36 33 Q60 40 84 33 L84 23 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
          <polygon points="60,8 102,21 60,34 18,21" fill="#334155" stroke="#0F172A" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M60 21 Q85 22 93 29 L93 43" stroke="#F59E0B" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <circle cx="60" cy="21" r="3" fill="#FDE047"/>
          <path d="M90 43 L96 43 L97 50 L89 50 Z" fill="#FBBF24" stroke="#B45309" stroke-width="1.2"/>
        </g>`;
      case 'detective':
        return `<g pointer-events="none">
          <path d="M22 31 Q14 33 21 37 Q32 39 40 34 Z" fill="#92400E" stroke="#451A03" stroke-width="2"/>
          <path d="M98 31 Q106 33 99 37 Q88 39 80 34 Z" fill="#92400E" stroke="#451A03" stroke-width="2"/>
          <path d="M26 33 C28 11 92 11 94 33 Z" fill="#B45309" stroke="#451A03" stroke-width="2.4"/>
          <path d="M34 31 L42 15 M52 32 L54 12 M68 32 L66 12 M86 31 L78 15" stroke="#78350F" stroke-width="2" opacity=".65"/>
          <path d="M31 24 Q60 19 89 24" stroke="#78350F" stroke-width="2" fill="none" opacity=".6"/>
          <path d="M56 12 Q60 7 64 12" stroke="#451A03" stroke-width="2.2" fill="none"/>
        </g>`;
      case 'visor':
        return `<g pointer-events="none">
          <path d="M24 54 Q60 48 96 54 L93 67 Q76 71 60 66 Q44 71 27 67 Z" fill="#06B6D4" fill-opacity=".46" stroke="#0F172A" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M26 55 Q60 50 94 55" stroke="#E0F2FE" stroke-width="2" fill="none" opacity=".85"/>
          <path d="M35 55 L41 64 M45 54 L50 63 M72 54 L77 63" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
          <rect x="20" y="54" width="6" height="8" rx="2.5" fill="#4C1D95" stroke="#0F172A" stroke-width="1.5"/>
          <rect x="94" y="54" width="6" height="8" rx="2.5" fill="#4C1D95" stroke="#0F172A" stroke-width="1.5"/>
        </g>`;
      case 'headphones':
        return `<g pointer-events="none">
          <path d="M18 55 C18 8 102 8 102 55" stroke="#7C3AED" stroke-width="7.5" fill="none" stroke-linecap="round"/>
          <path d="M24 44 C26 14 94 14 96 44" stroke="#C4B5FD" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>
          <rect x="9" y="47" width="15" height="28" rx="7" fill="#EC4899" stroke="#831843" stroke-width="2.2"/>
          <rect x="19" y="50" width="6" height="22" rx="3" fill="#4C1D95"/>
          <rect x="96" y="47" width="15" height="28" rx="7" fill="#EC4899" stroke="#831843" stroke-width="2.2"/>
          <rect x="95" y="50" width="6" height="22" rx="3" fill="#4C1D95"/>
          <circle cx="15" cy="61" r="2.2" fill="#FDE047"/>
          <circle cx="105" cy="61" r="2.2" fill="#FDE047"/>
        </g>`;
      case 'safari':
        return `<g pointer-events="none">
          <ellipse cx="60" cy="34" rx="43" ry="8.5" fill="#D4A373" stroke="#6B4423" stroke-width="2.4"/>
          <path d="M32 32 C34 11 86 11 88 32 Z" fill="#E6BE8A" stroke="#6B4423" stroke-width="2.4"/>
          <path d="M33 27 Q60 32 87 27 L87 33 Q60 38 33 33 Z" fill="#10B981" stroke="#065F46" stroke-width="1.5"/>
          <path d="M78 26 Q89 15 94 23 Q86 28 78 26 Z" fill="#22C55E" stroke="#166534" stroke-width="1.4"/>
          <path d="M47 17 Q60 12 73 17" stroke="#A47148" stroke-width="2" fill="none" stroke-linecap="round"/>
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
        nose: 'default',
        window: 'steel',
        pattern: 'stripe',
        badge: 'none',
        finishes: {},
        claimedTrailSeed: {},
        inited: true
      };
    }
    if (!Array.isArray(p.rocket.planets)) p.rocket.planets = [];
    if (!p.rocket.body) p.rocket.body = 'red';
    if (!p.rocket.wings) p.rocket.wings = 'classic';
    if (!p.rocket.trail) p.rocket.trail = 'fire';
    if (!p.rocket.nose) p.rocket.nose = 'default';
    if (!p.rocket.window) p.rocket.window = 'steel';
    if (!p.rocket.pattern) p.rocket.pattern = 'stripe';
    if (!p.rocket.badge) p.rocket.badge = 'none';
    if (!p.rocket.finishes || typeof p.rocket.finishes !== 'object') p.rocket.finishes = {};
    if (!p.rocket.claimedTrailSeed || typeof p.rocket.claimedTrailSeed !== 'object') p.rocket.claimedTrailSeed = {};
    if (!p.daily || typeof p.daily !== 'object') {
      p.daily = { dates: [], today: '', doneSteps: [], steps: null, stepStars: {} };
    }
    if (!Array.isArray(p.daily.dates)) p.daily.dates = [];
    if (!Array.isArray(p.daily.doneSteps)) p.daily.doneSteps = [];
    if (!p.daily.stepStars || typeof p.daily.stepStars !== 'object') p.daily.stepStars = {};
    if (!p.outfit) p.outfit = 'none';
    return p;
  }

  function getSectionFinishes(p, sid) {
    return Math.max(0, Number(p && p.rocket && p.rocket.finishes && p.rocket.finishes[sid]) || 0);
  }
  function isRocketItemUnlocked(p, cat, item) {
    return getSectionFinishes(p, cat.sectionId) >= (item.minFinishes || 0);
  }
  function isOutfitUnlocked(p, outfit) {
    if (!outfit || !outfit.sectionId || !outfit.minFinishes) return true;
    return getSectionFinishes(p, outfit.sectionId) >= outfit.minFinishes;
  }
  function getWardrobeUnlockSummary(p) {
    ensureProfileModules(p);
    const total = OUTFITS.length;
    const unlocked = OUTFITS.filter(o => isOutfitUnlocked(p, o)).length;
    return { unlocked, total };
  }
  function recordSectionFinish(p, sid, seed) {
    if (!p || !sid) return null;
    ensureProfileModules(p);
    const cat = ROCKET_PART_CATS.find(c => c.sectionId === sid);
    if (!cat) return null;
    const sNum = Math.max(1, Number(seed) || 1);
    if ((Number(p.rocket.claimedTrailSeed[sid]) || 0) >= sNum) return null;
    p.rocket.claimedTrailSeed[sid] = sNum;
    const nextCnt = getSectionFinishes(p, sid) + 1;
    p.rocket.finishes[sid] = nextCnt;
    const item = cat.items.find(it => it.minFinishes === nextCnt) || null;
    const outfit = OUTFITS.find(o => o.sectionId === sid && o.minFinishes === nextCnt) || null;
    return {
      sid,
      sectionName: cat.sectionName,
      catId: cat.id,
      catName: cat.name,
      catEmoji: cat.emoji,
      finishes: nextCnt,
      item,
      outfit
    };
  }
  function getSectionRocketHint(p, sid) {
    if (!p || !sid) return null;
    ensureProfileModules(p);
    const cat = ROCKET_PART_CATS.find(c => c.sectionId === sid);
    if (!cat) return null;
    const finishes = getSectionFinishes(p, sid);
    const nextItem = cat.items.find(it => (it.minFinishes || 0) > finishes) || null;
    const nextOutfit = OUTFITS.find(o => o.sectionId === sid && (o.minFinishes || 0) > finishes) || null;
    return { cat, finishes, nextItem, nextOutfit, allUnlocked: !nextItem };
  }
  function getRocketUnlockSummary(p) {
    ensureProfileModules(p);
    let unlocked = 0, total = 0;
    const byCat = {};
    ROCKET_PART_CATS.forEach(cat => {
      const catTotal = cat.items.length;
      const catUnlocked = cat.items.filter(it => isRocketItemUnlocked(p, cat, it)).length;
      byCat[cat.id] = { unlocked: catUnlocked, total: catTotal, finishes: getSectionFinishes(p, cat.sectionId) };
      unlocked += catUnlocked;
      total += catTotal;
    });
    return { unlocked, total, byCat };
  }

  function dailyStarsFor(st) {
    const base = Math.max(1, Math.min(3, Number(st) || 1));
    return Math.round(base * 1.5);
  }

  function onLessonDone(p, info) {
    if (!p || !info) return null;
    ensureProfileModules(p);
    const st = Math.max(1, Math.min(3, Number(info.stars) || 1));

    if (info.mode === 'daily' && info.dailyStep != null) {
      const tk = todayKey();
      if (p.daily.today !== tk) {
        p.daily.today = tk;
        p.daily.doneSteps = [];
        p.daily.stepStars = {};
        p.daily.steps = null;
      }
      if (!p.daily.stepStars || typeof p.daily.stepStars !== 'object') p.daily.stepStars = {};
      const boosted = dailyStarsFor(st);
      const prevBest = Number(p.daily.stepStars[info.dailyStep]) || 0;
      const delta = Math.max(0, boosted - prevBest);
      if (delta > 0) {
        p.daily.stepStars[info.dailyStep] = boosted;
        p.bankedStars = (Number(p.bankedStars) || 0) + delta;
        p.rocket.fuel = Math.min(120, (Number(p.rocket.fuel) || 0) + delta);
      }
      if (!p.daily.doneSteps.includes(info.dailyStep)) {
        p.daily.doneSteps.push(info.dailyStep);
      }
      let dailyCompletedNow = false;
      if (p.daily.doneSteps.length >= 3 && !p.daily.dates.includes(tk)) {
        dailyCompletedNow = true;
        p.daily.dates.push(tk);
        if (p.daily.dates.length > 60) p.daily.dates = p.daily.dates.slice(-60);
        p.rocket.fuel = Math.min(120, (Number(p.rocket.fuel) || 0) + 5);
        p.bankedStars = (Number(p.bankedStars) || 0) + 3;
      }
      return {
        mode: 'daily',
        baseStars: st,
        boostedStars: boosted,
        awardedStars: delta,
        awardedFuel: delta,
        bestStepStars: Math.max(prevBest, boosted),
        dailyCompletedNow
      };
    }

    // Обычные режимы: топливный бак
    p.rocket.fuel = Math.min(120, (Number(p.rocket.fuel) || 0) + st);
    return { mode: info.mode || 'autogen', baseStars: st, boostedStars: st, awardedStars: st, awardedFuel: st };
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
  const activeMusicNodes = new Set();
  function trackMusicOsc(osc, gains) {
    const rec = { osc, gains };
    activeMusicNodes.add(rec);
    osc.onended = () => {
      activeMusicNodes.delete(rec);
      try { osc.disconnect(); } catch (e) {}
      if (gains) gains.forEach(g => { try { g.disconnect(); } catch (e) {} });
    };
  }
  function stopMusicNotes() {
    activeMusicNodes.forEach(rec => {
      try { rec.osc.onended = null; rec.osc.stop(); } catch (e) {}
      try { rec.osc.disconnect(); } catch (e) {}
      if (rec.gains) rec.gains.forEach(g => { try { g.disconnect(); } catch (e) {} });
    });
    activeMusicNodes.clear();
  }
  function playNote(freq, dur = 0.32, type = 'triangle', vol = 0.62, delay = 0) {
    if (C && !C.settings.sound) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch (e) {} }
    const v = Math.min(0.76, Math.max(0.1, vol));
    const t0 = ctx.currentTime + delay;
    const sustainEnd = t0 + Math.max(0.04, dur * 0.62);
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, t0);
    g2.gain.setValueAtTime(0.28, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(v, t0 + 0.015);
    gain.gain.setValueAtTime(v, sustainEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(ctx.destination);
    trackMusicOsc(osc, [gain]);
    trackMusicOsc(osc2, [g2]);
    osc.start(t0);
    osc2.start(t0);
    osc.stop(t0 + dur + 0.04);
    osc2.stop(t0 + dur + 0.04);
  }
  function playDrum(dur = 0.18, delay = 0) {
    if (C && !C.settings.sound) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch (e) {} }
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t0);
    osc.frequency.exponentialRampToValueAtTime(78, t0 + dur);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.78, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    trackMusicOsc(osc, [gain]);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
    // Чёткий деревянный щелчок атаки для маленьких динамиков
    const clk = ctx.createOscillator();
    const cg = ctx.createGain();
    clk.type = 'triangle';
    clk.frequency.setValueAtTime(920, t0);
    clk.frequency.exponentialRampToValueAtTime(320, t0 + 0.04);
    cg.gain.setValueAtTime(0.001, t0);
    cg.gain.linearRampToValueAtTime(0.42, t0 + 0.004);
    cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
    clk.connect(cg);
    cg.connect(ctx.destination);
    trackMusicOsc(clk, [cg]);
    clk.start(t0);
    clk.stop(t0 + 0.05);
  }

  function startRocketAudio() {
    if (C && !C.settings.sound) return { stop: () => {}, chime: () => {}, setAtmosphere: () => {} };
    const ctx = getAudioCtx();
    if (!ctx) return { stop: () => {}, chime: () => {}, setAtmosphere: () => {} };
    let stopped = false;
    let src = null, osc = null, flt = null, gNoise = null, gOsc = null;
    try {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(220, ctx.currentTime);
      flt.frequency.exponentialRampToValueAtTime(640, ctx.currentTime + 2.2);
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
      setAtmosphere(air) {
        if (stopped || !ctx) return;
        const d = Math.max(0, Math.min(1, Number(air)));
        const now = ctx.currentTime;
        try {
          if (flt) flt.frequency.setTargetAtTime(110 + d * 540, now, 0.25);
          if (gNoise) gNoise.gain.setTargetAtTime(0.012 + d * 0.095, now, 0.25);
          if (gOsc) gOsc.gain.setTargetAtTime(0.014 + d * 0.022, now, 0.25);
        } catch (e) {}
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
    if (C.setHero) C.setHero('kolobok');
    let tab = 'launch';
    let shopCat = 'body';
    let rafId = null;
    let rAudio = null;
    let phase = 'idle'; // idle | countdown | flying | done
    let startTs = 0;
    let resultTimer = null;
    let countHideTimer = null;
    let curAlt = 0;
    let targetInfo = altForFuel(p.rocket.fuel);
    let fuelUsed = 0;
    let reachedLayer = -1;
    let isRecord = false;
    let countVal = 3;
    let countTimer = null;
    let launchResizeFn = null;
    let wsRo = null;

    const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smoothstep = (a, b, x) => {
      const t = clamp01((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    const easeInOutCubic = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    const bandAlpha = (v, s, pA, pB, e) => smoothstep(s, pA, v) * (1 - smoothstep(pB, e, v));

    function lerpHex(a, b, t) {
      const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
      const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
      return `rgb(${Math.round(pa[0] + (pb[0] - pa[0]) * t)},${Math.round(pa[1] + (pb[1] - pa[1]) * t)},${Math.round(pa[2] + (pb[2] - pa[2]) * t)})`;
    }
    function drawStar4(ctx, x, y, r, color, rot) {
      ctx.save();
      ctx.translate(x, y);
      if (rot) ctx.rotate(rot);
      ctx.fillStyle = color;
      ctx.beginPath();
      const ir = r * 0.34;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : ir;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    const seededRand = (() => {
      let s = 133791;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    })();
    const starsBg = Array.from({ length: 132 }, (_, i) => ({
      x: seededRand(),
      y: seededRand(),
      r: i % 16 === 0 ? 1.8 + seededRand() * 1.1 : 0.65 + seededRand() * 1.55,
      tw: seededRand() * 6.28,
      depth: 0.35 + (i % 3) * 0.38,
      glint: i % 19 === 0,
      tint: i % 8 === 0 ? '#FFE8A3' : i % 11 === 0 ? '#BFE6FF' : i % 17 === 0 ? '#E9D5FF' : '#FFFFFF'
    }));
    const milkyWayDust = Array.from({ length: 72 }, () => ({
      u: seededRand() * 1.4 - 0.2,
      v: (seededRand() + seededRand() - 1) * 0.16,
      r: 0.55 + seededRand() * 1.35,
      a: 0.18 + seededRand() * 0.38,
      tint: seededRand() < 0.35 ? '#E9D5FF' : seededRand() < 0.6 ? '#BFDBFE' : '#FFF7ED'
    }));
    const cloudsFar = [
      { cx: 0.16, oy: 0.11, w: 72, h: 12, d: 0.42 },
      { cx: 0.72, oy: 0.16, w: 84, h: 14, d: 0.48 },
      { cx: 0.44, oy: 0.31, w: 68, h: 11, d: 0.40 },
      { cx: 0.85, oy: 0.62, w: 92, h: 13, d: 0.45 },
      { cx: 0.22, oy: 0.78, w: 78, h: 12, d: 0.43 }
    ];
    const cloudsMid = [
      { cx: 0.22, oy: 0.16, s: 0.92, d: 0.72, upper: true },
      { cx: 0.78, oy: 0.24, s: 1.05, d: 0.88, upper: true },
      { cx: 0.48, oy: 0.36, s: 0.78, d: 0.64, upper: true },
      { cx: 0.18, oy: 0.62, s: 1.08, d: 0.82, upper: false },
      { cx: 0.84, oy: 0.74, s: 0.96, d: 0.76, upper: false }
    ];
    const cloudsNear = [
      { cx: 0.12, oy: 0.28, s: 1.24, d: 1.15, upper: true },
      { cx: 0.86, oy: 0.40, s: 1.18, d: 1.12, upper: true },
      { cx: 0.30, oy: 0.86, s: 1.32, d: 1.20, upper: false }
    ];
    const birdsSeed = [
      { x0: 0.12, y0: 0.26, sp: 24, ph: 0.2, s: 0.95 },
      { x0: 0.20, y0: 0.29, sp: 24, ph: 1.7, s: 0.72 },
      { x0: 0.68, y0: 0.34, sp: 20, ph: 3.1, s: 0.82 }
    ];
    const asteroidsSeed = Array.from({ length: 6 }, (_, i) => {
      const n = 7 + (i % 3);
      const pts = Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2;
        const rr = 0.72 + seededRand() * 0.36;
        return [Math.cos(a) * rr, Math.sin(a) * rr];
      });
      return {
        x: 0.12 + seededRand() * 0.76,
        y: (i / 6) * 1.1,
        r: 7 + seededRand() * 8,
        rot0: seededRand() * 6.28,
        vRot: (seededRand() < 0.5 ? -1 : 1) * (0.25 + seededRand() * 0.45),
        drift: 0.45 + seededRand() * 0.55,
        pts
      };
    });
    const shootingStars = [
      { period: 6.8, offset: 0.8, x0: 0.82, y0: 0.10, dx: -0.58, dy: 0.34, len: 68 },
      { period: 9.5, offset: 4.1, x0: 0.94, y0: 0.28, dx: -0.52, dy: 0.28, len: 54 },
      { period: 11.2, offset: 7.3, x0: 0.68, y0: 0.06, dx: -0.46, dy: 0.38, len: 62 }
    ];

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
        <button type="button" class="r-tab on" data-tab="launch">${rp('🚀')} Запуск</button>
        <button type="button" class="r-tab" data-tab="shop">${rp('🔧')} Мастерская</button>
      </div>
      <div class="scroll rocket-scroll" id="rBody"></div>
    </div>`);
    global.document.getElementById('app').appendChild(el);
    const body = el.querySelector('#rBody');

    function stopAnim() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (countTimer) { clearInterval(countTimer); countTimer = null; }
      if (resultTimer) { clearTimeout(resultTimer); resultTimer = null; }
      if (countHideTimer) { clearTimeout(countHideTimer); countHideTimer = null; }
      if (rAudio) { rAudio.stop(); rAudio = null; }
      if (launchResizeFn) { global.removeEventListener('resize', launchResizeFn); launchResizeFn = null; }
      if (wsRo) { wsRo.disconnect(); wsRo = null; }
    }

    function drawRocket(ctx, cx, cy, scale, t, flying, thrust) {
      const b = ROCKET_BODIES.find(x => x.id === p.rocket.body) || ROCKET_BODIES[0];
      const wObj = ROCKET_WINGS.find(x => x.id === p.rocket.wings) || ROCKET_WINGS[0];
      const wStyle = wObj.id;
      const tr = p.rocket.trail || 'fire';
      const noseStyle = p.rocket.nose || 'default';
      const winStyle = p.rocket.window || 'steel';
      const patStyle = p.rocket.pattern || 'stripe';
      const badgeStyle = p.rocket.badge || 'none';
      const th = flying ? (thrust == null ? 1 : Math.max(0.25, thrust)) : Math.max(0, thrust || 0);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Soft engine glow halo + animated trail
      if (th > 0.05) {
        const flick = 0.88 + Math.sin(t * 28) * 0.1 + Math.sin(t * 63) * 0.06;
        const glowColor =
          tr === 'rainbow' ? 'rgba(167,139,250,0.45)' :
          tr === 'stars' ? 'rgba(125,211,252,0.52)' :
          tr === 'cyan' ? 'rgba(34,211,238,0.55)' :
          tr === 'supernova' ? 'rgba(232,121,249,0.58)' :
          'rgba(255,148,40,0.52)';
        const haloR = (48 + 34 * th) * flick;
        const halo = ctx.createRadialGradient(0, 56, 4, 0, 74, haloR);
        halo.addColorStop(0, glowColor);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 70, haloR, 0, 6.28);
        ctx.fill();

        const len = (52 + 64 * th) * flick;
        if (tr === 'rainbow') {
          const cols = ['#FF4D5E', '#FF9F1C', '#FFD447', '#14C49B', '#2596FF', '#8B5CF6'];
          cols.forEach((c, i) => {
            const ox = (i - 2.5) * 5.2;
            const wave = Math.sin(t * 14 + i * 0.9) * 3.5;
            const h = len * (0.78 + (i === 2 || i === 3 ? 0.22 : (i % 2) * 0.1));
            const rg = ctx.createLinearGradient(ox, 44, ox + wave, 44 + h);
            rg.addColorStop(0, c);
            rg.addColorStop(0.65, c);
            rg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.moveTo(ox - 3.6, 44);
            ctx.quadraticCurveTo(ox + wave * 0.8, 44 + h * 0.55, ox + wave, 44 + h);
            ctx.quadraticCurveTo(ox + wave * 0.4 + 3, 44 + h * 0.55, ox + 3.6, 44);
            ctx.closePath();
            ctx.fill();
          });
        } else if (tr === 'stars') {
          const sg = ctx.createLinearGradient(0, 44, 0, 44 + len * 1.15);
          sg.addColorStop(0, '#FFFFFF');
          sg.addColorStop(0.28, '#B8F2FF');
          sg.addColorStop(0.62, 'rgba(167,139,250,0.85)');
          sg.addColorStop(1, 'rgba(125,82,255,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(-16, 44);
          ctx.bezierCurveTo(-18, 44 + len * 0.45, Math.sin(t * 16) * 5, 44 + len, 0, 44 + len * 1.15);
          ctx.bezierCurveTo(Math.cos(t * 14) * 5, 44 + len, 18, 44 + len * 0.45, 16, 44);
          ctx.closePath();
          ctx.fill();
          for (let i = 0; i < 6; i++) {
            const prog = (t * 2.1 + i * 0.17) % 1;
            const sy = 50 + prog * len * 1.05;
            const sx = Math.sin(t * 8 + i * 2.3) * (6 + prog * 18);
            ctx.globalAlpha = 1 - prog;
            drawStar4(ctx, sx, sy, 5.2 * (1 - prog * 0.4), i % 2 ? '#FFF4A3' : '#7DD3FC', t * 3 + i);
          }
          ctx.globalAlpha = 1;
        } else if (tr === 'cyan') {
          const sway = Math.sin(t * 24) * 3.5;
          const outer = ctx.createLinearGradient(0, 44, sway, 44 + len * 1.1);
          outer.addColorStop(0, '#0284C7');
          outer.addColorStop(0.5, '#06B6D4');
          outer.addColorStop(1, 'rgba(34,211,238,0)');
          ctx.fillStyle = outer;
          ctx.beginPath();
          ctx.moveTo(-15.5, 44);
          ctx.quadraticCurveTo(-13, 44 + len * 0.55, sway, 44 + len * 1.1);
          ctx.quadraticCurveTo(13, 44 + len * 0.55, 15.5, 44);
          ctx.closePath();
          ctx.fill();

          const mid = ctx.createLinearGradient(0, 44, sway * 0.45, 44 + len * 0.8);
          mid.addColorStop(0, '#ECFEFF');
          mid.addColorStop(0.55, '#67E8F9');
          mid.addColorStop(1, 'rgba(103,232,249,0)');
          ctx.fillStyle = mid;
          ctx.beginPath();
          ctx.moveTo(-9.5, 44);
          ctx.quadraticCurveTo(-7, 44 + len * 0.45, sway * 0.45, 44 + len * 0.8);
          ctx.quadraticCurveTo(7, 44 + len * 0.45, 9.5, 44);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = 'rgba(255,255,255,0.95)';
          ctx.beginPath();
          ctx.moveTo(-4.8, 44);
          ctx.quadraticCurveTo(0, 44 + len * 0.42, 4.8, 44);
          ctx.closePath();
          ctx.fill();
        } else if (tr === 'supernova') {
          const sway = Math.sin(t * 26) * 4.5;
          const outer = ctx.createLinearGradient(0, 44, sway, 44 + len * 1.2);
          outer.addColorStop(0, '#E11D48');
          outer.addColorStop(0.38, '#A855F7');
          outer.addColorStop(0.76, 'rgba(244,63,94,0.55)');
          outer.addColorStop(1, 'rgba(168,85,247,0)');
          ctx.fillStyle = outer;
          ctx.beginPath();
          ctx.moveTo(-19, 44);
          ctx.bezierCurveTo(-22, 44 + len * 0.42, sway - 8, 44 + len * 0.9, sway, 44 + len * 1.2);
          ctx.bezierCurveTo(sway + 8, 44 + len * 0.9, 22, 44 + len * 0.42, 19, 44);
          ctx.closePath();
          ctx.fill();

          const mid = ctx.createLinearGradient(0, 44, sway * 0.4, 44 + len * 0.88);
          mid.addColorStop(0, '#FFFFFF');
          mid.addColorStop(0.35, '#FDE047');
          mid.addColorStop(0.75, '#FB7185');
          mid.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = mid;
          ctx.beginPath();
          ctx.moveTo(-11, 44);
          ctx.quadraticCurveTo(-8, 44 + len * 0.45, sway * 0.4, 44 + len * 0.88);
          ctx.quadraticCurveTo(8, 44 + len * 0.45, 11, 44);
          ctx.closePath();
          ctx.fill();

          for (let i = 0; i < 6; i++) {
            const prog = (t * 2.5 + i * 0.165) % 1;
            const sy = 48 + prog * len * 1.08;
            const sx = Math.sin(t * 10 + i * 2.1) * (8 + prog * 22);
            ctx.globalAlpha = 1 - prog;
            drawStar4(ctx, sx, sy, 6 * (1 - prog * 0.35), i % 2 ? '#FDE047' : '#F472B6', t * 4 + i);
          }
          ctx.globalAlpha = 1;
        } else {
          const sway = Math.sin(t * 21) * 4;
          const outer = ctx.createLinearGradient(0, 44, sway, 44 + len * 1.08);
          outer.addColorStop(0, '#FF6D00');
          outer.addColorStop(0.55, '#FF3D00');
          outer.addColorStop(1, 'rgba(255,61,0,0)');
          ctx.fillStyle = outer;
          ctx.beginPath();
          ctx.moveTo(-16, 44);
          ctx.quadraticCurveTo(-14, 44 + len * 0.55, sway, 44 + len * 1.08);
          ctx.quadraticCurveTo(14, 44 + len * 0.55, 16, 44);
          ctx.closePath();
          ctx.fill();

          const mid = ctx.createLinearGradient(0, 44, sway * 0.5, 44 + len * 0.78);
          mid.addColorStop(0, '#FFF176');
          mid.addColorStop(0.7, '#FFB300');
          mid.addColorStop(1, 'rgba(255,179,0,0)');
          ctx.fillStyle = mid;
          ctx.beginPath();
          ctx.moveTo(-10, 44);
          ctx.quadraticCurveTo(-8, 44 + len * 0.45, sway * 0.5, 44 + len * 0.78);
          ctx.quadraticCurveTo(8, 44 + len * 0.45, 10, 44);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = 'rgba(255,253,235,0.95)';
          ctx.beginPath();
          ctx.moveTo(-5.5, 44);
          ctx.quadraticCurveTo(0, 44 + len * 0.42, 5.5, 44);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Shaded wings (distinct silhouette + dedicated color per wing tier)
      const wMain = wObj.main || b.main;
      const wDark = wObj.dark || b.dark;
      const wAcc = wObj.accent || 'rgba(255,255,255,0.34)';
      const finGradL = ctx.createLinearGradient(-50, 10, -20, 52);
      finGradL.addColorStop(0, wMain);
      finGradL.addColorStop(1, wDark);
      const finGradR = ctx.createLinearGradient(20, 10, 50, 52);
      finGradR.addColorStop(0, wDark);
      finGradR.addColorStop(1, '#1E293B');

      if (wStyle === 'delta') {
        ctx.fillStyle = finGradL;
        ctx.beginPath(); ctx.moveTo(-21, 10); ctx.lineTo(-48, 52); ctx.lineTo(-19, 42); ctx.closePath(); ctx.fill();
        ctx.fillStyle = finGradR;
        ctx.beginPath(); ctx.moveTo(21, 10); ctx.lineTo(48, 52); ctx.lineTo(19, 42); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = wAcc; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-22, 15); ctx.lineTo(-44, 48); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(22, 15); ctx.lineTo(44, 48); ctx.stroke();
      } else if (wStyle === 'emerald') {
        ctx.fillStyle = finGradL;
        ctx.beginPath(); ctx.moveTo(-20, 8); ctx.bezierCurveTo(-46, 14, -52, 34, -44, 52); ctx.quadraticCurveTo(-30, 42, -19, 41); ctx.closePath(); ctx.fill();
        ctx.fillStyle = finGradR;
        ctx.beginPath(); ctx.moveTo(20, 8); ctx.bezierCurveTo(46, 14, 52, 34, 44, 52); ctx.quadraticCurveTo(30, 42, 19, 41); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = wAcc; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-22, 12); ctx.bezierCurveTo(-42, 18, -46, 33, -41, 47); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(22, 12); ctx.bezierCurveTo(42, 18, 46, 33, 41, 47); ctx.stroke();
      } else if (wStyle === 'turbo') {
        ctx.fillStyle = finGradL;
        ctx.beginPath(); ctx.moveTo(-21, 10); ctx.lineTo(-49, 32); ctx.lineTo(-49, 54); ctx.lineTo(-41, 54); ctx.lineTo(-39, 40); ctx.lineTo(-19, 42); ctx.closePath(); ctx.fill();
        ctx.fillStyle = finGradR;
        ctx.beginPath(); ctx.moveTo(21, 10); ctx.lineTo(49, 32); ctx.lineTo(49, 54); ctx.lineTo(41, 54); ctx.lineTo(39, 40); ctx.lineTo(19, 42); ctx.closePath(); ctx.fill();
        ctx.fillStyle = wAcc;
        ctx.fillRect(-48, 33, 4, 19);
        ctx.fillRect(44, 33, 4, 19);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-23, 15); ctx.lineTo(-44, 32); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(23, 15); ctx.lineTo(44, 32); ctx.stroke();
      } else if (wStyle === 'star') {
        ctx.fillStyle = finGradL;
        ctx.beginPath(); ctx.moveTo(-19, 2); ctx.bezierCurveTo(-49, 10, -56, 35, -45, 57); ctx.lineTo(-34, 46); ctx.lineTo(-18, 41); ctx.closePath(); ctx.fill();
        ctx.fillStyle = finGradR;
        ctx.beginPath(); ctx.moveTo(19, 2); ctx.bezierCurveTo(49, 10, 56, 35, 45, 57); ctx.lineTo(34, 46); ctx.lineTo(18, 41); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = wAcc; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-21, 7); ctx.quadraticCurveTo(-46, 18, -43, 50); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(21, 7); ctx.quadraticCurveTo(46, 18, 43, 50); ctx.stroke();
        drawStar4(ctx, -35, 31, 4.2, '#E0F2FE', t * 1.4);
        drawStar4(ctx, 35, 31, 4.2, '#E0F2FE', -t * 1.4);
      } else {
        ctx.fillStyle = finGradL;
        ctx.beginPath(); ctx.moveTo(-21, 18); ctx.quadraticCurveTo(-39, 26, -40, 48); ctx.lineTo(-20, 41); ctx.closePath(); ctx.fill();
        ctx.fillStyle = finGradR;
        ctx.beginPath(); ctx.moveTo(21, 18); ctx.quadraticCurveTo(39, 26, 40, 48); ctx.lineTo(20, 41); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-22, 21); ctx.quadraticCurveTo(-35, 29, -37, 43); ctx.stroke();
      }

      // Metallic nozzle bell with glowing throat
      const nozG = ctx.createLinearGradient(-16, 38, 16, 48);
      nozG.addColorStop(0, '#94A3B8');
      nozG.addColorStop(0.42, '#475569');
      nozG.addColorStop(1, '#1E293B');
      ctx.fillStyle = nozG;
      ctx.beginPath();
      ctx.moveTo(-13, 37); ctx.lineTo(13, 37); ctx.lineTo(18, 48); ctx.lineTo(-18, 48);
      ctx.closePath();
      ctx.fill();
      if (th > 0.05) {
        ctx.fillStyle =
          tr === 'stars' ? '#E0F2FE' :
          tr === 'cyan' ? '#CFFAFE' :
          tr === 'supernova' ? '#FDE047' :
          '#FFF3A8';
        ctx.beginPath(); ctx.ellipse(0, 47.5, 13, 3.2, 0, 0, 6.28); ctx.fill();
      }

      // Optional antenna spire behind nose tip
      if (noseStyle === 'antenna') {
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -54); ctx.lineTo(0, -76); ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath(); ctx.arc(0, -64, 3.6, 0, 6.28); ctx.fill();
        const pulse = 0.65 + 0.35 * Math.sin(t * 7.5);
        ctx.fillStyle = `rgba(56,189,248,${0.32 + pulse * 0.35})`;
        ctx.beginPath(); ctx.arc(0, -77, 7 + pulse * 2.5, 0, 6.28); ctx.fill();
        ctx.fillStyle = pulse > 0.8 ? '#FEF08A' : '#38BDF8';
        ctx.beginPath(); ctx.arc(0, -77, 3.8, 0, 6.28); ctx.fill();
      }

      // 3D cylindrical rocket body (clipped for pattern, nose, and specular highlight)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.bezierCurveTo(28, -30, 29, 10, 22, 41);
      ctx.lineTo(-22, 41);
      ctx.bezierCurveTo(-29, 10, -28, -30, 0, -58);
      ctx.closePath();
      const bodyG = ctx.createLinearGradient(-26, 0, 26, 0);
      bodyG.addColorStop(0, b.stripe);
      bodyG.addColorStop(0.24, b.main);
      bodyG.addColorStop(0.76, b.main);
      bodyG.addColorStop(1, b.dark);
      ctx.fillStyle = bodyG;
      ctx.fill();
      ctx.clip();

      // Hull pattern (musiclab unlocks)
      if (patStyle === 'notes') {
        ctx.fillStyle = 'rgba(255,250,235,0.92)';
        ctx.beginPath();
        ctx.moveTo(-28, 15); ctx.quadraticCurveTo(0, 22, 28, 15);
        ctx.lineTo(28, 30); ctx.quadraticCurveTo(0, 37, -28, 30);
        ctx.closePath();
        ctx.fill();
        const drawNote = (nx, ny) => {
          ctx.fillStyle = '#312E81';
          ctx.beginPath(); ctx.ellipse(nx, ny + 4, 3.2, 2.3, -0.3, 0, 6.28); ctx.fill();
          ctx.strokeStyle = '#312E81'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(nx + 2.5, ny + 3.5); ctx.lineTo(nx + 2.5, ny - 4.5); ctx.lineTo(nx + 6.5, ny - 2.5); ctx.stroke();
        };
        drawNote(-15, 23);
        drawNote(-1, 25.5);
        drawNote(13, 22.5);
      } else if (patStyle === 'bolts') {
        ctx.fillStyle = 'rgba(30,27,75,0.88)';
        ctx.beginPath();
        ctx.moveTo(-28, 16); ctx.quadraticCurveTo(0, 23, 28, 16);
        ctx.lineTo(28, 30); ctx.quadraticCurveTo(0, 37, -28, 30);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2.8;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-26, 26); ctx.lineTo(-18, 20); ctx.lineTo(-11, 28);
        ctx.lineTo(-3, 22); ctx.lineTo(5, 29); ctx.lineTo(13, 21);
        ctx.lineTo(20, 27); ctx.lineTo(26, 22);
        ctx.stroke();
      } else if (patStyle === 'stars') {
        ctx.fillStyle = '#1E1B4B';
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.moveTo(-28, 15); ctx.quadraticCurveTo(0, 22, 28, 15);
        ctx.lineTo(28, 30); ctx.quadraticCurveTo(0, 37, -28, 30);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        drawStar4(ctx, -13, 24.5, 5.2, '#FDE047', 0.15);
        drawStar4(ctx, 0, 26.5, 4.6, '#FFFFFF', 0);
        drawStar4(ctx, 13, 24.2, 5.2, '#7DD3FC', -0.15);
      } else if (patStyle === 'checker') {
        const sq = 7;
        for (let r = 0; r < 2; r++) {
          for (let c = -4; c <= 4; c++) {
            const x0 = c * sq;
            const curveY = 17 + Math.max(0, 1 - Math.abs(x0) / 30) * 4 + r * sq;
            ctx.fillStyle = (r + c + 10) % 2 === 0 ? '#0F172A' : '#FFFFFF';
            ctx.fillRect(x0, curveY, sq + 0.5, sq + 0.5);
          }
        }
      } else {
        ctx.fillStyle = b.stripe;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(-28, 17); ctx.quadraticCurveTo(0, 24, 28, 17);
        ctx.lineTo(28, 27); ctx.quadraticCurveTo(0, 34, -28, 27);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Shaded nose cone (math unlocks)
      let noseG;
      if (noseStyle === 'chrome') {
        noseG = ctx.createLinearGradient(-22, -40, 22, -32);
        noseG.addColorStop(0, '#FFFFFF');
        noseG.addColorStop(0.32, '#CBD5E1');
        noseG.addColorStop(0.7, '#64748B');
        noseG.addColorStop(1, '#334155');
      } else if (noseStyle === 'gold') {
        noseG = ctx.createLinearGradient(-22, -40, 22, -32);
        noseG.addColorStop(0, '#FEF9C3');
        noseG.addColorStop(0.38, '#FACC15');
        noseG.addColorStop(0.76, '#D97706');
        noseG.addColorStop(1, '#78350F');
      } else if (noseStyle === 'antenna') {
        noseG = ctx.createLinearGradient(-22, -40, 22, -32);
        noseG.addColorStop(0, '#94A3B8');
        noseG.addColorStop(0.5, '#334155');
        noseG.addColorStop(1, '#0F172A');
      } else if (noseStyle === 'crystal') {
        noseG = ctx.createLinearGradient(-22, -44, 22, -28);
        noseG.addColorStop(0, '#ECFEFF');
        noseG.addColorStop(0.4, '#67E8F9');
        noseG.addColorStop(0.78, '#0284C7');
        noseG.addColorStop(1, '#312E81');
      } else {
        noseG = ctx.createLinearGradient(-20, -45, 20, -25);
        noseG.addColorStop(0, b.main);
        noseG.addColorStop(0.55, b.dark);
        noseG.addColorStop(1, '#1E1B4B');
      }
      ctx.fillStyle = noseG;
      ctx.beginPath();
      ctx.moveTo(-24, -27); ctx.quadraticCurveTo(0, -20, 24, -27);
      ctx.lineTo(24, -62); ctx.lineTo(-24, -62);
      ctx.closePath();
      ctx.fill();

      if (noseStyle === 'crystal') {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-10, -25); ctx.lineTo(0, -23); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(224,242,254,0.32)';
        ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(11, -25); ctx.lineTo(0, -23); ctx.closePath(); ctx.fill();
      } else if (noseStyle === 'chrome' || noseStyle === 'gold') {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-24, -27); ctx.quadraticCurveTo(0, -20, 24, -27); ctx.stroke();
      }

      // Specular vertical highlight streak
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.moveTo(-13, -44); ctx.quadraticCurveTo(-20, -10, -14, 38);
      ctx.lineTo(-7, 38); ctx.quadraticCurveTo(-13, -10, -7, -47);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (noseStyle === 'crystal') {
        drawStar4(ctx, -5, -42, 4.8, '#FFFFFF', t * 1.2);
      }

      // Subtle body rim stroke
      ctx.strokeStyle = 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.bezierCurveTo(28, -30, 29, 10, 22, 41);
      ctx.lineTo(-22, 41);
      ctx.bezierCurveTo(-29, 10, -28, -30, 0, -58);
      ctx.closePath();
      ctx.stroke();

      // Center tail finlet OR world-section hull emblem badge
      if (badgeStyle === 'none') {
        ctx.fillStyle = b.dark;
        ctx.beginPath();
        ctx.moveTo(-3.5, 28); ctx.lineTo(0, 18); ctx.lineTo(3.5, 28);
        ctx.lineTo(3.5, 44); ctx.lineTo(-3.5, 44);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(0, 26);
        ctx.fillStyle = '#0F172A';
        ctx.beginPath(); ctx.arc(0, 0, 11.2, 0, 6.28); ctx.fill();
        ctx.fillStyle = badgeStyle === 'sun' ? '#FFFBEB' : badgeStyle === 'rainbow' ? '#F0F9FF' : badgeStyle === 'planet' ? '#1E1B4B' : '#FEF9C3';
        ctx.beginPath(); ctx.arc(0, 0, 9.6, 0, 6.28); ctx.fill();
        if (badgeStyle === 'sun') {
          ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 4.7, Math.sin(a) * 4.7);
            ctx.lineTo(Math.cos(a) * 7.6, Math.sin(a) * 7.6);
            ctx.stroke();
          }
          ctx.fillStyle = '#FACC15';
          ctx.beginPath(); ctx.arc(0, 0, 4, 0, 6.28); ctx.fill();
        } else if (badgeStyle === 'rainbow') {
          const rcols = ['#FF4D5E', '#FFB800', '#14C49B', '#2596FF'];
          rcols.forEach((c, i) => {
            ctx.strokeStyle = c; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(0, 3.2, 7.2 - i * 1.5, Math.PI, 0); ctx.stroke();
          });
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(-6, 4.2, 2.3, 0, 6.28); ctx.arc(6, 4.2, 2.3, 0, 6.28); ctx.fill();
        } else if (badgeStyle === 'planet') {
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, 6.28); ctx.fill();
          ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(0, 0.5, 8.2, 2.7, -0.35, 0, 6.28); ctx.stroke();
        } else if (badgeStyle === 'crown') {
          ctx.fillStyle = '#F59E0B';
          ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-6, 4.2); ctx.lineTo(-6.5, -2.5); ctx.lineTo(-2.4, 0.8);
          ctx.lineTo(0, -4.8); ctx.lineTo(2.4, 0.8); ctx.lineTo(6.5, -2.5);
          ctx.lineTo(6, 4.2); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.beginPath(); ctx.arc(0, 1.8, 1.3, 0, 6.28); ctx.fill();
        }
        ctx.restore();
      }

      // Double-beveled glass porthole with customizable frame (puzzle unlocks)
      if (winStyle === 'neon') {
        const ng = ctx.createRadialGradient(0, -2, 14, 0, -2, 24);
        ng.addColorStop(0, 'rgba(34,211,238,0.68)');
        ng.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = ng;
        ctx.beginPath(); ctx.arc(0, -2, 24, 0, 6.28); ctx.fill();
        ctx.fillStyle = '#06B6D4';
        ctx.beginPath(); ctx.arc(0, -2, 19, 0, 6.28); ctx.fill();
      } else if (winStyle === 'gold') {
        const wg = ctx.createLinearGradient(-19, -20, 19, 17);
        wg.addColorStop(0, '#FEF08A');
        wg.addColorStop(0.5, '#F59E0B');
        wg.addColorStop(1, '#92400E');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.arc(0, -2, 19, 0, 6.28); ctx.fill();
      } else if (winStyle === 'stars') {
        ctx.fillStyle = '#4338CA';
        ctx.beginPath(); ctx.arc(0, -2, 19.2, 0, 6.28); ctx.fill();
        ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, -2, 18.8, 0, 6.28); ctx.stroke();
      } else if (winStyle === 'rainbow') {
        const rCols = ['#FF4D5E', '#FF9F1C', '#FFD447', '#14C49B', '#2596FF', '#8B5CF6'];
        rCols.forEach((c, i) => {
          const a0 = -Math.PI / 2 + i * (Math.PI / 3);
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(0, -2);
          ctx.arc(0, -2, 19.5, a0, a0 + Math.PI / 3 + 0.04);
          ctx.closePath();
          ctx.fill();
        });
      } else {
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath(); ctx.arc(0, -2, 18.5, 0, 6.28); ctx.fill();
      }
      ctx.save();
      ctx.beginPath(); ctx.arc(0, -2, 15, 0, 6.28);
      const portG = ctx.createRadialGradient(-4, -7, 2, 0, -2, 17);
      portG.addColorStop(0, '#FFFFFF');
      portG.addColorStop(1, '#BDE9FF');
      ctx.fillStyle = portG;
      ctx.fill();
      ctx.clip();
      if (heroImg.complete && heroImg.naturalWidth > 0) {
        ctx.drawImage(heroImg, -15, -17, 30, 30);
      }
      // Curved glass sheen
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -2, 11.5, Math.PI * 1.15, Math.PI * 1.58); ctx.stroke();
      ctx.restore();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = winStyle === 'neon' ? '#ECFEFF' : winStyle === 'gold' ? '#FEF3C7' : '#F1F5F9';
      ctx.beginPath(); ctx.arc(0, -2, 15.5, 0, 6.28); ctx.stroke();
      if (winStyle === 'gold') {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.fillStyle = '#78350F';
          ctx.beginPath(); ctx.arc(Math.cos(a) * 17.3, -2 + Math.sin(a) * 17.3, 1.35, 0, 6.28); ctx.fill();
        }
      } else if (winStyle === 'stars') {
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          drawStar4(ctx, Math.cos(a) * 17.5, -2 + Math.sin(a) * 17.5, 3.6, '#FDE047', t * 1.2 + i);
        }
      }

      ctx.restore();
    }

    function drawCirrusCloud(ctx, x, y, w, h, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.28, 'rgba(255,255,255,0.68)');
      g.addColorStop(0.68, 'rgba(240,249,255,0.52)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.5, h * 0.42, -0.04, 0, 6.28);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.14, -h * 0.34, w * 0.30, h * 0.24, -0.08, 0, 6.28);
      ctx.fill();
      ctx.restore();
    }

    function drawPuffyCloud(ctx, x, y, s, alpha, tintShift = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.globalAlpha = alpha;
      // Soft atmospheric shadow underside
      ctx.fillStyle = tintShift > 0.5 ? '#A5C8EE' : '#CBE5FF';
      ctx.beginPath();
      ctx.arc(-22, 8, 13, 0, 6.28);
      ctx.arc(-4, 9, 17, 0, 6.28);
      ctx.arc(16, 8, 14, 0, 6.28);
      ctx.arc(28, 10, 9, 0, 6.28);
      ctx.fill();
      // Sunlit warm-cream top volume
      const tg = ctx.createLinearGradient(0, -24, 0, 12);
      tg.addColorStop(0, '#FFFDF7');
      tg.addColorStop(0.55, '#FFFFFF');
      tg.addColorStop(1, tintShift > 0.5 ? '#DCEBFF' : '#EAF4FF');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(-23, 5, 13, 0, 6.28);
      ctx.arc(-11, -3, 15, 0, 6.28);
      ctx.arc(3, -7, 19, 0, 6.28);
      ctx.arc(19, -1, 14, 0, 6.28);
      ctx.arc(29, 6, 10, 0, 6.28);
      ctx.fill();
      ctx.restore();
    }

    function drawBird(ctx, x, y, s, flap, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(30,58,95,0.58)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-9, flap * 4);
      ctx.quadraticCurveTo(-4, -3 - flap * 2, 0, 1);
      ctx.quadraticCurveTo(4, -3 - flap * 2, 9, flap * 4);
      ctx.stroke();
      ctx.restore();
    }

    function drawHotAirBalloon(ctx, x, y, s, t, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.rotate(Math.sin(t * 0.9) * 0.045);
      ctx.globalAlpha = alpha;
      // Ropes & wicker basket
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-5, 18); ctx.lineTo(-4, 28);
      ctx.moveTo(5, 18); ctx.lineTo(4, 28);
      ctx.stroke();
      // Subtle burner flicker
      if (Math.sin(t * 11) > 0.35) {
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath(); ctx.arc(0, 22, 2.2, 0, 6.28); ctx.fill();
      }
      ctx.fillStyle = '#B45309';
      ctx.beginPath(); ctx.roundRect(-6, 27, 12, 9, 2); ctx.fill();
      ctx.fillStyle = '#92400E';
      ctx.fillRect(-6, 27, 12, 2.2);
      // Striped balloon envelope
      const eg = ctx.createRadialGradient(-6, -8, 3, 0, -2, 22);
      eg.addColorStop(0, '#FFE4A3');
      eg.addColorStop(0.55, '#F97316');
      eg.addColorStop(1, '#BE123C');
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.bezierCurveTo(18, -24, 21, -2, 8, 16);
      ctx.lineTo(5, 19); ctx.lineTo(-5, 19); ctx.lineTo(-8, 16);
      ctx.bezierCurveTo(-21, -2, -18, -24, 0, -24);
      ctx.closePath();
      ctx.fillStyle = eg;
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = 'rgba(254,243,199,0.72)';
      ctx.beginPath(); ctx.ellipse(-7, -3, 4.5, 24, 0.14, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7, -3, 4.5, 24, -0.14, 0, 6.28); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(-8, -11, 5, 8, -0.25, 0, 6.28); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    function drawWeatherBalloon(ctx, x, y, t, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(226,232,240,0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(Math.sin(t * 1.4) * 1.5, 26); ctx.stroke();
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(Math.sin(t * 1.4) * 1.5 - 3, 25, 6, 4.5);
      const bg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 14);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.7, '#E0F2FE');
      bg.addColorStop(1, 'rgba(186,230,253,0.72)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, 6.28); ctx.fill();
      ctx.restore();
    }

    function drawVectorPlane(ctx, x, y, scale, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      // Dispersing twin contrails
      const cg = ctx.createLinearGradient(-150, 0, -14, 0);
      cg.addColorStop(0, 'rgba(255,255,255,0)');
      cg.addColorStop(0.6, 'rgba(255,255,255,0.28)');
      cg.addColorStop(1, 'rgba(255,255,255,0.75)');
      ctx.strokeStyle = cg;
      ctx.lineCap = 'round';
      ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(-148, -4.5); ctx.lineTo(-14, -2); ctx.stroke();
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-132, 6); ctx.lineTo(-14, 4.5); ctx.stroke();
      // Tail fin
      ctx.fillStyle = '#E11D48';
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-30, -13); ctx.lineTo(-14, -4); ctx.closePath(); ctx.fill();
      // Shaded fuselage
      const fg = ctx.createLinearGradient(0, -8, 0, 8);
      fg.addColorStop(0, '#FFFFFF');
      fg.addColorStop(0.65, '#F1F5F9');
      fg.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 7.6, 0, 0, 6.28); ctx.fill();
      // Cockpit & tiny cabin windows
      ctx.fillStyle = '#0284C7';
      ctx.beginPath(); ctx.ellipse(16, -2.2, 6.2, 3.0, 0.25, 0, 6.28); ctx.fill();
      ctx.fillStyle = '#E11D48';
      ctx.fillRect(-19, -0.5, 25, 2.3);
      ctx.fillStyle = 'rgba(254,249,195,0.9)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(-14 + i * 4.4, -2.8, 1.05, 0, 6.28); ctx.fill();
      }
      // Swept wing & engine pod
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(-16, 16); ctx.lineTo(-4, 16); ctx.lineTo(9, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath(); ctx.roundRect(-5, 6, 9, 4, 2); ctx.fill();
      ctx.restore();
    }

    function drawVectorSatellite(ctx, x, y, t, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 0.7) * 0.14 - 0.22);
      ctx.globalAlpha = alpha;
      // Solar wings with subtle sheen
      const wingG = ctx.createLinearGradient(-38, -8, -8, 8);
      wingG.addColorStop(0, '#1E3A8A');
      wingG.addColorStop(0.55, '#2563EB');
      wingG.addColorStop(1, '#38BDF8');
      ctx.fillStyle = wingG;
      ctx.fillRect(-38, -7, 24, 14);
      ctx.fillRect(14, -7, 24, 14);
      ctx.strokeStyle = 'rgba(252,211,77,0.85)';
      ctx.lineWidth = 1.0;
      ctx.strokeRect(-38, -7, 24, 14);
      ctx.strokeRect(14, -7, 24, 14);
      ctx.beginPath();
      ctx.moveTo(-26, -7); ctx.lineTo(-26, 7); ctx.moveTo(-38, 0); ctx.lineTo(-14, 0);
      ctx.moveTo(26, -7); ctx.lineTo(26, 7); ctx.moveTo(14, 0); ctx.lineTo(38, 0);
      ctx.stroke();
      // Connector truss & gold-foil module
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke();
      const modG = ctx.createLinearGradient(-9, 0, 9, 0);
      modG.addColorStop(0, '#FDE68A');
      modG.addColorStop(0.5, '#F59E0B');
      modG.addColorStop(1, '#92400E');
      ctx.fillStyle = modG;
      ctx.beginPath(); ctx.roundRect(-8.5, -10, 17, 20, 3); ctx.fill();
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-6, -13, 12, 4);
      // Dish & blinking telemetry LED
      ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 13.5, 6.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.fillStyle = Math.sin(t * 5) > 0 ? '#34D399' : '#064E3B';
      ctx.beginPath(); ctx.arc(0, -15, 2.3, 0, 6.28); ctx.fill();
      ctx.restore();
    }

    function drawVectorComet(ctx, x, y, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.22);
      ctx.globalAlpha = alpha;
      const tailG = ctx.createLinearGradient(0, 0, 108, 0);
      tailG.addColorStop(0, 'rgba(255,255,255,0.94)');
      tailG.addColorStop(0.28, 'rgba(125,211,252,0.68)');
      tailG.addColorStop(1, 'rgba(167,139,250,0)');
      ctx.fillStyle = tailG;
      ctx.beginPath();
      ctx.moveTo(0, -5.5); ctx.quadraticCurveTo(46, -10, 108, -1); ctx.quadraticCurveTo(46, 10, 0, 5.5);
      ctx.closePath(); ctx.fill();
      const headG = ctx.createRadialGradient(-2, 0, 1, 0, 0, 13);
      headG.addColorStop(0, '#FFFFFF');
      headG.addColorStop(0.45, '#7DD3FC');
      headG.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.fillStyle = headG;
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.28); ctx.fill();
      ctx.restore();
    }

    function drawAsteroid(ctx, x, y, r, rot, pts, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      const ag = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r * 1.15);
      ag.addColorStop(0, '#CBD5E1');
      ag.addColorStop(0.55, '#64748B');
      ag.addColorStop(1, '#1E293B');
      ctx.fillStyle = ag;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = pts[i][0] * r, py = pts[i][1] * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(15,23,42,0.34)';
      ctx.beginPath(); ctx.arc(r * 0.22, r * 0.14, r * 0.22, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.arc(-r * 0.26, -r * 0.18, r * 0.14, 0, 6.28); ctx.fill();
      ctx.restore();
    }

    function drawShootingStar(ctx, x0, y0, x1, y1, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const sg = ctx.createLinearGradient(x0, y0, x1, y1);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.7, 'rgba(186,230,253,0.65)');
      sg.addColorStop(1, '#FFFFFF');
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(x1, y1, 2.2, 0, 6.28); ctx.fill();
      ctx.restore();
    }

    function renderLaunchView() {
      body.classList.remove('shop-fit');
      const fuel = Math.max(0, Number(p.rocket.fuel) || 0);
      const preview = altForFuel(fuel);
      const pct = Math.min(100, Math.round((fuel / 52) * 100));
      const planetChips = ROCKET_LAYERS.map(l => {
        const got = (p.rocket.maxAltM || 0) >= l.altM;
        return `<span class="r-chip ${got ? 'on' : ''}">${rp(l.emoji)} ${l.name}</span>`;
      }).join('');

      body.innerHTML = `
        <div class="rocket-hud">
          <div class="r-fuel">
            <div><small>Топливный бак</small><b>${rp('⚡')} ${fuel} ${fmtRuPlural(fuel, 'звезда', 'звезды', 'звёзд')}</b></div>
            <div class="r-rec"><small>Рекорд</small><b>${p.rocket.maxAltM ? fmtAlt(p.rocket.maxAltM) : '—'}</b></div>
          </div>
          <div class="bar r-bar"><i style="width:${pct}%"></i></div>
          <p class="r-hint">${fuel > 0 ? `С этим топливом ракета долетит до цели «${rp(preview.layer.emoji)} ${preview.layer.name}» (~${fmtAlt(preview.altM)})!` : 'Бак пуст — пройди занятие, чтобы заправить ракету звёздами!'}</p>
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
            ? `<button type="button" class="big-btn r-launch-btn" id="btnLaunch" style="--c:#FF6B35;--cd:#D94A17;--fg:#fff;width:100%">${rp('🚀')} ЗАПУСТИТЬ РАКЕТУ! (${rp('⚡')} ${fuel})</button>`
            : `<button type="button" class="big-btn" id="btnGoLearn" style="--c:#14C49B;--cd:#0E9B79;--fg:#fff;width:100%">${rp('📚')} К занятиям за топливом</button>`}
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

      let W = 320, H = 320;
      let animTime = 0, lastNow = performance.now();
      let starScroll = 0, cloudScroll = 0;
      let lastProg = 0, flightU = 0, curSpeed = 0, curThrust = 0;
      let particles = [];
      let burstDone = false;

      function spawnParticle(pt) {
        if (particles.length >= 110) particles.shift();
        particles.push(pt);
      }

      function size() {
        if (!cv.isConnected || !cv.parentElement) return;
        const rect = cv.parentElement.getBoundingClientRect();
        W = Math.max(240, Math.round(rect.width));
        H = Math.max(180, Math.min(390, Math.round(rect.height || 260)));
        const dpr = Math.min(2, global.devicePixelRatio || 1);
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawScene(lastProg, animTime);
      }

      function updateParticles(dt, rocketX, rocketY, rScale) {
        const nozY = rocketY + 46 * rScale;
        const tr = p.rocket.trail || 'fire';

        // Billowing backlit launchpad steam clouds during countdown & early liftoff
        if (phase === 'countdown' || (phase === 'flying' && flightU < 0.24)) {
          const gy = H - 46 + lastProg * H * 0.92;
          const cnt = phase === 'countdown' ? 1 : 2;
          for (let i = 0; i < cnt; i++) {
            const side = Math.random() < 0.5 ? -1 : 1;
            const near = Math.random() < 0.48;
            spawnParticle({
              kind: 'smoke',
              x: W / 2 + side * (8 + Math.random() * 18),
              y: Math.min(H - 12, gy - 4),
              vx: side * (36 + Math.random() * 62),
              vy: -(6 + Math.random() * 24),
              r: 10 + Math.random() * 12,
              life: 0, maxLife: 0.95 + Math.random() * 0.7,
              col: near ? '#FFE4C4' : '#F8FAFC',
              fadeCol: '#FFFFFF'
            });
          }
        }

        // Exhaust sparks / rainbow dots / stars during flight
        if (phase === 'flying' && curThrust > 0.1) {
          const rainbowCols = ['#FF4D5E', '#FF9F1C', '#FFD447', '#14C49B', '#2596FF', '#A78BFA'];
          for (let i = 0; i < 2; i++) {
            const col = tr === 'rainbow'
              ? rainbowCols[Math.floor(Math.random() * rainbowCols.length)]
              : tr === 'stars'
                ? (Math.random() < 0.5 ? '#FFF3A8' : '#7DD3FC')
                : tr === 'cyan'
                  ? (Math.random() < 0.5 ? '#22D3EE' : '#A5F3FC')
                  : tr === 'supernova'
                    ? (Math.random() < 0.34 ? '#FDE047' : Math.random() < 0.5 ? '#F43F5E' : '#E879F9')
                    : (Math.random() < 0.5 ? '#FFD447' : '#FF7A2F');
            const isStarPart = tr === 'stars' || tr === 'supernova';
            spawnParticle({
              kind: isStarPart ? 'star' : 'spark',
              x: rocketX + (Math.random() - 0.5) * 18 * rScale,
              y: nozY + Math.random() * 8,
              vx: (Math.random() - 0.5) * 26,
              vy: 112 + curSpeed * 180 + Math.random() * 58,
              r: isStarPart ? 4 + Math.random() * 3.5 : 2.1 + Math.random() * 2.6,
              life: 0, maxLife: 0.42 + Math.random() * 0.34,
              col
            });
          }
        }

        // Soft airflow wisps ONLY inside atmosphere (no rain lines in space!)
        if (phase === 'flying' && lastProg < 3.1 && curSpeed > 0.45 && Math.random() < 0.55) {
          const airFade = 1 - smoothstep(2.1, 3.1, lastProg);
          spawnParticle({
            kind: 'streak',
            x: Math.random() * W,
            y: -25,
            vx: 0,
            vy: 300 + curSpeed * 240,
            r: 18 + Math.random() * 24,
            life: 0, maxLife: 0.78,
            col: `rgba(255,255,255,${(0.16 * airFade).toFixed(3)})`
          });
        }

        // Celebratory sparkles on arrival
        if (phase === 'done') {
          if (!burstDone) {
            burstDone = true;
            const ccols = ['#FFD447', '#FF6B8A', '#7DD3FC', '#A78BFA', '#34D399'];
            for (let i = 0; i < 26; i++) {
              const a = (i / 26) * 6.28 + Math.random() * 0.2;
              const sp = 50 + Math.random() * 110;
              spawnParticle({
                kind: 'star',
                x: rocketX, y: rocketY - 12,
                vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
                r: 4 + Math.random() * 4.5,
                life: 0, maxLife: 1.0 + Math.random() * 0.65,
                col: ccols[i % ccols.length]
              });
            }
          } else if (Math.random() < 0.12) {
            spawnParticle({
              kind: 'star',
              x: Math.random() * W, y: Math.random() * H * 0.8,
              vx: 0, vy: -12,
              r: 3.5 + Math.random() * 3,
              life: 0, maxLife: 0.9,
              col: Math.random() < 0.5 ? '#FFF3A8' : '#C4B5FD'
            });
          }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.life += dt;
          if (pt.life >= pt.maxLife) { particles.splice(i, 1); continue; }
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.kind === 'smoke') {
            pt.r += 26 * dt;
            pt.vx *= 0.965;
          }
        }
      }

      function drawParticles() {
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const k = pt.life / pt.maxLife;
          const a = 1 - k;
          if (pt.kind === 'smoke') {
            ctx.globalAlpha = a * 0.56;
            ctx.fillStyle = k < 0.35 ? pt.col : (pt.fadeCol || pt.col);
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 6.28); ctx.fill();
          } else if (pt.kind === 'streak') {
            ctx.globalAlpha = a;
            ctx.strokeStyle = pt.col;
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x, pt.y + pt.r); ctx.stroke();
          } else if (pt.kind === 'star') {
            ctx.globalAlpha = a;
            drawStar4(ctx, pt.x, pt.y, pt.r * (1 - k * 0.3), pt.col, pt.life * 3);
          } else {
            ctx.globalAlpha = a;
            ctx.fillStyle = pt.col;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * (1 - k * 0.45), 0, 6.28); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      function drawScene(prog, elapsed) {
        const maxLayerIdx = ROCKET_LAYERS.length - 1;
        const lFloat = Math.max(0, Math.min(maxLayerIdx, prog));
        const li = Math.floor(lFloat);
        const lf = smoothstep(0, 1, lFloat - li);
        const lA = ROCKET_LAYERS[li];
        const lB = ROCKET_LAYERS[Math.min(maxLayerIdx, li + 1)];

        // 3-stop smooth atmospheric sky gradient
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, lerpHex(lA.sky0, lB.sky0, lf));
        sky.addColorStop(0.54, lerpHex(lA.skyM || lA.sky0, lB.skyM || lB.sky0, lf));
        sky.addColorStop(1, lerpHex(lA.sky1, lB.sky1, lf));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Warm low-altitude sunlit atmospheric haze along the horizon (0..1.5)
        const hazeAlpha = 1 - smoothstep(0.55, 1.55, lFloat);
        if (hazeAlpha > 0.01) {
          const hg = ctx.createLinearGradient(0, H * 0.56, 0, H);
          hg.addColorStop(0, 'rgba(255,244,214,0)');
          hg.addColorStop(1, `rgba(255,238,200,${(0.36 * hazeAlpha).toFixed(3)})`);
          ctx.fillStyle = hg;
          ctx.fillRect(0, H * 0.56, W, H * 0.44);
        }

        // Delicate diagonal Milky Way band emerging softly in space (3.4+)
        const mwAlpha = smoothstep(3.4, 5.2, lFloat);
        if (mwAlpha > 0.01) {
          ctx.save();
          ctx.translate(W * 0.5, H * 0.46 + (lFloat - 5.0) * 14);
          ctx.rotate(-0.46);
          const mwLen = Math.hypot(W, H) * 0.85;
          const mwg = ctx.createLinearGradient(0, -H * 0.24, 0, H * 0.24);
          mwg.addColorStop(0, 'rgba(139,92,246,0)');
          mwg.addColorStop(0.34, `rgba(129,140,248,${(0.08 * mwAlpha).toFixed(3)})`);
          mwg.addColorStop(0.50, `rgba(216,180,254,${(0.14 * mwAlpha).toFixed(3)})`);
          mwg.addColorStop(0.66, `rgba(56,189,248,${(0.07 * mwAlpha).toFixed(3)})`);
          mwg.addColorStop(1, 'rgba(15,23,42,0)');
          ctx.fillStyle = mwg;
          ctx.fillRect(-mwLen, -H * 0.24, mwLen * 2, H * 0.48);
          for (let i = 0; i < milkyWayDust.length; i++) {
            const d = milkyWayDust[i];
            ctx.globalAlpha = mwAlpha * d.a;
            ctx.fillStyle = d.tint;
            ctx.beginPath();
            ctx.arc(d.u * W * 0.9 - W * 0.15, d.v * H * 1.15, d.r, 0, 6.28);
            ctx.fill();
          }
          ctx.restore();
        }

        // Sky-height-aware multi-depth twinkling stars (fade in from zenith downward!)
        const starAlpha = smoothstep(1.55, 3.25, lFloat);
        if (starAlpha > 0.01) {
          const fullSky = smoothstep(2.6, 3.7, lFloat);
          const stretch = lFloat >= 3.1 && phase === 'flying' ? curSpeed * 4.5 : 0;
          for (let i = 0; i < starsBg.length; i++) {
            const s = starsBg[i];
            const sy = ((s.y * H + starScroll * s.depth) % H + H) % H;
            const sx = s.x * W;
            const heightFade = clamp01(1.3 - (sy / H) * (1 - fullSky));
            const tw = 0.56 + 0.44 * Math.sin(elapsed * 2.8 + s.tw);
            const a = starAlpha * heightFade * tw;
            if (a < 0.02) continue;
            ctx.globalAlpha = a;
            if (stretch > 1.4 && i % 6 === 0 && s.depth > 0.7) {
              ctx.strokeStyle = s.tint;
              ctx.lineWidth = Math.max(0.8, s.r * 0.85);
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx, sy + stretch * s.depth);
              ctx.stroke();
            } else if (s.glint && a > 0.35) {
              drawStar4(ctx, sx, sy, s.r * 2.2, s.tint, 0);
            } else {
              ctx.fillStyle = s.tint;
              ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, 6.28); ctx.fill();
            }
          }
          ctx.globalAlpha = 1;
        }

        // Periodic diagonal shooting stars across space (3.2+)
        const meteorAlphaBase = smoothstep(3.2, 4.0, lFloat);
        if (meteorAlphaBase > 0.01) {
          for (let i = 0; i < shootingStars.length; i++) {
            const m = shootingStars[i];
            const cyc = (elapsed + m.offset) % m.period;
            if (cyc < 0.95) {
              const u = cyc / 0.95;
              const fade = Math.sin(u * Math.PI);
              const x1 = (m.x0 + m.dx * u) * W;
              const y1 = (m.y0 + m.dy * u) * H;
              const mag = Math.hypot(m.dx * W, m.dy * H) || 1;
              const x0 = x1 - ((m.dx * W) / mag) * m.len;
              const y0 = y1 - ((m.dy * H) / mag) * m.len;
              drawShootingStar(ctx, x0, y0, x1, y1, meteorAlphaBase * fade * 0.92);
            }
          }
        }

        // Layered soft cosmic nebula & rotating spiral galaxy (6.7+)
        const galAlpha = smoothstep(6.7, 7.85, lFloat);
        if (galAlpha > 0.01) {
          ctx.save();
          const gx = W * 0.48, gy = H * 0.28 + (lFloat - 7.8) * 18;
          ctx.globalAlpha = galAlpha;
          // Ambient nebula clouds
          const neb1 = ctx.createRadialGradient(gx - 38, gy - 12, 8, gx - 38, gy - 12, 130);
          neb1.addColorStop(0, 'rgba(139,92,246,0.34)');
          neb1.addColorStop(0.55, 'rgba(236,72,153,0.16)');
          neb1.addColorStop(1, 'rgba(15,23,42,0)');
          ctx.fillStyle = neb1;
          ctx.beginPath(); ctx.arc(gx - 38, gy - 12, 130, 0, 6.28); ctx.fill();

          const neb2 = ctx.createRadialGradient(gx + 44, gy + 18, 6, gx + 44, gy + 18, 115);
          neb2.addColorStop(0, 'rgba(56,189,248,0.28)');
          neb2.addColorStop(0.6, 'rgba(99,102,241,0.14)');
          neb2.addColorStop(1, 'rgba(15,23,42,0)');
          ctx.fillStyle = neb2;
          ctx.beginPath(); ctx.arc(gx + 44, gy + 18, 115, 0, 6.28); ctx.fill();

          ctx.translate(gx, gy);
          ctx.rotate(-0.18);
          ctx.scale(1, 0.56);
          const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 62);
          core.addColorStop(0, 'rgba(255,253,240,0.95)');
          core.addColorStop(0.32, 'rgba(253,224,71,0.55)');
          core.addColorStop(0.65, 'rgba(196,181,253,0.32)');
          core.addColorStop(1, 'rgba(15,23,42,0)');
          ctx.fillStyle = core;
          ctx.beginPath(); ctx.arc(0, 0, 62, 0, 6.28); ctx.fill();

          ctx.rotate(elapsed * 0.14);
          for (let arm = 0; arm < 3; arm++) {
            ctx.save();
            ctx.rotate((arm * Math.PI * 2) / 3);
            for (let k = 0; k < 14; k++) {
              const t = k / 13;
              const a = 0.25 + t * 2.15;
              const rad = a * 34;
              const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
              const puffR = (1 - t * 0.52) * 20 + 6;
              const pg = ctx.createRadialGradient(px, py, 1, px, py, puffR);
              if (arm % 2 === 0) {
                pg.addColorStop(0, `rgba(216,180,254,${(0.28 * (1 - t * 0.55)).toFixed(3)})`);
                pg.addColorStop(0.55, `rgba(139,92,246,${(0.11 * (1 - t * 0.6)).toFixed(3)})`);
              } else {
                pg.addColorStop(0, `rgba(186,230,253,${(0.24 * (1 - t * 0.55)).toFixed(3)})`);
                pg.addColorStop(0.55, `rgba(99,102,241,${(0.10 * (1 - t * 0.6)).toFixed(3)})`);
              }
              pg.addColorStop(1, 'rgba(15,23,42,0)');
              ctx.fillStyle = pg;
              ctx.beginPath(); ctx.arc(px, py, puffR, 0, 6.28); ctx.fill();
              if (k % 2 === 1) {
                const jx = px + Math.sin(k * 3.7 + arm) * 6;
                const jy = py + Math.cos(k * 2.9 + arm) * 5;
                ctx.fillStyle = k < 6 ? 'rgba(254,249,195,0.78)' : 'rgba(224,242,254,0.70)';
                ctx.beginPath(); ctx.arc(jx, jy, k % 4 === 1 ? 1.7 : 1.15, 0, 6.28); ctx.fill();
              }
            }
            ctx.restore();
          }
          ctx.restore();
        }

        // Layer 0: Distant mountains, sunlit countryside, birds, houses, trees & animated gantry (0..1.55)
        const groundAlpha = 1 - smoothstep(1.0, 1.55, lFloat);
        if (groundAlpha > 0.01) {
          const drop = lFloat * H * 0.92;
          const mDrop = drop * 0.42;
          const gy = H - 48 + drop;
          const mBase = H - 56 + mDrop;
          ctx.save();
          ctx.globalAlpha = groundAlpha;

          // Warm glowing sun with subtle crepuscular corona (0..1.4)
          const sunFade = 1 - smoothstep(0.95, 1.45, lFloat);
          const sunX = W * 0.17, sunY = H * 0.21 + drop * 0.22;
          if (sunFade > 0.01) {
            const sunRays = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 96);
            sunRays.addColorStop(0, `rgba(255,248,200,${(0.92 * sunFade).toFixed(3)})`);
            sunRays.addColorStop(0.28, `rgba(255,224,115,${(0.42 * sunFade).toFixed(3)})`);
            sunRays.addColorStop(0.62, `rgba(255,200,120,${(0.14 * sunFade).toFixed(3)})`);
            sunRays.addColorStop(1, 'rgba(255,200,120,0)');
            ctx.fillStyle = sunRays;
            ctx.beginPath(); ctx.arc(sunX, sunY, 96, 0, 6.28); ctx.fill();
            ctx.fillStyle = '#FFF3B0';
            ctx.beginPath(); ctx.arc(sunX, sunY, 21, 0, 6.28); ctx.fill();
          }

          // Distant misty mountain range (slower parallax + atmospheric perspective)
          const mtG = ctx.createLinearGradient(0, mBase - 78, 0, mBase + 20);
          mtG.addColorStop(0, 'rgba(134,179,214,0.82)');
          mtG.addColorStop(1, 'rgba(179,217,242,0.45)');
          ctx.fillStyle = mtG;
          ctx.beginPath();
          ctx.moveTo(0, mBase + 30);
          ctx.lineTo(0, mBase - 26);
          ctx.lineTo(W * 0.16, mBase - 62);
          ctx.lineTo(W * 0.31, mBase - 30);
          ctx.lineTo(W * 0.49, mBase - 72);
          ctx.lineTo(W * 0.68, mBase - 32);
          ctx.lineTo(W * 0.86, mBase - 64);
          ctx.lineTo(W, mBase - 24);
          ctx.lineTo(W, mBase + 30);
          ctx.closePath();
          ctx.fill();

          // Soaring V-wing birds in lower sky (0..0.95)
          const birdAlpha = 1 - smoothstep(0.65, 0.98, lFloat);
          if (birdAlpha > 0.02) {
            birdsSeed.forEach(b => {
              const bx = ((b.x0 * W + elapsed * b.sp) % (W + 40)) - 20;
              const by = b.y0 * H + drop * 0.32 + Math.sin(elapsed * 2.1 + b.ph) * 5;
              const flap = Math.sin(elapsed * 6.5 + b.ph);
              drawBird(ctx, bx, by, b.s, flap, birdAlpha * groundAlpha);
            });
          }

          // Back rolling hill
          const hillG = ctx.createLinearGradient(0, gy - 54, 0, gy + 24);
          hillG.addColorStop(0, '#4FB368');
          hillG.addColorStop(1, '#2E7D32');
          ctx.fillStyle = hillG;
          ctx.beginPath();
          ctx.moveTo(0, gy + 14);
          ctx.quadraticCurveTo(W * 0.28, gy - 52, W * 0.60, gy - 14);
          ctx.quadraticCurveTo(W * 0.85, gy - 46, W, gy - 6);
          ctx.lineTo(W, H + 40); ctx.lineTo(0, H + 40);
          ctx.closePath(); ctx.fill();

          // Front meadow
          const mg = ctx.createLinearGradient(0, gy - 6, 0, gy + 64);
          mg.addColorStop(0, '#6BC46D');
          mg.addColorStop(1, '#2E7D32');
          ctx.fillStyle = mg;
          ctx.fillRect(0, gy, W, H + 50);

          // Winding light country path to launchpad
          ctx.fillStyle = 'rgba(241,234,210,0.65)';
          ctx.beginPath();
          ctx.moveTo(W * 0.5 - 24, gy);
          ctx.quadraticCurveTo(W * 0.42, gy + 22, W * 0.36, gy + 54);
          ctx.lineTo(W * 0.52, gy + 54);
          ctx.quadraticCurveTo(W * 0.54, gy + 22, W * 0.5 + 24, gy);
          ctx.closePath();
          ctx.fill();

          // Rounded leafy trees & swaying layered pines
          const sway = Math.sin(elapsed * 1.4) * 1.8;
          const drawPine = (tx, ts) => {
            ctx.fillStyle = '#6D4C41';
            ctx.fillRect(tx - 3 * ts, gy - 8 * ts, 6 * ts, 10 * ts);
            ctx.fillStyle = '#256B2A';
            ctx.beginPath(); ctx.moveTo(tx - 14 * ts, gy - 8 * ts); ctx.lineTo(tx + sway * 0.6, gy - 32 * ts); ctx.lineTo(tx + 14 * ts, gy - 8 * ts); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#3F9E4A';
            ctx.beginPath(); ctx.moveTo(tx - 11 * ts, gy - 20 * ts); ctx.lineTo(tx + sway, gy - 41 * ts); ctx.lineTo(tx + 11 * ts, gy - 20 * ts); ctx.closePath(); ctx.fill();
          };
          const drawLeafy = (tx, ts) => {
            ctx.fillStyle = '#795548';
            ctx.fillRect(tx - 2.6 * ts, gy - 14 * ts, 5.2 * ts, 16 * ts);
            ctx.fillStyle = '#388E3C';
            ctx.beginPath(); ctx.arc(tx + sway * 0.5, gy - 22 * ts, 12 * ts, 0, 6.28); ctx.fill();
            ctx.fillStyle = '#66BB6A';
            ctx.beginPath(); ctx.arc(tx - 5 * ts + sway * 0.5, gy - 25 * ts, 8 * ts, 0, 6.28); ctx.fill();
            ctx.beginPath(); ctx.arc(tx + 5 * ts + sway * 0.5, gy - 20 * ts, 7.5 * ts, 0, 6.28); ctx.fill();
          };
          drawPine(Math.max(74, W * 0.23), 0.92);
          drawLeafy(Math.max(96, W * 0.30), 0.78);
          drawPine(Math.min(W - 84, W * 0.77), 1.0);
          drawLeafy(Math.min(W - 106, W * 0.70), 0.72);

          // Cozy village houses with roof eaves, glowing windows & chimney smoke
          [[20, '#FFE4C4', '#D9433D'], [W - 68, '#FFF5B8', '#5E35B1']].forEach(([hx, wc, rc]) => {
            ctx.fillStyle = wc;
            ctx.fillRect(hx, gy - 30, 44, 30);
            ctx.fillStyle = '#6D4C41';
            ctx.fillRect(hx + 30, gy - 48, 8, 16);
            ctx.fillStyle = rc;
            ctx.beginPath(); ctx.moveTo(hx - 7, gy - 29); ctx.lineTo(hx + 22, gy - 54); ctx.lineTo(hx + 51, gy - 29); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,0.08)';
            ctx.fillRect(hx, gy - 30, 44, 3);
            ctx.fillStyle = '#FFF9C4';
            ctx.fillRect(hx + 9, gy - 21, 11, 10);
            ctx.fillRect(hx + 25, gy - 21, 11, 10);
            ctx.strokeStyle = '#8D6E63'; ctx.lineWidth = 1.4;
            ctx.strokeRect(hx + 9, gy - 21, 11, 10);
            ctx.strokeRect(hx + 25, gy - 21, 11, 10);
            for (let pIdx = 0; pIdx < 2; pIdx++) {
              const drift = ((elapsed * 14 + pIdx * 10) % 20);
              const chY = gy - 50 - drift;
              const chX = hx + 34 + Math.sin(elapsed * 2 + pIdx) * 3 + drift * 0.35;
              ctx.fillStyle = `rgba(255,255,255,${(0.50 * (1 - drift / 20)).toFixed(2)})`;
              ctx.beginPath(); ctx.arc(chX, chY, 3.8 + drift * 0.14, 0, 6.28); ctx.fill();
            }
          });

          // Launchpad concrete + warm blast trench glow during countdown/liftoff
          if (phase === 'countdown' || (phase === 'flying' && flightU < 0.25)) {
            const bl = phase === 'countdown' ? (0.45 + 0.2 * Math.sin(elapsed * 22)) : (0.9 * (1 - flightU / 0.25));
            const bg = ctx.createRadialGradient(W / 2, gy - 6, 4, W / 2, gy - 6, 62);
            bg.addColorStop(0, `rgba(255,196,88,${(0.75 * bl).toFixed(3)})`);
            bg.addColorStop(0.55, `rgba(255,110,48,${(0.32 * bl).toFixed(3)})`);
            bg.addColorStop(1, 'rgba(255,110,48,0)');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(W / 2, gy - 6, 62, 0, 6.28); ctx.fill();
          }
          ctx.fillStyle = '#94A3B8';
          ctx.beginPath(); ctx.roundRect(W / 2 - 54, gy - 8, 108, 14, 6); ctx.fill();
          ctx.fillStyle = '#475569';
          ctx.fillRect(W / 2 - 40, gy - 2, 80, 5);

          // Red-and-white truss gantry tower + retractable umbilical arm
          const tx = W / 2 + 34;
          const armOpen = phase === 'flying' ? smoothstep(0, 0.18, flightU) : (phase === 'done' ? 1 : 0);
          ctx.save();
          ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2.6;
          ctx.strokeRect(tx, gy - 90, 12, 82);
          ctx.beginPath();
          for (let y = 0; y < 78; y += 16) {
            ctx.strokeStyle = (Math.floor(y / 16) % 2 === 0) ? '#EF4444' : '#F8FAFC';
            ctx.beginPath();
            ctx.moveTo(tx, gy - 8 - y); ctx.lineTo(tx + 12, gy - 24 - y);
            ctx.moveTo(tx + 12, gy - 8 - y); ctx.lineTo(tx, gy - 24 - y);
            ctx.stroke();
          }
          // Swinging service arm
          ctx.save();
          ctx.translate(tx, gy - 54);
          ctx.rotate(armOpen * 0.72);
          ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-24, 0); ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(-25, -2.5, 5, 5);
          ctx.restore();
          ctx.fillStyle = Math.sin(elapsed * 5) > 0 ? '#FF4D5E' : '#7F1D1D';
          ctx.beginPath(); ctx.arc(tx + 6, gy - 94, 3.6, 0, 6.28); ctx.fill();
          ctx.restore();
          ctx.restore();
        }

        // Far wispy cirrus clouds (strictly upper sky while idle!)
        const cirrusAlpha = bandAlpha(lFloat, -0.1, 0.4, 1.8, 2.5);
        if (cirrusAlpha > 0.01) {
          cloudsFar.forEach(cl => {
            const rawY = ((cl.oy * H + cloudScroll * cl.d) % (H + 70) + (H + 70)) % (H + 70) - 35;
            if (lFloat < 0.15 && rawY > H * 0.44) return;
            const x = cl.cx * W + Math.sin(elapsed * 0.25 + cl.oy * 6) * 14;
            drawCirrusCloud(ctx, x, rawY, cl.w, cl.h, cirrusAlpha * 0.78);
          });
        }

        // Soft feathered rainbow & drifting striped hot-air balloon (0.35..1.95)
        const rbAlpha = bandAlpha(lFloat, 0.35, 0.72, 1.4, 1.95);
        if (rbAlpha > 0.01) {
          ctx.save();
          const rbX = W * 0.80, rbY = H * 0.74 + (lFloat - 0.85) * 95;
          ctx.globalAlpha = rbAlpha * 0.18;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 42;
          ctx.beginPath(); ctx.arc(rbX, rbY, 84, Math.PI, Math.PI * 1.72); ctx.stroke();
          ctx.globalAlpha = rbAlpha * 0.50;
          const rbCols = ['#FF4D5E', '#FF9A3D', '#FFD447', '#22C55E', '#38BDF8', '#8B5CF6'];
          rbCols.forEach((c, i) => {
            ctx.strokeStyle = c; ctx.lineWidth = 5.5;
            ctx.beginPath(); ctx.arc(rbX, rbY, 98 - i * 5.8, Math.PI, Math.PI * 1.72); ctx.stroke();
          });
          ctx.restore();
        }
        const balAlpha = bandAlpha(lFloat, 0.42, 0.78, 1.25, 1.65);
        if (balAlpha > 0.01) {
          const bx = W * 0.19 + Math.sin(elapsed * 0.55) * 10;
          const by = H * 0.38 + (lFloat - 0.9) * H * 0.55 + Math.cos(elapsed * 0.8) * 5;
          drawHotAirBalloon(ctx, bx, by, 0.88, elapsed, balAlpha);
        }

        // Mid cumulus clouds (kept strictly above houses & trees while idle lFloat < 0.15)
        const cloudAlpha = bandAlpha(lFloat, -0.2, 0.35, 1.85, 2.75);
        const cloudTint = smoothstep(1.3, 2.4, lFloat);
        if (cloudAlpha > 0.01) {
          cloudsMid.forEach(cl => {
            if (lFloat < 0.15 && !cl.upper) return;
            const y = ((cl.oy * H + cloudScroll * cl.d) % (H + 90) + (H + 90)) % (H + 90) - 45;
            if (lFloat < 0.15 && y > H * 0.44) return;
            const x = cl.cx * W + Math.sin(elapsed * 0.38 + cl.oy * 8) * 11;
            drawPuffyCloud(ctx, x, y, cl.s, cloudAlpha * 0.82, cloudTint);
          });
        }

        // Receding soft cloud-deck sea below the rocket as it punches above the clouds (1.5..2.85)
        const deckAlpha = bandAlpha(lFloat, 1.48, 1.92, 2.35, 2.85);
        if (deckAlpha > 0.01) {
          const dy = H * 0.76 + (lFloat - 1.85) * H * 0.38;
          ctx.save();
          ctx.globalAlpha = deckAlpha * 0.85;
          const dg = ctx.createLinearGradient(0, dy - 18, 0, H + 20);
          dg.addColorStop(0, 'rgba(255,255,255,0.92)');
          dg.addColorStop(0.45, 'rgba(224,242,254,0.88)');
          dg.addColorStop(1, 'rgba(186,230,253,0.4)');
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.moveTo(-20, H + 30);
          for (let x = -20; x <= W + 40; x += 38) {
            ctx.arc(x, dy + Math.sin(x * 0.05 + elapsed * 0.6) * 5, 28, Math.PI, Math.PI * 2);
          }
          ctx.lineTo(W + 40, H + 30);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // High-altitude airliner & stratospheric weather balloon (1.3..3.3)
        const planeAlpha = bandAlpha(lFloat, 1.3, 1.72, 2.42, 3.02);
        if (planeAlpha > 0.01) {
          const px = ((elapsed * 92) % (W + 190)) - 95;
          const py = H * 0.30 + Math.sin(elapsed * 1.3) * 7;
          drawVectorPlane(ctx, px, py, 0.92, planeAlpha);
        }
        const wbAlpha = bandAlpha(lFloat, 2.1, 2.48, 2.95, 3.35);
        if (wbAlpha > 0.01) {
          const wx = W * 0.78 + Math.sin(elapsed * 0.45) * 9;
          const wy = H * 0.28 + (lFloat - 2.65) * 65 + Math.cos(elapsed * 0.7) * 5;
          drawWeatherBalloon(ctx, wx, wy, elapsed, wbAlpha);
        }

        // Near fluffy cloud wisps (only once flying past idle)
        if (cloudAlpha > 0.01 && lFloat >= 0.25) {
          cloudsNear.forEach(cl => {
            const y = ((cl.oy * H + cloudScroll * cl.d) % (H + 110) + (H + 110)) % (H + 110) - 55;
            const x = cl.cx * W + Math.sin(elapsed * 0.32 + cl.oy * 7) * 14;
            drawPuffyCloud(ctx, x, y, cl.s, cloudAlpha * 0.42, cloudTint);
          });
        }

        // Curved Earth limb with Rayleigh blue rim, sunrise terminator & organic continents (2.0..5.6)
        const earthAlpha = bandAlpha(lFloat, 2.0, 2.75, 4.45, 5.55);
        if (earthAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = earthAlpha;
          const R = Math.max(260, W * 0.74);
          const ey = H + R * 0.68 + (lFloat - 2.9) * H * 0.42;

          // Multi-layer Rayleigh blue atmospheric glow
          const rim = ctx.createRadialGradient(W / 2, ey, R - 4, W / 2, ey, R + 38);
          rim.addColorStop(0, 'rgba(125,211,252,0.88)');
          rim.addColorStop(0.35, 'rgba(56,189,248,0.45)');
          rim.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = rim;
          ctx.beginPath(); ctx.arc(W / 2, ey, R + 38, 0, 6.28); ctx.fill();

          const eg = ctx.createRadialGradient(W * 0.40, ey - R * 0.62, 18, W / 2, ey, R);
          eg.addColorStop(0, '#38BDF8');
          eg.addColorStop(0.45, '#1D4ED8');
          eg.addColorStop(0.85, '#172554');
          eg.addColorStop(1, '#0B1120');
          ctx.fillStyle = eg;
          ctx.beginPath(); ctx.arc(W / 2, ey, R, 0, 6.28); ctx.fill();
          ctx.save();
          ctx.clip();
          // Organic multi-curve continents
          ctx.fillStyle = 'rgba(74,222,128,0.48)';
          ctx.beginPath();
          ctx.moveTo(W * 0.16, ey - R * 0.84);
          ctx.bezierCurveTo(W * 0.25, ey - R * 0.94, W * 0.39, ey - R * 0.91, W * 0.44, ey - R * 0.83);
          ctx.bezierCurveTo(W * 0.40, ey - R * 0.77, W * 0.26, ey - R * 0.74, W * 0.16, ey - R * 0.84);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(W * 0.56, ey - R * 0.84);
          ctx.bezierCurveTo(W * 0.64, ey - R * 0.93, W * 0.78, ey - R * 0.89, W * 0.84, ey - R * 0.78);
          ctx.bezierCurveTo(W * 0.74, ey - R * 0.73, W * 0.62, ey - R * 0.76, W * 0.56, ey - R * 0.84);
          ctx.fill();
          // Swirling cloud bands
          ctx.fillStyle = 'rgba(255,255,255,0.34)';
          const cShift = Math.sin(elapsed * 0.25) * 18;
          ctx.beginPath(); ctx.ellipse(W * 0.46 + cShift, ey - R * 0.91, 86, 9, 0.06, 0, 6.28); ctx.fill();
          ctx.beginPath(); ctx.ellipse(W * 0.72 - cShift * 0.6, ey - R * 0.84, 62, 7, -0.09, 0, 6.28); ctx.fill();
          ctx.restore();

          // Thin bright sunrise terminator arc on upper-left limb
          ctx.strokeStyle = 'rgba(224,242,254,0.85)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(W / 2, ey, R + 0.5, Math.PI * 1.24, Math.PI * 1.66);
          ctx.stroke();
          ctx.restore();
        }

        // Shimmering vertical-gradient Aurora Borealis curtains (2.3..4.6)
        const aurAlpha = bandAlpha(lFloat, 2.3, 3.0, 3.7, 4.6);
        if (aurAlpha > 0.01) {
          ctx.save();
          const curtains = [
            { yBase: 0.30, h: 68, freq: 0.015, sp: 1.0, c0: 'rgba(16,185,129,0.42)', c1: 'rgba(56,189,248,0.08)' },
            { yBase: 0.26, h: 58, freq: 0.019, sp: 1.4, c0: 'rgba(52,211,153,0.30)', c1: 'rgba(139,92,246,0.10)' },
            { yBase: 0.35, h: 50, freq: 0.012, sp: 0.8, c0: 'rgba(56,189,248,0.28)', c1: 'rgba(167,139,250,0.06)' }
          ];
          curtains.forEach(cur => {
            const topY = H * cur.yBase - cur.h;
            const botY = H * cur.yBase + 22;
            const ag = ctx.createLinearGradient(0, botY, 0, topY);
            ag.addColorStop(0, 'rgba(16,185,129,0)');
            ag.addColorStop(0.28, cur.c0);
            ag.addColorStop(0.72, cur.c1);
            ag.addColorStop(1, 'rgba(139,92,246,0)');
            ctx.globalAlpha = aurAlpha;
            ctx.fillStyle = ag;
            ctx.beginPath();
            for (let x = -10; x <= W + 10; x += 16) {
              const wave = Math.sin(x * cur.freq + elapsed * cur.sp) * 16;
              const y = H * cur.yBase + wave;
              x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            for (let x = W + 10; x >= -10; x -= 16) {
              const wave = Math.sin(x * cur.freq + elapsed * cur.sp + 0.5) * 12;
              ctx.lineTo(x, H * cur.yBase - cur.h + wave);
            }
            ctx.closePath();
            ctx.fill();
          });
          ctx.restore();
        }

        // Vector satellite & comet in orbit (3.3..5.6)
        const orbAlpha = bandAlpha(lFloat, 3.3, 3.85, 4.85, 5.6);
        if (orbAlpha > 0.01) {
          drawVectorSatellite(ctx, W * 0.20 + Math.sin(elapsed * 0.72) * 16, H * 0.25 + Math.cos(elapsed * 0.55) * 8, elapsed, orbAlpha);
          const cxCom = W + 70 - ((elapsed * 118) % (W + 210));
          drawVectorComet(ctx, cxCom, H * 0.17 + Math.sin(elapsed * 0.85) * 10, orbAlpha);
        }

        // Gently tumbling asteroid belt between Moon/Mars/Saturn (5.0..7.2)
        const astAlpha = bandAlpha(lFloat, 5.0, 5.55, 6.55, 7.2);
        if (astAlpha > 0.01) {
          asteroidsSeed.forEach(a => {
            const ay = ((a.y * H + starScroll * a.drift * 0.48) % (H + 60) + (H + 60)) % (H + 60) - 30;
            const ax = a.x * W + Math.sin(elapsed * 0.35 + a.rot0) * 10;
            drawAsteroid(ctx, ax, ay, a.r, a.rot0 + elapsed * a.vRot, a.pts, astAlpha * 0.88);
          });
        }

        // 3D-shaded Moon with terminator, maria, craters & waving flag (4.2..6.5)
        const moonAlpha = bandAlpha(lFloat, 4.2, 4.75, 5.65, 6.45);
        if (moonAlpha > 0.01) {
          const isDest = targetInfo && targetInfo.layerIdx === 5;
          const mx = W * 0.75;
          const my = isDest ? H * 0.27 + Math.sin(elapsed * 0.8) * 3 : H * (0.14 + clamp01((lFloat - 4.2) / 2.3) * 0.36);
          ctx.save();
          ctx.globalAlpha = moonAlpha;
          const mHalo = ctx.createRadialGradient(mx, my, 24, mx, my, 74);
          mHalo.addColorStop(0, 'rgba(226,232,240,0.38)');
          mHalo.addColorStop(1, 'rgba(226,232,240,0)');
          ctx.fillStyle = mHalo;
          ctx.beginPath(); ctx.arc(mx, my, 74, 0, 6.28); ctx.fill();

          ctx.save();
          ctx.beginPath(); ctx.arc(mx, my, 42, 0, 6.28);
          const mGrad = ctx.createRadialGradient(mx - 16, my - 16, 4, mx, my, 44);
          mGrad.addColorStop(0, '#F8FAFC');
          mGrad.addColorStop(0.58, '#CBD5E1');
          mGrad.addColorStop(1, '#475569');
          ctx.fillStyle = mGrad;
          ctx.fill();
          ctx.clip();
          // Soft lunar maria
          ctx.fillStyle = 'rgba(71,85,105,0.22)';
          ctx.beginPath(); ctx.ellipse(mx - 12, my - 2, 16, 12, -0.3, 0, 6.28); ctx.fill();
          ctx.beginPath(); ctx.ellipse(mx + 14, my + 8, 12, 14, 0.2, 0, 6.28); ctx.fill();
          // Rimmed craters with sunlit inner arc
          [[mx - 10, my - 10, 8.5], [mx + 12, my + 11, 10.5], [mx - 15, my + 14, 6], [mx + 15, my - 13, 5]].forEach(([x, y, r]) => {
            ctx.fillStyle = 'rgba(71,85,105,0.36)';
            ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill();
            ctx.strokeStyle = 'rgba(248,250,252,0.45)';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(x, y, r - 0.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
          });
          // Soft shadow terminator
          const term = ctx.createRadialGradient(mx - 20, my - 18, 10, mx + 12, my + 12, 54);
          term.addColorStop(0, 'rgba(15,23,42,0)');
          term.addColorStop(0.7, 'rgba(15,23,42,0.18)');
          term.addColorStop(1, 'rgba(15,23,42,0.58)');
          ctx.fillStyle = term;
          ctx.fillRect(mx - 44, my - 44, 88, 88);
          ctx.restore();

          if (phase === 'done' && reachedLayer >= 5) {
            ctx.fillStyle = '#E2E8F0';
            ctx.fillRect(mx - 1, my - 68, 3, 28);
            const wave = Math.sin(elapsed * 6) * 2.5;
            ctx.fillStyle = '#FF4D5E';
            ctx.beginPath();
            ctx.moveTo(mx + 2, my - 68);
            ctx.quadraticCurveTo(mx + 17, my - 70 + wave, mx + 34, my - 67);
            ctx.lineTo(mx + 34, my - 51);
            ctx.quadraticCurveTo(mx + 17, my - 54 + wave, mx + 2, my - 52);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 8.5px sans-serif';
            ctx.fillText(String(p.name || '').slice(0, 6), mx + 5, my - 57 + wave * 0.4);
          }
          ctx.restore();
        }

        // 3D-shaded Mars with dusty halo, organic terrain, polar cap & Phobos (5.2..7.5)
        const marsAlpha = bandAlpha(lFloat, 5.2, 5.8, 6.75, 7.5);
        if (marsAlpha > 0.01) {
          const isDest = targetInfo && targetInfo.layerIdx === 6;
          const rx = W * 0.22;
          const ry = isDest ? H * 0.28 + Math.sin(elapsed * 0.7) * 3 : H * (0.14 + clamp01((lFloat - 5.2) / 2.3) * 0.36);
          ctx.save();
          ctx.globalAlpha = marsAlpha;
          const mHalo = ctx.createRadialGradient(rx, ry, 20, rx, ry, 62);
          mHalo.addColorStop(0, 'rgba(251,146,60,0.42)');
          mHalo.addColorStop(1, 'rgba(249,115,22,0)');
          ctx.fillStyle = mHalo;
          ctx.beginPath(); ctx.arc(rx, ry, 62, 0, 6.28); ctx.fill();

          const rg = ctx.createRadialGradient(rx - 13, ry - 13, 3, rx, ry, 36);
          rg.addColorStop(0, '#FDBA74');
          rg.addColorStop(0.55, '#DC2626');
          rg.addColorStop(1, '#5F1D0E');
          ctx.save();
          ctx.beginPath(); ctx.arc(rx, ry, 34, 0, 6.28);
          ctx.fillStyle = rg;
          ctx.fill();
          ctx.clip();
          // Organic terrain patches (no rigid rectangles)
          ctx.fillStyle = 'rgba(124,45,18,0.34)';
          ctx.beginPath(); ctx.ellipse(rx - 10, ry - 2, 22, 8, -0.18, 0, 6.28); ctx.fill();
          ctx.beginPath(); ctx.ellipse(rx + 12, ry + 12, 20, 7, 0.22, 0, 6.28); ctx.fill();
          ctx.beginPath(); ctx.ellipse(rx - 16, ry + 16, 12, 5, -0.1, 0, 6.28); ctx.fill();
          // North polar ice cap
          const capG = ctx.createRadialGradient(rx - 2, ry - 32, 2, rx, ry - 30, 18);
          capG.addColorStop(0, 'rgba(255,251,245,0.92)');
          capG.addColorStop(1, 'rgba(255,237,213,0.0)');
          ctx.fillStyle = capG;
          ctx.beginPath(); ctx.ellipse(rx, ry - 28, 22, 11, 0, 0, 6.28); ctx.fill();
          ctx.restore();
          // Tiny orbiting Phobos
          const phA = elapsed * 0.9;
          ctx.fillStyle = '#CBD5E1';
          ctx.beginPath(); ctx.arc(rx + Math.cos(phA) * 48, ry + Math.sin(phA) * 18, 3.0, 0, 6.28); ctx.fill();
          ctx.restore();
        }

        // Split-ring Saturn with Cassini division, ring shadow & Titan (6.1..8.5)
        const satAlpha = smoothstep(6.1, 6.75, lFloat);
        if (satAlpha > 0.01) {
          const isDest = targetInfo && targetInfo.layerIdx === 7;
          const sx = W * 0.76;
          const sy = isDest ? H * 0.27 + Math.sin(elapsed * 0.7) * 3 : H * (0.14 + clamp01((lFloat - 6.1) / 2.2) * 0.26);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(-0.26);
          ctx.globalAlpha = satAlpha;
          // Back ring bands with delicate Cassini division
          ctx.strokeStyle = 'rgba(246,211,101,0.58)'; ctx.lineWidth = 5.2;
          ctx.beginPath(); ctx.ellipse(0, 0, 56, 15, 0, Math.PI, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(180,83,9,0.22)'; ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.ellipse(0, 0, 50.5, 13.5, 0, Math.PI, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(254,240,138,0.60)'; ctx.lineWidth = 7.4;
          ctx.beginPath(); ctx.ellipse(0, 0, 44.5, 11.9, 0, Math.PI, Math.PI * 2); ctx.stroke();
          // Planet sphere with curved ring shadow
          ctx.save();
          const sg = ctx.createRadialGradient(-9, -9, 3, 0, 0, 26);
          sg.addColorStop(0, '#FEF3C7');
          sg.addColorStop(0.55, '#F59E0B');
          sg.addColorStop(1, '#78350F');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, 6.28); ctx.fill();
          ctx.clip();
          ctx.fillStyle = 'rgba(180,83,9,0.26)';
          ctx.fillRect(-28, -9, 56, 5.5);
          ctx.fillRect(-28, 5, 56, 6.5);
          ctx.strokeStyle = 'rgba(69,26,3,0.34)';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 3, 30, 8, 0, 0.15, Math.PI - 0.15); ctx.stroke();
          ctx.restore();
          // Front ring bands with delicate Cassini gap
          ctx.strokeStyle = 'rgba(253,224,71,0.78)'; ctx.lineWidth = 5.2;
          ctx.beginPath(); ctx.ellipse(0, 0, 56, 15, 0, 0, Math.PI); ctx.stroke();
          ctx.strokeStyle = 'rgba(180,83,9,0.22)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.ellipse(0, 0, 50.5, 13.5, 0, 0, Math.PI); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,251,235,0.76)'; ctx.lineWidth = 7.4;
          ctx.beginPath(); ctx.ellipse(0, 0, 44.5, 11.9, 0, 0, Math.PI); ctx.stroke();
          // Tiny gleaming Titan
          const tA = elapsed * 0.5 + 1.2;
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath(); ctx.arc(Math.cos(tA) * 68, Math.sin(tA) * 20, 3.6, 0, 6.28); ctx.fill();
          ctx.restore();
        }

        // Smooth rocket position, organic bob, tilt, and shake
        const padY = H - 88;
        const cruiseY = H * 0.55;
        let rx = W / 2;
        let ry = padY;
        let tilt = 0;
        const rScale = H < 230 ? 0.76 : 0.90;

        if (phase === 'idle') {
          ry = padY + Math.sin(elapsed * 2.2) * 1.4;
        } else if (phase === 'countdown') {
          rx = W / 2 + Math.sin(elapsed * 52) * 1.8;
          ry = padY + Math.sin(elapsed * 42) * 0.7;
        } else if (phase === 'flying') {
          const liftoff = smoothstep(0, 0.22, flightU);
          ry = padY + (cruiseY - padY) * liftoff + Math.sin(elapsed * 3.0) * 3.2 * liftoff;
          const shakeFade = 1 - smoothstep(0, 0.28, flightU);
          rx = W / 2 + Math.sin(elapsed * 58) * 2.4 * shakeFade;
          tilt = Math.sin(elapsed * 1.9) * 0.03 * liftoff;
        } else {
          ry = cruiseY + Math.sin(elapsed * 2.3) * 4.5;
          tilt = Math.sin(elapsed * 1.4) * 0.032;
        }

        drawParticles();

        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(tilt);
        drawRocket(ctx, 0, 0, rScale, elapsed, phase === 'flying', curThrust);
        // Translucent aerodynamic vapor cone punching through dense atmosphere
        if (phase === 'flying' && curSpeed > 0.45 && lFloat >= 0.85 && lFloat <= 2.95) {
          const vA = bandAlpha(lFloat, 0.85, 1.35, 2.3, 2.95) * (curSpeed - 0.35) * 0.6;
          if (vA > 0.02) {
            ctx.save();
            ctx.globalAlpha = vA;
            ctx.strokeStyle = 'rgba(255,255,255,0.75)';
            ctx.lineWidth = 3.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-42 * rScale, -4 * rScale);
            ctx.quadraticCurveTo(0, -68 * rScale, 42 * rScale, -4 * rScale);
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();

        // Sleek vertical altitude progress rail on the right
        const railX = W - 12;
        const railTop = 52;
        const railBot = H - 18;
        const railH = Math.max(60, railBot - railTop);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(railX, railTop); ctx.lineTo(railX, railBot); ctx.stroke();
        const fracP = Math.max(0, Math.min(1, lFloat / maxLayerIdx));
        const curRailY = railBot - fracP * railH;
        const rg = ctx.createLinearGradient(0, railBot, 0, curRailY);
        rg.addColorStop(0, '#FF9F1C'); rg.addColorStop(1, '#38BDF8');
        ctx.strokeStyle = rg;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(railX, railBot); ctx.lineTo(railX, curRailY); ctx.stroke();
        for (let i = 0; i <= maxLayerIdx; i++) {
          const dy = railBot - (i / maxLayerIdx) * railH;
          ctx.fillStyle = lFloat >= i - 0.05 ? '#FFFFFF' : 'rgba(255,255,255,0.32)';
          ctx.beginPath(); ctx.arc(railX, dy, i === reachedLayer ? 3.2 : 2, 0, 6.28); ctx.fill();
        }
        ctx.fillStyle = '#FFE066';
        ctx.beginPath(); ctx.arc(railX, curRailY, 4.5, 0, 6.28); ctx.fill();
        ctx.restore();

        return { rx, ry, rScale };
      }

      const btnLaunch = body.querySelector('#btnLaunch');
      const btnGoLearn = body.querySelector('#btnGoLearn');
      if (btnGoLearn) btnGoLearn.onclick = () => C.go(C.home);

      let durMs = 6000;
      function loop(now) {
        if (!cv.isConnected || tab !== 'launch') return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
        lastNow = now;
        animTime += dt;

        if (phase === 'flying') {
          flightU = Math.min(1, (now - startTs) / durMs);
          const ease = easeInOutCubic(flightU);
          const targetProg = Math.max(0.65, targetInfo.layerIdx);
          curSpeed = Math.sin(flightU * Math.PI);
          curThrust = 0.45 + 0.55 * (1 - smoothstep(0.76, 1.0, flightU));
          lastProg = ease * targetProg;
          curAlt = altAtProg(lastProg, targetProg, targetInfo);
          altEl.textContent = fmtAlt(curAlt);

          if (rAudio && rAudio.setAtmosphere) {
            rAudio.setAtmosphere(1 - smoothstep(2.5, 4.5, lastProg));
          }

          const curL = Math.min(targetInfo.layerIdx, Math.floor(lastProg + 0.08));
          if (curL > reachedLayer && curL >= 0 && curL < ROCKET_LAYERS.length) {
            reachedLayer = curL;
            layEl.innerHTML = rp(`${ROCKET_LAYERS[curL].emoji} ${ROCKET_LAYERS[curL].name}`);
            layEl.classList.remove('pop');
            void layEl.offsetWidth;
            layEl.classList.add('pop');
            if (rAudio) rAudio.chime(curL);
          }

          if (flightU >= 1) {
            phase = 'done';
            curSpeed = 0;
            curThrust = 0;
            if (rAudio) { rAudio.stop(); rAudio = null; }
            C.sfx.win();
            const lay = targetInfo.layer;
            resultTimer = setTimeout(() => {
              if (!cv.isConnected || phase !== 'done') return;
              resEl.style.display = 'flex';
              resEl.innerHTML = `
                <div class="r-res-card">
                  <div class="r-res-em">${rp(lay.emoji)}</div>
                  <h3>${isRecord ? `${rp('🏆')} Новый рекорд!` : 'Полёт завершён!'}</h3>
                  <p>Высота: <b>${fmtAlt(targetInfo.altM)}</b><br>Цель: <b>${lay.name}</b></p>
                  <button type="button" class="big-btn" id="rAgain" style="--c:#14C49B;--cd:#0E9B79;--fg:#fff;padding:10px 18px;font-size:15px">Отлично!</button>
                </div>`;
              resEl.querySelector('#rAgain').onclick = () => {
                stopAnim();
                phase = 'idle';
                renderLaunchView();
              };
            }, 420);
            C.speak(isRecord ? 'Ура! Новый рекорд!' : 'Здорово! Отличный полёт!');
          }
        } else if (phase === 'countdown') {
          curSpeed = 0;
          curThrust = 0.25 + 0.1 * Math.sin(animTime * 24);
        } else {
          curSpeed = 0;
          curThrust = 0;
        }

        starScroll += (10 + curSpeed * 220) * dt;
        cloudScroll += (8 + curSpeed * 195) * dt;

        const pos = drawScene(lastProg, animTime);
        updateParticles(dt, pos.rx, pos.ry, pos.rScale);
        rafId = requestAnimationFrame(loop);
      }

      if (btnLaunch) {
        btnLaunch.onclick = () => {
          if (phase !== 'idle') return;
          fuelUsed = p.rocket.fuel;
          if (fuelUsed < 1) return;
          if (window.KBPaywall && !KBPaywall.canLaunchRocket()) {
            KBPaywall.promptUpgrade('rocket_limit', { onUnlock: () => renderLaunchView() });
            return;
          }
          targetInfo = altForFuel(fuelUsed);
          isRecord = targetInfo.altM > (p.rocket.maxAltM || 0);

          btnLaunch.disabled = true;
          btnLaunch.textContent = 'Обратный отсчёт…';
          phase = 'countdown';
          burstDone = false;
          particles = [];
          countVal = 3;
          cntEl.style.display = 'flex';
          cntEl.innerHTML = '<span>3</span>';
          playNote(440, 0.16, 'sine', 0.2);
          C.speak('Три!');

          countTimer = setInterval(() => {
            countVal--;
            if (countVal > 0) {
              cntEl.innerHTML = `<span>${countVal}</span>`;
              playNote(440 + (3 - countVal) * 110, 0.16, 'sine', 0.2);
              C.speak(countVal === 2 ? 'Два!' : 'Один!');
            } else {
              clearInterval(countTimer); countTimer = null;
              // Сжигаем топливо только в момент реального старта (если выйти во время отсчёта 3-2-1, бак сохранится!)
              if (window.KBPaywall) KBPaywall.recordRocketLaunch();
              if (window.KBAnalytics && typeof KBAnalytics.recordRocketLaunch === 'function') KBAnalytics.recordRocketLaunch();
              p.rocket.fuel = 0;
              p.rocket.flights = (p.rocket.flights || 0) + 1;
              if (isRecord) p.rocket.maxAltM = targetInfo.altM;
              for (let i = 0; i <= targetInfo.layerIdx; i++) {
                const lid = ROCKET_LAYERS[i].id;
                if (!p.rocket.planets.includes(lid)) p.rocket.planets.push(lid);
              }
              C.saveProfiles();

              cntEl.innerHTML = '<span>ПУСК!</span>';
              C.speak('Пуск!');
              playNote(880, 0.35, 'triangle', 0.26);
              countHideTimer = setTimeout(() => { cntEl.style.display = 'none'; }, 520);
              phase = 'flying';
              flightU = 0;
              startTs = performance.now();
              reachedLayer = -1;
              durMs = Math.max(5800, 4600 + targetInfo.layerIdx * 1050);
              rAudio = startRocketAudio();
            }
          }, 900);
        };
      }

      if (launchResizeFn) global.removeEventListener('resize', launchResizeFn);
      launchResizeFn = () => { if (cv.isConnected && tab === 'launch') size(); };
      global.addEventListener('resize', launchResizeFn);
      size();
      lastNow = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    function renderShopView() {
      stopAnim();
      body.classList.add('shop-fit');
      const summary = getRocketUnlockSummary(p);

      body.innerHTML = `
        <div class="ws-layout">
          <div class="ws-stage">
            <div class="ws-badge" id="wsBadge">${rp('🔓')} ${summary.unlocked}/${summary.total}</div>
            <canvas id="wsPrev" class="ws-prev-cv"></canvas>
          </div>
          <div class="ws-panel" id="wsPanel"></div>
        </div>
      `;

      const stageEl = body.querySelector('.ws-stage');
      const panelEl = body.querySelector('#wsPanel');
      const badgeEl = body.querySelector('#wsBadge');
      const pcv = body.querySelector('#wsPrev');
      const pctx = pcv.getContext('2d');
      let PW = 220, PH = 200;
      let boostUntil = 0;

      function fitPrev() {
        if (!stageEl.isConnected) return;
        const r = stageEl.getBoundingClientRect();
        if (r.width < 20 || r.height < 20) return;
        const dpr = Math.min(2, global.devicePixelRatio || 1);
        PW = r.width;
        PH = r.height;
        pcv.width = Math.round(PW * dpr);
        pcv.height = Math.round(PH * dpr);
        pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      fitPrev();
      launchResizeFn = fitPrev;
      global.addEventListener('resize', launchResizeFn);
      if (typeof ResizeObserver === 'function') {
        wsRo = new ResizeObserver(fitPrev);
        wsRo.observe(stageEl);
      }

      const t0 = performance.now();
      function paintPrev(now) {
        if (!pcv.isConnected || tab !== 'shop') return;
        const curNow = now || performance.now();
        const t = (curNow - t0) / 1000;
        const bg = pctx.createLinearGradient(0, 0, 0, PH);
        bg.addColorStop(0, '#070B22'); bg.addColorStop(1, '#1A1344');
        pctx.fillStyle = bg;
        pctx.fillRect(0, 0, PW, PH);
        for (let i = 0; i < 28; i++) {
          const s = starsBg[i];
          const tw = 0.45 + 0.55 * Math.sin(t * 3 + s.tw);
          pctx.globalAlpha = tw;
          pctx.fillStyle = s.tint;
          const sy = ((s.y * PH + t * 28 * s.depth) % PH);
          pctx.beginPath(); pctx.arc(s.x * PW, sy, s.r, 0, 6.28); pctx.fill();
        }
        pctx.globalAlpha = 1;
        const rScale = Math.min(1.18, Math.max(0.56, Math.min(PW / 160, PH / 205)));
        const thrust = curNow < boostUntil ? 1.15 : 0.78;
        pctx.save();
        pctx.translate(PW / 2, PH * 0.48 + Math.sin(t * 2.8) * 3.5);
        pctx.rotate(Math.sin(t * 1.9) * 0.03);
        drawRocket(pctx, 0, 0, rScale, t, true, thrust);
        pctx.restore();
        rafId = requestAnimationFrame(paintPrev);
      }
      rafId = requestAnimationFrame(paintPrev);

      function renderPanel(pulseMsg) {
        const curSum = getRocketUnlockSummary(p);
        if (badgeEl) badgeEl.innerHTML = `${rp('🔓')} ${curSum.unlocked}/${curSum.total}`;
        const activeCat = ROCKET_PART_CATS.find(c => c.id === shopCat) || ROCKET_PART_CATS[0];
        shopCat = activeCat.id;
        const finishes = getSectionFinishes(p, activeCat.sectionId);
        const nextItem = activeCat.items.find(it => (it.minFinishes || 0) > finishes) || null;
        const equippedId = p.rocket[activeCat.id] || activeCat.defaultId;

        const catsHtml = ROCKET_PART_CATS.map(cat => {
          const info = curSum.byCat[cat.id];
          const on = cat.id === activeCat.id;
          return `<button type="button" class="ws-cat-btn ${on ? 'on' : ''}" data-cat="${cat.id}" aria-pressed="${on}">
            <span class="ws-cat-em">${rp(cat.emoji)}</span>
            <span class="ws-cat-lbl">${cat.name}</span>
            <span class="ws-cat-cnt">${info.unlocked}/${info.total}</span>
          </button>`;
        }).join('');

        const chipsHtml = activeCat.items.map(item => {
          const locked = finishes < (item.minFinishes || 0);
          const on = !locked && equippedId === item.id;
          let iconHtml;
          if (item.dot) {
            iconHtml = `<span class="ws-dot" style="background:${item.dot};border-color:${item.dark || '#334155'}"></span>`;
          } else if (activeCat.id === 'body' && item.main) {
            iconHtml = `<span class="ws-dot" style="background:${item.main};border-color:${item.dark}"></span>`;
          } else {
            iconHtml = `<span class="ws-em">${rp(item.emoji || '🚀')}</span>`;
          }
          const reqLabel = locked ? `<small>${rp('🔒')} ${item.minFinishes} ${ruFinishes(item.minFinishes)}</small>` : '';
          return `<button type="button" class="ws-chip ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-part-cat="${activeCat.id}" data-part-id="${item.id}" data-req="${item.minFinishes || 0}" aria-disabled="${locked}" aria-pressed="${on}">
            ${iconHtml}
            <b>${item.name}</b>${reqLabel}
          </button>`;
        }).join('');

        const hintText = pulseMsg || (nextItem
          ? `Дойди до финиша «${activeCat.sectionName}», чтобы открыть «${nextItem.name}»`
          : `🎉 Все дизайны категории «${activeCat.name}» открыты!`);

        panelEl.innerHTML = `
          <div class="ws-cats">${catsHtml}</div>
          <div class="ws-sec-bar">
            <span class="ws-sec-src">${rp(activeCat.sectionEmoji)} <b>${activeCat.sectionName}</b></span>
            <span class="ws-fin-pill">${rp('🏁')} ${finishes} ${ruFinishes(finishes)}</span>
          </div>
          <div class="ws-sec-hint ${pulseMsg ? 'pulse' : ''}" id="wsHint">${rp(hintText)}</div>
          <div class="ws-row ws-row-5">${chipsHtml}</div>
        `;

        panelEl.querySelectorAll('.ws-cat-btn').forEach(btn => btn.onclick = () => {
          shopCat = btn.dataset.cat;
          C.sfx.tap();
          renderPanel();
        });
        panelEl.querySelectorAll('[data-part-id]').forEach(btn => btn.onclick = () => {
          const catId = btn.dataset.partCat;
          const partId = btn.dataset.partId;
          const req = Number(btn.dataset.req) || 0;
          if (btn.classList.contains('locked')) {
            C.sfx.tap();
            const cat = ROCKET_PART_CATS.find(c => c.id === catId) || activeCat;
            const hint = `🔒 Пройди все этапы «${cat.sectionName}» ${req} ${ruTimes(req)} до финиша!`;
            const hintEl = panelEl.querySelector('#wsHint');
            if (hintEl) {
              hintEl.innerHTML = rp(hint);
              hintEl.classList.remove('pulse');
              void hintEl.offsetWidth;
              hintEl.classList.add('pulse');
            }
            return;
          }
          p.rocket[catId] = partId;
          panelEl.querySelectorAll('[data-part-id]').forEach(x => {
            const act = x === btn;
            x.classList.toggle('on', act);
            x.setAttribute('aria-pressed', String(act));
          });
          boostUntil = performance.now() + 480;
          C.saveProfiles(); C.sfx.tap();
        });
      }

      renderPanel();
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
  function analyzeWeakSections(p, seedStr) {
    const pool = C.activeSections().map(s => s.id);
    if (!pool.length) return [];
    const hist = Array.isArray(p.history) ? p.history : [];
    const getSk = sid => (C.KBEngine && typeof C.KBEngine.getSkill === 'function') ? C.KBEngine.getSkill(p, sid) : 1.0;
    const skills = pool.map(getSk);
    const avgSkill = skills.reduce((a, b) => a + b, 0) / skills.length;

    const scored = pool.map(sid => {
      const skill = getSk(sid);
      const sh = hist.filter(e => e && e.sid === sid).slice(-12);
      const tie = (dateSeed(seedStr + ':' + sid) % 1000) / 1000 * 0.08;
      let weakScore = 0;
      let weakType = null;
      let reason = 'fresh';
      const skillGap = Math.max(-0.6, avgSkill - skill);

      if (sh.length > 0) {
        const avgPerf = sh.reduce((s, e) => s + (Number(e.perf) || 0.7), 0) / sh.length;
        const avgStars = sh.reduce((s, e) => s + (Number(e.stars) || 2), 0) / sh.length;
        const avgErr = sh.reduce((s, e) => s + (Number(e.mistakes) || 0) + (Number(e.hints) || 0) * 0.5, 0) / sh.length;
        const isStruggling = avgStars < 2.75 || avgPerf < 0.80 || avgErr >= 1 || skill < avgSkill - 0.15;
        weakScore = (1 - avgPerf) * 3.0 + ((3 - avgStars) / 2) * 2.2 + Math.min(1, avgErr / 4) * 1.5 + skillGap * 1.8 + (isStruggling ? 1.2 : 0);
        reason = (avgStars < 2.75 || avgPerf < 0.80 || avgErr >= 1) ? 'weak' : 'practice';

        const byType = {};
        sh.forEach(e => {
          if (!e.type) return;
          if (!byType[e.type]) byType[e.type] = [];
          byType[e.type].push(e);
        });
        // Фиксируем конкретный тип игры только если раздел реально «проседает», чтобы сильные разделы оставались разнообразными
        if (reason === 'weak') {
          let bestBad = Infinity;
          Object.keys(byType).forEach(tp => {
            const arr = byType[tp];
            const tPerf = arr.reduce((s, e) => s + (Number(e.perf) || 0.7), 0) / arr.length;
            const tErr = arr.reduce((s, e) => s + (Number(e.mistakes) || 0) + (Number(e.hints) || 0) * 0.5, 0) / arr.length;
            const score = tPerf - tErr * 0.08;
            if (score < bestBad) {
              bestBad = score;
              weakType = tp;
            }
          });
        }
      } else {
        weakScore = 0.65 + skillGap * 1.6;
        reason = 'fresh';
      }
      return { sid, type: weakType, reason, weakScore: weakScore + tie };
    });

    scored.sort((a, b) => b.weakScore - a.weakScore);
    return scored.slice(0, Math.min(3, scored.length)).map(x => ({ sid: x.sid, type: x.type, reason: x.reason }));
  }

  function getDailyPlan(p) {
    ensureProfileModules(p);
    const tk = todayKey();
    if (p.daily.today !== tk) {
      p.daily.today = tk;
      p.daily.doneSteps = [];
      p.daily.stepStars = {};
      p.daily.steps = null;
    }
    if (!p.daily.stepStars || typeof p.daily.stepStars !== 'object') p.daily.stepStars = {};
    const validSecIds = new Set(C.activeSections().map(s => s.id));
    const hasLockedValid = Array.isArray(p.daily.steps)
      && p.daily.steps.length >= Math.min(3, validSecIds.size)
      && p.daily.steps.every(x => validSecIds.has(typeof x === 'string' ? x : (x && x.sid)));
    if (!hasLockedValid || p.daily.doneSteps.length === 0) {
      p.daily.steps = analyzeWeakSections(p, tk + ':' + p.id);
    }
    const stepItems = (p.daily.steps || []).map(x =>
      typeof x === 'string' ? { sid: x, type: null, reason: 'practice' } : x
    );
    return {
      today: tk,
      steps: stepItems.map(x => x.sid),
      stepItems,
      doneSteps: p.daily.doneSteps,
      stepStars: p.daily.stepStars,
      completedToday: p.daily.dates.includes(tk)
    };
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

    const stepsHtml = plan.stepItems.map((item, i) => {
      const sec = C.secById(item.sid);
      const done = plan.doneSteps.includes(i);
      const stepSt = Number(plan.stepStars && plan.stepStars[i]) || 0;
      const sub = done
        ? `Выполнено! +${stepSt} ★ (×1,5)`
        : item.reason === 'weak'
          ? '🎯 Подтянем навык'
          : '✨ Тренировка дня';
      return `<button type="button" class="d-step ${done ? 'done' : ''}" data-i="${i}" style="--c:${sec.color};--cd:${sec.dark}">
        ${C.chEl(sec.guide, 'd-av')}
        <div class="d-txt"><b>Шаг ${i + 1}: ${C.esc(sec.name)}</b><small>${rp(sub)}</small></div>
        ${done ? `<span class="d-mark">${rp('✅')}</span>` : `<span class="d-mult">×1,5 ★</span><span class="d-mark">${rp('▶')}</span>`}
      </button>`;
    }).join('');

    const el = C.h(`<div class="screen">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${C.IC.back}</button>
        <h1>Миссия дня<small>Подбираем сложные темы · звёзды ×1,5!</small></h1>
      </div>
      <div class="scroll">
        <div class="p-card">
          <h3>Календарь недели</h3>
          <div class="daily-cal">${calHtml}</div>
          <p style="margin:10px 0 0;font-size:13px;color:var(--ink2)">
            ${plan.completedToday
              ? `${rp('🎉')} Миссия дня выполнена! Ты получил повышенные звёзды (×1,5) и супер-бонус: +5 ${rp('⚡')} топлива и +3 ★!`
              : `Подбираем задания, которые стоит подтянуть. За каждый шаг — <b>звёзды ×1,5</b>, а за все 3 шага ещё <b>+5 ${rp('⚡')} топлива</b> и <b>+3 ★</b>!`}
          </p>
        </div>
        <div class="daily-steps">${stepsHtml}</div>
        ${plan.completedToday
          ? `<button type="button" class="big-btn" id="goRocket" style="width:100%;margin-top:12px;--c:#FF6B35;--cd:#D94A17;--fg:#fff">${rp('🚀')} К запуску ракеты!</button>`
          : `<button type="button" class="big-btn" id="startNext" style="width:100%;margin-top:12px;--c:#14C49B;--cd:#0E9B79;--fg:#fff">${rp('▶')} Продолжить миссию</button>`}
      </div>
    </div>`);
    global.document.getElementById('app').appendChild(el);

    function startStep(i) {
      const item = plan.stepItems[i];
      if (!item) return;
      C.sfx.tap();
      C.go(C.lesson, item.sid, -1, {
        mode: 'daily',
        dailyStep: i,
        preferredType: item.type || null,
        onDailyDone: () => C.go(openDailyScreen)
      });
    }
    el.querySelectorAll('.d-step').forEach(b => b.onclick = () => startStep(+b.dataset.i));
    const nxt = el.querySelector('#startNext');
    if (nxt) nxt.onclick = () => {
      const idx = plan.stepItems.findIndex((_, i) => !plan.doneSteps.includes(i));
      startStep(idx >= 0 ? idx : 0);
    };
    const gr = el.querySelector('#goRocket');
    if (gr) gr.onclick = () => C.go(openRocketScreen);
    el.querySelector('#bk').onclick = () => C.go(C.home);
  }

  /* ---------- МОДУЛЬ 5: ГАРДЕРОБ, КАРТА НАВЫКОВ, ПЕРЕНОС ПРОФИЛЕЙ ---------- */
  function openWardrobeScreen() {
    const p = ensureProfileModules(C.curProfile());
    if (!p) return C.go(C.home);
    const wSum = getWardrobeUnlockSummary(p);
    const secMap = {};
    ROCKET_PART_CATS.forEach(cat => { secMap[cat.sectionId] = cat; });

    const el = C.h(`<div class="screen">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${C.IC.back}</button>
        <h1>Гардероб<small>Наряды за прохождение разделов!</small></h1>
        <div class="pill">${rp('🔓')} ${wSum.unlocked}/${wSum.total}</div>
      </div>
      <div class="scroll">
        <div class="p-card wardrobe-head">
          <div id="wPrev" class="wardrobe-prev">${C.chEl(p.avatar, 'w-av', p.outfit)}</div>
          <div class="wardrobe-meta">
            <p class="wardrobe-name">${C.esc(p.name)}</p>
            <small id="wCurName"></small>
          </div>
        </div>
        <div class="ws-sec-hint wardrobe-hint" id="wHint">Доходи до финиша разделов, чтобы открывать новые наряды!</div>
        <div class="wardrobe-grid" id="wGrid"></div>
      </div>
    </div>`);
    global.document.getElementById('app').appendChild(el);
    const grid = el.querySelector('#wGrid');
    const prev = el.querySelector('#wPrev');
    const curNameEl = el.querySelector('#wCurName');
    const hintEl = el.querySelector('#wHint');

    function render() {
      const curObj = OUTFITS.find(x => x.id === (p.outfit || 'none')) || OUTFITS[0];
      if (curNameEl) curNameEl.innerHTML = curObj.id === 'none' ? 'Без наряда' : rp(`${curObj.emoji} ${curObj.name}`);
      grid.innerHTML = OUTFITS.map(o => {
        const locked = !isOutfitUnlocked(p, o);
        const on = !locked && (p.outfit || 'none') === o.id;
        const sec = o.sectionId ? secMap[o.sectionId] : null;
        const secShort = o.sectionId ? (SECTION_SHORT[o.sectionId] || (sec ? sec.sectionName : '')) : '';
        const sub = locked && sec
          ? `${rp('🔒')} ${rp(sec.sectionEmoji)} ${secShort} · ${o.minFinishes}`
          : on
            ? 'надето'
            : sec
              ? `${rp(sec.sectionEmoji)} открыто`
              : 'открыто';
        return `<button type="button" class="ws-item ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-o="${o.id}" data-locked="${locked ? '1' : '0'}" aria-disabled="${locked}" aria-pressed="${on}">
          <span class="w-em">${rp(o.emoji)}</span>
          <b>${o.name}</b>
          <small>${sub}</small>
        </button>`;
      }).join('');
      grid.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const o = OUTFITS.find(x => x.id === b.dataset.o);
        if (!o) return;
        if (b.dataset.locked === '1') {
          C.sfx.tap();
          const sec = o.sectionId ? secMap[o.sectionId] : null;
          if (hintEl && sec) {
            hintEl.innerHTML = rp(`🔒 Пройди все этапы «${sec.sectionName}» ${o.minFinishes} ${ruTimes(o.minFinishes)} до финиша!`);
            hintEl.classList.remove('pulse');
            void hintEl.offsetWidth;
            hintEl.classList.add('pulse');
          }
          return;
        }
        p.outfit = o.id;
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

    let best = null, worst = null, totalCount = 0;
    secs.forEach((s, i) => {
      const sk = C.KBEngine.getSkill(p, s.id);
      const cnt = (p.stats && p.stats.bySec && p.stats.bySec[s.id]) || (p.history || []).filter(e => e.sid === s.id).length;
      totalCount += cnt;
      const frac = Math.max(0.12, Math.min(1, (sk - 0.2) / 2.8));
      if (!best || sk > best.sk) best = { name: s.name, sk };
      if (!worst || sk < worst.sk) worst = { name: s.name, sk };
      const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
      const ax = cx + Math.cos(a) * R, ay = cy + Math.sin(a) * R;
      axes.push(`<line x1="${cx}" y1="${cy}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}" stroke="#DCE7F5" stroke-width="1.2"/>`);
      pts.push(`${(cx + Math.cos(a) * R * frac).toFixed(1)},${(cy + Math.sin(a) * R * frac).toFixed(1)}`);
      const lx = cx + Math.cos(a) * (R + 24), ly = cy + Math.sin(a) * (R + 18);
      const shortName = SECTION_SHORT[s.id] || s.name.split(' ')[0];
      labels.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" font-size="10.5" font-weight="800" fill="#3B4966" text-anchor="middle" dominant-baseline="middle">${C.esc(shortName)}</text>`);
    });

    const poly = `<polygon points="${pts.join(' ')}" fill="rgba(125,82,255,.22)" stroke="#7D52FF" stroke-width="2.5" stroke-linejoin="round"/>`;
    const insight = totalCount === 0
      ? 'Сыграйте пару занятий — и радар покажет сильные стороны!'
      : best && worst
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
        <button type="button" class="big-btn ghost" id="expJson" style="font-size:13px;padding:8px 12px">${rp('📤')} Скачать .json</button>
        <button type="button" class="big-btn ghost" id="expCode" style="font-size:13px;padding:8px 12px">${rp('📋')} Код переноса</button>
        <label class="big-btn ghost" style="font-size:13px;padding:8px 12px;cursor:pointer">${rp('📥')} Из файла<input type="file" id="impFile" accept=".json,application/json" style="display:none"></label>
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
    const stopVoiceNow = () => {
      if (C && typeof C.stopSpeech === 'function') C.stopSpeech();
      else if (global.KBVoices && typeof global.KBVoices.stop === 'function') global.KBVoices.stop();
    };

    // 1. Ксилофон: повтори мелодию
    RUN.xylorepeat = (stage, L, api) => {
      const bars = XYLO_NOTES.slice(0, Math.max(4, Math.min(7, L.poolSize || 5)));
      const wrap = C.h(`<div class="center xylo-wrap">
        <button type="button" class="listen" id="xPlay">${C.IC.sound}Послушать</button>
        <div class="xylo-bars">${bars.map((n, i) => `<button type="button" class="xylo-bar" data-i="${i}" style="background:${n.col};height:${130 - i * 8}px"><span>${n.name}</span></button>`).join('')}</div>
      </div>`);
      stage.appendChild(wrap);
      const btns = wrap.querySelectorAll('.xylo-bar');
      let round = 0, mistakes = 0, seq = [], pos = 0, lock = true, alive = true, timers = [], roundGen = 0;
      const clearTimers = () => { timers.forEach(clearTimeout); timers = []; stopMusicNotes(); };
      const later = (fn, ms, gen = roundGen) => {
        const id = setTimeout(() => { if (alive && gen === roundGen) fn(); }, ms);
        timers.push(id);
      };
      const startFirst = async fn => {
        const myGen = roundGen;
        if (api.waitSpeech) { try { await api.waitSpeech(); } catch (e) {} }
        if (!alive || myGen !== roundGen) return;
        later(fn, 220, myGen);
      };
      function flash(i, gen = roundGen) {
        const b = btns[i]; if (!b) return;
        b.classList.add('hit');
        playNote(bars[i].freq, 0.42, 'triangle', 0.66);
        later(() => b.classList.remove('hit'), 260, gen);
      }
      function playSeq() {
        const myGen = ++roundGen;
        clearTimers();
        lock = true;
        api.say('Слушай мелодию!', { silent: true });
        seq.forEach((nIdx, k) => later(() => flash(nIdx, myGen), 350 + k * 560, myGen));
        later(() => { lock = false; api.say('Повтори на ксилофоне!', { silent: true }); }, 420 + seq.length * 560, myGen);
      }
      function mkRng(s) {
        let a = (s >>> 0) || 1;
        return () => {
          a = (a + 0x6D2B79F5) >>> 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      function buildMotif(len, maxN, rIdx) {
        const rng = mkRng(((L.seed || 101) * 7919 + (rIdx + 1) * 104729) >>> 0);
        const ri = n => Math.floor(rng() * n);
        const fam = (rIdx + ri(4)) % 4;
        const out = [];
        if (fam === 0) {
          // stepwise walk
          let cur = ri(maxN);
          out.push(cur);
          for (let i = 1; i < len; i++) {
            const step = rng() < 0.5 ? 1 : -1;
            let nxt = cur + step;
            if (nxt < 0 || nxt >= maxN) nxt = cur - step;
            cur = Math.max(0, Math.min(maxN - 1, nxt));
            out.push(cur);
          }
        } else if (fam === 1) {
          // triad arpeggio
          const root = ri(Math.max(1, maxN - 2));
          const tri = [root, Math.min(maxN - 1, root + 2), Math.min(maxN - 1, root + 4)];
          const rev = rng() < 0.5;
          for (let i = 0; i < len; i++) {
            const idx = rev ? (tri.length - 1 - (i % tri.length)) : (i % tri.length);
            out.push(tri[idx]);
          }
        } else if (fam === 2) {
          // repeated hook (a, b, a, c, ...)
          const a = ri(maxN);
          let b = (a + 1 + ri(Math.max(1, maxN - 1))) % maxN;
          for (let i = 0; i < len; i++) {
            if (i % 2 === 0) out.push(a);
            else out.push(i === 1 ? b : ri(maxN));
          }
        } else {
          // mirror contour
          const half = Math.ceil(len / 2);
          const head = [];
          for (let i = 0; i < half; i++) {
            let v = ri(maxN);
            if (i > 0 && v === head[i - 1]) v = (v + 1 + ri(Math.max(1, maxN - 1))) % maxN;
            head.push(v);
          }
          for (let i = 0; i < len; i++) {
            out.push(i < half ? head[i] : head[len - 1 - i]);
          }
        }
        return out;
      }
      function nextRound() {
        api.dots(L.rounds, round);
        pos = 0;
        seq = buildMotif(Math.max(2, Math.min(6, L.notes || 2)), bars.length, round);
        playSeq();
      }
      btns.forEach(b => b.onclick = () => {
        if (lock) return;
        const i = +b.dataset.i;
        flash(i);
        if (i === seq[pos]) {
          pos++;
          if (pos >= seq.length) {
            const myGen = roundGen;
            lock = true; round++; api.dots(L.rounds, round);
            api.good('Молодец! Точно!', { silent: true });
            if (round >= (L.rounds || 3)) later(() => api.done(mistakes), 450, myGen);
            else later(nextRound, 900, myGen);
          }
        } else {
          const myGen = roundGen;
          lock = true;
          mistakes++;
          api.bad('Почти! Послушай ещё раз.', { silent: true });
          pos = 0;
          later(playSeq, 900, myGen);
        }
      });
      wrap.querySelector('#xPlay').onclick = () => { if (!lock && alive) { stopVoiceNow(); playSeq(); } };
      api.onHint(() => { if (!lock && alive) { stopVoiceNow(); playSeq(); } });
      startFirst(nextRound);
      return () => { alive = false; roundGen++; clearTimers(); };
    };

    // 2. Выше или ниже?
    RUN.pitchcmp = (stage, L, api) => {
      const rounds = L.rounds || 4;
      const minSemi = L.minSemi || 3;
      const basePool = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00];
      const upFlags = C.shuffle(Array.from({ length: rounds }, (_, i) => i % 2 === 0));
      const tasks = upFlags.map(up => {
        const f1 = basePool[C.rnd(basePool.length)];
        const semi = minSemi + C.rnd(4);
        let f2 = f1 * Math.pow(2, (up ? semi : -semi) / 12);
        let startF1 = f1;
        // Чтобы нижняя нота была хорошо слышна на динамике телефона (>= 175 Гц)
        if (f2 < 175) {
          const shift = 185 / f2;
          startF1 = f1 * shift;
          f2 = 185;
        }
        const playPair = () => { playNote(startF1, 0.42, 'triangle', 0.66, 0); playNote(f2, 0.48, 'triangle', 0.66, 0.62); };
        return {
          display: `<button type="button" class="listen big-listen" data-pp="1">${C.IC.sound}Послушать два звука</button>`,
          prompt: 'Второй звук выше или ниже?',
          options: [
            { html: `${rp('⬆️')} Выше`, txt: 1, correct: up },
            { html: `${rp('⬇️')} Ниже`, txt: 1, correct: !up }
          ],
          onShow: playPair
        };
      });
      const queue = tasks.map(t => Object.assign({}, t));
      let alive = true, ts = [], roundGen = 0;
      const clearTimers = () => { ts.forEach(clearTimeout); ts = []; stopMusicNotes(); };
      const later = (fn, ms, gen = roundGen) => {
        const id = setTimeout(() => { if (alive && gen === roundGen) fn(); }, ms);
        ts.push(id);
      };
      const startFirst = async fn => {
        const myGen = roundGen;
        if (api.waitSpeech) { try { await api.waitSpeech(); } catch (e) {} }
        if (!alive || myGen !== roundGen) return;
        later(fn, 220, myGen);
      };
      const wrap = C.h('<div class="center"></div>'); stage.appendChild(wrap);
      let k = 0, busy = false;
      function show() {
        const myGen = ++roundGen;
        clearTimers();
        const t = queue[k]; busy = false; api.dots(queue.length, k);
        let wrongStreak = 0;
        wrap.innerHTML = `<div class="display">${t.display}</div><div class="options">${t.options.map((o, i) => `<button type="button" class="opt txt" data-i="${i}">${o.html}</button>`).join('')}</div>`;
        const optBox = wrap.querySelector('.options');
        if (k > 0) api.say(t.prompt, { silent: true });
        wrap.querySelector('[data-pp]').onclick = () => {
          if (busy || !alive) return;
          roundGen++; clearTimers(); stopVoiceNow(); t.onShow();
        };
        if (k === 0) startFirst(() => t.onShow());
        else later(() => t.onShow(), 350, myGen);
        wrap.querySelectorAll('.opt').forEach(b => b.onclick = async () => {
          if (busy) return;
          const o = t.options[+b.dataset.i];
          if (o.correct) {
            busy = true;
            const okGen = ++roundGen;
            clearTimers(); stopVoiceNow();
            b.classList.add('right');
            await api.good('Верно!', { silent: true });
            later(() => { k++; if (k < queue.length) show(); else { api.dots(queue.length, queue.length); api.done(0); } }, 550, okGen);
          } else {
            busy = true;
            wrongStreak++;
            const badGen = ++roundGen;
            clearTimers(); stopVoiceNow();
            const retries = t._retries || 0;
            const defer = retries < 2 && k < queue.length - 1;
            if (defer) {
              queue.push(Object.assign({}, t, { _retries: retries + 1 }));
              api.dots(queue.length, k);
            }
            b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
            if (optBox) optBox.classList.add('cooling');
            api.bad('Послушай ещё раз!', { silent: true });
            later(() => t.onShow(), 350, badGen);
            later(() => {
              if (defer) {
                k++;
                show();
              } else {
                if (optBox) optBox.classList.remove('cooling');
                b.classList.remove('wrong');
                if (wrongStreak >= 2 && optBox) {
                  const right = [...optBox.querySelectorAll('.opt')].find(x => t.options[+x.dataset.i] && t.options[+x.dataset.i].correct);
                  if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
                }
                busy = false;
                api.say(t.prompt, { silent: true });
              }
            }, Math.max(1550, C.WRONG_COOLDOWN_MS || 1000), badGen);
          }
        });
      }
      api.onHint(async () => {
        if (busy || !alive || k >= queue.length) return;
        busy = true;
        const myGen = ++roundGen;
        clearTimers();
        await api.say(L.hint || 'Послушай два звука и выбери: второй выше или ниже?', { rate: C.RATE ? C.RATE.hint : 0.78 });
        if (!alive || myGen !== roundGen) return;
        later(() => {
          if (!alive || myGen !== roundGen || k >= queue.length) return;
          queue[k].onShow();
          later(() => { if (alive && myGen === roundGen) busy = false; }, 1200, myGen);
        }, 180, myGen);
      });
      show();
      return () => { alive = false; roundGen++; clearTimers(); };
    };

    // 3. Длинный и короткий звук
    RUN.soundlen = (stage, L, api) => {
      const rounds = L.rounds || 4;
      let k = 0, busy = false, alive = true, ts = [], roundGen = 0;
      const clearTimers = () => { ts.forEach(clearTimeout); ts = []; stopMusicNotes(); };
      const later = (fn, ms, gen = roundGen) => {
        const id = setTimeout(() => { if (alive && gen === roundGen) fn(); }, ms);
        ts.push(id);
      };
      const startFirst = async fn => {
        const myGen = roundGen;
        if (api.waitSpeech) { try { await api.waitSpeech(); } catch (e) {} }
        if (!alive || myGen !== roundGen) return;
        later(fn, 220, myGen);
      };
      const isLongFlags = C.shuffle(Array.from({ length: rounds }, (_, i) => i % 2 === 0));
      const queue = isLongFlags.map(isLong => {
        const freq = [329.63, 392.00, 440.00][C.rnd(3)];
        const play = () => playNote(freq, isLong ? 1.05 : 0.18, 'triangle', 0.68, 0);
        return { isLong, play };
      });
      const wrap = C.h('<div class="center"></div>'); stage.appendChild(wrap);
      function show() {
        const myGen = ++roundGen;
        clearTimers();
        const t = queue[k]; busy = false; api.dots(queue.length, k);
        let wrongStreak = 0;
        wrap.innerHTML = `<div class="display"><button type="button" class="listen big-listen" id="slBtn">${C.IC.sound}Послушать звук</button></div>
          <div class="options">
            <button type="button" class="opt txt" data-l="0">${rp('⚡')} Короткий</button>
            <button type="button" class="opt txt" data-l="1">${rp('〰️')} Длинный</button>
          </div>`;
        const optBox = wrap.querySelector('.options');
        if (k > 0) api.say('Звук короткий или длинный?', { silent: true });
        wrap.querySelector('#slBtn').onclick = () => {
          if (busy || !alive) return;
          roundGen++; clearTimers(); stopVoiceNow(); t.play();
        };
        if (k === 0) startFirst(() => t.play());
        else later(() => t.play(), 350, myGen);
        wrap.querySelectorAll('.opt').forEach(b => b.onclick = () => {
          if (busy) return;
          if ((+b.dataset.l === 1) === t.isLong) {
            busy = true;
            const okGen = ++roundGen;
            clearTimers(); stopVoiceNow();
            b.classList.add('right');
            api.good('Правильно!', { silent: true });
            later(() => { k++; if (k < queue.length) show(); else { api.dots(queue.length, queue.length); api.done(0); } }, 550, okGen);
          } else {
            busy = true;
            wrongStreak++;
            const badGen = ++roundGen;
            clearTimers(); stopVoiceNow();
            const retries = t._retries || 0;
            const defer = retries < 2 && k < queue.length - 1;
            if (defer) {
              queue.push(Object.assign({}, t, { _retries: retries + 1 }));
              api.dots(queue.length, k);
            }
            b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
            if (optBox) optBox.classList.add('cooling');
            api.bad('Попробуй послушать ещё раз!', { silent: true });
            later(() => t.play(), 350, badGen);
            later(() => {
              if (defer) {
                k++;
                show();
              } else {
                if (optBox) optBox.classList.remove('cooling');
                b.classList.remove('wrong');
                if (wrongStreak >= 2 && optBox) {
                  const right = optBox.querySelector(`.opt[data-l="${t.isLong ? 1 : 0}"]`);
                  if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
                }
                busy = false;
                api.say('Звук короткий или длинный?', { silent: true });
              }
            }, Math.max(t.isLong ? 1500 : 1000, C.WRONG_COOLDOWN_MS || 1000), badGen);
          }
        });
      }
      api.onHint(async () => {
        if (busy || !alive || k >= queue.length) return;
        busy = true;
        const myGen = ++roundGen;
        clearTimers();
        await api.say(L.hint || 'Послушай звук: он короткий или длинный?', { rate: C.RATE ? C.RATE.hint : 0.78 });
        if (!alive || myGen !== roundGen) return;
        later(() => {
          if (!alive || myGen !== roundGen || k >= queue.length) return;
          queue[k].play();
          later(() => { if (alive && myGen === roundGen) busy = false; }, queue[k].isLong ? 1150 : 350, myGen);
        }, 180, myGen);
      });
      show();
      return () => { alive = false; roundGen++; clearTimers(); };
    };

    // 4. Повтори ритм (барабан)
    RUN.rhythm = (stage, L, api) => {
      const rounds = L.rounds || 3;
      const beats = L.beats || 3;
      let round = 0, mistakes = 0, pattern = [], pos = 0, taps = [], lock = true, alive = true, ts = [], roundGen = 0;
      const wrap = C.h(`<div class="center">
        <button type="button" class="listen" id="rhPlay">${C.IC.sound}Послушать ритм</button>
        <div class="rh-dots" id="rhDots"></div>
        <button type="button" class="rh-drum" id="rhDrum">${rp('🥁')}<span>ТУК!</span></button>
      </div>`);
      stage.appendChild(wrap);
      const dotsEl = wrap.querySelector('#rhDots');
      const drum = wrap.querySelector('#rhDrum');
      const clearTimers = () => { ts.forEach(clearTimeout); ts = []; stopMusicNotes(); };
      const later = (fn, ms, gen = roundGen) => {
        const id = setTimeout(() => { if (alive && gen === roundGen) fn(); }, ms);
        ts.push(id);
      };
      const startFirst = async fn => {
        const myGen = roundGen;
        if (api.waitSpeech) { try { await api.waitSpeech(); } catch (e) {} }
        if (!alive || myGen !== roundGen) return;
        later(fn, 220, myGen);
      };
      function paintDots(activeIdx) {
        dotsEl.innerHTML = pattern.map((gap, i) => `<i class="${gap === 2 ? 'wide' : ''} ${i < activeIdx ? 'on' : ''}"></i>`).join('');
      }
      function checkRhythm() {
        if (taps.length < 2) return true;
        const gaps = [];
        for (let i = 0; i < taps.length - 1; i++) gaps.push(taps[i + 1] - taps[i]);
        // Отсекаем случайное сверхбыстрое «прокликивание» барабана
        if (Math.max(...gaps) < 170) return false;
        const shortG = [], longG = [];
        for (let i = 0; i < gaps.length; i++) {
          if (pattern[i] === 2) longG.push(gaps[i]);
          else shortG.push(gaps[i]);
        }
        if (shortG.length && longG.length) {
          const avgS = shortG.reduce((a, b) => a + b, 0) / shortG.length;
          const avgL = longG.reduce((a, b) => a + b, 0) / longG.length;
          return avgL >= avgS * 1.22;
        }
        return true;
      }
      function playPat() {
        const myGen = ++roundGen;
        clearTimers();
        lock = true; pos = 0; taps = []; paintDots(0);
        let t = 350;
        pattern.forEach((gap, i) => {
          later(() => { playDrum(); paintDots(i + 1); }, t, myGen);
          t += gap === 2 ? 620 : 320;
        });
        later(() => { lock = false; paintDots(0); api.say('Постучи по барабану!', { silent: true }); }, t + 200, myGen);
      }
      function mkRngR(s) {
        let a = (s >>> 0) || 1;
        return () => {
          a = (a + 0x6D2B79F5) >>> 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      function nextRound() {
        api.dots(rounds, round); pos = 0; taps = [];
        const bLen = Math.max(3, Math.min(7, beats));
        const rng = mkRngR(((L.seed || 211) * 6151 + (round + 1) * 98317) >>> 0);
        const synco = {
          5: [[1, 2, 1, 1, 2], [2, 1, 1, 2, 1], [1, 1, 2, 1, 1]],
          6: [[2, 1, 1, 2, 1, 1], [1, 2, 1, 1, 2, 1], [1, 1, 2, 2, 1, 1]],
          7: [[1, 1, 2, 1, 2, 1, 1], [2, 1, 2, 1, 1, 2, 1], [1, 2, 1, 2, 1, 1, 1]]
        };
        if (bLen >= 5 && synco[bLen] && rng() < 0.75) {
          pattern = synco[bLen][Math.floor(rng() * synco[bLen].length)].slice();
        } else {
          pattern = Array.from({ length: bLen }, (_, i) => i === bLen - 1 ? 1 : (rng() < 0.48 ? 1 : 2));
          const body = pattern.slice(0, -1);
          if (!body.includes(2)) pattern[Math.floor(rng() * body.length)] = 2;
          if (!body.includes(1)) pattern[Math.floor(rng() * body.length)] = 1;
        }
        playPat();
      }
      drum.onpointerdown = ev => {
        ev.preventDefault();
        if (lock) return;
        playDrum();
        drum.classList.remove('hit'); void drum.offsetWidth; drum.classList.add('hit');
        taps.push(typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
        pos++;
        paintDots(pos);
        if (pos >= pattern.length) {
          const myGen = roundGen;
          lock = true;
          if (!checkRhythm()) {
            mistakes++;
            api.bad('Послушай ритм ещё раз — где быстро, а где пауза!', { silent: true });
            later(playPat, 900, myGen);
            return;
          }
          round++; api.dots(rounds, round);
          api.good('Отличный ритм!', { silent: true });
          if (round >= rounds) later(() => api.done(mistakes), 380, myGen);
          else later(nextRound, 900, myGen);
        }
      };
      wrap.querySelector('#rhPlay').onclick = () => { if (!lock && alive) { stopVoiceNow(); playPat(); } };
      api.onHint(() => { if (!lock && alive) { stopVoiceNow(); playPat(); } });
      startFirst(nextRound);
      return () => { alive = false; roundGen++; clearTimers(); };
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
      { a: '#EF4444', b: '#FFFFFF', res: 'розовый', hex: '#EC4899' },
      { a: '#2563EB', b: '#FFFFFF', res: 'голубой', hex: '#38BDF8' }
    ];
    function takeUnique(pool, n) {
      const out = [];
      let bag = [];
      for (let i = 0; i < n; i++) {
        if (!bag.length) bag = C.shuffle(pool.slice());
        out.push(bag.pop());
      }
      return out;
    }
    const COMBO_COLORS = COLOR_BANK.slice(0, 6); // красный, синий, жёлтый, зелёный, оранжевый, фиолетовый (все м.р.)
    const COMBO_SHAPES = [
      { n: 'круг', svg: '<circle cx="50" cy="50" r="36" fill="CUR"/>' },
      { n: 'квадрат', svg: '<rect x="16" y="16" width="68" height="68" rx="6" fill="CUR"/>' },
      { n: 'треугольник', svg: '<polygon points="50,12 88,84 12,84" fill="CUR"/>' },
      { n: 'овал', svg: '<ellipse cx="50" cy="50" rx="42" ry="26" fill="CUR"/>' },
      { n: 'прямоугольник', svg: '<rect x="10" y="26" width="80" height="48" rx="6" fill="CUR"/>' },
      { n: 'ромб', svg: '<polygon points="50,10 88,50 50,90 12,50" fill="CUR"/>' }
    ];
    RUN.colors = (stage, L, api) => {
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      if (L.combo) {
        const allPairs = [];
        COMBO_COLORS.forEach(c => COMBO_SHAPES.forEach(s => allPairs.push({ c, s })));
        const pickedPairs = takeUnique(allPairs, rounds);
        const tasks = pickedPairs.map(ans => {
          const sameCol = C.shuffle(COMBO_SHAPES.filter(s => s.n !== ans.s.n)).slice(0, 1).map(s => ({ c: ans.c, s }));
          const sameShp = C.shuffle(COMBO_COLORS.filter(c => c.n !== ans.c.n)).slice(0, 1).map(c => ({ c, s: ans.s }));
          const otherPool = C.shuffle(allPairs.filter(p => !(p.c.n === ans.c.n && p.s.n === ans.s.n) && !sameCol.some(x => x.s.n === p.s.n && x.c.n === p.c.n) && !sameShp.some(x => x.s.n === p.s.n && x.c.n === p.c.n)));
          const wrongs = [...sameCol, ...sameShp, ...otherPool].slice(0, optN - 1);
          return {
            display: `<div class="q-word">Найди: ${ans.c.n} ${ans.s.n}!</div>`,
            prompt: 'Найди фигуру нужного цвета и формы!',
            options: C.shuffle([ans, ...wrongs]).map(it => ({
              html: `<svg viewBox="0 0 100 100" class="sh-svg">${it.s.svg.replace('CUR', it.c.hex)}</svg>`,
              correct: it.c.n === ans.c.n && it.s.n === ans.s.n
            }))
          };
        });
        return C.choiceTasks(stage, api, tasks, { tol: 0 });
      }
      const picked = L.mix ? takeUnique(MIX_BANK, rounds) : takeUnique(COLOR_BANK, rounds);
      const tasks = picked.map(item => {
        if (L.mix) {
          const wrongs = C.shuffle(COLOR_BANK.filter(c => c.n !== item.res)).slice(0, optN - 1);
          const ans = { n: item.res, hex: item.hex };
          return {
            display: `<div class="mix-row"><span class="sw" style="background:${item.a}"></span><b>+</b><span class="sw" style="background:${item.b}"></span><b>= ?</b></div>`,
            prompt: 'Какой цвет получится?',
            options: C.shuffle([ans, ...wrongs]).map(c => ({ html: `<span class="sw-sm" style="background:${c.hex}"></span>`, correct: c.n === ans.n }))
          };
        }
        const wrongs = C.shuffle(COLOR_BANK.filter(c => c.n !== item.n)).slice(0, optN - 1);
        return {
          display: `<div class="q-word">Где ${item.n}?</div>`,
          prompt: `Найди ${item.n} цвет!`,
          options: C.shuffle([item, ...wrongs]).map(c => ({ html: `<span class="sw-sm" style="background:${c.hex}"></span>`, correct: c.n === item.n }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 6. Геометрические фигуры
    const SHAPES = [
      { n: 'круг', corners: 0, svg: '<circle cx="50" cy="50" r="36" fill="#2596FF"/>' },
      { n: 'квадрат', corners: 4, svg: '<rect x="16" y="16" width="68" height="68" rx="6" fill="#FF6B35"/>' },
      { n: 'треугольник', corners: 3, svg: '<polygon points="50,12 88,84 12,84" fill="#14C49B"/>' },
      { n: 'овал', svg: '<ellipse cx="50" cy="50" rx="42" ry="26" fill="#7D52FF"/>' },
      { n: 'прямоугольник', corners: 4, svg: '<rect x="10" y="26" width="80" height="48" rx="6" fill="#EC4899"/>' },
      { n: 'ромб', corners: 4, svg: '<polygon points="50,10 88,50 50,90 12,50" fill="#F59E0B"/>' },
      { n: 'звезда', acc: 'звезду', svg: '<polygon points="50,8 61,35 90,37 68,56 75,85 50,70 25,85 32,56 10,37 39,35" fill="#FFC107"/>' },
      { n: 'пятиугольник', corners: 5, svg: '<polygon points="50,10 88,38 74,84 26,84 12,38" fill="#10B981"/>' },
      { n: 'шестиугольник', corners: 6, svg: '<polygon points="50,10 85,30 85,70 50,90 15,70 15,30" fill="#06B6D4"/>' }
    ];
    RUN.shapes = (stage, L, api) => {
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      if (L.cornersMode) {
        const cPool = SHAPES.filter(x => typeof x.corners === 'number');
        const allCounts = [0, 3, 4, 5, 6];
        const picked = takeUnique(cPool, rounds);
        const tasks = picked.map(ans => {
          const wrongs = C.shuffle(allCounts.filter(n => n !== ans.corners)).slice(0, optN - 1);
          const opts = C.shuffle([ans.corners, ...wrongs]);
          return {
            display: `<svg viewBox="0 0 100 100" class="sh-svg" style="width:128px;height:128px">${ans.svg}</svg>`,
            prompt: 'Сколько углов у этой фигуры?',
            options: opts.map(n => ({ html: String(n), txt: 1, correct: n === ans.corners }))
          };
        });
        return C.choiceTasks(stage, api, tasks, { tol: 0 });
      }
      const pool = SHAPES.slice(0, Math.min(SHAPES.length, L.maxShapes || 4));
      const picked = takeUnique(pool, rounds);
      const tasks = picked.map(ans => {
        const wrongs = C.shuffle(pool.filter(x => x.n !== ans.n)).slice(0, optN - 1);
        return {
          display: `<div class="q-word">Где ${ans.n}?</div>`,
          prompt: `Найди ${ans.acc || ans.n}!`,
          options: C.shuffle([ans, ...wrongs]).map(sh => ({ html: `<svg viewBox="0 0 100 100" class="sh-svg">${sh.svg}</svg>`, correct: sh.n === ans.n }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 7. Времена года
    const SEASONS = [
      { n: 'Зима', e: '❄️', clues: ['⛄ 🎿 🧤', '🎄 🌨️ 🛷', '🧊 ⛄ 🧣'] },
      { n: 'Весна', e: '🌸', clues: ['🌱 🌷 🐦', '🌷 🌧️ 🌈', '🌱 🐦 🦋'] },
      { n: 'Лето', e: '☀️', clues: ['🏖️ 🍉 🍦', '🍓 🌻 🐝', '🏊 🍉 🏖️'] },
      { n: 'Осень', e: '🍂', clues: ['🍁 🍄 ☔', '🦔 🎃 🌧️', '🍄 🧣 🍁'] }
    ];
    RUN.seasons = (stage, L, api) => {
      const rounds = L.rounds || 4;
      const order = takeUnique(SEASONS, rounds);
      const tasks = order.map(ans => {
        const clue = ans.clues[C.rnd(ans.clues.length)];
        return {
          display: `<div class="season-clue">${rp(clue)}</div>`,
          prompt: 'Какое это время года?',
          options: SEASONS.map(s => ({ html: `${rp(s.e)} ${s.n}`, txt: 1, correct: s.n === ans.n }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 8. Съедобное / несъедобное
    const EDIBLE = ['🍎', '🍌', '🍓', '🥕', '🍞', '🧀', '🍉', '🍐', '🍪', '🍯', '🍇', '🥒', '🍅', '🧁'];
    const NON_EDIBLE = ['🪨', '🔨', '👟', '📚', '🔑', '⚽', '🧸', '🪑', '🎈', '🚗', '🎩', '🔔', '🚲', '☂️'];
    RUN.edible = (stage, L, api) => {
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      const edBag = takeUnique(EDIBLE, rounds);
      const nonBag = takeUnique(NON_EDIBLE, rounds);
      let ei = 0, ni = 0;
      const tasks = Array.from({ length: rounds }, (_, i) => {
        const askNon = L.allowNon && i % 2 === 1;
        const ans = askNon ? nonBag[ni++] : edBag[ei++];
        const badPool = askNon ? EDIBLE : NON_EDIBLE;
        const wrongs = C.shuffle(badPool).slice(0, optN - 1);
        return {
          display: `<div class="q-word">${askNon ? 'Что НЕЛЬЗЯ есть?' : 'Что можно съесть?'}</div>`,
          prompt: askNon ? 'Выбери несъедобное!' : 'Выбери то, что можно съесть!',
          options: C.shuffle([ans, ...wrongs]).map(em => ({ html: rp(em), correct: em === ans }))
        };
      });
      return C.choiceTasks(stage, api, tasks, { tol: 0 });
    };

    // 9. Кто где живёт?
    const HABITATS = [
      { id: 'forest', n: 'В лесу', e: '🌲', animals: ['🐻', '🦊', '🦉', '🦔', '🐺'], excludeWrong: [] },
      { id: 'sea', n: 'В море', e: '🌊', animals: ['🐳', '🐬', '🐙', '🐠', '🦀'], excludeWrong: ['🦭'] },
      { id: 'farm', n: 'На ферме', e: '🏡', animals: ['🐮', '🐷', '🐔', '🐑', '🐴'], excludeWrong: [] },
      { id: 'ice', n: 'Во льдах', e: '🧊', animals: ['🐧', '🐻‍❄️', '🦭'], excludeWrong: ['🐳', '🐬'] },
      { id: 'sky', n: 'В небе', e: '☁️', animals: ['🐦', '🦅', '🦋', '🐝', '🦆'], excludeWrong: [] }
    ];
    RUN.habitat = (stage, L, api) => {
      const rounds = L.rounds || 4, optN = L.optCount || 3;
      const order = takeUnique(HABITATS, rounds);
      const tasks = order.map(hab => {
        const ans = hab.animals[C.rnd(hab.animals.length)];
        const excl = new Set(hab.excludeWrong || []);
        const otherAnimals = HABITATS.filter(h => h.id !== hab.id).flatMap(h => h.animals).filter(a => !excl.has(a));
        const wrongs = C.shuffle(otherAnimals).slice(0, optN - 1);
        return {
          display: `<div class="q-word">${rp(hab.e)} Кто живёт ${hab.n.toLowerCase()}?</div>`,
          prompt: `Кто живёт ${hab.n.toLowerCase()}?`,
          options: C.shuffle([ans, ...wrongs]).map(em => ({ html: rp(em), correct: em === ans }))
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
    recordSectionFinish,
    getSectionRocketHint,
    getRocketUnlockSummary,
    isOutfitUnlocked,
    getWardrobeUnlockSummary,
    openRocketScreen,
    openDailyScreen,
    openWardrobeScreen,
    getOutfitSvg,
    renderSkillRadarSvg,
    renderTransferHtml,
    bindTransferHandlers,
    getDailyPlan,
    dailyStarsFor,
    altForFuel,
    ROCKET_PART_CATS,
    OUTFITS
  };
})(window);
