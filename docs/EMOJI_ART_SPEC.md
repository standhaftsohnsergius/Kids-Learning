# ТЗ на замену эмодзи единым арт-паком — Kids-Learning («Школа Колобка»)

> **Сгенерировано автоматически** скриптом [`tools/export_emoji_spec.js`](../tools/export_emoji_spec.js) по кодовой базе `web/` (`app.js, engine.js, modules.js, reading.js, drawing.js, paywall.js`).  
> **Всего найдено:** **277** уникальных эмодзи (**1149** вхождений).  
> **Готово сейчас:** **77** SVG (включая 6 героев) + **200** WebP.

## Сводка по категориям

| Категория | Кол-во | Готово | Формат поставки | Куда класть | Комментарий |
|---|---:|---:|---|---|---|
| **1. Игровые иллюстрации** | **200** | **200** | `WebP 192×192` (альфа-канал, 6–16 КБ) | `web/art/<id>.webp` | Главный пак для карточек, слов, пазлов, наклеек и книжек (P1: 95 шт.) |
| **2. Жесты нейрогимнастики** | **14** | **14** | Inline 3D-SVG | `web/art.js` | Точная анатомия пальцев, без ошибок нейросетей |
| **3. Цвета и фигуры** | **9** | **9** | Inline 3D-SVG | `web/art.js` | Чистая векторная замена без растра |
| **4. Служебные UI-иконки** | **48** | **48** | Inline 3D-SVG | `web/art.js` | Единый стиль кнопок дока, настроек и инструментов |
| **5. 6 героев (уже готово)** | **6** | **6** | Векторные SVG в `app.js` | Уже встроены | Колобок, Зайка, Мишутка, Совушка, Лисичка, Ёжик рендерятся через `renderPic` |

## Арт-бриф для иллюстратора / AI-пайплайна

- **Стиль:** «Игровой 3D» (как Duolingo ABC / Sago Mini / текущие глянцевые SVG-маскоты Колобка, Зайки, Мишутки, Совушки, Лисички и Ёжика).
- **Свет и объём:** мягкий верхне-левый блик, плавные тёплые градиенты, без чёрной жёсткой обводки, дружелюбные круглые формы, высокая читаемость на белых, кремовых и жёлтых карточках.
- **Технические требования:** `192×192 WebP` (качество `84`, альфа `95`, прозрачный фон, безопасные поля ~8% / 15px, без ореолов и обрезанных теней).
- **Как подключается в коде:** SVG-ассеты хранятся в `tools/art_svg_pack.js` → `web/art.js` (`INLINE_SVG`), WebP-ассеты кладутся в `web/art/<id>.webp`, после чего запуск `node tools/export_emoji_spec.js` автоматически обновляет `READY`, `INLINE_SVG`, CSV и Markdown (для «Чья тень?» силуэт строится автоматически через CSS `brightness(0)`).

