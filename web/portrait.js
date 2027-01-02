'use strict';
/* ===================== Портрет ребёнка и готовность к школе Kids-Learning v1.18.0 =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file:// и PWA.
 * Строит 100% офлайн-отчёт на базе данных KBEngine.estimateAge(), p.skill, p.history и p.booksRead:
 *   - 7-лучевой SVG-радар навыков
 *   - Индекс готовности к школе (0–100%) и словесный разбор
 *   - Сильные стороны, зоны роста и персональный план на неделю
 *   - Печатный 1-страничный PDF-паспорт развития + прописи под текущий уровень (через @media print)
 *   - Тизер-режим для «Щедрого Freemium» с переходом в KBPaywall
 *
 * Экспортирует window.KBPortrait.
 */
(function (global) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const rp = s => (global.renderPic ? global.renderPic(s) : String(s == null ? '' : s));

  const SKILL_META = [
    {
      id: 'motor', short: 'Моторика', name: 'Ловкие пальчики', color: '#FF6B35', weight: 0.15,
      strongTip: 'Уверенная координация пальчиков — отличная база для аккуратного письма в 1-м классе.',
      growTip: 'Выделяйте по 5 минут на обводку дорожек и повторяйте те же линии карандашом на бумаге.'
    },
    {
      id: 'neuro', short: 'Внимание', name: 'Умная зарядка', color: '#14C49B', weight: 0.15,
      strongTip: 'Отличная межполушарная координация и зрительная память.',
      growTip: 'Делайте 1–2 пальчиковых упражнения вместе перед чтением — это быстро включает внимание.'
    },
    {
      id: 'read', short: 'Чтение', name: 'Читаем по слогам', color: '#7D52FF', weight: 0.25,
      strongTip: 'Ребёнок уверенно соединяет звуки в слоги и готов к самостоятельному чтению коротких историй.',
      growTip: 'Читаем по 1 короткой сказке с Книжной полки через день и проговариваем слоги вслух.'
    },
    {
      id: 'puzzle', short: 'Логика', name: 'Пазлы и логика', color: '#E69F00', weight: 0.20,
      strongTip: 'Сильное пространственное мышление, поиск закономерностей и классификация.',
      growTip: 'Проговаривайте вслух, ПОЧЕМУ предмет лишний — это развивает связную речь и анализ.'
    },
    {
      id: 'math', short: 'Счёт', name: 'Счёт и математика', color: '#2596FF', weight: 0.25,
      strongTip: 'Уверенный счёт, сравнение чисел и понимание состава числа.',
      growTip: 'Закрепляйте счёт в быту (яблоки, ступеньки, монетки) и пройдите 2 тропинки с Ёжиком.'
    },
    {
      id: 'musiclab', short: 'Музыка', name: 'Музыка и ритм', color: '#EC4899', weight: 0.0,
      strongTip: 'Тонкое чувство ритма и слуха — помогает и в чтении по слогам, и в памяти.',
      growTip: 'Отстукивайте простые ритмы ладошками и играйте на ксилофоне по 3 минуты.'
    },
    {
      id: 'world', short: 'Кругозор', name: 'Окружающий мир', color: '#10B981', weight: 0.0,
      strongTip: 'Богатый словарный запас и уверенные знания о природе, сезонах и животных.',
      growTip: 'Обсуждайте на прогулке времена года, животных и цвета — затем закрепляйте в викторине.'
    }
  ];

  const PRACTICE_BY_LEVEL = {
    1: { title: 'Первые линии и гласные (Ур. 1)', chars: ['А', 'У', 'О', 'М', '1', '2', '3'] },
    2: { title: 'Первые слоги и цифры (Ур. 2)', chars: ['МА', 'МУ', 'СА', 'СО', '4', '5', '6'] },
    3: { title: 'Короткие слова и счёт (Ур. 3)', chars: ['КОТ', 'ДОМ', 'МАМА', '7', '8', '9'] },
    4: { title: 'Слова и соседи чисел (Ур. 4)', chars: ['ЛИСА', 'ЛУНА', 'РЫБА', '6+2', '9-3'] },
    5: { title: 'Предложения и счёт до 15 (Ур. 5)', chars: ['ЁЖИК', 'РАКЕТА', '7+5', '12-4'] },
    6: { title: 'Готовность к 1 классу (Ур. 6)', chars: ['ШКОЛА', 'ЗВЕЗДА', '8+7', '15-6'] }
  };

  function booksDoneCount(profile) {
    if (!profile || !profile.booksRead || typeof profile.booksRead !== 'object') return 0;
    return Object.keys(profile.booksRead).filter(k => Number(profile.booksRead[k]) > 0).length;
  }

  function booksTotalCount() {
    return (global.KBReading && Array.isArray(global.KBReading.BOOKS)) ? global.KBReading.BOOKS.length : 18;
  }

  function computePortrait(profile, KBEngine) {
    const est = (KBEngine && typeof KBEngine.estimateAge === 'function')
      ? KBEngine.estimateAge(profile)
      : { avgLevel: 2, years: null, group: '5-6', count: 0, ready: false, needed: 3, confidence: 'none', sections: {} };

    const history = Array.isArray(profile && profile.history) ? profile.history : [];
    const now = Date.now();
    const dayMs = 86400000;
    const last7 = history.filter(item => item && Number(item.ts) && (now - Number(item.ts)) <= 7 * dayMs);
    const prev7 = history.filter(item => item && Number(item.ts) && (now - Number(item.ts)) > 7 * dayMs && (now - Number(item.ts)) <= 14 * dayMs);
    const last30 = history.filter(item => item && Number(item.ts) && (now - Number(item.ts)) <= 30 * dayMs);

    const avgAcc = arr => {
      const vals = arr.map(x => Number(x && x.acc)).filter(v => Number.isFinite(v));
      if (!vals.length) return null;
      return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length * 100);
    };
    const acc7 = avgAcc(last7);
    const accPrev = avgAcc(prev7);
    const accAll = avgAcc(history);
    const accDelta = (acc7 != null && accPrev != null) ? (acc7 - accPrev) : null;

    const skills = SKILL_META.map(m => {
      const sec = (est.sections && est.sections[m.id]) || {};
      const level = Number(sec.level) || 2;
      const pct = Math.max(10, Math.min(100, Number(sec.pct) || Math.round((level / 6) * 100)));
      const count = Number(sec.count) || 0;
      const group = sec.group || '5-6';
      const secHist = history.filter(x => x && x.sid === m.id);
      const secAcc = avgAcc(secHist);
      return Object.assign({}, m, { level, pct, count, group, acc: secAcc });
    });

    // Взвешенный индекс готовности к школе по 5 основным школьным направлениям
    let weightedSum = 0;
    let totalWeight = 0;
    skills.forEach(sk => {
      if (sk.weight > 0) {
        weightedSum += sk.pct * sk.weight;
        totalWeight += sk.weight;
      }
    });
    const rawReadiness = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 35;
    const totalPlayed = Math.max(Number(est.count) || 0, Number(profile && profile.stats && profile.stats.lessons) || 0);
    const readinessPct = totalPlayed === 0 ? 0 : rawReadiness;

    let readinessLabel = 'Начальный этап';
    let readinessDesc = 'Пройдите 3–5 занятий в разных разделах, чтобы карта готовности к школе стала максимально точной.';
    if (totalPlayed >= 3) {
      if (readinessPct >= 86) {
        readinessLabel = 'Опережающее развитие';
        readinessDesc = 'Ребёнок уверенно решает задания 1-го класса. Поддерживайте интерес книгами и сложными пазлами.';
      } else if (readinessPct >= 70) {
        readinessLabel = 'Высокая готовность к школе';
        readinessDesc = 'Отличная база по чтению, счёту и логике. Можно закреплять беглость на 5–6 уровне.';
      } else if (readinessPct >= 50) {
        readinessLabel = 'Уверенный темп';
        readinessDesc = 'Гармоничное развитие по возрасту. Короткие занятия по 10–15 минут 4 раза в неделю дадут быстрый рывок.';
      } else {
        readinessLabel = 'Формируем фундамент';
        readinessDesc = 'Отличный старт! Двигайтесь спокойно в комфортном темпе и хвалите за каждое усилие.';
      }
    }

    // Сортируем навыки для выявления сильных сторон и зон роста
    const playedSkills = skills.filter(s => s.count > 0);
    const byStrong = (playedSkills.length ? playedSkills : skills).slice().sort((a, b) => b.pct - a.pct || b.count - a.count);
    const strengths = byStrong.slice(0, 2);

    const strengthIds = new Set(strengths.map(s => s.id));
    const coreSkills = skills.filter(s => s.weight > 0);
    const growthPool = coreSkills.filter(s => !strengthIds.has(s.id));
    const growth = (growthPool.length ? growthPool : coreSkills)
      .slice()
      .sort((a, b) => a.pct - b.pct || a.count - b.count)
      .slice(0, 2);

    // План на неделю: 2 зоны роста + 1 поддерживающий сильный/книжный шаг
    const weeklyPlan = [];
    growth.forEach((g, idx) => {
      weeklyPlan.push({
        sid: g.id,
        title: g.name,
        badge: idx === 0 ? 'Приоритет №1' : 'Зона роста',
        goal: g.count === 0 ? 'Пройти первые 2 задания для диагностики' : `Поднять до Ур. ${Math.min(6, g.level + 1)} (2–3 коротких занятия)`,
        color: g.color
      });
    });
    const booksDone = booksDoneCount(profile);
    const booksTotal = booksTotalCount();
    const thirdSkill = strengths[0] || skills[2];
    weeklyPlan.push({
      sid: 'read',
      title: booksDone < booksTotal ? `Книжная полка (${booksDone}/${booksTotal})` : thirdSkill.name,
      badge: 'Закрепление',
      goal: booksDone < booksTotal ? 'Прочитать 1–2 озвученные сказки с Совушкой' : 'Поддерживать интерес: 1–2 весёлых урока',
      color: '#7D52FF'
    });

    const avgLevel = Math.max(1, Math.min(6, Number(est.avgLevel) || 2));
    const practice = PRACTICE_BY_LEVEL[avgLevel] || PRACTICE_BY_LEVEL[2];

    return {
      est,
      skills,
      readinessPct,
      readinessLabel,
      readinessDesc,
      strengths,
      growth,
      weeklyPlan,
      booksDone,
      booksTotal,
      totalPlayed,
      last7Count: last7.length,
      last30Count: last30.length,
      acc7,
      accAll,
      accDelta,
      avgLevel,
      practice
    };
  }

  let radarUid = 0;

  function renderRadar7Svg(skills) {
    const uid = ++radarUid;
    const cx = 155, cy = 124, R = 74;
    const n = skills.length;
    const pt = (i, frac) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [cx + Math.cos(a) * R * frac, cy + Math.sin(a) * R * frac];
    };
    const rings = [0.33, 0.66, 1.0].map(f => {
      const pts = skills.map((_, i) => pt(i, f).map(v => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#DCE6F7" stroke-width="${f === 1 ? 1.8 : 1.1}"/>`;
    }).join('');
    const axes = skills.map((_, i) => {
      const [x, y] = pt(i, 1.0);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E4ECF9" stroke-width="1.1"/>`;
    }).join('');
    const polyPts = skills.map((s, i) => pt(i, Math.max(0.16, s.pct / 100)).map(v => v.toFixed(1)).join(',')).join(' ');
    const dots = skills.map((s, i) => {
      const [x, y] = pt(i, Math.max(0.16, s.pct / 100));
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.8" fill="${s.color}" stroke="#fff" stroke-width="2"/>`;
    }).join('');
    const labels = skills.map((s, i) => {
      const [x, y] = pt(i, 1.22);
      const anchor = x < cx - 12 ? 'end' : (x > cx + 12 ? 'start' : 'middle');
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="800" fill="#334155">${esc(s.short)}</text>`;
    }).join('');

    return `<svg class="prt-radar" viewBox="0 0 310 248" role="img" aria-label="Радар 7 навыков ребёнка" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="prt_rg_${uid}" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#2596FF" stop-opacity="0.18"/>
        </radialGradient>
      </defs>
      ${rings}${axes}
      <polygon points="${polyPts}" fill="url(#prt_rg_${uid})" stroke="#6D28D9" stroke-width="2.4" stroke-linejoin="round"/>
      ${dots}${labels}
    </svg>`;
  }

  function renderParentCardHtml(profile, deps) {
    const KBEngine = deps && deps.KBEngine;
    const data = computePortrait(profile, KBEngine);
    const unlocked = !(global.KBPaywall && typeof global.KBPaywall.canAccessPortrait === 'function' && !global.KBPaywall.canAccessPortrait());
    const ageText = data.est.years != null ? `~${data.est.years.toFixed(1).replace('.', ',')} г.` : `Ур. ${data.avgLevel}`;
    const trendHtml = data.accDelta != null
      ? (data.accDelta >= 0 ? `<em class="prt-up">+${data.accDelta}%</em>` : `<em class="prt-dn">${data.accDelta}%</em>`)
      : '';

    const kpis = `<div class="prt-kpis">
      <div class="prt-kpi acc"><small>Готовность к школе</small><b>${data.totalPlayed ? data.readinessPct + '%' : '—'}</b></div>
      <div class="prt-kpi"><small>Прогноз возраста</small><b>${esc(ageText)}</b></div>
      <div class="prt-kpi"><small>Книжная полка</small><b>${data.booksDone}/${data.booksTotal}</b></div>
      <div class="prt-kpi"><small>За 7 дней</small><b>${data.last7Count} зан.${data.acc7 != null ? ` · ${data.acc7}%` : ''}${trendHtml}</b></div>
    </div>`;

    const strengthsHtml = data.strengths.map(s => `
      <div class="prt-note good">
        <b>${esc(s.name)} · Ур. ${s.level} (${s.pct}%)</b>
        <span>${esc(s.strongTip)}</span>
      </div>`).join('');

    const growthHtml = data.growth.map(s => `
      <div class="prt-note grow">
        <b>${esc(s.name)} · Ур. ${s.level} (${s.pct}%)</b>
        <span>${esc(s.growTip)}</span>
      </div>`).join('');

    const planHtml = data.weeklyPlan.map(item => `
      <div class="prt-step">
        <div class="prt-step-in">
          <span class="prt-step-tag" style="background:${item.color}">${esc(item.badge)}</span>
          <b>${esc(item.title)}</b>
          <small>${esc(item.goal)}</small>
        </div>
        <button type="button" class="prt-go-btn" data-prt-sec="${esc(item.sid)}">Играть →</button>
      </div>`).join('');

    if (!unlocked) {
      const topSkill = data.strengths[0];
      return `<div class="p-card prt-card" id="kbPortraitCard">
        <div class="prt-head">
          <h3>${rp('🎓')} Портрет ребёнка · ${esc(profile.name)}</h3>
          <span class="plus-tag">${rp('👑')} Плюс</span>
        </div>
        <p class="prt-lead"><b>Сильная сторона уже видна:</b> ${esc(topSkill.name)} (Ур. ${topSkill.level}). Откройте полный отчёт готовности к школе и PDF-паспорт в «Плюс».</p>
        <div class="prt-teaser-wrap">
          <div class="prt-blurred" aria-hidden="true">
            ${kpis}
            ${renderRadar7Svg(data.skills)}
          </div>
          <div class="prt-teaser-ov">
            <div class="prt-teaser-box">
              <b>Радар 7 навыков + план на неделю + PDF-паспорт</b>
              <p>Понятный разбор готовности к школе для родителей и логопеда + прописи под уровень ребёнка.</p>
              <button type="button" class="big-btn" id="prtUnlockBtn" style="--c:#7D52FF;--cd:#582ED4;--fg:#fff;width:100%;font-size:15px;padding:11px 14px">${rp('👑')} Открыть «Портрет ребёнка»</button>
            </div>
          </div>
        </div>
      </div>`;
    }

    return `<div class="p-card prt-card" id="kbPortraitCard">
      <div class="prt-head">
        <h3>${rp('🎓')} Портрет ребёнка · ${esc(profile.name)}</h3>
        <span class="prt-pill">${esc(data.readinessLabel)}</span>
      </div>
      <p class="prt-lead">${esc(data.readinessDesc)}</p>
      ${kpis}
      <div class="prt-radar-wrap">${renderRadar7Svg(data.skills)}</div>
      <div class="prt-sec-lbl">${rp('🏆')} Сильные стороны</div>
      <div class="prt-notes">${strengthsHtml}</div>
      <div class="prt-sec-lbl">${rp('✨')} Зоны роста</div>
      <div class="prt-notes">${growthHtml}</div>
      <div class="prt-sec-lbl">${rp('📋')} Персональный план на неделю</div>
      <div class="prt-plan">${planHtml}</div>
      <button type="button" class="big-btn prt-pdf-btn" id="prtPrintBtn" style="--c:#2596FF;--cd:#0B6FD1;--fg:#fff;width:100%;font-size:15px;padding:11px 14px;margin-top:12px">${rp('📋')} Открыть PDF-паспорт и прописи</button>
    </div>`;
  }

  function openPrintPreview(profile, deps) {
    const KBEngine = deps && deps.KBEngine;
    const h = deps && deps.h;
    const sfx = deps && deps.sfx;
    if (!h) return;
    const data = computePortrait(profile, KBEngine);
    const todayLabel = new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });
    const ageText = data.est.years != null ? `~${data.est.years.toFixed(1).replace('.', ',')} года` : `Уровень ${data.avgLevel} из 6`;

    const existing = document.getElementById('kbPortraitPrintOv');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const skillRows = data.skills.map(s => `
      <tr>
        <td><b>${esc(s.name)}</b></td>
        <td>Ур. ${s.level}/6</td>
        <td>${s.pct}%</td>
        <td>${s.count} зан.${s.acc != null ? ` (${s.acc}%)` : ''}</td>
      </tr>`).join('');

    const practiceLines = data.practice.chars.map(ch => `
      <div class="prt-sheet-row">
        <span class="prt-sheet-sample">${esc(ch)}</span>
        <span class="prt-sheet-trace">${esc(ch)}</span>
        <span class="prt-sheet-trace">${esc(ch)}</span>
        <span class="prt-sheet-blank"></span>
        <span class="prt-sheet-blank"></span>
      </div>`).join('');

    const ov = h(`<div class="overlay pw-ov prt-print-ov" id="kbPortraitPrintOv" role="dialog" aria-modal="true" aria-label="Паспорт развития ребёнка">
      <div class="modal prt-print-modal">
        <div class="prt-print-acts no-print">
          <button type="button" class="big-btn" id="prtDoPrint" style="--c:#14C49B;--cd:#0E9474;--fg:#fff;font-size:14px;padding:9px 14px">${rp('📋')} Сохранить PDF / Печать</button>
          <button type="button" class="big-btn ghost" id="prtClosePrint" style="font-size:14px;padding:9px 14px">Закрыть</button>
        </div>
        <div class="prt-sheet" id="prtPrintableSheet">
          <div class="prt-sheet-top">
            <div>
              <div class="prt-sheet-brand">Школа Колобка · Паспорт развития</div>
              <h2>${esc(profile.name)}</h2>
              <small>Дата отчёта: ${esc(todayLabel)} · Прогноз: ${esc(ageText)} · Готовность к школе: ${data.totalPlayed ? data.readinessPct + '%' : 'начальный этап'}</small>
            </div>
            <div class="prt-sheet-score">
              <b>${data.totalPlayed ? data.readinessPct + '%' : 'Ур. ' + data.avgLevel}</b>
              <small>${esc(data.readinessLabel)}</small>
            </div>
          </div>
          <div class="prt-sheet-grid">
            <div>${renderRadar7Svg(data.skills)}</div>
            <div>
              <table class="prt-tbl">
                <thead><tr><th>Направление</th><th>Уровень</th><th>Индекс</th><th>Практика</th></tr></thead>
                <tbody>${skillRows}</tbody>
              </table>
              <p class="prt-sheet-sum"><b>Итог:</b> ${esc(data.readinessDesc)} Прочитано книг: ${data.booksDone} из ${data.booksTotal}, занятий за 7 дней: ${data.last7Count}.</p>
            </div>
          </div>
          <div class="prt-sheet-cols">
            <div>
              <h4>Сильные стороны</h4>
              <ul>${data.strengths.map(s => `<li><b>${esc(s.name)}:</b> ${esc(s.strongTip)}</li>`).join('')}</ul>
            </div>
            <div>
              <h4>Рекомендации на неделю</h4>
              <ul>${data.growth.map(s => `<li><b>${esc(s.name)}:</b> ${esc(s.growTip)}</li>`).join('')}</ul>
            </div>
          </div>
          <div class="prt-practice">
            <h4>Домашние прописи на 5 минут · ${esc(data.practice.title)}</h4>
            <div class="prt-sheet-rows">${practiceLines}</div>
          </div>
          <div class="prt-sheet-foot">Сформировано офлайн в «Школе Колобка» · Персональные данные хранятся только на устройстве родителя.</div>
        </div>
      </div>
    </div>`);

    const closePrint = () => {
      document.body.classList.remove('prt-printing');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    };
    ov.querySelector('#prtClosePrint').onclick = () => { if (sfx) sfx.tap(); closePrint(); };
    ov.onclick = e => { if (e.target === ov) closePrint(); };
    ov.querySelector('#prtDoPrint').onclick = () => {
      if (sfx) sfx.tap();
      if (global.KBAnalytics) global.KBAnalytics.track('portrait_pdf_print', 'Печать PDF-паспорта', { age_bucket: data.est.group || '5-6' });
      document.body.classList.add('prt-printing');
      try {
        global.print();
      } catch (e) {}
      setTimeout(() => document.body.classList.remove('prt-printing'), 400);
    };
    document.body.appendChild(ov);
  }

  function bindParentCard(rootEl, profile, deps) {
    const card = rootEl && rootEl.querySelector('#kbPortraitCard');
    if (!card) return;
    const sfx = deps && deps.sfx;
    const est = deps && deps.KBEngine ? deps.KBEngine.estimateAge(profile) : null;
    if (global.KBAnalytics) global.KBAnalytics.recordPortraitViewed((est && est.group) || '5-6');

    const unlockBtn = card.querySelector('#prtUnlockBtn');
    if (unlockBtn) {
      unlockBtn.onclick = () => {
        if (sfx) sfx.tap();
        if (global.KBPaywall) {
          global.KBPaywall.openPaywallModal('portrait', { onUnlock: deps && deps.onRefresh });
        }
      };
    }

    const printBtn = card.querySelector('#prtPrintBtn');
    if (printBtn) {
      printBtn.onclick = () => {
        if (sfx) sfx.tap();
        openPrintPreview(profile, deps);
      };
    }

    card.querySelectorAll('[data-prt-sec]').forEach(btn => {
      btn.onclick = () => {
        if (sfx) sfx.tap();
        const sid = btn.dataset.prtSec;
        if (deps && typeof deps.onOpenSection === 'function') deps.onOpenSection(sid);
      };
    });
  }

  function closeActiveModal() {
    const ov = document.getElementById('kbPortraitPrintOv');
    if (ov && ov.parentNode) {
      document.body.classList.remove('prt-printing');
      ov.parentNode.removeChild(ov);
      return true;
    }
    return false;
  }

  global.KBPortrait = {
    computePortrait,
    renderRadar7Svg,
    renderParentCardHtml,
    bindParentCard,
    openPrintPreview,
    closeActiveModal
  };
})(window);
