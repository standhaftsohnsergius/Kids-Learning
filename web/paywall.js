'use strict';
/* ===================== Parental Gate & Paywall каркас Kids-Learning v1.18.0 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file:// и PWA.
 *
 * Экспортирует:
 *   - window.KBGate    — когнитивный родительский барьер (Apple Guideline 1.3 / Google Families)
 *   - window.KBPaywall — «Щедрый Freemium» (основные 5 разделов открыты, Плюс: Портрет ребёнка + 15 книг + доп. разделы + профили)
 */
(function (global) {
  const DAILY_FREE_LIMIT = 3;
  const FREE_PROFILE_LIMIT = 1;
  const FREE_BOOK_MAX_LEVEL = 1; // В бесплатной версии открыты 3 книги Уровня 1; Ур. 2–6 (15 книг) — в «Плюс»
  const VALID_MODES = ['off', 'freemium', 'soft'];

  function defaultModeFromConfig() {
    if (global.KBConfig && typeof global.KBConfig.isAndroid === 'function' && global.KBConfig.isAndroid()) {
      return 'off';
    }
    const m = global.KBConfig && global.KBConfig.paywallMode;
    return VALID_MODES.includes(m) ? m : 'off';
  }

  function defaultCurrencyFromConfig() {
    const cur = global.KBConfig && global.KBConfig.currency;
    return (cur === 'USD' || cur === 'RUB') ? cur : 'RUB';
  }

  const DIGIT_WORDS = ['ноль', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
  const PROMO_KEYS = {
    'KOLOBOK-PLUS-2027': { plan: 'lifetime', days: null, label: 'Ключ раннего доступа (Навсегда)' },
    'KOLOBOK-VIP-30D':   { plan: 'promo',    days: 30,   label: 'Промо-доступ на 30 дней' },
    'KOLOBOK-TEST-14D':  { plan: 'promo',    days: 14,   label: 'Пробный доступ на 14 дней' }
  };

  const PLANS = {
    RUB: [
      { id: 'monthly',  title: '1 месяц',   price: '299 ₽',   sub: '299 ₽ каждый месяц',   badge: '' },
      { id: 'annual',   title: '1 год',     price: '1 690 ₽', sub: '≈ 141 ₽/мес · 7 дней бесплатно', badge: 'Выгодно', featured: true },
      { id: 'lifetime', title: 'Навсегда',  price: '2 490 ₽', sub: 'Один платёж · без подписок',     badge: 'Хит' }
    ],
    USD: [
      { id: 'monthly',  title: '1 месяц',   price: '$5.99',   sub: '$5.99 / мес',                   badge: '' },
      { id: 'annual',   title: '1 год',     price: '$44.99',  sub: '≈ $3.75/мес · 7 дней бесплатно', badge: 'Выгодно', featured: true },
      { id: 'lifetime', title: 'Навсегда',  price: '$79.99',  sub: 'Один платёж · без подписок',     badge: 'Хит' }
    ]
  };

  const REASON_COPY = {
    portrait: {
      kidTitle: 'Портрет развития — для взрослых!',
      kidText: 'Позови маму или папу, чтобы посмотреть полную карту готовности к школе и PDF-отчёт.',
      parentTitle: 'Портрет ребёнка и готовность к школе',
      parentSub: 'Откройте радар 7 навыков, динамику по неделям, персональный план занятий и печатный PDF-паспорт развития.'
    },
    books_limit: {
      kidTitle: 'Эта сказка живёт в «Плюс»!',
      kidText: 'Первые 3 книжки открыты бесплатно. Позови маму или папу, чтобы открыть всю библиотеку из 18 книг!',
      parentTitle: 'Полная библиотека — 18 озвученных книг',
      parentSub: 'В бесплатной версии открыты 3 книги Уровня 1. В «Плюс» — все 18 книг (Ур. 1–6) с озвучкой каждого слова.'
    },
    daily_limit: {
      kidTitle: 'На сегодня 3 бесплатных занятия пройдено!',
      kidText: 'Ты сегодня отлично позанимался! Позови маму или папу, чтобы открыть безлимит, или приходи завтра за новыми уроками.',
      parentTitle: 'Дневной лимит (3 занятия) исчерпан',
      parentSub: 'Откройте «Школа Колобка Плюс», чтобы заниматься без ограничений каждый день.'
    },
    extra_section: {
      kidTitle: 'Этот раздел живёт в «Плюс»!',
      kidText: '«Музыка и ритм» и «Окружающий мир» открываются вместе со взрослым. Позови маму или папу!',
      parentTitle: 'Дополнительные разделы в «Плюс»',
      parentSub: 'Откройте «Музыку и ритм», «Окружающий мир», все 18 книг и «Портрет ребёнка».'
    },
    rocket_limit: {
      kidTitle: 'Пробный полёт ракеты состоялся!',
      kidText: 'Чтобы летать к Луне, Марсу и Сатурну снова и снова, позови маму или папу!',
      parentTitle: 'Безлимитные полёты в Космодроме',
      parentSub: 'В бесплатной версии доступен 1 пробный запуск. В «Плюс» — повторные запуски и все 7 категорий Мастерской.'
    },
    plus_module: {
      kidTitle: 'Этот волшебный режим — в «Плюс»!',
      kidText: 'Позови маму или папу, чтобы открыть «Миссию дня» и «Гардероб».',
      parentTitle: 'Все игровые модули в «Плюс»',
      parentSub: 'Ежедневные миссии ×1,5, наряды героев, все 18 книг и «Портрет ребёнка».'
    },
    profile_limit: {
      kidTitle: 'В бесплатной версии 1 профиль ребёнка',
      kidText: 'Позови маму или папу, чтобы добавить братьев и сестёр!',
      parentTitle: 'До 4 профилей детей в «Плюс»',
      parentSub: 'У каждого ребёнка свой уровень «Умной лестницы», звёзды, ракета и отдельный «Портрет развития».'
    },
    parents_promo: {
      kidTitle: 'Школа Колобка Плюс',
      kidText: 'Позови маму или папу, чтобы открыть все 18 книг, «Портрет ребёнка», 7 разделов и наряды!',
      parentTitle: 'Школа Колобка Плюс',
      parentSub: 'Портрет ребёнка и PDF-отчёт, все 18 книг, 7 разделов, Космодром, наряды и профили для всех детей — 100% офлайн и без рекламы.'
    }
  };

  let C = null; // dependencies injected via init()
  let state = null;
  let activeOverlay = null;
  let checkoutHandler = null;
  let waitlistUrl = null;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function loadState() {
    const raw = (C && C.store) ? C.store.get('paywall', null) : null;
    const defMode = defaultModeFromConfig();
    const defCur = defaultCurrencyFromConfig();
    const base = {
      mode: defMode,
      currency: defCur,
      userModeSet: false,
      userCurSet: false,
      isPlus: false,
      plan: null,
      key: null,
      activatedAt: 0,
      expiresAt: 0,
      waitlistEmail: '',
      daily: { date: todayStr(), lessons: 0, rocketTrialUsed: false }
    };
    state = Object.assign(base, raw && typeof raw === 'object' ? raw : {});
    if (!state.daily || typeof state.daily !== 'object') {
      state.daily = { date: todayStr(), lessons: 0, rocketTrialUsed: false };
    }
    // В Android / RuStore (физлицо) paywall всегда строго отключён
    if (global.KBConfig && typeof global.KBConfig.isAndroid === 'function' && global.KBConfig.isAndroid()) {
      state.mode = 'off';
    } else {
      if (!state.userModeSet) state.mode = defMode;
      if (!VALID_MODES.includes(state.mode)) state.mode = defMode;
    }
    if (!state.userCurSet) state.currency = defCur;
    if (state.currency !== 'RUB' && state.currency !== 'USD') state.currency = defCur;
    syncDailyDate();
    return state;
  }

  function saveState() {
    if (C && C.store && state) C.store.set('paywall', state);
  }

  function syncDailyDate() {
    if (!state) return;
    const today = todayStr();
    if (state.daily.date !== today) {
      state.daily.date = today;
      state.daily.lessons = 0;
      saveState();
    }
  }

  function isPlusActive() {
    if (!state) loadState();
    if (!state.isPlus) return false;
    if (state.expiresAt && Date.now() > state.expiresAt) {
      state.isPlus = false;
      state.plan = null;
      state.expiresAt = 0;
      saveState();
      return false;
    }
    return true;
  }

  function isActive() {
    if (!state) loadState();
    return state.mode !== 'off' && !isPlusActive();
  }

  function hasDailyLimit() {
    if (!state) loadState();
    return state.mode === 'soft' && !isPlusActive();
  }

  function todayLessons() {
    if (!state) loadState();
    syncDailyDate();
    return Math.max(0, Number(state.daily.lessons) || 0);
  }

  function remainingLessons() {
    if (!hasDailyLimit()) return Infinity;
    return Math.max(0, DAILY_FREE_LIMIT - todayLessons());
  }

  function canStartLesson(sid) {
    if (!isActive()) return { ok: true, remaining: Infinity };
    if (sid === 'musiclab' || sid === 'world') {
      return { ok: false, reason: 'extra_section' };
    }
    // В режиме «Щедрый Freemium» 5 базовых разделов полностью открыты без дневного лимита!
    if (state.mode === 'freemium') {
      return { ok: true, remaining: Infinity };
    }
    const used = todayLessons();
    if (used >= DAILY_FREE_LIMIT) {
      return { ok: false, reason: 'daily_limit', used, limit: DAILY_FREE_LIMIT };
    }
    return { ok: true, remaining: DAILY_FREE_LIMIT - used };
  }

  function recordLessonCompleted() {
    if (!state) loadState();
    if (state.mode !== 'soft' || isPlusActive()) return;
    syncDailyDate();
    state.daily.lessons = (Number(state.daily.lessons) || 0) + 1;
    saveState();
  }

  function canAccessSection(sid) {
    if (!isActive()) return true;
    return sid !== 'musiclab' && sid !== 'world';
  }

  function canAccessModule(mod) {
    if (!isActive()) return true;
    // Мастерская, Раскраски и Космодром (просмотр + 1 пробный запуск) открыты в Free
    if (mod === 'draw' || mod === 'color' || mod === 'rocket') return true;
    return false; // daily, wardrobe -> Plus
  }

  function canAccessBook(bookOrLevel) {
    if (!isActive()) return true;
    const lvl = typeof bookOrLevel === 'object' && bookOrLevel ? Number(bookOrLevel.level || 1) : Number(bookOrLevel || 1);
    return lvl <= FREE_BOOK_MAX_LEVEL;
  }

  function canAccessPortrait() {
    return !isActive();
  }

  function canLaunchRocket() {
    if (!isActive()) return true;
    return !state.daily.rocketTrialUsed;
  }

  function recordRocketLaunch() {
    if (!state) loadState();
    if (!state.daily.rocketTrialUsed) {
      state.daily.rocketTrialUsed = true;
      saveState();
    }
  }

  function canAddProfile(currentCount) {
    if (!isActive()) return true;
    return (Number(currentCount) || 0) < FREE_PROFILE_LIMIT;
  }

  /* ---------- Офлайн-валидация лицензионных ключей KLB-XXXX-XXXX-CC ---------- */
  function keyChecksum(body) {
    let hash = 2166136261;
    const salt = body + '#KB2027';
    for (let i = 0; i < salt.length; i++) {
      hash ^= salt.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return alphabet[hash % alphabet.length] + alphabet[(hash >>> 5) % alphabet.length];
  }

  function generateKey(partA, partB) {
    const a = String(partA || 'A1B2').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4).padEnd(4, 'X');
    const b = String(partB || 'C3D4').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4).padEnd(4, 'X');
    return 'KLB-' + a + '-' + b + '-' + keyChecksum(a + b);
  }

  function activateKey(raw) {
    if (!state) loadState();
    const norm = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!norm) return { ok: false, error: 'Введите ключ активации' };

    if (PROMO_KEYS[norm]) {
      const info = PROMO_KEYS[norm];
      state.isPlus = true;
      state.plan = info.plan;
      state.key = norm;
      state.activatedAt = Date.now();
      state.expiresAt = info.days ? (Date.now() + info.days * 86400000) : 0;
      saveState();
      track('paywall-unlock-promo', 'Активирован промо-ключ: ' + norm);
      return { ok: true, label: info.label };
    }

    const m = /^KLB-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{2})$/.exec(norm);
    if (m && keyChecksum(m[1] + m[2]) === m[3]) {
      state.isPlus = true;
      state.plan = 'annual';
      state.key = norm;
      state.activatedAt = Date.now();
      state.expiresAt = Date.now() + 366 * 86400000;
      saveState();
      track('purchase_completed', 'Активирован лицензионный ключ', { plan: 'annual', currency: state.currency });
      return { ok: true, label: 'Полный доступ «Плюс» активирован на 1 год!' };
    }

    return { ok: false, error: 'Ключ не распознан. Проверьте символы или попробуйте KOLOBOK-TEST-14D.' };
  }

  function grantTrial(days) {
    if (!state) loadState();
    const d = Math.max(1, Number(days) || 14);
    state.isPlus = true;
    state.plan = 'trial';
    state.key = 'TRIAL-' + d + 'D';
    state.activatedAt = Date.now();
    state.expiresAt = Date.now() + d * 86400000;
    saveState();
    const m10 = d % 10, m100 = d % 100;
    const dWord = (m10 === 1 && m100 !== 11) ? 'день' : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) ? 'дня' : 'дней';
    track('paywall-trial-granted', 'Активирован ранний доступ на ' + d + ' ' + dWord, { plan: 'trial', currency: state.currency });
  }

  function resetLicense() {
    if (!state) loadState();
    state.isPlus = false;
    state.plan = null;
    state.key = null;
    state.activatedAt = 0;
    state.expiresAt = 0;
    state.daily.lessons = 0;
    state.daily.rocketTrialUsed = false;
    saveState();
  }

  function track(path, title, params) {
    if (global.KBAnalytics && typeof global.KBAnalytics.track === 'function') {
      global.KBAnalytics.track(path, title, params);
    } else if (C && typeof C.trackEvent === 'function') {
      C.trackEvent(path, title);
    }
  }

  function closeActiveModal() {
    if (activeOverlay && activeOverlay.parentNode) {
      activeOverlay.parentNode.removeChild(activeOverlay);
      activeOverlay = null;
      return true;
    }
    activeOverlay = null;
    return false;
  }

  function mountOverlay(node) {
    closeActiveModal();
    activeOverlay = node;
    document.body.appendChild(node);
    return node;
  }

  /* ===================== COGNITIVE PARENTAL GATE (window.KBGate) ===================== */
  function makeMathChallenge() {
    const a = 4 + Math.floor(Math.random() * 6); // 4..9
    const b = 4 + Math.floor(Math.random() * 6); // 4..9
    return {
      mode: 'math',
      prompt: 'Решите пример, чтобы подтвердить, что вы взрослый:',
      question: `${a} × ${b} = ?`,
      answer: String(a * b),
      maxLen: 2
    };
  }

  function makeWordsChallenge() {
    const picked = [];
    while (picked.length < 3) {
      const d = 1 + Math.floor(Math.random() * 9);
      if (!picked.includes(d)) picked.push(d);
    }
    return {
      mode: 'words',
      prompt: 'Наберите цифрами по порядку:',
      question: picked.map(d => DIGIT_WORDS[d]).join(', '),
      answer: picked.join(''),
      maxLen: 3
    };
  }

  function openParentalGate(onPass, opts) {
    const title = (opts && opts.title) || 'Проверка для взрослых';
    let ch = (opts && opts.mode === 'words') ? makeWordsChallenge() : makeMathChallenge();
    let entered = '';

    const rp = s => (global.renderPic ? global.renderPic(s) : String(s == null ? '' : s));
    const el = C.h(`<div class="overlay gate-ov" id="kbGateModal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal gate-modal">
        <button type="button" class="gate-close" id="gateClose" aria-label="Закрыть">✕</button>
        <div class="gate-badge">${rp('🔒')} Для взрослых</div>
        <h2>${esc(title)}</h2>
        <p class="gate-prompt" id="gatePrompt"></p>
        <div class="gate-q" id="gateQ"></div>
        <div class="gate-input" id="gateInp" aria-live="polite"></div>
        <div class="gate-err" id="gateErr"></div>
        <div class="gate-pad" id="gatePad">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button type="button" class="gate-key" data-d="${d}">${d}</button>`).join('')}
          <button type="button" class="gate-key alt" id="gateSwitch" title="Другой тип задачи">АБВ</button>
          <button type="button" class="gate-key" data-d="0">0</button>
          <button type="button" class="gate-key alt" id="gateBack" aria-label="Стереть">⌫</button>
        </div>
      </div>
    </div>`);

    const promptEl = el.querySelector('#gatePrompt');
    const qEl = el.querySelector('#gateQ');
    const inpEl = el.querySelector('#gateInp');
    const errEl = el.querySelector('#gateErr');
    const swBtn = el.querySelector('#gateSwitch');
    let resetTimer = null;

    function cleanupGate() {
      if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
      window.removeEventListener('keydown', onKey);
    }
    function closeGate() {
      cleanupGate();
      closeActiveModal();
    }

    function renderChallenge() {
      if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
      entered = '';
      promptEl.textContent = ch.prompt;
      qEl.textContent = ch.question;
      qEl.classList.toggle('words', ch.mode === 'words');
      swBtn.textContent = ch.mode === 'math' ? 'Слова' : '2×2';
      errEl.textContent = '';
      renderInput();
    }

    function renderInput() {
      const slots = [];
      for (let i = 0; i < ch.maxLen; i++) {
        slots.push(`<span class="gate-slot ${entered[i] ? 'filled' : ''}">${entered[i] || '·'}</span>`);
      }
      inpEl.innerHTML = slots.join('');
    }

    function submit() {
      if (entered === ch.answer) {
        if (C && C.sfx) C.sfx.ok();
        closeGate();
        if (typeof onPass === 'function') onPass();
      } else {
        if (C && C.sfx) C.sfx.bad();
        inpEl.classList.remove('wrong');
        void inpEl.offsetWidth;
        inpEl.classList.add('wrong');
        errEl.textContent = 'Неверно — попробуйте новую задачу';
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          resetTimer = null;
          if (activeOverlay !== el) return;
          ch = ch.mode === 'math' ? makeMathChallenge() : makeWordsChallenge();
          renderChallenge();
        }, 480);
      }
    }

    function pushDigit(d) {
      if (entered.length >= ch.maxLen) return;
      if (C && C.sfx) C.sfx.tap();
      entered += String(d);
      renderInput();
      if (entered.length === ch.maxLen) submit();
    }

    el.querySelector('#gateClose').onclick = () => { if (C && C.sfx) C.sfx.tap(); closeGate(); };
    el.onclick = e => { if (e.target === el) closeGate(); };
    el.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => pushDigit(b.dataset.d); });
    el.querySelector('#gateBack').onclick = () => {
      if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
      if (entered.length) { entered = entered.slice(0, -1); if (C && C.sfx) C.sfx.tap(); renderInput(); }
    };
    swBtn.onclick = () => {
      if (C && C.sfx) C.sfx.tap();
      ch = ch.mode === 'math' ? makeWordsChallenge() : makeMathChallenge();
      renderChallenge();
    };

    const onKey = e => {
      if (activeOverlay !== el) { cleanupGate(); return; }
      if (e.key >= '0' && e.key <= '9') { e.preventDefault(); pushDigit(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); if (entered.length) { entered = entered.slice(0, -1); renderInput(); } }
      else if (e.key === 'Escape') { e.preventDefault(); closeGate(); }
    };
    window.addEventListener('keydown', onKey);

    renderChallenge();
    mountOverlay(el);
  }

  /* ===================== PAYWALL UI (Child-safe prompt -> Gate -> Plans) ===================== */
  function openPaywallModal(reason, opts) {
    if (!state) loadState();
    const rp = s => (global.renderPic ? global.renderPic(s) : String(s == null ? '' : s));
    const copy = REASON_COPY[reason] || REASON_COPY.parents_promo;
    const plans = PLANS[state.currency] || PLANS.RUB;
    let selectedPlan = 'annual';
    let keyUnlocking = false;
    track('paywall_shown', 'Открыт Paywall: ' + (reason || 'direct'), { reason: reason || 'direct', currency: state.currency });

    const el = C.h(`<div class="overlay pw-ov" id="kbPaywallModal" role="dialog" aria-modal="true" aria-label="Школа Колобка Плюс">
      <div class="modal pw-modal">
        <button type="button" class="gate-close" id="pwClose" aria-label="Закрыть">✕</button>
        <div class="pw-head">
          <div class="pw-crown">${rp('👑')} Школа Колобка Плюс</div>
          <h2>${esc(copy.parentTitle)}</h2>
          <p>${esc(copy.parentSub)}</p>
        </div>
        <ul class="pw-perks">
          <li><span>${rp('🎓')}</span><div><b>Портрет ребёнка и готовность к школе</b> — радар 7 навыков, динамика и PDF-отчёт</div></li>
          <li><span>${rp('📖')}</span><div><b>Все 18 озвученных книг (Ур. 1–6)</b> — пословное чтение с Совушкой</div></li>
          <li><span>${rp('🚀')}</span><div><b>«Музыка и ритм», «Окружающий мир», Космодром и Наряды</b> без ограничений</div></li>
          <li><span>${rp('👨‍👩‍👧‍👦')}</span><div><b>До 4 профилей детей</b> — 100% офлайн, 0+ и без рекламы</div></li>
        </ul>
        <div class="pw-plans" id="pwPlans">
          ${plans.map(pl => `
            <button type="button" class="pw-plan ${pl.featured ? 'on' : ''}" data-plan="${pl.id}">
              ${pl.badge ? `<span class="pw-badge">${esc(pl.badge)}</span>` : ''}
              <div class="pw-pl-l"><b>${esc(pl.title)}</b><small>${esc(pl.sub)}</small></div>
              <div class="pw-pl-p">${esc(pl.price)}</div>
            </button>
          `).join('')}
        </div>
        <button type="button" class="big-btn pw-buy" id="pwBuy" style="--c:#7D52FF;--cd:#582ED4;--fg:#fff;width:100%">Открыть «Плюс»</button>
        <div class="pw-stage" id="pwStage"></div>
        <details class="pw-key-box">
          <summary>Есть ключ активации или промокод?</summary>
          <div class="pw-key-row">
            <input type="text" id="pwKeyInp" placeholder="KLB-XXXX-XXXX-XX" autocomplete="off" spellcheck="false">
            <button type="button" class="big-btn ghost" id="pwKeyBtn" style="padding:10px 14px;font-size:14px">Активировать</button>
          </div>
          <div class="pw-key-msg" id="pwKeyMsg"></div>
        </details>
        <p class="pw-foot">Отмена в любой момент · без скрытых списаний · 0+ · без рекламы</p>
      </div>
    </div>`);

    const onPwKey = e => {
      if (activeOverlay !== el) { window.removeEventListener('keydown', onPwKey); return; }
      if (e.key === 'Escape') { e.preventDefault(); window.removeEventListener('keydown', onPwKey); closeActiveModal(); }
    };
    window.addEventListener('keydown', onPwKey);
    const closePw = () => { window.removeEventListener('keydown', onPwKey); closeActiveModal(); };

    el.querySelector('#pwClose').onclick = () => { if (C && C.sfx) C.sfx.tap(); closePw(); };
    el.onclick = e => { if (e.target === el) closePw(); };

    const planBtns = el.querySelectorAll('.pw-plan');
    const buyBtn = el.querySelector('#pwBuy');
    const stageEl = el.querySelector('#pwStage');

    function syncBuyLabel() {
      const pl = plans.find(x => x.id === selectedPlan) || plans[1];
      buyBtn.textContent = selectedPlan === 'annual'
        ? `Начать бесплатно · далее ${pl.price}`
        : `Выбрать: ${pl.title} — ${pl.price}`;
    }
    syncBuyLabel();

    planBtns.forEach(b => {
      b.onclick = () => {
        if (C && C.sfx) C.sfx.tap();
        selectedPlan = b.dataset.plan;
        planBtns.forEach(x => x.classList.toggle('on', x === b));
        stageEl.innerHTML = '';
        syncBuyLabel();
      };
    });

    buyBtn.onclick = () => {
      if (C && C.sfx) C.sfx.tap();
      const pl = plans.find(x => x.id === selectedPlan) || plans[1];
      track('paywall_cta_click', `Клик тарифа ${selectedPlan} (${pl.price})`, { plan: selectedPlan, currency: state.currency, reason: reason || 'direct' });
      if (typeof checkoutHandler === 'function') {
        checkoutHandler({ plan: pl, currency: state.currency, reason, close: closePw, onUnlock: opts && opts.onUnlock });
        return;
      }
      const cfgCheckout = global.KBConfig && global.KBConfig.checkoutBaseUrl;
      if (cfgCheckout && !global.AndroidApp) {
        const sep = cfgCheckout.includes('?') ? '&' : '?';
        const ret = encodeURIComponent(global.location.origin + global.location.pathname);
        global.location.href = `${cfgCheckout}${sep}plan=${encodeURIComponent(selectedPlan)}&currency=${encodeURIComponent(state.currency)}&return=${ret}`;
        return;
      }
      // Встроенный режим раннего доступа (Fake Door + 14 дней бесплатно для тестирования спроса)
      stageEl.innerHTML = `<div class="pw-early">
        <b>${rp('🎉')} Спасибо за интерес! Идёт ранний запуск «Плюс»</b>
        <p>Онлайн-оплата (${esc(pl.price)}) подключается прямо сейчас. За то, что вы среди первых — мы дарим <b>14 дней «Плюс» бесплатно</b>!</p>
        <div class="pw-key-row">
          <input type="email" id="pwWaitEmail" placeholder="Ваш email (по желанию — пришлём скидку 30%)" value="${esc(state.waitlistEmail || '')}">
        </div>
        <button type="button" class="big-btn" id="pwClaimTrial" style="--c:#14C49B;--cd:#0E9474;--fg:#fff;width:100%;margin-top:8px">Открыть 14 дней бесплатно ${rp('✨')}</button>
      </div>`;
      const claimBtn = el.querySelector('#pwClaimTrial');
      claimBtn.onclick = () => {
        const email = (el.querySelector('#pwWaitEmail').value || '').trim();
        const wlUrl = waitlistUrl || (global.KBConfig && global.KBConfig.waitlistUrl) || '';
        if (email) {
          state.waitlistEmail = email;
          saveState();
          track('waitlist_submit', 'Оставлен email в ранний доступ', { plan: selectedPlan, currency: state.currency });
          if (wlUrl && typeof fetch === 'function') {
            try {
              fetch(wlUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, plan: selectedPlan, currency: state.currency, reason })
              }).catch(() => {});
            } catch (e) {}
          }
        }
        grantTrial(14);
        if (C && C.sfx) C.sfx.win();
        closePw();
        if (opts && typeof opts.onUnlock === 'function') opts.onUnlock();
      };
    };

    const keyBtn = el.querySelector('#pwKeyBtn');
    const keyInp = el.querySelector('#pwKeyInp');
    const keyMsg = el.querySelector('#pwKeyMsg');
    keyBtn.onclick = () => {
      if (keyUnlocking) return;
      const res = activateKey(keyInp.value);
      if (res.ok) {
        keyUnlocking = true;
        if (C && C.sfx) C.sfx.win();
        keyMsg.style.color = '#0D9668';
        keyMsg.innerHTML = rp('✅') + ' ' + esc(res.label);
        setTimeout(() => {
          if (activeOverlay !== el) return;
          closePw();
          if (opts && typeof opts.onUnlock === 'function') opts.onUnlock();
        }, 650);
      } else {
        if (C && C.sfx) C.sfx.bad();
        keyMsg.style.color = '#D93848';
        keyMsg.textContent = res.error;
      }
    };

    keyInp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); keyBtn.click(); } };
    mountOverlay(el);
  }

  /**
   * Детский экран-ограничитель: сначала дружелюбная карточка ребёнку,
   * затем кнопка «Позвать взрослого» -> Parental Gate -> Paywall.
   */
  function promptUpgrade(reason, opts) {
    if (opts && opts.skipGate) {
      openPaywallModal(reason, opts);
      return;
    }
    const rp = s => (global.renderPic ? global.renderPic(s) : String(s == null ? '' : s));
    const copy = REASON_COPY[reason] || REASON_COPY.parents_promo;
    track('paywall-kid-barrier-' + (reason || 'limit'), 'Детский барьер: ' + (reason || 'limit'), { reason: reason || 'limit' });
    const el = C.h(`<div class="overlay pw-ov" id="kbKidBarrier" role="dialog" aria-modal="true">
      <div class="modal pw-kid-modal">
        ${C && C.chEl ? C.chEl('kolobok') : ''}
        <h2>${esc(copy.kidTitle)}</h2>
        <p>${esc(copy.kidText)}</p>
        <div class="row" style="flex-direction:column;gap:10px;width:100%">
          <button type="button" class="big-btn" id="pwCallAdult" style="--c:#7D52FF;--cd:#582ED4;--fg:#fff;width:100%">${rp('🔒')} Позвать взрослого</button>
          <button type="button" class="big-btn ghost" id="pwKidBack" style="width:100%">Понятно, назад</button>
        </div>
      </div>
    </div>`);
    const onKidKey = e => {
      if (activeOverlay !== el) { window.removeEventListener('keydown', onKidKey); return; }
      if (e.key === 'Escape') { e.preventDefault(); window.removeEventListener('keydown', onKidKey); closeActiveModal(); }
    };
    window.addEventListener('keydown', onKidKey);
    const closeKid = () => { window.removeEventListener('keydown', onKidKey); closeActiveModal(); };
    el.querySelector('#pwKidBack').onclick = () => { if (C && C.sfx) C.sfx.tap(); closeKid(); };
    el.onclick = e => { if (e.target === el) closeKid(); };
    el.querySelector('#pwCallAdult').onclick = () => {
      if (C && C.sfx) C.sfx.tap();
      window.removeEventListener('keydown', onKidKey);
      openParentalGate(() => openPaywallModal(reason, opts), { title: 'Вход для родителей' });
    };
    mountOverlay(el);
  }

  /* ---------- Карточка управления подпиской в экране «Для взрослых» ---------- */
  function renderParentCardHtml() {
    // В Android / RuStore (физлицо) приложение 100% бесплатное, без покупок и витрин
    if (global.KBConfig && typeof global.KBConfig.isAndroid === 'function' && global.KBConfig.isAndroid()) {
      return '';
    }
    if (!state) loadState();
    syncDailyDate();
    const rp = s => (global.renderPic ? global.renderPic(s) : String(s == null ? '' : s));
    const plus = isPlusActive();
    const used = todayLessons();
    const expText = state.expiresAt
      ? ' до ' + new Date(state.expiresAt).toLocaleDateString('ru-RU')
      : (plus ? ' · навсегда' : '');
    const statusHtml = plus
      ? `<span class="pw-stat on">${rp('👑')} Школа Колобка Плюс${esc(expText)}</span>`
      : state.mode === 'off'
        ? `<span class="pw-stat free">${rp('🔓')} Все разделы открыты бесплатно</span>`
        : state.mode === 'freemium'
          ? `<span class="pw-stat">Щедрый Freemium · 5 разделов и 3 книги бесплатно</span>`
          : `<span class="pw-stat">Лимит 3/день · сегодня ${used} из ${DAILY_FREE_LIMIT} занятий</span>`;

    return `<div class="p-card" id="pwParentCard">
      <h3>Подписка и доступ</h3>
      <div style="margin-bottom:10px">${statusHtml}</div>
      ${!plus && state.mode !== 'off' ? `<button type="button" class="big-btn" id="pwOpenFromParents" style="--c:#7D52FF;--cd:#582ED4;--fg:#fff;width:100%;font-size:15px;padding:11px 14px;margin-bottom:10px">${rp('👑')} Открыть «Школа Колобка Плюс»</button>` : ''}
      <div class="setting">Режим доступа<div class="seg" id="pwModeSeg">
        <button type="button" data-pm="off" class="${state.mode === 'off' ? 'on' : ''}">Свободно</button>
        <button type="button" data-pm="freemium" class="${state.mode === 'freemium' ? 'on' : ''}">Плюс</button>
        <button type="button" data-pm="soft" class="${state.mode === 'soft' ? 'on' : ''}">3/день</button>
      </div></div>
      ${state.mode !== 'off' ? `<div class="setting">Валюта витрины<div class="seg" id="pwCurSeg">
        <button type="button" data-pc="RUB" class="${state.currency === 'RUB' ? 'on' : ''}">RUB ₽</button>
        <button type="button" data-pc="USD" class="${state.currency === 'USD' ? 'on' : ''}">USD $</button>
      </div></div>` : ''}
      ${plus ? `<div class="setting">Статус лицензии (${esc(state.key || state.plan || 'Плюс')})<button type="button" class="big-btn ghost" id="pwResetLic" style="font-size:13px;padding:6px 12px">Сбросить</button></div>` : ''}
      ${state.mode !== 'off' ? `<p style="margin:8px 0 0;font-size:12px;color:var(--ink2)">Тестовый ключ для проверки: <code>KOLOBOK-TEST-14D</code> (14 дней).</p>` : ''}
    </div>`;
  }

  function bindParentCard(rootEl, onRefresh) {
    const openBtn = rootEl.querySelector('#pwOpenFromParents');
    if (openBtn) {
      openBtn.onclick = () => {
        if (C && C.sfx) C.sfx.tap();
        openPaywallModal('parents_promo', { onUnlock: onRefresh });
      };
    }
    rootEl.querySelectorAll('#pwModeSeg button').forEach(b => {
      b.onclick = () => {
        if (C && C.sfx) C.sfx.tap();
        const next = b.dataset.pm;
        state.mode = VALID_MODES.includes(next) ? next : 'off';
        state.userModeSet = true;
        saveState();
        if (typeof onRefresh === 'function') onRefresh();
      };
    });
    rootEl.querySelectorAll('#pwCurSeg button').forEach(b => {
      b.onclick = () => {
        if (C && C.sfx) C.sfx.tap();
        state.currency = b.dataset.pc === 'USD' ? 'USD' : 'RUB';
        state.userCurSet = true;
        saveState();
        if (typeof onRefresh === 'function') onRefresh();
      };
    });
    const rsBtn = rootEl.querySelector('#pwResetLic');
    if (rsBtn) {
      rsBtn.onclick = () => {
        if (C && C.sfx) C.sfx.tap();
        resetLicense();
        if (typeof onRefresh === 'function') onRefresh();
      };
    }
  }

  function init(deps) {
    C = deps || {};
    loadState();
  }

  global.KBGate = {
    open: openParentalGate,
    close: closeActiveModal
  };

  global.KBPaywall = {
    DAILY_FREE_LIMIT,
    FREE_PROFILE_LIMIT,
    FREE_BOOK_MAX_LEVEL,
    init,
    isPlusActive,
    isActive,
    hasDailyLimit,
    todayLessons,
    remainingLessons,
    canStartLesson,
    recordLessonCompleted,
    canAccessSection,
    canAccessModule,
    canAccessBook,
    canAccessPortrait,
    canLaunchRocket,
    recordRocketLaunch,
    canAddProfile,
    activateKey,
    generateKey,
    grantTrial,
    resetLicense,
    openPaywallModal,
    promptUpgrade,
    closeActiveModal,
    renderParentCardHtml,
    bindParentCard,
    setCheckoutHandler(fn) { checkoutHandler = typeof fn === 'function' ? fn : null; },
    setWaitlistUrl(url) { waitlistUrl = url ? String(url) : null; },
    getState() { return state ? Object.assign({}, state) : loadState(); }
  };
})(window);