## Игровые иллюстрации (WebP 192×192, прозрачный фон) (200 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | 🍓 | `food_strawberry.webp` | Еда и плоды | Клубника / ягодка | P1 | 29 | app.js, drawing.js, engine.js, modules.js, reading.js | Очень частая (29 вхождений) |
| 2 | ⭐ | `nat_star.webp` | Природа и космос | Звёздочка | P1 | 28 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 3 | 🚀 | `obj_rocket.webp` | Транспорт и предметы | Ракета | P1 | 28 | app.js, drawing.js, engine.js, modules.js, paywall.js, reading.js | Ключевая иконка Космодрома |
| 4 | 🐱 | `ani_cat.webp` | Животные | Кот / котёнок | P1 | 26 | app.js, drawing.js, engine.js, reading.js |  |
| 5 | 🍎 | `food_apple_red.webp` | Еда и плоды | Красное яблоко | P1 | 25 | app.js, engine.js, modules.js, reading.js | Очень частая (25 вхождений) |
| 6 | 🌙 | `nat_moon.webp` | Природа и космос | Месяц / луна | P1 | 23 | app.js, drawing.js, engine.js, reading.js |  |
| 7 | 🐟 | `ani_fish.webp` | Животные | Рыбка | P1 | 20 | app.js, engine.js |  |
| 8 | 🚗 | `obj_car.webp` | Транспорт и предметы | Машинка | P1 | 20 | app.js, engine.js, modules.js |  |
| 9 | 🍄 | `food_mushroom.webp` | Еда и плоды | Грибок | P1 | 16 | app.js, drawing.js, engine.js, modules.js |  |
| 10 | ☀ | `nat_sun.webp` | Природа и космос | Солнышко | P1 | 16 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 11 | 🏠 | `obj_house.webp` | Транспорт и предметы | Домик | P1 | 15 | app.js, engine.js, reading.js | Близко к 🏡 |
| 12 | 🥕 | `food_carrot.webp` | Еда и плоды | Морковка | P1 | 14 | app.js, engine.js, modules.js, reading.js |  |
| 13 | 🍐 | `food_pear.webp` | Еда и плоды | Груша | P1 | 14 | app.js, engine.js, modules.js |  |
| 14 | 🌸 | `nat_flower_pink.webp` | Природа и космос | Розовый цветок | P1 | 10 | app.js, drawing.js, engine.js, modules.js |  |
| 15 | 🌲 | `nat_pine.webp` | Природа и космос | Ёлочка / лес | P1 | 10 | app.js, engine.js, modules.js, reading.js |  |
| 16 | 🌈 | `nat_rainbow.webp` | Природа и космос | Радуга | P1 | 10 | drawing.js, engine.js, modules.js |  |
| 17 | 🌊 | `nat_wave.webp` | Природа и космос | Морская волна | P1 | 10 | app.js, engine.js, modules.js |  |
| 18 | 🦋 | `ani_butterfly.webp` | Животные | Бабочка | P1 | 9 | app.js, drawing.js, engine.js, modules.js |  |
| 19 | 🍌 | `food_banana.webp` | Еда и плоды | Банан | P1 | 9 | app.js, engine.js, modules.js |  |
| 20 | 🌳 | `nat_tree.webp` | Природа и космос | Дерево | P1 | 9 | app.js, engine.js, reading.js |  |
| 21 | ⚽ | `obj_ball.webp` | Транспорт и предметы | Футбольный мяч | P1 | 9 | app.js, engine.js, modules.js |  |
| 22 | 📚 | `obj_books.webp` | Транспорт и предметы | Стопка книг | P1 | 9 | app.js, engine.js, modules.js, reading.js |  |
| 23 | 🐘 | `ani_elephant.webp` | Животные | Слон | P1 | 8 | app.js, engine.js |  |
| 24 | 🐦 | `ani_bird.webp` | Животные | Птичка | P1 | 7 | app.js, engine.js, modules.js, reading.js |  |
| 25 | 🐣 | `ani_chick_egg.webp` | Животные | Цыплёнок в скорлупе | P1 | 7 | app.js, engine.js | Близко к 🐥 (можно сделать общим) |
| 26 | 🦆 | `ani_duck.webp` | Животные | Утка | P1 | 7 | app.js, engine.js |  |
| 27 | 🧀 | `food_cheese.webp` | Еда и плоды | Сыр | P1 | 7 | app.js, engine.js, modules.js |  |
| 28 | 🍋 | `food_lemon.webp` | Еда и плоды | Лимон | P1 | 7 | app.js, engine.js |  |
| 29 | 🌹 | `nat_rose.webp` | Природа и космос | Роза | P1 | 7 | app.js, engine.js |  |
| 30 | 🎈 | `obj_balloon.webp` | Транспорт и предметы | Воздушный шарик | P1 | 7 | app.js, drawing.js, engine.js, modules.js |  |
| 31 | 🚲 | `obj_bike.webp` | Транспорт и предметы | Велосипед | P1 | 7 | app.js, engine.js |  |
| 32 | 🐝 | `ani_bee.webp` | Животные | Пчёлка | P1 | 6 | app.js, engine.js, modules.js |  |
| 33 | 🐔 | `ani_chicken.webp` | Животные | Курочка | P1 | 6 | app.js, engine.js, modules.js |  |
| 34 | 🐄 | `ani_cow.webp` | Животные | Корова | P1 | 6 | app.js, engine.js | Дубль по смыслу с 🐮 |
| 35 | 🍀 | `nat_clover.webp` | Природа и космос | Клевер / листик | P1 | 6 | app.js, engine.js |  |
| 36 | 🌑 | `nat_moon_new.webp` | Природа и космос | Тёмная луна (узоры) | P1 | 6 | app.js, engine.js |  |
| 37 | 🌻 | `nat_sunflower.webp` | Природа и космос | Подсолнух | P1 | 6 | app.js, engine.js, modules.js |  |
| 38 | 🌷 | `nat_tulip.webp` | Природа и космос | Тюльпан | P1 | 6 | app.js, engine.js, modules.js |  |
| 39 | ⛵ | `obj_boat.webp` | Транспорт и предметы | Кораблик | P1 | 6 | app.js, drawing.js, engine.js |  |
| 40 | ✏ | `obj_pencil.webp` | Транспорт и предметы | Карандаш | P1 | 6 | app.js, drawing.js, engine.js |  |
| 41 | 🐶 | `ani_dog.webp` | Животные | Собачка | P1 | 5 | app.js, engine.js | Дубль по смыслу с 🐕 |
| 42 | 🐺 | `ani_wolf.webp` | Животные | Волк | P1 | 5 | engine.js, modules.js |  |
| 43 | 🍪 | `food_cookie.webp` | Еда и плоды | Печенье | P1 | 5 | app.js, engine.js, modules.js, reading.js |  |
| 44 | 🍯 | `food_honey.webp` | Еда и плоды | Горшочек мёда | P1 | 5 | app.js, engine.js, modules.js |  |
| 45 | 🍉 | `food_watermelon.webp` | Еда и плоды | Арбуз | P1 | 5 | engine.js, modules.js |  |
| 46 | 🌼 | `nat_daisy.webp` | Природа и космос | Ромашка | P1 | 5 | app.js, engine.js |  |
| 47 | 🌕 | `nat_moon_full.webp` | Природа и космос | Полная луна | P1 | 5 | app.js, engine.js, modules.js |  |
| 48 | ❄ | `nat_snowflake.webp` | Природа и космос | Снежинка | P1 | 5 | engine.js, modules.js |  |
| 49 | 🚌 | `obj_bus.webp` | Транспорт и предметы | Автобус | P1 | 5 | app.js, engine.js |  |
| 50 | 🎩 | `obj_tophat.webp` | Транспорт и предметы | Шляпа / цилиндр | P1 | 5 | app.js, engine.js |  |
| 51 | 🚂 | `obj_train.webp` | Транспорт и предметы | Паровозик | P1 | 5 | drawing.js, engine.js, reading.js |  |
| 52 | 👩 | `ppl_mom.webp` | Люди и эмоции | Мама | P1 | 5 | app.js, engine.js | Очень заметна в «Собери слово: МАМА» |
| 53 | 🐥 | `ani_chick.webp` | Животные | Цыплёнок | P1 | 4 | app.js, engine.js | Близко к 🐣 |
| 54 | 🐸 | `ani_frog.webp` | Животные | Лягушка | P1 | 4 | app.js, engine.js |  |
| 55 | 🐐 | `ani_goat.webp` | Животные | Коза | P1 | 4 | app.js, engine.js |  |
| 56 | 🍞 | `food_bread.webp` | Еда и плоды | Хлеб / булка | P1 | 4 | app.js, engine.js, modules.js |  |
| 57 | 🧃 | `food_juice.webp` | Еда и плоды | Сок | P1 | 4 | app.js, engine.js |  |
| 58 | 🥛 | `food_milk.webp` | Еда и плоды | Стакан молока | P1 | 4 | engine.js, reading.js |  |
| 59 | 🌰 | `food_nut.webp` | Еда и плоды | Орешек / каштан | P1 | 4 | app.js, engine.js |  |
| 60 | ☁ | `nat_cloud.webp` | Природа и космос | Облако | P1 | 4 | engine.js, reading.js |  |
| 61 | 🌺 | `nat_hibiscus.webp` | Природа и космос | Красный цветок | P1 | 4 | app.js, engine.js |  |
| 62 | 🌧 | `nat_rain.webp` | Природа и космос | Дождик | P1 | 4 | app.js, engine.js, modules.js |  |
| 63 | 📖 | `obj_book_open.webp` | Транспорт и предметы | Открытая книга | P1 | 4 | app.js, reading.js |  |
| 64 | 🏡 | `obj_house_garden.webp` | Транспорт и предметы | Домик с садом / ферма | P1 | 4 | drawing.js, modules.js, reading.js |  |
| 65 | 🪲 | `ani_beetle.webp` | Животные | Жук | P1 | 3 | engine.js |  |
| 66 | 🐭 | `ani_mouse.webp` | Животные | Мышка | P1 | 3 | app.js, engine.js |  |
| 67 | 🐢 | `ani_turtle.webp` | Животные | Черепаха | P1 | 3 | app.js, engine.js |  |
| 68 | 👃 | `body_nose.webp` | Люди и эмоции | Нос (нейрогимнастика и чтение) | P1 | 3 | app.js, engine.js |  |
| 69 | 🍏 | `food_apple_green.webp` | Еда и плоды | Зелёное яблоко | P1 | 3 | app.js, engine.js |  |
| 70 | 🍦 | `food_icecream.webp` | Еда и плоды | Мороженое | P1 | 3 | engine.js, modules.js |  |
| 71 | 🍲 | `food_soup.webp` | Еда и плоды | Суп | P1 | 3 | engine.js |  |
| 72 | 💧 | `nat_drop.webp` | Природа и космос | Капля воды | P1 | 3 | app.js, engine.js |  |
| 73 | ⛄ | `nat_snowman.webp` | Природа и космос | Снеговик | P1 | 3 | engine.js, modules.js |  |
| 74 | 👟 | `obj_sneaker.webp` | Транспорт и предметы | Кроссовок | P1 | 3 | app.js, engine.js, modules.js |  |
| 75 | ☂ | `obj_umbrella.webp` | Транспорт и предметы | Зонтик | P1 | 3 | app.js, engine.js | Дубль с ☔ |
| 76 | 🪟 | `obj_window.webp` | Транспорт и предметы | Окно (взгляд вдаль) | P1 | 3 | app.js | Зарядка на перерыве |
| 77 | 👂 | `body_ear.webp` | Люди и эмоции | Ухо (нейрогимнастика) | P1 | 2 | app.js, engine.js |  |
| 78 | 🍂 | `nat_autumn_leaf.webp` | Природа и космос | Осенний лист | P1 | 2 | engine.js, modules.js |  |
| 79 | 🎯 | `obj_target.webp` | Космодром и Гардероб | Мишень (нос ракеты / «Подтянем навык») | P1 | 2 | modules.js | Мастерская, Миссия дня |
| 80 | 👧 | `ppl_girl.webp` | Люди и эмоции | Девочка | P1 | 2 | app.js, engine.js |  |
| 81 | 🦩 | `ani_flamingo.webp` | Животные | Цапля / фламинго | P1 | 1 | app.js | Зарядка на перерыве |
| 82 | 🧠 | `body_brain.webp` | Космодром и Гардероб | Мозг (раздел «Умная зарядка») | P1 | 1 | modules.js | Бейдж раздела |
| 83 | 👁 | `body_eye.webp` | Люди и эмоции | Глазик (зарядка для глаз) | P1 | 1 | app.js | Зарядка на перерыве |
| 84 | 💥 | `nat_boom.webp` | Космодром и Гардероб | Вспышка (пламя «Супернова») | P1 | 1 | modules.js | Мастерская ракеты |
| 85 | 🌬 | `nat_wind.webp` | Природа и космос | Ветерок | P1 | 1 | app.js | Зарядка на перерыве |
| 86 | 📡 | `obj_antenna.webp` | Космодром и Гардероб | Антенна (нос ракеты) | P1 | 1 | modules.js | Мастерская ракеты |
| 87 | 💎 | `obj_gem.webp` | Космодром и Гардероб | Кристалл-самоцвет (пламя «Плазма») | P1 | 1 | modules.js | Мастерская ракеты |
| 88 | 🎓 | `obj_gradcap.webp` | Космодром и Гардероб | Шапочка выпускника (наряд «Умник») | P1 | 1 | modules.js | Гардероб |
| 89 | 🎧 | `obj_headphones.webp` | Космодром и Гардероб | Наушники (наряд) | P1 | 1 | modules.js | Гардероб |
| 90 | 🕶 | `obj_sunglasses.webp` | Космодром и Гардероб | Тёмные очки (наряд «Кибер-очки») | P1 | 1 | modules.js | Гардероб |
| 91 | 🧘 | `ppl_calm_pose.webp` | Люди и эмоции | Глубокий вдох / спокойствие | P1 | 1 | app.js | Зарядка на перерыве |
| 92 | 🕵 | `ppl_detective.webp` | Космодром и Гардероб | Сыщик (наряд) | P1 | 1 | modules.js | Гардероб |
| 93 | 🤠 | `ppl_explorer.webp` | Космодром и Гардероб | Исследователь в шлеме (наряд) | P1 | 1 | modules.js | Гардероб |
| 94 | 🦸 | `ppl_superhero.webp` | Космодром и Гардероб | Супергерой (наряд) | P1 | 1 | modules.js | Гардероб |
| 95 | 🔷 | `shp_diamond_blue.webp` | Космодром и Гардероб | Синий ромб (нос «Кристалл») | P1 | 1 | modules.js | Мастерская ракеты |
| 96 | 👑 | `obj_crown.webp` | Транспорт и предметы | Корона | P2 | 12 | app.js, drawing.js, modules.js, paywall.js |  |
| 97 | 👀 | `body_eyes.webp` | Люди и эмоции | Глаза | P2 | 4 | app.js, engine.js, reading.js |  |
| 98 | 🌓 | `nat_moon_half.webp` | Природа и космос | Полумесяц (узоры) | P2 | 4 | app.js, engine.js |  |
| 99 | 🌱 | `nat_sprout.webp` | Природа и космос | Росток | P2 | 4 | modules.js, reading.js |  |
| 100 | 🐕 | `ani_dog_full.webp` | Животные | Собака (в рост) | P2 | 3 | app.js, engine.js | Можно использовать ani_dog |
| 101 | 🐬 | `ani_dolphin.webp` | Животные | Дельфин | P2 | 3 | engine.js, modules.js |  |
| 102 | 🔥 | `nat_fire.webp` | Природа и космос | Огонёк / костёр | P2 | 3 | modules.js, reading.js |  |
| 103 | 🍁 | `nat_maple_leaf.webp` | Природа и космос | Кленовый лист | P2 | 3 | engine.js, modules.js |  |
| 104 | 🪐 | `nat_saturn.webp` | Природа и космос | Сатурн | P2 | 3 | drawing.js, modules.js |  |
| 105 | 😴 | `ppl_sleep.webp` | Люди и эмоции | Спит | P2 | 3 | app.js, engine.js, reading.js |  |
| 106 | 🦒 | `ani_giraffe.webp` | Животные | Жираф | P2 | 2 | app.js, engine.js |  |
| 107 | 🐙 | `ani_octopus.webp` | Животные | Осьминог | P2 | 2 | engine.js, modules.js |  |
| 108 | 🐷 | `ani_pig.webp` | Животные | Поросёнок | P2 | 2 | app.js, modules.js |  |
| 109 | 🦭 | `ani_seal.webp` | Животные | Тюлень | P2 | 2 | modules.js |  |
| 110 | 🐿 | `ani_squirrel.webp` | Животные | Белка | P2 | 2 | engine.js, reading.js |  |
| 111 | 🐯 | `ani_tiger.webp` | Животные | Тигр | P2 | 2 | engine.js |  |
| 112 | 🐳 | `ani_whale_cute.webp` | Животные | Кит с фонтанчиком | P2 | 2 | modules.js | Можно объединить с ani_whale |
| 113 | 🦵 | `body_leg.webp` | Люди и эмоции | Нога / шаг (зарядка) | P2 | 2 | app.js |  |
| 114 | 🍳 | `food_egg.webp` | Еда и плоды | Яичница | P2 | 2 | app.js, engine.js |  |
| 115 | 🥣 | `food_porridge.webp` | Еда и плоды | Миска каши | P2 | 2 | engine.js, reading.js |  |
| 116 | 🍵 | `food_tea.webp` | Еда и плоды | Чашка чая | P2 | 2 | engine.js, reading.js |  |
| 117 | 🧊 | `nat_ice.webp` | Природа и космос | Льдинка | P2 | 2 | modules.js |  |
| 118 | 🌿 | `nat_leaf.webp` | Природа и космос | Веточка зелени | P2 | 2 | engine.js, reading.js |  |
| 119 | 🌗 | `nat_moon_half2.webp` | Природа и космос | Убывающая луна | P2 | 2 | app.js, engine.js |  |
| 120 | ⛰ | `nat_mountain.webp` | Природа и космос | Гора | P2 | 2 | app.js, engine.js |  |
| 121 | 🪨 | `nat_rock.webp` | Природа и космос | Камень | P2 | 2 | engine.js, modules.js |  |
| 122 | 🌟 | `nat_star_glow.webp` | Природа и космос | Сияющая звезда | P2 | 2 | drawing.js, modules.js | Можно объединить с nat_star |
| 123 | 🏖 | `obj_beach.webp` | Транспорт и предметы | Пляж (лето) | P2 | 2 | modules.js |  |
| 124 | 🥾 | `obj_boot.webp` | Транспорт и предметы | Ботинок | P2 | 2 | app.js, engine.js |  |
| 125 | 🧥 | `obj_coat.webp` | Транспорт и предметы | Шуба / пальто | P2 | 2 | app.js, engine.js |  |
| 126 | 🥁 | `obj_drum.webp` | Транспорт и предметы | Барабан | P2 | 2 | app.js, modules.js |  |
| 127 | 🎁 | `obj_gift.webp` | Транспорт и предметы | Подарок | P2 | 2 | drawing.js, engine.js |  |
| 128 | 🔑 | `obj_key.webp` | Транспорт и предметы | Ключ | P2 | 2 | modules.js, reading.js |  |
| 129 | 🐾 | `obj_paws.webp` | Транспорт и предметы | Следы лапок | P2 | 2 | engine.js, reading.js |  |
| 130 | ✈ | `obj_plane.webp` | Транспорт и предметы | Самолёт | P2 | 2 | modules.js, paywall.js |  |
| 131 | 🍽 | `obj_plate.webp` | Транспорт и предметы | Тарелка и приборы | P2 | 2 | app.js, engine.js |  |
| 132 | 🧩 | `obj_puzzle.webp` | Транспорт и предметы | Пазл | P2 | 2 | app.js, modules.js |  |
| 133 | 🛣 | `obj_road.webp` | Транспорт и предметы | Дорога | P2 | 2 | app.js, engine.js |  |
| 134 | 🧣 | `obj_scarf.webp` | Транспорт и предметы | Шарф | P2 | 2 | modules.js |  |
| 135 | 🧦 | `obj_socks.webp` | Транспорт и предметы | Носки | P2 | 2 | app.js, engine.js |  |
| 136 | 🧑‍🚀 | `ppl_astronaut.webp` | Люди и эмоции | Космонавт | P2 | 2 | drawing.js, modules.js |  |
| 137 | 🏃 | `ppl_run.webp` | Люди и эмоции | Бежит (действие) | P2 | 2 | app.js, engine.js |  |
| 138 | 🐛 | `ani_caterpillar.webp` | Животные | Гусеница | P2 | 1 | engine.js |  |
| 139 | 🐮 | `ani_cow_face.webp` | Животные | Корова (мордочка) | P2 | 1 | modules.js | Можно использовать ani_cow |
| 140 | 🦀 | `ani_crab.webp` | Животные | Краб | P2 | 1 | modules.js |  |
| 141 | 🦕 | `ani_dino.webp` | Животные | Динозавр (наклейка) | P2 | 1 | drawing.js |  |
| 142 | 🦅 | `ani_eagle.webp` | Животные | Орёл | P2 | 1 | engine.js |  |
| 143 | 🐴 | `ani_horse.webp` | Животные | Лошадка | P2 | 1 | modules.js |  |
| 144 | 🐧 | `ani_penguin.webp` | Животные | Пингвин | P2 | 1 | modules.js |  |
| 145 | 🐻‍❄ | `ani_polar_bear.webp` | Животные | Белый медведь | P2 | 1 | modules.js | Отдельно от бурого Мишутки |
| 146 | 🐓 | `ani_rooster.webp` | Животные | Петух | P2 | 1 | engine.js |  |
| 147 | 🐑 | `ani_sheep.webp` | Животные | Овечка | P2 | 1 | modules.js |  |
| 148 | 🐌 | `ani_snail.webp` | Животные | Улитка | P2 | 1 | app.js |  |
| 149 | 🐠 | `ani_tropfish.webp` | Животные | Тропическая рыбка | P2 | 1 | modules.js |  |
| 150 | 🐋 | `ani_whale.webp` | Животные | Кит | P2 | 1 | engine.js | Дубль с 🐳 |
| 151 | 😂 | `emo_joke.webp` | Люди и эмоции | Небылица / смешно | P2 | 1 | reading.js | Кнопка в «Правда или небылица» |
| 152 | 👍 | `emo_yes.webp` | Люди и эмоции | Правда (палец вверх) | P2 | 1 | reading.js | Кнопка в «Правда или небылица» |
| 153 | 🫐 | `food_blueberry.webp` | Еда и плоды | Черника / голубика | P2 | 1 | app.js |  |
| 154 | 🥒 | `food_cucumber.webp` | Еда и плоды | Огурец | P2 | 1 | engine.js |  |
| 155 | 🧁 | `food_cupcake.webp` | Еда и плоды | Кекс | P2 | 1 | engine.js |  |
| 156 | 🍇 | `food_grapes.webp` | Еда и плоды | Виноград | P2 | 1 | app.js |  |
| 157 | 🧅 | `food_onion.webp` | Еда и плоды | Лук | P2 | 1 | engine.js |  |
| 158 | 🌶 | `food_pepper.webp` | Еда и плоды | Перец | P2 | 1 | engine.js |  |
| 159 | 🍅 | `food_tomato.webp` | Еда и плоды | Помидор | P2 | 1 | engine.js |  |
| 160 | ☄ | `nat_comet.webp` | Природа и космос | Комета | P2 | 1 | drawing.js |  |
| 161 | 🌌 | `nat_galaxy.webp` | Природа и космос | Галактика | P2 | 1 | modules.js |  |
| 162 | 🎃 | `nat_pumpkin.webp` | Природа и космос | Тыква | P2 | 1 | modules.js |  |
| 163 | 🐚 | `nat_shell.webp` | Природа и космос | Ракушка | P2 | 1 | app.js |  |
| 164 | 🌨 | `nat_snowcloud.webp` | Природа и космос | Снегопад | P2 | 1 | modules.js |  |
| 165 | 🎄 | `nat_xmas_tree.webp` | Природа и космос | Новогодняя ёлка | P2 | 1 | modules.js |  |
| 166 | 🧺 | `obj_basket.webp` | Транспорт и предметы | Корзинка | P2 | 1 | reading.js |  |
| 167 | 🏀 | `obj_basketball.webp` | Транспорт и предметы | Баскетбольный мяч | P2 | 1 | engine.js |  |
| 168 | 🔔 | `obj_bell.webp` | Транспорт и предметы | Колокольчик | P2 | 1 | app.js |  |
| 169 | 🎀 | `obj_bow.webp` | Транспорт и предметы | Бантик | P2 | 1 | modules.js |  |
| 170 | 🌉 | `obj_bridge.webp` | Транспорт и предметы | Мост | P2 | 1 | engine.js |  |
| 171 | 🧢 | `obj_cap.webp` | Транспорт и предметы | Кепка | P2 | 1 | modules.js |  |
| 172 | 🪑 | `obj_chair.webp` | Транспорт и предметы | Стул | P2 | 1 | modules.js |  |
| 173 | 🚩 | `obj_flag.webp` | Транспорт и предметы | Флаг на Луне | P2 | 1 | reading.js |  |
| 174 | 👓 | `obj_glasses.webp` | Транспорт и предметы | Очки | P2 | 1 | modules.js |  |
| 175 | 🧤 | `obj_gloves.webp` | Транспорт и предметы | Варежки | P2 | 1 | modules.js |  |
| 176 | 🔨 | `obj_hammer.webp` | Транспорт и предметы | Молоток | P2 | 1 | modules.js |  |
| 177 | 🔍 | `obj_loupe.webp` | Транспорт и предметы | Лупа сыщика | P2 | 1 | reading.js |  |
| 178 | 📐 | `obj_ruler.webp` | Транспорт и предметы | Линейка / угольник | P2 | 1 | engine.js |  |
| 179 | 🛰 | `obj_satellite.webp` | Транспорт и предметы | Спутник | P2 | 1 | modules.js |  |
| 180 | 🎿 | `obj_ski.webp` | Транспорт и предметы | Лыжи | P2 | 1 | modules.js |  |
| 181 | 🛷 | `obj_sled.webp` | Транспорт и предметы | Санки | P2 | 1 | modules.js |  |
| 182 | 🧼 | `obj_soap.webp` | Транспорт и предметы | Мыло | P2 | 1 | engine.js |  |
| 183 | 🫖 | `obj_teapot.webp` | Транспорт и предметы | Чайник | P2 | 1 | engine.js |  |
| 184 | 🧸 | `obj_teddy.webp` | Транспорт и предметы | Плюшевый мишка | P2 | 1 | modules.js |  |
| 185 | ☔ | `obj_umbrella_rain.webp` | Транспорт и предметы | Зонт под дождём | P2 | 1 | modules.js |  |
| 186 | 🚿 | `obj_watering.webp` | Транспорт и предметы | Полив / душ (сказка) | P2 | 1 | reading.js |  |
| 187 | 🏊 | `ppl_swim.webp` | Люди и эмоции | Плавание (лето) | P2 | 1 | modules.js |  |
| 188 | 🧙 | `ppl_wizard.webp` | Люди и эмоции | Волшебник (наряд) | P2 | 1 | modules.js |  |
| 189 | 🙂 | `emo_calm.webp` | Люди и эмоции | Спокойное лицо | P3 | 2 | drawing.js, modules.js |  |
| 190 | 😊 | `emo_smile.webp` | Люди и эмоции | Улыбка | P3 | 2 | app.js, reading.js |  |
| 191 | 🙆 | `emo_stretch.webp` | Люди и эмоции | Потягушки (зарядка) | P3 | 2 | app.js |  |
| 192 | 🤝 | `emo_friends.webp` | Люди и эмоции | Дружба / рукопожатие | P3 | 1 | reading.js |  |
| 193 | 😄 | `emo_happy.webp` | Люди и эмоции | Радость (сказки) | P3 | 1 | reading.js |  |
| 194 | 😮 | `emo_oh.webp` | Люди и эмоции | Ой! (гласная О) | P3 | 1 | app.js |  |
| 195 | 😅 | `emo_oops.webp` | Люди и эмоции | Смущение (сказки) | P3 | 1 | reading.js |  |
| 196 | 😌 | `emo_relax.webp` | Люди и эмоции | Отдых (зарядка) | P3 | 1 | app.js |  |
| 197 | 😲 | `emo_wow.webp` | Люди и эмоции | Удивление (сказки) | P3 | 1 | reading.js |  |
| 198 | 🥱 | `emo_yawn.webp` | Люди и эмоции | Зевок (зарядка) | P3 | 1 | app.js |  |
| 199 | 😋 | `emo_yummy.webp` | Люди и эмоции | Вкусно (сказки) | P3 | 1 | reading.js |  |
| 200 | 💤 | `ppl_zzz.webp` | Люди и эмоции | Сон (Zzz) | P3 | 1 | engine.js |  |

