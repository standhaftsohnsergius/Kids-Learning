'use strict';
/* ===================== Чтение (методика Н. С. Жуковой) для «Школы Колобка» v1.11 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file://.
 * Экспортирует window.KBReading:
 *   - полный алфавит (33 буквы, 7 ступеней Жуковой, цвета: гласная / тв. согл. / мягк. / знак)
 *   - разбиение слов на слоги и подсветка гласных (МА·ШИ·НА)
 *   - учёт освоения букв (p.letterStats)
 *   - игровые раннеры Этапа 1: fusion («Поезд слияния»), missing («Пропавшая буква» / «Слово по буквам»),
 *     clapsyll («Хлопни слоги»)
 *   - экран «Карта букв» (33 буквы)
 */
(function (global) {
  let sharedShuffleDifferent = null;
  const VOWEL_SET = new Set(['А', 'Е', 'Ё', 'И', 'О', 'У', 'Ы', 'Э', 'Ю', 'Я']);
  const SOFT_HINT_SET = new Set(['Ч', 'Щ', 'Й']);
  const ALWAYS_HARD_SET = new Set(['Ж', 'Ш', 'Ц']);
  const SIGN_SET = new Set(['Ь', 'Ъ']);
  const SONOR_SET = new Set(['Л', 'М', 'Н', 'Р', 'Й']);
  const SOFT_VOWELS = new Set(['Е', 'Ё', 'И', 'Ю', 'Я', 'Ь']);

  /* 33 буквы в порядке ступеней обучения Н. С. Жуковой */
  const ALPHABET = [
    // Ступень 0: гласные (певучие)
    { ch: 'А', kind: 'vowel', stage: 0, say: 'а', tale: 'А — как домик с крылечком. Поёт широко: ааа!' },
    { ch: 'У', kind: 'vowel', stage: 0, say: 'у', tale: 'У — как веточка. Гудит, как поезд: ууу!' },
    { ch: 'О', kind: 'vowel', stage: 0, say: 'о', tale: 'О — круглая, как бублик. Удивляется: ооо!' },
    { ch: 'Ы', kind: 'vowel', stage: 0, say: 'ы', tale: 'Ы — толстячок с палочкой: ыыы!' },
    { ch: 'И', kind: 'vowel', stage: 0, say: 'и', tale: 'И — как лесенка наискосок. Улыбается: иии!' },
    { ch: 'Э', kind: 'vowel', stage: 0, say: 'э', tale: 'Э — как ушко или эхо в лесу: эээ!' },

    // Ступень 1: первые сонорные (легко тянутся в слиянии)
    { ch: 'М', kind: 'hard', stage: 1, say: 'м', tale: 'М — как две горки рядом. Мычит тихонько: ммм!' },
    { ch: 'Н', kind: 'hard', stage: 1, say: 'н', tale: 'Н — как мостик через речку: ннн!' },
    { ch: 'Л', kind: 'hard', stage: 1, say: 'л', tale: 'Л — как шалашик в лесу: ллл!' },
    { ch: 'Р', kind: 'hard', stage: 1, say: 'р', tale: 'Р — как моторчик у машинки: ррр!' },

    // Ступень 2: базовые согласные
    { ch: 'С', kind: 'hard', stage: 2, say: 'с', tale: 'С — как полумесяц на небе. Свистит ветерок: ссс!' },
    { ch: 'П', kind: 'hard', stage: 2, say: 'п', tale: 'П — как воротики в сад. Пыхтит: п-п-п!' },
    { ch: 'К', kind: 'hard', stage: 2, say: 'к', tale: 'К — как птичка открыла клювик: к-к-к!' },
    { ch: 'Т', kind: 'hard', stage: 2, say: 'т', tale: 'Т — как молоточек. Стучит: т-т-т!' },
    { ch: 'В', kind: 'hard', stage: 2, say: 'в', tale: 'В — как два пузика у снеговика: ввв!' },

    // Ступень 3: звонкие и горловые
    { ch: 'Д', kind: 'hard', stage: 3, say: 'д', tale: 'Д — как домик с ножками. Дятел стучит: д-д-д!' },
    { ch: 'Б', kind: 'hard', stage: 3, say: 'б', tale: 'Б — как барабанчик с козырьком: б-б-б!' },
    { ch: 'Г', kind: 'hard', stage: 3, say: 'г', tale: 'Г — как гусёнок с длинной шеей: г-г-г!' },
    { ch: 'З', kind: 'hard', stage: 3, say: 'з', tale: 'З — как цифра три. Звенит комарик: ззз!' },
    { ch: 'Х', kind: 'hard', stage: 3, say: 'х', tale: 'Х — как крестик из палочек. Греем ручки: ххх!' },

    // Ступень 4: йотированные гласные и мягкий знак
    { ch: 'Е', kind: 'vowel', stage: 4, say: 'е', tale: 'Е — как расчёсочка с тремя зубчиками!' },
    { ch: 'Ё', kind: 'vowel', stage: 4, say: 'ё', tale: 'Ё — как Е, только с двумя капельками сверху!' },
    { ch: 'Ю', kind: 'vowel', stage: 4, say: 'ю', tale: 'Ю — как палочка и колечко. Кружится, как юла!' },
    { ch: 'Я', kind: 'vowel', stage: 4, say: 'я', tale: 'Я — как важный человечек, который показывает на себя!' },
    { ch: 'Ь', kind: 'sign', stage: 4, say: 'мягкий знак', tale: 'Ь — волшебный знак: делает согласную букву мягкой!' },

    // Ступень 5: шипящие
    { ch: 'Ж', kind: 'hard', stage: 5, say: 'ж', tale: 'Ж — как жучок расправил крылышки. Жужжит: жжж!' },
    { ch: 'Ш', kind: 'hard', stage: 5, say: 'ш', tale: 'Ш — как гребешок. Шуршат листочки: шшш!' },
    { ch: 'Ф', kind: 'hard', stage: 5, say: 'ф', tale: 'Ф — как филин подбоченился. Фырчит ёжик: ффф!' },
    { ch: 'Ч', kind: 'soft', stage: 5, say: 'ч', tale: 'Ч — как стульчик вверх ногами. Тикают часики: ч-ч-ч!' },

    // Ступень 6: редкие согласные и твёрдый знак
    { ch: 'Щ', kind: 'soft', stage: 6, say: 'щ', tale: 'Щ — как щёточка с хвостиком. Шипит тихонько: щщщ!' },
    { ch: 'Ц', kind: 'hard', stage: 6, say: 'ц', tale: 'Ц — как стульчик с петелькой. Цокает копытце: ц-ц!' },
    { ch: 'Й', kind: 'soft', stage: 6, say: 'й', tale: 'Й — как И с улыбочкой наверху. Короткий звук й!' },
    { ch: 'Ъ', kind: 'sign', stage: 6, say: 'твёрдый знак', tale: 'Ъ — твёрдый знак-разделитель: ставит маленькую паузу!' }
  ];

  const LETTER_MAP = {};
  const LETTER_SAY = {};
  const LETTER_TALE = {};
  ALPHABET.forEach(item => {
    LETTER_MAP[item.ch] = item;
    LETTER_SAY[item.ch] = item.say;
    LETTER_TALE[item.ch] = item.tale;
  });

  /* ---------- Цветовая схема букваря ---------- */
  function letterKind(ch, nextCh) {
    const up = String(ch || '').toUpperCase();
    if (VOWEL_SET.has(up)) return 'vowel';
    if (SIGN_SET.has(up)) return 'sign';
    if (SOFT_HINT_SET.has(up)) return 'soft';
    if (ALWAYS_HARD_SET.has(up)) return 'hard';
    if (nextCh && SOFT_VOWELS.has(String(nextCh).toUpperCase())) return 'soft';
    return 'hard';
  }

  /* ---------- Разбиение на слоги для визуальной подсветки МА·ШИ·НА ---------- */
  function splitSyllables(word) {
    const raw = String(word || '');
    if (!raw) return [];
    const upper = raw.toUpperCase();
    const vowelIdx = [];
    for (let i = 0; i < upper.length; i++) {
      if (VOWEL_SET.has(upper[i])) vowelIdx.push(i);
    }
    if (vowelIdx.length <= 1) return [raw];

    const cuts = [];
    for (let vi = 0; vi < vowelIdx.length - 1; vi++) {
      const a = vowelIdx[vi];
      const b = vowelIdx[vi + 1];
      const between = upper.slice(a + 1, b);
      if (between.length === 0) {
        cuts.push(a + 1);
      } else if (between.length === 1) {
        cuts.push(a + 1);
      } else if (between.length >= 2 && SIGN_SET.has(between[1])) {
        // Держим согласную + Ь/Ъ в предыдущем слоге: БОЛЬ·ШУ·Ю, СЕМЬ·Я, ПОДЪ·ЕЗД
        cuts.push(a + 3);
      } else if (SIGN_SET.has(between[0]) || (between[0] === 'Й' && between.length >= 2)) {
        cuts.push(a + 2);
      } else if (between.length === 2 && SONOR_SET.has(between[0]) && between[0] !== between[1]) {
        cuts.push(a + 2);
      } else if (between.length >= 3) {
        cuts.push(a + 2);
      } else {
        cuts.push(a + 1);
      }
    }
    const out = [];
    let prev = 0;
    cuts.forEach(c => {
      if (c > prev) out.push(raw.slice(prev, c));
      prev = c;
    });
    if (prev < raw.length) out.push(raw.slice(prev));
    return out;
  }

  function isSyllableHighlightOn(profile, settings) {
    const mode = (settings && settings.readSyllables) || 'auto';
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    const sk = (global.KBEngine && profile) ? global.KBEngine.getSkill(profile, 'read') : 1.05;
    return sk < 2.2;
  }

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function highlightVowels(str) {
    return [...String(str)].map(ch => {
      if (VOWEL_SET.has(ch.toUpperCase())) return `<span class="vw">${escHtml(ch)}</span>`;
      return escHtml(ch);
    }).join('');
  }

  function formatWordHtml(word, profile, settings, forceOn) {
    const on = typeof forceOn === 'boolean' ? forceOn : isSyllableHighlightOn(profile, settings);
    const tokens = String(word || '').split(/(\s+)/);
    return tokens.map(tok => {
      if (!tok || /^\s+$/.test(tok)) return tok;
      const m = tok.match(/^([«"'(]*)([а-яА-ЯёЁ-]+)([.,!?;:»"')]*)$/);
      if (!m) return escHtml(tok);
      const [, pre, core, post] = m;
      if (!on) return escHtml(tok);
      // Разбиваем дефисные слова (МУР-МУР) по частям, чтобы не ставить «·» перед «-»
      const body = core.split('-').map(part =>
        splitSyllables(part).map(highlightVowels).join('<span class="sdot" aria-hidden="true">·</span>')
      ).join('-');
      return `${escHtml(pre)}<span class="syl-word"><span>${body}</span></span>${escHtml(post)}`;
    }).join('');
  }

  /* ---------- Учёт освоения букв ---------- */
  function ensureLetterStats(p) {
    if (!p) return {};
    if (!p.letterStats || typeof p.letterStats !== 'object') p.letterStats = {};
    return p.letterStats;
  }

  function recordLetter(p, ch, ok) {
    if (!p || !ch) return;
    const up = String(ch).toUpperCase();
    if (!LETTER_MAP[up]) return;
    const ls = ensureLetterStats(p);
    const cur = ls[up] && typeof ls[up] === 'object' ? ls[up] : { ok: 0, bad: 0 };
    if (ok) cur.ok = (Number(cur.ok) || 0) + 1;
    else cur.bad = (Number(cur.bad) || 0) + 1;
    ls[up] = cur;
  }

  function letterStatus(p, ch) {
    const ls = (p && p.letterStats) || {};
    const s = ls[String(ch || '').toUpperCase()];
    if (!s || (!(s.ok > 0) && !(s.bad > 0))) return 'new';
    if (s.bad > s.ok) return 'weak';
    if (s.ok >= 2 && s.ok >= s.bad * 2) return 'mastered';
    return 'learning';
  }

  function masteredCount(p) {
    return ALPHABET.filter(a => letterStatus(p, a.ch) === 'mastered').length;
  }

  /* ---------- Безопасный короткий звук хлопка ---------- */
  let clapCtx = null;
  function playClapSound(sfx) {
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) { if (sfx && sfx.tap) sfx.tap(); return; }
      if (!clapCtx || clapCtx.state === 'closed') clapCtx = new AC();
      const ctx = clapCtx;
      if (ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch (e) {} }
      const dur = 0.085;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const env = Math.exp(-i / (ctx.sampleRate * 0.018));
        data[i] = (Math.random() * 2 - 1) * env * 0.65;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = 1450;
      flt.Q.value = 1.1;
      const gain = ctx.createGain();
      gain.gain.value = 0.45;
      src.connect(flt); flt.connect(gain); gain.connect(ctx.destination);
      src.start(0);
    } catch (e) {
      if (sfx && sfx.tap) sfx.tap();
    }
  }

  /* ---------- Регистрация игровых раннеров Этапа 1 ---------- */
  function registerRunners(RUN, deps) {
    const { h, shuffle, sleep, speak, sfx, RATE, settings, curProfile, saveProfiles, choiceTasks, listenBtn, sylSpeak } = deps;
    const WRONG_COOLDOWN_MS = deps.WRONG_COOLDOWN_MS || 1000;
    const shuffleDifferent = deps.shuffleDifferent || (a => shuffle(a));
    if (deps.shuffleDifferent) sharedShuffleDifferent = deps.shuffleDifferent;
    const renderPic = deps.renderPic || global.renderPic || (s => String(s == null ? '' : s));

    async function speakIntroThen(api, introText, followFn, ctx) {
      if (introText) {
        const p = api.say(introText, { rate: RATE.hint });
        if (p && typeof p.then === 'function') await p;
        if (!ctx.isAlive() || ctx.getGen() !== ctx.gen || (ctx.isBusy && ctx.isBusy())) return;
        if (typeof followFn === 'function') {
          await sleep(settings.voice ? 250 : 0);
          if (!ctx.isAlive() || ctx.getGen() !== ctx.gen || (ctx.isBusy && ctx.isBusy())) return;
        }
      }
      if (typeof followFn === 'function') followFn();
    }

    /* ---- 1. ПОЕЗД СЛИЯНИЯ (методика Н. С. Жуковой) ---- */
    RUN.fusion = (stage, L, api) => {
      const pairs = (L.pairs && L.pairs.length) ? L.pairs : [['М', 'А'], ['Л', 'У'], ['С', 'О'], ['Н', 'А']];
      let k = 0, alive = true, merged = false, dragging = false, startX = 0, curPct = 0, innerStop = null;
      let introSpoken = false, stepGen = 0;
      const wrap = h('<div class="center fusion-wrap"></div>');
      stage.appendChild(wrap);

      function renderPair() {
        const gen = ++stepGen;
        merged = false; dragging = false; curPct = 0;
        const [c, v] = pairs[k];
        const syl = c + v;
        const cKind = letterKind(c, v);
        api.dots(pairs.length + 1, k);
        wrap.innerHTML = `
          <div class="fusion-title">Вези вагончик <b>${c}</b> к станции <b>${v}</b>!</div>
          <div class="fusion-track" id="fTrack">
            <div class="fusion-rails" aria-hidden="true"></div>
            <div class="fusion-car ${cKind}" id="fCar" role="button" tabindex="0" aria-label="Вагончик с буквой ${c}">
              <span class="car-ch">${c}</span>
              <span class="wheels" aria-hidden="true"><i></i><i></i></span>
            </div>
            <div class="fusion-link" id="fLink" aria-hidden="true">→ → →</div>
            <div class="fusion-dest vowel" id="fDest">
              <span class="car-ch">${v}</span>
              <span class="wheels" aria-hidden="true"><i></i><i></i></span>
            </div>
            <div class="fusion-result" id="fRes" aria-live="polite"></div>
          </div>
          <div class="fusion-btns">
            ${listenBtn('Послушать')}
            <button type="button" class="big-btn" id="fJoin">Соединить ${renderPic('🚂')}</button>
          </div>
        `;
        if (!introSpoken) {
          introSpoken = true;
          speakIntroThen(
            api,
            L.hint || 'Подвези согласный вагончик к гласной станции — получится слог!',
            () => api.say(`Подвези букву ${c} к букве ${v} — получится слог!`, { speak: `${sylSpeak(syl)}` }),
            { isAlive: () => alive, gen, getGen: () => stepGen, isBusy: () => merged }
          );
        } else {
          api.say(`Подвези букву ${c} к букве ${v} — получится слог!`, { speak: `${sylSpeak(syl)}` });
        }

        const track = wrap.querySelector('#fTrack');
        const car = wrap.querySelector('#fCar');
        const dest = wrap.querySelector('#fDest');
        const link = wrap.querySelector('#fLink');
        const res = wrap.querySelector('#fRes');
        const joinBtn = wrap.querySelector('#fJoin');
        const ls = wrap.querySelector('.listen');
        if (ls) ls.onclick = () => { if (merged || !alive) return; stepGen++; speak(sylSpeak(syl), RATE.syl); };

        function maxShift() {
          const tr = track.getBoundingClientRect();
          const dr = dest.getBoundingClientRect();
          const cr = car.getBoundingClientRect();
          return Math.max(40, (dr.left - tr.left) - cr.width - 10);
        }

        function setShift(px) {
          const ms = maxShift();
          const clamped = Math.max(0, Math.min(ms, px));
          curPct = clamped / ms;
          car.style.transform = `translateX(${clamped.toFixed(1)}px)`;
          link.style.opacity = String(Math.max(0, 1 - curPct * 1.4));
        }

        async function completeMerge() {
          if (merged || !alive) return;
          stepGen++;
          merged = true;
          dragging = false;
          car.style.transition = 'transform .22s cubic-bezier(.22,1,.36,1)';
          setShift(maxShift());
          link.style.opacity = '0';
          track.classList.add('merged');
          res.innerHTML = `<span class="fusion-pop">${c}<span class="vw">${v}</span>!</span>`;
          res.classList.add('show');
          joinBtn.disabled = true;
          const p = curProfile();
          recordLetter(p, c, true);
          recordLetter(p, v, true);
          saveProfiles();
          await api.good(`${c} + ${v} = ${syl}!`, { speak: `${sylSpeak(syl)}! Молодец!`, rate: RATE.syl });
          if (!alive) return;
          await sleep(settings.voice ? 360 : 850);
          if (!alive) return;
          k++;
          if (k < pairs.length) {
            renderPair();
          } else {
            // Быстрая проверка 3 собранных слогов
            const checkPairs = shuffle(pairs).slice(0, Math.min(3, pairs.length));
            const allSyls = pairs.map(([a, b]) => a + b);
            const tasks = checkPairs.map(([a, b]) => {
              const target = a + b;
              const bad = shuffle(allSyls.filter(x => x !== target)).slice(0, 2);
              return {
                prompt: `Какой слог ты слышишь?`,
                speak: `Найди слог ${sylSpeak(target)}`,
                listen: sylSpeak(target),
                top: listenBtn('Послушать'),
                options: [{ html: target, correct: true, txt: 1 }, ...bad.map(o => ({ html: o, txt: 1 }))]
              };
            });
            wrap.remove();
            innerStop = choiceTasks(stage, Object.assign({}, api, { resumeStep: 0 }), tasks);
          }
        }

        car.addEventListener('pointerdown', e => {
          if (merged) return;
          dragging = true;
          startX = e.clientX - (curPct * maxShift());
          car.style.transition = 'none';
          try { car.setPointerCapture(e.pointerId); } catch (err) {}
          if (sfx && sfx.tap) sfx.tap();
        });
        car.addEventListener('pointermove', e => {
          if (!dragging || merged) return;
          setShift(e.clientX - startX);
          if (curPct >= 0.80) completeMerge();
        });
        const endDrag = () => {
          if (!dragging || merged) return;
          dragging = false;
          if (curPct >= 0.55) {
            completeMerge();
          } else {
            car.style.transition = 'transform .26s cubic-bezier(.34,1.56,.64,1)';
            setShift(0);
          }
        };
        car.addEventListener('pointerup', endDrag);
        car.addEventListener('pointercancel', endDrag);
        joinBtn.onclick = () => { if (!merged) completeMerge(); };
      }

      api.onHint(() => {
        if (merged || !alive) return;
        stepGen++;
        const [c, v] = pairs[k] || pairs[0];
        api.say(`Нажми кнопку «Соединить» или перетащи ${c} к ${v}.`, { speak: `${sylSpeak(c + v)}`, rate: RATE.hint });
      });

      renderPair();
      return () => {
        alive = false;
        if (typeof innerStop === 'function') innerStop();
      };
    };

    /* ---- 2. ПРОПАВШАЯ БУКВА (tiers 0-1) / СЛОВО ПО БУКВАМ (tier 2) ---- */
    RUN.missing = (stage, L, api) => {
      const queue = (L.items || []).map(x => Object.assign({}, x));
      const mode = L.mode || 'gap';
      let k = Math.min(Math.max(0, (api && api.resumeStep) || 0), Math.max(0, queue.length - 1));
      let alive = true, busy = false, spellPos = 0, introSpoken = false, stepGen = 0;
      const wrap = h('<div class="center miss-wrap"></div>');
      stage.appendChild(wrap);

      function renderGap() {
        const gen = ++stepGen;
        busy = false;
        const it = queue[k]; // { word, pic, idx, bad }
        const word = it.word;
        const ans = word[it.idx];
        const lettersHtml = [...word].map((ch, i) => {
          if (i === it.idx) return '<span class="miss-slot" id="mSlot">?</span>';
          return `<span class="miss-ch ${letterKind(ch, word[i + 1])}">${ch}</span>`;
        }).join('');
        let opts = shuffle([ans, ...(it.bad || [])]);
        let wrongStreak = 0;
        api.dots(queue.length, k);
        wrap.innerHTML = `
          <div class="display">${renderPic(it.pic)}</div>
          <div class="miss-word">${lettersHtml}</div>
          <div class="miss-opts"></div>
          ${listenBtn('Слово')}
        `;
        const optBox = wrap.querySelector('.miss-opts');
        const slot = wrap.querySelector('#mSlot');
        function renderOpts(animate) {
          if (!optBox) return;
          optBox.innerHTML = opts.map((ch, i) => `<button type="button" class="opt miss-opt ${letterKind(ch)} ${animate ? 'reshuffled' : ''}" data-i="${i}" data-ch="${ch}">${ch}</button>`).join('');
          optBox.querySelectorAll('.miss-opt').forEach(b => b.onclick = async () => {
            if (busy) return;
            stepGen++;
            const ch = b.dataset.ch;
            const p = curProfile();
            if (ch === ans) {
              busy = true;
              b.classList.add('right');
              slot.textContent = ans;
              slot.className = `miss-slot filled ${letterKind(ans, word[it.idx + 1])}`;
              recordLetter(p, ans, true);
              saveProfiles();
              await api.good(`${word}! Молодец!`, { speak: `${word.toLowerCase()}! Молодец!`, rate: RATE.talk });
              if (!alive) return;
              await sleep(settings.voice ? 340 : 800);
              if (!alive) return;
              k++;
              if (k < queue.length) renderGap();
              else { api.dots(queue.length, queue.length); api.done(0); }
            } else {
              busy = true; wrongStreak++;
              recordLetter(p, ans, false);
              saveProfiles();
              if (!it._requeued && k < queue.length - 1) {
                it._requeued = true;
                queue.push(Object.assign({}, it, { _requeued: true }));
                api.dots(queue.length, k);
              }
              b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
              if (optBox) optBox.classList.add('cooling');
              const badDone = api.bad(`Послушай ещё раз: ${word.toLowerCase()}`, { speak: `Почти! Попробуй ещё. ${word.toLowerCase()}` });
              await Promise.all([sleep(WRONG_COOLDOWN_MS), badDone]);
              if (!alive) return;
              if (optBox) optBox.classList.remove('cooling');
              if (wrongStreak >= 2 && opts.length >= 2) {
                opts = shuffleDifferent(opts, opts);
                renderOpts(true);
              } else {
                b.classList.remove('wrong');
              }
              if (wrongStreak >= 3 && optBox) {
                const target = [...optBox.querySelectorAll('.miss-opt')].find(x => x.dataset.ch === ans);
                if (target) { target.classList.remove('pulse'); void target.offsetWidth; target.classList.add('pulse'); }
              }
              busy = false;
              api.say(`Какая буква пропала в слове «${word.toLowerCase()}»?`, { silent: true });
            }
          });
        }
        renderOpts(false);
        if (!introSpoken) {
          introSpoken = true;
          speakIntroThen(
            api,
            L.hint || 'Какая буква спряталась в слове?',
            () => api.say(`Какая буква пропала в слове «${word.toLowerCase()}»?`, { speak: word.toLowerCase() }),
            { isAlive: () => alive, gen, getGen: () => stepGen, isBusy: () => busy }
          );
        } else {
          api.say(`Какая буква пропала в слове «${word.toLowerCase()}»?`, { speak: word.toLowerCase() });
        }
        const ls = wrap.querySelector('.listen');
        if (ls) ls.onclick = () => { if (busy || !alive) return; stepGen++; speak(word.toLowerCase(), RATE.listen); };
      }

      function renderSpell() {
        const gen = ++stepGen;
        busy = false;
        const it = queue[k]; // { word, pic, decoys }
        const word = it.word;
        const chars = [...word];
        let pos = 0, wrongStreak = 0;
        spellPos = 0;
        const tiles = shuffle([
          ...chars.map((ch, idx) => ({ ch, id: idx, used: false })),
          ...(it.decoys || []).map((ch, idx) => ({ ch, id: -1 - idx, used: false }))
        ]);
        api.dots(queue.length, k);
        wrap.innerHTML = `
          <div class="display">${renderPic(it.pic)}</div>
          <div class="miss-word spell">
            ${chars.map(() => '<span class="miss-slot sm"></span>').join('')}
          </div>
          <div class="miss-opts spell"></div>
          ${listenBtn('Слово')}
        `;
        if (!introSpoken) {
          introSpoken = true;
          speakIntroThen(
            api,
            L.hint || 'Нажимай буквы по порядку, чтобы собрать слово!',
            () => api.say(`Собери слово по буквам: ${word.toLowerCase()}`, { speak: word.toLowerCase() }),
            { isAlive: () => alive, gen, getGen: () => stepGen, isBusy: () => busy }
          );
        } else {
          api.say(`Собери слово по буквам: ${word.toLowerCase()}`, { speak: word.toLowerCase() });
        }
        const ls = wrap.querySelector('.listen');
        if (ls) ls.onclick = () => { if (busy || !alive) return; stepGen++; speak(word.toLowerCase(), RATE.listen); };
        const slots = wrap.querySelectorAll('.miss-slot');
        const optBox = wrap.querySelector('.miss-opts');
        function renderOpts(animate) {
          if (!optBox) return;
          optBox.innerHTML = tiles.map((t, i) => t.used
            ? `<button type="button" class="opt miss-opt sm ${letterKind(t.ch)}" data-i="${i}" data-ch="${t.ch}" style="visibility:hidden" disabled tabindex="-1">${t.ch}</button>`
            : `<button type="button" class="opt miss-opt sm ${letterKind(t.ch)} ${animate ? 'reshuffled' : ''}" data-i="${i}" data-ch="${t.ch}">${t.ch}</button>`
          ).join('');
          optBox.querySelectorAll('.miss-opt').forEach(b => b.onclick = async () => {
            if (busy || b.disabled) return;
            stepGen++;
            const tile = tiles[+b.dataset.i];
            if (!tile || tile.used) return;
            const expected = chars[pos];
            const p = curProfile();
            if (tile.ch === expected) {
              tile.used = true;
              wrongStreak = 0;
              slots[pos].textContent = tile.ch;
              slots[pos].className = `miss-slot sm filled ${letterKind(tile.ch, chars[pos + 1])}`;
              b.style.visibility = 'hidden';
              b.disabled = true;
              b.tabIndex = -1;
              recordLetter(p, expected, true);
              saveProfiles();
              pos++;
              spellPos = pos;
              if (pos < chars.length) {
                if (sfx && sfx.ok) sfx.ok();
                speak(LETTER_SAY[tile.ch] || tile.ch.toLowerCase(), RATE.syl);
              } else {
                busy = true;
                await api.good(`${word}! Молодец!`, { speak: `${word.toLowerCase()}! Молодец!`, rate: RATE.talk });
                if (!alive) return;
                await sleep(settings.voice ? 340 : 820);
                if (!alive) return;
                k++;
                if (k < queue.length) renderSpell();
                else { api.dots(queue.length, queue.length); api.done(0); }
              }
            } else {
              busy = true; wrongStreak++;
              recordLetter(p, expected, false);
              saveProfiles();
              if (!it._requeued && k < queue.length - 1) {
                it._requeued = true;
                queue.push(Object.assign({}, it, { _requeued: true }));
                api.dots(queue.length, k);
              }
              b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
              if (optBox) optBox.classList.add('cooling');
              const badDone = api.bad(`Нужна буква ${expected}`, { speak: `Почти! Попробуй ещё.` });
              await Promise.all([sleep(WRONG_COOLDOWN_MS), badDone]);
              if (!alive) return;
              if (optBox) optBox.classList.remove('cooling');
              if (wrongStreak >= 2) {
                const availIdx = tiles.map((x, idx) => x.used ? -1 : idx).filter(idx => idx >= 0);
                if (availIdx.length >= 2) {
                  const prevUnused = availIdx.map(idx => tiles[idx]);
                  const nextUnused = shuffleDifferent(prevUnused, prevUnused);
                  availIdx.forEach((slotIdx, j) => { tiles[slotIdx] = nextUnused[j]; });
                  renderOpts(true);
                } else {
                  b.classList.remove('wrong');
                }
              } else {
                b.classList.remove('wrong');
              }
              if (wrongStreak >= 3 && optBox) {
                const target = [...optBox.querySelectorAll('.miss-opt')].find(x => !x.disabled && x.dataset.ch === chars[pos]);
                if (target) { target.classList.remove('pulse'); void target.offsetWidth; target.classList.add('pulse'); }
              }
              busy = false;
              api.say(`Собери слово по буквам: ${word.toLowerCase()}`, { speak: word.toLowerCase() });
            }
          });
        }
        renderOpts(false);
      }

      api.onHint(() => {
        if (busy) return;
        stepGen++;
        const it = queue[k];
        if (!it) return;
        if (mode === 'gap') {
          const ans = it.word[it.idx];
          const target = [...wrap.querySelectorAll('.miss-opt')].find(x => x.dataset.ch === ans);
          if (target) { target.classList.remove('pulse'); void target.offsetWidth; target.classList.add('pulse'); }
          api.say(`Подсказка: нужна буква ${ans}`, { speak: LETTER_SAY[ans] || ans, rate: RATE.hint });
        } else {
          const expected = [...it.word][spellPos];
          const target = expected ? [...wrap.querySelectorAll('.miss-opt')].find(x => !x.disabled && x.dataset.ch === expected) : null;
          if (target) { target.classList.remove('pulse'); void target.offsetWidth; target.classList.add('pulse'); }
          api.say(`Подсказка: слово «${it.word.toLowerCase()}»`, { speak: it.word.toLowerCase(), rate: RATE.hint });
        }
      });

      if (mode === 'spell') renderSpell();
      else renderGap();
      return () => { alive = false; };
    };

    /* ---- 3. ХЛОПНИ СЛОГИ ---- */
    RUN.clapsyll = (stage, L, api) => {
      const queue = (L.items || []).map(x => Object.assign({}, x));
      let k = Math.min(Math.max(0, (api && api.resumeStep) || 0), Math.max(0, queue.length - 1));
      let alive = true, busy = false, introSpoken = false, stepGen = 0;
      const wrap = h('<div class="center clap-wrap"></div>');
      stage.appendChild(wrap);

      function render() {
        const gen = ++stepGen;
        busy = false;
        const it = queue[k]; // { word, syls, pic }
        const count = it.syls.length;
        let wrongStreak = 0;
        api.dots(queue.length, k);
        wrap.innerHTML = `
          <div class="display">${renderPic(it.pic)}</div>
          <div class="clap-word" id="cWord">${escHtml(it.word)}</div>
          <div class="clap-opts">
            <button type="button" class="opt txt clap-opt" data-n="1">1<small>слог</small></button>
            <button type="button" class="opt txt clap-opt" data-n="2">2<small>слога</small></button>
            <button type="button" class="opt txt clap-opt" data-n="3">3<small>слога</small></button>
          </div>
          ${listenBtn('Слово')}
        `;
        if (!introSpoken) {
          introSpoken = true;
          speakIntroThen(
            api,
            L.hint || 'Посчитай, сколько слогов в слове, и выбери число!',
            () => api.say(`Сколько слогов в слове «${it.word.toLowerCase()}»?`, { speak: it.word.toLowerCase() }),
            { isAlive: () => alive, gen, getGen: () => stepGen, isBusy: () => busy }
          );
        } else {
          api.say(`Сколько слогов в слове «${it.word.toLowerCase()}»?`, { speak: it.word.toLowerCase() });
        }
        const ls = wrap.querySelector('.listen');
        if (ls) ls.onclick = () => { if (busy || !alive) return; stepGen++; speak(it.word.toLowerCase(), RATE.listen); };
        const optBox = wrap.querySelector('.clap-opts');
        wrap.querySelectorAll('.clap-opt').forEach(b => b.onclick = async () => {
          if (busy) return;
          stepGen++;
          const n = +b.dataset.n;
          if (n === count) {
            busy = true;
            b.classList.add('right');
            const wagons = it.syls.map((sy, idx) => `<span class="wagon w${idx % 3}">${highlightVowels(sy)}</span>`).join('');
            wrap.querySelector('#cWord').innerHTML = `<div class="wagons">${wagons}</div>`;
            const chain = it.syls.map(sylSpeak).join(' - ');
            const lbl = count === 1 ? '1 слог' : `${count} слога`;
            await api.good(`Верно! ${lbl}: ${it.syls.join('-')}`, { speak: `${chain}. ${it.word.toLowerCase()}!`, rate: RATE.syl });
            if (!alive) return;
            await sleep(settings.voice ? 400 : 950);
            if (!alive) return;
            k++;
            if (k < queue.length) render();
            else { api.dots(queue.length, queue.length); api.done(0); }
          } else {
            busy = true; wrongStreak++;
            if (!it._requeued && k < queue.length - 1) {
              it._requeued = true;
              queue.push(Object.assign({}, it, { _requeued: true }));
              api.dots(queue.length, k);
            }
            b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
            if (optBox) optBox.classList.add('cooling');
            const badDone = api.bad(`Послушай по слогам: ${it.syls.join('-')}`, { speak: it.syls.map(sylSpeak).join(' - '), rate: RATE.syl });
            await Promise.all([sleep(WRONG_COOLDOWN_MS), badDone]);
            if (!alive) return;
            if (optBox) optBox.classList.remove('cooling');
            b.classList.remove('wrong');
            if (wrongStreak >= 3 && optBox) {
              const target = optBox.querySelector(`.clap-opt[data-n="${count}"]`);
              if (target) { target.classList.remove('pulse'); void target.offsetWidth; target.classList.add('pulse'); }
            }
            busy = false;
            api.say(`Сколько слогов в слове «${it.word.toLowerCase()}»?`, { speak: it.word.toLowerCase() });
          }
        });
      }

      api.onHint(() => {
        if (busy) return;
        stepGen++;
        const it = queue[k];
        if (!it) return;
        const target = wrap.querySelector(`.clap-opt[data-n="${it.syls.length}"]`);
        if (target) { target.classList.remove('pulse'); void target.offsetWidth; target.classList.add('pulse'); }
        api.say(`Послушай по слогам: ${it.syls.join(' - ')}`, { speak: it.syls.map(sylSpeak).join(' - '), rate: RATE.syl });
      });

      render();
      return () => { alive = false; };
    };

    /* ---- 4. ЛОВУШКА ДЛЯ ГЛАЗ (похожие слова, Этап 2) ---- */
    RUN.lookalike = (stage, L, api) => {
      const queue = (L.items || []).map(x => Object.assign({}, x));
      let k = Math.min(Math.max(0, (api && api.resumeStep) || 0), Math.max(0, queue.length - 1));
      let alive = true, busy = false;
      const wrap = h('<div class="center la-wrap"></div>');
      stage.appendChild(wrap);

      function render() {
        busy = false;
        const p = curProfile();
        const it = queue[k]; // { word, pic, bad }
        let opts = shuffle([it.word, ...(it.bad || [])]);
        let wrongStreak = 0;
        api.dots(queue.length, k);
        wrap.innerHTML = `
          <div class="display">${renderPic(it.pic)}</div>
          <div class="la-sub">Дочитай каждое слово до конца!</div>
          <div class="la-opts ${opts.length >= 4 ? 'four' : ''}"></div>
        `;
        const optBox = wrap.querySelector('.la-opts');
        function renderOpts(animate) {
          if (!optBox) return;
          optBox.innerHTML = opts.map((w, i) => `<button type="button" class="opt la-opt ${animate ? 'reshuffled' : ''}" data-i="${i}" data-w="${escHtml(w)}">${formatWordHtml(w, p, settings)}</button>`).join('');
          optBox.querySelectorAll('.la-opt').forEach(b => b.onclick = async () => {
            if (busy) return;
            const w = b.dataset.w;
            if (w === it.word) {
              busy = true;
              b.classList.add('right');
              await api.good(`Точно! Это «${it.word}»!`, { speak: `${it.word.toLowerCase()}! Молодец!`, rate: RATE.talk });
              if (!alive) return;
              await sleep(settings.voice ? 340 : 800);
              if (!alive) return;
              k++;
              if (k < queue.length) render();
              else { api.dots(queue.length, queue.length); api.done(0); }
            } else {
              busy = true; wrongStreak++;
              if (!it._requeued && k < queue.length - 1) {
                it._requeued = true;
                queue.push(Object.assign({}, it, { _requeued: true }));
                api.dots(queue.length, k);
              }
              b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
              if (optBox) optBox.classList.add('cooling');
              const badDone = api.bad(`Это «${w.toLowerCase()}», посмотри на все буквы!`, { speak: w.toLowerCase(), rate: RATE.listen });
              await Promise.all([sleep(WRONG_COOLDOWN_MS), badDone]);
              if (!alive) return;
              if (optBox) optBox.classList.remove('cooling');
              if (wrongStreak >= 2 && opts.length >= 2) {
                opts = shuffleDifferent(opts, opts);
                renderOpts(true);
              } else {
                b.classList.remove('wrong');
              }
              if (wrongStreak >= 3 && optBox) {
                const right = [...optBox.querySelectorAll('.la-opt')].find(x => x.dataset.w === it.word);
                if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
              }
              busy = false;
              api.say('Найди слово, которое подходит к картинке!', { speak: 'Найди слово, которое подходит к картинке!' });
            }
          });
        }
        renderOpts(false);
        // НЕ озвучиваем правильное слово заранее — ребёнок читает глазами сам!
        api.say('Найди слово, которое подходит к картинке!', { speak: 'Найди слово, которое подходит к картинке!' });
      }

      api.onHint(() => {
        if (busy) return;
        const it = queue[k];
        if (!it) return;
        const right = [...wrap.querySelectorAll('.la-opt')].find(x => x.dataset.w === it.word);
        if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
        api.say(`Подсказка: слушай слово «${it.word.toLowerCase()}»`, { speak: it.word.toLowerCase(), rate: RATE.hint });
      });

      render();
      return () => { alive = false; };
    };

    /* ---- 5. ПРАВДА ИЛИ НЕБЫЛИЦА? (Этап 2) ---- */
    RUN.truefalse = (stage, L, api) => {
      const queue = (L.items || []).map(x => Object.assign({}, x));
      let k = Math.min(Math.max(0, (api && api.resumeStep) || 0), Math.max(0, queue.length - 1));
      let alive = true, busy = false, introSpoken = false;
      const wrap = h('<div class="center tf-wrap"></div>');
      stage.appendChild(wrap);

      function clickableSentence(text) {
        const p = curProfile();
        return String(text).split(/(\s+)/).map(tok => {
          if (!tok || /^\s+$/.test(tok)) return tok;
          const clean = tok.replace(/[.,!?;:«»"'—–-]/g, '');
          if (!clean) return escHtml(tok);
          return `<span class="rd-w" data-w="${escHtml(clean)}">${formatWordHtml(tok, p, settings)}</span>`;
        }).join('');
      }

      function render() {
        busy = false;
        const it = queue[k]; // { text, isTrue, pic }
        let wrongStreak = 0;
        api.dots(queue.length, k);
        wrap.innerHTML = `
          <div class="tf-card">
            <div class="tf-tip">Нажми на трудное слово — Совушка подскажет</div>
            <div class="tf-text">${clickableSentence(it.text)}</div>
          </div>
          <div class="tf-btns">
            <button type="button" class="tf-btn yes" data-v="1"><span>${renderPic('👍')}</span><b>Правда!</b></button>
            <button type="button" class="tf-btn no" data-v="0"><span>${renderPic('😂')}</span><b>Небылица!</b></button>
          </div>
        `;
        if (!introSpoken) {
          introSpoken = true;
          api.say(L.hint || 'Прочитай сам: это правда или шутка?', { rate: RATE.hint });
        } else {
          api.say('Прочитай сам: это правда или шутка?', { silent: true });
        }
        wrap.querySelectorAll('.rd-w').forEach(sp => sp.onclick = () => {
          if (busy || !alive) return;
          sp.classList.remove('ping'); void sp.offsetWidth; sp.classList.add('ping');
          speak(sp.dataset.w.toLowerCase(), RATE.listen);
        });
        const optBox = wrap.querySelector('.tf-btns');
        wrap.querySelectorAll('.tf-btn').forEach(b => b.onclick = async () => {
          if (busy) return;
          const pickedTrue = b.dataset.v === '1';
          if (pickedTrue === !!it.isTrue) {
            busy = true;
            b.classList.add('right');
            const msg = it.isTrue ? 'Верно! Так бывает!' : 'Ха-ха, точно! Это шутка!';
            await api.good(msg, { speak: it.isTrue ? 'Правильно! Молодец!' : 'Супер! Молодец!' });
            if (!alive) return;
            await sleep(settings.voice ? 360 : 880);
            if (!alive) return;
            k++;
            if (k < queue.length) render();
            else { api.dots(queue.length, queue.length); api.done(0); }
          } else {
            busy = true; wrongStreak++;
            const retries = it._retries || 0;
            const defer = retries < 2 && k < queue.length - 1;
            if (defer) {
              queue.push(Object.assign({}, it, { _retries: retries + 1 }));
              api.dots(queue.length, k);
            }
            b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
            if (optBox) optBox.classList.add('cooling');
            const badDone = api.bad('Перечитай предложение — так бывает на самом деле?', { speak: 'Почти! Попробуй ещё.' });
            await Promise.all([sleep(WRONG_COOLDOWN_MS), badDone]);
            if (!alive) return;
            if (defer) {
              k++;
              render();
              return;
            }
            if (optBox) optBox.classList.remove('cooling');
            b.classList.remove('wrong');
            if (wrongStreak >= 2 && optBox) {
              const right = optBox.querySelector(`.tf-btn[data-v="${it.isTrue ? 1 : 0}"]`);
              if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
            }
            busy = false;
            api.say('Прочитай сам: это правда или шутка?', { silent: true });
          }
        });
      }

      api.onHint(() => {
        if (busy) return;
        const it = queue[k];
        if (!it) return;
        api.say(it.text, { speak: it.text.toLowerCase(), rate: RATE.hint });
      });

      render();
      return () => { alive = false; };
    };

    /* ---- 6. ДОПИШИ ФРАЗУ (Этап 2) ---- */
    RUN.fillphrase = (stage, L, api) => {
      const queue = (L.items || []).map(x => Object.assign({}, x));
      let k = Math.min(Math.max(0, (api && api.resumeStep) || 0), Math.max(0, queue.length - 1));
      let alive = true, busy = false, introSpoken = false;
      const wrap = h('<div class="center fp-wrap"></div>');
      stage.appendChild(wrap);

      function render() {
        busy = false;
        const p = curProfile();
        const it = queue[k]; // { before, ans, after, bad, pic }
        let opts = shuffle([it.ans, ...(it.bad || [])]);
        let wrongStreak = 0;
        api.dots(queue.length, k);
        wrap.innerHTML = `
          <div class="display">${renderPic(it.pic || '💬')}</div>
          <div class="fp-card">
            ${it.before ? formatWordHtml(it.before, p, settings) + ' ' : ''}<span class="fp-blank" id="fpBlank">___</span>${it.after ? ' ' + formatWordHtml(it.after, p, settings) : ''}
          </div>
          <div class="la-opts ${opts.length >= 4 ? 'four' : ''}"></div>
        `;
        const optBox = wrap.querySelector('.la-opts');
        function renderOpts(animate) {
          if (!optBox) return;
          optBox.innerHTML = opts.map((w, i) => `<button type="button" class="opt la-opt ${animate ? 'reshuffled' : ''}" data-i="${i}" data-w="${escHtml(w)}">${formatWordHtml(w, p, settings)}</button>`).join('');
          optBox.querySelectorAll('.la-opt').forEach(b => b.onclick = async () => {
            if (busy) return;
            const w = b.dataset.w;
            if (w === it.ans) {
              busy = true;
              b.classList.add('right');
              const blank = wrap.querySelector('#fpBlank');
              blank.innerHTML = formatWordHtml(it.ans, p, settings);
              blank.classList.add('filled');
              const full = [it.before, it.ans, it.after].filter(Boolean).join(' ');
              await api.good(full, { speak: full, rate: RATE.talk });
              if (!alive) return;
              await sleep(settings.voice ? 360 : 900);
              if (!alive) return;
              k++;
              if (k < queue.length) render();
              else { api.dots(queue.length, queue.length); api.done(0); }
            } else {
              busy = true; wrongStreak++;
              if (!it._requeued && k < queue.length - 1) {
                it._requeued = true;
                queue.push(Object.assign({}, it, { _requeued: true }));
                api.dots(queue.length, k);
              }
              b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
              if (optBox) optBox.classList.add('cooling');
              const badDone = api.bad('Не подходит по смыслу. Попробуй другое слово!', { speak: 'Почти! Попробуй ещё.' });
              await Promise.all([sleep(WRONG_COOLDOWN_MS), badDone]);
              if (!alive) return;
              if (optBox) optBox.classList.remove('cooling');
              if (wrongStreak >= 2 && opts.length >= 2) {
                opts = shuffleDifferent(opts, opts);
                renderOpts(true);
              } else {
                b.classList.remove('wrong');
              }
              if (wrongStreak >= 3 && optBox) {
                const right = [...optBox.querySelectorAll('.la-opt')].find(x => x.dataset.w === it.ans);
                if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
              }
              busy = false;
              api.say('Выбери слово, которое подходит по смыслу!', { silent: true });
            }
          });
        }
        renderOpts(false);
        if (!introSpoken) {
          introSpoken = true;
          api.say(L.hint || 'Выбери слово, которое подходит по смыслу!', { rate: RATE.hint });
        } else {
          api.say('Выбери слово, которое подходит по смыслу!', { silent: true });
        }
      }

      api.onHint(() => {
        if (busy) return;
        const it = queue[k];
        if (!it) return;
        const right = [...wrap.querySelectorAll('.la-opt')].find(x => x.dataset.w === it.ans);
        if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
        const full = [it.before, it.ans, it.after].filter(Boolean).join(' ');
        api.say('Подсказка: слушай фразу!', { speak: full, rate: RATE.hint });
      });

      render();
      return () => { alive = false; };
    };
  }

  /* ---------- «Книжная полка Колобка» — 6 мини-сказок ---------- */
  const BOOKS = [
    {
      id: 'kolobok_hedgie',
      title: 'Колобок и ёжик',
      age: '5–6',
      level: 2,
      cover: '{kolobok}🦔',
      color: '#FFB703',
      pages: [
        { pic: '{kolobok}🌲', text: 'КОЛОБОК КАТИЛСЯ ПО ЛЕСУ.' },
        { pic: '🦔🍎', text: 'НА ТРОПИНКЕ СИДЕЛ ЁЖИК. ОН НЁС ЯБЛОКО.' },
        { pic: '😄🤝', text: 'КОЛОБОК ПОМОГ ДРУГУ ДОЙТИ ДО ДОМА.' },
        { pic: '🍵🍪', text: 'ДОМА ОНИ ПИЛИ ТЁПЛЫЙ ЧАЙ С ПЕЧЕНЬЕМ.' }
      ],
      quiz: [
        { q: 'Кого встретил Колобок в лесу?', opts: ['Ёжика', 'Льва', 'Акулу'], ans: 0 },
        { q: 'Что нёс ёжик?', opts: ['Мячик', 'Яблоко', 'Зонтик'], ans: 1 }
      ]
    },
    {
      id: 'cat_milk',
      title: 'Кот и молоко',
      age: '5–6',
      level: 2,
      cover: '🐱🥛',
      color: '#60A5FA',
      pages: [
        { pic: '🐱🏠', text: 'ПУШИСТЫЙ КОТ ЖИЛ В ТЁПЛОМ ДОМЕ.' },
        { pic: '🥣🥛', text: 'УТРОМ ЕМУ НАЛИЛИ МИСКУ МОЛОКА.' },
        { pic: '😋✨', text: 'КОТ ВЫПИЛ ВСЁ И СКАЗАЛ: МУР-МУР!' },
        { pic: '😴☀️', text: 'ПОТОМ ОН СЛАДКО УСНУЛ НА СОЛНЫШКЕ.' }
      ],
      quiz: [
        { q: 'Что выпил кот утром?', opts: ['Сок', 'Молоко', 'Суп'], ans: 1 },
        { q: 'Где уснул кот?', opts: ['На солнышке', 'В речке', 'На дереве'], ans: 0 }
      ]
    },
    {
      id: 'bunny_carrot',
      title: 'Зайка и морковка',
      age: '5–6',
      level: 3,
      cover: '🐰🥕',
      color: '#FF6B35',
      pages: [
        { pic: '🐰🌱', text: 'ЗАЙКА ПОСАДИЛ СЕМЕЧКО НА ГРЯДКЕ.' },
        { pic: '🚿🌱', text: 'КАЖДЫЙ ДЕНЬ ОН ПОЛИВАЛ ЕГО ВОДОЙ.' },
        { pic: '☀️🌿', text: 'СОЛНЫШКО ГРЕЛО, И ВЫРОСЛА БОТВА.' },
        { pic: '🥕😲', text: 'ЗАЙКА ПОТЯНУЛ И ВЫТАЩИЛ БОЛЬШУЮ МОРКОВЬ.' },
        { pic: '🐰🐻', text: 'ОН УГОСТИЛ СВОЕГО ДРУГА МИШУТКУ.' }
      ],
      quiz: [
        { q: 'Что выросло на грядке у Зайки?', opts: ['Тыква', 'Морковь', 'Банан'], ans: 1 },
        { q: 'Кого угостил Зайка?', opts: ['Мишутку', 'Тигра', 'Кита'], ans: 0 }
      ]
    },
    {
      id: 'rocket_flight',
      title: 'Полёт на ракете',
      age: '7–8',
      level: 4,
      cover: '🚀🌙',
      color: '#7D52FF',
      pages: [
        { pic: '🛠️🚀', text: 'РЕБЯТА СОБРАЛИ БОЛЬШУЮ КРАСНУЮ РАКЕТУ.' },
        { pic: '🔢🔥', text: 'ТРИ, ДВА, ОДИН — ПУСК! РАКЕТА ВЗЛЕТЕЛА В НЕБО.' },
        { pic: '☁️✨', text: 'ОНА ПРОЛЕТЕЛА СКВОЗЬ ОБЛАКА К ЯРКИМ ЗВЁЗДАМ.' },
        { pic: '🌙🚩', text: 'НА ЛУНЕ ДРУЗЬЯ ПОСТАВИЛИ СВОЙ ФЛАГ.' },
        { pic: '🌍🏡', text: 'А ПОТОМ ВЕРНУЛИСЬ ДОМОЙ НА ЗЕМЛЮ.' }
      ],
      quiz: [
        { q: 'Какого цвета была ракета?', opts: ['Зелёной', 'Красной', 'Жёлтой'], ans: 1 },
        { q: 'Что друзья поставили на Луне?', opts: ['Палатку', 'Стол', 'Флаг'], ans: 2 }
      ]
    },
    {
      id: 'fox_detective',
      title: 'Лисичка-сыщик',
      age: '7–8',
      level: 5,
      cover: '🦊🔍',
      color: '#F59E0B',
      pages: [
        { pic: '🦊❓', text: 'ОДНАЖДЫ В ЛЕСУ ПРОПАЛА КОРЗИНКА С ЯГОДАМИ.' },
        { pic: '🐾👀', text: 'ЛИСИЧКА ВЗЯЛА ЛУПУ И НАШЛА МАЛЕНЬКИЕ СЛЕДЫ.' },
        { pic: '🌳🐦', text: 'СЛЕДЫ ВЕЛИ К СТАРОМУ ДУБУ НА ПОЛЯНЕ.' },
        { pic: '🐿️🍓', text: 'ПОД ДУБОМ СИДЕЛА БЕЛКА И ЕЛА КЛУБНИКУ.' },
        { pic: '😅🧺', text: 'ОНА ПЕРЕПУТАЛА КОРЗИНКУ И ПОПРОСИЛА ПРОЩЕНИЯ.' },
        { pic: '🎉🍓', text: 'ВСЕ ВМЕСТЕ УСТРОИЛИ ЯГОДНЫЙ ПРАЗДНИК!' }
      ],
      quiz: [
        { q: 'Что искала Лисичка?', opts: ['Шляпу', 'Корзинку с ягодами', 'Книгу'], ans: 1 },
        { q: 'Кто перепутал корзинку?', opts: ['Белка', 'Волк', 'Ёжик'], ans: 0 }
      ]
    },
    {
      id: 'owl_secret',
      title: 'Секрет Совушки',
      age: '7–8',
      level: 5,
      cover: '🦉📚',
      color: '#10B981',
      pages: [
        { pic: '🦉🌙', text: 'СОВУШКА ОЧЕНЬ ЛЮБИЛА ЧИТАТЬ КНИГИ ВЕЧЕРОМ.' },
        { pic: '✨📖', text: 'КАЖДАЯ СТРАНИЦА ОТКРЫВАЛА НОВЫЙ МИР.' },
        { pic: '🐻🐰', text: 'ДРУЗЬЯ СПРОСИЛИ: ОТКУДА ТЫ СТОЛЬКО ЗНАЕШЬ?' },
        { pic: '😊🔑', text: 'СОВУШКА УЛЫБНУЛАСЬ: СЕКРЕТ ПРОСТОЙ — Я ЧИТАЮ!' },
        { pic: '📖⭐', text: 'С ТЕХ ПОР ЗВЕРИ ЧИТАЮТ СКАЗКИ КАЖДЫЙ ВЕЧЕР.' },
        { pic: '🏆📚', text: 'КНИГА — ЛУЧШИЙ ДРУГ ДЛЯ КАЖДОГО РЕБЁНКА!' }
      ],
      quiz: [
        { q: 'Когда Совушка любила читать?', opts: ['Вечером', 'На уроке', 'В воде'], ans: 0 },
        { q: 'В чём был секрет Совушки?', opts: ['В магии', 'Она много читает', 'В конфетах'], ans: 1 }
      ]
    }
  ];

  function booksDoneCount(p) {
    const br = (p && p.booksRead) || {};
    return BOOKS.filter(b => (Number(br[b.id]) || 0) > 0).length;
  }

  function openBookshelf(ctx) {
    const { app, h, $, IC, go, backScreen, verFoot, sfx, curProfile, setHero, starStr } = ctx;
    const renderPic = ctx.renderPic || global.renderPic || (s => String(s == null ? '' : s));
    const p = curProfile();
    setHero('owl');
    const br = (p && p.booksRead) || {};
    const done = booksDoneCount(p);
    const readLvl = (global.KBEngine && p) ? global.KBEngine.levelOf(global.KBEngine.getSkill(p, 'read')) : 2;

    const cards = BOOKS.map(b => {
      const st = Number(br[b.id]) || 0;
      const bLvl = b.level || 3;
      const qn = b.quiz.length;
      const qWord = qn === 1 ? 'вопрос' : (qn >= 2 && qn <= 4 ? 'вопроса' : 'вопросов');
      return `<button type="button" class="book-card ${st > 0 ? 'done' : ''}" data-b="${b.id}" style="--bc:${b.color}">
        <div class="book-spine" aria-hidden="true"></div>
        <div class="book-cover">${renderPic(b.cover)}</div>
        <div class="book-meta">
          <span class="t-age ${Math.abs(bLvl - readLvl) <= 1 ? 'match' : ''}">Ур. ${bLvl}</span>
          <b>${escHtml(b.title)}</b>
          <small>${b.pages.length} стр. · ${qn} ${qWord}</small>
          <span class="book-stars">${st > 0 ? starStr(st) : 'Новая книга'}</span>
        </div>
      </button>`;
    }).join('');

    const el = h(`<div class="screen shelf-screen" style="--c:var(--read);--cd:var(--read-d);--cl:var(--read-l);--fg:#fff">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${IC.back}</button>
        <h1>Книжная полка<small>Прочитано ${done} из ${BOOKS.length}</small></h1>
        <div class="pill"><span class="st">${renderPic('📖')}</span>${done}/${BOOKS.length}</div>
      </div>
      <div class="scroll">
        <div class="shelf-grid">${cards}</div>
        ${verFoot()}
      </div>
    </div>`);
    app.appendChild(el);
    $('#bk', el).onclick = () => { sfx.tap(); go(backScreen); };
    el.querySelectorAll('.book-card').forEach(btn => btn.onclick = () => {
      const book = BOOKS.find(x => x.id === btn.dataset.b);
      if (book) { sfx.tap(); go(() => openBookReader(book, ctx)); }
    });
  }

  function openBookReader(book, ctx) {
    const { app, h, $, IC, go, verFoot, speak, sfx, RATE, settings, curProfile, saveProfiles, setHero, starStr } = ctx;
    const stopSpeech = ctx.stopSpeech || (() => { if (global.KBVoices) global.KBVoices.stop(); });
    const renderPic = ctx.renderPic || global.renderPic || (s => String(s == null ? '' : s));
    const p = curProfile();
    setHero('owl');
    let pageIdx = 0; // 0..pages.length-1 reading, pages.length.. quiz, then done
    let sylOn = isSyllableHighlightOn(p, settings);
    let mistakes = 0;
    let quizBusy = false;

    const el = h(`<div class="screen reader-screen" style="--c:var(--read);--cd:var(--read-d);--cl:var(--read-l);--fg:#fff;--bc:${book.color}">
      <div class="top">
        <button class="icon-btn" id="bk" aria-label="Назад">${IC.back}</button>
        <h1>${escHtml(book.title)}<small id="rdSub"></small></h1>
        <button type="button" class="read-chip syl-tog ${sylOn ? 'on' : ''}" id="sylTog" aria-label="Слоги">МА·ША</button>
      </div>
      <div class="scroll reader-scroll" id="rdBody"></div>
    </div>`);
    app.appendChild(el);
    $('#bk', el).onclick = () => { stopSpeech(); sfx.tap(); go(() => openBookshelf(ctx)); };
    const sylBtn = $('#sylTog', el);
    const body = $('#rdBody', el);
    const sub = $('#rdSub', el);

    function clickableText(txt) {
      return String(txt).split(/(\s+)/).map(tok => {
        if (!tok || /^\s+$/.test(tok)) return tok;
        const clean = tok.replace(/[.,!?;:«»"'—–-]/g, '');
        if (!clean) return escHtml(tok);
        return `<span class="rd-w" data-w="${escHtml(clean)}">${formatWordHtml(tok, p, settings, sylOn)}</span>`;
      }).join('');
    }

    function renderReadPage() {
      sylBtn.hidden = false;
      const pg = book.pages[pageIdx];
      sub.textContent = `Страница ${pageIdx + 1} из ${book.pages.length}`;
      body.innerHTML = `
        <div class="reader-card">
          <div class="reader-pic">${renderPic(pg.pic)}</div>
          <div class="reader-text">${clickableText(pg.text)}</div>
          <div class="reader-hint">Нажми на любое слово, чтобы услышать его!</div>
          <div class="reader-acts">
            <button type="button" class="listen" id="rdReadAll">${IC.sound}Прочитать страницу</button>
          </div>
        </div>
        <div class="reader-nav">
          <button type="button" class="big-btn ghost" id="rdPrev" ${pageIdx === 0 ? 'disabled' : ''}>← Назад</button>
          <button type="button" class="big-btn" id="rdNext">${pageIdx < book.pages.length - 1 ? 'Дальше →' : `К вопросам! ${renderPic('❓')}`}</button>
        </div>
        ${verFoot()}
      `;
      body.querySelectorAll('.rd-w').forEach(sp => sp.onclick = () => {
        sp.classList.remove('ping'); void sp.offsetWidth; sp.classList.add('ping');
        speak(sp.dataset.w.toLowerCase(), RATE.listen);
      });
      $('#rdReadAll', body).onclick = () => speak(pg.text.toLowerCase(), RATE.listen);
      $('#rdPrev', body).onclick = () => { if (pageIdx > 0) { stopSpeech(); sfx.tap(); pageIdx--; renderReadPage(); } };
      $('#rdNext', body).onclick = () => {
        stopSpeech();
        sfx.tap();
        pageIdx++;
        if (pageIdx < book.pages.length) renderReadPage();
        else renderQuiz(0);
      };
    }

    function renderQuiz(qi) {
      quizBusy = false;
      sylBtn.hidden = true;
      const shuffleDiff = ctx.shuffleDifferent || sharedShuffleDifferent || (a => a.slice(1).concat(a[0]));
      const q = book.quiz[qi];
      let shuf = q.opts.map((opt, idx) => ({ opt, correct: idx === q.ans }));
      for (let i = shuf.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = shuf[i]; shuf[i] = shuf[j]; shuf[j] = tmp;
      }
      let wrongStreak = 0;
      sub.textContent = `Вопрос ${qi + 1} из ${book.quiz.length}`;
      body.innerHTML = `
        <div class="reader-card quiz">
          <div class="reader-pic">${renderPic(book.cover)}</div>
          <div class="quiz-q">${escHtml(q.q)}</div>
          <div class="reader-acts">
            <button type="button" class="listen" id="rdQuizSay">${IC.sound}Послушать вопрос</button>
          </div>
          <div class="quiz-opts"></div>
        </div>
      `;
      const optBox = body.querySelector('.quiz-opts');
      function renderOpts(animate) {
        if (!optBox) return;
        optBox.innerHTML = shuf.map((item, idx) => `<button type="button" class="opt txt quiz-opt ${animate ? 'reshuffled' : ''}" data-i="${idx}" data-ok="${item.correct ? 1 : 0}">${escHtml(item.opt)}</button>`).join('');
        optBox.querySelectorAll('.quiz-opt').forEach(btn => btn.onclick = async () => {
          if (quizBusy) return;
          const item = shuf[+btn.dataset.i];
          if (item && item.correct) {
            quizBusy = true;
            btn.classList.add('right');
            sfx.ok();
            await Promise.resolve(speak('Молодец!', RATE.praise));
            if (!el.isConnected) return;
            await new Promise(r => setTimeout(r, 320));
            if (!el.isConnected) return;
            if (qi + 1 < book.quiz.length) renderQuiz(qi + 1);
            else finishBook();
          } else {
            quizBusy = true;
            wrongStreak++;
            mistakes++;
            sfx.bad();
            btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
            if (optBox) optBox.classList.add('cooling');
            const badDone = Promise.resolve(speak('Почти! Попробуй ещё.', RATE.talk));
            await Promise.all([new Promise(r => setTimeout(r, 1000)), badDone]);
            if (!el.isConnected) return;
            if (optBox) optBox.classList.remove('cooling');
            if (wrongStreak >= 2 && shuf.length >= 2) {
              shuf = shuffleDiff(shuf, shuf);
              renderOpts(true);
            } else {
              btn.classList.remove('wrong');
            }
            if (wrongStreak >= 3 && optBox) {
              const right = optBox.querySelector('.quiz-opt[data-ok="1"]');
              if (right) { right.classList.remove('pulse'); void right.offsetWidth; right.classList.add('pulse'); }
            }
            quizBusy = false;
          }
        });
      }
      renderOpts(false);
      speak(q.q, RATE.talk);
      $('#rdQuizSay', body).onclick = () => { if (quizBusy) return; speak(q.q, RATE.talk); };
    }

    function finishBook() {
      sylBtn.hidden = true;
      const st = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      if (!p.booksRead || typeof p.booksRead !== 'object') p.booksRead = {};
      const prev = Number(p.booksRead[book.id]) || 0;
      p.booksRead[book.id] = Math.max(prev, st);
      const delta = Math.max(0, st - prev);
      if (delta > 0) {
        p.bankedStars = (Number(p.bankedStars) || 0) + delta;
        if (global.KBModules && typeof global.KBModules.onLessonDone === 'function') {
          global.KBModules.onLessonDone(p, { sid: 'read', type: 'book', stars: delta, mode: 'book' });
        }
      }
      saveProfiles();
      sfx.win();
      sub.textContent = 'Книга прочитана!';
      const note = delta > 0
        ? `Получено +${delta} ★ ${settings.featRocket ? 'и топлива в ракету!' : 'в копилку!'}`
        : 'Ты уже получил все звёзды за эту книжку — отличное повторение!';
      body.innerHTML = `
        <div class="reader-card done">
          <div class="reader-pic">${renderPic('🏆')} ${renderPic(book.cover)}</div>
          <h2>Книжка прочитана!</h2>
          <div class="big-stars">${[0, 1, 2].map(i => `<span class="${i < st ? 'on' : ''}">★</span>`).join('')}</div>
          <p>${note}</p>
          <div class="reader-nav">
            <button type="button" class="big-btn ghost" id="rdReread">Перечитать</button>
            <button type="button" class="big-btn" id="rdShelf">На полку ${renderPic('📚')}</button>
          </div>
        </div>
      `;
      speak(st === 3 ? 'Великолепно! Три звезды!' : 'Молодец!', RATE.praise);
      $('#rdReread', body).onclick = () => { stopSpeech(); sfx.tap(); pageIdx = 0; mistakes = 0; renderReadPage(); };
      $('#rdShelf', body).onclick = () => { stopSpeech(); sfx.tap(); go(() => openBookshelf(ctx)); };
    }

    sylBtn.onclick = () => {
      sylOn = !sylOn;
      sylBtn.classList.toggle('on', sylOn);
      sfx.tap();
      if (pageIdx < book.pages.length) renderReadPage();
    };

    renderReadPage();
  }

  /* ---------- Экран «Карта букв» (все 33 буквы) ---------- */
  function openLetterMap(ctx) {
    const { app, h, $, IC, go, backScreen, verFoot, speak, sfx, RATE, curProfile, setHero } = ctx;
    const renderPic = ctx.renderPic || global.renderPic || (s => String(s == null ? '' : s));
    const p = curProfile();
    setHero('owl');
    let selected = ALPHABET[0].ch;

    function buildHtml() {
      const done = masteredCount(p);
      const pct = Math.round((done / ALPHABET.length) * 100);
      const sel = LETTER_MAP[selected] || ALPHABET[0];
      const cells = ALPHABET.map(a => {
        const st = letterStatus(p, a.ch);
        const on = a.ch === selected ? 'sel' : '';
        return `<button type="button" class="lmap-cell ${a.kind} ${st} ${on}" data-ch="${a.ch}" aria-label="Буква ${a.ch}">
          <b>${a.ch}</b>
          ${st === 'mastered' ? '<i class="lm-ok" aria-hidden="true">✓</i>' : st === 'weak' ? '<i class="lm-w" aria-hidden="true">!</i>' : ''}
        </button>`;
      }).join('');

      return `<div class="screen lmap-screen" style="--c:var(--read);--cd:var(--read-d);--cl:var(--read-l);--fg:#fff">
        <div class="top">
          <button class="icon-btn" id="bk" aria-label="Назад">${IC.back}</button>
          <h1>Карта букв<small>Освоено ${done} из 33</small></h1>
          <div class="pill"><span class="st">${renderPic('🔤')}</span>${pct}%</div>
        </div>
        <div class="scroll">
          <div class="lmap-prog"><i style="width:${pct}%"></i></div>
          <div class="lmap-hero" id="lmHero">
            <div class="lmap-big ${sel.kind}">${sel.ch}</div>
            <div class="lmap-info">
              <div class="lmap-tag ${sel.kind}">${sel.kind === 'vowel' ? 'Гласная — поёт!' : sel.kind === 'sign' ? 'Знак-помощник' : sel.kind === 'soft' ? 'Всегда мягкая' : 'Согласная'} · Ступень ${sel.stage + 1}</div>
              <p>${escHtml(sel.tale)}</p>
              <button type="button" class="listen" id="lmSay">${IC.sound}Послушать</button>
            </div>
          </div>
          <div class="lmap-legend">
            <span><i class="lg vowel"></i>гласная</span>
            <span><i class="lg hard"></i>согласная</span>
            <span><i class="lg soft"></i>мягкая</span>
            <span><i class="lg sign"></i>знак</span>
          </div>
          <div class="lmap-grid">${cells}</div>
          ${verFoot()}
        </div>
      </div>`;
    }

    const el = h(buildHtml());
    app.appendChild(el);
    $('#bk', el).onclick = () => { sfx.tap(); go(backScreen); };

    const bind = () => {
      const sayBtn = $('#lmSay', el);
      if (sayBtn) sayBtn.onclick = () => speak(LETTER_TALE[selected] || LETTER_SAY[selected] || selected, RATE.listen);
      el.querySelectorAll('.lmap-cell').forEach(b => b.onclick = () => {
        selected = b.dataset.ch;
        const sel = LETTER_MAP[selected];
        sfx.tap();
        el.querySelectorAll('.lmap-cell').forEach(x => x.classList.toggle('sel', x === b));
        const hero = $('#lmHero', el);
        hero.innerHTML = `<div class="lmap-big ${sel.kind}">${sel.ch}</div>
          <div class="lmap-info">
            <div class="lmap-tag ${sel.kind}">${sel.kind === 'vowel' ? 'Гласная — поёт!' : sel.kind === 'sign' ? 'Знак-помощник' : sel.kind === 'soft' ? 'Всегда мягкая' : 'Согласная'} · Ступень ${sel.stage + 1}</div>
            <p>${escHtml(sel.tale)}</p>
            <button type="button" class="listen" id="lmSay">${IC.sound}Послушать</button>
          </div>`;
        $('#lmSay', hero).onclick = () => speak(LETTER_TALE[selected] || LETTER_SAY[selected] || selected, RATE.listen);
        speak(LETTER_SAY[selected] || selected, RATE.syl);
      });
    };
    bind();
  }

  global.KBReading = {
    ALPHABET,
    LETTER_MAP,
    LETTER_SAY,
    LETTER_TALE,
    VOWEL_SET,
    SIGN_SET,
    BOOKS,
    letterKind,
    splitSyllables,
    isSyllableHighlightOn,
    formatWordHtml,
    recordLetter,
    letterStatus,
    masteredCount,
    booksDoneCount,
    registerRunners,
    openLetterMap,
    openBookshelf,
    openBookReader
  };
})(window);
