#!/usr/bin/env node
'use strict';
/**
 * Scans all web/*.js files for emojis and generates:
 *   1) docs/EMOJI_ART_SPEC.md   — designer-ready art specification
 *   2) docs/emoji_art_spec.csv  — spreadsheet-ready UTF-8 BOM CSV
 *   3) web/art.js               — classic browser script window.KBArt (art registry + renderer)
 *
 * Usage: node tools/export_emoji_spec.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WEB_FILES = ['app.js', 'engine.js', 'modules.js', 'reading.js', 'drawing.js', 'paywall.js'];

// Categories:
//   hero  — already rendered by original SVG heroes in app.js (renderPic)
//   game  — gameplay object / card / sticker illustration (WebP 192x192, transparent BG)
//   hand  — neurogym hand gesture (draw/polish manually — AI often breaks finger counts)
//   shape — color dot / geometric shape (crisp inline SVG)
//   ui    — small UI button / badge / navigation icon (unified SVG icon pack)
const CATALOG = {
  // === HEROES (already SVG via renderPic) ===
  '🐻': { id: 'hero_bear', cat: 'hero', sub: 'Герои', ru: 'Мишутка (уже SVG)', prio: 'Готово', note: 'Заменяется в renderPic (кроме 🐻‍❄️)' },
  '🦊': { id: 'hero_fox', cat: 'hero', sub: 'Герои', ru: 'Лисичка (уже SVG)', prio: 'Готово', note: 'Заменяется в renderPic' },
  '🐰': { id: 'hero_bunny', cat: 'hero', sub: 'Герои', ru: 'Зайка (уже SVG)', prio: 'Готово', note: 'Заменяется в renderPic' },
  '🐇': { id: 'hero_bunny_alt', cat: 'hero', sub: 'Герои', ru: 'Зайка-силуэт (уже SVG)', prio: 'Готово', note: 'Заменяется в renderPic' },
  '🦉': { id: 'hero_owl', cat: 'hero', sub: 'Герои', ru: 'Совушка (уже SVG)', prio: 'Готово', note: 'Заменяется в renderPic' },
  '🦔': { id: 'hero_hedgehog', cat: 'hero', sub: 'Герои', ru: 'Ёжик (уже SVG)', prio: 'Готово', note: 'Заменяется в renderPic' },

  // === GAME: ANIMALS ===
  '🐱': { id: 'ani_cat', cat: 'game', sub: 'Животные', ru: 'Кот / котёнок', prio: 'P1', note: '' },
  '🐟': { id: 'ani_fish', cat: 'game', sub: 'Животные', ru: 'Рыбка', prio: 'P1', note: '' },
  '🐘': { id: 'ani_elephant', cat: 'game', sub: 'Животные', ru: 'Слон', prio: 'P1', note: '' },
  '🦋': { id: 'ani_butterfly', cat: 'game', sub: 'Животные', ru: 'Бабочка', prio: 'P1', note: '' },
  '🦆': { id: 'ani_duck', cat: 'game', sub: 'Животные', ru: 'Утка', prio: 'P1', note: '' },
  '🐣': { id: 'ani_chick_egg', cat: 'game', sub: 'Животные', ru: 'Цыплёнок в скорлупе', prio: 'P1', note: 'Близко к 🐥 (можно сделать общим)' },
  '🐥': { id: 'ani_chick', cat: 'game', sub: 'Животные', ru: 'Цыплёнок', prio: 'P1', note: 'Близко к 🐣' },
  '🐝': { id: 'ani_bee', cat: 'game', sub: 'Животные', ru: 'Пчёлка', prio: 'P1', note: '' },
  '🐄': { id: 'ani_cow', cat: 'game', sub: 'Животные', ru: 'Корова', prio: 'P1', note: 'Дубль по смыслу с 🐮' },
  '🐮': { id: 'ani_cow_face', cat: 'game', sub: 'Животные', ru: 'Корова (мордочка)', prio: 'P2', note: 'Можно использовать ani_cow' },
  '🐦': { id: 'ani_bird', cat: 'game', sub: 'Животные', ru: 'Птичка', prio: 'P1', note: '' },
  '🐔': { id: 'ani_chicken', cat: 'game', sub: 'Животные', ru: 'Курочка', prio: 'P1', note: '' },
  '🐓': { id: 'ani_rooster', cat: 'game', sub: 'Животные', ru: 'Петух', prio: 'P2', note: '' },
  '🐺': { id: 'ani_wolf', cat: 'game', sub: 'Животные', ru: 'Волк', prio: 'P1', note: '' },
  '🐶': { id: 'ani_dog', cat: 'game', sub: 'Животные', ru: 'Собачка', prio: 'P1', note: 'Дубль по смыслу с 🐕' },
  '🐕': { id: 'ani_dog_full', cat: 'game', sub: 'Животные', ru: 'Собака (в рост)', prio: 'P2', note: 'Можно использовать ani_dog' },
  '🐸': { id: 'ani_frog', cat: 'game', sub: 'Животные', ru: 'Лягушка', prio: 'P1', note: '' },
  '🐐': { id: 'ani_goat', cat: 'game', sub: 'Животные', ru: 'Коза', prio: 'P1', note: '' },
  '🐭': { id: 'ani_mouse', cat: 'game', sub: 'Животные', ru: 'Мышка', prio: 'P1', note: '' },
  '🐢': { id: 'ani_turtle', cat: 'game', sub: 'Животные', ru: 'Черепаха', prio: 'P1', note: '' },
  '🪲': { id: 'ani_beetle', cat: 'game', sub: 'Животные', ru: 'Жук', prio: 'P1', note: '' },
  '🦒': { id: 'ani_giraffe', cat: 'game', sub: 'Животные', ru: 'Жираф', prio: 'P2', note: '' },
  '🐷': { id: 'ani_pig', cat: 'game', sub: 'Животные', ru: 'Поросёнок', prio: 'P2', note: '' },
  '🐯': { id: 'ani_tiger', cat: 'game', sub: 'Животные', ru: 'Тигр', prio: 'P2', note: '' },
  '🐬': { id: 'ani_dolphin', cat: 'game', sub: 'Животные', ru: 'Дельфин', prio: 'P2', note: '' },
  '🐙': { id: 'ani_octopus', cat: 'game', sub: 'Животные', ru: 'Осьминог', prio: 'P2', note: '' },
  '🐿': { id: 'ani_squirrel', cat: 'game', sub: 'Животные', ru: 'Белка', prio: 'P2', note: '' },
  '🐌': { id: 'ani_snail', cat: 'game', sub: 'Животные', ru: 'Улитка', prio: 'P2', note: '' },
  '🐛': { id: 'ani_caterpillar', cat: 'game', sub: 'Животные', ru: 'Гусеница', prio: 'P2', note: '' },
  '🐋': { id: 'ani_whale', cat: 'game', sub: 'Животные', ru: 'Кит', prio: 'P2', note: 'Дубль с 🐳' },
  '🐳': { id: 'ani_whale_cute', cat: 'game', sub: 'Животные', ru: 'Кит с фонтанчиком', prio: 'P2', note: 'Можно объединить с ani_whale' },
  '🦅': { id: 'ani_eagle', cat: 'game', sub: 'Животные', ru: 'Орёл', prio: 'P2', note: '' },
  '🦕': { id: 'ani_dino', cat: 'game', sub: 'Животные', ru: 'Динозавр (наклейка)', prio: 'P2', note: '' },
  '🐠': { id: 'ani_tropfish', cat: 'game', sub: 'Животные', ru: 'Тропическая рыбка', prio: 'P2', note: '' },
  '🦀': { id: 'ani_crab', cat: 'game', sub: 'Животные', ru: 'Краб', prio: 'P2', note: '' },
  '🐑': { id: 'ani_sheep', cat: 'game', sub: 'Животные', ru: 'Овечка', prio: 'P2', note: '' },
  '🐴': { id: 'ani_horse', cat: 'game', sub: 'Животные', ru: 'Лошадка', prio: 'P2', note: '' },
  '🐧': { id: 'ani_penguin', cat: 'game', sub: 'Животные', ru: 'Пингвин', prio: 'P2', note: '' },
  '🐻‍❄': { id: 'ani_polar_bear', cat: 'game', sub: 'Животные', ru: 'Белый медведь', prio: 'P2', note: 'Отдельно от бурого Мишутки' },
  '🦭': { id: 'ani_seal', cat: 'game', sub: 'Животные', ru: 'Тюлень', prio: 'P2', note: '' },

  // === GAME: FOOD / FRUITS / VEGGIES ===
  '🍓': { id: 'food_strawberry', cat: 'game', sub: 'Еда и плоды', ru: 'Клубника / ягодка', prio: 'P1', note: 'Очень частая (29 вхождений)' },
  '🍎': { id: 'food_apple_red', cat: 'game', sub: 'Еда и плоды', ru: 'Красное яблоко', prio: 'P1', note: 'Очень частая (25 вхождений)' },
  '🍏': { id: 'food_apple_green', cat: 'game', sub: 'Еда и плоды', ru: 'Зелёное яблоко', prio: 'P1', note: '' },
  '🍄': { id: 'food_mushroom', cat: 'game', sub: 'Еда и плоды', ru: 'Грибок', prio: 'P1', note: '' },
  '🥕': { id: 'food_carrot', cat: 'game', sub: 'Еда и плоды', ru: 'Морковка', prio: 'P1', note: '' },
  '🍐': { id: 'food_pear', cat: 'game', sub: 'Еда и плоды', ru: 'Груша', prio: 'P1', note: '' },
  '🍌': { id: 'food_banana', cat: 'game', sub: 'Еда и плоды', ru: 'Банан', prio: 'P1', note: '' },
  '🧀': { id: 'food_cheese', cat: 'game', sub: 'Еда и плоды', ru: 'Сыр', prio: 'P1', note: '' },
  '🍋': { id: 'food_lemon', cat: 'game', sub: 'Еда и плоды', ru: 'Лимон', prio: 'P1', note: '' },
  '🍯': { id: 'food_honey', cat: 'game', sub: 'Еда и плоды', ru: 'Горшочек мёда', prio: 'P1', note: '' },
  '🍪': { id: 'food_cookie', cat: 'game', sub: 'Еда и плоды', ru: 'Печенье', prio: 'P1', note: '' },
  '🌰': { id: 'food_nut', cat: 'game', sub: 'Еда и плоды', ru: 'Орешек / каштан', prio: 'P1', note: '' },
  '🧃': { id: 'food_juice', cat: 'game', sub: 'Еда и плоды', ru: 'Сок', prio: 'P1', note: '' },
  '🍞': { id: 'food_bread', cat: 'game', sub: 'Еда и плоды', ru: 'Хлеб / булка', prio: 'P1', note: '' },
  '🥛': { id: 'food_milk', cat: 'game', sub: 'Еда и плоды', ru: 'Стакан молока', prio: 'P1', note: '' },
  '🍉': { id: 'food_watermelon', cat: 'game', sub: 'Еда и плоды', ru: 'Арбуз', prio: 'P1', note: '' },
  '🍲': { id: 'food_soup', cat: 'game', sub: 'Еда и плоды', ru: 'Суп', prio: 'P1', note: '' },
  '🍦': { id: 'food_icecream', cat: 'game', sub: 'Еда и плоды', ru: 'Мороженое', prio: 'P1', note: '' },
  '🍳': { id: 'food_egg', cat: 'game', sub: 'Еда и плоды', ru: 'Яичница', prio: 'P2', note: '' },
  '🍵': { id: 'food_tea', cat: 'game', sub: 'Еда и плоды', ru: 'Чашка чая', prio: 'P2', note: '' },
  '🥣': { id: 'food_porridge', cat: 'game', sub: 'Еда и плоды', ru: 'Миска каши', prio: 'P2', note: '' },
  '🍇': { id: 'food_grapes', cat: 'game', sub: 'Еда и плоды', ru: 'Виноград', prio: 'P2', note: '' },
  '🫐': { id: 'food_blueberry', cat: 'game', sub: 'Еда и плоды', ru: 'Черника / голубика', prio: 'P2', note: '' },
  '🌶': { id: 'food_pepper', cat: 'game', sub: 'Еда и плоды', ru: 'Перец', prio: 'P2', note: '' },
  '🧅': { id: 'food_onion', cat: 'game', sub: 'Еда и плоды', ru: 'Лук', prio: 'P2', note: '' },
  '🥒': { id: 'food_cucumber', cat: 'game', sub: 'Еда и плоды', ru: 'Огурец', prio: 'P2', note: '' },
  '🍅': { id: 'food_tomato', cat: 'game', sub: 'Еда и плоды', ru: 'Помидор', prio: 'P2', note: '' },
  '🧁': { id: 'food_cupcake', cat: 'game', sub: 'Еда и плоды', ru: 'Кекс', prio: 'P2', note: '' },

  // === GAME: NATURE / SPACE / WEATHER / PLANTS ===
  '⭐': { id: 'nat_star', cat: 'game', sub: 'Природа и космос', ru: 'Звёздочка', prio: 'P1', note: '' },
  '🌟': { id: 'nat_star_glow', cat: 'game', sub: 'Природа и космос', ru: 'Сияющая звезда', prio: 'P2', note: 'Можно объединить с nat_star' },
  '🌙': { id: 'nat_moon', cat: 'game', sub: 'Природа и космос', ru: 'Месяц / луна', prio: 'P1', note: '' },
  '🌕': { id: 'nat_moon_full', cat: 'game', sub: 'Природа и космос', ru: 'Полная луна', prio: 'P1', note: '' },
  '🌑': { id: 'nat_moon_new', cat: 'game', sub: 'Природа и космос', ru: 'Тёмная луна (узоры)', prio: 'P1', note: '' },
  '🌓': { id: 'nat_moon_half', cat: 'game', sub: 'Природа и космос', ru: 'Полумесяц (узоры)', prio: 'P2', note: '' },
  '🌗': { id: 'nat_moon_half2', cat: 'game', sub: 'Природа и космос', ru: 'Убывающая луна', prio: 'P2', note: '' },
  '☀': { id: 'nat_sun', cat: 'game', sub: 'Природа и космос', ru: 'Солнышко', prio: 'P1', note: '' },
  '🌲': { id: 'nat_pine', cat: 'game', sub: 'Природа и космос', ru: 'Ёлочка / лес', prio: 'P1', note: '' },
  '🌳': { id: 'nat_tree', cat: 'game', sub: 'Природа и космос', ru: 'Дерево', prio: 'P1', note: '' },
  '🌸': { id: 'nat_flower_pink', cat: 'game', sub: 'Природа и космос', ru: 'Розовый цветок', prio: 'P1', note: '' },
  '🌹': { id: 'nat_rose', cat: 'game', sub: 'Природа и космос', ru: 'Роза', prio: 'P1', note: '' },
  '🌻': { id: 'nat_sunflower', cat: 'game', sub: 'Природа и космос', ru: 'Подсолнух', prio: 'P1', note: '' },
  '🌼': { id: 'nat_daisy', cat: 'game', sub: 'Природа и космос', ru: 'Ромашка', prio: 'P1', note: '' },
  '🌷': { id: 'nat_tulip', cat: 'game', sub: 'Природа и космос', ru: 'Тюльпан', prio: 'P1', note: '' },
  '🌺': { id: 'nat_hibiscus', cat: 'game', sub: 'Природа и космос', ru: 'Красный цветок', prio: 'P1', note: '' },
  '🍀': { id: 'nat_clover', cat: 'game', sub: 'Природа и космос', ru: 'Клевер / листик', prio: 'P1', note: '' },
  '🌿': { id: 'nat_leaf', cat: 'game', sub: 'Природа и космос', ru: 'Веточка зелени', prio: 'P2', note: '' },
  '🌱': { id: 'nat_sprout', cat: 'game', sub: 'Природа и космос', ru: 'Росток', prio: 'P2', note: '' },
  '🍂': { id: 'nat_autumn_leaf', cat: 'game', sub: 'Природа и космос', ru: 'Осенний лист', prio: 'P1', note: '' },
  '🍁': { id: 'nat_maple_leaf', cat: 'game', sub: 'Природа и космос', ru: 'Кленовый лист', prio: 'P2', note: '' },
  '🌊': { id: 'nat_wave', cat: 'game', sub: 'Природа и космос', ru: 'Морская волна', prio: 'P1', note: '' },
  '💧': { id: 'nat_drop', cat: 'game', sub: 'Природа и космос', ru: 'Капля воды', prio: 'P1', note: '' },
  '🌈': { id: 'nat_rainbow', cat: 'game', sub: 'Природа и космос', ru: 'Радуга', prio: 'P1', note: '' },
  '❄': { id: 'nat_snowflake', cat: 'game', sub: 'Природа и космос', ru: 'Снежинка', prio: 'P1', note: '' },
  '☁': { id: 'nat_cloud', cat: 'game', sub: 'Природа и космос', ru: 'Облако', prio: 'P1', note: '' },
  '🌧': { id: 'nat_rain', cat: 'game', sub: 'Природа и космос', ru: 'Дождик', prio: 'P1', note: '' },
  '🌨': { id: 'nat_snowcloud', cat: 'game', sub: 'Природа и космос', ru: 'Снегопад', prio: 'P2', note: '' },
  '⛄': { id: 'nat_snowman', cat: 'game', sub: 'Природа и космос', ru: 'Снеговик', prio: 'P1', note: '' },
  '⛰': { id: 'nat_mountain', cat: 'game', sub: 'Природа и космос', ru: 'Гора', prio: 'P2', note: '' },
  '🪨': { id: 'nat_rock', cat: 'game', sub: 'Природа и космос', ru: 'Камень', prio: 'P2', note: '' },
  '🌌': { id: 'nat_galaxy', cat: 'game', sub: 'Природа и космос', ru: 'Галактика', prio: 'P2', note: '' },
  '🪐': { id: 'nat_saturn', cat: 'game', sub: 'Природа и космос', ru: 'Сатурн', prio: 'P2', note: '' },
  '☄': { id: 'nat_comet', cat: 'game', sub: 'Природа и космос', ru: 'Комета', prio: 'P2', note: '' },
  '🔥': { id: 'nat_fire', cat: 'game', sub: 'Природа и космос', ru: 'Огонёк / костёр', prio: 'P2', note: '' },
  '🧊': { id: 'nat_ice', cat: 'game', sub: 'Природа и космос', ru: 'Льдинка', prio: 'P2', note: '' },
  '🐚': { id: 'nat_shell', cat: 'game', sub: 'Природа и космос', ru: 'Ракушка', prio: 'P2', note: '' },
  '🎄': { id: 'nat_xmas_tree', cat: 'game', sub: 'Природа и космос', ru: 'Новогодняя ёлка', prio: 'P2', note: '' },
  '🎃': { id: 'nat_pumpkin', cat: 'game', sub: 'Природа и космос', ru: 'Тыква', prio: 'P2', note: '' },

  // === GAME: OBJECTS / TRANSPORT / CLOTHES / PLACES ===
  '🚀': { id: 'obj_rocket', cat: 'game', sub: 'Транспорт и предметы', ru: 'Ракета', prio: 'P1', note: 'Ключевая иконка Космодрома' },
  '🚗': { id: 'obj_car', cat: 'game', sub: 'Транспорт и предметы', ru: 'Машинка', prio: 'P1', note: '' },
  '🚲': { id: 'obj_bike', cat: 'game', sub: 'Транспорт и предметы', ru: 'Велосипед', prio: 'P1', note: '' },
  '⛵': { id: 'obj_boat', cat: 'game', sub: 'Транспорт и предметы', ru: 'Кораблик', prio: 'P1', note: '' },
  '🚌': { id: 'obj_bus', cat: 'game', sub: 'Транспорт и предметы', ru: 'Автобус', prio: 'P1', note: '' },
  '🚂': { id: 'obj_train', cat: 'game', sub: 'Транспорт и предметы', ru: 'Паровозик', prio: 'P1', note: '' },
  '✈': { id: 'obj_plane', cat: 'game', sub: 'Транспорт и предметы', ru: 'Самолёт', prio: 'P2', note: '' },
  '🛰': { id: 'obj_satellite', cat: 'game', sub: 'Транспорт и предметы', ru: 'Спутник', prio: 'P2', note: '' },
  '🏠': { id: 'obj_house', cat: 'game', sub: 'Транспорт и предметы', ru: 'Домик', prio: 'P1', note: 'Близко к 🏡' },
  '🏡': { id: 'obj_house_garden', cat: 'game', sub: 'Транспорт и предметы', ru: 'Домик с садом / ферма', prio: 'P1', note: '' },
  '🌉': { id: 'obj_bridge', cat: 'game', sub: 'Транспорт и предметы', ru: 'Мост', prio: 'P2', note: '' },
  '🛣': { id: 'obj_road', cat: 'game', sub: 'Транспорт и предметы', ru: 'Дорога', prio: 'P2', note: '' },
  '🏖': { id: 'obj_beach', cat: 'game', sub: 'Транспорт и предметы', ru: 'Пляж (лето)', prio: 'P2', note: '' },
  '⚽': { id: 'obj_ball', cat: 'game', sub: 'Транспорт и предметы', ru: 'Футбольный мяч', prio: 'P1', note: '' },
  '🏀': { id: 'obj_basketball', cat: 'game', sub: 'Транспорт и предметы', ru: 'Баскетбольный мяч', prio: 'P2', note: '' },
  '🎈': { id: 'obj_balloon', cat: 'game', sub: 'Транспорт и предметы', ru: 'Воздушный шарик', prio: 'P1', note: '' },
  '📚': { id: 'obj_books', cat: 'game', sub: 'Транспорт и предметы', ru: 'Стопка книг', prio: 'P1', note: '' },
  '📖': { id: 'obj_book_open', cat: 'game', sub: 'Транспорт и предметы', ru: 'Открытая книга', prio: 'P1', note: '' },
  '✏': { id: 'obj_pencil', cat: 'game', sub: 'Транспорт и предметы', ru: 'Карандаш', prio: 'P1', note: '' },
  '📐': { id: 'obj_ruler', cat: 'game', sub: 'Транспорт и предметы', ru: 'Линейка / угольник', prio: 'P2', note: '' },
  '🎩': { id: 'obj_tophat', cat: 'game', sub: 'Транспорт и предметы', ru: 'Шляпа / цилиндр', prio: 'P1', note: '' },
  '👑': { id: 'obj_crown', cat: 'game', sub: 'Транспорт и предметы', ru: 'Корона', prio: 'P2', note: '' },
  '👓': { id: 'obj_glasses', cat: 'game', sub: 'Транспорт и предметы', ru: 'Очки', prio: 'P2', note: '' },
  '🎀': { id: 'obj_bow', cat: 'game', sub: 'Транспорт и предметы', ru: 'Бантик', prio: 'P2', note: '' },
  '🧢': { id: 'obj_cap', cat: 'game', sub: 'Транспорт и предметы', ru: 'Кепка', prio: 'P2', note: '' },
  '🧥': { id: 'obj_coat', cat: 'game', sub: 'Транспорт и предметы', ru: 'Шуба / пальто', prio: 'P2', note: '' },
  '👟': { id: 'obj_sneaker', cat: 'game', sub: 'Транспорт и предметы', ru: 'Кроссовок', prio: 'P1', note: '' },
  '🥾': { id: 'obj_boot', cat: 'game', sub: 'Транспорт и предметы', ru: 'Ботинок', prio: 'P2', note: '' },
  '🧦': { id: 'obj_socks', cat: 'game', sub: 'Транспорт и предметы', ru: 'Носки', prio: 'P2', note: '' },
  '🧤': { id: 'obj_gloves', cat: 'game', sub: 'Транспорт и предметы', ru: 'Варежки', prio: 'P2', note: '' },
  '🧣': { id: 'obj_scarf', cat: 'game', sub: 'Транспорт и предметы', ru: 'Шарф', prio: 'P2', note: '' },
  '☂': { id: 'obj_umbrella', cat: 'game', sub: 'Транспорт и предметы', ru: 'Зонтик', prio: 'P1', note: 'Дубль с ☔' },
  '☔': { id: 'obj_umbrella_rain', cat: 'game', sub: 'Транспорт и предметы', ru: 'Зонт под дождём', prio: 'P2', note: '' },
  '🍽': { id: 'obj_plate', cat: 'game', sub: 'Транспорт и предметы', ru: 'Тарелка и приборы', prio: 'P2', note: '' },
  '🫖': { id: 'obj_teapot', cat: 'game', sub: 'Транспорт и предметы', ru: 'Чайник', prio: 'P2', note: '' },
  '🧼': { id: 'obj_soap', cat: 'game', sub: 'Транспорт и предметы', ru: 'Мыло', prio: 'P2', note: '' },
  '🎁': { id: 'obj_gift', cat: 'game', sub: 'Транспорт и предметы', ru: 'Подарок', prio: 'P2', note: '' },
  '🔑': { id: 'obj_key', cat: 'game', sub: 'Транспорт и предметы', ru: 'Ключ', prio: 'P2', note: '' },
  '🔔': { id: 'obj_bell', cat: 'game', sub: 'Транспорт и предметы', ru: 'Колокольчик', prio: 'P2', note: '' },
  '🧩': { id: 'obj_puzzle', cat: 'game', sub: 'Транспорт и предметы', ru: 'Пазл', prio: 'P2', note: '' },
  '🥁': { id: 'obj_drum', cat: 'game', sub: 'Транспорт и предметы', ru: 'Барабан', prio: 'P2', note: '' },
  '🎿': { id: 'obj_ski', cat: 'game', sub: 'Транспорт и предметы', ru: 'Лыжи', prio: 'P2', note: '' },
  '🛷': { id: 'obj_sled', cat: 'game', sub: 'Транспорт и предметы', ru: 'Санки', prio: 'P2', note: '' },
  '🔨': { id: 'obj_hammer', cat: 'game', sub: 'Транспорт и предметы', ru: 'Молоток', prio: 'P2', note: '' },
  '🧸': { id: 'obj_teddy', cat: 'game', sub: 'Транспорт и предметы', ru: 'Плюшевый мишка', prio: 'P2', note: '' },
  '🪑': { id: 'obj_chair', cat: 'game', sub: 'Транспорт и предметы', ru: 'Стул', prio: 'P2', note: '' },
  '🚿': { id: 'obj_watering', cat: 'game', sub: 'Транспорт и предметы', ru: 'Полив / душ (сказка)', prio: 'P2', note: '' },
  '🚩': { id: 'obj_flag', cat: 'game', sub: 'Транспорт и предметы', ru: 'Флаг на Луне', prio: 'P2', note: '' },
  '🔍': { id: 'obj_loupe', cat: 'game', sub: 'Транспорт и предметы', ru: 'Лупа сыщика', prio: 'P2', note: '' },
  '🐾': { id: 'obj_paws', cat: 'game', sub: 'Транспорт и предметы', ru: 'Следы лапок', prio: 'P2', note: '' },
  '🧺': { id: 'obj_basket', cat: 'game', sub: 'Транспорт и предметы', ru: 'Корзинка', prio: 'P2', note: '' },

  // === GAME: PEOPLE / CHARACTERS / EXPRESSIONS ===
  '👩': { id: 'ppl_mom', cat: 'game', sub: 'Люди и эмоции', ru: 'Мама', prio: 'P1', note: 'Очень заметна в «Собери слово: МАМА»' },
  '👧': { id: 'ppl_girl', cat: 'game', sub: 'Люди и эмоции', ru: 'Девочка', prio: 'P1', note: '' },
  '🧑‍🚀': { id: 'ppl_astronaut', cat: 'game', sub: 'Люди и эмоции', ru: 'Космонавт', prio: 'P2', note: '' },
  '🧙': { id: 'ppl_wizard', cat: 'game', sub: 'Люди и эмоции', ru: 'Волшебник (наряд)', prio: 'P2', note: '' },
  '🏃': { id: 'ppl_run', cat: 'game', sub: 'Люди и эмоции', ru: 'Бежит (действие)', prio: 'P2', note: '' },
  '🏊': { id: 'ppl_swim', cat: 'game', sub: 'Люди и эмоции', ru: 'Плавание (лето)', prio: 'P2', note: '' },
  '😴': { id: 'ppl_sleep', cat: 'game', sub: 'Люди и эмоции', ru: 'Спит', prio: 'P2', note: '' },
  '💤': { id: 'ppl_zzz', cat: 'game', sub: 'Люди и эмоции', ru: 'Сон (Zzz)', prio: 'P3', note: '' },
  '👃': { id: 'body_nose', cat: 'game', sub: 'Люди и эмоции', ru: 'Нос (нейрогимнастика и чтение)', prio: 'P1', note: '' },
  '👂': { id: 'body_ear', cat: 'game', sub: 'Люди и эмоции', ru: 'Ухо (нейрогимнастика)', prio: 'P1', note: '' },
  '👀': { id: 'body_eyes', cat: 'game', sub: 'Люди и эмоции', ru: 'Глаза', prio: 'P2', note: '' },
  '🦵': { id: 'body_leg', cat: 'game', sub: 'Люди и эмоции', ru: 'Нога / шаг (зарядка)', prio: 'P2', note: '' },
  '😊': { id: 'emo_smile', cat: 'game', sub: 'Люди и эмоции', ru: 'Улыбка', prio: 'P3', note: '' },
  '🙂': { id: 'emo_calm', cat: 'game', sub: 'Люди и эмоции', ru: 'Спокойное лицо', prio: 'P3', note: '' },
  '😄': { id: 'emo_happy', cat: 'game', sub: 'Люди и эмоции', ru: 'Радость (сказки)', prio: 'P3', note: '' },
  '😋': { id: 'emo_yummy', cat: 'game', sub: 'Люди и эмоции', ru: 'Вкусно (сказки)', prio: 'P3', note: '' },
  '😲': { id: 'emo_wow', cat: 'game', sub: 'Люди и эмоции', ru: 'Удивление (сказки)', prio: 'P3', note: '' },
  '😅': { id: 'emo_oops', cat: 'game', sub: 'Люди и эмоции', ru: 'Смущение (сказки)', prio: 'P3', note: '' },
  '😮': { id: 'emo_oh', cat: 'game', sub: 'Люди и эмоции', ru: 'Ой! (гласная О)', prio: 'P3', note: '' },
  '🥱': { id: 'emo_yawn', cat: 'game', sub: 'Люди и эмоции', ru: 'Зевок (зарядка)', prio: 'P3', note: '' },
  '😌': { id: 'emo_relax', cat: 'game', sub: 'Люди и эмоции', ru: 'Отдых (зарядка)', prio: 'P3', note: '' },
  '🙆': { id: 'emo_stretch', cat: 'game', sub: 'Люди и эмоции', ru: 'Потягушки (зарядка)', prio: 'P3', note: '' },
  '🤝': { id: 'emo_friends', cat: 'game', sub: 'Люди и эмоции', ru: 'Дружба / рукопожатие', prio: 'P3', note: '' },
  '👍': { id: 'emo_yes', cat: 'game', sub: 'Люди и эмоции', ru: 'Правда (палец вверх)', prio: 'P2', note: 'Кнопка в «Правда или небылица»' },
  '😂': { id: 'emo_joke', cat: 'game', sub: 'Люди и эмоции', ru: 'Небылица / смешно', prio: 'P2', note: 'Кнопка в «Правда или небылица»' },

  // === HAND GESTURES FOR NEUROGYM (GLOSSY 3D INLINE SVG) ===
  '✊': { id: 'hand_fist', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Кулак', prio: 'SVG', note: 'Глянцевый 3D-SVG — точная анатомия пальцев!' },
  '✋': { id: 'hand_palm', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Ладонь', prio: 'SVG', note: 'Упражнение «Кулак-ребро-ладонь»' },
  '🤚': { id: 'hand_edge', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Ребро ладони', prio: 'SVG', note: 'Упражнение «Кулак-ребро-ладонь»' },
  '🖐': { id: 'hand_open', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Раскрытая ладошка («Фонарики»)', prio: 'SVG', note: '' },
  '👌': { id: 'hand_ring', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Колечко', prio: 'SVG', note: '' },
  '🤌': { id: 'hand_pinch', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Щепотка', prio: 'SVG', note: '' },
  '🤏': { id: 'hand_small', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Маленькое колечко', prio: 'SVG', note: '' },
  '✌': { id: 'hand_bunny', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Зайчик (два пальца)', prio: 'SVG', note: 'Упражнение «Зайчик-коза-вилка»' },
  '🤘': { id: 'hand_goat', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Коза (рожки)', prio: 'SVG', note: 'Упражнение «Зайчик-коза-вилка»' },
  '🖖': { id: 'hand_fork', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Вилка', prio: 'SVG', note: 'Упражнение «Зайчик-коза-вилка»' },
  '👆': { id: 'hand_point', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Указательный палец', prio: 'SVG', note: '' },
  '👏': { id: 'hand_clap', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Хлопок в ладоши', prio: 'SVG', note: 'Хлопаем слоги и зарядка' },
  '🙌': { id: 'hand_two', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Две руки вверх', prio: 'SVG', note: '' },
  '🤲': { id: 'hand_palms_up', cat: 'hand', sub: 'Жесты нейрогимнастики', ru: 'Тёплые ладошки', prio: 'SVG', note: 'Зарядка для глаз на перерыве' },

  // === BREAK EXERCISE ADDITIONS (v1.15.1) ===
  '🪟': { id: 'obj_window', cat: 'game', sub: 'Транспорт и предметы', ru: 'Окно (взгляд вдаль)', prio: 'P1', note: 'Зарядка на перерыве' },
  '👁': { id: 'body_eye', cat: 'game', sub: 'Люди и эмоции', ru: 'Глазик (зарядка для глаз)', prio: 'P1', note: 'Зарядка на перерыве' },
  '🌬': { id: 'nat_wind', cat: 'game', sub: 'Природа и космос', ru: 'Ветерок', prio: 'P1', note: 'Зарядка на перерыве' },
  '🦩': { id: 'ani_flamingo', cat: 'game', sub: 'Животные', ru: 'Цапля / фламинго', prio: 'P1', note: 'Зарядка на перерыве' },
  '🧘': { id: 'ppl_calm_pose', cat: 'game', sub: 'Люди и эмоции', ru: 'Глубокий вдох / спокойствие', prio: 'P1', note: 'Зарядка на перерыве' },

  // === GEOMETRIC / COLOR MARKERS (INLINE SVG) ===
  '🟡': { id: 'shp_circle_yellow', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Жёлтый круг', prio: 'SVG', note: 'Не путать с Колобком! Делать чистым SVG' },
  '🔴': { id: 'shp_circle_red', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Красный круг', prio: 'SVG', note: 'Чистый SVG' },
  '🔵': { id: 'shp_circle_blue', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Синий круг', prio: 'SVG', note: 'Чистый SVG' },
  '🟢': { id: 'shp_circle_green', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Зелёный круг', prio: 'SVG', note: 'Чистый SVG' },
  '🔺': { id: 'shp_triangle_red', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Красный треугольник', prio: 'SVG', note: 'Чистый SVG' },
  '🟦': { id: 'shp_square_blue', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Синий квадрат', prio: 'SVG', note: 'Чистый SVG' },
  '⭕': { id: 'shp_ring', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Кольцо / круг', prio: 'SVG', note: 'Чистый SVG' },
  '❤': { id: 'shp_heart_red', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Красное сердечко', prio: 'SVG', note: 'Чистый SVG' },
  '💛': { id: 'shp_heart_yellow', cat: 'shape', sub: 'Цвета и фигуры', ru: 'Жёлтое сердечко', prio: 'SVG', note: 'Чистый SVG' },

  // === UI ICONS (UNIFIED SVG PACK) ===
  '✨': { id: 'ui_sparkles', cat: 'ui', sub: 'UI-иконки', ru: 'Искры / наклейки', prio: 'SVG', note: 'Док и эффекты' },
  '⚡': { id: 'ui_bolt', cat: 'ui', sub: 'UI-иконки', ru: 'Топливо / молния', prio: 'SVG', note: 'Космодром и тренировки' },
  '🗑': { id: 'ui_trash', cat: 'ui', sub: 'UI-иконки', ru: 'Удалить / корзина', prio: 'SVG', note: '' },
  '🏆': { id: 'ui_trophy', cat: 'ui', sub: 'UI-иконки', ru: 'Кубок / рекорд', prio: 'SVG', note: '' },
  '🖼': { id: 'ui_gallery', cat: 'ui', sub: 'UI-иконки', ru: 'Галерея', prio: 'SVG', note: 'Мастерская художника' },
  '↩': { id: 'ui_undo', cat: 'ui', sub: 'UI-иконки', ru: 'Отменить шаг', prio: 'SVG', note: 'Мастерская художника' },
  '🔒': { id: 'ui_lock', cat: 'ui', sub: 'UI-иконки', ru: 'Закрыто / замок', prio: 'SVG', note: '' },
  '🔓': { id: 'ui_unlock', cat: 'ui', sub: 'UI-иконки', ru: 'Открыто', prio: 'SVG', note: '' },
  '🖌': { id: 'ui_brush', cat: 'ui', sub: 'UI-иконки', ru: 'Кисть', prio: 'SVG', note: 'Мастерская художника' },
  '🖍': { id: 'ui_crayon', cat: 'ui', sub: 'UI-иконки', ru: 'Раскраски / мелок', prio: 'SVG', note: 'Кнопка на Главной' },
  '🎨': { id: 'ui_palette', cat: 'ui', sub: 'UI-иконки', ru: 'Мастерская / палитра', prio: 'SVG', note: 'Кнопка на Главной' },
  '🧽': { id: 'ui_eraser', cat: 'ui', sub: 'UI-иконки', ru: 'Ластик', prio: 'SVG', note: 'Мастерская художника' },
  '🪣': { id: 'ui_bucket', cat: 'ui', sub: 'UI-иконки', ru: 'Заливка', prio: 'SVG', note: 'Раскраски' },
  '💾': { id: 'ui_save', cat: 'ui', sub: 'UI-иконки', ru: 'Сохранить', prio: 'SVG', note: '' },
  '🗺': { id: 'ui_map', cat: 'ui', sub: 'UI-иконки', ru: 'Миссия дня / карта', prio: 'SVG', note: 'Кнопка на Главной' },
  '⬇': { id: 'ui_down', cat: 'ui', sub: 'UI-иконки', ru: 'Стрелка вниз / скачать', prio: 'SVG', note: '' },
  '⬆': { id: 'ui_up', cat: 'ui', sub: 'UI-иконки', ru: 'Стрелка вверх', prio: 'SVG', note: '' },
  '⬅': { id: 'ui_left', cat: 'ui', sub: 'UI-иконки', ru: 'Стрелка влево', prio: 'SVG', note: '' },
  '➡': { id: 'ui_right', cat: 'ui', sub: 'UI-иконки', ru: 'Стрелка вправо', prio: 'SVG', note: '' },
  '👈': { id: 'ui_point_left', cat: 'ui', sub: 'UI-иконки', ru: 'Указатель влево', prio: 'SVG', note: '' },
  '👉': { id: 'ui_point_right', cat: 'ui', sub: 'UI-иконки', ru: 'Указатель вправо', prio: 'SVG', note: '' },
  '🎵': { id: 'ui_music', cat: 'ui', sub: 'UI-иконки', ru: 'Музыка / нота', prio: 'SVG', note: '' },
  '🌍': { id: 'ui_world', cat: 'ui', sub: 'UI-иконки', ru: 'Окружающий мир', prio: 'SVG', note: '' },
  '🎉': { id: 'ui_party', cat: 'ui', sub: 'UI-иконки', ru: 'Праздник / салют', prio: 'SVG', note: '' },
  '⏳': { id: 'ui_hourglass', cat: 'ui', sub: 'UI-иконки', ru: 'Таймер перерыва', prio: 'SVG', note: '' },
  '♾': { id: 'ui_infinity', cat: 'ui', sub: 'UI-иконки', ru: 'Бесконечность / восьмёрка', prio: 'SVG', note: '' },
  '✅': { id: 'ui_check', cat: 'ui', sub: 'UI-иконки', ru: 'Готово / галочка', prio: 'SVG', note: '' },
  '🔤': { id: 'ui_abc', cat: 'ui', sub: 'UI-иконки', ru: 'Буквы / алфавит', prio: 'SVG', note: '' },
  '🔢': { id: 'ui_123', cat: 'ui', sub: 'UI-иконки', ru: 'Цифры / счёт', prio: 'SVG', note: '' },
  '🎲': { id: 'ui_dice', cat: 'ui', sub: 'UI-иконки', ru: 'Новые задания / кубик', prio: 'SVG', note: '' },
  '▶': { id: 'ui_play', cat: 'ui', sub: 'UI-иконки', ru: 'Старт / воспроизвести', prio: 'SVG', note: '' },
  '❓': { id: 'ui_question', cat: 'ui', sub: 'UI-иконки', ru: 'Вопрос', prio: 'SVG', note: '' },
  '🏁': { id: 'ui_finish', cat: 'ui', sub: 'UI-иконки', ru: 'Финиш', prio: 'SVG', note: '' },
  '🔧': { id: 'ui_wrench', cat: 'ui', sub: 'UI-иконки', ru: 'Мастерская ракеты', prio: 'SVG', note: '' },
  '🛠': { id: 'ui_tools', cat: 'ui', sub: 'UI-иконки', ru: 'Инструменты', prio: 'SVG', note: '' },
  '➖': { id: 'ui_minus', cat: 'ui', sub: 'UI-иконки', ru: 'Уменьшить', prio: 'SVG', note: '' },
  '📤': { id: 'ui_export', cat: 'ui', sub: 'UI-иконки', ru: 'Экспорт JSON', prio: 'SVG', note: '' },
  '📋': { id: 'ui_clipboard', cat: 'ui', sub: 'UI-иконки', ru: 'Копировать код', prio: 'SVG', note: '' },
  '📥': { id: 'ui_import', cat: 'ui', sub: 'UI-иконки', ru: 'Импорт профиля', prio: 'SVG', note: '' },
  '〰': { id: 'ui_wave_sound', cat: 'ui', sub: 'UI-иконки', ru: 'Длинный звук', prio: 'SVG', note: '' },
  '💬': { id: 'ui_bubble', cat: 'ui', sub: 'UI-иконки', ru: 'Реплика / фраза', prio: 'SVG', note: '' },
  '🔄': { id: 'ui_refresh', cat: 'ui', sub: 'UI-иконки', ru: 'Другая зарядка / обновить', prio: 'SVG', note: 'Экран перерыва' },
  '🔊': { id: 'ui_sound', cat: 'ui', sub: 'UI-иконки', ru: 'Озвучить / динамик', prio: 'SVG', note: 'Экран перерыва' },

  // === v1.15.5: Мастерская ракеты, бейдж «Умная зарядка», Гардероб ===
  '💎': { id: 'obj_gem', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Кристалл-самоцвет (пламя «Плазма»)', prio: 'P1', note: 'Мастерская ракеты' },
  '💥': { id: 'nat_boom', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Вспышка (пламя «Супернова»)', prio: 'P1', note: 'Мастерская ракеты' },
  '📡': { id: 'obj_antenna', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Антенна (нос ракеты)', prio: 'P1', note: 'Мастерская ракеты' },
  '🔷': { id: 'shp_diamond_blue', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Синий ромб (нос «Кристалл»)', prio: 'P1', note: 'Мастерская ракеты' },
  '🧠': { id: 'body_brain', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Мозг (раздел «Умная зарядка»)', prio: 'P1', note: 'Бейдж раздела' },
  '🎯': { id: 'obj_target', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Мишень (нос ракеты / «Подтянем навык»)', prio: 'P1', note: 'Мастерская, Миссия дня' },
  '🦸': { id: 'ppl_superhero', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Супергерой (наряд)', prio: 'P1', note: 'Гардероб' },
  '🎓': { id: 'obj_gradcap', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Шапочка выпускника (наряд «Умник»)', prio: 'P1', note: 'Гардероб' },
  '🕵': { id: 'ppl_detective', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Сыщик (наряд)', prio: 'P1', note: 'Гардероб' },
  '🕶': { id: 'obj_sunglasses', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Тёмные очки (наряд «Кибер-очки»)', prio: 'P1', note: 'Гардероб' },
  '🎧': { id: 'obj_headphones', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Наушники (наряд)', prio: 'P1', note: 'Гардероб' },
  '🤠': { id: 'ppl_explorer', cat: 'game', sub: 'Космодром и Гардероб', ru: 'Исследователь в шлеме (наряд)', prio: 'P1', note: 'Гардероб' },

  // === v1.16.0: цифры-плитки и иконка семьи ===
  '1\u20E3': { id: 'ui_num_1', cat: 'ui', sub: 'Цифры', ru: 'Цифра 1', prio: 'SVG', note: 'Узоры PUZZ[7]' },
  '2\u20E3': { id: 'ui_num_2', cat: 'ui', sub: 'Цифры', ru: 'Цифра 2', prio: 'SVG', note: 'Узоры PUZZ[7]' },
  '3\u20E3': { id: 'ui_num_3', cat: 'ui', sub: 'Цифры', ru: 'Цифра 3', prio: 'SVG', note: 'Узоры PUZZ[7]' },
  '4\u20E3': { id: 'ui_num_4', cat: 'ui', sub: 'Цифры', ru: 'Цифра 4', prio: 'SVG', note: 'Узоры PUZZ[7]' },
  '👨‍👩‍👧‍👦': { id: 'ui_family', cat: 'ui', sub: 'Профили', ru: 'Семья (профили)', prio: 'SVG', note: 'paywall.js' }
};

function scan() {
  const seg = new Intl.Segmenter('ru', { granularity: 'grapheme' });
  const re = /(?:\p{Extended_Pictographic}|\u20E3)/u;
  const stats = new Map();
  for (const fname of WEB_FILES) {
    const full = path.join(ROOT, 'web', fname);
    if (!fs.existsSync(full)) continue;
    const txt = fs.readFileSync(full, 'utf8');
    for (const { segment } of seg.segment(txt)) {
      if (!re.test(segment)) continue;
      const clean = segment.replace(/\uFE0F/g, '');
      if (!stats.has(clean)) stats.set(clean, { emoji: clean, rawEmoji: segment, count: 0, files: new Set() });
      const rec = stats.get(clean);
      if (segment.includes('\uFE0F') && !rec.rawEmoji.includes('\uFE0F')) rec.rawEmoji = segment;
      rec.count++;
      rec.files.add(fname);
    }
  }
  return stats;
}

const stats = scan();
const missing = [...stats.keys()].filter(e => !CATALOG[e]);
if (missing.length) {
  console.error('Missing emojis in CATALOG:', missing.join(' '));
  process.exit(1);
}

const rows = [...stats.values()].map(s => {
  const m = CATALOG[s.emoji];
  return {
    emoji: s.emoji,
    rawEmoji: s.rawEmoji,
    id: m.id,
    cat: m.cat,
    sub: m.sub,
    ru: m.ru,
    prio: m.prio,
    count: s.count,
    files: [...s.files].sort().join(', '),
    note: m.note || ''
  };
});

const CAT_ORDER = ['game', 'hand', 'shape', 'ui', 'hero'];
const CAT_TITLES = {
  game: 'Игровые иллюстрации (WebP 192×192, прозрачный фон)',
  hand: 'Жесты рук для нейрогимнастики (глянцевый inline 3D-SVG)',
  shape: 'Цвета и геометрические фигуры (чистый inline 3D-SVG)',
  ui: 'Служебные UI-иконки интерфейса (единый inline 3D-SVG пак)',
  hero: 'Уже заменены на векторные SVG героев (рисовать НЕ нужно)'
};

// Auto-load inline SVG pack if present
const svgPackPath = path.join(ROOT, 'tools', 'art_svg_pack.js');
const SVG_PACK = fs.existsSync(svgPackPath) ? require(svgPackPath) : {};

// Auto-discover ready WebP files in web/art/<id>.webp
const artDir = path.join(ROOT, 'web', 'art');
const READY_IDS = {};
if (fs.existsSync(artDir)) {
  for (const fn of fs.readdirSync(artDir).sort()) {
    if (!fn.endsWith('.webp')) continue;
    const full = path.join(artDir, fn);
    const st = fs.statSync(full);
    if (st.isFile() && st.size > 0) {
      READY_IDS[fn.slice(0, -5)] = true;
    }
  }
}

const counts = {};
for (const c of CAT_ORDER) counts[c] = rows.filter(r => r.cat === c).length;
const totalOcc = rows.reduce((s, r) => s + r.count, 0);
const doneSvgCount = rows.filter(r => r.cat === 'hero' || SVG_PACK[r.id]).length;
const doneWebpCount = rows.filter(r => r.cat === 'game' && READY_IDS[r.id]).length;
const p1GameCount = rows.filter(r => r.cat === 'game' && r.prio === 'P1').length;

// 1. Write docs/EMOJI_ART_SPEC.md
let md = `# ТЗ на замену эмодзи единым арт-паком — Kids-Learning («Школа Колобка»)\n\n`;
md += `> **Сгенерировано автоматически** скриптом [\`tools/export_emoji_spec.js\`](../tools/export_emoji_spec.js) по кодовой базе \`web/\` (\`${WEB_FILES.join(', ')}\`).  \n`;
md += `> **Всего найдено:** **${rows.length}** уникальных эмодзи (**${totalOcc}** вхождений).  \n`;
md += `> **Готово сейчас:** **${doneSvgCount}** SVG (включая 6 героев) + **${doneWebpCount}** WebP.\n\n`;

md += `## Сводка по категориям\n\n`;
md += `| Категория | Кол-во | Готово | Формат поставки | Куда класть | Комментарий |\n`;
md += `|---|---:|---:|---|---|---|\n`;
md += `| **1. Игровые иллюстрации** | **${counts.game}** | **${doneWebpCount}** | \`WebP 192×192\` (альфа-канал, 6–16 КБ) | \`web/art/<id>.webp\` | Главный пак для карточек, слов, пазлов, наклеек и книжек (P1: ${p1GameCount} шт.) |\n`;
md += `| **2. Жесты нейрогимнастики** | **${counts.hand}** | **${rows.filter(r => r.cat === 'hand' && SVG_PACK[r.id]).length}** | Inline 3D-SVG | \`web/art.js\` | Точная анатомия пальцев, без ошибок нейросетей |\n`;
md += `| **3. Цвета и фигуры** | **${counts.shape}** | **${rows.filter(r => r.cat === 'shape' && SVG_PACK[r.id]).length}** | Inline 3D-SVG | \`web/art.js\` | Чистая векторная замена без растра |\n`;
md += `| **4. Служебные UI-иконки** | **${counts.ui}** | **${rows.filter(r => r.cat === 'ui' && SVG_PACK[r.id]).length}** | Inline 3D-SVG | \`web/art.js\` | Единый стиль кнопок дока, настроек и инструментов |\n`;
md += `| **5. 6 героев (уже готово)** | **${counts.hero}** | **${counts.hero}** | Векторные SVG в \`app.js\` | Уже встроены | Колобок, Зайка, Мишутка, Совушка, Лисичка, Ёжик рендерятся через \`renderPic\` |\n\n`;

md += `## Арт-бриф для иллюстратора / AI-пайплайна\n\n`;
md += `- **Стиль:** «Игровой 3D» (как Duolingo ABC / Sago Mini / текущие глянцевые SVG-маскоты Колобка, Зайки, Мишутки, Совушки, Лисички и Ёжика).\n`;
md += `- **Свет и объём:** мягкий верхне-левый блик, плавные тёплые градиенты, без чёрной жёсткой обводки, дружелюбные круглые формы, высокая читаемость на белых, кремовых и жёлтых карточках.\n`;
md += `- **Технические требования:** \`192×192 WebP\` (качество \`84\`, альфа \`95\`, прозрачный фон, безопасные поля ~8% / 15px, без ореолов и обрезанных теней).\n`;
md += `- **Как подключается в коде:** SVG-ассеты хранятся в \`tools/art_svg_pack.js\` → \`web/art.js\` (\`INLINE_SVG\`), WebP-ассеты кладутся в \`web/art/<id>.webp\`, после чего запуск \`node tools/export_emoji_spec.js\` автоматически обновляет \`READY\`, \`INLINE_SVG\`, CSV и Markdown (для «Чья тень?» силуэт строится автоматически через CSS \`brightness(0)\`).\n\n`;

for (const cat of CAT_ORDER) {
  const subset = rows.filter(r => r.cat === cat).sort((a, b) => {
    const pOrder = { P1: 1, P2: 2, P3: 3, SVG: 4, 'Готово': 5 };
    return (pOrder[a.prio] || 9) - (pOrder[b.prio] || 9) || b.count - a.count || a.id.localeCompare(b.id);
  });
  md += `## ${CAT_TITLES[cat]} (${subset.length} шт.)\n\n`;
  md += `| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |\n`;
  md += `|---:|:---:|---|---|---|:---:|---:|---|---|\n`;
  subset.forEach((r, i) => {
    const fname = r.cat === 'game' ? `\`${r.id}.webp\`` : `\`${r.id}\``;
    md += `| ${i + 1} | ${r.emoji} | ${fname} | ${r.sub} | ${r.ru} | ${r.prio} | ${r.count} | ${r.files} | ${r.note} |\n`;
  });
  md += `\n`;
}

fs.writeFileSync(path.join(ROOT, 'docs', 'EMOJI_ART_SPEC.md'), md, 'utf8');

// 2. Write docs/emoji_art_spec.csv (UTF-8 with BOM for Excel/Google Sheets)
const csvEsc = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
const csvHeader = ['index', 'category', 'subcategory', 'priority', 'emoji', 'asset_id', 'filename', 'russian_label', 'occurrences', 'files', 'status', 'notes'];
const csvLines = [csvHeader.join(',')];
rows
  .slice()
  .sort((a, b) => CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat) || b.count - a.count)
  .forEach((r, i) => {
    const isSvgCat = r.cat === 'hero' || r.cat === 'shape' || r.cat === 'ui' || r.cat === 'hand' || !!SVG_PACK[r.id];
    const file = isSvgCat ? `${r.id}.svg` : `${r.id}.webp`;
    const status = (r.cat === 'hero' || SVG_PACK[r.id])
      ? 'done_svg'
      : (READY_IDS[r.id] ? 'done_webp' : 'todo');
    csvLines.push([i + 1, r.cat, r.sub, r.prio, r.emoji, r.id, file, r.ru, r.count, r.files, status, r.note].map(csvEsc).join(','));
  });
fs.writeFileSync(path.join(ROOT, 'docs', 'emoji_art_spec.csv'), '\uFEFF' + csvLines.join('\n') + '\n', 'utf8');

// 3. Write web/art.js (classic script, no ES modules, Android WebView file:// safe)
const artEntries = rows.filter(r => r.cat !== 'hero');
const emojiToId = {};
const idToMeta = {};
const inlineSvg = {};
const readyObj = {};
for (const r of artEntries) {
  emojiToId[r.emoji] = r.id;
  idToMeta[r.id] = { e: r.rawEmoji || r.emoji, l: r.ru };
  if (SVG_PACK[r.id]) inlineSvg[r.id] = SVG_PACK[r.id];
  if (READY_IDS[r.id]) readyObj[r.id] = true;
}

const artJs = `'use strict';
/* ===================== Реестр и рендерер студийного арта Kids-Learning =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file:// и PWA.
 * Поддерживает глянцевый 3D inline-SVG (INLINE_SVG: фигуры, UI-иконки, жесты рук)
 * и растровые WebP-иллюстрации (READY: web/art/<id>.webp) с безопасным фолбэком на эмодзи.
 *
 * Перегенерируется через: node tools/export_emoji_spec.js
 * Полное ТЗ: docs/EMOJI_ART_SPEC.md и docs/emoji_art_spec.csv
 * Экспортирует window.KBArt.
 */
