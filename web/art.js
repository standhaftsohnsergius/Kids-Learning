'use strict';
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
  const READY = Object.assign(Object.create(null), {
    "ani_cat": true,
    "emo_stretch": true,
    "obj_window": true,
    "body_eyes": true,
    "ani_butterfly": true,
    "body_eye": true,
    "nat_tree": true,
    "nat_wind": true,
    "ani_flamingo": true,
    "nat_wave": true,
    "obj_rocket": true,
    "nat_star": true,
    "ppl_calm_pose": true,
    "body_ear": true,
    "body_nose": true,
    "body_leg": true,
    "emo_yawn": true,
    "emo_relax": true,
    "emo_smile": true,
    "food_strawberry": true,
    "food_honey": true,
    "food_mushroom": true,
    "food_nut": true,
    "food_apple_red": true,
    "food_carrot": true,
    "ani_frog": true,
    "ani_bee": true,
    "ppl_mom": true,
    "nat_moon": true,
    "ani_fish": true,
    "ani_goat": true,
    "ani_dog": true,
    "obj_house": true,
    "obj_car": true,
    "food_juice": true,
    "food_bread": true,
    "obj_ball": true,
    "nat_pine": true,
    "nat_hibiscus": true,
    "food_cheese": true,
    "ani_duck": true,
    "ani_elephant": true,
    "ani_cow": true,
    "ani_dog_full": true,
    "food_banana": true,
    "ppl_sleep": true,
    "ppl_run": true,
    "obj_plate": true,
    "ppl_girl": true,
    "food_egg": true,
    "ani_bird": true,
    "obj_boat": true,
    "food_pear": true,
    "nat_sun": true,
    "nat_sunflower": true,
    "nat_rain": true,
    "obj_umbrella": true,
    "obj_coat": true,
    "nat_drop": true,
    "nat_mountain": true,
    "nat_rose": true,
    "obj_road": true,
    "ani_mouse": true,
    "ani_giraffe": true,
    "ani_pig": true,
    "ani_chicken": true,
    "obj_bike": true,
    "food_grapes": true,
    "ani_snail": true,
    "ani_turtle": true,
    "nat_tulip": true,
    "obj_bus": true,
    "food_cookie": true,
    "obj_sneaker": true,
    "obj_socks": true,
    "obj_boot": true,
    "obj_tophat": true,
    "food_lemon": true,
    "food_apple_green": true,
    "ani_chick_egg": true,
    "ani_chick": true,
    "nat_moon_new": true,
    "nat_moon_half": true,
    "nat_moon_full": true,
    "nat_moon_half2": true,
    "obj_crown": true,
    "nat_daisy": true,
    "nat_clover": true,
    "obj_books": true,
    "obj_bell": true,
    "obj_puzzle": true,
    "obj_balloon": true,
    "obj_drum": true,
    "nat_flower_pink": true,
    "obj_book_open": true,
    "nat_shell": true,
    "obj_pencil": true,
    "food_blueberry": true,
    "emo_oh": true,
    "obj_train": true,
    "obj_basketball": true,
    "obj_gift": true,
    "ani_caterpillar": true,
    "nat_autumn_leaf": true,
    "nat_cloud": true,
    "food_pepper": true,
    "nat_rock": true,
    "food_soup": true,
    "ani_beetle": true,
    "ani_wolf": true,
    "ani_tiger": true,
    "obj_bridge": true,
    "nat_snowflake": true,
    "nat_rainbow": true,
    "ani_whale": true,
    "food_onion": true,
    "food_milk": true,
    "nat_snowman": true,
    "nat_leaf": true,
    "food_watermelon": true,
    "obj_teapot": true,
    "obj_soap": true,
    "ani_rooster": true,
    "food_tea": true,
    "food_porridge": true,
    "food_icecream": true,
    "obj_paws": true,
    "ppl_zzz": true,
    "nat_maple_leaf": true,
    "ani_dino": true,
    "ani_whale_cute": true,
    "ani_dolphin": true,
    "ani_octopus": true,
    "ani_crab": true,
    "ani_seal": true,
    "ani_penguin": true,
    "ani_horse": true,
    "ani_cow_face": true,
    "ani_sheep": true,
    "obj_plane": true,
    "obj_key": true,
    "food_cucumber": true,
    "food_tomato": true,
    "food_cupcake": true,
    "ani_squirrel": true,
    "ani_tropfish": true,
    "ani_eagle": true,
    "obj_cap": true,
    "obj_gloves": true,
    "obj_scarf": true,
    "nat_star_glow": true,
    "nat_saturn": true,
    "nat_comet": true,
    "obj_teddy": true,
    "obj_ruler": true,
    "obj_chair": true,
    "obj_sled": true,
    "nat_ice": true,
    "obj_basket": true,
    "obj_watering": true,
    "obj_house_garden": true,
    "nat_galaxy": true,
    "obj_satellite": true,
    "nat_fire": true,
    "obj_gem": true,
    "nat_boom": true,
    "obj_antenna": true,
    "shp_diamond_blue": true,
    "body_brain": true,
    "obj_target": true,
    "emo_calm": true,
    "obj_glasses": true,
    "ppl_superhero": true,
    "ppl_wizard": true,
    "obj_gradcap": true,
    "ppl_detective": true,
    "ppl_astronaut": true,
    "obj_sunglasses": true,
    "obj_headphones": true,
    "obj_bow": true,
    "ppl_explorer": true,
    "obj_ski": true,
    "nat_xmas_tree": true,
    "nat_snowcloud": true,
    "nat_sprout": true,
    "obj_beach": true,
    "ppl_swim": true,
    "obj_umbrella_rain": true,
    "nat_pumpkin": true,
    "obj_hammer": true,
    "ani_polar_bear": true,
    "emo_yes": true,
    "emo_joke": true,
    "emo_yummy": true,
    "emo_happy": true,
    "emo_friends": true,
    "emo_wow": true,
    "obj_flag": true,
    "obj_loupe": true,
    "emo_oops": true
  });

  // Глянцевые 3D inline-SVG (уникальные ID градиентов подставляются при каждом рендере).
  const INLINE_SVG = Object.assign(Object.create(null), {
    "ui_refresh": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4EE3B5\"/><stop offset=\"1\" stop-color=\"#0EA5E9\"/></linearGradient></defs><circle cx=\"32\" cy=\"34\" r=\"24\" fill=\"#0369A1\" opacity=\".2\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><path d=\"M44 26 A13 13 0 1 0 43 39\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><path d=\"M46 17 V27 H36\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "hand_palms_up": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><path d=\"M22 21 Q25 14 22 9 M32 19 Q35 12 32 7 M42 21 Q45 14 42 9\" fill=\"none\" stroke=\"#FF7029\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M5 30 Q6 49 20 51 H30 V33 Q23 33 18 26 Q14 21 11 24 Q8 26 11 31 Q6 27 5 30z\" fill=\"url(#hg1)\"/><path d=\"M59 30 Q58 49 44 51 H34 V33 Q41 33 46 26 Q50 21 53 24 Q56 26 53 31 Q58 27 59 30z\" fill=\"url(#hg1)\"/><path d=\"M12 40 Q20 45 28 42 M52 40 Q44 45 36 42\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".45\"/><rect x=\"13\" y=\"49\" width=\"17\" height=\"9.5\" rx=\"4.7\" fill=\"url(#hc1)\"/><rect x=\"34\" y=\"49\" width=\"17\" height=\"9.5\" rx=\"4.7\" fill=\"url(#hc1)\"/></svg>",
    "hand_open": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"20\" y=\"51\" width=\"24\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"23\" y=\"52.8\" width=\"18\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"6\" y=\"27\" width=\"8.2\" height=\"17\" rx=\"4.1\" fill=\"url(#hg2)\" transform=\"rotate(-48 10 35)\"/><rect x=\"14.5\" y=\"10\" width=\"7.2\" height=\"23\" rx=\"3.6\" fill=\"url(#hg1)\" transform=\"rotate(-22 18 22)\"/><rect x=\"27\" y=\"4\" width=\"7.4\" height=\"26\" rx=\"3.7\" fill=\"url(#hg1)\"/><rect x=\"38.5\" y=\"8\" width=\"7.2\" height=\"24\" rx=\"3.6\" fill=\"url(#hg1)\" transform=\"rotate(17 42 20)\"/><rect x=\"46\" y=\"18\" width=\"6.8\" height=\"20\" rx=\"3.4\" fill=\"url(#hg1)\" transform=\"rotate(36 49 28)\"/><rect x=\"17\" y=\"28\" width=\"30\" height=\"24\" rx=\"11\" fill=\"url(#hg1)\"/><path d=\"M22 39 Q32 34 42 40\" fill=\"none\" stroke=\"#C87A4A\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\".32\"/><ellipse cx=\"26\" cy=\"34\" rx=\"5.5\" ry=\"2.8\" fill=\"#fff\" opacity=\".38\" transform=\"rotate(-20 26 34)\"/></svg>",
    "hand_fist": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"18\" y=\"49\" width=\"28\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"21\" y=\"50.8\" width=\"22\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"15\" y=\"18\" width=\"34\" height=\"32\" rx=\"13\" fill=\"url(#hg1)\"/><rect x=\"15\" y=\"14\" width=\"8.5\" height=\"17\" rx=\"4.2\" fill=\"url(#hg2)\"/><rect x=\"23.5\" y=\"12.5\" width=\"8.5\" height=\"18.5\" rx=\"4.2\" fill=\"url(#hg2)\"/><rect x=\"32\" y=\"13\" width=\"8.5\" height=\"18\" rx=\"4.2\" fill=\"url(#hg2)\"/><rect x=\"40.5\" y=\"16\" width=\"8.2\" height=\"15\" rx=\"4.1\" fill=\"url(#hg2)\"/><path d=\"M23.5 16 V28 M32 15.5 V28 M40.5 17.5 V28\" stroke=\"#C87A4A\" stroke-width=\"1.6\" opacity=\".42\"/><rect x=\"14\" y=\"28\" width=\"24\" height=\"10\" rx=\"5\" fill=\"url(#hg1)\"/><path d=\"M18 30.8 H31\" stroke=\"#fff\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".5\"/><ellipse cx=\"27\" cy=\"17\" rx=\"4\" ry=\"1.8\" fill=\"#fff\" opacity=\".4\"/></svg>",
    "ui_sound": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#2563EB\"/></linearGradient></defs><path d=\"M9 24 H20 L34 12 Q38 10 38 15 V49 Q38 54 34 52 L20 40 H9 Q6 40 6 36 V28 Q6 24 9 24z\" fill=\"url(#g1)\"/><path d=\"M44 23 Q50 32 44 41\" fill=\"none\" stroke=\"#7D52FF\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M51 16 Q61 32 51 48\" fill=\"none\" stroke=\"#FF4757\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><rect x=\"10\" y=\"27\" width=\"8\" height=\"3.2\" rx=\"1.6\" fill=\"#fff\" opacity=\".45\"/></svg>",
    "ui_save": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5CA8FF\"/><stop offset=\"1\" stop-color=\"#2563EB\"/></linearGradient></defs><rect x=\"9\" y=\"11\" width=\"46\" height=\"46\" rx=\"9\" fill=\"#1E3A8A\" opacity=\".24\"/><rect x=\"9\" y=\"8\" width=\"46\" height=\"46\" rx=\"9\" fill=\"url(#g1)\"/><rect x=\"18\" y=\"8\" width=\"26\" height=\"16\" rx=\"3\" fill=\"#E6EEF9\"/><rect x=\"33\" y=\"11\" width=\"6\" height=\"10\" rx=\"1.5\" fill=\"#2563EB\"/><rect x=\"16\" y=\"30\" width=\"32\" height=\"19\" rx=\"4\" fill=\"#FFFFFF\"/><rect x=\"21\" y=\"36\" width=\"22\" height=\"3\" rx=\"1.5\" fill=\"#CBD5E1\"/><rect x=\"21\" y=\"42\" width=\"15\" height=\"3\" rx=\"1.5\" fill=\"#CBD5E1\"/></svg>",
    "ui_hourglass": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#D9EEFF\"/><stop offset=\"1\" stop-color=\"#9BD1FF\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFE066\"/><stop offset=\"1\" stop-color=\"#F59E0B\"/></linearGradient></defs><path d=\"M19 14 H45 C45 25 36 29 36 32 C36 35 45 39 45 50 H19 C19 39 28 35 28 32 C28 29 19 25 19 14z\" fill=\"url(#g1)\"/><path d=\"M23 19 H41 C40 24 35 27 32 28 C29 27 24 24 23 19z\" fill=\"url(#g2)\"/><path d=\"M22 49 C24 41 29 39 32 39 C35 39 40 41 42 49z\" fill=\"url(#g2)\"/><rect x=\"30.8\" y=\"29\" width=\"2.4\" height=\"12\" rx=\"1.2\" fill=\"#F59E0B\"/><rect x=\"14\" y=\"8\" width=\"36\" height=\"7\" rx=\"3.5\" fill=\"#FF7029\"/><rect x=\"14\" y=\"49\" width=\"36\" height=\"7\" rx=\"3.5\" fill=\"#D94309\"/></svg>",
    "ui_lock": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#CFD9EC\"/><stop offset=\"1\" stop-color=\"#8FA3C4\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFE366\"/><stop offset=\"1\" stop-color=\"#F59E0B\"/></linearGradient></defs><path d=\"M21 29 V20 C21 12.5 25.5 8 32 8 C38.5 8 43 12.5 43 20 V29\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><rect x=\"13\" y=\"26\" width=\"38\" height=\"30\" rx=\"9\" fill=\"url(#g2)\"/><circle cx=\"32\" cy=\"38\" r=\"4.5\" fill=\"#7D4400\"/><rect x=\"29.8\" y=\"40\" width=\"4.4\" height=\"8\" rx=\"2.2\" fill=\"#7D4400\"/><rect x=\"18\" y=\"29\" width=\"16\" height=\"3.6\" rx=\"1.8\" fill=\"#fff\" opacity=\".48\"/></svg>",
    "hand_ring": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"21\" y=\"51\" width=\"24\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"24\" y=\"52.8\" width=\"18\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"29\" y=\"5\" width=\"7.2\" height=\"27\" rx=\"3.6\" fill=\"url(#hg1)\" transform=\"rotate(-8 32 18)\"/><rect x=\"38\" y=\"8\" width=\"7.2\" height=\"25\" rx=\"3.6\" fill=\"url(#hg1)\" transform=\"rotate(6 41 20)\"/><rect x=\"45.5\" y=\"14\" width=\"6.6\" height=\"21\" rx=\"3.3\" fill=\"url(#hg1)\" transform=\"rotate(18 49 24)\"/><rect x=\"21\" y=\"27\" width=\"27\" height=\"25\" rx=\"11\" fill=\"url(#hg1)\"/><circle cx=\"20.5\" cy=\"27.5\" r=\"9.2\" fill=\"none\" stroke=\"#DC8D59\" stroke-width=\"6.6\"/><circle cx=\"20.5\" cy=\"27.5\" r=\"9.2\" fill=\"none\" stroke=\"#FFE1C2\" stroke-width=\"3.6\"/><path d=\"M31 11 V23 M40 13 V24\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".45\"/></svg>",
    "hand_pinch": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"25\" y=\"51\" width=\"20\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"28\" y=\"52.8\" width=\"14\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><path d=\"M26 51 C24 44 21 38 22 31 C23 27 29 26 36 27 C42 28 46 33 45 41 C44 47 41 51 39 51z\" fill=\"url(#hg1)\"/><rect x=\"33\" y=\"10\" width=\"7.2\" height=\"22\" rx=\"3.6\" fill=\"url(#hg2)\" transform=\"rotate(-12 36.6 21)\"/><rect x=\"38.5\" y=\"13\" width=\"6.8\" height=\"21\" rx=\"3.4\" fill=\"url(#hg2)\" transform=\"rotate(-4 42 23.5)\"/><rect x=\"27\" y=\"10\" width=\"7.8\" height=\"23\" rx=\"3.9\" fill=\"url(#hg1)\" transform=\"rotate(-18 31 21.5)\"/><path d=\"M25 43 C15 41 11 33 14 23 C16.5 16 21.5 10.5 26 10.5 C29.5 10.5 30.5 14.5 28 17 C24.5 20 21 23 21.5 29 C22 33 25 35 28 36z\" fill=\"url(#hg1)\"/><path d=\"M23.5 28 C23 23 25 19.5 28 17.5 C29.5 21 30.5 24.5 29.5 28 C27.5 30 25 30 23.5 28z\" fill=\"#A85D32\" opacity=\".42\"/><path d=\"M33.5 13.5 C35 20 35.5 25 34.5 30 M39.5 16.5 C40.5 22 40.5 26.5 39.5 31\" fill=\"none\" stroke=\"#C87A4A\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".52\"/><ellipse cx=\"28\" cy=\"11.2\" rx=\"4.2\" ry=\"2.2\" fill=\"#FFE6CA\" opacity=\".9\"/><path d=\"M16.5 25 C16.5 20 19 16 22.5 13.5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".45\"/><ellipse cx=\"36\" cy=\"36\" rx=\"2.6\" ry=\"5.5\" fill=\"#fff\" opacity=\".32\" transform=\"rotate(-10 36 36)\"/></svg>",
    "hand_small": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"47\" y=\"21\" width=\"10\" height=\"25\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"49\" y=\"24\" width=\"2.5\" height=\"19\" rx=\"1.25\" fill=\"#fff\" opacity=\".38\"/><rect x=\"29\" y=\"20\" width=\"20\" height=\"27\" rx=\"9.5\" fill=\"url(#hg1)\"/><path d=\"M34 21 H17 C11.5 21 9 23.5 9 26.5 C9 29.2 12 30.8 16.5 30.2 L33 28.5z\" fill=\"url(#hg1)\"/><path d=\"M33 45 H18.5 C12.5 45 10 42.2 10.5 39.2 C11 36.5 14 35.2 18 35.8 L32 37.5z\" fill=\"url(#hg1)\"/><rect x=\"26.5\" y=\"29\" width=\"12.5\" height=\"5.6\" rx=\"2.8\" fill=\"url(#hg2)\"/><rect x=\"28\" y=\"34.5\" width=\"11.5\" height=\"5.4\" rx=\"2.7\" fill=\"url(#hg2)\"/><rect x=\"30\" y=\"39.8\" width=\"10.5\" height=\"5.2\" rx=\"2.6\" fill=\"url(#hg2)\"/><path d=\"M32 23.5 L15 24\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\" opacity=\".48\"/><path d=\"M29 42.5 L17 42\" stroke=\"#fff\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\".3\"/><path d=\"M27.5 32 H36 M29 37.2 H36.5\" stroke=\"#C87A4A\" stroke-width=\"1.3\" stroke-linecap=\"round\" opacity=\".4\"/></svg>",
    "hand_edge": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"24\" y=\"51\" width=\"18\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"27\" y=\"52.8\" width=\"12\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"26\" y=\"7\" width=\"12\" height=\"28\" rx=\"6\" fill=\"url(#hg2)\" transform=\"rotate(4 32 21)\"/><rect x=\"24\" y=\"5\" width=\"13.5\" height=\"31\" rx=\"6.7\" fill=\"url(#hg1)\"/><path d=\"M25 27 C20 27 16 23 17 18 C17.8 14.5 22 14.5 23.5 18 L26 25z\" fill=\"url(#hg2)\"/><rect x=\"23\" y=\"26\" width=\"16.5\" height=\"26\" rx=\"8.2\" fill=\"url(#hg1)\"/><path d=\"M35.5 10 V45\" stroke=\"#fff\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".46\"/><path d=\"M29 11 V24 M26 29 Q24 38 26 45\" fill=\"none\" stroke=\"#C87A4A\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".38\"/><ellipse cx=\"29.5\" cy=\"11\" rx=\"2.8\" ry=\"1.8\" fill=\"#fff\" opacity=\".38\"/></svg>",
    "hand_palm": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"19\" y=\"50\" width=\"26\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"22\" y=\"51.8\" width=\"20\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"9\" y=\"27\" width=\"9.5\" height=\"18\" rx=\"4.7\" fill=\"url(#hg2)\" transform=\"rotate(-26 14 36)\"/><rect x=\"19\" y=\"7\" width=\"7.8\" height=\"26\" rx=\"3.9\" fill=\"url(#hg1)\"/><rect x=\"26.5\" y=\"4.5\" width=\"7.8\" height=\"28.5\" rx=\"3.9\" fill=\"url(#hg1)\"/><rect x=\"34\" y=\"6.5\" width=\"7.8\" height=\"26.5\" rx=\"3.9\" fill=\"url(#hg1)\"/><rect x=\"41.5\" y=\"12\" width=\"7.2\" height=\"22\" rx=\"3.6\" fill=\"url(#hg1)\"/><rect x=\"17\" y=\"27\" width=\"32\" height=\"24\" rx=\"11\" fill=\"url(#hg1)\"/><path d=\"M26.5 10 V27 M34 10 V27 M41.5 14 V27\" stroke=\"#C87A4A\" stroke-width=\"1.5\" opacity=\".36\"/><path d=\"M22 39 Q32 34 42 40\" fill=\"none\" stroke=\"#C87A4A\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\".32\"/><ellipse cx=\"27\" cy=\"34\" rx=\"6\" ry=\"3\" fill=\"#fff\" opacity=\".35\" transform=\"rotate(-22 27 34)\"/></svg>",
    "hand_clap": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><path d=\"M23 12 L19 5 M32 10 V3 M41 12 L45 5\" stroke=\"#FF7029\" stroke-width=\"3.8\" stroke-linecap=\"round\"/><g transform=\"rotate(-14 25 44)\"><rect x=\"14\" y=\"16\" width=\"6\" height=\"20\" rx=\"3\" fill=\"url(#hg2)\"/><rect x=\"20\" y=\"13\" width=\"6\" height=\"23\" rx=\"3\" fill=\"url(#hg2)\"/><rect x=\"26\" y=\"16\" width=\"5.6\" height=\"20\" rx=\"2.8\" fill=\"url(#hg2)\"/><rect x=\"14\" y=\"30\" width=\"18\" height=\"21\" rx=\"8\" fill=\"url(#hg2)\"/><rect x=\"14\" y=\"48\" width=\"16\" height=\"9\" rx=\"4.5\" fill=\"url(#hc1)\"/></g><g transform=\"rotate(14 39 44)\"><rect x=\"32\" y=\"16\" width=\"6\" height=\"20\" rx=\"3\" fill=\"url(#hg1)\"/><rect x=\"38\" y=\"13\" width=\"6\" height=\"23\" rx=\"3\" fill=\"url(#hg1)\"/><rect x=\"44\" y=\"16\" width=\"5.6\" height=\"20\" rx=\"2.8\" fill=\"url(#hg1)\"/><rect x=\"32\" y=\"30\" width=\"18\" height=\"21\" rx=\"8\" fill=\"url(#hg1)\"/><rect x=\"34\" y=\"48\" width=\"16\" height=\"9\" rx=\"4.5\" fill=\"url(#hc1)\"/></g></svg>",
    "hand_bunny": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"19\" y=\"51\" width=\"26\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"22\" y=\"52.8\" width=\"20\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"19\" y=\"5\" width=\"8\" height=\"28\" rx=\"4\" fill=\"url(#hg1)\" transform=\"rotate(-14 23 19)\"/><rect x=\"33\" y=\"4\" width=\"8\" height=\"29\" rx=\"4\" fill=\"url(#hg1)\" transform=\"rotate(14 37 18)\"/><rect x=\"17\" y=\"27\" width=\"30\" height=\"25\" rx=\"11.5\" fill=\"url(#hg1)\"/><rect x=\"31\" y=\"28\" width=\"8.5\" height=\"12\" rx=\"4.2\" fill=\"url(#hg2)\"/><rect x=\"39\" y=\"30\" width=\"8\" height=\"11\" rx=\"4\" fill=\"url(#hg2)\"/><path d=\"M39 31 V39\" stroke=\"#C87A4A\" stroke-width=\"1.5\" opacity=\".4\"/><rect x=\"16\" y=\"34\" width=\"21\" height=\"9\" rx=\"4.5\" fill=\"url(#hg1)\" transform=\"rotate(-10 26 38)\"/><ellipse cx=\"21\" cy=\"12\" rx=\"2\" ry=\"4\" fill=\"#fff\" opacity=\".42\" transform=\"rotate(-14 21 12)\"/><ellipse cx=\"38\" cy=\"11\" rx=\"2\" ry=\"4\" fill=\"#fff\" opacity=\".42\" transform=\"rotate(14 38 11)\"/></svg>",
    "hand_goat": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"19\" y=\"51\" width=\"26\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"22\" y=\"52.8\" width=\"20\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"15\" y=\"5\" width=\"7.8\" height=\"28\" rx=\"3.9\" fill=\"url(#hg1)\" transform=\"rotate(-8 19 19)\"/><rect x=\"42\" y=\"10\" width=\"7.2\" height=\"24\" rx=\"3.6\" fill=\"url(#hg1)\" transform=\"rotate(10 45 22)\"/><rect x=\"17\" y=\"27\" width=\"31\" height=\"25\" rx=\"11.5\" fill=\"url(#hg1)\"/><rect x=\"24\" y=\"27\" width=\"8.5\" height=\"13\" rx=\"4.2\" fill=\"url(#hg2)\"/><rect x=\"32.5\" y=\"27\" width=\"8.5\" height=\"13\" rx=\"4.2\" fill=\"url(#hg2)\"/><path d=\"M32.5 29 V39\" stroke=\"#C87A4A\" stroke-width=\"1.5\" opacity=\".4\"/><rect x=\"20\" y=\"34\" width=\"22\" height=\"9\" rx=\"4.5\" fill=\"url(#hg1)\"/><ellipse cx=\"18\" cy=\"12\" rx=\"1.8\" ry=\"4\" fill=\"#fff\" opacity=\".42\" transform=\"rotate(-8 18 12)\"/><ellipse cx=\"45\" cy=\"16\" rx=\"1.6\" ry=\"3.5\" fill=\"#fff\" opacity=\".42\" transform=\"rotate(10 45 16)\"/></svg>",
    "hand_fork": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"20\" y=\"51\" width=\"24\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"23\" y=\"52.8\" width=\"18\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"6.5\" y=\"30\" width=\"8\" height=\"15\" rx=\"4\" fill=\"url(#hg2)\" transform=\"rotate(-48 10.5 37.5)\"/><g transform=\"rotate(-15 24 31)\"><rect x=\"15.5\" y=\"9\" width=\"7.2\" height=\"24\" rx=\"3.6\" fill=\"url(#hg1)\"/><rect x=\"22\" y=\"5\" width=\"7.2\" height=\"28\" rx=\"3.6\" fill=\"url(#hg1)\"/><path d=\"M22.3 10.5 V27\" stroke=\"#C87A4A\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".46\"/><ellipse cx=\"18.6\" cy=\"14.5\" rx=\"1.4\" ry=\"3.5\" fill=\"#fff\" opacity=\".36\"/><ellipse cx=\"25.1\" cy=\"10.5\" rx=\"1.4\" ry=\"3.5\" fill=\"#fff\" opacity=\".38\"/></g><g transform=\"rotate(15 40 31)\"><rect x=\"34.8\" y=\"6\" width=\"7.2\" height=\"27\" rx=\"3.6\" fill=\"url(#hg1)\"/><rect x=\"41.3\" y=\"10.5\" width=\"6.9\" height=\"22.5\" rx=\"3.4\" fill=\"url(#hg1)\"/><path d=\"M41.6 12 V27\" stroke=\"#C87A4A\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".46\"/><ellipse cx=\"37.9\" cy=\"11.5\" rx=\"1.4\" ry=\"3.5\" fill=\"#fff\" opacity=\".38\"/><ellipse cx=\"44.2\" cy=\"16\" rx=\"1.3\" ry=\"3.2\" fill=\"#fff\" opacity=\".34\"/></g><rect x=\"17\" y=\"28\" width=\"30\" height=\"24\" rx=\"11\" fill=\"url(#hg1)\"/><path d=\"M22 39 Q32 34 42 40\" fill=\"none\" stroke=\"#C87A4A\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".34\"/><ellipse cx=\"26\" cy=\"34\" rx=\"5\" ry=\"2.6\" fill=\"#fff\" opacity=\".36\" transform=\"rotate(-20 26 34)\"/></svg>",
    "ui_infinity": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#7D52FF\"/><stop offset=\".5\" stop-color=\"#2596FF\"/><stop offset=\"1\" stop-color=\"#14C49B\"/></linearGradient></defs><path d=\"M18 22 C10 22 6 26.5 6 32 C6 37.5 10 42 18 42 C26 42 32 32 32 32 C32 32 38 22 46 22 C54 22 58 26.5 58 32 C58 37.5 54 42 46 42 C38 42 32 32 32 32 C32 32 26 22 18 22z\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"8.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12 26 Q18 21 25 25\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\" opacity=\".5\"/><path d=\"M40 26 Q46 21 52 25\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\" opacity=\".5\"/></svg>",
    "hand_point": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"20\" y=\"51\" width=\"24\" height=\"10\" rx=\"5\" fill=\"url(#hc1)\"/><rect x=\"23\" y=\"52.8\" width=\"18\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".38\"/><rect x=\"19\" y=\"5\" width=\"8.6\" height=\"30\" rx=\"4.3\" fill=\"url(#hg1)\"/><rect x=\"17\" y=\"27\" width=\"30\" height=\"25\" rx=\"11.5\" fill=\"url(#hg1)\"/><rect x=\"27\" y=\"25\" width=\"8\" height=\"14\" rx=\"4\" fill=\"url(#hg2)\"/><rect x=\"34.5\" y=\"26.5\" width=\"7.8\" height=\"13\" rx=\"3.9\" fill=\"url(#hg2)\"/><rect x=\"41.5\" y=\"29\" width=\"7\" height=\"12\" rx=\"3.5\" fill=\"url(#hg2)\"/><rect x=\"16\" y=\"34\" width=\"20\" height=\"8.5\" rx=\"4.2\" fill=\"url(#hg1)\"/><ellipse cx=\"22.5\" cy=\"12\" rx=\"2\" ry=\"4.5\" fill=\"#fff\" opacity=\".45\"/></svg>",
    "hand_two": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><path d=\"M32 5 V12 M23 8 L25.5 14 M41 8 L38.5 14\" stroke=\"#FF7029\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><g transform=\"translate(0 7) scale(0.9)\"><rect x=\"4\" y=\"18\" width=\"6\" height=\"18\" rx=\"3\" fill=\"url(#hg1)\" transform=\"rotate(-14 7 27)\"/><rect x=\"10.5\" y=\"14\" width=\"6.2\" height=\"22\" rx=\"3.1\" fill=\"url(#hg1)\"/><rect x=\"17\" y=\"15\" width=\"6.2\" height=\"21\" rx=\"3.1\" fill=\"url(#hg1)\"/><rect x=\"23.5\" y=\"19\" width=\"5.6\" height=\"17\" rx=\"2.8\" fill=\"url(#hg1)\"/><rect x=\"6\" y=\"31\" width=\"23\" height=\"22\" rx=\"9\" fill=\"url(#hg1)\"/><rect x=\"8\" y=\"50\" width=\"19\" height=\"9\" rx=\"4.5\" fill=\"url(#hc1)\"/></g><g transform=\"translate(64 7) scale(-0.9 0.9)\"><rect x=\"4\" y=\"18\" width=\"6\" height=\"18\" rx=\"3\" fill=\"url(#hg1)\" transform=\"rotate(-14 7 27)\"/><rect x=\"10.5\" y=\"14\" width=\"6.2\" height=\"22\" rx=\"3.1\" fill=\"url(#hg1)\"/><rect x=\"17\" y=\"15\" width=\"6.2\" height=\"21\" rx=\"3.1\" fill=\"url(#hg1)\"/><rect x=\"23.5\" y=\"19\" width=\"5.6\" height=\"17\" rx=\"2.8\" fill=\"url(#hg1)\"/><rect x=\"6\" y=\"31\" width=\"23\" height=\"22\" rx=\"9\" fill=\"url(#hg1)\"/><rect x=\"8\" y=\"50\" width=\"19\" height=\"9\" rx=\"4.5\" fill=\"url(#hc1)\"/></g></svg>",
    "shp_ring": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF7F8A\"/><stop offset=\".5\" stop-color=\"#FF3F52\"/><stop offset=\"1\" stop-color=\"#C81E32\"/></linearGradient></defs><circle cx=\"32\" cy=\"34\" r=\"21\" fill=\"none\" stroke=\"#8E1220\" stroke-width=\"10\" opacity=\".24\"/><circle cx=\"32\" cy=\"31\" r=\"21\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"10.5\"/><path d=\"M16 21 A20 20 0 0 1 35 11\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.6\" stroke-linecap=\"round\" opacity=\".46\"/></svg>",
    "ui_point_left": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><rect x=\"46\" y=\"20\" width=\"11\" height=\"24\" rx=\"5.5\" fill=\"url(#hc1)\"/><rect x=\"10\" y=\"22\" width=\"24\" height=\"9.5\" rx=\"4.7\" fill=\"url(#hg1)\"/><rect x=\"26\" y=\"21\" width=\"22\" height=\"22\" rx=\"9\" fill=\"url(#hg1)\"/><rect x=\"24\" y=\"30\" width=\"13\" height=\"6.8\" rx=\"3.4\" fill=\"url(#hg2)\"/><rect x=\"25\" y=\"36.5\" width=\"12\" height=\"6.5\" rx=\"3.2\" fill=\"url(#hg2)\"/><path d=\"M28 24 C28 16 35 16 36 22\" fill=\"url(#hg1)\"/><ellipse cx=\"18\" cy=\"25\" rx=\"4\" ry=\"1.5\" fill=\"#fff\" opacity=\".5\"/></svg>",
    "ui_point_right": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"hg1\" cx=\".35\" cy=\".25\" r=\".82\"><stop offset=\"0\" stop-color=\"#FFE6CA\"/><stop offset=\".6\" stop-color=\"#F7BA8A\"/><stop offset=\"1\" stop-color=\"#DF905C\"/></radialGradient><linearGradient id=\"hg2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFDBB8\"/><stop offset=\"1\" stop-color=\"#DA8B58\"/></linearGradient><linearGradient id=\"hc1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4FC3FF\"/><stop offset=\"1\" stop-color=\"#1E88E5\"/></linearGradient></defs><g transform=\"translate(64 0) scale(-1 1)\"><rect x=\"46\" y=\"20\" width=\"11\" height=\"24\" rx=\"5.5\" fill=\"url(#hc1)\"/><rect x=\"10\" y=\"22\" width=\"24\" height=\"9.5\" rx=\"4.7\" fill=\"url(#hg1)\"/><rect x=\"26\" y=\"21\" width=\"22\" height=\"22\" rx=\"9\" fill=\"url(#hg1)\"/><rect x=\"24\" y=\"30\" width=\"13\" height=\"6.8\" rx=\"3.4\" fill=\"url(#hg2)\"/><rect x=\"25\" y=\"36.5\" width=\"12\" height=\"6.5\" rx=\"3.2\" fill=\"url(#hg2)\"/><path d=\"M28 24 C28 16 35 16 36 22\" fill=\"url(#hg1)\"/><ellipse cx=\"18\" cy=\"25\" rx=\"4\" ry=\"1.5\" fill=\"#fff\" opacity=\".5\"/></g></svg>",
    "ui_sparkles": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF07A\"/><stop offset=\".5\" stop-color=\"#FFA726\"/><stop offset=\"1\" stop-color=\"#F95D00\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7FD8FF\"/><stop offset=\"1\" stop-color=\"#1D6BE5\"/></linearGradient></defs><path d=\"M27 7 C28.5 21 31 24 46 25.5 C31 27 28.5 30 27 44 C25.5 30 23 27 8 25.5 C23 24 25.5 21 27 7z\" fill=\"url(#g1)\" stroke=\"#D95300\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M47 34 C48 41 49.5 42.5 57 43.5 C49.5 44.5 48 46 47 53 C46 46 44.5 44.5 37 43.5 C44.5 42.5 46 41 47 34z\" fill=\"url(#g2)\"/><path d=\"M16 42 C16.6 46.5 17.5 47.5 22 48 C17.5 48.5 16.6 49.5 16 54 C15.4 49.5 14.5 48.5 10 48 C14.5 47.5 15.4 46.5 16 42z\" fill=\"#EC4899\"/><circle cx=\"27\" cy=\"25.5\" r=\"3\" fill=\"#fff\" opacity=\".82\"/></svg>",
    "shp_circle_red": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".74\"><stop offset=\"0\" stop-color=\"#FF8A93\"/><stop offset=\".5\" stop-color=\"#FF4757\"/><stop offset=\"1\" stop-color=\"#C81E32\"/></radialGradient></defs><circle cx=\"32\" cy=\"33\" r=\"24\" fill=\"#8E1220\" opacity=\".28\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><ellipse cx=\"23\" cy=\"19\" rx=\"9\" ry=\"4.5\" fill=\"#fff\" opacity=\".48\" transform=\"rotate(-28 23 19)\"/></svg>",
    "shp_circle_blue": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".74\"><stop offset=\"0\" stop-color=\"#7FD4FF\"/><stop offset=\".52\" stop-color=\"#2596FF\"/><stop offset=\"1\" stop-color=\"#1458C8\"/></radialGradient></defs><circle cx=\"32\" cy=\"33\" r=\"24\" fill=\"#0F3D8A\" opacity=\".28\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><ellipse cx=\"23\" cy=\"19\" rx=\"9\" ry=\"4.5\" fill=\"#fff\" opacity=\".5\" transform=\"rotate(-28 23 19)\"/></svg>",
    "shp_circle_green": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".74\"><stop offset=\"0\" stop-color=\"#7CF0A8\"/><stop offset=\".52\" stop-color=\"#1CCB72\"/><stop offset=\"1\" stop-color=\"#0E8F4E\"/></radialGradient></defs><circle cx=\"32\" cy=\"33\" r=\"24\" fill=\"#0A6437\" opacity=\".28\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><ellipse cx=\"23\" cy=\"19\" rx=\"9\" ry=\"4.5\" fill=\"#fff\" opacity=\".48\" transform=\"rotate(-28 23 19)\"/></svg>",
    "shp_circle_yellow": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".74\"><stop offset=\"0\" stop-color=\"#FFF275\"/><stop offset=\".55\" stop-color=\"#FFD426\"/><stop offset=\"1\" stop-color=\"#F59E0B\"/></radialGradient></defs><circle cx=\"32\" cy=\"33\" r=\"24\" fill=\"#D97706\" opacity=\".28\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><ellipse cx=\"23\" cy=\"19\" rx=\"9\" ry=\"4.5\" fill=\"#fff\" opacity=\".52\" transform=\"rotate(-28 23 19)\"/><path d=\"M16 42 Q32 53 48 42\" fill=\"none\" stroke=\"#FFFBEB\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".25\"/></svg>",
    "shp_triangle_red": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\".2\" y1=\"0\" x2=\".8\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF7D85\"/><stop offset=\".5\" stop-color=\"#FF4757\"/><stop offset=\"1\" stop-color=\"#C81E32\"/></linearGradient></defs><path d=\"M32 10 Q36 10 38 14 L56 47 Q59 53 52 53 H12 Q5 53 8 47 L26 14 Q28 10 32 10z\" fill=\"#8E1220\" opacity=\".26\" transform=\"translate(0 3)\"/><path d=\"M32 8 Q36 8 38 12 L56 45 Q59 51 52 51 H12 Q5 51 8 45 L26 12 Q28 8 32 8z\" fill=\"url(#g1)\"/><path d=\"M30 16 L18 39\" stroke=\"#fff\" stroke-width=\"4.2\" stroke-linecap=\"round\" opacity=\".38\"/></svg>",
    "shp_square_blue": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\".2\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\".5\" stop-color=\"#2596FF\"/><stop offset=\"1\" stop-color=\"#1458C8\"/></linearGradient></defs><rect x=\"10\" y=\"13\" width=\"44\" height=\"44\" rx=\"12\" fill=\"#0F3D8A\" opacity=\".28\"/><rect x=\"10\" y=\"9\" width=\"44\" height=\"44\" rx=\"12\" fill=\"url(#g1)\"/><rect x=\"15\" y=\"13.5\" width=\"24\" height=\"6\" rx=\"3\" fill=\"#fff\" opacity=\".42\"/></svg>",
    "ui_num_1": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\".2\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\".5\" stop-color=\"#2596FF\"/><stop offset=\"1\" stop-color=\"#1458C8\"/></linearGradient></defs><rect x=\"8\" y=\"12\" width=\"48\" height=\"46\" rx=\"13\" fill=\"#0F3D8A\" opacity=\".28\"/><rect x=\"8\" y=\"8\" width=\"48\" height=\"46\" rx=\"13\" fill=\"url(#g1)\"/><rect x=\"13\" y=\"12\" width=\"38\" height=\"7\" rx=\"3.5\" fill=\"#fff\" opacity=\".36\"/><text x=\"32\" y=\"42\" text-anchor=\"middle\" font-family=\"Nunito,Arial,sans-serif\" font-weight=\"900\" font-size=\"31\" fill=\"#fff\">1</text></svg>",
    "ui_num_2": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\".2\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5EEAD4\"/><stop offset=\".5\" stop-color=\"#14C49B\"/><stop offset=\"1\" stop-color=\"#0D7A62\"/></linearGradient></defs><rect x=\"8\" y=\"12\" width=\"48\" height=\"46\" rx=\"13\" fill=\"#065F46\" opacity=\".28\"/><rect x=\"8\" y=\"8\" width=\"48\" height=\"46\" rx=\"13\" fill=\"url(#g1)\"/><rect x=\"13\" y=\"12\" width=\"38\" height=\"7\" rx=\"3.5\" fill=\"#fff\" opacity=\".36\"/><text x=\"32\" y=\"42\" text-anchor=\"middle\" font-family=\"Nunito,Arial,sans-serif\" font-weight=\"900\" font-size=\"31\" fill=\"#fff\">2</text></svg>",
    "ui_num_3": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\".2\" y2=\"1\"><stop offset=\"0\" stop-color=\"#C4B5FD\"/><stop offset=\".5\" stop-color=\"#7D52FF\"/><stop offset=\"1\" stop-color=\"#4C1D95\"/></linearGradient></defs><rect x=\"8\" y=\"12\" width=\"48\" height=\"46\" rx=\"13\" fill=\"#3B0764\" opacity=\".28\"/><rect x=\"8\" y=\"8\" width=\"48\" height=\"46\" rx=\"13\" fill=\"url(#g1)\"/><rect x=\"13\" y=\"12\" width=\"38\" height=\"7\" rx=\"3.5\" fill=\"#fff\" opacity=\".36\"/><text x=\"32\" y=\"42\" text-anchor=\"middle\" font-family=\"Nunito,Arial,sans-serif\" font-weight=\"900\" font-size=\"31\" fill=\"#fff\">3</text></svg>",
    "ui_num_4": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\".2\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FDBA74\"/><stop offset=\".5\" stop-color=\"#FF7A2F\"/><stop offset=\"1\" stop-color=\"#C2410C\"/></linearGradient></defs><rect x=\"8\" y=\"12\" width=\"48\" height=\"46\" rx=\"13\" fill=\"#7C2D12\" opacity=\".28\"/><rect x=\"8\" y=\"8\" width=\"48\" height=\"46\" rx=\"13\" fill=\"url(#g1)\"/><rect x=\"13\" y=\"12\" width=\"38\" height=\"7\" rx=\"3.5\" fill=\"#fff\" opacity=\".36\"/><text x=\"32\" y=\"42\" text-anchor=\"middle\" font-family=\"Nunito,Arial,sans-serif\" font-weight=\"900\" font-size=\"31\" fill=\"#fff\">4</text></svg>",
    "ui_palette": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".38\" cy=\".3\" r=\".78\"><stop offset=\"0\" stop-color=\"#FFE8B6\"/><stop offset=\".65\" stop-color=\"#F6B975\"/><stop offset=\"1\" stop-color=\"#DA8B46\"/></radialGradient></defs><path d=\"M32 10 C17 10 6 20 6 33 C6 46 16 54 27 54 C32 54 34 51 33 47 C32 43 35 41 39 42 C46 44 58 41 58 31 C58 19 47 10 32 10z\" fill=\"url(#g1)\"/><circle cx=\"20\" cy=\"28\" r=\"5\" fill=\"#FF4757\"/><circle cx=\"29\" cy=\"19\" r=\"5\" fill=\"#FFC107\"/><circle cx=\"42\" cy=\"21\" r=\"5\" fill=\"#1CCB72\"/><circle cx=\"48\" cy=\"31\" r=\"5\" fill=\"#2596FF\"/><circle cx=\"19\" cy=\"40\" r=\"4.5\" fill=\"#8B5CF6\"/><circle cx=\"41\" cy=\"41\" r=\"3.6\" fill=\"#F4F8FF\"/><ellipse cx=\"22\" cy=\"15\" rx=\"7\" ry=\"2.8\" fill=\"#fff\" opacity=\".38\" transform=\"rotate(-24 22 15)\"/></svg>",
    "ui_crayon": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF7896\"/><stop offset=\"1\" stop-color=\"#E11D48\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFE366\"/><stop offset=\"1\" stop-color=\"#FF9F0A\"/></linearGradient></defs><g transform=\"rotate(-45 32 32)\"><path d=\"M23 18 L29 6 Q32 2 35 6 L41 18z\" fill=\"url(#g1)\"/><rect x=\"23\" y=\"18\" width=\"18\" height=\"36\" rx=\"3\" fill=\"url(#g1)\"/><rect x=\"23\" y=\"25\" width=\"18\" height=\"22\" fill=\"url(#g2)\"/><ellipse cx=\"32\" cy=\"36\" rx=\"5.5\" ry=\"7\" fill=\"#FFFBEB\" opacity=\".65\"/><rect x=\"26\" y=\"19\" width=\"3.5\" height=\"32\" rx=\"1.7\" fill=\"#fff\" opacity=\".32\"/></g></svg>",
    "ui_bolt": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\".2\" y1=\"0\" x2=\".8\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF07A\"/><stop offset=\".45\" stop-color=\"#FF9F0A\"/><stop offset=\"1\" stop-color=\"#EA580C\"/></linearGradient></defs><path d=\"M37 5 Q38.5 5 38 7 L34 26 H49 Q52 26 50 29 L25 57 Q22.5 59.5 23 56 L28 34 H15 Q12 34 14 31 L34 6 Q35 5 37 5z\" fill=\"#9A3412\" opacity=\".32\" transform=\"translate(0 2.5)\"/><path d=\"M37 5 Q38.5 5 38 7 L34 26 H49 Q52 26 50 29 L25 57 Q22.5 59.5 23 56 L28 34 H15 Q12 34 14 31 L34 6 Q35 5 37 5z\" fill=\"url(#g1)\" stroke=\"#C2410C\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M33 13 L21 29\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\".58\"/></svg>",
    "ui_map": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#69E7A8\"/><stop offset=\"1\" stop-color=\"#19B56F\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFE082\"/><stop offset=\"1\" stop-color=\"#F59E0B\"/></linearGradient></defs><path d=\"M8 16 L24 10 L40 16 L56 10 V48 L40 54 L24 48 L8 54z\" fill=\"url(#g1)\"/><path d=\"M24 10 L40 16 V54 L24 48z\" fill=\"url(#g2)\"/><path d=\"M14 40 Q28 24 42 36 T52 20\" fill=\"none\" stroke=\"#FFFBEB\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-dasharray=\"4 4\"/><circle cx=\"48\" cy=\"21\" r=\"6\" fill=\"#FF4757\"/><circle cx=\"48\" cy=\"21\" r=\"2.2\" fill=\"#fff\"/></svg>",
    "ui_check": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".35\" cy=\".28\" r=\".78\"><stop offset=\"0\" stop-color=\"#6BF2A6\"/><stop offset=\".55\" stop-color=\"#19C46C\"/><stop offset=\"1\" stop-color=\"#0C8A4B\"/></radialGradient></defs><circle cx=\"32\" cy=\"34\" r=\"24\" fill=\"#065F46\" opacity=\".24\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><path d=\"M20 32 L28.5 40.5 L45 23\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><ellipse cx=\"22\" cy=\"16\" rx=\"8\" ry=\"3.2\" fill=\"#fff\" opacity=\".38\" transform=\"rotate(-28 22 16)\"/></svg>",
    "ui_play": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6BF2A6\"/><stop offset=\"1\" stop-color=\"#0FA958\"/></linearGradient></defs><circle cx=\"32\" cy=\"34\" r=\"24\" fill=\"#065F46\" opacity=\".24\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><path d=\"M26 20 Q26 17 29 19 L45 29 Q48 31 45 33 L29 43 Q26 45 26 42z\" fill=\"#fff\"/><ellipse cx=\"22\" cy=\"15\" rx=\"7.5\" ry=\"3\" fill=\"#fff\" opacity=\".4\" transform=\"rotate(-26 22 15)\"/></svg>",
    "ui_trash": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#B0C4DE\"/><stop offset=\".35\" stop-color=\"#EEF4FF\"/><stop offset=\"1\" stop-color=\"#7D95B6\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF6B6B\"/><stop offset=\"1\" stop-color=\"#D93245\"/></linearGradient></defs><rect x=\"16\" y=\"20\" width=\"32\" height=\"36\" rx=\"7\" fill=\"url(#g1)\"/><rect x=\"23\" y=\"26\" width=\"4\" height=\"22\" rx=\"2\" fill=\"#7D95B6\" opacity=\".55\"/><rect x=\"30\" y=\"26\" width=\"4\" height=\"22\" rx=\"2\" fill=\"#7D95B6\" opacity=\".55\"/><rect x=\"37\" y=\"26\" width=\"4\" height=\"22\" rx=\"2\" fill=\"#7D95B6\" opacity=\".55\"/><path d=\"M25 14 Q25 9 32 9 Q39 9 39 14\" fill=\"none\" stroke=\"#C81E32\" stroke-width=\"4\" stroke-linecap=\"round\"/><rect x=\"11\" y=\"14\" width=\"42\" height=\"8\" rx=\"4\" fill=\"url(#g2)\"/><rect x=\"16\" y=\"15.5\" width=\"18\" height=\"2.4\" rx=\"1.2\" fill=\"#fff\" opacity=\".45\"/></svg>",
    "ui_music": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#A882FF\"/><stop offset=\"1\" stop-color=\"#5B2DD6\"/></linearGradient></defs><path d=\"M24 44 V16 L50 10 V38\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"6.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M24 23 L50 17\" stroke=\"url(#g1)\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><ellipse cx=\"18\" cy=\"46\" rx=\"9\" ry=\"7\" fill=\"url(#g1)\" transform=\"rotate(-18 18 46)\"/><ellipse cx=\"44\" cy=\"40\" rx=\"9\" ry=\"7\" fill=\"url(#g1)\" transform=\"rotate(-18 44 40)\"/><ellipse cx=\"15\" cy=\"43\" rx=\"3.5\" ry=\"1.6\" fill=\"#fff\" opacity=\".45\" transform=\"rotate(-24 15 43)\"/><ellipse cx=\"41\" cy=\"37\" rx=\"3.5\" ry=\"1.6\" fill=\"#fff\" opacity=\".45\" transform=\"rotate(-24 41 37)\"/></svg>",
    "ui_world": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".78\"><stop offset=\"0\" stop-color=\"#6DD5FF\"/><stop offset=\".6\" stop-color=\"#2596FF\"/><stop offset=\"1\" stop-color=\"#1458C8\"/></radialGradient><clipPath id=\"gc\"><circle cx=\"32\" cy=\"32\" r=\"24\"/></clipPath></defs><circle cx=\"32\" cy=\"34\" r=\"24\" fill=\"#0F3D8A\" opacity=\".24\"/><circle cx=\"32\" cy=\"32\" r=\"24\" fill=\"url(#g1)\"/><g clip-path=\"url(#gc)\"><path d=\"M12 21 C18 14 27 16 26 24 C25 30 33 32 30 40 C27 46 18 49 12 41z\" fill=\"#22C55E\"/><path d=\"M39 14 C48 16 54 24 50 32 C46 37 51 44 43 49 C37 51 35 42 39 36 C42 31 35 25 39 14z\" fill=\"#1CCB72\"/><circle cx=\"43\" cy=\"24\" r=\"3\" fill=\"#4ADE80\"/></g><ellipse cx=\"22\" cy=\"19\" rx=\"9\" ry=\"4\" fill=\"#fff\" opacity=\".4\" transform=\"rotate(-28 22 19)\"/></svg>",
    "ui_abc": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9A7BFF\"/><stop offset=\"1\" stop-color=\"#5B2DD6\"/></linearGradient></defs><rect x=\"8\" y=\"12\" width=\"48\" height=\"44\" rx=\"13\" fill=\"#3B1A96\" opacity=\".24\"/><rect x=\"8\" y=\"9\" width=\"48\" height=\"44\" rx=\"13\" fill=\"url(#g1)\"/><rect x=\"13\" y=\"12\" width=\"22\" height=\"3.6\" rx=\"1.8\" fill=\"#fff\" opacity=\".38\"/><text x=\"32\" y=\"38.5\" text-anchor=\"middle\" font-family=\"Nunito,Arial,sans-serif\" font-weight=\"900\" font-size=\"22\" fill=\"#FFFBEB\">АБВ</text></svg>",
    "ui_trophy": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF275\"/><stop offset=\".45\" stop-color=\"#FFC107\"/><stop offset=\"1\" stop-color=\"#E58900\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8B5A2B\"/><stop offset=\"1\" stop-color=\"#5C3A1E\"/></linearGradient></defs><path d=\"M18 14 C8 14 8 28 19 30\" fill=\"none\" stroke=\"#F59E0B\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M46 14 C56 14 56 28 45 30\" fill=\"none\" stroke=\"#E58900\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M17 10 H47 V24 C47 35 40 41 32 41 C24 41 17 35 17 24z\" fill=\"url(#g1)\"/><rect x=\"28\" y=\"39\" width=\"8\" height=\"10\" rx=\"2\" fill=\"#E58900\"/><rect x=\"19\" y=\"48\" width=\"26\" height=\"9\" rx=\"4\" fill=\"url(#g2)\"/><path d=\"M23 15 V26\" stroke=\"#fff\" stroke-width=\"3.6\" stroke-linecap=\"round\" opacity=\".5\"/><polygon points=\"32,16 34.4,21.4 40,22 35.8,25.8 37,31.3 32,28.4 27,31.3 28.2,25.8 24,22 29.6,21.4\" fill=\"#FFFBEB\" opacity=\".88\"/></svg>",
    "ui_finish": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"12\" y=\"10\" width=\"6\" height=\"46\" rx=\"3\" fill=\"#64748B\"/><circle cx=\"15\" cy=\"10\" r=\"4.5\" fill=\"#FFC107\"/><rect x=\"18\" y=\"12\" width=\"36\" height=\"24\" rx=\"4\" fill=\"#FFFFFF\" stroke=\"#CBD5E1\" stroke-width=\"1.5\"/><rect x=\"18\" y=\"12\" width=\"9\" height=\"8\" fill=\"#212A3E\"/><rect x=\"36\" y=\"12\" width=\"9\" height=\"8\" fill=\"#212A3E\"/><rect x=\"27\" y=\"20\" width=\"9\" height=\"8\" fill=\"#212A3E\"/><rect x=\"45\" y=\"20\" width=\"9\" height=\"8\" fill=\"#212A3E\"/><rect x=\"18\" y=\"28\" width=\"9\" height=\"8\" fill=\"#212A3E\"/><rect x=\"36\" y=\"28\" width=\"9\" height=\"8\" fill=\"#212A3E\"/></svg>",
    "ui_dice": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#D7E4F8\"/></linearGradient></defs><rect x=\"10\" y=\"13\" width=\"44\" height=\"44\" rx=\"11\" fill=\"#475569\" opacity=\".22\"/><rect x=\"10\" y=\"9\" width=\"44\" height=\"44\" rx=\"11\" fill=\"url(#g1)\" stroke=\"#94A9C9\" stroke-width=\"2.2\"/><circle cx=\"21\" cy=\"20\" r=\"4.3\" fill=\"#FF4757\"/><circle cx=\"43\" cy=\"20\" r=\"4.3\" fill=\"#2596FF\"/><circle cx=\"32\" cy=\"31\" r=\"4.5\" fill=\"#7D52FF\"/><circle cx=\"21\" cy=\"42\" r=\"4.3\" fill=\"#1CCB72\"/><circle cx=\"43\" cy=\"42\" r=\"4.3\" fill=\"#FF9F0A\"/></svg>",
    "shp_heart_red": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".8\"><stop offset=\"0\" stop-color=\"#FF8DA1\"/><stop offset=\".5\" stop-color=\"#FF3D5A\"/><stop offset=\"1\" stop-color=\"#C81E3D\"/></radialGradient></defs><path d=\"M32 56 C14 44 7 32 7 22 C7 13 14 8 22 8 C27 8 30.5 11 32 14.5 C33.5 11 37 8 42 8 C50 8 57 13 57 22 C57 32 50 44 32 56z\" fill=\"#8E122A\" opacity=\".25\" transform=\"translate(0 2.5)\"/><path d=\"M32 55 C14 43 7 31 7 21 C7 12 14 7 22 7 C27 7 30.5 10 32 13.5 C33.5 10 37 7 42 7 C50 7 57 12 57 21 C57 31 50 43 32 55z\" fill=\"url(#g1)\"/><ellipse cx=\"20\" cy=\"19\" rx=\"6\" ry=\"3.6\" fill=\"#fff\" opacity=\".5\" transform=\"rotate(-32 20 19)\"/></svg>",
    "ui_123": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4EE3B5\"/><stop offset=\"1\" stop-color=\"#0D9488\"/></linearGradient></defs><rect x=\"8\" y=\"12\" width=\"48\" height=\"44\" rx=\"13\" fill=\"#0F766E\" opacity=\".24\"/><rect x=\"8\" y=\"9\" width=\"48\" height=\"44\" rx=\"13\" fill=\"url(#g1)\"/><rect x=\"13\" y=\"12\" width=\"22\" height=\"3.6\" rx=\"1.8\" fill=\"#fff\" opacity=\".38\"/><text x=\"32\" y=\"38.5\" text-anchor=\"middle\" font-family=\"Nunito,Arial,sans-serif\" font-weight=\"900\" font-size=\"22\" fill=\"#FFFBEB\">123</text></svg>",
    "ui_up": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#1E6FD9\"/></linearGradient></defs><rect x=\"8\" y=\"10\" width=\"48\" height=\"48\" rx=\"14\" fill=\"#1E3A8A\" opacity=\".2\"/><rect x=\"8\" y=\"7\" width=\"48\" height=\"48\" rx=\"14\" fill=\"url(#g1)\"/><path d=\"M32 44 V21 M21 31 L32 20 L43 31\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"14\" y=\"10\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#fff\" opacity=\".36\"/></svg>",
    "ui_left": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#1E6FD9\"/></linearGradient></defs><rect x=\"8\" y=\"10\" width=\"48\" height=\"48\" rx=\"14\" fill=\"#1E3A8A\" opacity=\".2\"/><rect x=\"8\" y=\"7\" width=\"48\" height=\"48\" rx=\"14\" fill=\"url(#g1)\"/><path d=\"M44 31 H21 M31 20 L20 31 L31 42\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"14\" y=\"10\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#fff\" opacity=\".36\"/></svg>",
    "ui_down": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#1E6FD9\"/></linearGradient></defs><rect x=\"8\" y=\"10\" width=\"48\" height=\"48\" rx=\"14\" fill=\"#1E3A8A\" opacity=\".2\"/><rect x=\"8\" y=\"7\" width=\"48\" height=\"48\" rx=\"14\" fill=\"url(#g1)\"/><path d=\"M32 18 V41 M21 31 L32 42 L43 31\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"14\" y=\"10\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#fff\" opacity=\".36\"/></svg>",
    "ui_right": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#1E6FD9\"/></linearGradient></defs><rect x=\"8\" y=\"10\" width=\"48\" height=\"48\" rx=\"14\" fill=\"#1E3A8A\" opacity=\".2\"/><rect x=\"8\" y=\"7\" width=\"48\" height=\"48\" rx=\"14\" fill=\"url(#g1)\"/><path d=\"M20 31 H43 M33 20 L44 31 L33 42\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"14\" y=\"10\" width=\"22\" height=\"4\" rx=\"2\" fill=\"#fff\" opacity=\".36\"/></svg>",
    "ui_minus": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF8A8A\"/><stop offset=\"1\" stop-color=\"#E11D48\"/></linearGradient></defs><circle cx=\"32\" cy=\"34\" r=\"23\" fill=\"#9F1239\" opacity=\".22\"/><circle cx=\"32\" cy=\"31\" r=\"23\" fill=\"url(#g1)\"/><rect x=\"17\" y=\"26.5\" width=\"30\" height=\"9\" rx=\"4.5\" fill=\"#fff\"/><ellipse cx=\"22\" cy=\"16\" rx=\"7\" ry=\"2.8\" fill=\"#fff\" opacity=\".42\" transform=\"rotate(-26 22 16)\"/></svg>",
    "ui_wrench": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#E2ECFF\"/><stop offset=\"1\" stop-color=\"#8FA4C7\"/></linearGradient></defs><path d=\"M44 10 C36 9 30 15 31 23 L12 42 C8 46 8 51 12 54 C15 57 20 57 24 53 L43 34 C51 35 57 29 56 21 L47 29 L38 20 L47 11 C46 10.5 45 10.2 44 10z\" fill=\"url(#g1)\"/><circle cx=\"17.5\" cy=\"48.5\" r=\"3\" fill=\"#2596FF\"/><path d=\"M19 41 L32 28\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\".55\"/></svg>",
    "ui_unlock": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#CFD9EC\"/><stop offset=\"1\" stop-color=\"#8FA3C4\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6EF2B6\"/><stop offset=\"1\" stop-color=\"#10B981\"/></linearGradient></defs><path d=\"M21 29 V19 C21 11.5 25.5 7 32 7 C38 7 42 10.5 42.8 16\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><rect x=\"13\" y=\"26\" width=\"38\" height=\"30\" rx=\"9\" fill=\"url(#g2)\"/><circle cx=\"32\" cy=\"38\" r=\"4.5\" fill=\"#065F46\"/><rect x=\"29.8\" y=\"40\" width=\"4.4\" height=\"8\" rx=\"2.2\" fill=\"#065F46\"/><rect x=\"18\" y=\"29\" width=\"16\" height=\"3.6\" rx=\"1.8\" fill=\"#fff\" opacity=\".48\"/></svg>",
    "ui_party": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFE066\"/><stop offset=\"1\" stop-color=\"#FF6B35\"/></linearGradient></defs><path d=\"M12 52 L24 22 L42 40z\" fill=\"url(#g1)\"/><path d=\"M18 37 L29 48 M21 30 L35 44\" stroke=\"#7D52FF\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M35 22 Q41 12 49 14\" fill=\"none\" stroke=\"#FF4757\" stroke-width=\"3.8\" stroke-linecap=\"round\"/><path d=\"M40 31 Q50 28 55 34\" fill=\"none\" stroke=\"#1CCB72\" stroke-width=\"3.8\" stroke-linecap=\"round\"/><circle cx=\"31\" cy=\"12\" r=\"4\" fill=\"#2596FF\"/><circle cx=\"52\" cy=\"22\" r=\"3.6\" fill=\"#FFC107\"/><circle cx=\"45\" cy=\"44\" r=\"3.4\" fill=\"#EC4899\"/><circle cx=\"24\" cy=\"11\" r=\"2.6\" fill=\"#8B5CF6\"/></svg>",
    "ui_export": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#1E6FD9\"/></linearGradient></defs><path d=\"M12 36 V48 Q12 54 18 54 H46 Q52 54 52 48 V36\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"6.5\" stroke-linecap=\"round\"/><path d=\"M32 39 V12 M21 22 L32 11 L43 22\" fill=\"none\" stroke=\"#FF7029\" stroke-width=\"6.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "ui_clipboard": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#E6A96B\"/><stop offset=\"1\" stop-color=\"#B87333\"/></linearGradient></defs><rect x=\"12\" y=\"13\" width=\"40\" height=\"44\" rx=\"8\" fill=\"url(#g1)\"/><rect x=\"17\" y=\"19\" width=\"30\" height=\"33\" rx=\"4\" fill=\"#FFFDF9\"/><rect x=\"23\" y=\"8\" width=\"18\" height=\"10\" rx=\"4.5\" fill=\"#8FA3C4\"/><rect x=\"22\" y=\"28\" width=\"20\" height=\"3.8\" rx=\"1.9\" fill=\"#94A3B8\"/><rect x=\"22\" y=\"36\" width=\"20\" height=\"3.8\" rx=\"1.9\" fill=\"#94A3B8\"/><rect x=\"22\" y=\"44\" width=\"13\" height=\"3.8\" rx=\"1.9\" fill=\"#94A3B8\"/></svg>",
    "ui_import": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#1E6FD9\"/></linearGradient></defs><path d=\"M12 36 V48 Q12 54 18 54 H46 Q52 54 52 48 V36\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"6.5\" stroke-linecap=\"round\"/><path d=\"M32 10 V38 M21 28 L32 39 L43 28\" fill=\"none\" stroke=\"#1CCB72\" stroke-width=\"6.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "ui_wave_sound": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#2596FF\"/><stop offset=\".5\" stop-color=\"#7D52FF\"/><stop offset=\"1\" stop-color=\"#14C49B\"/></linearGradient></defs><path d=\"M7 34 Q15 14 23 34 T39 34 T57 34\" fill=\"none\" stroke=\"url(#g1)\" stroke-width=\"8\" stroke-linecap=\"round\"/><path d=\"M10 31 Q15 20 20 29\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\" opacity=\".55\"/></svg>",
    "ui_bubble": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#DCEAFF\"/></linearGradient></defs><path d=\"M12 13 H52 Q58 13 58 20 V39 Q58 46 52 46 H26 L14 55 V46 H12 Q6 46 6 39 V20 Q6 13 12 13z\" fill=\"url(#g1)\" stroke=\"#93C5FD\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><circle cx=\"22\" cy=\"30\" r=\"3.6\" fill=\"#2596FF\"/><circle cx=\"32\" cy=\"30\" r=\"3.6\" fill=\"#7D52FF\"/><circle cx=\"42\" cy=\"30\" r=\"3.6\" fill=\"#14C49B\"/></svg>",
    "ui_tools": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#DCE8FF\"/><stop offset=\"1\" stop-color=\"#8199BF\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF9B59\"/><stop offset=\"1\" stop-color=\"#D94A17\"/></linearGradient></defs><g transform=\"rotate(45 32 32)\"><rect x=\"27\" y=\"14\" width=\"10\" height=\"42\" rx=\"5\" fill=\"url(#g2)\"/><rect x=\"17\" y=\"8\" width=\"30\" height=\"14\" rx=\"5\" fill=\"#64748B\"/><rect x=\"20\" y=\"10\" width=\"14\" height=\"3.5\" rx=\"1.7\" fill=\"#fff\" opacity=\".35\"/></g><g transform=\"rotate(-45 32 32)\"><path d=\"M27 20 H37 V51 Q37 56 32 56 Q27 56 27 51z\" fill=\"url(#g1)\"/><path d=\"M21 12 C21 7 25 5 28 7 V15 H36 V7 C39 5 43 7 43 12 C43 19 39 23 32 23 C25 23 21 19 21 12z\" fill=\"url(#g1)\"/></g><circle cx=\"32\" cy=\"32\" r=\"2.6\" fill=\"#fff\" opacity=\".6\"/></svg>",
    "ui_question": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".78\"><stop offset=\"0\" stop-color=\"#FF9C59\"/><stop offset=\"1\" stop-color=\"#E54D14\"/></radialGradient></defs><circle cx=\"32\" cy=\"34\" r=\"24\" fill=\"#9A3412\" opacity=\".24\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><path d=\"M24 23 C24 16 40 16 40 24 C40 30 32 30 32 36\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"45\" r=\"3.8\" fill=\"#fff\"/><ellipse cx=\"21\" cy=\"15\" rx=\"7\" ry=\"2.8\" fill=\"#fff\" opacity=\".38\" transform=\"rotate(-28 21 15)\"/></svg>",
    "ui_brush": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF9B4E\"/><stop offset=\"1\" stop-color=\"#E65100\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9A7BFF\"/><stop offset=\"1\" stop-color=\"#5B2DD6\"/></linearGradient></defs><path d=\"M26 32 L47 9 Q52 4 56 8 Q60 12 55 17 L32 38z\" fill=\"url(#g1)\"/><path d=\"M22 36 L28 30 L34 36 L28 42z\" fill=\"#DCE8FF\"/><path d=\"M26 37 C22 33 13 36 12 44 C11 50 7 52 7 52 C14 57 26 55 29 46 C30 42 29 39 26 37z\" fill=\"url(#g2)\"/><ellipse cx=\"18\" cy=\"43\" rx=\"4\" ry=\"2.2\" fill=\"#fff\" opacity=\".4\" transform=\"rotate(-35 18 43)\"/></svg>",
    "ui_gallery": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFE082\"/><stop offset=\"1\" stop-color=\"#FF9F0A\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7CD4FF\"/><stop offset=\"1\" stop-color=\"#CBEFFF\"/></linearGradient></defs><rect x=\"7\" y=\"10\" width=\"50\" height=\"44\" rx=\"10\" fill=\"url(#g1)\"/><rect x=\"13\" y=\"16\" width=\"38\" height=\"32\" rx=\"6\" fill=\"url(#g2)\"/><circle cx=\"24\" cy=\"25\" r=\"5.2\" fill=\"#FFD426\"/><path d=\"M13 42 L26 29 L36 39 L43 32 L51 42 V44 Q51 48 47 48 H17 Q13 48 13 44z\" fill=\"#1CCB72\"/><path d=\"M36 39 L43 32 L51 42 V44 Q51 48 47 48 H31z\" fill=\"#10A358\"/><rect x=\"11\" y=\"11.5\" width=\"22\" height=\"3\" rx=\"1.5\" fill=\"#fff\" opacity=\".45\"/></svg>",
    "ui_eraser": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF9EB5\"/><stop offset=\"1\" stop-color=\"#EC4899\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7CD4FF\"/><stop offset=\"1\" stop-color=\"#2596FF\"/></linearGradient></defs><g transform=\"rotate(-34 32 32)\"><rect x=\"10\" y=\"21\" width=\"44\" height=\"24\" rx=\"8\" fill=\"url(#g1)\"/><path d=\"M36 21 H46 Q54 21 54 29 V37 Q54 45 46 45 H36z\" fill=\"url(#g2)\"/><rect x=\"14\" y=\"24\" width=\"20\" height=\"4.5\" rx=\"2.2\" fill=\"#fff\" opacity=\".42\"/></g></svg>",
    "ui_undo": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#74C7FF\"/><stop offset=\"1\" stop-color=\"#2563EB\"/></linearGradient></defs><circle cx=\"32\" cy=\"34\" r=\"24\" fill=\"#1E3A8A\" opacity=\".2\"/><circle cx=\"32\" cy=\"31\" r=\"24\" fill=\"url(#g1)\"/><path d=\"M26 20 L16 28 L26 36\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18 28 H36 C43 28 46 33 46 39 C46 43 43 45 40 45\" fill=\"none\" stroke=\"#fff\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><ellipse cx=\"22\" cy=\"14\" rx=\"7\" ry=\"3\" fill=\"#fff\" opacity=\".42\" transform=\"rotate(-24 22 14)\"/></svg>",
    "ui_bucket": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#D7E6FF\"/><stop offset=\"1\" stop-color=\"#8FA9D4\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5DD5FF\"/><stop offset=\"1\" stop-color=\"#2596FF\"/></linearGradient></defs><path d=\"M19 23 Q27 9 38 19\" fill=\"none\" stroke=\"#64748B\" stroke-width=\"4\" stroke-linecap=\"round\"/><g transform=\"rotate(-28 29 30)\"><rect x=\"16\" y=\"18\" width=\"28\" height=\"28\" rx=\"6\" fill=\"url(#g1)\"/><ellipse cx=\"30\" cy=\"18\" rx=\"14\" ry=\"5\" fill=\"#2596FF\"/><rect x=\"20\" y=\"24\" width=\"5\" height=\"16\" rx=\"2.5\" fill=\"#fff\" opacity=\".45\"/></g><path d=\"M48 31 C48 31 56 41 56 47 C56 52 52.5 55 48 55 C43.5 55 40 52 40 47 C40 41 48 31 48 31z\" fill=\"url(#g2)\"/><ellipse cx=\"45\" cy=\"46\" rx=\"2\" ry=\"3.6\" fill=\"#fff\" opacity=\".5\" transform=\"rotate(-15 45 46)\"/></svg>",
    "shp_heart_yellow": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><radialGradient id=\"g1\" cx=\".34\" cy=\".28\" r=\".8\"><stop offset=\"0\" stop-color=\"#FFF58A\"/><stop offset=\".55\" stop-color=\"#FFD426\"/><stop offset=\"1\" stop-color=\"#F59E0B\"/></radialGradient></defs><path d=\"M32 56 C14 44 7 32 7 22 C7 13 14 8 22 8 C27 8 30.5 11 32 14.5 C33.5 11 37 8 42 8 C50 8 57 13 57 22 C57 32 50 44 32 56z\" fill=\"#B45309\" opacity=\".26\" transform=\"translate(0 2.5)\"/><path d=\"M32 55 C14 43 7 31 7 21 C7 12 14 7 22 7 C27 7 30.5 10 32 13.5 C33.5 10 37 7 42 7 C50 7 57 12 57 21 C57 31 50 43 32 55z\" fill=\"url(#g1)\"/><ellipse cx=\"20\" cy=\"19\" rx=\"6\" ry=\"3.6\" fill=\"#fff\" opacity=\".55\" transform=\"rotate(-32 20 19)\"/></svg>",
    "ui_family": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6AC9FF\"/><stop offset=\"1\" stop-color=\"#1E6FD9\"/></linearGradient><linearGradient id=\"g2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FF9EBB\"/><stop offset=\"1\" stop-color=\"#E11D48\"/></linearGradient><linearGradient id=\"g3\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#7CF0A8\"/><stop offset=\"1\" stop-color=\"#0E8F4E\"/></linearGradient><linearGradient id=\"g4\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFE066\"/><stop offset=\"1\" stop-color=\"#F59E0B\"/></linearGradient></defs><circle cx=\"20\" cy=\"18\" r=\"8\" fill=\"#F7BA8A\"/><path d=\"M9 46 C9 33 13 28 20 28 C27 28 31 33 31 46 Z\" fill=\"url(#g1)\"/><circle cx=\"44\" cy=\"18\" r=\"8\" fill=\"#F7BA8A\"/><path d=\"M33 46 C33 33 37 28 44 28 C51 28 55 33 55 46 Z\" fill=\"url(#g2)\"/><circle cx=\"24\" cy=\"34\" r=\"6\" fill=\"#FFE0C2\"/><path d=\"M16 54 C16 45 19 41 24 41 C29 41 32 45 32 54 Z\" fill=\"url(#g3)\"/><circle cx=\"40\" cy=\"34\" r=\"6\" fill=\"#FFE0C2\"/><path d=\"M32 54 C32 45 35 41 40 41 C45 41 48 45 48 54 Z\" fill=\"url(#g4)\"/></svg>"
  });

  // Карта нормализованных эмодзи (без \uFE0F) -> семантический ID ассета
  const EMOJI_TO_ID = Object.assign(Object.create(null), {
    "🐱": "ani_cat",
    "🙆": "emo_stretch",
    "🔄": "ui_refresh",
    "🪟": "obj_window",
    "👀": "body_eyes",
    "🦋": "ani_butterfly",
    "👁": "body_eye",
    "🤲": "hand_palms_up",
    "🌳": "nat_tree",
    "🌬": "nat_wind",
    "🦩": "ani_flamingo",
    "🖐": "hand_open",
    "✊": "hand_fist",
    "🌊": "nat_wave",
    "🚀": "obj_rocket",
    "⭐": "nat_star",
    "🧘": "ppl_calm_pose",
    "🔊": "ui_sound",
    "💾": "ui_save",
    "⏳": "ui_hourglass",
    "🔒": "ui_lock",
    "👌": "hand_ring",
    "🤌": "hand_pinch",
    "🤏": "hand_small",
    "🤚": "hand_edge",
    "✋": "hand_palm",
    "👂": "body_ear",
    "👃": "body_nose",
    "👏": "hand_clap",
    "✌": "hand_bunny",
    "🤘": "hand_goat",
    "🖖": "hand_fork",
    "♾": "ui_infinity",
    "👆": "hand_point",
    "🦵": "body_leg",
    "🙌": "hand_two",
    "⭕": "shp_ring",
    "👈": "ui_point_left",
    "👉": "ui_point_right",
    "🥱": "emo_yawn",
    "😌": "emo_relax",
    "😊": "emo_smile",
    "🍓": "food_strawberry",
    "🍯": "food_honey",
    "🍄": "food_mushroom",
    "🌰": "food_nut",
    "🍎": "food_apple_red",
    "🥕": "food_carrot",
    "🐸": "ani_frog",
    "🐝": "ani_bee",
    "👩": "ppl_mom",
    "🌙": "nat_moon",
    "🐟": "ani_fish",
    "🐐": "ani_goat",
    "🐶": "ani_dog",
    "🏠": "obj_house",
    "🚗": "obj_car",
    "🧃": "food_juice",
    "🍞": "food_bread",
    "⚽": "obj_ball",
    "🌲": "nat_pine",
    "🌺": "nat_hibiscus",
    "🧀": "food_cheese",
    "🦆": "ani_duck",
    "🐘": "ani_elephant",
    "🐄": "ani_cow",
    "🐕": "ani_dog_full",
    "🍌": "food_banana",
    "😴": "ppl_sleep",
    "🏃": "ppl_run",
    "🍽": "obj_plate",
    "👧": "ppl_girl",
    "🍳": "food_egg",
    "🐦": "ani_bird",
    "⛵": "obj_boat",
    "🍐": "food_pear",
    "✨": "ui_sparkles",
    "☀": "nat_sun",
    "🌻": "nat_sunflower",
    "🌧": "nat_rain",
    "☂": "obj_umbrella",
    "🧥": "obj_coat",
    "💧": "nat_drop",
    "⛰": "nat_mountain",
    "🌹": "nat_rose",
    "🛣": "obj_road",
    "🔴": "shp_circle_red",
    "🔵": "shp_circle_blue",
    "🟢": "shp_circle_green",
    "🟡": "shp_circle_yellow",
    "🐭": "ani_mouse",
    "🦒": "ani_giraffe",
    "🐷": "ani_pig",
    "🐔": "ani_chicken",
    "🚲": "obj_bike",
    "🍇": "food_grapes",
    "🐌": "ani_snail",
    "🐢": "ani_turtle",
    "🌷": "nat_tulip",
    "🚌": "obj_bus",
    "🍪": "food_cookie",
    "👟": "obj_sneaker",
    "🧦": "obj_socks",
    "🥾": "obj_boot",
    "🎩": "obj_tophat",
    "🔺": "shp_triangle_red",
    "🟦": "shp_square_blue",
    "🍋": "food_lemon",
    "🍏": "food_apple_green",
    "🐣": "ani_chick_egg",
    "🐥": "ani_chick",
    "1⃣": "ui_num_1",
    "2⃣": "ui_num_2",
    "3⃣": "ui_num_3",
    "4⃣": "ui_num_4",
    "🌑": "nat_moon_new",
    "🌓": "nat_moon_half",
    "🌕": "nat_moon_full",
    "🌗": "nat_moon_half2",
    "🎨": "ui_palette",
    "🖍": "ui_crayon",
    "⚡": "ui_bolt",
    "👑": "obj_crown",
    "🗺": "ui_map",
    "✅": "ui_check",
    "▶": "ui_play",
    "🗑": "ui_trash",
    "🌼": "nat_daisy",
    "🍀": "nat_clover",
    "📚": "obj_books",
    "🔔": "obj_bell",
    "🧩": "obj_puzzle",
    "🎈": "obj_balloon",
    "🎵": "ui_music",
    "🥁": "obj_drum",
    "🌍": "ui_world",
    "🌸": "nat_flower_pink",
    "🔤": "ui_abc",
    "📖": "obj_book_open",
    "🏆": "ui_trophy",
    "🏁": "ui_finish",
    "🎲": "ui_dice",
    "🐚": "nat_shell",
    "❤": "shp_heart_red",
    "✏": "obj_pencil",
    "🔢": "ui_123",
    "🫐": "food_blueberry",
    "😮": "emo_oh",
    "⬆": "ui_up",
    "⬅": "ui_left",
    "⬇": "ui_down",
    "➡": "ui_right",
    "🚂": "obj_train",
    "🏀": "obj_basketball",
    "🎁": "obj_gift",
    "🐛": "ani_caterpillar",
    "🍂": "nat_autumn_leaf",
    "☁": "nat_cloud",
    "🌶": "food_pepper",
    "🪨": "nat_rock",
    "🍲": "food_soup",
    "🪲": "ani_beetle",
    "🐺": "ani_wolf",
    "🐯": "ani_tiger",
    "🌉": "obj_bridge",
    "❄": "nat_snowflake",
    "🌈": "nat_rainbow",
    "🐋": "ani_whale",
    "🧅": "food_onion",
    "🥛": "food_milk",
    "⛄": "nat_snowman",
    "🌿": "nat_leaf",
    "🍉": "food_watermelon",
    "🫖": "obj_teapot",
    "🧼": "obj_soap",
    "🐓": "ani_rooster",
    "🍵": "food_tea",
    "🥣": "food_porridge",
    "🍦": "food_icecream",
    "🐾": "obj_paws",
    "💤": "ppl_zzz",
    "🍁": "nat_maple_leaf",
    "🦕": "ani_dino",
    "🐳": "ani_whale_cute",
    "🐬": "ani_dolphin",
    "🐙": "ani_octopus",
    "🦀": "ani_crab",
    "🦭": "ani_seal",
    "🐧": "ani_penguin",
    "🐴": "ani_horse",
    "🐮": "ani_cow_face",
    "🐑": "ani_sheep",
    "✈": "obj_plane",
    "🔑": "obj_key",
    "🥒": "food_cucumber",
    "🍅": "food_tomato",
    "🧁": "food_cupcake",
    "🐿": "ani_squirrel",
    "🐠": "ani_tropfish",
    "🦅": "ani_eagle",
    "🧢": "obj_cap",
    "🧤": "obj_gloves",
    "🧣": "obj_scarf",
    "🌟": "nat_star_glow",
    "🪐": "nat_saturn",
    "☄": "nat_comet",
    "🧸": "obj_teddy",
    "📐": "obj_ruler",
    "🪑": "obj_chair",
    "🛷": "obj_sled",
    "🧊": "nat_ice",
    "🧺": "obj_basket",
    "🚿": "obj_watering",
    "🏡": "obj_house_garden",
    "🌌": "nat_galaxy",
    "🛰": "obj_satellite",
    "🔥": "nat_fire",
    "💎": "obj_gem",
    "💥": "nat_boom",
    "📡": "obj_antenna",
    "🔷": "shp_diamond_blue",
    "➖": "ui_minus",
    "🧠": "body_brain",
    "🎯": "obj_target",
    "🙂": "emo_calm",
    "👓": "obj_glasses",
    "🦸": "ppl_superhero",
    "🧙": "ppl_wizard",
    "🎓": "obj_gradcap",
    "🕵": "ppl_detective",
    "🧑‍🚀": "ppl_astronaut",
    "🕶": "obj_sunglasses",
    "🎧": "obj_headphones",
    "🎀": "obj_bow",
    "🤠": "ppl_explorer",
    "🔧": "ui_wrench",
    "🔓": "ui_unlock",
    "🎉": "ui_party",
    "📤": "ui_export",
    "📋": "ui_clipboard",
    "📥": "ui_import",
    "〰": "ui_wave_sound",
    "🎿": "obj_ski",
    "🎄": "nat_xmas_tree",
    "🌨": "nat_snowcloud",
    "🌱": "nat_sprout",
    "🏖": "obj_beach",
    "🏊": "ppl_swim",
    "☔": "obj_umbrella_rain",
    "🎃": "nat_pumpkin",
    "🔨": "obj_hammer",
    "🐻‍❄": "ani_polar_bear",
    "👍": "emo_yes",
    "😂": "emo_joke",
    "💬": "ui_bubble",
    "😋": "emo_yummy",
    "😄": "emo_happy",
    "🤝": "emo_friends",
    "😲": "emo_wow",
    "🛠": "ui_tools",
    "🚩": "obj_flag",
    "🔍": "obj_loupe",
    "❓": "ui_question",
    "😅": "emo_oops",
    "🖌": "ui_brush",
    "🖼": "ui_gallery",
    "🧽": "ui_eraser",
    "↩": "ui_undo",
    "🪣": "ui_bucket",
    "💛": "shp_heart_yellow",
    "👨‍👩‍👧‍👦": "ui_family"
  });

  // Метаданные ID -> { e: запасной эмодзи (с \uFE0F), l: подпись alt/aria }
  const META = Object.assign(Object.create(null), {
    "ani_cat": {
      "e": "🐱",
      "l": "Кот / котёнок"
    },
    "emo_stretch": {
      "e": "🙆",
      "l": "Потягушки (зарядка)"
    },
    "ui_refresh": {
      "e": "🔄",
      "l": "Другая зарядка / обновить"
    },
    "obj_window": {
      "e": "🪟",
      "l": "Окно (взгляд вдаль)"
    },
    "body_eyes": {
      "e": "👀",
      "l": "Глаза"
    },
    "ani_butterfly": {
      "e": "🦋",
      "l": "Бабочка"
    },
    "body_eye": {
      "e": "👁️",
      "l": "Глазик (зарядка для глаз)"
    },
    "hand_palms_up": {
      "e": "🤲",
      "l": "Тёплые ладошки"
    },
    "nat_tree": {
      "e": "🌳",
      "l": "Дерево"
    },
    "nat_wind": {
      "e": "🌬️",
      "l": "Ветерок"
    },
    "ani_flamingo": {
      "e": "🦩",
      "l": "Цапля / фламинго"
    },
    "hand_open": {
      "e": "🖐️",
      "l": "Раскрытая ладошка («Фонарики»)"
    },
    "hand_fist": {
      "e": "✊",
      "l": "Кулак"
    },
    "nat_wave": {
      "e": "🌊",
      "l": "Морская волна"
    },
    "obj_rocket": {
      "e": "🚀",
      "l": "Ракета"
    },
    "nat_star": {
      "e": "⭐",
      "l": "Звёздочка"
    },
    "ppl_calm_pose": {
      "e": "🧘",
      "l": "Глубокий вдох / спокойствие"
    },
    "ui_sound": {
      "e": "🔊",
      "l": "Озвучить / динамик"
    },
    "ui_save": {
      "e": "💾",
      "l": "Сохранить"
    },
    "ui_hourglass": {
      "e": "⏳",
      "l": "Таймер перерыва"
    },
    "ui_lock": {
      "e": "🔒",
      "l": "Закрыто / замок"
    },
    "hand_ring": {
      "e": "👌",
      "l": "Колечко"
    },
    "hand_pinch": {
      "e": "🤌",
      "l": "Щепотка"
    },
    "hand_small": {
      "e": "🤏",
      "l": "Маленькое колечко"
    },
    "hand_edge": {
      "e": "🤚",
      "l": "Ребро ладони"
    },
    "hand_palm": {
      "e": "✋",
      "l": "Ладонь"
    },
    "body_ear": {
      "e": "👂",
      "l": "Ухо (нейрогимнастика)"
    },
    "body_nose": {
      "e": "👃",
      "l": "Нос (нейрогимнастика и чтение)"
    },
    "hand_clap": {
      "e": "👏",
      "l": "Хлопок в ладоши"
    },
    "hand_bunny": {
      "e": "✌️",
      "l": "Зайчик (два пальца)"
    },
    "hand_goat": {
      "e": "🤘",
      "l": "Коза (рожки)"
    },
    "hand_fork": {
      "e": "🖖",
      "l": "Вилка"
    },
    "ui_infinity": {
      "e": "♾️",
      "l": "Бесконечность / восьмёрка"
    },
    "hand_point": {
      "e": "👆",
      "l": "Указательный палец"
    },
    "body_leg": {
      "e": "🦵",
      "l": "Нога / шаг (зарядка)"
    },
    "hand_two": {
      "e": "🙌",
      "l": "Две руки вверх"
    },
    "shp_ring": {
      "e": "⭕",
      "l": "Кольцо / круг"
    },
    "ui_point_left": {
      "e": "👈",
      "l": "Указатель влево"
    },
    "ui_point_right": {
      "e": "👉",
      "l": "Указатель вправо"
    },
    "emo_yawn": {
      "e": "🥱",
      "l": "Зевок (зарядка)"
    },
    "emo_relax": {
      "e": "😌",
      "l": "Отдых (зарядка)"
    },
    "emo_smile": {
      "e": "😊",
      "l": "Улыбка"
    },
    "food_strawberry": {
      "e": "🍓",
      "l": "Клубника / ягодка"
    },
    "food_honey": {
      "e": "🍯",
      "l": "Горшочек мёда"
    },
    "food_mushroom": {
      "e": "🍄",
      "l": "Грибок"
    },
    "food_nut": {
      "e": "🌰",
      "l": "Орешек / каштан"
    },
    "food_apple_red": {
      "e": "🍎",
      "l": "Красное яблоко"
    },
    "food_carrot": {
      "e": "🥕",
      "l": "Морковка"
    },
    "ani_frog": {
      "e": "🐸",
      "l": "Лягушка"
    },
    "ani_bee": {
      "e": "🐝",
      "l": "Пчёлка"
    },
    "ppl_mom": {
      "e": "👩",
      "l": "Мама"
    },
    "nat_moon": {
      "e": "🌙",
      "l": "Месяц / луна"
    },
    "ani_fish": {
      "e": "🐟",
      "l": "Рыбка"
    },
    "ani_goat": {
      "e": "🐐",
      "l": "Коза"
    },
    "ani_dog": {
      "e": "🐶",
      "l": "Собачка"
    },
    "obj_house": {
      "e": "🏠",
      "l": "Домик"
    },
    "obj_car": {
      "e": "🚗",
      "l": "Машинка"
    },
    "food_juice": {
      "e": "🧃",
      "l": "Сок"
    },
    "food_bread": {
      "e": "🍞",
      "l": "Хлеб / булка"
    },
    "obj_ball": {
      "e": "⚽",
      "l": "Футбольный мяч"
    },
    "nat_pine": {
      "e": "🌲",
      "l": "Ёлочка / лес"
    },
    "nat_hibiscus": {
      "e": "🌺",
      "l": "Красный цветок"
    },
    "food_cheese": {
      "e": "🧀",
      "l": "Сыр"
    },
    "ani_duck": {
      "e": "🦆",
      "l": "Утка"
    },
    "ani_elephant": {
      "e": "🐘",
      "l": "Слон"
    },
    "ani_cow": {
      "e": "🐄",
      "l": "Корова"
    },
    "ani_dog_full": {
      "e": "🐕",
      "l": "Собака (в рост)"
    },
    "food_banana": {
      "e": "🍌",
      "l": "Банан"
    },
    "ppl_sleep": {
      "e": "😴",
      "l": "Спит"
    },
    "ppl_run": {
      "e": "🏃",
      "l": "Бежит (действие)"
    },
    "obj_plate": {
      "e": "🍽️",
      "l": "Тарелка и приборы"
    },
    "ppl_girl": {
      "e": "👧",
      "l": "Девочка"
    },
    "food_egg": {
      "e": "🍳",
      "l": "Яичница"
    },
    "ani_bird": {
      "e": "🐦",
      "l": "Птичка"
    },
    "obj_boat": {
      "e": "⛵",
      "l": "Кораблик"
    },
    "food_pear": {
      "e": "🍐",
      "l": "Груша"
    },
    "ui_sparkles": {
      "e": "✨",
      "l": "Искры / наклейки"
    },
    "nat_sun": {
      "e": "☀️",
      "l": "Солнышко"
    },
    "nat_sunflower": {
      "e": "🌻",
      "l": "Подсолнух"
    },
    "nat_rain": {
      "e": "🌧️",
      "l": "Дождик"
    },
    "obj_umbrella": {
      "e": "☂️",
      "l": "Зонтик"
    },
    "obj_coat": {
      "e": "🧥",
      "l": "Шуба / пальто"
    },
    "nat_drop": {
      "e": "💧",
      "l": "Капля воды"
    },
    "nat_mountain": {
      "e": "⛰️",
      "l": "Гора"
    },
    "nat_rose": {
      "e": "🌹",
      "l": "Роза"
    },
    "obj_road": {
      "e": "🛣️",
      "l": "Дорога"
    },
    "shp_circle_red": {
      "e": "🔴",
      "l": "Красный круг"
    },
    "shp_circle_blue": {
      "e": "🔵",
      "l": "Синий круг"
    },
    "shp_circle_green": {
      "e": "🟢",
      "l": "Зелёный круг"
    },
    "shp_circle_yellow": {
      "e": "🟡",
      "l": "Жёлтый круг"
    },
    "ani_mouse": {
      "e": "🐭",
      "l": "Мышка"
    },
    "ani_giraffe": {
      "e": "🦒",
      "l": "Жираф"
    },
    "ani_pig": {
      "e": "🐷",
      "l": "Поросёнок"
    },
    "ani_chicken": {
      "e": "🐔",
      "l": "Курочка"
    },
    "obj_bike": {
      "e": "🚲",
      "l": "Велосипед"
    },
    "food_grapes": {
      "e": "🍇",
      "l": "Виноград"
    },
    "ani_snail": {
      "e": "🐌",
      "l": "Улитка"
    },
    "ani_turtle": {
      "e": "🐢",
      "l": "Черепаха"
    },
    "nat_tulip": {
      "e": "🌷",
      "l": "Тюльпан"
    },
    "obj_bus": {
      "e": "🚌",
      "l": "Автобус"
    },
    "food_cookie": {
      "e": "🍪",
      "l": "Печенье"
    },
    "obj_sneaker": {
      "e": "👟",
      "l": "Кроссовок"
    },
    "obj_socks": {
      "e": "🧦",
      "l": "Носки"
    },
    "obj_boot": {
      "e": "🥾",
      "l": "Ботинок"
    },
    "obj_tophat": {
      "e": "🎩",
      "l": "Шляпа / цилиндр"
    },
    "shp_triangle_red": {
      "e": "🔺",
      "l": "Красный треугольник"
    },
    "shp_square_blue": {
      "e": "🟦",
      "l": "Синий квадрат"
    },
    "food_lemon": {
      "e": "🍋",
      "l": "Лимон"
    },
    "food_apple_green": {
      "e": "🍏",
      "l": "Зелёное яблоко"
    },
    "ani_chick_egg": {
      "e": "🐣",
      "l": "Цыплёнок в скорлупе"
    },
    "ani_chick": {
      "e": "🐥",
      "l": "Цыплёнок"
    },
    "ui_num_1": {
      "e": "1️⃣",
      "l": "Цифра 1"
    },
    "ui_num_2": {
      "e": "2️⃣",
      "l": "Цифра 2"
    },
    "ui_num_3": {
      "e": "3️⃣",
      "l": "Цифра 3"
    },
    "ui_num_4": {
      "e": "4️⃣",
      "l": "Цифра 4"
    },
    "nat_moon_new": {
      "e": "🌑",
      "l": "Тёмная луна (узоры)"
    },
    "nat_moon_half": {
      "e": "🌓",
      "l": "Полумесяц (узоры)"
    },
    "nat_moon_full": {
      "e": "🌕",
      "l": "Полная луна"
    },
    "nat_moon_half2": {
      "e": "🌗",
      "l": "Убывающая луна"
    },
    "ui_palette": {
      "e": "🎨",
      "l": "Мастерская / палитра"
    },
    "ui_crayon": {
      "e": "🖍️",
      "l": "Раскраски / мелок"
    },
    "ui_bolt": {
      "e": "⚡",
      "l": "Топливо / молния"
    },
    "obj_crown": {
      "e": "👑",
      "l": "Корона"
    },
    "ui_map": {
      "e": "🗺️",
      "l": "Миссия дня / карта"
    },
    "ui_check": {
      "e": "✅",
      "l": "Готово / галочка"
    },
    "ui_play": {
      "e": "▶️",
      "l": "Старт / воспроизвести"
    },
    "ui_trash": {
      "e": "🗑️",
      "l": "Удалить / корзина"
    },
    "nat_daisy": {
      "e": "🌼",
      "l": "Ромашка"
    },
    "nat_clover": {
      "e": "🍀",
      "l": "Клевер / листик"
    },
    "obj_books": {
      "e": "📚",
      "l": "Стопка книг"
    },
    "obj_bell": {
      "e": "🔔",
      "l": "Колокольчик"
    },
    "obj_puzzle": {
      "e": "🧩",
      "l": "Пазл"
    },
    "obj_balloon": {
      "e": "🎈",
      "l": "Воздушный шарик"
    },
    "ui_music": {
      "e": "🎵",
      "l": "Музыка / нота"
    },
    "obj_drum": {
      "e": "🥁",
      "l": "Барабан"
    },
    "ui_world": {
      "e": "🌍",
      "l": "Окружающий мир"
    },
    "nat_flower_pink": {
      "e": "🌸",
      "l": "Розовый цветок"
    },
    "ui_abc": {
      "e": "🔤",
      "l": "Буквы / алфавит"
    },
    "obj_book_open": {
      "e": "📖",
      "l": "Открытая книга"
    },
    "ui_trophy": {
      "e": "🏆",
      "l": "Кубок / рекорд"
    },
    "ui_finish": {
      "e": "🏁",
      "l": "Финиш"
    },
    "ui_dice": {
      "e": "🎲",
      "l": "Новые задания / кубик"
    },
    "nat_shell": {
      "e": "🐚",
      "l": "Ракушка"
    },
    "shp_heart_red": {
      "e": "❤️",
      "l": "Красное сердечко"
    },
    "obj_pencil": {
      "e": "✏️",
      "l": "Карандаш"
    },
    "ui_123": {
      "e": "🔢",
      "l": "Цифры / счёт"
    },
    "food_blueberry": {
      "e": "🫐",
      "l": "Черника / голубика"
    },
    "emo_oh": {
      "e": "😮",
      "l": "Ой! (гласная О)"
    },
    "ui_up": {
      "e": "⬆️",
      "l": "Стрелка вверх"
    },
    "ui_left": {
      "e": "⬅️",
      "l": "Стрелка влево"
    },
    "ui_down": {
      "e": "⬇️",
      "l": "Стрелка вниз / скачать"
    },
    "ui_right": {
      "e": "➡️",
      "l": "Стрелка вправо"
    },
    "obj_train": {
      "e": "🚂",
      "l": "Паровозик"
    },
    "obj_basketball": {
      "e": "🏀",
      "l": "Баскетбольный мяч"
    },
    "obj_gift": {
      "e": "🎁",
      "l": "Подарок"
    },
    "ani_caterpillar": {
      "e": "🐛",
      "l": "Гусеница"
    },
    "nat_autumn_leaf": {
      "e": "🍂",
      "l": "Осенний лист"
    },
    "nat_cloud": {
      "e": "☁️",
      "l": "Облако"
    },
    "food_pepper": {
      "e": "🌶️",
      "l": "Перец"
    },
    "nat_rock": {
      "e": "🪨",
      "l": "Камень"
    },
    "food_soup": {
      "e": "🍲",
      "l": "Суп"
    },
    "ani_beetle": {
      "e": "🪲",
      "l": "Жук"
    },
    "ani_wolf": {
      "e": "🐺",
      "l": "Волк"
    },
    "ani_tiger": {
      "e": "🐯",
      "l": "Тигр"
    },
    "obj_bridge": {
      "e": "🌉",
      "l": "Мост"
    },
    "nat_snowflake": {
      "e": "❄️",
      "l": "Снежинка"
    },
    "nat_rainbow": {
      "e": "🌈",
      "l": "Радуга"
    },
    "ani_whale": {
      "e": "🐋",
      "l": "Кит"
    },
    "food_onion": {
      "e": "🧅",
      "l": "Лук"
    },
    "food_milk": {
      "e": "🥛",
      "l": "Стакан молока"
    },
    "nat_snowman": {
      "e": "⛄",
      "l": "Снеговик"
    },
    "nat_leaf": {
      "e": "🌿",
      "l": "Веточка зелени"
    },
    "food_watermelon": {
      "e": "🍉",
      "l": "Арбуз"
    },
    "obj_teapot": {
      "e": "🫖",
      "l": "Чайник"
    },
    "obj_soap": {
      "e": "🧼",
      "l": "Мыло"
    },
    "ani_rooster": {
      "e": "🐓",
      "l": "Петух"
    },
    "food_tea": {
      "e": "🍵",
      "l": "Чашка чая"
    },
    "food_porridge": {
      "e": "🥣",
      "l": "Миска каши"
    },
    "food_icecream": {
      "e": "🍦",
      "l": "Мороженое"
    },
    "obj_paws": {
      "e": "🐾",
      "l": "Следы лапок"
    },
    "ppl_zzz": {
      "e": "💤",
      "l": "Сон (Zzz)"
    },
    "nat_maple_leaf": {
      "e": "🍁",
      "l": "Кленовый лист"
    },
    "ani_dino": {
      "e": "🦕",
      "l": "Динозавр (наклейка)"
    },
    "ani_whale_cute": {
      "e": "🐳",
      "l": "Кит с фонтанчиком"
    },
    "ani_dolphin": {
      "e": "🐬",
      "l": "Дельфин"
    },
    "ani_octopus": {
      "e": "🐙",
      "l": "Осьминог"
    },
    "ani_crab": {
      "e": "🦀",
      "l": "Краб"
    },
    "ani_seal": {
      "e": "🦭",
      "l": "Тюлень"
    },
    "ani_penguin": {
      "e": "🐧",
      "l": "Пингвин"
    },
    "ani_horse": {
      "e": "🐴",
      "l": "Лошадка"
    },
    "ani_cow_face": {
      "e": "🐮",
      "l": "Корова (мордочка)"
    },
    "ani_sheep": {
      "e": "🐑",
      "l": "Овечка"
    },
    "obj_plane": {
      "e": "✈️",
      "l": "Самолёт"
    },
    "obj_key": {
      "e": "🔑",
      "l": "Ключ"
    },
    "food_cucumber": {
      "e": "🥒",
      "l": "Огурец"
    },
    "food_tomato": {
      "e": "🍅",
      "l": "Помидор"
    },
    "food_cupcake": {
      "e": "🧁",
      "l": "Кекс"
    },
    "ani_squirrel": {
      "e": "🐿️",
      "l": "Белка"
    },
    "ani_tropfish": {
      "e": "🐠",
      "l": "Тропическая рыбка"
    },
    "ani_eagle": {
      "e": "🦅",
      "l": "Орёл"
    },
    "obj_cap": {
      "e": "🧢",
      "l": "Кепка"
    },
    "obj_gloves": {
      "e": "🧤",
      "l": "Варежки"
    },
    "obj_scarf": {
      "e": "🧣",
      "l": "Шарф"
    },
    "nat_star_glow": {
      "e": "🌟",
      "l": "Сияющая звезда"
    },
    "nat_saturn": {
      "e": "🪐",
      "l": "Сатурн"
    },
    "nat_comet": {
      "e": "☄️",
      "l": "Комета"
    },
    "obj_teddy": {
      "e": "🧸",
      "l": "Плюшевый мишка"
    },
    "obj_ruler": {
      "e": "📐",
      "l": "Линейка / угольник"
    },
    "obj_chair": {
      "e": "🪑",
      "l": "Стул"
    },
    "obj_sled": {
      "e": "🛷",
      "l": "Санки"
    },
    "nat_ice": {
      "e": "🧊",
      "l": "Льдинка"
    },
    "obj_basket": {
      "e": "🧺",
      "l": "Корзинка"
    },
    "obj_watering": {
      "e": "🚿",
      "l": "Полив / душ (сказка)"
    },
    "obj_house_garden": {
      "e": "🏡",
      "l": "Домик с садом / ферма"
    },
    "nat_galaxy": {
      "e": "🌌",
      "l": "Галактика"
    },
    "obj_satellite": {
      "e": "🛰️",
      "l": "Спутник"
    },
    "nat_fire": {
      "e": "🔥",
      "l": "Огонёк / костёр"
    },
    "obj_gem": {
      "e": "💎",
      "l": "Кристалл-самоцвет (пламя «Плазма»)"
    },
    "nat_boom": {
      "e": "💥",
      "l": "Вспышка (пламя «Супернова»)"
    },
    "obj_antenna": {
      "e": "📡",
      "l": "Антенна (нос ракеты)"
    },
    "shp_diamond_blue": {
      "e": "🔷",
      "l": "Синий ромб (нос «Кристалл»)"
    },
    "ui_minus": {
      "e": "➖",
      "l": "Уменьшить"
    },
    "body_brain": {
      "e": "🧠",
      "l": "Мозг (раздел «Умная зарядка»)"
    },
    "obj_target": {
      "e": "🎯",
      "l": "Мишень (нос ракеты / «Подтянем навык»)"
    },
    "emo_calm": {
      "e": "🙂",
      "l": "Спокойное лицо"
    },
    "obj_glasses": {
      "e": "👓",
      "l": "Очки"
    },
    "ppl_superhero": {
      "e": "🦸",
      "l": "Супергерой (наряд)"
    },
    "ppl_wizard": {
      "e": "🧙",
      "l": "Волшебник (наряд)"
    },
    "obj_gradcap": {
      "e": "🎓",
      "l": "Шапочка выпускника (наряд «Умник»)"
    },
    "ppl_detective": {
      "e": "🕵️",
      "l": "Сыщик (наряд)"
    },
    "ppl_astronaut": {
      "e": "🧑‍🚀",
      "l": "Космонавт"
    },
    "obj_sunglasses": {
      "e": "🕶️",
      "l": "Тёмные очки (наряд «Кибер-очки»)"
    },
    "obj_headphones": {
      "e": "🎧",
      "l": "Наушники (наряд)"
    },
    "obj_bow": {
      "e": "🎀",
      "l": "Бантик"
    },
    "ppl_explorer": {
      "e": "🤠",
      "l": "Исследователь в шлеме (наряд)"
    },
    "ui_wrench": {
      "e": "🔧",
      "l": "Мастерская ракеты"
    },
    "ui_unlock": {
      "e": "🔓",
      "l": "Открыто"
    },
    "ui_party": {
      "e": "🎉",
      "l": "Праздник / салют"
    },
    "ui_export": {
      "e": "📤",
      "l": "Экспорт JSON"
    },
    "ui_clipboard": {
      "e": "📋",
      "l": "Копировать код"
    },
    "ui_import": {
      "e": "📥",
      "l": "Импорт профиля"
    },
    "ui_wave_sound": {
      "e": "〰️",
      "l": "Длинный звук"
    },
    "obj_ski": {
      "e": "🎿",
      "l": "Лыжи"
    },
    "nat_xmas_tree": {
      "e": "🎄",
      "l": "Новогодняя ёлка"
    },
    "nat_snowcloud": {
      "e": "🌨️",
      "l": "Снегопад"
    },
    "nat_sprout": {
      "e": "🌱",
      "l": "Росток"
    },
    "obj_beach": {
      "e": "🏖️",
      "l": "Пляж (лето)"
    },
    "ppl_swim": {
      "e": "🏊",
      "l": "Плавание (лето)"
    },
    "obj_umbrella_rain": {
      "e": "☔",
      "l": "Зонт под дождём"
    },
    "nat_pumpkin": {
      "e": "🎃",
      "l": "Тыква"
    },
    "obj_hammer": {
      "e": "🔨",
      "l": "Молоток"
    },
    "ani_polar_bear": {
      "e": "🐻‍❄️",
      "l": "Белый медведь"
    },
    "emo_yes": {
      "e": "👍",
      "l": "Правда (палец вверх)"
    },
    "emo_joke": {
      "e": "😂",
      "l": "Небылица / смешно"
    },
    "ui_bubble": {
      "e": "💬",
      "l": "Реплика / фраза"
    },
    "emo_yummy": {
      "e": "😋",
      "l": "Вкусно (сказки)"
    },
    "emo_happy": {
      "e": "😄",
      "l": "Радость (сказки)"
    },
    "emo_friends": {
      "e": "🤝",
      "l": "Дружба / рукопожатие"
    },
    "emo_wow": {
      "e": "😲",
      "l": "Удивление (сказки)"
    },
    "ui_tools": {
      "e": "🛠️",
      "l": "Инструменты"
    },
    "obj_flag": {
      "e": "🚩",
      "l": "Флаг на Луне"
    },
    "obj_loupe": {
      "e": "🔍",
      "l": "Лупа сыщика"
    },
    "ui_question": {
      "e": "❓",
      "l": "Вопрос"
    },
    "emo_oops": {
      "e": "😅",
      "l": "Смущение (сказки)"
    },
    "ui_brush": {
      "e": "🖌️",
      "l": "Кисть"
    },
    "ui_gallery": {
      "e": "🖼️",
      "l": "Галерея"
    },
    "ui_eraser": {
      "e": "🧽",
      "l": "Ластик"
    },
    "ui_undo": {
      "e": "↩️",
      "l": "Отменить шаг"
    },
    "ui_bucket": {
      "e": "🪣",
      "l": "Заливка"
    },
    "shp_heart_yellow": {
      "e": "💛",
      "l": "Жёлтое сердечко"
    },
    "ui_family": {
      "e": "👨‍👩‍👧‍👦",
      "l": "Семья (профили)"
    }
  });

  const escAttr = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function normalizeEmoji(em) {
    return String(em || '').replace(/\uFE0F/g, '');
  }

  function idForEmoji(em) {
    const n = normalizeEmoji(em);
    if (!n) return null;
    if (EMOJI_TO_ID[n]) return EMOJI_TO_ID[n];
    // Фолбэк для модификаторов оттенка кожи и гендерных ZWJ-суффиксов
    const stripped = n
      .replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '')
      .replace(/\u200D[\u2640\u2642]$/u, '');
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
      .replace(/\bid="([^"]+)"/g, (_, g) => 'id="' + g + '_a' + uid + '"')
      .replace(/url\(#([^)]+)\)/g, (_, g) => 'url(#' + g + '_a' + uid + ')')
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
    ? new RegExp(SORTED_KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\uFE0F?').join('|'), 'g')
    : null;

  function replaceInString(str) {
    if (str == null) return '';
    const out = String(str);
    if (!Object.keys(READY).length && !Object.keys(INLINE_SVG).length) return out;
    let res = '';
    // Не заменяем внутри HTML-тегов <tag ...> (но не ломаемся на тексте вида "3 < 5 🍎 > 2")
    const parts = out.split(/(<\/?[a-zA-Z][^>]*>)/g);
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) continue;
      if (part[0] === '<' && /^<\/?[a-zA-Z]/.test(part)) { res += part; continue; }
      const withTokens = part.replace(/\{art:([a-z0-9_]+)\}/gi, (_, id) => pic(id));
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
