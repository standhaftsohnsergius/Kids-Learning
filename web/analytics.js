'use strict';
/* ===================== Мультидоменный конфиг и обезличенная воронка Kids-Learning v1.18.0 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file:// и PWA.
 *
 * Экспортирует:
 *   - window.KBConfig    — 1 кодовая база -> 4 режима: android (RuStore физлицо), family (github.io), ru (.ru СБП), global (.com USD)
 *   - window.KBAnalytics — обезличенная воронка 10 событий + локальный расчёт D1/D7/D30 и возрастных групп (3–4 / 5–6 / 7–8)
 *
 * ЖЁСТКОЕ ПРАВИЛО БЕЗОПАСНОСТИ:
 *   В Android WebView (window.AndroidApp) внешние сетевые вызовы и любые SDK полностью отключены.
 *   Имена детей, email и персональные данные НИКОГДА не отправляются в аналитику.
 */
(function (global) {
  function getQueryParam(name) {
    try {
      const sp = new URLSearchParams(global.location && global.location.search || '');
      return sp.get(name);
    } catch (e) {
      return null;
    }
  }

  function detectEnv() {
    if (global.AndroidApp) return 'android';
    const override = String(getQueryParam('env') || '').toLowerCase();
    if (override === 'ru' || override === 'global' || override === 'family') return override;
    const proto = String((global.location && global.location.protocol) || '');
    const host = String((global.location && global.location.hostname) || '').toLowerCase();
    if (proto === 'file:' || !host || host === 'localhost' || host === '127.0.0.1' || host.endsWith('.github.io')) {
      return 'family';
    }
    if (host.endsWith('.ru') || host.endsWith('.xn--p1ai') || host.endsWith('.su')) {
      return 'ru';
    }
    return 'global';
  }

  const ENV_PRESETS = {
    android: {
      env: 'android',
      label: 'Android / RuStore (физлицо)',
      paywallMode: 'off',
      currency: 'RUB',
      analyticsProvider: 'none',
      ymId: 0,
      goatCounterUrl: '',
      checkoutBaseUrl: '',
      waitlistUrl: ''
    },
    family: {
      env: 'family',
      label: 'Web / Семейный тест',
      paywallMode: 'off',
      currency: 'RUB',
      analyticsProvider: 'goatcounter',
      ymId: 0,
      goatCounterUrl: 'https://kolobok.goatcounter.com/count',
      checkoutBaseUrl: '',
      waitlistUrl: ''
    },
    ru: {
      env: 'ru',
      label: 'РФ (.ru · Щедрый Freemium + СБП)',
      paywallMode: 'freemium',
      currency: 'RUB',
      analyticsProvider: 'ym',
      ymId: 0, // Задаётся через KBConfig.configure({ ymId: 12345678 }) перед запуском Директа/VK
      goatCounterUrl: '',
      checkoutBaseUrl: '', // URL обработчика Robokassa СМЗ (например, '/api/checkout')
      waitlistUrl: ''
    },
    global: {
      env: 'global',
      label: 'Global (.com · USD Fake Door)',
      paywallMode: 'freemium',
      currency: 'USD',
      analyticsProvider: 'plausible',
      ymId: 0,
      goatCounterUrl: '',
      checkoutBaseUrl: '',
      waitlistUrl: '' // URL Cloudflare Worker для Waitlist
    }
  };

  const detected = detectEnv();
  const cfg = Object.assign({}, ENV_PRESETS[detected] || ENV_PRESETS.family);

  // Допускаем опциональный внешний конфиг-объект window.__KB_SITE_CONFIG__ (удобно при деплое на .ru/.com без правки кода)
  if (global.__KB_SITE_CONFIG__ && typeof global.__KB_SITE_CONFIG__ === 'object') {
    Object.assign(cfg, global.__KB_SITE_CONFIG__);
  }

  function consumeActivationCodeFromUrl() {
    if (global.AndroidApp) return null;
    try {
      const sp = new URLSearchParams(global.location.search || '');
      const code = (sp.get('activate') || sp.get('key') || '').trim();
      if (!code) return null;
      sp.delete('activate');
      sp.delete('key');
      const qs = sp.toString();
      const nextUrl = global.location.pathname + (qs ? '?' + qs : '') + (global.location.hash || '');
      if (global.history && typeof global.history.replaceState === 'function') {
        global.history.replaceState(null, '', nextUrl);
      }
      return code;
    } catch (e) {
      return null;
    }
  }

  global.KBConfig = {
    get env() { return cfg.env; },
    get label() { return cfg.label; },
    get paywallMode() { return cfg.paywallMode; },
    get currency() { return cfg.currency; },
    get analyticsProvider() { return cfg.analyticsProvider; },
    get ymId() { return cfg.ymId; },
    get goatCounterUrl() { return cfg.goatCounterUrl; },
    get checkoutBaseUrl() { return cfg.checkoutBaseUrl; },
    get waitlistUrl() { return cfg.waitlistUrl; },
    isAndroid() { return cfg.env === 'android' || !!global.AndroidApp; },
    getAll() { return Object.assign({}, cfg); },
    configure(patch) {
      if (patch && typeof patch === 'object') Object.assign(cfg, patch);
      return this.getAll();
    },
    consumeActivationCodeFromUrl
  };

  /* ===================== KBAnalytics (Zero-PII Funnel + Local D1/D7/D30) ===================== */
  let store = null;
  let metrics = null;
  let inited = false;
  let ymLoaded = false;

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function daysBetween(ymdA, ymdB) {
    if (!ymdA || !ymdB) return 0;
    const a = Date.parse(ymdA + 'T00:00:00Z');
    const b = Date.parse(ymdB + 'T00:00:00Z');
    if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
    return Math.max(0, Math.round((b - a) / 86400000));
  }

  function sanitizeParams(params) {
    if (!params || typeof params !== 'object') return {};
    const out = {};
    const allowed = ['reason', 'plan', 'currency', 'section', 'age_bucket', 'env', 'source', 'level', 'count'];
    for (let i = 0; i < allowed.length; i++) {
      const k = allowed[i];
      if (params[k] != null && params[k] !== '') {
        out[k] = typeof params[k] === 'number' ? params[k] : String(params[k]).slice(0, 40);
      }
    }
    return out;
  }

  function loadMetrics() {
    const today = todayStr();
    const raw = store ? store.get('metrics', null) : null;
    const base = {
      firstSeenDate: today,
      lastSeenDate: today,
      activeDays: 1,
      sessions: 0,
      lessonsTotal: 0,
      booksOpened: 0,
      rocketLaunches: 0,
      portraitViews: 0,
      d1Sent: false,
      d7Sent: false,
      d30Sent: false,
      lesson1Sent: false,
      lesson5Sent: false,
      ageBucket: '',
      recent: []
    };
    metrics = Object.assign(base, raw && typeof raw === 'object' ? raw : {});
    if (!Array.isArray(metrics.recent)) metrics.recent = [];
    return metrics;
  }

  function saveMetrics() {
    if (store && metrics) store.set('metrics', metrics);
  }

  function ensureYandexMetrika() {
    if (ymLoaded || global.AndroidApp) return;
    if (!cfg.ymId || cfg.analyticsProvider !== 'ym') return;
    if (!global.location || global.location.protocol !== 'https:') return;
    ymLoaded = true;
    try {
      global.ym = global.ym || function () { (global.ym.a = global.ym.a || []).push(arguments); };
      global.ym.l = Date.now();
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://mc.yandex.ru/metrika/tag.js';
      document.head.appendChild(s);
      global.ym(cfg.ymId, 'init', {
        clickmap: false,
        trackLinks: false,
        accurateTrackBounce: true,
        webvisor: false
      });
    } catch (e) {}
  }

  function dispatchExternal(eventName, title, params) {
    if (global.AndroidApp) return;
    const safe = sanitizeParams(params);
    safe.env = cfg.env;
    try {
      if (cfg.ymId && typeof global.ym === 'function') {
        global.ym(cfg.ymId, 'reachGoal', eventName, safe);
      }
      if (typeof global.plausible === 'function') {
        global.plausible(eventName, { props: safe });
      }
      if (global.goatcounter && typeof global.goatcounter.count === 'function') {
        const suffix = safe.reason ? '-' + safe.reason : (safe.age_bucket ? '-' + safe.age_bucket : '');
        global.goatcounter.count({
          path: eventName + suffix,
          title: title || eventName,
          event: true
        });
      }
    } catch (e) {}
  }

  function track(eventName, title, params) {
    if (!metrics) loadMetrics();
    const cleanName = String(eventName || '').trim().slice(0, 64);
    if (!cleanName) return;
    const safe = sanitizeParams(params);
    metrics.recent.push({ t: Date.now(), e: cleanName, p: safe });
    if (metrics.recent.length > 40) metrics.recent = metrics.recent.slice(-40);
    saveMetrics();
    dispatchExternal(cleanName, title, safe);
  }

  function recordProfileCreated(ageBucket) {
    if (!metrics) loadMetrics();
    const bucket = String(ageBucket || '5-6');
    metrics.ageBucket = bucket;
    saveMetrics();
    track('profile_created', 'Создан профиль (' + bucket + ')', { age_bucket: bucket });
  }

  function recordLessonDone(sid, ageBucket) {
    if (!metrics) loadMetrics();
    metrics.lessonsTotal = (Number(metrics.lessonsTotal) || 0) + 1;
    if (ageBucket) metrics.ageBucket = String(ageBucket);
    if (metrics.lessonsTotal >= 1 && !metrics.lesson1Sent) {
      metrics.lesson1Sent = true;
      track('lesson_1_done', 'Пройден 1-й урок', { section: sid, age_bucket: metrics.ageBucket });
    }
    if (metrics.lessonsTotal >= 5 && !metrics.lesson5Sent) {
      metrics.lesson5Sent = true;
      track('lesson_5_done', 'Пройдено 5 уроков', { section: sid, age_bucket: metrics.ageBucket });
    }
    saveMetrics();
  }

  function recordBookOpened(bookId, level) {
    if (!metrics) loadMetrics();
    metrics.booksOpened = (Number(metrics.booksOpened) || 0) + 1;
    saveMetrics();
    track('book_opened', 'Открыта книга', { level: level || 1, count: metrics.booksOpened });
  }

  function recordRocketLaunch() {
    if (!metrics) loadMetrics();
    metrics.rocketLaunches = (Number(metrics.rocketLaunches) || 0) + 1;
    saveMetrics();
    track('rocket_launch', 'Запуск ракеты', { count: metrics.rocketLaunches });
  }

  function recordPortraitViewed(ageBucket) {
    if (!metrics) loadMetrics();
    metrics.portraitViews = (Number(metrics.portraitViews) || 0) + 1;
    if (ageBucket) metrics.ageBucket = String(ageBucket);
    saveMetrics();
    track('portrait_viewed', 'Открыт портрет ребёнка', { age_bucket: metrics.ageBucket, count: metrics.portraitViews });
  }

  function init(deps) {
    if (inited) return;
    inited = true;
    store = deps && deps.store ? deps.store : null;
    loadMetrics();
    ensureYandexMetrika();

    const today = todayStr();
    if (metrics.lastSeenDate !== today) {
      metrics.activeDays = (Number(metrics.activeDays) || 1) + 1;
      metrics.lastSeenDate = today;
    }
    metrics.sessions = (Number(metrics.sessions) || 0) + 1;

    const ageDays = daysBetween(metrics.firstSeenDate, today);
    if (ageDays >= 1 && !metrics.d1Sent) {
      metrics.d1Sent = true;
      track('return_d1', 'Возврат D1', { age_bucket: metrics.ageBucket });
    }
    if (ageDays >= 7 && !metrics.d7Sent) {
      metrics.d7Sent = true;
      track('return_d7', 'Возврат D7', { age_bucket: metrics.ageBucket });
    }
    if (ageDays >= 30 && !metrics.d30Sent) {
      metrics.d30Sent = true;
      track('return_d30', 'Возврат D30', { age_bucket: metrics.ageBucket });
    }
    saveMetrics();
    track('app_open', 'Открытие приложения', { age_bucket: metrics.ageBucket });
  }

  function getSummary() {
    if (!metrics) loadMetrics();
    const today = todayStr();
    return {
      env: cfg.env,
      firstSeenDate: metrics.firstSeenDate,
      daysSinceFirst: daysBetween(metrics.firstSeenDate, today),
      activeDays: metrics.activeDays,
      sessions: metrics.sessions,
      lessonsTotal: metrics.lessonsTotal,
      booksOpened: metrics.booksOpened,
      rocketLaunches: metrics.rocketLaunches,
      portraitViews: metrics.portraitViews,
      ageBucket: metrics.ageBucket || 'unknown',
      retention: { d1: !!metrics.d1Sent, d7: !!metrics.d7Sent, d30: !!metrics.d30Sent },
      recentCount: metrics.recent.length
    };
  }

  global.KBAnalytics = {
    init,
    track,
    recordProfileCreated,
    recordLessonDone,
    recordBookOpened,
    recordRocketLaunch,
    recordPortraitViewed,
    getSummary
  };
})(window);
