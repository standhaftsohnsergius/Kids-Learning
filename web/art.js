'use strict';
/* ===================== Реестр и рендерер студийного арта Kids-Learning =====================
 * Классический скрипт (без ES-модулей) для совместимости с Android WebView file:// и PWA.
 * Когда дизайнер добавляет WebP-файлы в web/art/<id>.webp, достаточно указать ID в READY —
 * рендерер pic() / renderPic() автоматически покажет картинку вместо системного эмодзи
 * с безопасным фолбэком обратно на эмодзи при ошибке загрузки.
 *
 * Полное ТЗ для иллюстратора: docs/EMOJI_ART_SPEC.md и docs/emoji_art_spec.csv
 * Экспортирует window.KBArt.
 */
(function (global) {
  // Список готовых файлов в web/art/<id>.webp (true = файл подключён в сборке).
  // Пустой объект гарантирует 0 ошибок 404 до добавления первых WebP-ассетов.
  const READY = Object.create(null);

  // Карта нормализованных эмодзи (без \uFE0F) -> семантический ID ассета
  const EMOJI_TO_ID = {
    "👌": "hand_ring",
    "🤌": "hand_pinch",
    "🤏": "hand_small",
    "✊": "hand_fist",
    "🤚": "hand_edge",
    "✋": "hand_palm",
    "👂": "body_ear",
    "👃": "body_nose",
    "👏": "hand_clap",
    "🖐": "hand_open",
    "✌": "hand_bunny",
    "🤘": "hand_goat",
    "🖖": "hand_fork",
    "👆": "hand_point",
    "🦵": "body_leg",
    "🙌": "hand_two",
    "🥱": "emo_yawn",
    "😌": "emo_relax",
    "😊": "emo_smile",
    "🐱": "ani_cat",
    "🙆": "emo_stretch",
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
    "🌳": "nat_tree",
    "🚗": "obj_car",
    "🧃": "food_juice",
    "🍞": "food_bread",
    "⚽": "obj_ball",
    "🌲": "nat_pine",
    "🌊": "nat_wave",
    "🌺": "nat_hibiscus",
    "🧀": "food_cheese",
    "🦆": "ani_duck",
    "🐘": "ani_elephant",
    "🐄": "ani_cow",
    "🐕": "ani_dog_full",
    "🚀": "obj_rocket",
    "🍌": "food_banana",
    "😴": "ppl_sleep",
    "🏃": "ppl_run",
    "🍽": "obj_plate",
    "👧": "ppl_girl",
    "🍳": "food_egg",
    "🐦": "ani_bird",
    "⛵": "obj_boat",
    "🍐": "food_pear",
    "☀": "nat_sun",
    "🌻": "nat_sunflower",
    "🌧": "nat_rain",
    "☂": "obj_umbrella",
    "🧥": "obj_coat",
    "💧": "nat_drop",
    "⛰": "nat_mountain",
    "🌹": "nat_rose",
    "🛣": "obj_road",
    "⭐": "nat_star",
    "🐭": "ani_mouse",
    "🦒": "ani_giraffe",
    "🐷": "ani_pig",
    "🐔": "ani_chicken",
    "🚲": "obj_bike",
    "🍇": "food_grapes",
    "🦋": "ani_butterfly",
    "🐌": "ani_snail",
    "🐢": "ani_turtle",
    "🌷": "nat_tulip",
    "🚌": "obj_bus",
    "🍪": "food_cookie",
    "👟": "obj_sneaker",
    "🧦": "obj_socks",
    "🥾": "obj_boot",
    "🎩": "obj_tophat",
    "🍋": "food_lemon",
    "🍏": "food_apple_green",
    "🐣": "ani_chick_egg",
    "🐥": "ani_chick",
    "🌑": "nat_moon_new",
    "🌓": "nat_moon_half",
    "🌕": "nat_moon_full",
    "🌗": "nat_moon_half2",
    "👑": "obj_crown",
    "🌼": "nat_daisy",
    "🍀": "nat_clover",
    "📚": "obj_books",
    "🔔": "obj_bell",
    "🧩": "obj_puzzle",
    "🎈": "obj_balloon",
    "📖": "obj_book_open",
    "🐚": "nat_shell",
    "✏": "obj_pencil",
    "🫐": "food_blueberry",
    "😮": "emo_oh",
    "🌸": "nat_flower_pink",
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
    "👀": "body_eyes",
    "💤": "ppl_zzz",
    "🍁": "nat_maple_leaf",
    "🥒": "food_cucumber",
    "🍅": "food_tomato",
    "🧁": "food_cupcake",
    "🐬": "ani_dolphin",
    "🐙": "ani_octopus",
    "🐿": "ani_squirrel",
    "🦅": "ani_eagle",
    "📐": "obj_ruler",
    "🏡": "obj_house_garden",
    "✈": "obj_plane",
    "🌌": "nat_galaxy",
    "🛰": "obj_satellite",
    "🪐": "nat_saturn",
    "🔥": "nat_fire",
    "☄": "nat_comet",
    "🧑‍🚀": "ppl_astronaut",
    "🦕": "ani_dino",
    "🙂": "emo_calm",
    "👓": "obj_glasses",
    "🎀": "obj_bow",
    "🧢": "obj_cap",
    "🧙": "ppl_wizard",
    "🥁": "obj_drum",
    "🎿": "obj_ski",
    "🧤": "obj_gloves",
    "🎄": "nat_xmas_tree",
    "🌨": "nat_snowcloud",
    "🛷": "obj_sled",
    "🧊": "nat_ice",
    "🌱": "nat_sprout",
    "🏖": "obj_beach",
    "🏊": "ppl_swim",
    "☔": "obj_umbrella_rain",
    "🎃": "nat_pumpkin",
    "🧣": "obj_scarf",
    "🔨": "obj_hammer",
    "🔑": "obj_key",
    "🧸": "obj_teddy",
    "🪑": "obj_chair",
    "🐳": "ani_whale_cute",
    "🐠": "ani_tropfish",
    "🦀": "ani_crab",
    "🐮": "ani_cow_face",
    "🐑": "ani_sheep",
    "🐴": "ani_horse",
    "🐧": "ani_penguin",
    "🐻‍❄": "ani_polar_bear",
    "🦭": "ani_seal",
    "👍": "emo_yes",
    "😂": "emo_joke",
    "😄": "emo_happy",
    "🤝": "emo_friends",
    "😋": "emo_yummy",
    "🚿": "obj_watering",
    "😲": "emo_wow",
    "🚩": "obj_flag",
    "🔍": "obj_loupe",
    "🐾": "obj_paws",
    "😅": "emo_oops",
    "🧺": "obj_basket",
    "📝": "obj_notebook",
    "🌟": "nat_star_glow"
  };

  // Метаданные ID -> { e: запасной эмодзи, l: подпись alt/aria }
  const META = {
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
    "hand_fist": {
      "e": "✊",
      "l": "Кулак"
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
    "hand_open": {
      "e": "🖐",
      "l": "Раскрытая ладошка («Фонарики»)"
    },
    "hand_bunny": {
      "e": "✌",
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
    "ani_cat": {
      "e": "🐱",
      "l": "Кот / котёнок"
    },
    "emo_stretch": {
      "e": "🙆",
      "l": "Потягушки (зарядка)"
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
    "nat_tree": {
      "e": "🌳",
      "l": "Дерево"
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
    "nat_wave": {
      "e": "🌊",
      "l": "Морская волна"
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
    "obj_rocket": {
      "e": "🚀",
      "l": "Ракета"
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
      "e": "🍽",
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
    "nat_sun": {
      "e": "☀",
      "l": "Солнышко"
    },
    "nat_sunflower": {
      "e": "🌻",
      "l": "Подсолнух"
    },
    "nat_rain": {
      "e": "🌧",
      "l": "Дождик"
    },
    "obj_umbrella": {
      "e": "☂",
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
      "e": "⛰",
      "l": "Гора"
    },
    "nat_rose": {
      "e": "🌹",
      "l": "Роза"
    },
    "obj_road": {
      "e": "🛣",
      "l": "Дорога"
    },
    "nat_star": {
      "e": "⭐",
      "l": "Звёздочка"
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
    "ani_butterfly": {
      "e": "🦋",
      "l": "Бабочка"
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
    "obj_crown": {
      "e": "👑",
      "l": "Корона"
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
    "obj_book_open": {
      "e": "📖",
      "l": "Открытая книга"
    },
    "nat_shell": {
      "e": "🐚",
      "l": "Ракушка"
    },
    "obj_pencil": {
      "e": "✏",
      "l": "Карандаш"
    },
    "food_blueberry": {
      "e": "🫐",
      "l": "Черника / голубика"
    },
    "emo_oh": {
      "e": "😮",
      "l": "Ой! (гласная О)"
    },
    "nat_flower_pink": {
      "e": "🌸",
      "l": "Розовый цветок"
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
      "e": "☁",
      "l": "Облако"
    },
    "food_pepper": {
      "e": "🌶",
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
      "e": "❄",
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
    "body_eyes": {
      "e": "👀",
      "l": "Глаза"
    },
    "ppl_zzz": {
      "e": "💤",
      "l": "Сон (Zzz)"
    },
    "nat_maple_leaf": {
      "e": "🍁",
      "l": "Кленовый лист"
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
    "ani_dolphin": {
      "e": "🐬",
      "l": "Дельфин"
    },
    "ani_octopus": {
      "e": "🐙",
      "l": "Осьминог"
    },
    "ani_squirrel": {
      "e": "🐿",
      "l": "Белка"
    },
    "ani_eagle": {
      "e": "🦅",
      "l": "Орёл"
    },
    "obj_ruler": {
      "e": "📐",
      "l": "Линейка / угольник"
    },
    "obj_house_garden": {
      "e": "🏡",
      "l": "Домик с садом / ферма"
    },
    "obj_plane": {
      "e": "✈",
      "l": "Самолёт"
    },
    "nat_galaxy": {
      "e": "🌌",
      "l": "Галактика"
    },
    "obj_satellite": {
      "e": "🛰",
      "l": "Спутник"
    },
    "nat_saturn": {
      "e": "🪐",
      "l": "Сатурн"
    },
    "nat_fire": {
      "e": "🔥",
      "l": "Огонёк / костёр"
    },
    "nat_comet": {
      "e": "☄",
      "l": "Комета"
    },
    "ppl_astronaut": {
      "e": "🧑‍🚀",
      "l": "Космонавт"
    },
    "ani_dino": {
      "e": "🦕",
      "l": "Динозавр (наклейка)"
    },
    "emo_calm": {
      "e": "🙂",
      "l": "Спокойное лицо"
    },
    "obj_glasses": {
      "e": "👓",
      "l": "Очки"
    },
    "obj_bow": {
      "e": "🎀",
      "l": "Бантик"
    },
    "obj_cap": {
      "e": "🧢",
      "l": "Кепка"
    },
    "ppl_wizard": {
      "e": "🧙",
      "l": "Волшебник (наряд)"
    },
    "obj_drum": {
      "e": "🥁",
      "l": "Барабан"
    },
    "obj_ski": {
      "e": "🎿",
      "l": "Лыжи"
    },
    "obj_gloves": {
      "e": "🧤",
      "l": "Варежки"
    },
    "nat_xmas_tree": {
      "e": "🎄",
      "l": "Новогодняя ёлка"
    },
    "nat_snowcloud": {
      "e": "🌨",
      "l": "Снегопад"
    },
    "obj_sled": {
      "e": "🛷",
      "l": "Санки"
    },
    "nat_ice": {
      "e": "🧊",
      "l": "Льдинка"
    },
    "nat_sprout": {
      "e": "🌱",
      "l": "Росток"
    },
    "obj_beach": {
      "e": "🏖",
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
    "obj_scarf": {
      "e": "🧣",
      "l": "Шарф"
    },
    "obj_hammer": {
      "e": "🔨",
      "l": "Молоток"
    },
    "obj_key": {
      "e": "🔑",
      "l": "Ключ"
    },
    "obj_teddy": {
      "e": "🧸",
      "l": "Плюшевый мишка"
    },
    "obj_chair": {
      "e": "🪑",
      "l": "Стул"
    },
    "ani_whale_cute": {
      "e": "🐳",
      "l": "Кит с фонтанчиком"
    },
    "ani_tropfish": {
      "e": "🐠",
      "l": "Тропическая рыбка"
    },
    "ani_crab": {
      "e": "🦀",
      "l": "Краб"
    },
    "ani_cow_face": {
      "e": "🐮",
      "l": "Корова (мордочка)"
    },
    "ani_sheep": {
      "e": "🐑",
      "l": "Овечка"
    },
    "ani_horse": {
      "e": "🐴",
      "l": "Лошадка"
    },
    "ani_penguin": {
      "e": "🐧",
      "l": "Пингвин"
    },
    "ani_polar_bear": {
      "e": "🐻‍❄",
      "l": "Белый медведь"
    },
    "ani_seal": {
      "e": "🦭",
      "l": "Тюлень"
    },
    "emo_yes": {
      "e": "👍",
      "l": "Правда (палец вверх)"
    },
    "emo_joke": {
      "e": "😂",
      "l": "Небылица / смешно"
    },
    "emo_happy": {
      "e": "😄",
      "l": "Радость (сказки)"
    },
    "emo_friends": {
      "e": "🤝",
      "l": "Дружба / рукопожатие"
    },
    "emo_yummy": {
      "e": "😋",
      "l": "Вкусно (сказки)"
    },
    "obj_watering": {
      "e": "🚿",
      "l": "Полив / душ (сказка)"
    },
    "emo_wow": {
      "e": "😲",
      "l": "Удивление (сказки)"
    },
    "obj_flag": {
      "e": "🚩",
      "l": "Флаг на Луне"
    },
    "obj_loupe": {
      "e": "🔍",
      "l": "Лупа сыщика"
    },
    "obj_paws": {
      "e": "🐾",
      "l": "Следы лапок"
    },
    "emo_oops": {
      "e": "😅",
      "l": "Смущение (сказки)"
    },
    "obj_basket": {
      "e": "🧺",
      "l": "Корзинка"
    },
    "obj_notebook": {
      "e": "📝",
      "l": "Записка / тетрадь"
    },
    "nat_star_glow": {
      "e": "🌟",
      "l": "Сияющая звезда"
    }
  };

  const escAttr = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function normalizeEmoji(em) {
    return String(em || '').replace(/\uFE0F/g, '');
  }

  function idForEmoji(em) {
    return EMOJI_TO_ID[normalizeEmoji(em)] || null;
  }

  function isReady(id) {
    return !!(id && READY[id]);
  }

  function registerReady(ids) {
    if (!Array.isArray(ids)) return;
    for (let i = 0; i < ids.length; i++) {
      if (ids[i]) READY[String(ids[i])] = true;
    }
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
   * Если WebP ещё не добавлен в READY — возвращает исходный эмодзи без 404.
   */
  function pic(idOrEmoji, opts) {
    if (idOrEmoji == null) return '';
    const raw = String(idOrEmoji);
    const id = META[raw] ? raw : idForEmoji(raw);
    if (!id) return raw;
    const meta = META[id];
    const fallback = (opts && opts.fallback) || (meta && meta.e) || raw;
    const label = (opts && opts.label) || (meta && meta.l) || '';
    if (!isReady(id)) return fallback;
    const cls = opts && opts.cls ? ' ' + escAttr(opts.cls) : '';
    const src = ((opts && opts.basePath) || 'art/') + encodeURIComponent(id) + '.webp';
    return '<span class="art-pic' + cls + '" data-art="' + escAttr(id) + '" role="img" aria-label="' + escAttr(label) + '">' +
      '<img src="' + src + '" alt="' + escAttr(label) + '" data-fb="' + escAttr(fallback) + '" loading="lazy" decoding="async" onerror="window.__kbArtFallback&&window.__kbArtFallback(this)">' +
      '</span>';
  }

  /**
   * Заменяет в HTML/строке явные токены {art:id} и зарегистрированные готовые эмодзи на WebP-арт.
   * Не трогает эмодзи, пока их ID не включён в READY, и не ломает составной 🐻‍❄️.
   */
  function replaceInString(str) {
    if (str == null) return '';
    let out = String(str).replace(/\{art:([a-z0-9_]+)\}/gi, (_, id) => pic(id));
    if (!Object.keys(READY).length) return out;
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const seg = new Intl.Segmenter('ru', { granularity: 'grapheme' });
      let res = '';
      // Не заменяем внутри HTML-тегов <...>
      const parts = out.split(/(<[^>]+>)/g);
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part || part[0] === '<') { res += part; continue; }
        for (const item of seg.segment(part)) {
          const g = item.segment;
          const id = idForEmoji(g);
          res += (id && isReady(id)) ? pic(id, { fallback: g }) : g;
        }
      }
      return res;
    }
    return out;
  }

  global.KBArt = {
    READY,
    EMOJI_TO_ID,
    META,
    idForEmoji,
    isReady,
    registerReady,
    pic,
    replaceInString,
    stats() {
      const total = Object.keys(META).length;
      const ready = Object.keys(READY).filter(k => READY[k] && META[k]).length;
      return { total, ready, remaining: Math.max(0, total - ready) };
    }
  };
})(window);
