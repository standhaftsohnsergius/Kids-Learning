'use strict';
/* ===================== Классическая фоновая музыка Kids-Learning (v1.7.0) =====================
 * 100% офлайн Web Audio синтез (челеста / музыкальная шкатулка), 0 внешних MP3.
 * Классический IIFE-скрипт (без ES-модулей) для совместимости с Android WebView file://.
 * Экспортирует window.KBMusic.
 */
(function (global) {
  const NOTE_MAP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function noteFreq(name) {
    if (!name || name === 'R') return 0;
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!m) return 0;
    let semi = NOTE_MAP[m[1]];
    if (m[2] === '#') semi += 1;
    else if (m[2] === 'b') semi -= 1;
    const oct = parseInt(m[3], 10);
    const midi = (oct + 1) * 12 + semi;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* ---------- партитуры (общественное достояние) ----------
   * Формат события: [нота | 'R', длительность_в_четвертях]
   */
  const PIECES = [
    {
      id: 'mozart_545',
      title: 'Соната до мажор (KV 545)',
      composer: 'В. А. Моцарт',
      mood: 'светлая и ясная · концентрация',
      bpm: 96,
      mel: [
        ['C5', 2], ['E5', 1], ['G5', 1],
        ['B4', 1.5], ['C5', 0.25], ['D5', 0.25], ['C5', 1], ['R', 1],
        ['A5', 2], ['G5', 1], ['C6', 1],
        ['G5', 1], ['F5', 0.5], ['E5', 0.5], ['F5', 1], ['R', 1],
        ['A4', 1], ['B4', 0.25], ['C5', 0.25], ['D5', 0.25], ['E5', 0.25], ['F5', 0.25], ['G5', 0.25], ['A5', 0.25], ['G5', 0.25], ['F5', 0.25], ['E5', 0.25], ['D5', 0.25], ['C5', 0.25],
        ['G4', 1], ['A4', 0.25], ['B4', 0.25], ['C5', 0.25], ['D5', 0.25], ['E5', 0.25], ['F5', 0.25], ['G5', 0.25], ['F5', 0.25], ['E5', 0.25], ['D5', 0.25], ['C5', 0.25], ['B4', 0.25],
        ['C5', 1], ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5],
        ['D5', 1.5], ['E5', 0.5], ['C5', 2],
        // мягкий повтор на октаву выше
        ['C5', 2], ['E5', 1], ['G5', 1],
        ['B4', 1.5], ['C5', 0.25], ['D5', 0.25], ['C5', 1], ['R', 1],
        ['F5', 1], ['A5', 1], ['G5', 1], ['E5', 1],
        ['D5', 1.5], ['C5', 0.5], ['C5', 2]
      ],
      bass: [
        // Бар 1 (C)
        ['C4', 0.5], ['G4', 0.5], ['E4', 0.5], ['G4', 0.5], ['C4', 0.5], ['G4', 0.5], ['E4', 0.5], ['G4', 0.5],
        // Бар 2 (G7 -> C)
        ['D4', 0.5], ['G4', 0.5], ['F4', 0.5], ['G4', 0.5], ['C4', 0.5], ['G4', 0.5], ['E4', 0.5], ['G4', 0.5],
        // Бар 3 (F -> C)
        ['C4', 0.5], ['A4', 0.5], ['F4', 0.5], ['A4', 0.5], ['C4', 0.5], ['G4', 0.5], ['E4', 0.5], ['G4', 0.5],
        // Бар 4 (G7)
        ['D4', 0.5], ['G4', 0.5], ['F4', 0.5], ['G4', 0.5], ['B3', 0.5], ['G4', 0.5], ['D4', 0.5], ['G4', 0.5],
        // Бар 5 (F)
        ['F3', 1], ['C4', 1], ['F3', 1], ['C4', 1],
        // Бар 6 (C / G)
        ['E3', 1], ['C4', 1], ['G3', 1], ['D4', 1],
        // Бар 7 (C -> F -> G)
        ['C4', 1], ['E4', 1], ['F3', 1], ['G3', 1],
        // Бар 8 (G -> C)
        ['G3', 1], ['F3', 1], ['C3', 2],
        // Повтор (бары 9–12)
        ['C4', 0.5], ['G4', 0.5], ['E4', 0.5], ['G4', 0.5], ['C4', 0.5], ['G4', 0.5], ['E4', 0.5], ['G4', 0.5],
        ['D4', 0.5], ['G4', 0.5], ['F4', 0.5], ['G4', 0.5], ['C4', 0.5], ['G4', 0.5], ['E4', 0.5], ['G4', 0.5],
        ['F3', 1], ['A3', 1], ['G3', 1], ['C4', 1],
        ['G3', 1], ['G3', 1], ['C3', 2]
      ]
    },
    {
      id: 'mozart_265',
      title: '«Звёздочка» (KV 265)',
      composer: 'В. А. Моцарт',
      mood: 'добрая и игривая · память',
      bpm: 98,
      mel: [
        ['C5', 1], ['C5', 1], ['G5', 1], ['G5', 1],
        ['A5', 1], ['A5', 1], ['G5', 2],
        ['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1],
        ['D5', 1], ['D5', 1], ['C5', 2],
        ['G5', 1], ['G5', 1], ['F5', 1], ['F5', 1],
        ['E5', 1], ['E5', 1], ['D5', 2],
        ['G5', 1], ['G5', 1], ['F5', 1], ['F5', 1],
        ['E5', 1], ['E5', 1], ['D5', 2],
        ['C5', 1], ['C5', 1], ['G5', 1], ['G5', 1],
        ['A5', 1], ['A5', 1], ['G5', 2],
        ['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1],
        ['D5', 1], ['D5', 1], ['C5', 2]
      ],
      bass: [
        ['C4', 1], ['G3', 1], ['E4', 1], ['G3', 1],
        ['F4', 1], ['C4', 1], ['E4', 1], ['C4', 1],
        ['D4', 1], ['G3', 1], ['C4', 1], ['G3', 1],
        ['F3', 1], ['G3', 1], ['C3', 2],
        ['E4', 1], ['G3', 1], ['D4', 1], ['G3', 1],
        ['C4', 1], ['G3', 1], ['G3', 2],
        ['E4', 1], ['G3', 1], ['D4', 1], ['G3', 1],
        ['C4', 1], ['G3', 1], ['G3', 2],
        ['C4', 1], ['G3', 1], ['E4', 1], ['G3', 1],
        ['F4', 1], ['C4', 1], ['E4', 1], ['C4', 1],
        ['D4', 1], ['G3', 1], ['C4', 1], ['G3', 1],
        ['F3', 1], ['G3', 1], ['C3', 2]
      ]
    },
    {
      id: 'tchaikovsky_sugar',
      title: '«Танец феи Драже»',
      composer: 'П. И. Чайковский',
      mood: 'волшебная шкатулка · челеста',
      bpm: 84,
      mel: [
        ['R', 1], ['G5', 0.5], ['E5', 0.5], ['G5', 1], ['F#5', 1],
        ['D#5', 1], ['E5', 1], ['D5', 0.5], ['D5', 0.5], ['D5', 1],
        ['C#5', 0.5], ['C#5', 0.5], ['C#5', 1], ['C5', 0.5], ['C5', 0.5], ['C5', 1],
        ['B4', 0.5], ['E5', 0.5], ['C5', 0.5], ['E5', 0.5], ['B4', 1], ['R', 1],
        ['R', 1], ['G5', 0.5], ['E5', 0.5], ['G5', 1], ['B5', 1],
        ['A#5', 1], ['G5', 1], ['F#5', 0.5], ['G5', 0.5], ['F#5', 1],
        ['E5', 0.5], ['B4', 0.5], ['C5', 0.5], ['D#5', 0.5], ['E5', 1], ['R', 1]
      ],
      bass: [
        ['E3', 1], ['B3', 1], ['E3', 1], ['B3', 1],
        ['F#3', 1], ['B3', 1], ['E3', 1], ['G3', 1],
        ['A3', 1], ['E3', 1], ['A3', 1], ['C4', 1],
        ['B3', 1], ['E3', 1], ['B3', 2],
        ['E3', 1], ['B3', 1], ['E3', 1], ['G3', 1],
        ['C#3', 1], ['G3', 1], ['B3', 1], ['F#3', 1],
        ['E3', 1], ['B3', 1], ['E3', 2]
      ]
    },
    {
      id: 'bach_minuet',
      title: '«Менуэт соль мажор» (BWV Anh. 114)',
      composer: 'И. С. Бах',
      mood: 'бодрый и солнечный · танец',
      bpm: 108,
      mel: [
        ['D5', 1], ['G4', 0.5], ['A4', 0.5], ['B4', 0.5], ['C5', 0.5],
        ['D5', 1], ['G4', 1], ['G4', 1],
        ['E5', 1], ['C5', 0.5], ['D5', 0.5], ['E5', 0.5], ['F#5', 0.5],
        ['G5', 1], ['G4', 1], ['G4', 1],
        ['C5', 1], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5],
        ['B4', 1], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 0.5],
        ['F#4', 1], ['G4', 0.5], ['A4', 0.5], ['B4', 0.5], ['G4', 0.5],
        ['A4', 3],
        ['D5', 1], ['G4', 0.5], ['A4', 0.5], ['B4', 0.5], ['C5', 0.5],
        ['D5', 1], ['G4', 1], ['G4', 1],
        ['E5', 1], ['C5', 0.5], ['D5', 0.5], ['E5', 0.5], ['F#5', 0.5],
        ['G5', 1], ['G4', 1], ['G4', 1],
        ['C5', 1], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5],
        ['B4', 1], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 0.5],
        ['A4', 1], ['B4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F#4', 0.5],
        ['G4', 3]
      ],
      bass: [
        ['G3', 2], ['A3', 1],
        ['B3', 2], ['G3', 1],
        ['C4', 3],
        ['B3', 3],
        ['A3', 3],
        ['G3', 3],
        ['D4', 1], ['B3', 1], ['G3', 1],
        ['D4', 1], ['D3', 0.5], ['C4', 0.5], ['B3', 0.5], ['A3', 0.5],
        ['B3', 2], ['A3', 1],
        ['G3', 1], ['B3', 1], ['G3', 1],
        ['C4', 3],
        ['B3', 1], ['C4', 0.5], ['B3', 0.5], ['A3', 0.5], ['G3', 0.5],
        ['A3', 3],
        ['G3', 2], ['B3', 1],
        ['C4', 1], ['D4', 1], ['D3', 1],
        ['G3', 3]
      ]
    }
  ];

  const TRACKS = PIECES.map(p => ({ id: p.id, title: p.title, composer: p.composer, mood: p.mood }));

  /* ---------- состояние движка ---------- */
  let ctx = null;
  let busGain = null;
  let masterGain = null;
  let enabled = true;
  let baseVol = 0.22;
  let trackMode = 'auto';
  let pieceIdx = 0;
  let melIdx = 0;
  let bassIdx = 0;
  let melNextTime = 0;
  let bassNextTime = 0;
  let playing = false;
  let unlocked = false;
  let timer = null;
  let duckTimer = null;
  let isDucked = false;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function ensureGraph() {
    if (ctx) return true;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      busGain = ctx.createGain();
      busGain.gain.value = 1;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      lp.Q.value = 0.7;

      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? baseVol : 0.0001;

      // Мягкое 2-тап эхо для теплоты музыкальной шкатулки
      const d1 = ctx.createDelay(0.6);
      d1.delayTime.value = 0.22;
      const d2 = ctx.createDelay(0.6);
      d2.delayTime.value = 0.34;
      const echoLp = ctx.createBiquadFilter();
      echoLp.type = 'lowpass';
      echoLp.frequency.value = 1400;
      const fb = ctx.createGain();
      fb.gain.value = 0.18;
      const wet = ctx.createGain();
      wet.gain.value = 0.16;

      busGain.connect(lp);
      lp.connect(masterGain); // dry
      lp.connect(d1);
      d1.connect(echoLp);
      echoLp.connect(wet);
      echoLp.connect(fb);
      fb.connect(d2);
      d2.connect(echoLp);
      wet.connect(masterGain);

      masterGain.connect(ctx.destination);
      return true;
    } catch (e) {
      ctx = null;
      return false;
    }
  }

  function playVoice(freq, startTime, durSec, vel, isBass) {
    if (!ctx || !busGain || freq <= 0) return;
    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      const peak = isBass ? vel * 0.42 : vel;
      const atk = isBass ? 0.025 : 0.018;
      const rel = Math.max(0.18, durSec * (isBass ? 1.15 : 1.35));

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + atk + rel);

      osc.connect(g);
      g.connect(busGain);
      osc.start(startTime);
      osc.stop(startTime + atk + rel + 0.04);

      if (!isBass) {
        // Лёгкий обертон челесты (2-я гармоника)
        const harm = ctx.createOscillator();
        const hg = ctx.createGain();
        harm.type = 'triangle';
        harm.frequency.setValueAtTime(freq * 2, startTime);
        const hRel = Math.max(0.08, durSec * 0.45);
        hg.gain.setValueAtTime(0.0001, startTime);
        hg.gain.linearRampToValueAtTime(peak * 0.14, startTime + 0.01);
        hg.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.01 + hRel);
        harm.connect(hg);
        hg.connect(busGain);
        harm.start(startTime);
        harm.stop(startTime + 0.01 + hRel + 0.04);
      }
    } catch (e) {}
  }

  function applyGain() {
    if (!ctx || !masterGain) return;
    const target = !enabled ? 0.0001 : (isDucked ? baseVol * 0.22 : baseVol);
    try {
      masterGain.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, 0.12);
    } catch (e) {}
  }

  function resetCursors(delaySec) {
    melIdx = 0;
    bassIdx = 0;
    const base = ctx ? ctx.currentTime + (delaySec || 0.18) : 0;
    melNextTime = base;
    bassNextTime = base;
  }

  function advancePiece() {
    if (trackMode === 'auto') {
      pieceIdx = (pieceIdx + 1) % PIECES.length;
    } else {
      const found = PIECES.findIndex(p => p.id === trackMode);
      pieceIdx = found >= 0 ? found : 0;
    }
    resetCursors(2.2);
  }

  function tick() {
    if (!playing || !enabled || !ctx || document.hidden || ctx.state !== 'running') return;
    // Защита от «залпа» нот после троттлинга таймера во сне/перегрузке
    const earliest = Math.min(melNextTime, bassNextTime);
    if (earliest < ctx.currentTime - 0.5) {
      const shift = (ctx.currentTime + 0.12) - earliest;
      melNextTime += shift;
      bassNextTime += shift;
    }
    const p = PIECES[pieceIdx] || PIECES[0];
    const beatSec = 60 / p.bpm;
    const horizon = ctx.currentTime + 0.28;

    while (melIdx < p.mel.length && melNextTime < horizon) {
      const [n, d] = p.mel[melIdx++];
      const dur = d * beatSec;
      if (n !== 'R') playVoice(noteFreq(n), melNextTime, dur, 0.24, false);
      melNextTime += dur;
    }
    while (bassIdx < p.bass.length && bassNextTime < horizon) {
      const [n, d] = p.bass[bassIdx++];
      const dur = d * beatSec;
      if (n !== 'R') playVoice(noteFreq(n), bassNextTime, dur, 0.22, true);
      bassNextTime += dur;
    }

    if (melIdx >= p.mel.length && bassIdx >= p.bass.length && ctx.currentTime >= Math.max(melNextTime, bassNextTime) - 0.1) {
      advancePiece();
    }
  }

  function startLoop() {
    if (!enabled || !unlocked || document.hidden) return;
    if (!ensureGraph()) return;
    if (ctx.state === 'suspended') {
      try { ctx.resume().catch(() => {}); } catch (e) {}
    }
    if (!playing) {
      playing = true;
      resetCursors(0.2);
    }
    applyGain();
    if (!timer) timer = setInterval(tick, 110);
  }

  function stopLoop() {
    playing = false;
    if (timer) { clearInterval(timer); timer = null; }
    applyGain();
    setTimeout(() => {
      try {
        if (!playing && ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
      } catch (e) {}
    }, 220);
  }

  /* ---------- публичный API ---------- */
  function init(opts) {
    if (opts && typeof opts.enabled === 'boolean') enabled = opts.enabled;
    if (opts && Number.isFinite(opts.volume)) baseVol = clamp(opts.volume, 0.05, 0.6);
    if (opts && opts.track) {
      trackMode = opts.track;
      if (trackMode !== 'auto') {
        const idx = PIECES.findIndex(p => p.id === trackMode);
        if (idx >= 0) pieceIdx = idx;
      }
    }
  }

  function unlock() {
    unlocked = true;
    if (!ensureGraph()) return;
    if (ctx.state === 'suspended') {
      try { ctx.resume().catch(() => {}); } catch (e) {}
    }
    if (enabled && !document.hidden) startLoop();
  }

  function setEnabled(bool) {
    enabled = !!bool;
    if (enabled) {
      if (unlocked) startLoop();
    } else {
      stopLoop();
    }
  }

  function setVolume(v) {
    const n = Number(v);
    if (Number.isFinite(n)) baseVol = clamp(n, 0.05, 0.6);
    applyGain();
  }

  function setTrack(id) {
    trackMode = id || 'auto';
    if (trackMode === 'auto') {
      pieceIdx = 0;
    } else {
      const idx = PIECES.findIndex(p => p.id === trackMode);
      pieceIdx = idx >= 0 ? idx : 0;
    }
    if (ctx) resetCursors(0.2);
    if (enabled && unlocked && !document.hidden) startLoop();
  }

  function duck(ms) {
    isDucked = true;
    applyGain();
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      isDucked = false;
      applyGain();
    }, Math.max(400, ms || 2200));
  }

  function unduck() {
    if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
    if (!isDucked) return;
    isDucked = false;
    applyGain();
  }

  if (global.document) {
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) {
        if (timer) { clearInterval(timer); timer = null; }
        try { if (ctx.state === 'running') ctx.suspend().catch(() => {}); } catch (e) {}
      } else if (enabled && unlocked) {
        if (!playing) {
          startLoop();
        } else {
          try { ctx.resume().catch(() => {}); } catch (e) {}
          // Сдвигаем мелодию и бас на ОДИНАКОВУЮ дельту, чтобы голоса не расходились по фазе
          const delta = Math.max(0, (ctx.currentTime + 0.15) - Math.min(melNextTime, bassNextTime));
          melNextTime += delta;
          bassNextTime += delta;
          if (!timer) timer = setInterval(tick, 110);
        }
      }
    });
  }

  global.KBMusic = {
    TRACKS,
    init,
    unlock,
    setEnabled,
    setVolume,
    setTrack,
    duck,
    unduck,
    isPlaying: () => !!(playing && enabled && !document.hidden && ctx && ctx.state === 'running'),
    currentTrack: () => (PIECES[pieceIdx] ? PIECES[pieceIdx].id : PIECES[0].id)
  };
})(window);