## Жесты рук для нейрогимнастики (глянцевый inline 3D-SVG) (14 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | ✊ | `hand_fist` | Жесты нейрогимнастики | Кулак | SVG | 6 | app.js | Глянцевый 3D-SVG — точная анатомия пальцев! |
| 2 | 🖐 | `hand_open` | Жесты нейрогимнастики | Раскрытая ладошка («Фонарики») | SVG | 3 | app.js |  |
| 3 | 👏 | `hand_clap` | Жесты нейрогимнастики | Хлопок в ладоши | SVG | 2 | app.js, reading.js | Хлопаем слоги и зарядка |
| 4 | 🤚 | `hand_edge` | Жесты нейрогимнастики | Ребро ладони | SVG | 2 | app.js | Упражнение «Кулак-ребро-ладонь» |
| 5 | ✋ | `hand_palm` | Жесты нейрогимнастики | Ладонь | SVG | 2 | app.js, modules.js | Упражнение «Кулак-ребро-ладонь» |
| 6 | 👌 | `hand_ring` | Жесты нейрогимнастики | Колечко | SVG | 2 | app.js |  |
| 7 | 🙌 | `hand_two` | Жесты нейрогимнастики | Две руки вверх | SVG | 2 | app.js |  |
| 8 | ✌ | `hand_bunny` | Жесты нейрогимнастики | Зайчик (два пальца) | SVG | 1 | app.js | Упражнение «Зайчик-коза-вилка» |
| 9 | 🖖 | `hand_fork` | Жесты нейрогимнастики | Вилка | SVG | 1 | app.js | Упражнение «Зайчик-коза-вилка» |
| 10 | 🤘 | `hand_goat` | Жесты нейрогимнастики | Коза (рожки) | SVG | 1 | app.js | Упражнение «Зайчик-коза-вилка» |
| 11 | 🤲 | `hand_palms_up` | Жесты нейрогимнастики | Тёплые ладошки | SVG | 1 | app.js | Зарядка для глаз на перерыве |
| 12 | 🤌 | `hand_pinch` | Жесты нейрогимнастики | Щепотка | SVG | 1 | app.js |  |
| 13 | 👆 | `hand_point` | Жесты нейрогимнастики | Указательный палец | SVG | 1 | app.js |  |
| 14 | 🤏 | `hand_small` | Жесты нейрогимнастики | Маленькое колечко | SVG | 1 | app.js |  |

