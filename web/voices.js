'use strict';
/* ===================== Встроенные голоса (офлайн HD) для «Школы Колобка» v1.8 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file://.
 * Использует window.KBVoiceMaps из voices-data.js и аудио-спрайты audio/<id>.mp3.
 * Экспортирует window.KBVoices.
 */
(function (global) {
  const VOICES = [
    {
      id: 'xenia',
      name: 'Ксения',
      desc: 'Тёплый женский голос · встроенный офлайн HD',
      file: 'audio/xenia.mp3'
    },
    {
      id: 'eugene',
      name: 'Евгений',
      desc: 'Добрый мужской голос · встроенный офлайн HD',
      file: 'audio/eugene.mp3'
    }
  ];

  const VOICE_MAP = {};
  VOICES.forEach(v => { VOICE_MAP[v.id] = v; });

  const INTER_CLIP_GAP_MS = 60;
  const RATE_TO_SPEED = [
    [0.70, 0.92],
    [0.77, 0.94],
    [0.80, 0.95],
    [0.88, 1.00],
    [1.10, 1.03]
  ];

  function mapRate(rate) {
    const r = Number(rate);
    if (!Number.isFinite(r)) return 1.0;
    for (const [maxR, sp] of RATE_TO_SPEED) {
      if (r <= maxR) return sp;
    }
    return Math.max(0.85, Math.min(1.12, r));
  }

  function norm(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u{10000}-\u{10FFFF}\u2600-\u27BF\uFE0F\u200D]/gu, ' ')
      .replace(/[«»„“”"'`]/g, ' ')
      .replace(/[—–]/g, ' ')
      .replace(/[.!?,;:()\[\]{}…]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getMap(voiceId) {
    const all = global.KBVoiceMaps;
    if (!all || !voiceId || !all[voiceId]) return null;
    return all[voiceId];
  }

  function lookupKey(map, raw) {
    const k = norm(raw);
    if (!k) return null;
    if (map[k]) return k;
    const alt = k.replace(/ё/g, 'е');
    if (alt !== k && map[alt]) return alt;
    return null;
  }

  function allKeys(map, parts) {
    const out = [];
    for (const p of parts) {
      if (p == null) return null;
      const k = lookupKey(map, p);
      if (!k) return null;
      out.push(k);
    }
    return out.length ? out : null;
  }

  function resolve(text, voiceId) {
    const map = getMap(voiceId);
    if (!map) return null;
    const raw = String(text || '').trim();
    if (!raw) return null;

    // 1. Точное совпадение
    const direct = lookupKey(map, raw);
    if (direct) return [direct];

    const low = raw.toLowerCase().replace(/\s+/g, ' ').trim();
    let m;

    // 2. Приветствие на главном экране (имя произвольное — оставляем чистую студийную речь без TTS-склейки)
    m = low.match(/^(доброе утро|добрый день|добрый вечер),\s+[^!]+!\s*я колобок\.\s*выбери,\s*во что поиграем\.?$/);
    if (m) return allKeys(map, [m[1], 'я колобок выбери во что поиграем']);

    // 3. Похвала после урока (+ "Три звезды!" + "Уровень вырос!")
    m = low.match(/^(молодец|здорово|ты умница|великолепно|супер|отлично|браво|умница)!?(?:\s+(три звезды)!?)?(?:\s+(уровень вырос)!?)?$/);
    if (m) {
      const parts = [m[1]];
      if (m[2]) parts.push(m[2]);
      if (m[3]) parts.push(m[3]);
      return allKeys(map, parts);
    }

    // 4. Чтение: "<буква> - <буква>" и цепочки слогов ("ма - ма. мама")
    const cleanChain = low.replace(/[.!]+$/, '');
    if (/\s*-\s*/.test(cleanChain)) {
      let wordPart = null;
      let sylPart = cleanChain;
      const dotIdx = cleanChain.indexOf('.');
      if (dotIdx >= 0) {
        sylPart = cleanChain.slice(0, dotIdx).trim();
        wordPart = cleanChain.slice(dotIdx + 1).trim();
      }
      const syls = sylPart.split(/\s*-\s*/).map(x => x.trim()).filter(Boolean);
      if (syls.length >= 2 && syls.every(s => /^[а-яё]{1,3}$/.test(s))) {
        const seq = wordPart ? [...syls, wordPart] : syls;
        const resolved = allKeys(map, seq);
        if (resolved) return resolved;
      }
    }

    // 5. Чтение: шаблоны фраз
    m = low.match(/^читаем вместе:\s*([а-яё]+)[!.?,]*\s+([а-яё]+)[!.?,]*$/);
    if (m) return allKeys(map, ['читаем вместе', m[1], m[2]]);

    m = low.match(/^слушай вместе:\s*([а-яё]+)[!.?,]*\s+([а-яё]+)[!.?,]*$/);
    if (m) return allKeys(map, ['слушай вместе', m[1], m[2]]);

    m = low.match(/^собери слово:\s*([а-яё]+(?:\s*[—–-]\s*[а-яё]+)+)\.\s*([а-яё]+)[.!?]*$/);
    if (m) {
      const syls = m[1].split(/\s*[—–-]\s*/).map(x => x.trim()).filter(Boolean);
      const r = allKeys(map, ['собери слово', ...syls, m[2]]);
      if (r) return r;
    }

    m = low.match(/^([а-яё]+(?:\s*[—–-]\s*[а-яё]+)+)\.\s*([а-яё]+)!\s*молодец!?$/);
    if (m) {
      const syls = m[1].split(/\s*[—–-]\s*/).map(x => x.trim()).filter(Boolean);
      const r = allKeys(map, [...syls, m[2], 'молодец']);
      if (r) return r;
    }

    m = low.match(/^найди букву ([а-яё]+)[.!?]*$/);
    if (m) return allKeys(map, ['найди букву ' + m[1]]);

    m = low.match(/^найди слог ([а-яё]+)[.!?]*$/);
    if (m) return allKeys(map, ['найди слог', m[1]]);

    m = low.match(/^собери слово ([а-яё]+)[.!?]*$/);
    if (m) return allKeys(map, ['собери слово', m[1]]);

    m = low.match(/^([а-яё]+)!\s*молодец!?$/);
    if (m) return allKeys(map, [m[1], 'молодец']);

    m = low.match(/^нужен слог ([а-яё]+)[.!?]*$/);
    if (m) return allKeys(map, ['нужен слог', m[1]]);

    m = low.match(/^с какой буквы начинается слово\s*[«"]?([а-яё]+)[»"]?\??$/);
    if (m) return allKeys(map, ['с какой буквы начинается слово', m[1]]);

    m = low.match(/^([а-яё]+)\s+начинается на\s+([а-яё]+)[.!?]*$/);
    if (m) return allKeys(map, [m[1], 'начинается на', m[2]]);

    m = low.match(/^читай по буквам и слогам:\s*(.+)$/);
    if (m) {
      const w = m[1].replace(/\s+/g, '');
      const res = allKeys(map, ['читай по буквам и слогам', w]) || allKeys(map, ['читай по буквам и слогам', m[1]]);
      if (res) return res;
    }

    // 6. Математика: шаблоны фраз
    m = low.match(/^найди цифру (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['найди цифру', m[1]]);

    m = low.match(/^(\d+)\.\s+(.+)$/);
    if (m) {
      const r = allKeys(map, [m[1], m[2]]);
      if (r) return r;
    }

    m = low.match(/^верно!\s*здесь\s+(\d+)[.!?]*$/);
    if (m) return allKeys(map, ['верно', 'здесь', m[1]]);

    m = low.match(/^давай посчитаем вместе:\s*их\s+(\d+)[.!?]*$/);
    if (m) return allKeys(map, ['давай посчитаем вместе их', m[1]]);

    m = low.match(/^считаем вместе!\s*всего\s+(\d+)[.!?]*$/);
    if (m) return allKeys(map, ['считаем вместе всего', m[1]]);

    m = low.match(/^точно!\s*это\s+(\d+)[.!?]*$/);
    if (m) return allKeys(map, ['точно это', m[1]]);

    m = low.match(/^сколько будет (\d+) плюс (\d+)\??$/);
    if (m) return allKeys(map, ['сколько будет', m[1], 'плюс', m[2]]);

    m = low.match(/^верно!\s*(\d+) плюс (\d+) равно (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['верно', m[1], 'плюс', m[2], 'равно', m[3]]);

    m = low.match(/^было (\d+),\s*убрали (\d+)\.\s*сколько осталось\??$/);
    if (m) return allKeys(map, ['было', m[1], 'убрали', m[2], 'сколько осталось']);

    m = low.match(/^правильно!\s*осталось (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['правильно осталось', m[1]]);

    m = low.match(/^у нас есть (\d+)\.\s*сколько не хватает,\s*чтобы стало (\d+)\??$/);
    if (m) return allKeys(map, ['у нас есть', m[1], 'сколько не хватает чтобы стало', m[2]]);

    m = low.match(/^умница!\s*(\d+) и (\d+)\s*[—–-]\s*это (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['умница', m[1], 'и', m[2], 'это', m[3]]);

    m = low.match(/^посчитай пустые клеточки:\s*их (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['посчитай пустые клеточки их', m[1]]);

    m = low.match(/^верно!\s*(\d+) (больше|меньше|равно) (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['верно', m[1], m[2], m[3]]);

    m = low.match(/^слева (\d+),\s*а справа (\d+)\.\s*клювик знака смотрит туда,\s*где меньше[.!?]*$/);
    if (m) return allKeys(map, ['слева', m[1], 'а справа', m[2], 'клювик знака смотрит туда где меньше']);

    m = low.match(/^посчитай все картинки вместе:\s*их (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['посчитай все картинки вместе их', m[1]]);

    m = low.match(/^посчитай только те картинки,\s*которые не зачёркнуты:\s*их (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['посчитай только те картинки которые не зачёркнуты их', m[1]]);

    m = low.match(/^прибавь к (\d+) ещё (\d+):\s*получится (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['прибавь к', m[1], 'ещё', m[2], 'получится', m[3]]);

    m = low.match(/^отсчитай от (\d+) назад (\d+) раза:\s*получится (\d+)[.!?]*$/);
    if (m) return allKeys(map, ['отсчитай от', m[1], 'назад', m[2], 'раза получится', m[3]]);

    m = low.match(/^назови числа по порядку:\s*([^?]+)\??$/);
    if (m) {
      const items = m[1].split(',').map(x => x.trim()).filter(Boolean);
      const r = allKeys(map, ['назови числа по порядку', ...items]);
      if (r) return r;
    }

    // 7. Зарядка (EXER): "<название>. <шаги>"
    const dotPos = raw.indexOf('. ');
    if (dotPos > 0) {
      const partA = raw.slice(0, dotPos);
      const partB = raw.slice(dotPos + 2);
      const r = allKeys(map, [partA, partB]);
      if (r) return r;
    }

    // 8. Составные фразы из 2 частей через "!" (например, "<приветствие>! <описание>")
    const bangPos = raw.indexOf('! ');
    if (bangPos > 0) {
      const partA = raw.slice(0, bangPos);
      const partB = raw.slice(bangPos + 2);
      const r = allKeys(map, [partA, partB]);
      if (r) return r;
    }

    return null;
  }

  /* ---------- Playback state ---------- */
  const audioEls = {};
  let unlocked = false;
  let playToken = 0;
  let clipTimer = null;
  let safetyTimer = null;
  let activeAudio = null;
  let activeNativeCb = null;
  let activeDoneResolve = null;

  function resolveDone() {
    if (safetyTimer) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    if (activeDoneResolve) {
      const r = activeDoneResolve;
      activeDoneResolve = null;
      r();
    }
  }

  function hasNativeClip() {
    return !!(global.AndroidApp && typeof global.AndroidApp.playClip === 'function');
  }

  function getAudioEl(voiceId) {
    const v = VOICE_MAP[voiceId];
    if (!v) return null;
    if (!audioEls[voiceId]) {
      const a = new Audio();
      a.preload = 'auto';
      a.src = v.file;
      a.playsInline = true;
      audioEls[voiceId] = a;
    }
    return audioEls[voiceId];
  }

  function warmup(voiceId) {
    if (hasNativeClip()) return;
    const a = getAudioEl(voiceId);
    if (!a) return;
    if (a.readyState === 0) {
      try { a.load(); } catch (e) {}
    }
  }

  function unlock() {
    if (unlocked || hasNativeClip()) return;
    unlocked = true;
    // Прогреваем только уже созданные элементы при первом жесте пользователя
    Object.values(audioEls).forEach(a => {
      try {
        if (a.readyState === 0) a.load();
      } catch (e) {}
    });
  }

  if (typeof document !== 'undefined') {
    const onFirstGesture = () => { unlock(); };
    document.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    document.addEventListener('keydown', onFirstGesture, { once: true, passive: true });
  }

  global.__kbClipDone = function (token) {
    if (activeNativeCb && token === playToken) {
      const cb = activeNativeCb;
      activeNativeCb = null;
      cb();
    }
  };

  function stop() {
    playToken++;
    activeNativeCb = null;
    if (clipTimer) {
      clearTimeout(clipTimer);
      clipTimer = null;
    }
    if (activeAudio) {
      try { activeAudio.pause(); } catch (e) {}
      activeAudio = null;
    }
    if (hasNativeClip() && typeof global.AndroidApp.stopClip === 'function') {
      try { global.AndroidApp.stopClip(); } catch (e) {}
    }
    if (global.KBMusic) global.KBMusic.unduck();
    resolveDone();
  }

  function playWebClip(audio, startSec, durSec, speed, token, onDone) {
    const startPlay = () => {
      if (token !== playToken) return;
      try {
        audio.pause();
        audio.playbackRate = speed;
        if ('preservesPitch' in audio) audio.preservesPitch = true;
        audio.currentTime = startSec;
      } catch (e) {
        onDone(false);
        return;
      }

      activeAudio = audio;
      const playMs = Math.max(80, Math.round((durSec / speed) * 1000)) + 55;
      let started = false;

      const finish = ok => {
        if (token !== playToken) return;
        if (clipTimer) { clearTimeout(clipTimer); clipTimer = null; }
        try { audio.pause(); } catch (e) {}
        if (activeAudio === audio) activeAudio = null;
        onDone(ok);
      };

      const scheduleStop = () => {
        if (started || token !== playToken) return;
        started = true;
        if (clipTimer) clearTimeout(clipTimer);
        clipTimer = setTimeout(() => finish(true), playMs);
      };

      const startTimerAfterSeek = () => {
        if (token !== playToken) return;
        if (!audio.seeking) {
          scheduleStop();
          return;
        }
        const onSeeked = () => {
          audio.removeEventListener('seeked', onSeeked);
          scheduleStop();
        };
        audio.addEventListener('seeked', onSeeked);
        clipTimer = setTimeout(() => {
          audio.removeEventListener('seeked', onSeeked);
          scheduleStop();
        }, 400);
      };

      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => startTimerAfterSeek()).catch(() => finish(false));
      } else {
        startTimerAfterSeek();
      }
    };

    if (audio.readyState >= 1) {
      startPlay();
      return;
    }

    let waited = false;
    const onReady = () => {
      if (waited) return;
      waited = true;
      audio.removeEventListener('loadedmetadata', onReady);
      audio.removeEventListener('canplay', onReady);
      audio.removeEventListener('error', onErr);
      startPlay();
    };
    const onErr = () => {
      if (waited) return;
      waited = true;
      audio.removeEventListener('loadedmetadata', onReady);
      audio.removeEventListener('canplay', onReady);
      audio.removeEventListener('error', onErr);
      onDone(false);
    };
    audio.addEventListener('loadedmetadata', onReady);
    audio.addEventListener('canplay', onReady);
    audio.addEventListener('error', onErr);
    try { audio.load(); } catch (e) { onErr(); }
    // Защита от зависания загрузки
    clipTimer = setTimeout(() => {
      if (!waited && token === playToken) onErr();
    }, 2500);
  }

  function gapAfterClip(prevKey, nextKey) {
    const isShort = k => /^[а-яё]{1,3}$/.test(k || '');
    return (isShort(prevKey) && isShort(nextKey)) ? 150 : INTER_CLIP_GAP_MS;
  }

  function speak(text, voiceId, opts) {
    const vid = VOICE_MAP[voiceId] ? voiceId : 'xenia';
    const map = getMap(vid);
    const keys = resolve(text, vid);
    if (!keys || !map) return { handled: false, done: Promise.resolve() };

    const meta = VOICE_MAP[vid];
    const speed = mapRate(opts && opts.rate);

    stop();
    const token = playToken;

    let doneResolve;
    const done = new Promise(res => { doneResolve = res; });
    activeDoneResolve = doneResolve;

    let totalMs = 0;
    keys.forEach((k, i) => {
      const pair = map[k];
      totalMs += Math.round((pair[1] / speed) * 1000) + 55;
      if (i < keys.length - 1) totalMs += gapAfterClip(k, keys[i + 1]);
    });
    if (global.KBMusic) global.KBMusic.duck(totalMs + 260);
    // Страховочный таймер, чтобы ожидание речи никогда не зависло
    safetyTimer = setTimeout(() => {
      if (token === playToken) {
        if (global.KBMusic) global.KBMusic.unduck();
        resolveDone();
      }
    }, totalMs + 1500);

    let idx = 0;
    const next = () => {
      if (token !== playToken) return;
      if (idx >= keys.length) {
        if (global.KBMusic) global.KBMusic.unduck();
        resolveDone();
        return;
      }
      const key = keys[idx++];
      const [startSec, durSec] = map[key];

      const afterOne = ok => {
        if (token !== playToken) return;
        if (!ok) {
          stop();
          return;
        }
        if (idx >= keys.length) {
          if (global.KBMusic) global.KBMusic.unduck();
          resolveDone();
          return;
        }
        const gap = gapAfterClip(key, keys[idx]);
        clipTimer = setTimeout(next, gap);
      };

      if (hasNativeClip()) {
        activeNativeCb = () => afterOne(true);
        const ok = global.AndroidApp.playClip(
          meta.file,
          Math.round(startSec * 1000),
          Math.round(durSec * 1000),
          speed,
          token
        );
        if (!ok) {
          activeNativeCb = null;
          stop();
        }
        return;
      }

      const audio = getAudioEl(vid);
      if (!audio) { stop(); return; }
      playWebClip(audio, startSec, durSec, speed, token, afterOne);
    };

    next();
    return { handled: true, keys, done };
  }

  global.KBVoices = {
    VOICES,
    norm,
    resolve,
    speak,
    stop,
    warmup,
    unlock,
    hasVoice: id => !!VOICE_MAP[id],
    getAudioEl
  };
})(window);
