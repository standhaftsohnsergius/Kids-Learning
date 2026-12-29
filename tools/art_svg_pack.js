'use strict';
/**
 * Студийный векторный 3D-пак «Игровой 3D» для Kids-Learning («Школа Колобка»).
 * Содержит 67 глянцевых inline-SVG (viewBox="0 0 64 64"):
 *   - 9 фигур и цветов (shape)
 *   - 44 служебных UI-иконки (ui)
 *   - 14 анатомически точных жестов рук для нейрогимнастики и перерыва (hand)
 *
 * Все id="g..." автоматически переписываются в уникальные _a<uid> в web/art.js.
 * Без жёсткой чёрной обводки; мягкий верхне-левый блик; читаемо на белом, жёлтом и тёмном фоне.
 */

const SVG = (body) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

// Общий мягкий персиковый градиент для ладоней и синий манжеты (стиль Duolingo ABC / Sago Mini)
const HAND_DEFS = `<defs>` +
  `<radialGradient id="hg1" cx=".35" cy=".25" r=".82"><stop offset="0" stop-color="#FFE6CA"/><stop offset=".6" stop-color="#F7BA8A"/><stop offset="1" stop-color="#DF905C"/></radialGradient>` +
  `<linearGradient id="hg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFDBB8"/><stop offset="1" stop-color="#DA8B58"/></linearGradient>` +
  `<linearGradient id="hc1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FC3FF"/><stop offset="1" stop-color="#1E88E5"/></linearGradient>` +
  `</defs>`;

const CUFF = (x = 18, y = 50, w = 28) =>
  `<rect x="${x}" y="${y}" width="${w}" height="10" rx="5" fill="url(#hc1)"/>` +
  `<rect x="${x + 3}" y="${y + 1.8}" width="${w - 6}" height="2.4" rx="1.2" fill="#fff" opacity=".38"/>`;