## Цвета и геометрические фигуры (чистый inline 3D-SVG) (9 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | 🟡 | `shp_circle_yellow` | Цвета и фигуры | Жёлтый круг | SVG | 15 | app.js, drawing.js, engine.js | Не путать с Колобком! Делать чистым SVG |
| 2 | 🔴 | `shp_circle_red` | Цвета и фигуры | Красный круг | SVG | 11 | app.js, engine.js, modules.js | Чистый SVG |
| 3 | 🔺 | `shp_triangle_red` | Цвета и фигуры | Красный треугольник | SVG | 7 | app.js, engine.js, modules.js | Чистый SVG |
| 4 | 🔵 | `shp_circle_blue` | Цвета и фигуры | Синий круг | SVG | 6 | app.js, engine.js | Чистый SVG |
| 5 | 🟢 | `shp_circle_green` | Цвета и фигуры | Зелёный круг | SVG | 6 | app.js, engine.js | Чистый SVG |
| 6 | 🟦 | `shp_square_blue` | Цвета и фигуры | Синий квадрат | SVG | 6 | app.js, engine.js | Чистый SVG |
| 7 | ❤ | `shp_heart_red` | Цвета и фигуры | Красное сердечко | SVG | 2 | app.js, drawing.js | Чистый SVG |
| 8 | ⭕ | `shp_ring` | Цвета и фигуры | Кольцо / круг | SVG | 2 | app.js, modules.js | Чистый SVG |
| 9 | 💛 | `shp_heart_yellow` | Цвета и фигуры | Жёлтое сердечко | SVG | 1 | drawing.js | Чистый SVG |

