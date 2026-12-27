'use strict';
/* ===================== Мастерская художника («Школа Колобка») =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file://.
 * Содержит 3 творческих режима:
 *   1. «Рисуй» — свободное рисование (12 цветов + радуга, 3 кисти, ластик, штампы героев).
 *   2. «Раскраски» — 6 векторных раскрасок с заливкой и кистью строго внутри контура.
 *   3. «Дорисуй картинку» — мини-уроки в тропинке «Ловких пальчиков» (8 сюжетов).
 * Экспортирует window.KBDrawing.
 */
(function (global) {
  const SWATCHES = [
    '#FF4D5E', '#FF6B35', '#FFB800', '#84CC16',
    '#22C55E', '#06B6D4', '#2596FF', '#6366F1',
    '#9333EA', '#EC4899', '#8B5A2B', '#1F2937'
  ];
  const FD_SWATCHES = ['#FFB800', '#2596FF', '#8B5A2B', '#FF4D5E', '#22C55E', '#FF6B35', '#9333EA', '#1F2937'];
  const BRUSH_SIZES = [8, 16, 28];
  const HERO_IDS = ['kolobok', 'bunny', 'bear', 'owl', 'fox', 'hedgehog'];
  const EMOJI_STAMPS = [
    '⭐', '☀️', '🌈', '🌸', '❤️', '🚀', '🦋', '🎈',
    '🐱', '🌙', '🪐', '☄️', '🧑‍🚀', '🍄', '🍓', '🚂', '⛵', '🦕', '👑', '🎁'
  ];
  const MAX_UNDO = 15;
  const MAX_GALLERY = 12;

  const COL_W = 800, COL_H = 800;

  /* ---------- SVG-кэш героев для штампов ---------- */
  const heroImgCache = {};
  function getHeroImg(id, CH_MAP, onReady) {
    if (heroImgCache[id]) {
      const entry = heroImgCache[id];
      if (entry.ready && onReady) onReady(entry.img);
      else if (onReady) entry.cbs.push(onReady);
      return entry.img;
    }
    const def = CH_MAP && CH_MAP[id];
    if (!def || !def.svg) return null;
    const img = new Image();
    const entry = { img, ready: false, cbs: onReady ? [onReady] : [] };
    heroImgCache[id] = entry;
    img.onload = () => {
      entry.ready = true;
      const list = entry.cbs.splice(0);
      list.forEach(fn => { try { fn(img); } catch (e) {} });
    };
    img.onerror = () => { entry.cbs.length = 0; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(def.svg);
    return img;
  }

  /* ---------- безопасная галерея ---------- */
  function galleryKey(profile) {
    return 'drawings_' + ((profile && profile.id) ? profile.id : 'default');
  }
  function loadGallery(profile, store) {
    if (!store) return [];
    const list = store.get(galleryKey(profile), []);
    return Array.isArray(list) ? list : [];
  }
  function countDrawings(profile, store) {
    return loadGallery(profile, store).length;
  }
  function cleanAutoTitle(t) {
    return String(t || '').replace(/\s*\(авто\)\s*$/i, '').trim();
  }
  function saveDrawing(canvas, title, profile, store, sfx, meta) {
    if (!canvas || !store) return null;
    const m = meta && typeof meta === 'object' ? meta : {};
    const out = document.createElement('canvas');
    const maxSide = 560;
    const cw = canvas.width || 560, ch = canvas.height || 420;
    const scale = Math.min(1, maxSide / Math.max(cw, ch));
    out.width = Math.max(1, Math.round(cw * scale));
    out.height = Math.max(1, Math.round(ch * scale));
    const oc = out.getContext('2d');
    oc.fillStyle = '#FFFFFF';
    oc.fillRect(0, 0, out.width, out.height);
    oc.drawImage(canvas, 0, 0, out.width, out.height);
    let img = '';
    try { img = out.toDataURL('image/jpeg', 0.80); } catch (e) { return null; }
    const list = loadGallery(profile, store);
    let saved = null;
    const existingIdx = m.replaceId ? list.findIndex(x => x.id === m.replaceId) : -1;
    if (existingIdx >= 0) {
      const prev = list.splice(existingIdx, 1)[0];
      saved = Object.assign({}, prev, {
        title: String(title || prev.title || 'Мой рисунок').slice(0, 48),
        at: Date.now(),
        img
      });
      if (m.kind) saved.kind = m.kind;
      if (m.pageId) saved.pageId = m.pageId;
      if (m.paintImg) saved.paintImg = m.paintImg;
    } else {
      saved = {
        id: 'dr_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        title: String(title || 'Мой рисунок').slice(0, 48),
        at: Date.now(),
        img
      };
      if (m.kind) saved.kind = m.kind;
      if (m.pageId) saved.pageId = m.pageId;
      if (m.paintImg) saved.paintImg = m.paintImg;
    }
    list.unshift(saved);
    if (list.length > MAX_GALLERY) list.length = MAX_GALLERY;
    store.set(galleryKey(profile), list);
    if (sfx && sfx.win) sfx.win();
    return saved;
  }
  /* ---------- авто-черновики рисунков (перерыв / перезагрузка) ---------- */
  const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
  function draftKey(kind, profile) {
    return 'draft_' + kind + '_' + ((profile && profile.id) ? profile.id : 'default');
  }
  function canvasToDraft(canvas, mime, maxSide) {
    if (!canvas || !canvas.width || !canvas.height) return '';
    const m = mime || 'image/png';
    const lim = maxSide || 560;
    const out = document.createElement('canvas');
    const scale = Math.min(1, lim / Math.max(canvas.width, canvas.height));
    out.width = Math.max(1, Math.round(canvas.width * scale));
    out.height = Math.max(1, Math.round(canvas.height * scale));
    const oc = out.getContext('2d');
    if (m === 'image/jpeg') {
      oc.fillStyle = '#FFFFFF';
      oc.fillRect(0, 0, out.width, out.height);
    }
    oc.drawImage(canvas, 0, 0, out.width, out.height);
    try { return m === 'image/jpeg' ? out.toDataURL('image/jpeg', 0.80) : out.toDataURL('image/png'); } catch (e) { return ''; }
  }
  function saveDraft(kind, payload, profile, store) {
    if (!store || !payload || !payload.img) return false;
    store.set(draftKey(kind, profile), Object.assign({ at: Date.now() }, payload));
    return true;
  }
  function loadDraft(kind, profile, store) {
    if (!store) return null;
    const d = store.get(draftKey(kind, profile), null);
    if (!d || typeof d !== 'object' || !d.img) return null;
    if (d.at && (Date.now() - d.at) > DRAFT_TTL_MS) {
      store.set(draftKey(kind, profile), null);
      return null;
    }
    return d;
  }
  function clearDraft(kind, profile, store) {
    if (!store) return;
    store.set(draftKey(kind, profile), null);
  }
  function restoreImageToCanvas(imgUrl, drawFn, isAliveFn) {
    if (!imgUrl) return;
    const img = new Image();
    img.onload = () => {
      if (isAliveFn && !isAliveFn()) return;
      drawFn(img);
    };
    img.src = imgUrl;
  }
  const rp = (ctx, s) => (ctx && ctx.renderPic) ? ctx.renderPic(s) : (global.renderPic ? global.renderPic(s) : String(s == null ? '' : s));
  function showToast(host, text) {
    const old = host.querySelector('.draw-toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.className = 'draw-toast';
    t.innerHTML = rp(null, esc(text));
    host.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, 1800);
  }
  function fmtDate(ts) {
    try {
      const d = new Date(ts);
      return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    } catch (e) { return ''; }
  }

  /* ---------- вспомогательные Path2D-фигуры ---------- */
  function P() { return new Path2D(); }
  function pRect(x, y, w, h) { const p = P(); p.rect(x, y, w, h); return p; }
  function pCircle(cx, cy, r) { const p = P(); p.arc(cx, cy, r, 0, Math.PI * 2); return p; }
  function pEllipse(cx, cy, rx, ry, rot = 0) { const p = P(); p.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); return p; }
  function pPoly(pts) {
    const p = P();
    pts.forEach((pt, i) => i ? p.lineTo(pt[0], pt[1]) : p.moveTo(pt[0], pt[1]));
    p.closePath();
    return p;
  }
  function pRoundRect(x, y, w, h, r) {
    const p = P();
    const rr = Math.min(r, w / 2, h / 2);
    p.moveTo(x + rr, y);
    p.arcTo(x + w, y, x + w, y + h, rr);
    p.arcTo(x + w, y + h, x, y + h, rr);
    p.arcTo(x, y + h, x, y, rr);
    p.arcTo(x, y, x + w, y, rr);
    p.closePath();
    return p;
  }
  function pStar(cx, cy, rOut, rIn, spikes = 5) {
    const p = P();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const a = -Math.PI / 2 + (i * Math.PI) / spikes;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      i ? p.lineTo(x, y) : p.moveTo(x, y);
    }
    p.closePath();
    return p;
  }
  function pCloud(cx, cy, s = 1) {
    const p = P();
    p.moveTo(cx - 58 * s, cy + 20 * s);
    p.bezierCurveTo(cx - 78 * s, cy + 20 * s, cx - 78 * s, cy - 16 * s, cx - 44 * s, cy - 18 * s);
    p.bezierCurveTo(cx - 38 * s, cy - 48 * s, cx + 6 * s, cy - 52 * s, cx + 18 * s, cy - 26 * s);
    p.bezierCurveTo(cx + 50 * s, cy - 34 * s, cx + 76 * s, cy - 10 * s, cx + 66 * s, cy + 16 * s);
    p.bezierCurveTo(cx + 76 * s, cy + 20 * s, cx + 66 * s, cy + 26 * s, cx + 52 * s, cy + 26 * s);
    p.lineTo(cx - 54 * s, cy + 26 * s);
    p.closePath();
    return p;
  }
  function pFlower(cx, cy, r = 18) {
    const p = P();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const px = cx + Math.cos(a) * r * 1.15;
      const py = cy + Math.sin(a) * r * 1.15;
      p.moveTo(px + r * 0.72, py);
      p.arc(px, py, r * 0.72, 0, Math.PI * 2);
    }
    return p;
  }
  function strokePath(c, path, lw = 5, col = '#2D3748') {
    c.save();
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke(path);
    c.restore();
  }
  function drawCuteFace(c, cx, cy, s = 1, wink = false) {
    c.save();
    c.translate(cx, cy);
    c.scale(s, s);
    // глазки
    c.fillStyle = '#1E293B';
    c.beginPath(); c.arc(-26, -8, 8.5, 0, 7); c.fill();
    if (wink) {
      c.strokeStyle = '#1E293B'; c.lineWidth = 4.5; c.lineCap = 'round';
      c.beginPath(); c.arc(26, -5, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    } else {
      c.beginPath(); c.arc(26, -8, 8.5, 0, 7); c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(-23, -11, 3.2, 0, 7); c.fill();
      c.beginPath(); c.arc(29, -11, 3.2, 0, 7); c.fill();
    }
    if (wink) {
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(-23, -11, 3.2, 0, 7); c.fill();
    }
    // румянец
    c.fillStyle = 'rgba(255, 107, 123, 0.45)';
    c.beginPath(); c.ellipse(-42, 12, 12, 7.5, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(42, 12, 12, 7.5, 0, 0, 7); c.fill();
    // улыбка
    c.strokeStyle = '#5A2A1A'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(0, 6, 20, Math.PI * 0.16, Math.PI * 0.84); c.stroke();
    c.restore();
  }

  /* ---------- 6 векторных раскрасок («Живые раскраски») ---------- */
  function strokeRegionsClean(c, regions) {
    // Стираем предыдущие линии под каждой вышележащей фигурой, чтобы контуры фона не резали персонажей
    regions.forEach((r, idx) => {
      if (idx > 0) {
        c.save();
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = '#000';
        c.fill(r.path);
        c.restore();
      }
      strokePath(c, r.path, r.id === 'sky' || r.id === 'bg' ? 2 : 5.5);
    });
  }
  const COLORING_PAGES = [
    {
      id: 'kolobok',
      name: 'Колобок',
      emoji: '🟡',
      hero: 'kolobok',
      build() {
        const sky = pRect(0, 0, COL_W, 560);
        const hill = P(); hill.moveTo(0, 530); hill.quadraticCurveTo(220, 470, 440, 525); hill.quadraticCurveTo(640, 575, COL_W, 505); hill.lineTo(COL_W, COL_H); hill.lineTo(0, COL_H); hill.closePath();
        const road = P(); road.moveTo(300, 570); road.quadraticCurveTo(345, 660, 190, COL_H); road.lineTo(615, COL_H); road.quadraticCurveTo(475, 665, 505, 570); road.closePath();
        const sun = pCircle(660, 145, 76);
        const cloud = pCloud(195, 160, 1.35);
        const fl1 = pFlower(125, 635, 25);
        const fc1 = pCircle(125, 635, 15);
        const fl2 = pFlower(675, 645, 27);
        const fc2 = pCircle(675, 645, 16);
        const body = pCircle(400, 445, 148);
        const regions = [
          { id: 'sky', path: sky, initFill: '#F0F7FF' },
          { id: 'sun', path: sun, initFill: '#FFFBEB' },
          { id: 'cloud', path: cloud, initFill: '#FFFFFF' },
          { id: 'hill', path: hill, initFill: '#F2FCE8' },
          { id: 'road', path: road, initFill: '#FDF6EC' },
          { id: 'fl1', path: fl1, initFill: '#FFFFFF' },
          { id: 'fc1', path: fc1, initFill: '#FFFBEB' },
          { id: 'fl2', path: fl2, initFill: '#FFFFFF' },
          { id: 'fc2', path: fc2, initFill: '#FFFBEB' },
          { id: 'body', path: body, initFill: '#FFFDE7' }
        ];
        const drawDecor = c => {
          c.save(); c.strokeStyle = '#475569'; c.lineWidth = 5; c.lineCap = 'round';
          for (let i = 0; i < 10; i++) {
            const a = i * Math.PI / 5;
            c.beginPath();
            c.moveTo(660 + Math.cos(a) * 92, 145 + Math.sin(a) * 92);
            c.lineTo(660 + Math.cos(a) * 116, 145 + Math.sin(a) * 116);
            c.stroke();
          }
          c.restore();
          strokeRegionsClean(c, regions);
          c.save(); c.strokeStyle = '#2D3748'; c.lineWidth = 6; c.lineCap = 'round';
          c.beginPath(); c.moveTo(125, 672); c.lineTo(125, 748); c.stroke();
          c.beginPath(); c.moveTo(675, 686); c.lineTo(675, 760); c.stroke();
          c.restore();
          drawCuteFace(c, 400, 445, 1.65, false);
        };
        return { regions, drawDecor };
      }
    },
    {
      id: 'rocket',
      name: 'Ракета',
      emoji: '🚀',
      build() {
        const sky = pRect(0, 0, COL_W, COL_H);
        const moon = pCircle(650, 155, 86);
        const st1 = pStar(150, 155, 52, 23);
        const st2 = pStar(175, 420, 38, 16);
        const st3 = pStar(645, 515, 46, 20);
        const flame = P(); flame.moveTo(334, 540); flame.quadraticCurveTo(400, 745, 466, 540); flame.closePath();
        const flameIn = P(); flameIn.moveTo(364, 544); flameIn.quadraticCurveTo(400, 665, 436, 544); flameIn.closePath();
        const wingL = pPoly([[304, 390], [198, 536], [306, 520]]);
        const wingR = pPoly([[496, 390], [602, 536], [494, 520]]);
        const body = P(); body.moveTo(306, 540); body.quadraticCurveTo(290, 295, 400, 148); body.quadraticCurveTo(510, 295, 494, 540); body.closePath();
        const nose = P(); nose.moveTo(338.4, 262.9); nose.quadraticCurveTo(361.5, 199.45, 400, 148); nose.quadraticCurveTo(438.5, 199.45, 461.6, 262.9); nose.closePath();
        const win = pCircle(400, 372, 52);
        const regions = [
          { id: 'sky', path: sky, initFill: '#EFF3FF' },
          { id: 'moon', path: moon, initFill: '#FFFDF0' },
          { id: 'st1', path: st1, initFill: '#FFFDF0' },
          { id: 'st2', path: st2, initFill: '#FFFDF0' },
          { id: 'st3', path: st3, initFill: '#FFFDF0' },
          { id: 'flame', path: flame, initFill: '#FFF3E0' },
          { id: 'flameIn', path: flameIn, initFill: '#FFFDE7' },
          { id: 'wingL', path: wingL, initFill: '#FFFFFF' },
          { id: 'wingR', path: wingR, initFill: '#FFFFFF' },
          { id: 'body', path: body, initFill: '#FFFFFF' },
          { id: 'nose', path: nose, initFill: '#FFF5F5' },
          { id: 'win', path: win, initFill: '#EBF8FF' }
        ];
        const drawDecor = c => {
          strokeRegionsClean(c, regions);
          c.save(); c.strokeStyle = '#64748B'; c.lineWidth = 3.5;
          c.beginPath(); c.arc(625, 136, 14, 0, 7); c.stroke();
          c.beginPath(); c.arc(678, 178, 19, 0, 7); c.stroke();
          c.beginPath(); c.arc(618, 192, 9, 0, 7); c.stroke();
          c.strokeStyle = '#2D3748'; c.lineWidth = 5;
          c.beginPath(); c.arc(400, 372, 64, 0, 7); c.stroke();
          c.restore();
        };
        return { regions, drawDecor };
      }
    },
    {
      id: 'house',
      name: 'Домик',
      emoji: '🏡',
      build() {
        const sky = pRect(0, 0, COL_W, 565);
        const grass = pRect(0, 565, COL_W, 235);
        const sun = pCircle(130, 135, 72);
        const trunk = pRoundRect(640, 425, 52, 200, 10);
        const crown = pCircle(666, 355, 102);
        const chimney = pRoundRect(462, 185, 64, 125, 8);
        const walls = pRoundRect(160, 380, 390, 270, 12);
        const roof = pPoly([[110, 392], [355, 165], [600, 392]]);
        const door = pRoundRect(298, 492, 112, 158, 18);
        const winL = pRoundRect(195, 442, 82, 82, 12);
        const winR = pRoundRect(435, 442, 82, 82, 12);
        const regions = [
          { id: 'sky', path: sky, initFill: '#F0F7FF' },
          { id: 'grass', path: grass, initFill: '#F2FCE8' },
          { id: 'sun', path: sun, initFill: '#FFFBEB' },
          { id: 'trunk', path: trunk, initFill: '#FBF5EE' },
          { id: 'crown', path: crown, initFill: '#F0FDF4' },
          { id: 'chimney', path: chimney, initFill: '#FFF5F5' },
          { id: 'walls', path: walls, initFill: '#FFFDF7' },
          { id: 'roof', path: roof, initFill: '#FFF5F5' },
          { id: 'door', path: door, initFill: '#FBF5EE' },
          { id: 'winL', path: winL, initFill: '#EBF8FF' },
          { id: 'winR', path: winR, initFill: '#EBF8FF' }
        ];
        const drawDecor = c => {
          strokeRegionsClean(c, regions);
          c.save(); c.strokeStyle = '#2D3748'; c.lineWidth = 4.5; c.lineCap = 'round';
          [195, 435].forEach(wx => {
            c.beginPath(); c.moveTo(wx + 41, 442); c.lineTo(wx + 41, 524); c.stroke();
            c.beginPath(); c.moveTo(wx, 483); c.lineTo(wx + 82, 483); c.stroke();
          });
          c.fillStyle = '#2D3748'; c.beginPath(); c.arc(388, 576, 8, 0, 7); c.fill();
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            c.beginPath();
            c.moveTo(130 + Math.cos(a) * 86, 135 + Math.sin(a) * 86);
            c.lineTo(130 + Math.cos(a) * 110, 135 + Math.sin(a) * 110);
            c.stroke();
          }
          c.restore();
        };
        return { regions, drawDecor };
      }
    },
    {
      id: 'butterfly',
      name: 'Бабочка',
      emoji: '🦋',
      build() {
        const bg = pRect(0, 0, COL_W, COL_H);
        const wTL = pEllipse(230, 310, 175, 130, -0.32);
        const wTR = pEllipse(570, 310, 175, 130, 0.32);
        const wBL = pEllipse(255, 520, 135, 102, 0.35);
        const wBR = pEllipse(545, 520, 135, 102, -0.35);
        const s1 = pCircle(192, 285, 48);
        const s2 = pCircle(608, 285, 48);
        const s3 = pCircle(240, 525, 36);
        const s4 = pCircle(560, 525, 36);
        const body = pEllipse(400, 445, 44, 162, 0);
        const head = pCircle(400, 245, 56);
        const regions = [
          { id: 'bg', path: bg, initFill: '#FAF7FF' },
          { id: 'wTL', path: wTL, initFill: '#FFFFFF' },
          { id: 'wTR', path: wTR, initFill: '#FFFFFF' },
          { id: 'wBL', path: wBL, initFill: '#FFFFFF' },
          { id: 'wBR', path: wBR, initFill: '#FFFFFF' },
          { id: 's1', path: s1, initFill: '#FFFDF0' },
          { id: 's2', path: s2, initFill: '#FFFDF0' },
          { id: 's3', path: s3, initFill: '#FFF5F7' },
          { id: 's4', path: s4, initFill: '#FFF5F7' },
          { id: 'body', path: body, initFill: '#FFF8EC' },
          { id: 'head', path: head, initFill: '#FFF8EC' }
        ];
        const drawDecor = c => {
          strokeRegionsClean(c, regions);
          c.save(); c.strokeStyle = '#2D3748'; c.lineWidth = 6; c.lineCap = 'round';
          c.beginPath(); c.moveTo(376, 198); c.quadraticCurveTo(340, 128, 300, 140); c.stroke();
          c.beginPath(); c.moveTo(424, 198); c.quadraticCurveTo(460, 128, 500, 140); c.stroke();
          c.fillStyle = '#2D3748';
          c.beginPath(); c.arc(300, 140, 11, 0, 7); c.fill();
          c.beginPath(); c.arc(500, 140, 11, 0, 7); c.fill();
          c.fillStyle = '#1E293B';
          c.beginPath(); c.arc(382, 236, 7.5, 0, 7); c.fill();
          c.beginPath(); c.arc(418, 236, 7.5, 0, 7); c.fill();
          c.strokeStyle = '#2D3748'; c.lineWidth = 4; c.lineCap = 'round';
          c.beginPath(); c.arc(400, 248, 16, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
          c.beginPath(); c.moveTo(366, 385); c.lineTo(434, 385); c.stroke();
          c.beginPath(); c.moveTo(360, 448); c.lineTo(440, 448); c.stroke();
          c.beginPath(); c.moveTo(370, 512); c.lineTo(430, 512); c.stroke();
          c.restore();
        };
        return { regions, drawDecor };
      }
    },
    {
      id: 'ship',
      name: 'Кораблик',
      emoji: '⛵',
      build() {
        const sky = pRect(0, 0, COL_W, 570);
        const sea = P();
        sea.moveTo(0, 570);
        for (let x = 0; x < COL_W; x += 80) sea.quadraticCurveTo(x + 40, 542, x + 80, 570);
        sea.lineTo(COL_W, COL_H); sea.lineTo(0, COL_H); sea.closePath();
        const sun = pCircle(650, 145, 74);
        const cloud = pCloud(180, 155, 1.25);
        const hull = P(); hull.moveTo(135, 465); hull.lineTo(665, 465); hull.lineTo(582, 608); hull.lineTo(218, 608); hull.closePath();
        const sailL = pPoly([[384, 195], [384, 450], [168, 450]]);
        const sailR = pPoly([[418, 222], [418, 450], [612, 450]]);
        const flag = pPoly([[400, 138], [496, 164], [400, 190]]);
        const porth1 = pCircle(318, 510, 27);
        const porth2 = pCircle(482, 510, 27);
        const regions = [
          { id: 'sky', path: sky, initFill: '#F0F7FF' },
          { id: 'sun', path: sun, initFill: '#FFFBEB' },
          { id: 'cloud', path: cloud, initFill: '#FFFFFF' },
          { id: 'hull', path: hull, initFill: '#FFF5F5' },
          { id: 'sailL', path: sailL, initFill: '#FFFFFF' },
          { id: 'sailR', path: sailR, initFill: '#FFFFFF' },
          { id: 'flag', path: flag, initFill: '#FFF5F5' },
          { id: 'porth1', path: porth1, initFill: '#EBF8FF' },
          { id: 'porth2', path: porth2, initFill: '#EBF8FF' },
          { id: 'sea', path: sea, initFill: '#EBF8FF' }
        ];
        const drawDecor = c => {
          c.save(); c.strokeStyle = '#2D3748'; c.lineWidth = 10; c.lineCap = 'round';
          c.beginPath(); c.moveTo(398, 138); c.lineTo(398, 465); c.stroke();
          c.restore();
          strokeRegionsClean(c, regions);
        };
        return { regions, drawDecor };
      }
    },
    {
      id: 'train',
      name: 'Паровозик',
      emoji: '🚂',
      build() {
        const sky = pRect(0, 0, COL_W, 600);
        const grass = pRect(0, 600, COL_W, 200);
        const puff1 = pCircle(575, 225, 36);
        const puff2 = pCircle(635, 170, 46);
        const puff3 = pCircle(710, 135, 34);
        const pipe = pRoundRect(540, 275, 68, 128, 10);
        const cab = pRoundRect(316, 290, 162, 260, 14);
        const cabWin = pRoundRect(350, 326, 94, 88, 12);
        const boiler = pRoundRect(472, 382, 198, 168, 18);
        const wagon = pRoundRect(68, 388, 212, 162, 16);
        const w1 = pCircle(128, 574, 52);
        const w2 = pCircle(232, 574, 52);
        const w3 = pCircle(396, 574, 58);
        const w4 = pCircle(580, 574, 58);
        const regions = [
          { id: 'sky', path: sky, initFill: '#F0F7FF' },
          { id: 'grass', path: grass, initFill: '#F2FCE8' },
          { id: 'puff1', path: puff1, initFill: '#FFFFFF' },
          { id: 'puff2', path: puff2, initFill: '#FFFFFF' },
          { id: 'puff3', path: puff3, initFill: '#FFFFFF' },
          { id: 'pipe', path: pipe, initFill: '#F8FAFC' },
          { id: 'wagon', path: wagon, initFill: '#FFFDF5' },
          { id: 'cab', path: cab, initFill: '#FFF5F5' },
          { id: 'boiler', path: boiler, initFill: '#EBF8FF' },
          { id: 'cabWin', path: cabWin, initFill: '#FFFFFF' },
          { id: 'w1', path: w1, initFill: '#F8FAFC' },
          { id: 'w2', path: w2, initFill: '#F8FAFC' },
          { id: 'w3', path: w3, initFill: '#F8FAFC' },
          { id: 'w4', path: w4, initFill: '#F8FAFC' }
        ];
        const drawDecor = c => {
          c.save(); c.strokeStyle = '#2D3748'; c.lineWidth = 10; c.lineCap = 'round';
          c.beginPath(); c.moveTo(280, 515); c.lineTo(316, 515); c.stroke();
          c.restore();
          strokeRegionsClean(c, regions);
          c.save(); c.strokeStyle = '#2D3748'; c.lineWidth = 6; c.lineCap = 'round';
          c.beginPath(); c.moveTo(0, 634); c.lineTo(COL_W, 634); c.stroke();
          c.fillStyle = '#FFFFFF'; c.lineWidth = 5;
          [[128, 574, 18], [232, 574, 18], [396, 574, 20], [580, 574, 20]].forEach(([x, y, r]) => {
            c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
          });
          c.restore();
        };
        return { regions, drawDecor };
      }
    }
  ];

  /* ---------- 8 сюжетов для «Дорисуй картинку» ---------- */
  const SCENES = [
    {
      id: 'sun',
      title: 'Лучики для солнышка',
      short: 'Солнышко',
      prompt: 'Нарисуй солнышку яркие лучики!',
      defaultColor: '#FFB800',
      drawScene(c, W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.48;
        const rCore = S * 0.15;
        const rx = Math.min(W * 0.47, H * 0.62);
        const ry = Math.min(H * 0.42, W * 0.66);
        c.fillStyle = '#F0F7FF'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#FFFFFF'; c.strokeStyle = '#CBD5E1'; c.lineWidth = Math.max(3, S * 0.006);
        const cl = pCloud(W * 0.18, H * 0.13, S / 560);
        c.fill(cl); c.stroke(cl);
        c.fillStyle = '#86EFAC';
        c.beginPath(); c.ellipse(cx, H + S * 0.10, W * 0.85, S * 0.18, 0, 0, 7); c.fill();
        c.save();
        c.strokeStyle = 'rgba(245,158,11,0.52)'; c.lineWidth = Math.max(6.5, S * 0.016);
        c.setLineDash([S * 0.024, S * 0.028]); c.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          c.beginPath();
          c.moveTo(cx + Math.cos(a) * (rCore * 1.18), cy + Math.sin(a) * (rCore * 1.18));
          c.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
          c.stroke();
        }
        c.restore();
        const sun = pCircle(cx, cy, rCore);
        c.fillStyle = '#FDE047'; c.fill(sun); strokePath(c, sun, Math.max(4.5, S * 0.011), '#CA8A04');
        drawCuteFace(c, cx, cy, (rCore / 0.175) / 420, false);
      },
      getTargets(W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.48;
        const rCore = S * 0.15;
        const rx = Math.min(W * 0.47, H * 0.62);
        const ry = Math.min(H * 0.42, W * 0.66);
        const targets = [];
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          targets.push({
            kind: 'seg',
            x1: cx + Math.cos(a) * (rCore * 1.18), y1: cy + Math.sin(a) * (rCore * 1.18),
            x2: cx + Math.cos(a) * rx, y2: cy + Math.sin(a) * ry
          });
        }
        return { targets, minNeed: 4, fullNeed: 6, S };
      }
    },
    {
      id: 'cloud',
      title: 'Дождик из тучки',
      short: 'Тучка',
      prompt: 'Нарисуй тучке струйки дождика!',
      defaultColor: '#2596FF',
      drawScene(c, W, H) {
        const S = Math.min(W, H), span = Math.min(W * 0.96, H * 1.12), cx = W / 2, topY = H * 0.18;
        c.fillStyle = '#EFF6FF'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#86EFAC';
        c.beginPath(); c.ellipse(cx, H + S * 0.09, W * 0.85, S * 0.16, 0, 0, 7); c.fill();
        c.save();
        c.strokeStyle = 'rgba(37,150,255,0.46)'; c.lineWidth = Math.max(7, S * 0.017);
        c.setLineDash([S * 0.026, S * 0.030]); c.lineCap = 'round';
        [-0.33, -0.11, 0.11, 0.33].forEach(dx => {
          const x = cx + dx * span;
          c.beginPath();
          c.moveTo(x, H * 0.34);
          c.lineTo(x - span * 0.04, H * 0.89);
          c.stroke();
        });
        c.restore();
        const cl = pCloud(cx, topY, Math.min(W * 0.9, H * 1.1) / 195);
        c.fillStyle = '#CBD5E1'; c.fill(cl); strokePath(c, cl, Math.max(4.5, S * 0.011), '#475569');
        drawCuteFace(c, cx, topY + S * 0.01, S / 420, true);
      },
      getTargets(W, H) {
        const S = Math.min(W, H), span = Math.min(W * 0.96, H * 1.12), cx = W / 2;
        const targets = [-0.33, -0.11, 0.11, 0.33].map(dx => ({
          kind: 'seg',
          x1: cx + dx * span, y1: H * 0.34,
          x2: cx + dx * span - span * 0.04, y2: H * 0.89
        }));
        return { targets, minNeed: 3, fullNeed: 4, S };
      }
    },
    {
      id: 'hedgehog',
      title: 'Иголки для ёжика',
      short: 'Ёжик',
      prompt: 'Нарисуй ёжику иголки на спинке!',
      defaultColor: '#8B5A2B',
      drawScene(c, W, H) {
        const S = Math.min(W * 0.96, H * 0.92), cx = W / 2, hy = H * 0.77;
        const needleRx = Math.min(W * 0.47, H * 0.66);
        const needleRy = Math.min(H * 0.62, W * 0.78);
        c.fillStyle = '#F7FEE7'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#86EFAC'; c.fillRect(0, hy + S * 0.08, W, H);
        // 5 длинных, широко расставленных иголок
        c.save();
        c.strokeStyle = 'rgba(139,90,43,0.46)'; c.lineWidth = Math.max(6.5, S * 0.017);
        c.setLineDash([S * 0.022, S * 0.026]); c.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * 1.12 + i * 0.34;
          c.beginPath();
          c.moveTo(cx - S * 0.04 + Math.cos(a) * S * 0.25, hy - S * 0.04 + Math.sin(a) * S * 0.20);
          c.lineTo(cx - S * 0.04 + Math.cos(a) * needleRx, hy - S * 0.04 + Math.sin(a) * needleRy);
          c.stroke();
        }
        c.restore();
        // лапки
        c.fillStyle = '#A16207';
        c.beginPath(); c.ellipse(cx - S * 0.20, hy + S * 0.09, S * 0.068, S * 0.038, 0, 0, 7); c.fill();
        c.beginPath(); c.ellipse(cx + S * 0.14, hy + S * 0.09, S * 0.068, S * 0.038, 0, 0, 7); c.fill();
        // спинка
        const body = P();
        body.moveTo(cx - S * 0.34, hy + S * 0.06);
        body.quadraticCurveTo(cx - S * 0.33, hy - S * 0.28, cx + S * 0.04, hy - S * 0.26);
        body.quadraticCurveTo(cx + S * 0.28, hy - S * 0.23, cx + S * 0.40, hy - S * 0.01);
        body.lineTo(cx + S * 0.20, hy + S * 0.07);
        body.closePath();
        c.fillStyle = '#FDE68A'; c.fill(body); strokePath(c, body, Math.max(4.5, S * 0.011), '#78350F');
        // носик, глазик, улыбка
        c.fillStyle = '#1E293B';
        c.beginPath(); c.arc(cx + S * 0.405, hy - S * 0.015, S * 0.034, 0, 7); c.fill();
        c.beginPath(); c.arc(cx + S * 0.22, hy - S * 0.095, S * 0.023, 0, 7); c.fill();
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(cx + S * 0.228, hy - S * 0.103, S * 0.0085, 0, 7); c.fill();
        c.strokeStyle = '#78350F'; c.lineWidth = Math.max(3.5, S * 0.01); c.lineCap = 'round';
        c.beginPath(); c.arc(cx + S * 0.26, hy - S * 0.035, S * 0.040, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
      },
      getTargets(W, H) {
        const S = Math.min(W * 0.96, H * 0.92), cx = W / 2, hy = H * 0.77;
        const needleRx = Math.min(W * 0.47, H * 0.66);
        const needleRy = Math.min(H * 0.62, W * 0.78);
        const targets = [];
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * 1.12 + i * 0.34;
          targets.push({
            kind: 'seg',
            x1: cx - S * 0.04 + Math.cos(a) * S * 0.25, y1: hy - S * 0.04 + Math.sin(a) * S * 0.20,
            x2: cx - S * 0.04 + Math.cos(a) * needleRx, y2: hy - S * 0.04 + Math.sin(a) * needleRy
          });
        }
        return { targets, minNeed: 4, fullNeed: 5, S };
      }
    },
    {
      id: 'house',
      title: 'Дымок и окошко',
      short: 'Домик',
      prompt: 'Нарисуй домику окошко и дымок из трубы!',
      defaultColor: '#2596FF',
      drawScene(c, W, H) {
        const S = Math.min(W, H), cx = W / 2, baseY = H * 0.92;
        const wW = Math.min(W * 0.90, H * 1.04);
        const wH = Math.min(H * 0.36, W * 0.58);
        const wX = cx - wW / 2, wY = baseY - wH;
        const roofH = Math.min(H * 0.20, wW * 0.36);
        const chimW = wW * 0.17, chimX = cx + wW * 0.18, chimTop = wY - roofH * 0.96;
        const r1 = Math.min(W * 0.145, H * 0.092);
        const r2 = Math.min(W * 0.155, H * 0.102);
        const s1x = chimX + chimW * 0.50, s1y = chimTop - r1 * 1.18;
        let s2x = Math.min(W - r2 * 1.12, W > H ? s1x + r1 + r2 * 0.90 : s1x + r1 * 0.72);
        const s2y = Math.max(r2 * 1.18, s1y - r1 - r2 - S * 0.03);
        const minDist = r1 + r2 + S * 0.03;
        if (Math.hypot(s2x - s1x, s2y - s1y) < minDist) {
          const needDx = Math.sqrt(Math.max(0, minDist * minDist - (s1y - s2y) * (s1y - s2y)));
          s2x = (s1x + needDx <= W - r2 * 1.12) ? (s1x + needDx) : Math.max(r2 * 1.12, s1x - needDx);
        }
        const winX = cx + wW * 0.01, winY = wY + wH * 0.18, winW = wW * 0.42, winH = wH * 0.64;

        c.fillStyle = '#F0F9FF'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#86EFAC'; c.fillRect(0, baseY - wH * 0.10, W, H);
        const chim = pRoundRect(chimX, chimTop, chimW, roofH * 0.78, S * 0.015);
        c.fillStyle = '#F87171'; c.fill(chim); strokePath(c, chim, Math.max(4, S * 0.01), '#991B1B');
        const wall = pRoundRect(wX, wY, wW, wH, S * 0.024);
        c.fillStyle = '#FEF3C7'; c.fill(wall); strokePath(c, wall, Math.max(4, S * 0.01), '#92400E');
        const roof = pPoly([[wX - wW * 0.07, wY + wH * 0.04], [cx, wY - roofH], [wX + wW * 1.07, wY + wH * 0.04]]);
        c.fillStyle = '#FB7185'; c.fill(roof); strokePath(c, roof, Math.max(4, S * 0.01), '#9F1239');
        const door = pRoundRect(wX + wW * 0.09, baseY - wH * 0.68, wW * 0.25, wH * 0.68, S * 0.028);
        c.fillStyle = '#D97706'; c.fill(door); strokePath(c, door, Math.max(4, S * 0.01), '#78350F');
        // Огромное окошко и два гигантских облачка дымка
        c.save();
        c.strokeStyle = 'rgba(71,85,105,0.58)'; c.lineWidth = Math.max(6.5, S * 0.016);
        c.setLineDash([S * 0.022, S * 0.020]);
        c.strokeRect(winX, winY, winW, winH);
        c.beginPath(); c.arc(s1x, s1y, r1, 0, 7); c.stroke();
        c.beginPath(); c.arc(s2x, s2y, r2, 0, 7); c.stroke();
        c.restore();
      },
      getTargets(W, H) {
        const S = Math.min(W, H), cx = W / 2, baseY = H * 0.92;
        const wW = Math.min(W * 0.90, H * 1.04);
        const wH = Math.min(H * 0.36, W * 0.58);
        const wY = baseY - wH;
        const roofH = Math.min(H * 0.20, wW * 0.36);
        const chimW = wW * 0.17, chimX = cx + wW * 0.18, chimTop = wY - roofH * 0.96;
        const r1 = Math.min(W * 0.145, H * 0.092);
        const r2 = Math.min(W * 0.155, H * 0.102);
        const s1x = chimX + chimW * 0.50, s1y = chimTop - r1 * 1.18;
        let s2x = Math.min(W - r2 * 1.12, W > H ? s1x + r1 + r2 * 0.90 : s1x + r1 * 0.72);
        const s2y = Math.max(r2 * 1.18, s1y - r1 - r2 - S * 0.03);
        const minDist = r1 + r2 + S * 0.03;
        if (Math.hypot(s2x - s1x, s2y - s1y) < minDist) {
          const needDx = Math.sqrt(Math.max(0, minDist * minDist - (s1y - s2y) * (s1y - s2y)));
          s2x = (s1x + needDx <= W - r2 * 1.12) ? (s1x + needDx) : Math.max(r2 * 1.12, s1x - needDx);
        }
        const winX = cx + wW * 0.01, winY = wY + wH * 0.18, winW = wW * 0.42, winH = wH * 0.64;
        const targets = [
          { kind: 'rect', x: winX, y: winY, w: winW, h: winH },
          { kind: 'circle', x: s1x, y: s1y, r: r1 },
          { kind: 'circle', x: s2x, y: s2y, r: r2 }
        ];
        return { targets, minNeed: 2, fullNeed: 3, S };
      }
    },
    {
      id: 'flower',
      title: 'Лепестки для цветочка',
      short: 'Цветочек',
      prompt: 'Нарисуй цветочку красивые лепестки!',
      defaultColor: '#FF4D5E',
      drawScene(c, W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.43;
        const r = Math.min(W * 0.172, H * 0.128);
        const orbit = r * 1.94;
        const coreR = r * 0.80;
        c.fillStyle = '#F0FDF4'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#86EFAC';
        c.beginPath(); c.ellipse(cx, H + S * 0.09, W * 0.84, S * 0.16, 0, 0, 7); c.fill();
        // стебель и листики ниже лепестков
        const leafY = Math.min(H * 0.88, cy + orbit + r * 1.38);
        const stemEnd = Math.min(H * 0.95, leafY + r * 0.90);
        c.save(); c.strokeStyle = '#16A34A'; c.lineWidth = Math.max(12, S * 0.036); c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx, cy + coreR * 0.85); c.lineTo(cx, stemEnd); c.stroke(); c.restore();
        const lf1 = pEllipse(cx - r * 1.15, leafY, r * 0.88, r * 0.40, -0.35);
        const lf2 = pEllipse(cx + r * 1.15, leafY + r * 0.20, r * 0.88, r * 0.40, 0.35);
        c.fillStyle = '#22C55E'; c.fill(lf1); strokePath(c, lf1, Math.max(3.5, S * 0.009), '#15803D');
        c.fill(lf2); strokePath(c, lf2, Math.max(3.5, S * 0.009), '#15803D');
        // 5 ГИГАНТСКИХ лепестков-подсказок под детский пальчик
        c.save();
        c.strokeStyle = 'rgba(236,72,153,0.54)'; c.lineWidth = Math.max(6.5, S * 0.016);
        c.setLineDash([S * 0.024, S * 0.022]);
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
          c.beginPath();
          c.arc(cx + Math.cos(a) * orbit, cy + Math.sin(a) * orbit, r, 0, 7);
          c.stroke();
        }
        c.restore();
        const core = pCircle(cx, cy, coreR);
        c.fillStyle = '#FDE047'; c.fill(core); strokePath(c, core, Math.max(4, S * 0.011), '#CA8A04');
        drawCuteFace(c, cx, cy, coreR / 72, false);
      },
      getTargets(W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.43;
        const r = Math.min(W * 0.172, H * 0.128);
        const orbit = r * 1.94;
        const targets = [];
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
          targets.push({
            kind: 'circle',
            x: cx + Math.cos(a) * orbit,
            y: cy + Math.sin(a) * orbit,
            r
          });
        }
        return { targets, minNeed: 4, fullNeed: 5, S };
      }
    },
    {
      id: 'tree',
      title: 'Яблоки на дереве',
      short: 'Дерево',
      prompt: 'Нарисуй на дереве вкусные яблочки!',
      defaultColor: '#FF4D5E',
      drawScene(c, W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.45;
        const crownW = Math.min(W * 0.96, H * 1.28);
        const crownH = Math.min(H * 0.72, W * 1.18);
        const r = Math.min(crownW * 0.165, crownH * 0.148);
        const grassY = Math.min(H * 0.90, cy + crownH * 0.62);
        c.fillStyle = '#EFF6FF'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#86EFAC'; c.fillRect(0, grassY, W, H);
        const trW = crownW * 0.19;
        const tr = pRoundRect(cx - trW / 2, cy + crownH * 0.26, trW, grassY - cy - crownH * 0.18, S * 0.025);
        c.fillStyle = '#A16207'; c.fill(tr); strokePath(c, tr, Math.max(4, S * 0.011), '#713F12');
        // Пышная крона (обводка под заливкой — без внутренних швов)
        const lobes = [
          pCircle(cx, cy - crownH * 0.15, crownW * 0.38),
          pCircle(cx - crownW * 0.24, cy + crownH * 0.09, crownW * 0.29),
          pCircle(cx + crownW * 0.24, cy + crownH * 0.09, crownW * 0.29)
        ];
        const outlineW = Math.max(10, S * 0.025);
        lobes.forEach(lp => strokePath(c, lp, outlineW, '#15803D'));
        c.fillStyle = '#4ADE80';
        lobes.forEach(lp => c.fill(lp));
        // 4 ГИГАНТСКИХ неперекрывающихся места под яблоки (2×2 строго внутри кроны)
        c.save();
        c.strokeStyle = 'rgba(239,68,68,0.60)'; c.lineWidth = Math.max(6.5, S * 0.016);
        c.setLineDash([S * 0.022, S * 0.020]);
        [
          [cx - crownW * 0.19, cy - crownH * 0.20],
          [cx + crownW * 0.19, cy - crownH * 0.20],
          [cx - crownW * 0.25, cy + crownH * 0.12],
          [cx + crownW * 0.25, cy + crownH * 0.12]
        ].forEach(([x, y]) => {
          c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
        });
        c.restore();
      },
      getTargets(W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.45;
        const crownW = Math.min(W * 0.96, H * 1.28);
        const crownH = Math.min(H * 0.72, W * 1.18);
        const r = Math.min(crownW * 0.165, crownH * 0.148);
        const targets = [
          [cx - crownW * 0.19, cy - crownH * 0.20],
          [cx + crownW * 0.19, cy - crownH * 0.20],
          [cx - crownW * 0.25, cy + crownH * 0.12],
          [cx + crownW * 0.25, cy + crownH * 0.12]
        ].map(([x, y]) => ({ kind: 'circle', x, y, r }));
        return { targets, minNeed: 3, fullNeed: 4, S };
      }
    },
    {
      id: 'rocket',
      title: 'Огонь и звёзды',
      short: 'Ракета',
      prompt: 'Нарисуй ракете яркий огонь и звёздочки в небе!',
      defaultColor: '#FF6B35',
      drawScene(c, W, H) {
        const S = Math.min(W, H), cx = W / 2, ry = H * 0.40;
        const rFlame = Math.min(W * 0.20, H * 0.145);
        const rStar = Math.min(W * 0.175, H * 0.135);
        const stLx = Math.max(rStar * 1.12, cx - Math.min(W * 0.33, H * 0.46));
        const stLy = Math.max(rStar * 1.25, ry - H * 0.12);
        const stRx = Math.min(W - rStar * 1.12, cx + Math.min(W * 0.33, H * 0.46));
        const stRy = Math.max(rStar * 1.25, ry - H * 0.04);
        const flY = Math.min(H - rFlame * 1.06, ry + S * 0.21 + rFlame * 0.92);
        c.fillStyle = '#1E1B4B'; c.fillRect(0, 0, W, H);
        c.save();
        c.strokeStyle = 'rgba(251,191,36,0.58)'; c.lineWidth = Math.max(6.5, S * 0.016);
        c.setLineDash([S * 0.022, S * 0.022]); c.lineCap = 'round';
        c.beginPath();
        c.arc(cx, flY, rFlame, 0, 7);
        c.stroke();
        c.stroke(pStar(stLx, stLy, rStar, rStar * 0.46));
        c.stroke(pStar(stRx, stRy, rStar, rStar * 0.46));
        c.restore();
        const wl = pPoly([[cx - S * 0.13, ry - S * 0.01], [cx - S * 0.29, ry + S * 0.20], [cx - S * 0.11, ry + S * 0.17]]);
        const wr = pPoly([[cx + S * 0.13, ry - S * 0.01], [cx + S * 0.29, ry + S * 0.20], [cx + S * 0.11, ry + S * 0.17]]);
        c.fillStyle = '#EF4444'; c.fill(wl); c.fill(wr);
        strokePath(c, wl, Math.max(3.5, S * 0.009), '#991B1B');
        strokePath(c, wr, Math.max(3.5, S * 0.009), '#991B1B');
        const bd = P();
        bd.moveTo(cx - S * 0.13, ry + S * 0.19);
        bd.quadraticCurveTo(cx - S * 0.16, ry - S * 0.18, cx, ry - S * 0.36);
        bd.quadraticCurveTo(cx + S * 0.16, ry - S * 0.18, cx + S * 0.13, ry + S * 0.19);
        bd.closePath();
        c.fillStyle = '#F8FAFC'; c.fill(bd); strokePath(c, bd, Math.max(4, S * 0.011), '#334155');
        const wn = pCircle(cx, ry - S * 0.06, S * 0.085);
        c.fillStyle = '#38BDF8'; c.fill(wn); strokePath(c, wn, Math.max(4, S * 0.011), '#1E3A8A');
      },
      getTargets(W, H) {
        const S = Math.min(W, H), cx = W / 2, ry = H * 0.40;
        const rFlame = Math.min(W * 0.20, H * 0.145);
        const rStar = Math.min(W * 0.175, H * 0.135);
        const stLx = Math.max(rStar * 1.12, cx - Math.min(W * 0.33, H * 0.46));
        const stLy = Math.max(rStar * 1.25, ry - H * 0.12);
        const stRx = Math.min(W - rStar * 1.12, cx + Math.min(W * 0.33, H * 0.46));
        const stRy = Math.max(rStar * 1.25, ry - H * 0.04);
        const flY = Math.min(H - rFlame * 1.06, ry + S * 0.21 + rFlame * 0.92);
        const targets = [
          { kind: 'circle', x: cx, y: flY, r: rFlame },
          { kind: 'star', x: stLx, y: stLy, r: rStar, rIn: rStar * 0.46, spikes: 5 },
          { kind: 'star', x: stRx, y: stRy, r: rStar, rIn: rStar * 0.46, spikes: 5 }
        ];
        return { targets, minNeed: 2, fullNeed: 3, S };
      }
    },
    {
      id: 'butterfly',
      title: 'Узоры для бабочки',
      short: 'Бабочка',
      prompt: 'Укрась крылышки бабочки весёлыми узорами!',
      defaultColor: '#9333EA',
      drawScene(c, W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.50;
        const wingW = Math.min(W * 0.47, H * 0.56);
        const wingH = Math.min(H * 0.42, W * 0.48);
        const rTop = Math.min(wingW * 0.38, wingH * 0.38);
        const rBot = Math.min(wingW * 0.33, wingH * 0.33);
        const tx = wingW * 0.52, ty = wingH * 0.52;
        const bx = wingW * 0.46, by = wingH * 0.56;
        c.fillStyle = '#FDF2F8'; c.fillRect(0, 0, W, H);
        const wTL = pEllipse(cx - tx, cy - ty, wingW * 0.52, wingH * 0.53, -0.24);
        const wTR = pEllipse(cx + tx, cy - ty, wingW * 0.52, wingH * 0.53, 0.24);
        const wBL = pEllipse(cx - bx, cy + by, wingW * 0.46, wingH * 0.47, 0.24);
        const wBR = pEllipse(cx + bx, cy + by, wingW * 0.46, wingH * 0.47, -0.24);
        [wTL, wTR, wBL, wBR].forEach(w => {
          c.fillStyle = '#FFFFFF'; c.fill(w); strokePath(c, w, Math.max(4.5, S * 0.011), '#6B21A8');
        });
        c.save();
        c.strokeStyle = 'rgba(147,51,234,0.52)'; c.lineWidth = Math.max(6.5, S * 0.016);
        c.setLineDash([S * 0.020, S * 0.020]);
        [
          [cx - tx * 1.06, cy - ty, rTop],
          [cx + tx * 1.06, cy - ty, rTop],
          [cx - bx * 1.06, cy + by, rBot],
          [cx + bx * 1.06, cy + by, rBot]
        ].forEach(([x, y, r]) => {
          c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
        });
        c.restore();
        const body = pEllipse(cx, cy + wingH * 0.06, S * 0.055, wingH * 0.68, 0);
        const head = pCircle(cx, cy - wingH * 0.72, S * 0.072);
        c.fillStyle = '#FDE047'; c.fill(body); strokePath(c, body, Math.max(4, S * 0.01), '#854D0E');
        c.fill(head); strokePath(c, head, Math.max(4, S * 0.01), '#854D0E');
        c.save(); c.strokeStyle = '#854D0E'; c.lineWidth = Math.max(3.5, S * 0.009); c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx - S * 0.03, cy - wingH * 0.72 - S * 0.06); c.quadraticCurveTo(cx - S * 0.09, cy - wingH * 0.72 - S * 0.16, cx - S * 0.14, cy - wingH * 0.72 - S * 0.14); c.stroke();
        c.beginPath(); c.moveTo(cx + S * 0.03, cy - wingH * 0.72 - S * 0.06); c.quadraticCurveTo(cx + S * 0.09, cy - wingH * 0.72 - S * 0.16, cx + S * 0.14, cy - wingH * 0.72 - S * 0.14); c.stroke();
        c.restore();
        c.fillStyle = '#1E293B';
        c.beginPath(); c.arc(cx - S * 0.025, cy - wingH * 0.73, S * 0.012, 0, 7); c.fill();
        c.beginPath(); c.arc(cx + S * 0.025, cy - wingH * 0.73, S * 0.012, 0, 7); c.fill();
      },
      getTargets(W, H) {
        const S = Math.min(W, H), cx = W / 2, cy = H * 0.50;
        const wingW = Math.min(W * 0.47, H * 0.56);
        const wingH = Math.min(H * 0.42, W * 0.48);
        const rTop = Math.min(wingW * 0.38, wingH * 0.38);
        const rBot = Math.min(wingW * 0.33, wingH * 0.33);
        const tx = wingW * 0.52, ty = wingH * 0.52;
        const bx = wingW * 0.46, by = wingH * 0.56;
        const targets = [
          { kind: 'circle', x: cx - tx * 1.06, y: cy - ty, r: rTop },
          { kind: 'circle', x: cx + tx * 1.06, y: cy - ty, r: rTop },
          { kind: 'circle', x: cx - bx * 1.06, y: cy + by, r: rBot },
          { kind: 'circle', x: cx + bx * 1.06, y: cy + by, r: rBot }
        ];
        return { targets, minNeed: 3, fullNeed: 4, S };
      }
    }
  ];
  const SCENE_MAP = {};
  SCENES.forEach(s => { SCENE_MAP[s.id] = s; });

  /* ---------- общая логика мазков ---------- */
  function canvasPoint(cv, e) {
    const r = cv.getBoundingClientRect();
    return [
      (e.clientX - r.left) * (cv.width / (r.width || 1)),
      (e.clientY - r.top) * (cv.height / (r.height || 1))
    ];
  }

  /* ---------- ЭКРАН «МАСТЕРСКАЯ ХУДОЖНИКА» (3 вкладки) ---------- */
  function openStudio(ctx, opts = {}) {
    const { app, h, $, IC, go, backScreen, verFoot, speak, sfx, RATE, curProfile, setHero, store, chEl, CH, esc, trackEvent, registerAutoSave, saveActiveSession, clearActiveSession } = ctx;
    const p = curProfile();
    if (!p) return backScreen && backScreen();
    setHero('kolobok');
    if (trackEvent) trackEvent('drawing-studio', 'Мастерская художника');

    let tab = opts.tab || 'draw';
    let color = SWATCHES[0];
    let brushIdx = 1;
    let drawTool = 'brush'; // 'brush' | 'eraser' | 'stamp'
    let selectedStamp = { kind: 'hero', id: 'kolobok' };
    let colorTool = 'fill'; // 'fill' | 'brush'
    let colorPageId = opts.colorPageId || COLORING_PAGES[0].id;
    let rainbowHue = 0;
    let studioAlive = true;
    let tabSaveFn = null;
    let pendingDrawEdit = null, pendingColorEdit = null;

    function persistStudioMeta() {
      if (typeof saveActiveSession === 'function') {
        const lbl = tab === 'color' ? 'Раскраски' : (tab === 'gallery' ? 'Галерея' : 'Мастерская');
        saveActiveSession({ kind: 'studio', tab, colorPageId, title: lbl });
      }
    }

    // Прелоад SVG героев для быстрых штампов
    HERO_IDS.forEach(id => getHeroImg(id, CH));

    const el = h(`<div class="screen draw-screen">
      <div class="top">
        <button type="button" class="icon-btn" id="bk" aria-label="Назад">${IC.back}</button>
        <h1>Мастерская<small>Рисуй и раскрашивай</small></h1>
        <div class="pill draw-count-pill">${rp(ctx, '🖼️')} <span id="galCntTop">${countDrawings(p, store)}</span></div>
      </div>
      <div class="draw-tabs">
        <button type="button" class="d-tab" data-tab="draw">${rp(ctx, '🖌️')} Рисуй</button>
        <button type="button" class="d-tab" data-tab="color">${rp(ctx, '🖍️')} Раскраски</button>
        <button type="button" class="d-tab" data-tab="gallery">${rp(ctx, '🖼️')} Галерея</button>
      </div>
      <div class="draw-body" id="drawBody"></div>
    </div>`);
    app.appendChild(el);
    const body = $('#drawBody', el);

    function syncCounts() {
      const n = countDrawings(p, store);
      const a = $('#galCntTop', el), b = $('#galCntTab', el);
      if (a) a.textContent = n;
      if (b) b.textContent = n;
    }

    let tabCleanup = null;
    function setTab(next) {
      if (tabSaveFn && next !== tab) { try { tabSaveFn('switch'); } catch (e) {} }
      if (tabCleanup) { try { tabCleanup(); } catch (e) {} tabCleanup = null; }
      tabSaveFn = null;
      tab = next;
      persistStudioMeta();
      el.querySelectorAll('.d-tab').forEach(btn => btn.classList.toggle('on', btn.dataset.tab === tab));
      if (tab === 'draw') renderDrawTab();
      else if (tab === 'color') renderColorTab();
      else renderGalleryTab();
    }

    /* ---- ВКЛАДКА 1: СВОБОДНОЕ РИСОВАНИЕ (на весь экран) ---- */
    function renderDrawTab() {
      const swatchesHtml = SWATCHES.map(c =>
        `<button type="button" class="draw-swatch ${color === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Цвет"></button>`
      ).join('') + `<button type="button" class="draw-swatch rainbow ${color === 'rainbow' ? 'on' : ''}" data-c="rainbow" aria-label="Радуга">${rp(ctx, '🌈')}</button>`;
      const stampsHtml = HERO_IDS.map(id => {
        const active = drawTool === 'stamp' && selectedStamp.kind === 'hero' && selectedStamp.id === id;
        return `<button type="button" class="stamp-btn ${active ? 'on' : ''}" data-sk="hero" data-sid="${id}" aria-label="${esc(CH[id] ? CH[id].name : id)}">${CH[id] ? CH[id].svg : rp(ctx, '🙂')}</button>`;
      }).join('') + EMOJI_STAMPS.map(em => {
        const active = drawTool === 'stamp' && selectedStamp.kind === 'emoji' && selectedStamp.id === em;
        return `<button type="button" class="stamp-btn emoji ${active ? 'on' : ''}" data-sk="emoji" data-sid="${em}" aria-label="Наклейка ${em}">${rp(ctx, em)}</button>`;
      }).join('');

      body.innerHTML = `<div class="draw-pane">
        <div class="draw-board-wrap free-wrap">
          <div class="edit-pill" id="drawEditPill" hidden><span class="edit-pill-txt" id="drawEditTxt"></span><button type="button" class="edit-new-btn" id="editNewBtn">Новый лист</button></div>
          <canvas class="draw-cv free-cv" width="800" height="800"></canvas>
        </div>
        <div class="draw-controls">
          <div class="draw-palette">${swatchesHtml}</div>
          <div class="draw-tools">
            <div class="draw-tool-row">
              <button type="button" class="draw-tool-btn ${drawTool === 'brush' ? 'on' : ''}" data-t="brush">${rp(ctx, '🖌️')} Кисть</button>
              <button type="button" class="draw-tool-btn ${drawTool === 'eraser' ? 'on' : ''}" data-t="eraser">${rp(ctx, '🧽')} Ластик</button>
              <button type="button" class="draw-tool-btn ${drawTool === 'stamp' ? 'on' : ''}" data-t="stamp">${rp(ctx, '✨')} Наклейки</button>
            </div>
            <div class="draw-sub-row">
              <div class="draw-sizes">${BRUSH_SIZES.map((sz, i) => `<button type="button" class="sz-btn ${brushIdx === i ? 'on' : ''}" data-sz="${i}" aria-label="Толщина"><i style="width:${Math.min(26, sz + 2)}px;height:${Math.min(26, sz + 2)}px"></i></button>`).join('')}</div>
              <div class="draw-acts">
                <button type="button" class="draw-act-btn" id="dUndo" aria-label="Назад">${rp(ctx, '↩️')}</button>
                <button type="button" class="draw-act-btn" id="dClear" aria-label="Очистить">${rp(ctx, '🗑️')}</button>
                <button type="button" class="draw-act-btn save" id="dSave" aria-label="Сохранить">${rp(ctx, '💾')}</button>
              </div>
            </div>
          </div>
          <div class="draw-stamps ${drawTool === 'stamp' ? 'show' : ''}" id="stampRow">${stampsHtml}</div>
        </div>
      </div>`;

      const wrapEl = $('.draw-board-wrap', body);
      const editPill = $('#drawEditPill', body);
      const editTxt = $('#drawEditTxt', body);
      const cv = $('.draw-cv', body);
      const dc = cv.getContext('2d');
      let ops = [];
      let baseImg = null;
      let view = { s: 600, cx: 0, cy: 0 };
      const undo = [];
      let hasDrawn = false, dirtyGallery = false, drawAlive = true;
      let editingItem = null;
      let curStroke = null;
      const syncEditPill = () => {
        if (!editPill) return;
        if (editingItem) {
          editTxt.innerHTML = rp(ctx, '✏️') + ' ' + esc(editingItem.title);
          editPill.hidden = false;
        } else {
          editPill.hidden = true;
        }
      };

      const toCanvas = (wx, wy) => [
        cv.width / 2 + (wx - view.cx) * view.s,
        cv.height / 2 + (wy - view.cy) * view.s
      ];
      const toWorld = (x, y) => [
        view.cx + (x - cv.width / 2) / view.s,
        view.cy + (y - cv.height / 2) / view.s
      ];
      function computeBounds() {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        let has = false;
        const inc = (x0, y0, x1, y1) => {
          has = true;
          if (x0 < minX) minX = x0;
          if (x1 > maxX) maxX = x1;
          if (y0 < minY) minY = y0;
          if (y1 > maxY) maxY = y1;
        };
        if (baseImg && baseImg.img) {
          inc(-baseImg.worldW / 2, -baseImg.worldH / 2, baseImg.worldW / 2, baseImg.worldH / 2);
        }
        for (let i = 0; i < ops.length; i++) {
          const op = ops[i];
          if (op.kind === 'stroke' && op.tool !== 'eraser') {
            const pad = op.worldLw / 2;
            for (let j = 0; j < op.pts.length; j++) {
              const pt = op.pts[j];
              inc(pt[0] - pad, pt[1] - pad, pt[0] + pad, pt[1] + pad);
            }
          } else if (op.kind === 'stamp') {
            const hs = op.worldSize / 2;
            inc(op.wx - hs, op.wy - hs, op.wx + hs, op.wy + hs);
          }
        }
        return has ? { minX, maxX, minY, maxY } : null;
      }
      function computeView(W, H) {
        const natS = Math.min(W, H) || 600;
        const b = computeBounds();
        if (!b) return { s: natS, cx: 0, cy: 0 };
        const pad = 0.02;
        const bMinX = b.minX - pad, bMaxX = b.maxX + pad;
        const bMinY = b.minY - pad, bMaxY = b.maxY + pad;
        const halfW = W / (2 * natS), halfH = H / (2 * natS);
        if (bMinX >= -halfW && bMaxX <= halfW && bMinY >= -halfH && bMaxY <= halfH) {
          return { s: natS, cx: 0, cy: 0 };
        }
        const bw = Math.max(0.01, bMaxX - bMinX), bh = Math.max(0.01, bMaxY - bMinY);
        const s = Math.min(natS, W / bw, H / bh);
        const visHalfW = W / (2 * s), visHalfH = H / (2 * s);
        const cx = (bMinX < -visHalfW || bMaxX > visHalfW) ? (bMinX + bMaxX) / 2 : 0;
        const cy = (bMinY < -visHalfH || bMaxY > visHalfH) ? (bMinY + bMaxY) / 2 : 0;
        return { s, cx, cy };
      }
      function renderOp(op) {
        if (op.kind === 'stroke') {
          if (!op.pts.length) return;
          dc.save();
          dc.lineCap = 'round';
          dc.lineJoin = 'round';
          dc.lineWidth = op.worldLw * view.s;
          if (op.pts.length === 1) {
            const [x0, y0] = toCanvas(op.pts[0][0], op.pts[0][1]);
            dc.strokeStyle = op.tool === 'eraser' ? '#FFFFFF' : (op.color === 'rainbow' ? `hsl(${op.hue0}, 92%, 52%)` : op.color);
            dc.beginPath();
            dc.moveTo(x0, y0);
            dc.lineTo(x0 + 0.1, y0 + 0.1);
            dc.stroke();
          } else if (op.tool === 'brush' && op.color === 'rainbow') {
            let hue = op.hue0;
            for (let i = 1; i < op.pts.length; i++) {
              const p0 = op.pts[i - 1], p1 = op.pts[i];
              hue = (hue + Math.max(2, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 260)) % 360;
              const [x0, y0] = toCanvas(p0[0], p0[1]);
              const [x1, y1] = toCanvas(p1[0], p1[1]);
              dc.strokeStyle = `hsl(${hue}, 92%, 52%)`;
              dc.beginPath();
              dc.moveTo(x0, y0);
              dc.lineTo(x1, y1);
              dc.stroke();
            }
          } else {
            dc.strokeStyle = op.tool === 'eraser' ? '#FFFFFF' : op.color;
            dc.beginPath();
            const [x0, y0] = toCanvas(op.pts[0][0], op.pts[0][1]);
            dc.moveTo(x0, y0);
            for (let i = 1; i < op.pts.length; i++) {
              const [xi, yi] = toCanvas(op.pts[i][0], op.pts[i][1]);
              dc.lineTo(xi, yi);
            }
            dc.stroke();
          }
          dc.restore();
        } else if (op.kind === 'stamp') {
          const [sx, sy] = toCanvas(op.wx, op.wy);
          const stSize = op.worldSize * view.s;
          if (op.stampKind === 'hero') {
            const img = getHeroImg(op.id, CH);
            if (img && img.complete && img.naturalWidth > 0) {
              dc.drawImage(img, sx - stSize / 2, sy - stSize / 2, stSize, stSize);
            } else if (img) {
              getHeroImg(op.id, CH, () => {
                if (studioAlive && drawAlive) requestAnimationFrame(redrawAll);
              });
            }
          } else {
            dc.save();
            dc.font = `${Math.round(stSize * 0.78)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
            dc.textAlign = 'center';
            dc.textBaseline = 'middle';
            dc.fillText(op.id, sx, sy);
            dc.restore();
          }
        }
      }
      function redrawAll() {
        dc.fillStyle = '#FFFFFF';
        dc.fillRect(0, 0, cv.width, cv.height);
        if (baseImg && baseImg.img) {
          const [bx, by] = toCanvas(-baseImg.worldW / 2, -baseImg.worldH / 2);
          dc.drawImage(baseImg.img, bx, by, baseImg.worldW * view.s, baseImg.worldH * view.s);
        }
        for (let i = 0; i < ops.length; i++) renderOp(ops[i]);
      }

      function fitCanvas(preserve) {
        const r = wrapEl.getBoundingClientRect();
        if (r.width < 40 || r.height < 40) return;
        const scale = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
        const newW = Math.max(320, Math.round(r.width * scale));
        const newH = Math.max(240, Math.round(r.height * scale));
        if (preserve && Math.abs(newW - cv.width) <= 4 && Math.abs(newH - cv.height) <= 4) return;
        cv.width = newW; cv.height = newH;
        view = computeView(newW, newH);
        redrawAll();
      }
      fitCanvas(false);
      const paintRestored = img => {
        const natS = Math.min(cv.width, cv.height) || 600;
        const s0 = Math.min(cv.width / img.width, cv.height / img.height);
        baseImg = {
          img,
          worldW: (img.width * s0) / natS,
          worldH: (img.height * s0) / natS
        };
        view = computeView(cv.width, cv.height);
        redrawAll();
      };
      if (pendingDrawEdit) {
        const ed = pendingDrawEdit;
        pendingDrawEdit = null;
        editingItem = { id: ed.id, title: ed.title || 'Мой рисунок' };
        hasDrawn = true;
        dirtyGallery = false;
        syncEditPill();
        restoreImageToCanvas(ed.img, img => {
          paintRestored(img);
          const dataUrl = canvasToDraft(cv, 'image/jpeg', 560);
          if (dataUrl) saveDraft('draw', { img: dataUrl, editId: editingItem.id, editTitle: editingItem.title }, p, store);
        }, () => studioAlive && drawAlive);
      } else {
        const savedDraft = loadDraft('draw', p, store);
        if (savedDraft && savedDraft.img) {
          hasDrawn = true;
          if (savedDraft.editId) {
            editingItem = { id: savedDraft.editId, title: savedDraft.editTitle || 'Мой рисунок' };
          }
          syncEditPill();
          restoreImageToCanvas(savedDraft.img, paintRestored, () => studioAlive && drawAlive);
        }
      }
      const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => fitCanvas(true)) : null;
      if (ro) ro.observe(wrapEl);
      const onWinResize = () => fitCanvas(true);
      window.addEventListener('resize', onWinResize);
      tabSaveFn = reason => {
        if (!hasDrawn) return null;
        const dataUrl = canvasToDraft(cv, 'image/jpeg', 560);
        if (dataUrl) {
          saveDraft('draw', {
            img: dataUrl,
            editId: editingItem ? editingItem.id : null,
            editTitle: editingItem ? editingItem.title : ''
          }, p, store);
        }
        if (reason === 'break' && dirtyGallery) {
          const ttl = editingItem ? editingItem.title : 'Мой рисунок (авто)';
          const saved = saveDrawing(cv, ttl, p, store, null, {
            kind: 'draw',
            replaceId: editingItem ? editingItem.id : null
          });
          if (saved) {
            editingItem = { id: saved.id, title: cleanAutoTitle(saved.title) || 'Мой рисунок' };
            syncEditPill();
            dirtyGallery = false;
            syncCounts();
            return { savedDrawing: true, label: 'Мастерская' };
          }
        }
        return null;
      };
      tabCleanup = () => {
        drawAlive = false;
        if (ro) ro.disconnect();
        window.removeEventListener('resize', onWinResize);
      };

      const pushUndo = () => {
        undo.push({
          ops: ops.slice(),
          baseImg,
          editingItem: editingItem ? Object.assign({}, editingItem) : null,
          hasDrawn,
          dirtyGallery
        });
        if (undo.length > MAX_UNDO) undo.shift();
      };
      const doUndo = () => {
        if (!undo.length) return;
        const snap = undo.pop();
        curStroke = null;
        ops = snap.ops;
        baseImg = snap.baseImg;
        editingItem = snap.editingItem;
        hasDrawn = snap.hasDrawn;
        dirtyGallery = snap.dirtyGallery;
        view = computeView(cv.width, cv.height);
        redrawAll();
        syncEditPill();
        if (sfx && sfx.tap) sfx.tap();
      };

      let activeId = null;
      const drawLiveSeg = (op, wx0, wy0, wx1, wy1) => {
        dc.save();
        dc.lineCap = 'round';
        dc.lineJoin = 'round';
        dc.lineWidth = op.worldLw * view.s;
        if (op.tool === 'eraser') {
          dc.strokeStyle = '#FFFFFF';
        } else if (op.color === 'rainbow') {
          rainbowHue = (rainbowHue + Math.max(2, Math.hypot(wx1 - wx0, wy1 - wy0) * 260)) % 360;
          dc.strokeStyle = `hsl(${rainbowHue}, 92%, 52%)`;
        } else {
          dc.strokeStyle = op.color;
        }
        const [x0, y0] = toCanvas(wx0, wy0);
        const [x1, y1] = toCanvas(wx1, wy1);
        dc.beginPath();
        dc.moveTo(x0, y0);
        dc.lineTo(x1 === x0 && y1 === y0 ? x1 + 0.1 : x1, y1 === y0 && x1 === x0 ? y1 + 0.1 : y1);
        dc.stroke();
        dc.restore();
      };

      const placeStamp = (x, y) => {
        pushUndo();
        const [wx, wy] = toWorld(x, y);
        const worldSize = Math.round(Math.min(cv.width, cv.height) * 0.17) / view.s;
        const op = { kind: 'stamp', stampKind: selectedStamp.kind, id: selectedStamp.id, wx, wy, worldSize };
        ops.push(op);
        renderOp(op);
        hasDrawn = true;
        dirtyGallery = true;
        if (sfx && sfx.tap) sfx.tap();
      };

      cv.addEventListener('pointerdown', e => {
        if (activeId !== null || (e.button && e.button !== 0)) return;
        const [x, y] = canvasPoint(cv, e);
        if (drawTool === 'stamp') {
          placeStamp(x, y);
          return;
        }
        activeId = e.pointerId;
        try { cv.setPointerCapture(e.pointerId); } catch (err) {}
        pushUndo();
        const [wx, wy] = toWorld(x, y);
        const k = Math.min(cv.width, cv.height) / 600;
        const worldLw = ((drawTool === 'eraser' ? BRUSH_SIZES[brushIdx] * 2.0 : BRUSH_SIZES[brushIdx]) * k) / view.s;
        curStroke = { kind: 'stroke', tool: drawTool, color, hue0: rainbowHue, worldLw, pts: [[wx, wy]] };
        ops.push(curStroke);
        drawLiveSeg(curStroke, wx, wy, wx, wy);
        hasDrawn = true;
        dirtyGallery = true;
      });
      cv.addEventListener('pointermove', e => {
        if (activeId !== e.pointerId || !curStroke) return;
        const [x, y] = canvasPoint(cv, e);
        const [wx, wy] = toWorld(x, y);
        const prev = curStroke.pts[curStroke.pts.length - 1];
        if (Math.hypot(wx - prev[0], wy - prev[1]) < 0.002) return;
        curStroke.pts.push([wx, wy]);
        drawLiveSeg(curStroke, prev[0], prev[1], wx, wy);
        hasDrawn = true;
        dirtyGallery = true;
      });
      const endPtr = e => {
        if (activeId === e.pointerId) {
          activeId = null;
          curStroke = null;
        }
      };
      cv.addEventListener('pointerup', endPtr);
      cv.addEventListener('pointercancel', endPtr);
      cv.addEventListener('lostpointercapture', endPtr);

      body.querySelectorAll('.draw-swatch').forEach(b => b.onclick = () => {
        color = b.dataset.c;
        if (drawTool !== 'brush') {
          drawTool = 'brush';
          body.querySelectorAll('.draw-tool-btn').forEach(t => t.classList.toggle('on', t.dataset.t === 'brush'));
          $('#stampRow', body).classList.remove('show');
        }
        body.querySelectorAll('.draw-swatch').forEach(s => s.classList.toggle('on', s.dataset.c === color));
        if (sfx && sfx.tap) sfx.tap();
      });
      body.querySelectorAll('.draw-tool-btn').forEach(b => b.onclick = () => {
        drawTool = b.dataset.t;
        body.querySelectorAll('.draw-tool-btn').forEach(t => t.classList.toggle('on', t.dataset.t === drawTool));
        $('#stampRow', body).classList.toggle('show', drawTool === 'stamp');
        if (sfx && sfx.tap) sfx.tap();
      });
      body.querySelectorAll('.sz-btn').forEach(b => b.onclick = () => {
        brushIdx = +b.dataset.sz;
        body.querySelectorAll('.sz-btn').forEach(s => s.classList.toggle('on', +s.dataset.sz === brushIdx));
        if (sfx && sfx.tap) sfx.tap();
      });
      body.querySelectorAll('.stamp-btn').forEach(b => b.onclick = () => {
        selectedStamp = { kind: b.dataset.sk, id: b.dataset.sid };
        drawTool = 'stamp';
        body.querySelectorAll('.draw-tool-btn').forEach(t => t.classList.toggle('on', t.dataset.t === 'stamp'));
        body.querySelectorAll('.stamp-btn').forEach(s => s.classList.toggle('on', s.dataset.sk === selectedStamp.kind && s.dataset.sid === selectedStamp.id));
        if (sfx && sfx.tap) sfx.tap();
      });
      $('#editNewBtn', body).onclick = () => {
        pushUndo();
        curStroke = null;
        ops = [];
        baseImg = null;
        editingItem = null;
        hasDrawn = false;
        dirtyGallery = false;
        clearDraft('draw', p, store);
        view = computeView(cv.width, cv.height);
        redrawAll();
        syncEditPill();
        if (sfx && sfx.tap) sfx.tap();
        showToast(el, 'Чистый лист готов! ✨');
      };
      $('#dUndo', body).onclick = doUndo;
      $('#dClear', body).onclick = () => {
        pushUndo();
        curStroke = null;
        ops = [];
        baseImg = null;
        editingItem = null;
        hasDrawn = false;
        dirtyGallery = false;
        clearDraft('draw', p, store);
        view = computeView(cv.width, cv.height);
        redrawAll();
        syncEditPill();
        if (sfx && sfx.tap) sfx.tap();
        showToast(el, 'Лист очищен — ↩️ вернёт назад!');
      };
      $('#dSave', body).onclick = () => {
        const wasEdit = !!editingItem;
        const ttl = editingItem ? editingItem.title : 'Мой рисунок';
        const saved = saveDrawing(cv, ttl, p, store, sfx, {
          kind: 'draw',
          replaceId: editingItem ? editingItem.id : null
        });
        if (saved) {
          editingItem = { id: saved.id, title: cleanAutoTitle(saved.title) || 'Мой рисунок' };
          syncEditPill();
          dirtyGallery = false;
          syncCounts();
          showToast(el, wasEdit ? 'Обновлено в галерее! 💾' : 'Сохранено в галерею! 🖼️');
        }
      };
    }

    /* ---- ВКЛАДКА 2: ЖИВЫЕ РАСКРАСКИ (крупные 1:1) ---- */
    function renderColorTab() {
      const swatchesHtml = SWATCHES.map(c =>
        `<button type="button" class="draw-swatch ${color === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Цвет"></button>`
      ).join('') + `<button type="button" class="draw-swatch rainbow ${color === 'rainbow' ? 'on' : ''}" data-c="rainbow" aria-label="Радуга">${rp(ctx, '🌈')}</button>`;
      const stripHtml = COLORING_PAGES.map(pg =>
        `<button type="button" class="color-card ${colorPageId === pg.id ? 'on' : ''}" data-pg="${pg.id}"><span>${pg.hero ? chEl(pg.hero, 'col-hero-ic') : rp(ctx, pg.emoji)}</span><small>${pg.name}</small></button>`
      ).join('');

      body.innerHTML = `<div class="draw-pane">
        <div class="color-strip">${stripHtml}</div>
        <div class="draw-board-wrap">
          <div class="edit-pill" id="colEditPill" hidden><span class="edit-pill-txt" id="colEditTxt"></span><button type="button" class="edit-new-btn" id="cEditNewBtn">Заново</button></div>
          <canvas class="draw-cv color-cv" width="${COL_W}" height="${COL_H}"></canvas>
        </div>
        <div class="draw-controls">
          <div class="draw-palette">${swatchesHtml}</div>
          <div class="draw-tools">
            <div class="draw-tool-row">
              <button type="button" class="draw-tool-btn ${colorTool === 'fill' ? 'on' : ''}" data-ct="fill">${rp(ctx, '🪣')} Заливка</button>
              <button type="button" class="draw-tool-btn ${colorTool === 'brush' ? 'on' : ''}" data-ct="brush">${rp(ctx, '🖌️')} Кисть</button>
            </div>
            <div class="draw-sub-row">
              <div class="draw-sizes">${BRUSH_SIZES.map((sz, i) => `<button type="button" class="sz-btn ${brushIdx === i ? 'on' : ''}" data-sz="${i}" aria-label="Толщина"><i style="width:${Math.min(26, sz + 2)}px;height:${Math.min(26, sz + 2)}px"></i></button>`).join('')}</div>
              <div class="draw-acts">
                <button type="button" class="draw-act-btn" id="cUndo" aria-label="Назад">${rp(ctx, '↩️')}</button>
                <button type="button" class="draw-act-btn" id="cClear" aria-label="Заново">${rp(ctx, '🗑️')}</button>
                <button type="button" class="draw-act-btn save" id="cSave" aria-label="Сохранить">${rp(ctx, '💾')}</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;

      const cv = $('.draw-cv', body);
      const colEditPill = $('#colEditPill', body);
      const colEditTxt = $('#colEditTxt', body);
      const vctx = cv.getContext('2d');
      const paintCv = document.createElement('canvas');
      paintCv.width = COL_W; paintCv.height = COL_H;
      const pctx = paintCv.getContext('2d');
      const tmpCv = document.createElement('canvas');
      tmpCv.width = COL_W; tmpCv.height = COL_H;
      const tctx = tmpCv.getContext('2d');
      const lineCv = document.createElement('canvas');
      lineCv.width = COL_W; lineCv.height = COL_H;
      const lctx = lineCv.getContext('2d');

      let page = null, built = null, undo = [];
      let dirty = false, dirtyGallery = false, colAlive = true;
      let editingItem = null;
      const syncEditPill = () => {
        if (!colEditPill) return;
        if (editingItem) {
          colEditTxt.innerHTML = rp(ctx, '✏️') + ' ' + esc(editingItem.title);
          colEditPill.hidden = false;
        } else {
          colEditPill.hidden = true;
        }
      };

      function composite() {
        vctx.clearRect(0, 0, COL_W, COL_H);
        vctx.fillStyle = '#FFFFFF';
        vctx.fillRect(0, 0, COL_W, COL_H);
        vctx.drawImage(paintCv, 0, 0);
        vctx.drawImage(lineCv, 0, 0);
      }
      function fillDefaults() {
        pctx.fillStyle = '#FFFFFF';
        pctx.fillRect(0, 0, COL_W, COL_H);
        built.regions.forEach(r => {
          pctx.save();
          pctx.fillStyle = r.initFill || '#FFFFFF';
          pctx.fill(r.path);
          pctx.restore();
        });
      }
      function loadPage(id) {
        colorPageId = id;
        page = COLORING_PAGES.find(x => x.id === id) || COLORING_PAGES[0];
        built = page.build();
        lctx.clearRect(0, 0, COL_W, COL_H);
        if (built && built.drawDecor) built.drawDecor(lctx);
        undo = [];
        dirty = false;
        dirtyGallery = false;
        fillDefaults();
        composite();
        persistStudioMeta();
        body.querySelectorAll('.color-card').forEach(btn => btn.classList.toggle('on', btn.dataset.pg === page.id));
      }
      function pushUndo() {
        try {
          undo.push({
            img: pctx.getImageData(0, 0, COL_W, COL_H),
            dirty,
            dirtyGallery,
            editingItem: editingItem ? { id: editingItem.id, title: editingItem.title } : null
          });
          if (undo.length > MAX_UNDO) undo.shift();
        } catch (e) {}
      }
      function hitRegion(x, y) {
        if (!built) return null;
        for (let i = built.regions.length - 1; i >= 0; i--) {
          if (pctx.isPointInPath(built.regions[i].path, x, y)) return { reg: built.regions[i], idx: i };
        }
        return null;
      }
      function punchHigher(ctx2, idx) {
        if (!built || idx >= built.regions.length - 1) return;
        ctx2.save();
        ctx2.globalCompositeOperation = 'destination-out';
        ctx2.fillStyle = '#000';
        for (let j = idx + 1; j < built.regions.length; j++) {
          ctx2.fill(built.regions[j].path);
        }
        ctx2.restore();
      }

      if (pendingColorEdit) {
        const ed = pendingColorEdit;
        pendingColorEdit = null;
        colorPageId = ed.pageId || colorPageId;
        loadPage(colorPageId);
        editingItem = { id: ed.id, title: ed.title || ('Раскраска: ' + page.name) };
        dirty = true;
        dirtyGallery = false;
        syncEditPill();
        restoreImageToCanvas(ed.paintImg, img => {
          pctx.clearRect(0, 0, COL_W, COL_H);
          pctx.drawImage(img, 0, 0, COL_W, COL_H);
          composite();
          const dataUrl = canvasToDraft(paintCv, 'image/png', 560);
          if (dataUrl) saveDraft('color', { pageId: page.id, img: dataUrl, editId: editingItem.id, editTitle: editingItem.title }, p, store);
        }, () => studioAlive && colAlive);
      } else {
        const colDraft = loadDraft('color', p, store);
        if (colDraft && colDraft.pageId && (!opts.colorPageId || colDraft.pageId === opts.colorPageId)) {
          colorPageId = colDraft.pageId;
        }
        loadPage(colorPageId);
        if (colDraft && colDraft.img && colDraft.pageId === colorPageId) {
          dirty = true;
          if (colDraft.editId) {
            editingItem = { id: colDraft.editId, title: colDraft.editTitle || ('Раскраска: ' + page.name) };
          }
          syncEditPill();
          restoreImageToCanvas(colDraft.img, img => {
            pctx.clearRect(0, 0, COL_W, COL_H);
            pctx.drawImage(img, 0, 0, COL_W, COL_H);
            composite();
          }, () => studioAlive && colAlive);
        }
      }
      tabSaveFn = reason => {
        if (!dirty || !page) return null;
        const paintUrl = canvasToDraft(paintCv, 'image/png', 560);
        if (paintUrl) {
          saveDraft('color', {
            pageId: page.id,
            img: paintUrl,
            editId: editingItem ? editingItem.id : null,
            editTitle: editingItem ? editingItem.title : ''
          }, p, store);
        }
        if (reason === 'break' && dirtyGallery) {
          const ttl = editingItem ? editingItem.title : ('Раскраска: ' + page.name + ' (авто)');
          const saved = saveDrawing(cv, ttl, p, store, null, {
            kind: 'color',
            pageId: page.id,
            paintImg: paintUrl,
            replaceId: editingItem ? editingItem.id : null
          });
          if (saved) {
            editingItem = { id: saved.id, title: cleanAutoTitle(saved.title) || ('Раскраска: ' + page.name) };
            syncEditPill();
            dirtyGallery = false;
            syncCounts();
            return { savedDrawing: true, label: 'Раскраска: ' + page.name };
          }
        }
        return null;
      };
      tabCleanup = () => { colAlive = false; };

      let activeId = null, activeRegion = null, lastX = 0, lastY = 0;
      function paintStrokeClipped(x0, y0, x1, y1, hit) {
        tctx.clearRect(0, 0, COL_W, COL_H);
        tctx.save();
        tctx.clip(hit.reg.path);
        tctx.lineCap = 'round';
        tctx.lineJoin = 'round';
        tctx.lineWidth = BRUSH_SIZES[brushIdx] * 1.4;
        if (color === 'rainbow') {
          rainbowHue = (rainbowHue + Math.max(2, Math.hypot(x1 - x0, y1 - y0) * 0.45)) % 360;
          tctx.strokeStyle = `hsl(${rainbowHue}, 92%, 52%)`;
        } else {
          tctx.strokeStyle = color;
        }
        tctx.beginPath();
        tctx.moveTo(x0, y0);
        tctx.lineTo(x1, y1);
        tctx.stroke();
        tctx.restore();
        punchHigher(tctx, hit.idx);
        pctx.drawImage(tmpCv, 0, 0);
        dirty = true;
        dirtyGallery = true;
      }

      cv.addEventListener('pointerdown', e => {
        if (activeId !== null || (e.button && e.button !== 0)) return;
        const [x, y] = canvasPoint(cv, e);
        const hit = hitRegion(x, y);
        if (!hit) return;
        if (colorTool === 'fill') {
          pushUndo();
          tctx.clearRect(0, 0, COL_W, COL_H);
          tctx.save();
          tctx.clip(hit.reg.path);
          if (color === 'rainbow') {
            const g = tctx.createLinearGradient(0, 0, COL_W, COL_H);
            g.addColorStop(0, '#FF4D5E');
            g.addColorStop(0.25, '#FFB800');
            g.addColorStop(0.5, '#22C55E');
            g.addColorStop(0.75, '#2596FF');
            g.addColorStop(1, '#9333EA');
            tctx.fillStyle = g;
          } else {
            tctx.fillStyle = color;
          }
          tctx.fillRect(0, 0, COL_W, COL_H);
          tctx.restore();
          punchHigher(tctx, hit.idx);
          pctx.drawImage(tmpCv, 0, 0);
          dirty = true;
          dirtyGallery = true;
          composite();
          if (sfx && sfx.tap) sfx.tap();
          return;
        }
        activeId = e.pointerId;
        activeRegion = hit;
        try { cv.setPointerCapture(e.pointerId); } catch (err) {}
        pushUndo();
        lastX = x; lastY = y;
        paintStrokeClipped(x, y, x + 0.1, y + 0.1, hit);
        composite();
      });
      cv.addEventListener('pointermove', e => {
        if (activeId !== e.pointerId || !activeRegion) return;
        const [x, y] = canvasPoint(cv, e);
        paintStrokeClipped(lastX, lastY, x, y, activeRegion);
        lastX = x; lastY = y;
        composite();
      });
      const endPtr = e => {
        if (activeId === e.pointerId) { activeId = null; activeRegion = null; }
      };
      cv.addEventListener('pointerup', endPtr);
      cv.addEventListener('pointercancel', endPtr);
      cv.addEventListener('lostpointercapture', endPtr);

      body.querySelectorAll('.color-card').forEach(btn => btn.onclick = () => {
        editingItem = null;
        syncEditPill();
        loadPage(btn.dataset.pg);
        if (sfx && sfx.tap) sfx.tap();
      });
      body.querySelectorAll('.draw-swatch').forEach(b => b.onclick = () => {
        color = b.dataset.c;
        body.querySelectorAll('.draw-swatch').forEach(s => s.classList.toggle('on', s.dataset.c === color));
        if (sfx && sfx.tap) sfx.tap();
      });
      body.querySelectorAll('.draw-tool-btn').forEach(b => b.onclick = () => {
        colorTool = b.dataset.ct;
        body.querySelectorAll('.draw-tool-btn').forEach(t => t.classList.toggle('on', t.dataset.ct === colorTool));
        if (sfx && sfx.tap) sfx.tap();
      });
      body.querySelectorAll('.sz-btn').forEach(b => b.onclick = () => {
        brushIdx = +b.dataset.sz;
        body.querySelectorAll('.sz-btn').forEach(s => s.classList.toggle('on', +s.dataset.sz === brushIdx));
        if (sfx && sfx.tap) sfx.tap();
      });
      $('#cEditNewBtn', body).onclick = () => {
        pushUndo();
        fillDefaults();
        editingItem = null;
        dirty = false;
        dirtyGallery = false;
        clearDraft('color', p, store);
        syncEditPill();
        composite();
        if (sfx && sfx.tap) sfx.tap();
        showToast(el, 'Чистая раскраска готова! ✨');
      };
      $('#cUndo', body).onclick = () => {
        if (!undo.length) return;
        const snap = undo.pop();
        if (snap && snap.img) {
          pctx.putImageData(snap.img, 0, 0);
          dirty = snap.dirty;
          dirtyGallery = snap.dirtyGallery;
          editingItem = snap.editingItem;
          syncEditPill();
        } else if (snap) {
          pctx.putImageData(snap, 0, 0);
        }
        composite();
        if (sfx && sfx.tap) sfx.tap();
      };
      $('#cClear', body).onclick = () => {
        pushUndo();
        fillDefaults();
        editingItem = null;
        dirty = false;
        dirtyGallery = false;
        clearDraft('color', p, store);
        syncEditPill();
        composite();
        if (sfx && sfx.tap) sfx.tap();
        showToast(el, 'Раскраска очищена — ↩️ вернёт!');
      };
      $('#cSave', body).onclick = () => {
        const wasEdit = !!editingItem;
        const ttl = editingItem ? editingItem.title : ('Раскраска: ' + page.name);
        const paintUrl = canvasToDraft(paintCv, 'image/png', 560);
        const saved = saveDrawing(cv, ttl, p, store, sfx, {
          kind: 'color',
          pageId: page.id,
          paintImg: paintUrl,
          replaceId: editingItem ? editingItem.id : null
        });
        if (saved) {
          editingItem = { id: saved.id, title: cleanAutoTitle(saved.title) || ('Раскраска: ' + page.name) };
          syncEditPill();
          dirtyGallery = false;
          syncCounts();
          showToast(el, wasEdit ? 'Обновлено в галерее! 💾' : 'Сохранено в галерею! 🖼️');
        }
      };
    }

    /* ---- ВКЛАДКА 3: ГАЛЕРЕЯ ---- */
    function renderGalleryTab() {
      const list = loadGallery(p, store);
      if (!list.length) {
        body.innerHTML = `<div class="gal-empty">
          ${chEl('kolobok')}
          <h2>Пока пусто!</h2>
          <p>Нарисуй картинку или раскраску и нажми ${rp(ctx, '💾')}, чтобы сохранить её сюда.</p>
          <button type="button" class="big-btn" id="goDrawBtn">${rp(ctx, '🖌️')} Начать рисовать</button>
        </div>`;
        $('#goDrawBtn', body).onclick = () => { if (sfx && sfx.tap) sfx.tap(); setTab('draw'); };
        return;
      }
      body.innerHTML = `<div class="gal-scroll"><div class="gal-grid">${list.map(it =>
        `<button type="button" class="gal-card" data-id="${esc(it.id)}">
          <img src="${it.img}" alt="${esc(it.title)}">
          <b>${esc(it.title)}</b>
          <small>${fmtDate(it.at)}</small>
        </button>`
      ).join('')}</div>${verFoot()}</div>`;

      body.querySelectorAll('.gal-card').forEach(btn => btn.onclick = () => {
        const item = list.find(x => x.id === btn.dataset.id);
        if (!item) return;
        if (sfx && sfx.tap) sfx.tap();
        openArtworkModal(item);
      });
    }

    function openArtworkModal(item) {
      const canDl = !window.AndroidApp;
      const ov = h(`<div class="overlay gal-ov">
        <div class="modal gal-modal">
          <img src="${item.img}" alt="${esc(item.title)}">
          <h3>${esc(item.title)}</h3>
          <small>${fmtDate(item.at)}</small>
          <button type="button" class="big-btn gal-edit" id="galEditBtn">${rp(ctx, '✏️')} Дорисовать</button>
          <div class="row gal-acts">
            ${canDl ? `<a class="big-btn ghost" download="${esc((item.title || 'risunok').replace(/[^\wа-яёА-ЯЁ0-9_-]+/g, '_'))}.jpg" href="${item.img}">${rp(ctx, '⬇️')} Скачать</a>` : ''}
            <button type="button" class="big-btn gal-del" id="galDelBtn">${rp(ctx, '🗑️')} Удалить</button>
          </div>
          <button type="button" class="big-btn ghost" id="galCloseBtn" style="margin-top:8px;width:100%">Закрыть</button>
        </div>
      </div>`);
      el.appendChild(ov);
      $('#galEditBtn', ov).onclick = () => {
        if (sfx && sfx.tap) sfx.tap();
        ov.remove();
        if (item.kind === 'color' && item.pageId && item.paintImg) {
          pendingColorEdit = {
            id: item.id,
            title: cleanAutoTitle(item.title) || 'Раскраска',
            pageId: item.pageId,
            paintImg: item.paintImg
          };
          setTab('color');
          showToast(el, 'Дорисовываем раскраску! 🖍️');
        } else {
          pendingDrawEdit = {
            id: item.id,
            title: cleanAutoTitle(item.title) || 'Мой рисунок',
            img: item.img
          };
          setTab('draw');
          showToast(el, 'Можно дорисовывать! 🖌️');
        }
      };
      let armed = false;
      const delBtn = $('#galDelBtn', ov);
      delBtn.onclick = () => {
        if (!armed) {
          armed = true;
          delBtn.textContent = 'Точно удалить?';
          delBtn.classList.add('armed');
          return;
        }
        const next = loadGallery(p, store).filter(x => x.id !== item.id);
        store.set(galleryKey(p), next);
        syncCounts();
        ov.remove();
        renderGalleryTab();
        if (sfx && sfx.tap) sfx.tap();
      };
      $('#galCloseBtn', ov).onclick = () => ov.remove();
      ov.onclick = e => { if (e.target === ov) ov.remove(); };
    }

    el.querySelectorAll('.d-tab').forEach(btn => btn.onclick = () => {
      if (sfx && sfx.tap) sfx.tap();
      setTab(btn.dataset.tab);
    });
    $('#bk', el).onclick = () => {
      if (tabSaveFn) { try { tabSaveFn('exit'); } catch (e) {} }
      if (tabCleanup) { try { tabCleanup(); } catch (e) {} tabCleanup = null; }
      if (typeof clearActiveSession === 'function') clearActiveSession();
      if (sfx && sfx.tap) sfx.tap();
      if (backScreen) backScreen();
    };
    if (typeof registerAutoSave === 'function') {
      registerAutoSave(reason => {
        persistStudioMeta();
        if (tabSaveFn) return tabSaveFn(reason);
        return null;
      });
    }
    setTab(tab);
    if (tab === 'draw' && speak) {
      setTimeout(() => { if (studioAlive) speak('Мастерская художника! Выбирай цвет и рисуй, что захочешь!', RATE.hint); }, 320);
    }
    return () => {
      studioAlive = false;
      if (tabCleanup) { try { tabCleanup(); } catch (e) {} tabCleanup = null; }
    };
  }

  /* ---------- проверка нарисованных объектов по пунктирному контуру (90%) и анти-каляка ---------- */
  const CONTOUR_BUCKETS = 40;
  const CONTOUR_DONE_RATIO = 0.90;

  function buildPolyEdges(pts, closed) {
    const edges = [];
    let totalPerim = 0;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const n = pts.length;
    const count = closed ? n : n - 1;
    for (let i = 0; i < n; i++) {
      const x = pts[i][0], y = pts[i][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    for (let i = 0; i < count; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len <= 1e-6) continue;
      edges.push({ x1: a[0], y1: a[1], ux: dx / len, uy: dy / len, len, startDist: totalPerim });
      totalPerim += len;
    }
    return { edges, totalPerim: Math.max(1, totalPerim), minX, minY, maxX, maxY };
  }

  function evaluateFinishDraw(drawCv, scene) {
    const W = drawCv.width, H = drawCv.height;
    const spec = (scene && scene.getTargets) ? scene.getTargets(W, H) : null;
    if (!spec || !spec.targets || !spec.targets.length || !W || !H) {
      return { status: 'ok', doneFlags: [], coverages: [], doneCount: 0, totalCount: 0, minNeed: 0, fullNeed: 0, inRatio: 1, qualityPen: 0, targets: [], S: Math.min(W, H) };
    }
    const { targets, minNeed, fullNeed, S } = spec;
    let data;
    try {
      data = drawCv.getContext('2d').getImageData(0, 0, W, H).data;
    } catch (e) {
      return { status: 'ok', doneFlags: targets.map(() => true), coverages: targets.map(() => 1), doneCount: targets.length, totalCount: targets.length, minNeed, fullNeed, inRatio: 1, qualityPen: 0, targets, S };
    }
    const step = Math.max(3, Math.round(Math.min(W, H) / 160));
    const states = targets.map(t => {
      if (t.kind === 'circle') {
        const ringTol = Math.min(t.r * 0.34, Math.max(12, S * 0.042));
        const rMin = Math.max(0, t.r - ringTol);
        const rMax = t.r + ringTol;
        const rAllow = t.r * 1.45;
        return {
          t,
          rMin2: rMin * rMin,
          rMax2: rMax * rMax,
          rAllow2: rAllow * rAllow,
          buckets: new Uint8Array(CONTOUR_BUCKETS)
        };
      }
      if (t.kind === 'seg') {
        const dx = t.x2 - t.x1, dy = t.y2 - t.y1;
        const len = Math.max(1, Math.hypot(dx, dy));
        return {
          t, len, ux: dx / len, uy: dy / len,
          hitTol: Math.max(12, S * 0.048),
          allowTol: Math.max(18, S * 0.095),
          buckets: new Uint8Array(CONTOUR_BUCKETS)
        };
      }
      if (t.kind === 'star') {
        const spikes = t.spikes || 5;
        const rIn = t.rIn || t.r * 0.46;
        const verts = [];
        for (let i = 0; i < spikes * 2; i++) {
          const rad = i % 2 === 0 ? t.r : rIn;
          const a = -Math.PI / 2 + (i * Math.PI) / spikes;
          verts.push([t.x + Math.cos(a) * rad, t.y + Math.sin(a) * rad]);
        }
        const poly = buildPolyEdges(verts, true);
        const edgeTol = Math.min(t.r * 0.18, Math.max(11, S * 0.030));
        const rAllow = t.r * 1.38;
        return {
          t, poly, edgeTol,
          rAllow2: rAllow * rAllow,
          buckets: new Uint8Array(CONTOUR_BUCKETS)
        };
      }
      // rect
      const poly = buildPolyEdges([
        [t.x, t.y],
        [t.x + t.w, t.y],
        [t.x + t.w, t.y + t.h],
        [t.x, t.y + t.h]
      ], true);
      const edgeTol = Math.min(Math.min(t.w, t.h) * 0.25, Math.max(12, S * 0.042));
      const padA = S * 0.06;
      return {
        t, poly, edgeTol,
        ax0: t.x - padA, ay0: t.y - padA, ax1: t.x + t.w + padA, ay1: t.y + t.h + padA,
        buckets: new Uint8Array(CONTOUR_BUCKETS)
      };
    });

    function markClosestPolyEdge(st, x, y) {
      const poly = st.poly;
      const tol = st.edgeTol;
      if (x < poly.minX - tol || x > poly.maxX + tol || y < poly.minY - tol || y > poly.maxY + tol) return;
      const edges = poly.edges;
      let bestPerp = tol + 1;
      let bestDist = -1;
      for (let ei = 0; ei < edges.length; ei++) {
        const e = edges[ei];
        const rx = x - e.x1, ry = y - e.y1;
        const proj = rx * e.ux + ry * e.uy;
        const t = Math.max(0, Math.min(e.len, proj));
        const dx = rx - e.ux * t, dy = ry - e.uy * t;
        const dist = Math.hypot(dx, dy);
        if (dist <= tol && dist < bestPerp) {
          bestPerp = dist;
          bestDist = e.startDist + t;
        }
      }
      if (bestDist >= 0) {
        st.buckets[Math.min(CONTOUR_BUCKETS - 1, Math.floor((bestDist / poly.totalPerim) * CONTOUR_BUCKETS))] = 1;
      }
    }

    const TWO_PI = Math.PI * 2;
    let totalPainted = 0, inZonePainted = 0;
    for (let y = 0; y < H; y += step) {
      const rowOff = y * W * 4;
      for (let x = 0; x < W; x += step) {
        if (data[rowOff + x * 4 + 3] <= 20) continue;
        totalPainted++;
        let inAny = false;

        for (let i = 0; i < states.length; i++) {
          const st = states[i];
          const t = st.t;
          if (t.kind === 'circle') {
            const dx = x - t.x, dy = y - t.y;
            const d2 = dx * dx + dy * dy;
            if (d2 <= st.rAllow2) {
              inAny = true;
              if (d2 >= st.rMin2 && d2 <= st.rMax2) {
                let ang = Math.atan2(dy, dx);
                if (ang < 0) ang += TWO_PI;
                st.buckets[Math.min(CONTOUR_BUCKETS - 1, Math.floor((ang / TWO_PI) * CONTOUR_BUCKETS))] = 1;
              }
            }
          } else if (t.kind === 'seg') {
            const rx = x - t.x1, ry = y - t.y1;
            const proj = rx * st.ux + ry * st.uy;
            if (proj >= -0.08 * st.len && proj <= 1.08 * st.len) {
              const perp = Math.abs(rx * st.uy - ry * st.ux);
              if (perp <= st.allowTol) {
                inAny = true;
                if (proj >= -0.02 * st.len && proj <= 1.02 * st.len && perp <= st.hitTol) {
                  const u = Math.max(0, Math.min(0.999999, proj / st.len));
                  st.buckets[Math.floor(u * CONTOUR_BUCKETS)] = 1;
                }
              }
            }
          } else if (t.kind === 'star') {
            const dx = x - t.x, dy = y - t.y;
            if (dx * dx + dy * dy <= st.rAllow2) {
              inAny = true;
              markClosestPolyEdge(st, x, y);
            }
          } else {
            // rect
            if (x >= st.ax0 && x <= st.ax1 && y >= st.ay0 && y <= st.ay1) {
              inAny = true;
              markClosestPolyEdge(st, x, y);
            }
          }
        }
        if (inAny) inZonePainted++;
      }
    }

    const coverages = states.map(st => {
      let cnt = 0;
      for (let b = 0; b < CONTOUR_BUCKETS; b++) cnt += st.buckets[b];
      return cnt / CONTOUR_BUCKETS;
    });
    const doneFlags = coverages.map(cov => cov >= CONTOUR_DONE_RATIO);

    let doneCount = 0;
    for (let i = 0; i < doneFlags.length; i++) if (doneFlags[i]) doneCount++;
    const inRatio = totalPainted > 0 ? inZonePainted / totalPainted : 0;

    let status;
    if (totalPainted < 10) {
      status = 'empty';
    } else if (doneCount < minNeed) {
      status = (inRatio < 0.42 && totalPainted > 35) ? 'messy' : 'incomplete';
    } else if (inRatio < 0.45) {
      status = 'messy';
    } else {
      status = 'ok';
    }
    const qualityPen = (status === 'ok' && doneCount >= fullNeed && inRatio >= 0.60) ? 0 : 1;
    return { status, doneFlags, coverages, doneCount, totalCount: targets.length, minNeed, fullNeed, inRatio, qualityPen, targets, S };
  }

  const FD_PRAISES = [
    { text: 'Какая красота! Ты настоящий художник!', speak: 'Какая красота! Ты настоящий художник!' },
    { text: 'Великолепно! Какой яркий рисунок!', speak: 'Великолепно!' },
    { text: 'Здорово! Настоящий шедевр!', speak: 'Здорово!' },
    { text: 'Супер! Картинка ожила!', speak: 'Супер!' },
    { text: 'Молодец! Как аккуратно и красиво!', speak: 'Молодец!' },
    { text: 'Ты умница! Чудесная работа!', speak: 'Ты умница!' },
    { text: 'Умница! Прямо как в сказке!', speak: 'Умница!' }
  ];
  let fdPraiseBag = [];
  let lastFdPraise = '';
  function nextFdPraise() {
    if (!fdPraiseBag.length) {
      fdPraiseBag = FD_PRAISES.slice();
      for (let i = fdPraiseBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = fdPraiseBag[i];
        fdPraiseBag[i] = fdPraiseBag[j];
        fdPraiseBag[j] = tmp;
      }
      if (fdPraiseBag.length > 1 && fdPraiseBag[fdPraiseBag.length - 1].text === lastFdPraise) {
        const tmp = fdPraiseBag[0];
        fdPraiseBag[0] = fdPraiseBag[fdPraiseBag.length - 1];
        fdPraiseBag[fdPraiseBag.length - 1] = tmp;
      }
    }
    const pick = fdPraiseBag.pop();
    lastFdPraise = pick.text;
    return pick;
  }

  /* ---------- УРОК «ДОРИСУЙ КАРТИНКУ» (встроен в тропинку motor, на весь экран) ---------- */
  function runFinishDraw(stage, L, api, ctx) {
    const { curProfile, store, sfx, RATE, h } = ctx;
    const p = curProfile();
    const ids = (Array.isArray(L.scenes) && L.scenes.length) ? L.scenes : ['sun', 'cloud'];
    const scenes = ids.map(id => SCENE_MAP[id]).filter(Boolean);
    if (!scenes.length) scenes.push(SCENES[0]);

    const lessonEl = stage.closest ? stage.closest('.lesson') : null;
    if (lessonEl) lessonEl.classList.add('lesson-draw');

    const wrap = h(`<div class="fd-wrap">
      <div class="fd-board">
        <div class="fd-pill" id="fdLbl"></div>
        <canvas class="fd-cv" width="800" height="800"></canvas>
      </div>
      <div class="fd-bar draw-controls">
        <div class="draw-palette fd-colors">${FD_SWATCHES.map(c => `<button type="button" class="draw-swatch" data-c="${c}" style="background:${c}" aria-label="Цвет"></button>`).join('')}</div>
        <div class="fd-tools">
          <div class="draw-sub-row fd-sub-row">
            <div class="draw-sizes">
              <button type="button" class="sz-btn on" data-fbs="0" aria-label="Тонкая кисть"><i style="width:11px;height:11px"></i></button>
              <button type="button" class="sz-btn" data-fbs="1" aria-label="Толстая кисть"><i style="width:22px;height:22px"></i></button>
            </div>
            <div class="draw-acts">
              <button type="button" class="draw-act-btn" id="fdUndo" aria-label="Назад">${rp(ctx, '↩️')}</button>
              <button type="button" class="draw-act-btn" id="fdClear" aria-label="Очистить">${rp(ctx, '🗑️')}</button>
              <button type="button" class="draw-act-btn save" id="fdSave" aria-label="Сохранить">${rp(ctx, '💾')}</button>
            </div>
          </div>
          <button type="button" class="fd-done" id="fdDone">Готово! ${rp(ctx, '✨')}</button>
        </div>
      </div>
    </div>`);
    stage.appendChild(wrap);

    const board = wrap.querySelector('.fd-board');
    const lbl = wrap.querySelector('#fdLbl');
    const cv = wrap.querySelector('.fd-cv');
    const vctx = cv.getContext('2d');
    const drawCv = document.createElement('canvas');
    drawCv.width = 800; drawCv.height = 800;
    const dctx = drawCv.getContext('2d');

    const doneBtn = wrap.querySelector('#fdDone');
    const clearBtn = wrap.querySelector('#fdClear');
    let si = Math.min(scenes.length - 1, Math.max(0, Number(api.resumeStep) || 0)), scene = scenes[si], curColor = FD_SWATCHES[0], fdSizeIdx = 0, drawnLen = 0, dirtyGallery = false, undo = [], busy = false, alive = true, sparkRaf = 0;
    let sparks = [];
    let strokes = [], curStroke = null, draftBgImg = null;
    let lastEval = null, prevDoneCount = 0, scenePen = 0, hintPulseUntil = 0, evalThrottle = 0, clearPulseTimer = 0;

    function recheck(playChime = false) {
      lastEval = evaluateFinishDraw(drawCv, scene);
      if (playChime && lastEval.doneCount > prevDoneCount && sfx && sfx.tap) {
        try { sfx.tap(); } catch (e) {}
      }
      prevDoneCount = lastEval.doneCount;
      if (lastEval.status === 'messy') {
        lbl.textContent = `Рисуй по пунктиру! · ${lastEval.doneCount}/${lastEval.totalCount}`;
        lbl.classList.add('warn');
        lbl.classList.remove('ok');
      } else if (lastEval.status === 'ok') {
        lbl.textContent = `${scene.title} · ${lastEval.doneCount}/${lastEval.totalCount} ✓`;
        lbl.classList.add('ok');
        lbl.classList.remove('warn');
      } else {
        lbl.textContent = `${scene.title} · ${lastEval.doneCount}/${lastEval.totalCount}`;
        lbl.classList.remove('ok', 'warn');
      }
      doneBtn.classList.toggle('ready', lastEval.status === 'ok');
      return lastEval;
    }

    function flashClear() {
      clearBtn.classList.remove('pulse-hint');
      void clearBtn.offsetWidth;
      clearBtn.classList.add('pulse-hint');
      if (clearPulseTimer) clearTimeout(clearPulseTimer);
      clearPulseTimer = setTimeout(() => { clearBtn.classList.remove('pulse-hint'); }, 1650);
    }

    function triggerHintPulse() {
      hintPulseUntil = performance.now() + 1600;
      if (!sparkRaf && alive) sparkRaf = requestAnimationFrame(render);
      else render();
    }

    function render(now, forSave = false) {
      const W = cv.width, H = cv.height;
      if (!W || !H) return;
      const tNow = now || performance.now();
      vctx.clearRect(0, 0, W, H);
      scene.drawScene(vctx, W, H);
      vctx.drawImage(drawCv, 0, 0);

      if (!forSave && lastEval && lastEval.targets && lastEval.targets.length) {
        const S = lastEval.S || Math.min(W, H);
        const pulsing = tNow < hintPulseUntil;
        const pulseAlpha = pulsing ? (0.45 + 0.5 * Math.abs(Math.sin(tNow / 130))) : 0;
        const badgeR = Math.max(12, S * 0.032);

        for (let i = 0; i < lastEval.targets.length; i++) {
          const tg = lastEval.targets[i];
          const done = lastEval.doneFlags[i];
          if (done) {
            let bx, by;
            if (tg.kind === 'circle' || tg.kind === 'star') {
              bx = tg.x + tg.r * 0.72;
              by = tg.y - tg.r * 0.72;
            } else if (tg.kind === 'seg') {
              bx = (tg.x1 + tg.x2) / 2;
              by = (tg.y1 + tg.y2) / 2;
            } else {
              bx = tg.x + tg.w;
              by = tg.y;
            }
            vctx.save();
            vctx.fillStyle = '#22C55E';
            vctx.strokeStyle = '#FFFFFF';
            vctx.lineWidth = Math.max(2.5, badgeR * 0.2);
            vctx.beginPath();
            vctx.arc(bx, by, badgeR, 0, Math.PI * 2);
            vctx.fill();
            vctx.stroke();
            vctx.strokeStyle = '#FFFFFF';
            vctx.lineWidth = Math.max(2.5, badgeR * 0.22);
            vctx.lineCap = 'round';
            vctx.lineJoin = 'round';
            vctx.beginPath();
            vctx.moveTo(bx - badgeR * 0.42, by + badgeR * 0.04);
            vctx.lineTo(bx - badgeR * 0.10, by + badgeR * 0.36);
            vctx.lineTo(bx + badgeR * 0.44, by - badgeR * 0.32);
            vctx.stroke();
            vctx.restore();
          } else if (pulsing) {
            vctx.save();
            vctx.strokeStyle = `rgba(249,115,22,${pulseAlpha.toFixed(2)})`;
            vctx.lineWidth = Math.max(5.5, S * 0.015);
            vctx.setLineDash([S * 0.022, S * 0.018]);
            vctx.lineCap = 'round';
            if (tg.kind === 'star') {
              vctx.stroke(pStar(tg.x, tg.y, tg.r * 1.04, (tg.rIn || tg.r * 0.46) * 1.04, tg.spikes || 5));
            } else {
              vctx.beginPath();
              if (tg.kind === 'circle') {
                vctx.arc(tg.x, tg.y, tg.r * 1.04, 0, Math.PI * 2);
              } else if (tg.kind === 'seg') {
                vctx.moveTo(tg.x1, tg.y1);
                vctx.lineTo(tg.x2, tg.y2);
              } else {
                vctx.rect(tg.x - 4, tg.y - 4, tg.w + 8, tg.h + 8);
              }
              vctx.stroke();
            }
            vctx.restore();
          }
        }
      }

      if (sparks.length) {
        sparks = sparks.filter(sp => (tNow - sp.start) < sp.dur);
        sparks.forEach(sp => {
          const k = (tNow - sp.start) / sp.dur;
          vctx.save();
          vctx.globalAlpha = Math.max(0, 1 - k);
          vctx.font = `${sp.size}px serif`;
          vctx.textAlign = 'center';
          vctx.textBaseline = 'middle';
          vctx.fillText(sp.e, sp.x + sp.vx * k, sp.y + sp.vy * k);
          vctx.restore();
        });
      }

      if (!forSave && (sparks.length || tNow < hintPulseUntil) && alive) {
        sparkRaf = requestAnimationFrame(render);
      } else {
        sparkRaf = 0;
      }
    }

    function redrawDrawLayer() {
      const W = drawCv.width, H = drawCv.height;
      dctx.clearRect(0, 0, W, H);
      if (draftBgImg) {
        dctx.drawImage(draftBgImg, 0, 0, W, H);
      }
      const S = Math.min(W, H);
      for (let i = 0; i < strokes.length; i++) {
        const st = strokes[i];
        if (!st.pts.length) continue;
        dctx.save();
        dctx.strokeStyle = st.color;
        dctx.lineWidth = Math.max(12, S * (st.sizeIdx === 1 ? 0.046 : 0.026));
        dctx.lineCap = 'round';
        dctx.lineJoin = 'round';
        dctx.beginPath();
        const x0 = st.pts[0][0] * W, y0 = st.pts[0][1] * H;
        dctx.moveTo(x0, y0);
        if (st.pts.length === 1) {
          dctx.lineTo(x0 + 0.1, y0 + 0.1);
        } else {
          for (let j = 1; j < st.pts.length; j++) {
            dctx.lineTo(st.pts[j][0] * W, st.pts[j][1] * H);
          }
        }
        dctx.stroke();
        dctx.restore();
      }
    }

    function fitBoard(preserve) {
      const r = board.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) return;
      const scale = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
      const newW = Math.max(320, Math.round(r.width * scale));
      const newH = Math.max(240, Math.round(r.height * scale));
      if (preserve && Math.abs(newW - cv.width) <= 4 && Math.abs(newH - cv.height) <= 4) return;
      cv.width = newW; cv.height = newH;
      drawCv.width = newW; drawCv.height = newH;
      if (preserve) {
        redrawDrawLayer();
      }
      recheck(false);
      render();
    }

    function syncColors() {
      wrap.querySelectorAll('.draw-swatch').forEach(b => b.classList.toggle('on', b.dataset.c === curColor));
    }
    function loadScene() {
      scene = scenes[si];
      curColor = scene.defaultColor || FD_SWATCHES[0];
      drawnLen = 0;
      dirtyGallery = false;
      strokes = [];
      curStroke = null;
      draftBgImg = null;
      undo = [];
      sparks = [];
      busy = false;
      prevDoneCount = 0;
      hintPulseUntil = 0;
      clearBtn.classList.remove('pulse-hint');
      dctx.clearRect(0, 0, drawCv.width, drawCv.height);
      syncColors();
      const fdDraft = loadDraft('fd', p, store);
      if (fdDraft && fdDraft.sceneId === scene.id && fdDraft.img) {
        drawnLen = Math.max(20, Number(fdDraft.len) || 20);
        restoreImageToCanvas(fdDraft.img, img => {
          draftBgImg = img;
          redrawDrawLayer();
          recheck(false);
          render();
        }, () => alive);
      }
      recheck(false);
      api.dots(scenes.length, si);
      api.say(scene.prompt, { rate: RATE ? RATE.hint : 0.78 });
      render();
    }
    function burstSparks() {
      const emojis = ['✨', '⭐', '🌟', '🎉', '💛'];
      const now = performance.now();
      const W = cv.width, H = cv.height;
      const base = Math.min(W, H);
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = base * (0.16 + Math.random() * 0.34);
        sparks.push({
          x: W / 2, y: H / 2,
          vx: Math.cos(a) * dist, vy: Math.sin(a) * dist - base * 0.06,
          e: emojis[i % emojis.length],
          size: Math.round(base * (0.045 + Math.random() * 0.035)),
          start: now, dur: 720 + Math.random() * 260
        });
      }
      if (!sparkRaf) sparkRaf = requestAnimationFrame(render);
    }

    const pushUndo = () => {
      undo.push({ strokes: strokes.slice(), draftBgImg, len: drawnLen });
      if (undo.length > MAX_UNDO) undo.shift();
    };

    let activeId = null, lastX = 0, lastY = 0;
    const strokeSeg = (x0, y0, x1, y1) => {
      const S = Math.min(cv.width, cv.height);
      dctx.save();
      dctx.strokeStyle = curColor;
      dctx.lineWidth = Math.max(12, S * (fdSizeIdx === 1 ? 0.046 : 0.026));
      dctx.lineCap = 'round';
      dctx.lineJoin = 'round';
      dctx.beginPath();
      dctx.moveTo(x0, y0);
      dctx.lineTo(x1, y1);
      dctx.stroke();
      dctx.restore();
      drawnLen += Math.hypot(x1 - x0, y1 - y0);
      dirtyGallery = true;
    };

    cv.addEventListener('pointerdown', e => {
      if (busy || activeId !== null || (e.button && e.button !== 0)) return;
      activeId = e.pointerId;
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      const [x, y] = canvasPoint(cv, e);
      pushUndo();
      curStroke = { color: curColor, sizeIdx: fdSizeIdx, pts: [[x / drawCv.width, y / drawCv.height]] };
      strokes.push(curStroke);
      lastX = x; lastY = y;
      strokeSeg(x, y, x + 0.1, y + 0.1);
      render();
    });
    cv.addEventListener('pointermove', e => {
      if (busy || activeId !== e.pointerId) return;
      const [x, y] = canvasPoint(cv, e);
      if (Math.hypot(x - lastX, y - lastY) < 1.5) return;
      if (curStroke) curStroke.pts.push([x / drawCv.width, y / drawCv.height]);
      strokeSeg(lastX, lastY, x, y);
      lastX = x; lastY = y;
      const now = performance.now();
      if (now - evalThrottle >= 120) {
        evalThrottle = now;
        recheck(true);
      }
      render();
    });
    const endPtr = e => {
      if (activeId === e.pointerId) {
        activeId = null;
        curStroke = null;
        recheck(true);
        render();
      }
    };
    cv.addEventListener('pointerup', endPtr);
    cv.addEventListener('pointercancel', endPtr);
    cv.addEventListener('lostpointercapture', endPtr);

    wrap.querySelectorAll('.draw-swatch').forEach(b => b.onclick = () => {
      curColor = b.dataset.c;
      syncColors();
      if (sfx && sfx.tap) sfx.tap();
    });
    wrap.querySelectorAll('[data-fbs]').forEach(b => b.onclick = () => {
      fdSizeIdx = +b.dataset.fbs;
      wrap.querySelectorAll('[data-fbs]').forEach(x => x.classList.toggle('on', +x.dataset.fbs === fdSizeIdx));
      if (sfx && sfx.tap) sfx.tap();
    });
    wrap.querySelector('#fdUndo').onclick = () => {
      if (busy || !undo.length) return;
      const prev = undo.pop();
      curStroke = null;
      strokes = prev.strokes;
      draftBgImg = prev.draftBgImg;
      drawnLen = prev.len;
      dirtyGallery = strokes.length > 0;
      redrawDrawLayer();
      recheck(false);
      render();
      if (sfx && sfx.tap) sfx.tap();
    };
    clearBtn.onclick = () => {
      if (busy) return;
      pushUndo();
      curStroke = null;
      strokes = [];
      draftBgImg = null;
      drawnLen = 0;
      dirtyGallery = false;
      clearDraft('fd', p, store);
      clearBtn.classList.remove('pulse-hint');
      hintPulseUntil = 0;
      redrawDrawLayer();
      recheck(false);
      render();
      if (sfx && sfx.tap) sfx.tap();
    };
    wrap.querySelector('#fdSave').onclick = () => {
      render(0, true);
      if (saveDrawing(cv, scene.title, p, store, sfx)) {
        dirtyGallery = false;
        showToast(stage, 'Сохранено в галерею! 🖼️');
      }
      render();
    };
    doneBtn.onclick = async () => {
      if (busy) return;
      const ev = recheck(false);
      if (ev.status === 'empty') {
        triggerHintPulse();
        api.say('Сначала нарисуй немного пальчиком!', { rate: RATE ? RATE.hint : 0.78 });
        return;
      }
      if (ev.status === 'messy') {
        triggerHintPulse();
        flashClear();
        api.bad('Слишком много линий мимо! Нажми 🗑️ и рисуй по пунктиру.', { speak: 'Почти! Попробуй ещё!', rate: RATE ? RATE.hint : 0.78 });
        return;
      }
      if (ev.status === 'incomplete') {
        triggerHintPulse();
        api.bad('Дорисуй ещё по пунктиру!', { speak: 'Почти! Попробуй ещё!', rate: RATE ? RATE.hint : 0.78 });
        return;
      }
      busy = true;
      clearDraft('fd', p, store);
      scenePen += ev.qualityPen;
      burstSparks();
      const praise = nextFdPraise();
      await api.good(praise.text, { speak: praise.speak });
      if (!alive) return;
      await new Promise(r => setTimeout(r, 450));
      if (!alive) return;
      if (si < scenes.length - 1) {
        si++;
        loadScene();
      } else {
        api.dots(scenes.length, scenes.length);
        api.done(0, scenePen);
      }
    };

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => fitBoard(true)) : null;
    if (ro) ro.observe(board);
    const onWinResize = () => fitBoard(true);
    window.addEventListener('resize', onWinResize);

    api.onHint(() => {
      triggerHintPulse();
      api.say(scene.prompt, { rate: RATE ? RATE.hint : 0.78 });
    });
    if (typeof api.onAutoSave === 'function') {
      api.onAutoSave(reason => {
        if (!scene || drawnLen <= 0) return null;
        const dataUrl = canvasToDraft(drawCv, 'image/png', 560);
        if (dataUrl) saveDraft('fd', { sceneId: scene.id, len: drawnLen, img: dataUrl }, p, store);
        if (reason === 'break' && drawnLen > 15 && dirtyGallery) {
          render(0, true);
          const ok = saveDrawing(cv, scene.title + ' (авто)', p, store, null);
          render();
          if (ok) {
            dirtyGallery = false;
            return { savedDrawing: true, label: scene.title };
          }
        }
        return null;
      });
    }
    fitBoard(false);
    loadScene();
    requestAnimationFrame(() => { if (alive) fitBoard(true); });
    return () => {
      alive = false;
      if (sparkRaf) cancelAnimationFrame(sparkRaf);
      if (clearPulseTimer) clearTimeout(clearPulseTimer);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', onWinResize);
      if (lessonEl) lessonEl.classList.remove('lesson-draw');
    };
  }

  global.KBDrawing = {
    SCENES,
    FD_PRAISES,
    COLORING_PAGES,
    countDrawings,
    loadDraft,
    clearDraft,
    openStudio,
    runFinishDraw
  };
})(window);