const PACK = {
  /* ===================== 1. SHAPES & COLORS (9) ===================== */
  shp_circle_yellow: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".74"><stop offset="0" stop-color="#FFF275"/><stop offset=".55" stop-color="#FFD426"/><stop offset="1" stop-color="#F59E0B"/></radialGradient></defs>` +
    `<circle cx="32" cy="33" r="24" fill="#D97706" opacity=".28"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<ellipse cx="23" cy="19" rx="9" ry="4.5" fill="#fff" opacity=".52" transform="rotate(-28 23 19)"/>` +
    `<path d="M16 42 Q32 53 48 42" fill="none" stroke="#FFFBEB" stroke-width="2" stroke-linecap="round" opacity=".25"/>`
  ),

  shp_circle_red: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".74"><stop offset="0" stop-color="#FF8A93"/><stop offset=".5" stop-color="#FF4757"/><stop offset="1" stop-color="#C81E32"/></radialGradient></defs>` +
    `<circle cx="32" cy="33" r="24" fill="#8E1220" opacity=".28"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<ellipse cx="23" cy="19" rx="9" ry="4.5" fill="#fff" opacity=".48" transform="rotate(-28 23 19)"/>`
  ),

  shp_circle_blue: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".74"><stop offset="0" stop-color="#7FD4FF"/><stop offset=".52" stop-color="#2596FF"/><stop offset="1" stop-color="#1458C8"/></radialGradient></defs>` +
    `<circle cx="32" cy="33" r="24" fill="#0F3D8A" opacity=".28"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<ellipse cx="23" cy="19" rx="9" ry="4.5" fill="#fff" opacity=".5" transform="rotate(-28 23 19)"/>`
  ),

  shp_circle_green: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".74"><stop offset="0" stop-color="#7CF0A8"/><stop offset=".52" stop-color="#1CCB72"/><stop offset="1" stop-color="#0E8F4E"/></radialGradient></defs>` +
    `<circle cx="32" cy="33" r="24" fill="#0A6437" opacity=".28"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<ellipse cx="23" cy="19" rx="9" ry="4.5" fill="#fff" opacity=".48" transform="rotate(-28 23 19)"/>`
  ),

  shp_triangle_red: SVG(
    `<defs><linearGradient id="g1" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FF7D85"/><stop offset=".5" stop-color="#FF4757"/><stop offset="1" stop-color="#C81E32"/></linearGradient></defs>` +
    `<path d="M32 10 Q36 10 38 14 L56 47 Q59 53 52 53 H12 Q5 53 8 47 L26 14 Q28 10 32 10z" fill="#8E1220" opacity=".26" transform="translate(0 3)"/>` +
    `<path d="M32 8 Q36 8 38 12 L56 45 Q59 51 52 51 H12 Q5 51 8 45 L26 12 Q28 8 32 8z" fill="url(#g1)"/>` +
    `<path d="M30 16 L18 39" stroke="#fff" stroke-width="4.2" stroke-linecap="round" opacity=".38"/>`
  ),

  shp_square_blue: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset=".5" stop-color="#2596FF"/><stop offset="1" stop-color="#1458C8"/></linearGradient></defs>` +
    `<rect x="10" y="13" width="44" height="44" rx="12" fill="#0F3D8A" opacity=".28"/>` +
    `<rect x="10" y="9" width="44" height="44" rx="12" fill="url(#g1)"/>` +
    `<rect x="15" y="13.5" width="24" height="6" rx="3" fill="#fff" opacity=".42"/>`
  ),

  shp_ring: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7F8A"/><stop offset=".5" stop-color="#FF3F52"/><stop offset="1" stop-color="#C81E32"/></linearGradient></defs>` +
    `<circle cx="32" cy="34" r="21" fill="none" stroke="#8E1220" stroke-width="10" opacity=".24"/>` +
    `<circle cx="32" cy="31" r="21" fill="none" stroke="url(#g1)" stroke-width="10.5"/>` +
    `<path d="M16 21 A20 20 0 0 1 35 11" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".46"/>`
  ),

  shp_heart_red: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#FF8DA1"/><stop offset=".5" stop-color="#FF3D5A"/><stop offset="1" stop-color="#C81E3D"/></radialGradient></defs>` +
    `<path d="M32 56 C14 44 7 32 7 22 C7 13 14 8 22 8 C27 8 30.5 11 32 14.5 C33.5 11 37 8 42 8 C50 8 57 13 57 22 C57 32 50 44 32 56z" fill="#8E122A" opacity=".25" transform="translate(0 2.5)"/>` +
    `<path d="M32 55 C14 43 7 31 7 21 C7 12 14 7 22 7 C27 7 30.5 10 32 13.5 C33.5 10 37 7 42 7 C50 7 57 12 57 21 C57 31 50 43 32 55z" fill="url(#g1)"/>` +
    `<ellipse cx="20" cy="19" rx="6" ry="3.6" fill="#fff" opacity=".5" transform="rotate(-32 20 19)"/>`
  ),

  shp_heart_yellow: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#FFF58A"/><stop offset=".55" stop-color="#FFD426"/><stop offset="1" stop-color="#F59E0B"/></radialGradient></defs>` +
    `<path d="M32 56 C14 44 7 32 7 22 C7 13 14 8 22 8 C27 8 30.5 11 32 14.5 C33.5 11 37 8 42 8 C50 8 57 13 57 22 C57 32 50 44 32 56z" fill="#B45309" opacity=".26" transform="translate(0 2.5)"/>` +
    `<path d="M32 55 C14 43 7 31 7 21 C7 12 14 7 22 7 C27 7 30.5 10 32 13.5 C33.5 10 37 7 42 7 C50 7 57 12 57 21 C57 31 50 43 32 55z" fill="url(#g1)"/>` +
    `<ellipse cx="20" cy="19" rx="6" ry="3.6" fill="#fff" opacity=".55" transform="rotate(-32 20 19)"/>`
  ),

  /* ===================== 2. UI ICONS (44) ===================== */
  ui_sparkles: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF07A"/><stop offset=".5" stop-color="#FFA726"/><stop offset="1" stop-color="#F95D00"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FD8FF"/><stop offset="1" stop-color="#1D6BE5"/></linearGradient></defs>` +
    `<path d="M27 7 C28.5 21 31 24 46 25.5 C31 27 28.5 30 27 44 C25.5 30 23 27 8 25.5 C23 24 25.5 21 27 7z" fill="url(#g1)" stroke="#D95300" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M47 34 C48 41 49.5 42.5 57 43.5 C49.5 44.5 48 46 47 53 C46 46 44.5 44.5 37 43.5 C44.5 42.5 46 41 47 34z" fill="url(#g2)"/>` +
    `<path d="M16 42 C16.6 46.5 17.5 47.5 22 48 C17.5 48.5 16.6 49.5 16 54 C15.4 49.5 14.5 48.5 10 48 C14.5 47.5 15.4 46.5 16 42z" fill="#EC4899"/>` +
    `<circle cx="27" cy="25.5" r="3" fill="#fff" opacity=".82"/>`
  ),

  ui_bolt: SVG(
    `<defs><linearGradient id="g1" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FFF07A"/><stop offset=".45" stop-color="#FF9F0A"/><stop offset="1" stop-color="#EA580C"/></linearGradient></defs>` +
    `<path d="M37 5 Q38.5 5 38 7 L34 26 H49 Q52 26 50 29 L25 57 Q22.5 59.5 23 56 L28 34 H15 Q12 34 14 31 L34 6 Q35 5 37 5z" fill="#9A3412" opacity=".32" transform="translate(0 2.5)"/>` +
    `<path d="M37 5 Q38.5 5 38 7 L34 26 H49 Q52 26 50 29 L25 57 Q22.5 59.5 23 56 L28 34 H15 Q12 34 14 31 L34 6 Q35 5 37 5z" fill="url(#g1)" stroke="#C2410C" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M33 13 L21 29" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".58"/>`
  ),

  ui_trash: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B0C4DE"/><stop offset=".35" stop-color="#EEF4FF"/><stop offset="1" stop-color="#7D95B6"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6B6B"/><stop offset="1" stop-color="#D93245"/></linearGradient></defs>` +
    `<rect x="16" y="20" width="32" height="36" rx="7" fill="url(#g1)"/>` +
    `<rect x="23" y="26" width="4" height="22" rx="2" fill="#7D95B6" opacity=".55"/>` +
    `<rect x="30" y="26" width="4" height="22" rx="2" fill="#7D95B6" opacity=".55"/>` +
    `<rect x="37" y="26" width="4" height="22" rx="2" fill="#7D95B6" opacity=".55"/>` +
    `<path d="M25 14 Q25 9 32 9 Q39 9 39 14" fill="none" stroke="#C81E32" stroke-width="4" stroke-linecap="round"/>` +
    `<rect x="11" y="14" width="42" height="8" rx="4" fill="url(#g2)"/>` +
    `<rect x="16" y="15.5" width="18" height="2.4" rx="1.2" fill="#fff" opacity=".45"/>`
  ),

  ui_trophy: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF275"/><stop offset=".45" stop-color="#FFC107"/><stop offset="1" stop-color="#E58900"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B5A2B"/><stop offset="1" stop-color="#5C3A1E"/></linearGradient></defs>` +
    `<path d="M18 14 C8 14 8 28 19 30" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M46 14 C56 14 56 28 45 30" fill="none" stroke="#E58900" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M17 10 H47 V24 C47 35 40 41 32 41 C24 41 17 35 17 24z" fill="url(#g1)"/>` +
    `<rect x="28" y="39" width="8" height="10" rx="2" fill="#E58900"/>` +
    `<rect x="19" y="48" width="26" height="9" rx="4" fill="url(#g2)"/>` +
    `<path d="M23 15 V26" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".5"/>` +
    `<polygon points="32,16 34.4,21.4 40,22 35.8,25.8 37,31.3 32,28.4 27,31.3 28.2,25.8 24,22 29.6,21.4" fill="#FFFBEB" opacity=".88"/>`
  ),

  ui_gallery: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE082"/><stop offset="1" stop-color="#FF9F0A"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CD4FF"/><stop offset="1" stop-color="#CBEFFF"/></linearGradient></defs>` +
    `<rect x="7" y="10" width="50" height="44" rx="10" fill="url(#g1)"/>` +
    `<rect x="13" y="16" width="38" height="32" rx="6" fill="url(#g2)"/>` +
    `<circle cx="24" cy="25" r="5.2" fill="#FFD426"/>` +
    `<path d="M13 42 L26 29 L36 39 L43 32 L51 42 V44 Q51 48 47 48 H17 Q13 48 13 44z" fill="#1CCB72"/>` +
    `<path d="M36 39 L43 32 L51 42 V44 Q51 48 47 48 H31z" fill="#10A358"/>` +
    `<rect x="11" y="11.5" width="22" height="3" rx="1.5" fill="#fff" opacity=".45"/>`
  ),

  ui_undo: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#74C7FF"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs>` +
    `<circle cx="32" cy="34" r="24" fill="#1E3A8A" opacity=".2"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<path d="M26 20 L16 28 L26 36" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M18 28 H36 C43 28 46 33 46 39 C46 43 43 45 40 45" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>` +
    `<ellipse cx="22" cy="14" rx="7" ry="3" fill="#fff" opacity=".42" transform="rotate(-24 22 14)"/>`
  ),

  ui_lock: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFD9EC"/><stop offset="1" stop-color="#8FA3C4"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE366"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs>` +
    `<path d="M21 29 V20 C21 12.5 25.5 8 32 8 C38.5 8 43 12.5 43 20 V29" fill="none" stroke="url(#g1)" stroke-width="7.5" stroke-linecap="round"/>` +
    `<rect x="13" y="26" width="38" height="30" rx="9" fill="url(#g2)"/>` +
    `<circle cx="32" cy="38" r="4.5" fill="#7D4400"/>` +
    `<rect x="29.8" y="40" width="4.4" height="8" rx="2.2" fill="#7D4400"/>` +
    `<rect x="18" y="29" width="16" height="3.6" rx="1.8" fill="#fff" opacity=".48"/>`
  ),

  ui_unlock: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFD9EC"/><stop offset="1" stop-color="#8FA3C4"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6EF2B6"/><stop offset="1" stop-color="#10B981"/></linearGradient></defs>` +
    `<path d="M21 29 V19 C21 11.5 25.5 7 32 7 C38 7 42 10.5 42.8 16" fill="none" stroke="url(#g1)" stroke-width="7.5" stroke-linecap="round"/>` +
    `<rect x="13" y="26" width="38" height="30" rx="9" fill="url(#g2)"/>` +
    `<circle cx="32" cy="38" r="4.5" fill="#065F46"/>` +
    `<rect x="29.8" y="40" width="4.4" height="8" rx="2.2" fill="#065F46"/>` +
    `<rect x="18" y="29" width="16" height="3.6" rx="1.8" fill="#fff" opacity=".48"/>`
  ),

  ui_brush: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9B4E"/><stop offset="1" stop-color="#E65100"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9A7BFF"/><stop offset="1" stop-color="#5B2DD6"/></linearGradient></defs>` +
    `<path d="M26 32 L47 9 Q52 4 56 8 Q60 12 55 17 L32 38z" fill="url(#g1)"/>` +
    `<path d="M22 36 L28 30 L34 36 L28 42z" fill="#DCE8FF"/>` +
    `<path d="M26 37 C22 33 13 36 12 44 C11 50 7 52 7 52 C14 57 26 55 29 46 C30 42 29 39 26 37z" fill="url(#g2)"/>` +
    `<ellipse cx="18" cy="43" rx="4" ry="2.2" fill="#fff" opacity=".4" transform="rotate(-35 18 43)"/>`
  ),

  ui_crayon: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7896"/><stop offset="1" stop-color="#E11D48"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE366"/><stop offset="1" stop-color="#FF9F0A"/></linearGradient></defs>` +
    `<g transform="rotate(-45 32 32)">` +
    `<path d="M23 18 L29 6 Q32 2 35 6 L41 18z" fill="url(#g1)"/>` +
    `<rect x="23" y="18" width="18" height="36" rx="3" fill="url(#g1)"/>` +
    `<rect x="23" y="25" width="18" height="22" fill="url(#g2)"/>` +
    `<ellipse cx="32" cy="36" rx="5.5" ry="7" fill="#FFFBEB" opacity=".65"/>` +
    `<rect x="26" y="19" width="3.5" height="32" rx="1.7" fill="#fff" opacity=".32"/>` +
    `</g>`
  ),

  ui_palette: SVG(
    `<defs><radialGradient id="g1" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="#FFE8B6"/><stop offset=".65" stop-color="#F6B975"/><stop offset="1" stop-color="#DA8B46"/></radialGradient></defs>` +
    `<path d="M32 10 C17 10 6 20 6 33 C6 46 16 54 27 54 C32 54 34 51 33 47 C32 43 35 41 39 42 C46 44 58 41 58 31 C58 19 47 10 32 10z" fill="url(#g1)"/>` +
    `<circle cx="20" cy="28" r="5" fill="#FF4757"/>` +
    `<circle cx="29" cy="19" r="5" fill="#FFC107"/>` +
    `<circle cx="42" cy="21" r="5" fill="#1CCB72"/>` +
    `<circle cx="48" cy="31" r="5" fill="#2596FF"/>` +
    `<circle cx="19" cy="40" r="4.5" fill="#8B5CF6"/>` +
    `<circle cx="41" cy="41" r="3.6" fill="#F4F8FF"/>` +
    `<ellipse cx="22" cy="15" rx="7" ry="2.8" fill="#fff" opacity=".38" transform="rotate(-24 22 15)"/>`
  ),

  ui_eraser: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9EB5"/><stop offset="1" stop-color="#EC4899"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7CD4FF"/><stop offset="1" stop-color="#2596FF"/></linearGradient></defs>` +
    `<g transform="rotate(-34 32 32)">` +
    `<rect x="10" y="21" width="44" height="24" rx="8" fill="url(#g1)"/>` +
    `<path d="M36 21 H46 Q54 21 54 29 V37 Q54 45 46 45 H36z" fill="url(#g2)"/>` +
    `<rect x="14" y="24" width="20" height="4.5" rx="2.2" fill="#fff" opacity=".42"/>` +
    `</g>`
  ),

  ui_bucket: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D7E6FF"/><stop offset="1" stop-color="#8FA9D4"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DD5FF"/><stop offset="1" stop-color="#2596FF"/></linearGradient></defs>` +
    `<path d="M19 23 Q27 9 38 19" fill="none" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>` +
    `<g transform="rotate(-28 29 30)">` +
    `<rect x="16" y="18" width="28" height="28" rx="6" fill="url(#g1)"/>` +
    `<ellipse cx="30" cy="18" rx="14" ry="5" fill="#2596FF"/>` +
    `<rect x="20" y="24" width="5" height="16" rx="2.5" fill="#fff" opacity=".45"/>` +
    `</g>` +
    `<path d="M48 31 C48 31 56 41 56 47 C56 52 52.5 55 48 55 C43.5 55 40 52 40 47 C40 41 48 31 48 31z" fill="url(#g2)"/>` +
    `<ellipse cx="45" cy="46" rx="2" ry="3.6" fill="#fff" opacity=".5" transform="rotate(-15 45 46)"/>`
  ),

  ui_save: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CA8FF"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs>` +
    `<rect x="9" y="11" width="46" height="46" rx="9" fill="#1E3A8A" opacity=".24"/>` +
    `<rect x="9" y="8" width="46" height="46" rx="9" fill="url(#g1)"/>` +
    `<rect x="18" y="8" width="26" height="16" rx="3" fill="#E6EEF9"/>` +
    `<rect x="33" y="11" width="6" height="10" rx="1.5" fill="#2563EB"/>` +
    `<rect x="16" y="30" width="32" height="19" rx="4" fill="#FFFFFF"/>` +
    `<rect x="21" y="36" width="22" height="3" rx="1.5" fill="#CBD5E1"/>` +
    `<rect x="21" y="42" width="15" height="3" rx="1.5" fill="#CBD5E1"/>`
  ),

  ui_map: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#69E7A8"/><stop offset="1" stop-color="#19B56F"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE082"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs>` +
    `<path d="M8 16 L24 10 L40 16 L56 10 V48 L40 54 L24 48 L8 54z" fill="url(#g1)"/>` +
    `<path d="M24 10 L40 16 V54 L24 48z" fill="url(#g2)"/>` +
    `<path d="M14 40 Q28 24 42 36 T52 20" fill="none" stroke="#FFFBEB" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="4 4"/>` +
    `<circle cx="48" cy="21" r="6" fill="#FF4757"/>` +
    `<circle cx="48" cy="21" r="2.2" fill="#fff"/>`
  ),

  ui_down: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#1E6FD9"/></linearGradient></defs>` +
    `<rect x="8" y="10" width="48" height="48" rx="14" fill="#1E3A8A" opacity=".2"/>` +
    `<rect x="8" y="7" width="48" height="48" rx="14" fill="url(#g1)"/>` +
    `<path d="M32 18 V41 M21 31 L32 42 L43 31" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="14" y="10" width="22" height="4" rx="2" fill="#fff" opacity=".36"/>`
  ),

  ui_up: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#1E6FD9"/></linearGradient></defs>` +
    `<rect x="8" y="10" width="48" height="48" rx="14" fill="#1E3A8A" opacity=".2"/>` +
    `<rect x="8" y="7" width="48" height="48" rx="14" fill="url(#g1)"/>` +
    `<path d="M32 44 V21 M21 31 L32 20 L43 31" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="14" y="10" width="22" height="4" rx="2" fill="#fff" opacity=".36"/>`
  ),

  ui_left: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#1E6FD9"/></linearGradient></defs>` +
    `<rect x="8" y="10" width="48" height="48" rx="14" fill="#1E3A8A" opacity=".2"/>` +
    `<rect x="8" y="7" width="48" height="48" rx="14" fill="url(#g1)"/>` +
    `<path d="M44 31 H21 M31 20 L20 31 L31 42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="14" y="10" width="22" height="4" rx="2" fill="#fff" opacity=".36"/>`
  ),

  ui_right: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#1E6FD9"/></linearGradient></defs>` +
    `<rect x="8" y="10" width="48" height="48" rx="14" fill="#1E3A8A" opacity=".2"/>` +
    `<rect x="8" y="7" width="48" height="48" rx="14" fill="url(#g1)"/>` +
    `<path d="M20 31 H43 M33 20 L44 31 L33 42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="14" y="10" width="22" height="4" rx="2" fill="#fff" opacity=".36"/>`
  ),

  ui_point_left: SVG(
    HAND_DEFS +
    `<rect x="46" y="20" width="11" height="24" rx="5.5" fill="url(#hc1)"/>` +
    `<rect x="10" y="22" width="24" height="9.5" rx="4.7" fill="url(#hg1)"/>` +
    `<rect x="26" y="21" width="22" height="22" rx="9" fill="url(#hg1)"/>` +
    `<rect x="24" y="30" width="13" height="6.8" rx="3.4" fill="url(#hg2)"/>` +
    `<rect x="25" y="36.5" width="12" height="6.5" rx="3.2" fill="url(#hg2)"/>` +
    `<path d="M28 24 C28 16 35 16 36 22" fill="url(#hg1)"/>` +
    `<ellipse cx="18" cy="25" rx="4" ry="1.5" fill="#fff" opacity=".5"/>`
  ),

  ui_point_right: SVG(
    HAND_DEFS +
    `<g transform="translate(64 0) scale(-1 1)">` +
    `<rect x="46" y="20" width="11" height="24" rx="5.5" fill="url(#hc1)"/>` +
    `<rect x="10" y="22" width="24" height="9.5" rx="4.7" fill="url(#hg1)"/>` +
    `<rect x="26" y="21" width="22" height="22" rx="9" fill="url(#hg1)"/>` +
    `<rect x="24" y="30" width="13" height="6.8" rx="3.4" fill="url(#hg2)"/>` +
    `<rect x="25" y="36.5" width="12" height="6.5" rx="3.2" fill="url(#hg2)"/>` +
    `<path d="M28 24 C28 16 35 16 36 22" fill="url(#hg1)"/>` +
    `<ellipse cx="18" cy="25" rx="4" ry="1.5" fill="#fff" opacity=".5"/>` +
    `</g>`
  ),

  ui_music: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A882FF"/><stop offset="1" stop-color="#5B2DD6"/></linearGradient></defs>` +
    `<path d="M24 44 V16 L50 10 V38" fill="none" stroke="url(#g1)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M24 23 L50 17" stroke="url(#g1)" stroke-width="4.5" stroke-linecap="round"/>` +
    `<ellipse cx="18" cy="46" rx="9" ry="7" fill="url(#g1)" transform="rotate(-18 18 46)"/>` +
    `<ellipse cx="44" cy="40" rx="9" ry="7" fill="url(#g1)" transform="rotate(-18 44 40)"/>` +
    `<ellipse cx="15" cy="43" rx="3.5" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-24 15 43)"/>` +
    `<ellipse cx="41" cy="37" rx="3.5" ry="1.6" fill="#fff" opacity=".45" transform="rotate(-24 41 37)"/>`
  ),

  ui_world: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".78"><stop offset="0" stop-color="#6DD5FF"/><stop offset=".6" stop-color="#2596FF"/><stop offset="1" stop-color="#1458C8"/></radialGradient>` +
    `<clipPath id="gc"><circle cx="32" cy="32" r="24"/></clipPath></defs>` +
    `<circle cx="32" cy="34" r="24" fill="#0F3D8A" opacity=".24"/>` +
    `<circle cx="32" cy="32" r="24" fill="url(#g1)"/>` +
    `<g clip-path="url(#gc)">` +
    `<path d="M12 21 C18 14 27 16 26 24 C25 30 33 32 30 40 C27 46 18 49 12 41z" fill="#22C55E"/>` +
    `<path d="M39 14 C48 16 54 24 50 32 C46 37 51 44 43 49 C37 51 35 42 39 36 C42 31 35 25 39 14z" fill="#1CCB72"/>` +
    `<circle cx="43" cy="24" r="3" fill="#4ADE80"/>` +
    `</g>` +
    `<ellipse cx="22" cy="19" rx="9" ry="4" fill="#fff" opacity=".4" transform="rotate(-28 22 19)"/>`
  ),

  ui_party: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE066"/><stop offset="1" stop-color="#FF6B35"/></linearGradient></defs>` +
    `<path d="M12 52 L24 22 L42 40z" fill="url(#g1)"/>` +
    `<path d="M18 37 L29 48 M21 30 L35 44" stroke="#7D52FF" stroke-width="3.5" stroke-linecap="round"/>` +
    `<path d="M35 22 Q41 12 49 14" fill="none" stroke="#FF4757" stroke-width="3.8" stroke-linecap="round"/>` +
    `<path d="M40 31 Q50 28 55 34" fill="none" stroke="#1CCB72" stroke-width="3.8" stroke-linecap="round"/>` +
    `<circle cx="31" cy="12" r="4" fill="#2596FF"/>` +
    `<circle cx="52" cy="22" r="3.6" fill="#FFC107"/>` +
    `<circle cx="45" cy="44" r="3.4" fill="#EC4899"/>` +
    `<circle cx="24" cy="11" r="2.6" fill="#8B5CF6"/>`
  ),

  ui_hourglass: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9EEFF"/><stop offset="1" stop-color="#9BD1FF"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE066"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs>` +
    `<path d="M19 14 H45 C45 25 36 29 36 32 C36 35 45 39 45 50 H19 C19 39 28 35 28 32 C28 29 19 25 19 14z" fill="url(#g1)"/>` +
    `<path d="M23 19 H41 C40 24 35 27 32 28 C29 27 24 24 23 19z" fill="url(#g2)"/>` +
    `<path d="M22 49 C24 41 29 39 32 39 C35 39 40 41 42 49z" fill="url(#g2)"/>` +
    `<rect x="30.8" y="29" width="2.4" height="12" rx="1.2" fill="#F59E0B"/>` +
    `<rect x="14" y="8" width="36" height="7" rx="3.5" fill="#FF7029"/>` +
    `<rect x="14" y="49" width="36" height="7" rx="3.5" fill="#D94309"/>`
  ),

  ui_infinity: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7D52FF"/><stop offset=".5" stop-color="#2596FF"/><stop offset="1" stop-color="#14C49B"/></linearGradient></defs>` +
    `<path d="M18 22 C10 22 6 26.5 6 32 C6 37.5 10 42 18 42 C26 42 32 32 32 32 C32 32 38 22 46 22 C54 22 58 26.5 58 32 C58 37.5 54 42 46 42 C38 42 32 32 32 32 C32 32 26 22 18 22z" fill="none" stroke="url(#g1)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M12 26 Q18 21 25 25" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` +
    `<path d="M40 26 Q46 21 52 25" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>`
  ),

  ui_check: SVG(
    `<defs><radialGradient id="g1" cx=".35" cy=".28" r=".78"><stop offset="0" stop-color="#6BF2A6"/><stop offset=".55" stop-color="#19C46C"/><stop offset="1" stop-color="#0C8A4B"/></radialGradient></defs>` +
    `<circle cx="32" cy="34" r="24" fill="#065F46" opacity=".24"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<path d="M20 32 L28.5 40.5 L45 23" fill="none" stroke="#fff" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<ellipse cx="22" cy="16" rx="8" ry="3.2" fill="#fff" opacity=".38" transform="rotate(-28 22 16)"/>`
  ),

  ui_abc: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9A7BFF"/><stop offset="1" stop-color="#5B2DD6"/></linearGradient></defs>` +
    `<rect x="8" y="12" width="48" height="44" rx="13" fill="#3B1A96" opacity=".24"/>` +
    `<rect x="8" y="9" width="48" height="44" rx="13" fill="url(#g1)"/>` +
    `<rect x="13" y="12" width="22" height="3.6" rx="1.8" fill="#fff" opacity=".38"/>` +
    `<text x="32" y="38.5" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="22" fill="#FFFBEB">АБВ</text>`
  ),

  ui_123: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4EE3B5"/><stop offset="1" stop-color="#0D9488"/></linearGradient></defs>` +
    `<rect x="8" y="12" width="48" height="44" rx="13" fill="#0F766E" opacity=".24"/>` +
    `<rect x="8" y="9" width="48" height="44" rx="13" fill="url(#g1)"/>` +
    `<rect x="13" y="12" width="22" height="3.6" rx="1.8" fill="#fff" opacity=".38"/>` +
    `<text x="32" y="38.5" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="22" fill="#FFFBEB">123</text>`
  ),

  ui_dice: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D7E4F8"/></linearGradient></defs>` +
    `<rect x="10" y="13" width="44" height="44" rx="11" fill="#475569" opacity=".22"/>` +
    `<rect x="10" y="9" width="44" height="44" rx="11" fill="url(#g1)" stroke="#94A9C9" stroke-width="2.2"/>` +
    `<circle cx="21" cy="20" r="4.3" fill="#FF4757"/>` +
    `<circle cx="43" cy="20" r="4.3" fill="#2596FF"/>` +
    `<circle cx="32" cy="31" r="4.5" fill="#7D52FF"/>` +
    `<circle cx="21" cy="42" r="4.3" fill="#1CCB72"/>` +
    `<circle cx="43" cy="42" r="4.3" fill="#FF9F0A"/>`
  ),

  ui_play: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6BF2A6"/><stop offset="1" stop-color="#0FA958"/></linearGradient></defs>` +
    `<circle cx="32" cy="34" r="24" fill="#065F46" opacity=".24"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<path d="M26 20 Q26 17 29 19 L45 29 Q48 31 45 33 L29 43 Q26 45 26 42z" fill="#fff"/>` +
    `<ellipse cx="22" cy="15" rx="7.5" ry="3" fill="#fff" opacity=".4" transform="rotate(-26 22 15)"/>`
  ),

  ui_question: SVG(
    `<defs><radialGradient id="g1" cx=".34" cy=".28" r=".78"><stop offset="0" stop-color="#FF9C59"/><stop offset="1" stop-color="#E54D14"/></radialGradient></defs>` +
    `<circle cx="32" cy="34" r="24" fill="#9A3412" opacity=".24"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<path d="M24 23 C24 16 40 16 40 24 C40 30 32 30 32 36" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` +
    `<circle cx="32" cy="45" r="3.8" fill="#fff"/>` +
    `<ellipse cx="21" cy="15" rx="7" ry="2.8" fill="#fff" opacity=".38" transform="rotate(-28 21 15)"/>`
  ),

  ui_finish: SVG(
    `<rect x="12" y="10" width="6" height="46" rx="3" fill="#64748B"/>` +
    `<circle cx="15" cy="10" r="4.5" fill="#FFC107"/>` +
    `<rect x="18" y="12" width="36" height="24" rx="4" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>` +
    `<rect x="18" y="12" width="9" height="8" fill="#212A3E"/>` +
    `<rect x="36" y="12" width="9" height="8" fill="#212A3E"/>` +
    `<rect x="27" y="20" width="9" height="8" fill="#212A3E"/>` +
    `<rect x="45" y="20" width="9" height="8" fill="#212A3E"/>` +
    `<rect x="18" y="28" width="9" height="8" fill="#212A3E"/>` +
    `<rect x="36" y="28" width="9" height="8" fill="#212A3E"/>`
  ),

  ui_wrench: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2ECFF"/><stop offset="1" stop-color="#8FA4C7"/></linearGradient></defs>` +
    `<path d="M44 10 C36 9 30 15 31 23 L12 42 C8 46 8 51 12 54 C15 57 20 57 24 53 L43 34 C51 35 57 29 56 21 L47 29 L38 20 L47 11 C46 10.5 45 10.2 44 10z" fill="url(#g1)"/>` +
    `<circle cx="17.5" cy="48.5" r="3" fill="#2596FF"/>` +
    `<path d="M19 41 L32 28" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>`
  ),

  ui_tools: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCE8FF"/><stop offset="1" stop-color="#8199BF"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9B59"/><stop offset="1" stop-color="#D94A17"/></linearGradient></defs>` +
    `<g transform="rotate(45 32 32)"><rect x="27" y="14" width="10" height="42" rx="5" fill="url(#g2)"/><rect x="17" y="8" width="30" height="14" rx="5" fill="#64748B"/><rect x="20" y="10" width="14" height="3.5" rx="1.7" fill="#fff" opacity=".35"/></g>` +
    `<g transform="rotate(-45 32 32)"><path d="M27 20 H37 V51 Q37 56 32 56 Q27 56 27 51z" fill="url(#g1)"/><path d="M21 12 C21 7 25 5 28 7 V15 H36 V7 C39 5 43 7 43 12 C43 19 39 23 32 23 C25 23 21 19 21 12z" fill="url(#g1)"/></g>` +
    `<circle cx="32" cy="32" r="2.6" fill="#fff" opacity=".6"/>`
  ),

  ui_minus: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A8A"/><stop offset="1" stop-color="#E11D48"/></linearGradient></defs>` +
    `<circle cx="32" cy="34" r="23" fill="#9F1239" opacity=".22"/>` +
    `<circle cx="32" cy="31" r="23" fill="url(#g1)"/>` +
    `<rect x="17" y="26.5" width="30" height="9" rx="4.5" fill="#fff"/>` +
    `<ellipse cx="22" cy="16" rx="7" ry="2.8" fill="#fff" opacity=".42" transform="rotate(-26 22 16)"/>`
  ),

  ui_num_1: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset=".5" stop-color="#2596FF"/><stop offset="1" stop-color="#1458C8"/></linearGradient></defs>` +
    `<rect x="8" y="12" width="48" height="46" rx="13" fill="#0F3D8A" opacity=".28"/>` +
    `<rect x="8" y="8" width="48" height="46" rx="13" fill="url(#g1)"/>` +
    `<rect x="13" y="12" width="38" height="7" rx="3.5" fill="#fff" opacity=".36"/>` +
    `<text x="32" y="42" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="31" fill="#fff">1</text>`
  ),

  ui_num_2: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#5EEAD4"/><stop offset=".5" stop-color="#14C49B"/><stop offset="1" stop-color="#0D7A62"/></linearGradient></defs>` +
    `<rect x="8" y="12" width="48" height="46" rx="13" fill="#065F46" opacity=".28"/>` +
    `<rect x="8" y="8" width="48" height="46" rx="13" fill="url(#g1)"/>` +
    `<rect x="13" y="12" width="38" height="7" rx="3.5" fill="#fff" opacity=".36"/>` +
    `<text x="32" y="42" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="31" fill="#fff">2</text>`
  ),

  ui_num_3: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#C4B5FD"/><stop offset=".5" stop-color="#7D52FF"/><stop offset="1" stop-color="#4C1D95"/></linearGradient></defs>` +
    `<rect x="8" y="12" width="48" height="46" rx="13" fill="#3B0764" opacity=".28"/>` +
    `<rect x="8" y="8" width="48" height="46" rx="13" fill="url(#g1)"/>` +
    `<rect x="13" y="12" width="38" height="7" rx="3.5" fill="#fff" opacity=".36"/>` +
    `<text x="32" y="42" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="31" fill="#fff">3</text>`
  ),

  ui_num_4: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#FDBA74"/><stop offset=".5" stop-color="#FF7A2F"/><stop offset="1" stop-color="#C2410C"/></linearGradient></defs>` +
    `<rect x="8" y="12" width="48" height="46" rx="13" fill="#7C2D12" opacity=".28"/>` +
    `<rect x="8" y="8" width="48" height="46" rx="13" fill="url(#g1)"/>` +
    `<rect x="13" y="12" width="38" height="7" rx="3.5" fill="#fff" opacity=".36"/>` +
    `<text x="32" y="42" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="31" fill="#fff">4</text>`
  ),

  ui_family: SVG(
    `<defs>` +
    `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#1E6FD9"/></linearGradient>` +
    `<linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9EBB"/><stop offset="1" stop-color="#E11D48"/></linearGradient>` +
    `<linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CF0A8"/><stop offset="1" stop-color="#0E8F4E"/></linearGradient>` +
    `<linearGradient id="g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE066"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>` +
    `</defs>` +
    `<circle cx="20" cy="18" r="8" fill="#F7BA8A"/><path d="M9 46 C9 33 13 28 20 28 C27 28 31 33 31 46 Z" fill="url(#g1)"/>` +
    `<circle cx="44" cy="18" r="8" fill="#F7BA8A"/><path d="M33 46 C33 33 37 28 44 28 C51 28 55 33 55 46 Z" fill="url(#g2)"/>` +
    `<circle cx="24" cy="34" r="6" fill="#FFE0C2"/><path d="M16 54 C16 45 19 41 24 41 C29 41 32 45 32 54 Z" fill="url(#g3)"/>` +
    `<circle cx="40" cy="34" r="6" fill="#FFE0C2"/><path d="M32 54 C32 45 35 41 40 41 C45 41 48 45 48 54 Z" fill="url(#g4)"/>`
  ),

  ui_export: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#1E6FD9"/></linearGradient></defs>` +
    `<path d="M12 36 V48 Q12 54 18 54 H46 Q52 54 52 48 V36" fill="none" stroke="url(#g1)" stroke-width="6.5" stroke-linecap="round"/>` +
    `<path d="M32 39 V12 M21 22 L32 11 L43 22" fill="none" stroke="#FF7029" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`
  ),

  ui_clipboard: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6A96B"/><stop offset="1" stop-color="#B87333"/></linearGradient></defs>` +
    `<rect x="12" y="13" width="40" height="44" rx="8" fill="url(#g1)"/>` +
    `<rect x="17" y="19" width="30" height="33" rx="4" fill="#FFFDF9"/>` +
    `<rect x="23" y="8" width="18" height="10" rx="4.5" fill="#8FA3C4"/>` +
    `<rect x="22" y="28" width="20" height="3.8" rx="1.9" fill="#94A3B8"/>` +
    `<rect x="22" y="36" width="20" height="3.8" rx="1.9" fill="#94A3B8"/>` +
    `<rect x="22" y="44" width="13" height="3.8" rx="1.9" fill="#94A3B8"/>`
  ),

  ui_import: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#1E6FD9"/></linearGradient></defs>` +
    `<path d="M12 36 V48 Q12 54 18 54 H46 Q52 54 52 48 V36" fill="none" stroke="url(#g1)" stroke-width="6.5" stroke-linecap="round"/>` +
    `<path d="M32 10 V38 M21 28 L32 39 L43 28" fill="none" stroke="#1CCB72" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`
  ),

  ui_wave_sound: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2596FF"/><stop offset=".5" stop-color="#7D52FF"/><stop offset="1" stop-color="#14C49B"/></linearGradient></defs>` +
    `<path d="M7 34 Q15 14 23 34 T39 34 T57 34" fill="none" stroke="url(#g1)" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M10 31 Q15 20 20 29" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`
  ),

  ui_bubble: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCEAFF"/></linearGradient></defs>` +
    `<path d="M12 13 H52 Q58 13 58 20 V39 Q58 46 52 46 H26 L14 55 V46 H12 Q6 46 6 39 V20 Q6 13 12 13z" fill="url(#g1)" stroke="#93C5FD" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<circle cx="22" cy="30" r="3.6" fill="#2596FF"/>` +
    `<circle cx="32" cy="30" r="3.6" fill="#7D52FF"/>` +
    `<circle cx="42" cy="30" r="3.6" fill="#14C49B"/>`
  ),

  ui_refresh: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4EE3B5"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient></defs>` +
    `<circle cx="32" cy="34" r="24" fill="#0369A1" opacity=".2"/>` +
    `<circle cx="32" cy="31" r="24" fill="url(#g1)"/>` +
    `<path d="M44 26 A13 13 0 1 0 43 39" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>` +
    `<path d="M46 17 V27 H36" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`
  ),

  ui_sound: SVG(
    `<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6AC9FF"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs>` +
    `<path d="M9 24 H20 L34 12 Q38 10 38 15 V49 Q38 54 34 52 L20 40 H9 Q6 40 6 36 V28 Q6 24 9 24z" fill="url(#g1)"/>` +
    `<path d="M44 23 Q50 32 44 41" fill="none" stroke="#7D52FF" stroke-width="4.5" stroke-linecap="round"/>` +
    `<path d="M51 16 Q61 32 51 48" fill="none" stroke="#FF4757" stroke-width="4.5" stroke-linecap="round"/>` +
    `<rect x="10" y="27" width="8" height="3.2" rx="1.6" fill="#fff" opacity=".45"/>`
  ),

  /* ===================== 3. NEUROGYM HAND GESTURES (14 — ANATOMICALLY EXACT) ===================== */
  // 1) Кулак: 4 сжатых пальца сверху + большой палец поперёк спереди
  hand_fist: SVG(
    HAND_DEFS +
    CUFF(18, 49, 28) +
    `<rect x="15" y="18" width="34" height="32" rx="13" fill="url(#hg1)"/>` +
    `<rect x="15" y="14" width="8.5" height="17" rx="4.2" fill="url(#hg2)"/>` +
    `<rect x="23.5" y="12.5" width="8.5" height="18.5" rx="4.2" fill="url(#hg2)"/>` +
    `<rect x="32" y="13" width="8.5" height="18" rx="4.2" fill="url(#hg2)"/>` +
    `<rect x="40.5" y="16" width="8.2" height="15" rx="4.1" fill="url(#hg2)"/>` +
    `<path d="M23.5 16 V28 M32 15.5 V28 M40.5 17.5 V28" stroke="#C87A4A" stroke-width="1.6" opacity=".42"/>` +
    `<rect x="14" y="28" width="24" height="10" rx="5" fill="url(#hg1)"/>` +
    `<path d="M18 30.8 H31" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>` +
    `<ellipse cx="27" cy="17" rx="4" ry="1.8" fill="#fff" opacity=".4"/>`
  ),

  // 2) Ладонь: 4 прямых пальца вместе + большой палец сбоку слева
  hand_palm: SVG(
    HAND_DEFS +
    CUFF(19, 50, 26) +
    `<rect x="9" y="27" width="9.5" height="18" rx="4.7" fill="url(#hg2)" transform="rotate(-26 14 36)"/>` +
    `<rect x="19" y="7" width="7.8" height="26" rx="3.9" fill="url(#hg1)"/>` +
    `<rect x="26.5" y="4.5" width="7.8" height="28.5" rx="3.9" fill="url(#hg1)"/>` +
    `<rect x="34" y="6.5" width="7.8" height="26.5" rx="3.9" fill="url(#hg1)"/>` +
    `<rect x="41.5" y="12" width="7.2" height="22" rx="3.6" fill="url(#hg1)"/>` +
    `<rect x="17" y="27" width="32" height="24" rx="11" fill="url(#hg1)"/>` +
    `<path d="M26.5 10 V27 M34 10 V27 M41.5 14 V27" stroke="#C87A4A" stroke-width="1.5" opacity=".36"/>` +
    `<path d="M22 39 Q32 34 42 40" fill="none" stroke="#C87A4A" stroke-width="1.8" stroke-linecap="round" opacity=".32"/>` +
    `<ellipse cx="27" cy="34" rx="6" ry="3" fill="#fff" opacity=".35" transform="rotate(-22 27 34)"/>`
  ),

  // 3) Ребро ладони: чистый профиль «карате» сбоку (прямое ребро ладони справа, большой палец впереди)
  hand_edge: SVG(
    HAND_DEFS +
    CUFF(24, 51, 18) +
    `<rect x="26" y="7" width="12" height="28" rx="6" fill="url(#hg2)" transform="rotate(4 32 21)"/>` +
    `<rect x="24" y="5" width="13.5" height="31" rx="6.7" fill="url(#hg1)"/>` +
    `<path d="M25 27 C20 27 16 23 17 18 C17.8 14.5 22 14.5 23.5 18 L26 25z" fill="url(#hg2)"/>` +
    `<rect x="23" y="26" width="16.5" height="26" rx="8.2" fill="url(#hg1)"/>` +
    `<path d="M35.5 10 V45" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".46"/>` +
    `<path d="M29 11 V24 M26 29 Q24 38 26 45" fill="none" stroke="#C87A4A" stroke-width="1.6" stroke-linecap="round" opacity=".38"/>` +
    `<ellipse cx="29.5" cy="11" rx="2.8" ry="1.8" fill="#fff" opacity=".38"/>`
  ),

  // 4) Раскрытая ладошка («Фонарики»): все 5 пальцев широко расставлены
  hand_open: SVG(
    HAND_DEFS +
    CUFF(20, 51, 24) +
    `<rect x="6" y="27" width="8.2" height="17" rx="4.1" fill="url(#hg2)" transform="rotate(-48 10 35)"/>` +
    `<rect x="14.5" y="10" width="7.2" height="23" rx="3.6" fill="url(#hg1)" transform="rotate(-22 18 22)"/>` +
    `<rect x="27" y="4" width="7.4" height="26" rx="3.7" fill="url(#hg1)"/>` +
    `<rect x="38.5" y="8" width="7.2" height="24" rx="3.6" fill="url(#hg1)" transform="rotate(17 42 20)"/>` +
    `<rect x="46" y="18" width="6.8" height="20" rx="3.4" fill="url(#hg1)" transform="rotate(36 49 28)"/>` +
    `<rect x="17" y="28" width="30" height="24" rx="11" fill="url(#hg1)"/>` +
    `<path d="M22 39 Q32 34 42 40" fill="none" stroke="#C87A4A" stroke-width="1.8" stroke-linecap="round" opacity=".32"/>` +
    `<ellipse cx="26" cy="34" rx="5.5" ry="2.8" fill="#fff" opacity=".38" transform="rotate(-20 26 34)"/>`
  ),

  // 5) Колечко (ОК): большой + указательный сомкнуты в чёткое кольцо, СТРОГО 3 пальца вверх
  hand_ring: SVG(
    HAND_DEFS +
    CUFF(21, 51, 24) +
    `<rect x="29" y="5" width="7.2" height="27" rx="3.6" fill="url(#hg1)" transform="rotate(-8 32 18)"/>` +
    `<rect x="38" y="8" width="7.2" height="25" rx="3.6" fill="url(#hg1)" transform="rotate(6 41 20)"/>` +
    `<rect x="45.5" y="14" width="6.6" height="21" rx="3.3" fill="url(#hg1)" transform="rotate(18 49 24)"/>` +
    `<rect x="21" y="27" width="27" height="25" rx="11" fill="url(#hg1)"/>` +
    `<circle cx="20.5" cy="27.5" r="9.2" fill="none" stroke="#DC8D59" stroke-width="6.6"/>` +
    `<circle cx="20.5" cy="27.5" r="9.2" fill="none" stroke="#FFE1C2" stroke-width="3.6"/>` +
    `<path d="M31 11 V23 M40 13 V24" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>`
  ),

  // 6) Щепотка (🤌): большой палец слева и 4 собранных пальца справа явно смыкаются кончиками вверх
  hand_pinch: SVG(
    HAND_DEFS +
    CUFF(25, 51, 20) +
    // нижняя часть ладони (узкое запястье -> шире к основанию пальцев)
    `<path d="M26 51 C24 44 21 38 22 31 C23 27 29 26 36 27 C42 28 46 33 45 41 C44 47 41 51 39 51z" fill="url(#hg1)"/>` +
    // указательный + средний + безымянный + мизинец (собранный пучок справа, наклонены влево к точке касания)
    `<rect x="33" y="10" width="7.2" height="22" rx="3.6" fill="url(#hg2)" transform="rotate(-12 36.6 21)"/>` +
    `<rect x="38.5" y="13" width="6.8" height="21" rx="3.4" fill="url(#hg2)" transform="rotate(-4 42 23.5)"/>` +
    `<rect x="27" y="10" width="7.8" height="23" rx="3.9" fill="url(#hg1)" transform="rotate(-18 31 21.5)"/>` +
    // большой палец слева, выгнутый дугой к кончикам собранных пальцев
    `<path d="M25 43 C15 41 11 33 14 23 C16.5 16 21.5 10.5 26 10.5 C29.5 10.5 30.5 14.5 28 17 C24.5 20 21 23 21.5 29 C22 33 25 35 28 36z" fill="url(#hg1)"/>` +
    // внутренний просвет между большим пальцем и пучком — главный признак щепотки
    `<path d="M23.5 28 C23 23 25 19.5 28 17.5 C29.5 21 30.5 24.5 29.5 28 C27.5 30 25 30 23.5 28z" fill="#A85D32" opacity=".42"/>` +
    // теневые линии между пальцами пучка
    `<path d="M33.5 13.5 C35 20 35.5 25 34.5 30 M39.5 16.5 C40.5 22 40.5 26.5 39.5 31" fill="none" stroke="#C87A4A" stroke-width="1.6" stroke-linecap="round" opacity=".52"/>` +
    // кончик касания (маленькая капля-точка) и блики
    `<ellipse cx="28" cy="11.2" rx="4.2" ry="2.2" fill="#FFE6CA" opacity=".9"/>` +
    `<path d="M16.5 25 C16.5 20 19 16 22.5 13.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>` +
    `<ellipse cx="36" cy="36" rx="2.6" ry="5.5" fill="#fff" opacity=".32" transform="rotate(-10 36 36)"/>`
  ),

  // 7) Чуть-чуть (🤏): чистая рука в профиль, большой и указательный пальцы образуют маленький зазор
  hand_small: SVG(
    HAND_DEFS +
    `<rect x="47" y="21" width="10" height="25" rx="5" fill="url(#hc1)"/>` +
    `<rect x="49" y="24" width="2.5" height="19" rx="1.25" fill="#fff" opacity=".38"/>` +
    `<rect x="29" y="20" width="20" height="27" rx="9.5" fill="url(#hg1)"/>` +
    `<path d="M34 21 H17 C11.5 21 9 23.5 9 26.5 C9 29.2 12 30.8 16.5 30.2 L33 28.5z" fill="url(#hg1)"/>` +
    `<path d="M33 45 H18.5 C12.5 45 10 42.2 10.5 39.2 C11 36.5 14 35.2 18 35.8 L32 37.5z" fill="url(#hg1)"/>` +
    `<rect x="26.5" y="29" width="12.5" height="5.6" rx="2.8" fill="url(#hg2)"/>` +
    `<rect x="28" y="34.5" width="11.5" height="5.4" rx="2.7" fill="url(#hg2)"/>` +
    `<rect x="30" y="39.8" width="10.5" height="5.2" rx="2.6" fill="url(#hg2)"/>` +
    `<path d="M32 23.5 L15 24" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".48"/>` +
    `<path d="M29 42.5 L17 42" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".3"/>` +
    `<path d="M27.5 32 H36 M29 37.2 H36.5" stroke="#C87A4A" stroke-width="1.3" stroke-linecap="round" opacity=".4"/>`
  ),

  // 8) Зайчик (✌): СТРОГО 2 пальца вверх (указательный и средний в форме V)
  hand_bunny: SVG(
    HAND_DEFS +
    CUFF(19, 51, 26) +
    `<rect x="19" y="5" width="8" height="28" rx="4" fill="url(#hg1)" transform="rotate(-14 23 19)"/>` +
    `<rect x="33" y="4" width="8" height="29" rx="4" fill="url(#hg1)" transform="rotate(14 37 18)"/>` +
    `<rect x="17" y="27" width="30" height="25" rx="11.5" fill="url(#hg1)"/>` +
    `<rect x="31" y="28" width="8.5" height="12" rx="4.2" fill="url(#hg2)"/>` +
    `<rect x="39" y="30" width="8" height="11" rx="4" fill="url(#hg2)"/>` +
    `<path d="M39 31 V39" stroke="#C87A4A" stroke-width="1.5" opacity=".4"/>` +
    `<rect x="16" y="34" width="21" height="9" rx="4.5" fill="url(#hg1)" transform="rotate(-10 26 38)"/>` +
    `<ellipse cx="21" cy="12" rx="2" ry="4" fill="#fff" opacity=".42" transform="rotate(-14 21 12)"/>` +
    `<ellipse cx="38" cy="11" rx="2" ry="4" fill="#fff" opacity=".42" transform="rotate(14 38 11)"/>`
  ),

  // 9) Коза (🤘): СТРОГО указательный (слева) и мизинец (справа) вверх, средние сжаты
  hand_goat: SVG(
    HAND_DEFS +
    CUFF(19, 51, 26) +
    `<rect x="15" y="5" width="7.8" height="28" rx="3.9" fill="url(#hg1)" transform="rotate(-8 19 19)"/>` +
    `<rect x="42" y="10" width="7.2" height="24" rx="3.6" fill="url(#hg1)" transform="rotate(10 45 22)"/>` +
    `<rect x="17" y="27" width="31" height="25" rx="11.5" fill="url(#hg1)"/>` +
    `<rect x="24" y="27" width="8.5" height="13" rx="4.2" fill="url(#hg2)"/>` +
    `<rect x="32.5" y="27" width="8.5" height="13" rx="4.2" fill="url(#hg2)"/>` +
    `<path d="M32.5 29 V39" stroke="#C87A4A" stroke-width="1.5" opacity=".4"/>` +
    `<rect x="20" y="34" width="22" height="9" rx="4.5" fill="url(#hg1)"/>` +
    `<ellipse cx="18" cy="12" rx="1.8" ry="4" fill="#fff" opacity=".42" transform="rotate(-8 18 12)"/>` +
    `<ellipse cx="45" cy="16" rx="1.6" ry="3.5" fill="#fff" opacity=".42" transform="rotate(10 45 16)"/>`
  ),

  // 10) Вилка (🖖): СТРОГО 2+2 — плотные пары (указательный+средний) слева и (безымянный+мизинец) справа, широкий V-промежуток
  hand_fork: SVG(
    HAND_DEFS +
    CUFF(20, 51, 24) +
    `<rect x="6.5" y="30" width="8" height="15" rx="4" fill="url(#hg2)" transform="rotate(-48 10.5 37.5)"/>` +
    `<g transform="rotate(-15 24 31)">` +
    `<rect x="15.5" y="9" width="7.2" height="24" rx="3.6" fill="url(#hg1)"/>` +
    `<rect x="22" y="5" width="7.2" height="28" rx="3.6" fill="url(#hg1)"/>` +
    `<path d="M22.3 10.5 V27" stroke="#C87A4A" stroke-width="1.6" stroke-linecap="round" opacity=".46"/>` +
    `<ellipse cx="18.6" cy="14.5" rx="1.4" ry="3.5" fill="#fff" opacity=".36"/>` +
    `<ellipse cx="25.1" cy="10.5" rx="1.4" ry="3.5" fill="#fff" opacity=".38"/>` +
    `</g>` +
    `<g transform="rotate(15 40 31)">` +
    `<rect x="34.8" y="6" width="7.2" height="27" rx="3.6" fill="url(#hg1)"/>` +
    `<rect x="41.3" y="10.5" width="6.9" height="22.5" rx="3.4" fill="url(#hg1)"/>` +
    `<path d="M41.6 12 V27" stroke="#C87A4A" stroke-width="1.6" stroke-linecap="round" opacity=".46"/>` +
    `<ellipse cx="37.9" cy="11.5" rx="1.4" ry="3.5" fill="#fff" opacity=".38"/>` +
    `<ellipse cx="44.2" cy="16" rx="1.3" ry="3.2" fill="#fff" opacity=".34"/>` +
    `</g>` +
    `<rect x="17" y="28" width="30" height="24" rx="11" fill="url(#hg1)"/>` +
    `<path d="M22 39 Q32 34 42 40" fill="none" stroke="#C87A4A" stroke-width="1.6" stroke-linecap="round" opacity=".34"/>` +
    `<ellipse cx="26" cy="34" rx="5" ry="2.6" fill="#fff" opacity=".36" transform="rotate(-20 26 34)"/>`
  ),

  // 11) Указательный палец (👆): СТРОГО 1 палец вверх
  hand_point: SVG(
    HAND_DEFS +
    CUFF(20, 51, 24) +
    `<rect x="19" y="5" width="8.6" height="30" rx="4.3" fill="url(#hg1)"/>` +
    `<rect x="17" y="27" width="30" height="25" rx="11.5" fill="url(#hg1)"/>` +
    `<rect x="27" y="25" width="8" height="14" rx="4" fill="url(#hg2)"/>` +
    `<rect x="34.5" y="26.5" width="7.8" height="13" rx="3.9" fill="url(#hg2)"/>` +
    `<rect x="41.5" y="29" width="7" height="12" rx="3.5" fill="url(#hg2)"/>` +
    `<rect x="16" y="34" width="20" height="8.5" rx="4.2" fill="url(#hg1)"/>` +
    `<ellipse cx="22.5" cy="12" rx="2" ry="4.5" fill="#fff" opacity=".45"/>`
  ),

  // 12) Хлопок в ладоши (👏)
  hand_clap: SVG(
    HAND_DEFS +
    `<path d="M23 12 L19 5 M32 10 V3 M41 12 L45 5" stroke="#FF7029" stroke-width="3.8" stroke-linecap="round"/>` +
    `<g transform="rotate(-14 25 44)">` +
    `<rect x="14" y="16" width="6" height="20" rx="3" fill="url(#hg2)"/>` +
    `<rect x="20" y="13" width="6" height="23" rx="3" fill="url(#hg2)"/>` +
    `<rect x="26" y="16" width="5.6" height="20" rx="2.8" fill="url(#hg2)"/>` +
    `<rect x="14" y="30" width="18" height="21" rx="8" fill="url(#hg2)"/>` +
    `<rect x="14" y="48" width="16" height="9" rx="4.5" fill="url(#hc1)"/>` +
    `</g>` +
    `<g transform="rotate(14 39 44)">` +
    `<rect x="32" y="16" width="6" height="20" rx="3" fill="url(#hg1)"/>` +
    `<rect x="38" y="13" width="6" height="23" rx="3" fill="url(#hg1)"/>` +
    `<rect x="44" y="16" width="5.6" height="20" rx="2.8" fill="url(#hg1)"/>` +
    `<rect x="32" y="30" width="18" height="21" rx="8" fill="url(#hg1)"/>` +
    `<rect x="34" y="48" width="16" height="9" rx="4.5" fill="url(#hc1)"/>` +
    `</g>`
  ),

  // 13) Две руки вверх (🙌)
  hand_two: SVG(
    HAND_DEFS +
    `<path d="M32 5 V12 M23 8 L25.5 14 M41 8 L38.5 14" stroke="#FF7029" stroke-width="3.5" stroke-linecap="round"/>` +
    `<g transform="translate(0 7) scale(0.9)">` +
    `<rect x="4" y="18" width="6" height="18" rx="3" fill="url(#hg1)" transform="rotate(-14 7 27)"/>` +
    `<rect x="10.5" y="14" width="6.2" height="22" rx="3.1" fill="url(#hg1)"/>` +
    `<rect x="17" y="15" width="6.2" height="21" rx="3.1" fill="url(#hg1)"/>` +
    `<rect x="23.5" y="19" width="5.6" height="17" rx="2.8" fill="url(#hg1)"/>` +
    `<rect x="6" y="31" width="23" height="22" rx="9" fill="url(#hg1)"/>` +
    `<rect x="8" y="50" width="19" height="9" rx="4.5" fill="url(#hc1)"/>` +
    `</g>` +
    `<g transform="translate(64 7) scale(-0.9 0.9)">` +
    `<rect x="4" y="18" width="6" height="18" rx="3" fill="url(#hg1)" transform="rotate(-14 7 27)"/>` +
    `<rect x="10.5" y="14" width="6.2" height="22" rx="3.1" fill="url(#hg1)"/>` +
    `<rect x="17" y="15" width="6.2" height="21" rx="3.1" fill="url(#hg1)"/>` +
    `<rect x="23.5" y="19" width="5.6" height="17" rx="2.8" fill="url(#hg1)"/>` +
    `<rect x="6" y="31" width="23" height="22" rx="9" fill="url(#hg1)"/>` +
    `<rect x="8" y="50" width="19" height="9" rx="4.5" fill="url(#hc1)"/>` +
    `</g>`
  ),

  // 14) Тёплые ладошки вверх (🤲)
  hand_palms_up: SVG(
    HAND_DEFS +
    `<path d="M22 21 Q25 14 22 9 M32 19 Q35 12 32 7 M42 21 Q45 14 42 9" fill="none" stroke="#FF7029" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M5 30 Q6 49 20 51 H30 V33 Q23 33 18 26 Q14 21 11 24 Q8 26 11 31 Q6 27 5 30z" fill="url(#hg1)"/>` +
    `<path d="M59 30 Q58 49 44 51 H34 V33 Q41 33 46 26 Q50 21 53 24 Q56 26 53 31 Q58 27 59 30z" fill="url(#hg1)"/>` +
    `<path d="M12 40 Q20 45 28 42 M52 40 Q44 45 36 42" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>` +
    `<rect x="13" y="49" width="17" height="9.5" rx="4.7" fill="url(#hc1)"/>` +
    `<rect x="34" y="49" width="17" height="9.5" rx="4.7" fill="url(#hc1)"/>`
  )
};

module.exports = PACK;