## Служебные UI-иконки интерфейса (единый inline 3D-SVG пак) (48 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | ✨ | `ui_sparkles` | UI-иконки | Искры / наклейки | SVG | 22 | app.js, drawing.js, engine.js, modules.js, paywall.js, reading.js | Док и эффекты |
| 2 | ⚡ | `ui_bolt` | UI-иконки | Топливо / молния | SVG | 12 | app.js, engine.js, modules.js | Космодром и тренировки |
| 3 | 💾 | `ui_save` | UI-иконки | Сохранить | SVG | 9 | app.js, drawing.js |  |
| 4 | 🔒 | `ui_lock` | UI-иконки | Закрыто / замок | SVG | 7 | app.js, modules.js, paywall.js |  |
| 5 | 🏆 | `ui_trophy` | UI-иконки | Кубок / рекорд | SVG | 7 | app.js, engine.js, modules.js, reading.js |  |
| 6 | 🎵 | `ui_music` | UI-иконки | Музыка / нота | SVG | 6 | app.js, engine.js, modules.js |  |
| 7 | 1⃣ | `ui_num_1` | Цифры | Цифра 1 | SVG | 6 | app.js, engine.js | Узоры PUZZ[7] |
| 8 | 🗑 | `ui_trash` | UI-иконки | Удалить / корзина | SVG | 6 | app.js, drawing.js |  |
| 9 | 🖌 | `ui_brush` | UI-иконки | Кисть | SVG | 5 | drawing.js | Мастерская художника |
| 10 | 🖼 | `ui_gallery` | UI-иконки | Галерея | SVG | 5 | drawing.js | Мастерская художника |
| 11 | 🎉 | `ui_party` | UI-иконки | Праздник / салют | SVG | 5 | drawing.js, modules.js, paywall.js, reading.js |  |
| 12 | ↩ | `ui_undo` | UI-иконки | Отменить шаг | SVG | 5 | drawing.js | Мастерская художника |
| 13 | 2⃣ | `ui_num_2` | Цифры | Цифра 2 | SVG | 4 | app.js, engine.js | Узоры PUZZ[7] |
| 14 | 3⃣ | `ui_num_3` | Цифры | Цифра 3 | SVG | 4 | app.js, engine.js | Узоры PUZZ[7] |
| 15 | 🔓 | `ui_unlock` | UI-иконки | Открыто | SVG | 4 | modules.js, paywall.js |  |
| 16 | 🔢 | `ui_123` | UI-иконки | Цифры / счёт | SVG | 3 | app.js, modules.js, reading.js |  |
| 17 | ✅ | `ui_check` | UI-иконки | Готово / галочка | SVG | 3 | app.js, modules.js, paywall.js |  |
| 18 | 🖍 | `ui_crayon` | UI-иконки | Раскраски / мелок | SVG | 3 | app.js, drawing.js | Кнопка на Главной |
| 19 | ⬇ | `ui_down` | UI-иконки | Стрелка вниз / скачать | SVG | 3 | app.js, drawing.js, modules.js |  |
| 20 | 🏁 | `ui_finish` | UI-иконки | Финиш | SVG | 3 | app.js, modules.js |  |
| 21 | 🎨 | `ui_palette` | UI-иконки | Мастерская / палитра | SVG | 3 | app.js, modules.js | Кнопка на Главной |
| 22 | ▶ | `ui_play` | UI-иконки | Старт / воспроизвести | SVG | 3 | app.js, modules.js |  |
| 23 | 🌍 | `ui_world` | UI-иконки | Окружающий мир | SVG | 3 | app.js, modules.js, reading.js |  |
| 24 | 🔤 | `ui_abc` | UI-иконки | Буквы / алфавит | SVG | 2 | app.js, reading.js |  |
| 25 | 🎲 | `ui_dice` | UI-иконки | Новые задания / кубик | SVG | 2 | app.js |  |
| 26 | ⏳ | `ui_hourglass` | UI-иконки | Таймер перерыва | SVG | 2 | app.js |  |
| 27 | ♾ | `ui_infinity` | UI-иконки | Бесконечность / восьмёрка | SVG | 2 | app.js |  |
| 28 | 🗺 | `ui_map` | UI-иконки | Миссия дня / карта | SVG | 2 | app.js | Кнопка на Главной |
| 29 | 4⃣ | `ui_num_4` | Цифры | Цифра 4 | SVG | 2 | app.js, engine.js | Узоры PUZZ[7] |
| 30 | ❓ | `ui_question` | UI-иконки | Вопрос | SVG | 2 | reading.js |  |
| 31 | 🔄 | `ui_refresh` | UI-иконки | Другая зарядка / обновить | SVG | 2 | app.js | Экран перерыва |
| 32 | ⬆ | `ui_up` | UI-иконки | Стрелка вверх | SVG | 2 | app.js, modules.js |  |
| 33 | 💬 | `ui_bubble` | UI-иконки | Реплика / фраза | SVG | 1 | reading.js |  |
| 34 | 🪣 | `ui_bucket` | UI-иконки | Заливка | SVG | 1 | drawing.js | Раскраски |
| 35 | 📋 | `ui_clipboard` | UI-иконки | Копировать код | SVG | 1 | modules.js |  |
| 36 | 🧽 | `ui_eraser` | UI-иконки | Ластик | SVG | 1 | drawing.js | Мастерская художника |
| 37 | 📤 | `ui_export` | UI-иконки | Экспорт JSON | SVG | 1 | modules.js |  |
| 38 | 👨‍👩‍👧‍👦 | `ui_family` | Профили | Семья (профили) | SVG | 1 | paywall.js | paywall.js |
| 39 | 📥 | `ui_import` | UI-иконки | Импорт профиля | SVG | 1 | modules.js |  |
| 40 | ⬅ | `ui_left` | UI-иконки | Стрелка влево | SVG | 1 | app.js |  |
| 41 | ➖ | `ui_minus` | UI-иконки | Уменьшить | SVG | 1 | modules.js |  |
| 42 | 👈 | `ui_point_left` | UI-иконки | Указатель влево | SVG | 1 | app.js |  |
| 43 | 👉 | `ui_point_right` | UI-иконки | Указатель вправо | SVG | 1 | app.js |  |
| 44 | ➡ | `ui_right` | UI-иконки | Стрелка вправо | SVG | 1 | app.js |  |
| 45 | 🔊 | `ui_sound` | UI-иконки | Озвучить / динамик | SVG | 1 | app.js | Экран перерыва |
| 46 | 🛠 | `ui_tools` | UI-иконки | Инструменты | SVG | 1 | reading.js |  |
| 47 | 〰 | `ui_wave_sound` | UI-иконки | Длинный звук | SVG | 1 | modules.js |  |
| 48 | 🔧 | `ui_wrench` | UI-иконки | Мастерская ракеты | SVG | 1 | modules.js |  |

## Уже заменены на векторные SVG героев (рисовать НЕ нужно) (6 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | 🐻 | `hero_bear` | Герои | Мишутка (уже SVG) | Готово | 23 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic (кроме 🐻‍❄️) |
| 2 | 🦊 | `hero_fox` | Герои | Лисичка (уже SVG) | Готово | 22 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic |
| 3 | 🐰 | `hero_bunny` | Герои | Зайка (уже SVG) | Готово | 14 | app.js, engine.js, reading.js | Заменяется в renderPic |
| 4 | 🦉 | `hero_owl` | Герои | Совушка (уже SVG) | Готово | 14 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic |
| 5 | 🦔 | `hero_hedgehog` | Герои | Ёжик (уже SVG) | Готово | 10 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic |
| 6 | 🐇 | `hero_bunny_alt` | Герои | Зайка-силуэт (уже SVG) | Готово | 3 | app.js, engine.js | Заменяется в renderPic |