(function (global) {
  let svgUid = 0;
  const SEG = (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function')
    ? new Intl.Segmenter('ru', { granularity: 'grapheme' })
    : null;

  // Список готовых файлов в web/art/<id>.webp (true = файл подключён в сборке).
  const READY = Object.assign(Object.create(null), ${JSON.stringify(readyObj, null, 2).replace(/\n/g, '\n  ')});

  // Глянцевые 3D inline-SVG (уникальные ID градиентов подставляются при каждом рендере).
  const INLINE_SVG = Object.assign(Object.create(null), ${JSON.stringify(inlineSvg, null, 2).replace(/\n/g, '\n  ')});

  // Карта нормализованных эмодзи (без \\uFE0F) -> семантический ID ассета
  const EMOJI_TO_ID = Object.assign(Object.create(null), ${JSON.stringify(emojiToId, null, 2).replace(/\n/g, '\n  ')});

  // Метаданные ID -> { e: запасной эмодзи (с \\uFE0F), l: подпись alt/aria }
  const META = Object.assign(Object.create(null), ${JSON.stringify(idToMeta, null, 2).replace(/\n/g, '\n  ')});

  const escAttr = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function normalizeEmoji(em) {
    return String(em || '').replace(/\\uFE0F/g, '');
  }

  function idForEmoji(em) {
    const n = normalizeEmoji(em);
    if (!n) return null;
    if (EMOJI_TO_ID[n]) return EMOJI_TO_ID[n];
    // Фолбэк для модификаторов оттенка кожи и гендерных ZWJ-суффиксов
    const stripped = n
      .replace(/[\\u{1F3FB}-\\u{1F3FF}]/gu, '')
      .replace(/\\u200D[\\u2640\\u2642]$/u, '');
    return stripped && EMOJI_TO_ID[stripped] ? EMOJI_TO_ID[stripped] : null;
  }

  function isReady(id) {
    return !!(id && (INLINE_SVG[id] || READY[id]));
  }

  function registerReady(ids) {
    if (!Array.isArray(ids)) return;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i]) READY[String(ids[i])] = true;
    }
  }

  function renderInlineSvg(id, label, cls) {
    const rawSvg = INLINE_SVG[id];
    if (!rawSvg) return '';
    const uid = ++svgUid;
    const svg = rawSvg
      .replace(/\\bid="([^"]+)"/g, (_, g) => 'id="' + g + '_a' + uid + '"')
      .replace(/url\\(#([^)]+)\\)/g, (_, g) => 'url(#' + g + '_a' + uid + ')')
      .replace(/href="#([^"]+)"/g, (_, g) => 'href="#' + g + '_a' + uid + '"');
    return '<span class="art-pic art-svg' + cls + '" data-art="' + escAttr(id) + '" role="img" aria-label="' + escAttr(label) + '">' + svg + '</span>';
  }

  // Безопасный обработчик onerror: если картинка не загрузилась, подставляем запасной эмодзи
  global.__kbArtFallback = function (img) {
    try {
      const fb = img && img.getAttribute('data-fb');
      if (fb && img.parentNode) {
        const span = document.createElement('span');
        span.className = 'art-fb';
        span.textContent = fb;
        img.parentNode.replaceChild(span, img);
      }
    } catch (e) {}
  };

  /**
   * Рендерит ассет по ID (например, 'food_apple_red') или по эмодзи ('🍎').
   * Сначала проверяет INLINE_SVG, затем READY WebP, иначе возвращает исходный эмодзи без 404.
   */
  function pic(idOrEmoji, opts) {
    if (idOrEmoji == null) return '';
    const raw = String(idOrEmoji);
    const id = META[raw] ? raw : idForEmoji(raw);
    if (!id) return raw;
    const meta = META[id];
    const fallback = (opts && opts.fallback) || (meta && meta.e) || raw;
    const label = (opts && opts.label) || (meta && meta.l) || '';
    const cls = opts && opts.cls ? ' ' + escAttr(opts.cls) : '';
    if (INLINE_SVG[id]) {
      return renderInlineSvg(id, label, cls);
    }
    if (!READY[id]) return fallback;
    const src = ((opts && opts.basePath) || 'art/') + encodeURIComponent(id) + '.webp';
    return '<span class="art-pic' + cls + '" data-art="' + escAttr(id) + '" role="img" aria-label="' + escAttr(label) + '">' +
      '<img src="' + src + '" alt="' + escAttr(label) + '" data-fb="' + escAttr(fallback) + '" loading="lazy" decoding="async" onerror="window.__kbArtFallback&&window.__kbArtFallback(this)">' +
      '</span>';
  }

  /**
   * Заменяет в HTML/строке явные токены {art:id} и зарегистрированные готовые эмодзи на SVG/WebP-арт.
   * Не трогает HTML-теги <...>, не меняет неготовые эмодзи и сохраняет составной 🐻‍❄️.
   */
  const SORTED_KEYS = Object.keys(EMOJI_TO_ID).sort((a, b) => b.length - a.length);
  const FALLBACK_RE = SORTED_KEYS.length
    ? new RegExp(SORTED_KEYS.map(k => k.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&') + '\\uFE0F?').join('|'), 'g')
    : null;

  function replaceInString(str) {
    if (str == null) return '';
    const out = String(str);
    if (!Object.keys(READY).length && !Object.keys(INLINE_SVG).length) return out;
    let res = '';
    // Не заменяем внутри HTML-тегов <tag ...> (но не ломаемся на тексте вида "3 < 5 🍎 > 2")
    const parts = out.split(/(<\\/?[a-zA-Z][^>]*>)/g);
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) continue;
      if (part[0] === '<' && /^<\\/?[a-zA-Z]/.test(part)) { res += part; continue; }
      const withTokens = part.replace(/\\{art:([a-z0-9_]+)\\}/gi, (_, id) => pic(id));
      if (SEG) {
        for (const item of SEG.segment(withTokens)) {
          const g = item.segment;
          const id = idForEmoji(g);
          res += (id && isReady(id)) ? pic(id, { fallback: g }) : g;
        }
      } else if (FALLBACK_RE) {
        res += withTokens.replace(FALLBACK_RE, g => {
          const id = idForEmoji(g);
          return (id && isReady(id)) ? pic(id, { fallback: g }) : g;
        });
      } else {
        res += withTokens;
      }
    }
    return res;
  }

  global.KBArt = {
    READY,
    INLINE_SVG,
    EMOJI_TO_ID,
    META,
    idForEmoji,
    isReady,
    registerReady,
    pic,
    replaceInString,
    stats() {
      const keys = Object.keys(META);
      const total = keys.length;
      const svg = keys.filter(k => !!INLINE_SVG[k]).length;
      const webp = keys.filter(k => !INLINE_SVG[k] && !!READY[k]).length;
      const ready = svg + webp;
      return { total, ready, svg, webp, remaining: Math.max(0, total - ready) };
    }
  };
})(window);
`;

fs.writeFileSync(path.join(ROOT, 'web', 'art.js'), artJs, 'utf8');

console.log('Generated successfully:');
console.log('  docs/EMOJI_ART_SPEC.md');
console.log('  docs/emoji_art_spec.csv');
console.log('  web/art.js');
console.log('Counts:', counts, 'Total unique:', rows.length, 'Total occurrences:', totalOcc);
console.log('Ready: SVG=', Object.keys(inlineSvg).length, 'WebP=', Object.keys(readyObj).length, 'Hero=', counts.hero);

