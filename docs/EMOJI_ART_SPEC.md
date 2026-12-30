# ТЗ на замену эмодзи единым арт-паком — Kids-Learning («Школа Колобка»)

> **Сгенерировано автоматически** скриптом [`tools/export_emoji_spec.js`](../tools/export_emoji_spec.js) по кодовой базе `web/` (`app.js, engine.js, modules.js, reading.js, drawing.js, paywall.js`).  
> **Всего найдено:** **277** уникальных эмодзи (**1647** вхождений).  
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
| 1 | 🐱 | `ani_cat.webp` | Животные | Кот / котёнок | P1 | 36 | app.js, drawing.js, engine.js, reading.js |  |
| 2 | ⭐ | `nat_star.webp` | Природа и космос | Звёздочка | P1 | 34 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 3 | 🍓 | `food_strawberry.webp` | Еда и плоды | Клубника / ягодка | P1 | 33 | app.js, drawing.js, engine.js, modules.js, reading.js | Очень частая (29 вхождений) |
| 4 | 🚀 | `obj_rocket.webp` | Транспорт и предметы | Ракета | P1 | 32 | app.js, drawing.js, engine.js, modules.js, paywall.js, reading.js | Ключевая иконка Космодрома |
| 5 | 🍎 | `food_apple_red.webp` | Еда и плоды | Красное яблоко | P1 | 31 | app.js, engine.js, modules.js, reading.js | Очень частая (25 вхождений) |
| 6 | 🌙 | `nat_moon.webp` | Природа и космос | Месяц / луна | P1 | 29 | app.js, drawing.js, engine.js, reading.js |  |
| 7 | 🐟 | `ani_fish.webp` | Животные | Рыбка | P1 | 28 | app.js, engine.js, reading.js |  |
| 8 | 🚗 | `obj_car.webp` | Транспорт и предметы | Машинка | P1 | 23 | app.js, engine.js, modules.js |  |
| 9 | 🥕 | `food_carrot.webp` | Еда и плоды | Морковка | P1 | 22 | app.js, engine.js, modules.js, reading.js |  |
| 10 | 🍄 | `food_mushroom.webp` | Еда и плоды | Грибок | P1 | 21 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 11 | ☀ | `nat_sun.webp` | Природа и космос | Солнышко | P1 | 20 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 12 | 🏠 | `obj_house.webp` | Транспорт и предметы | Домик | P1 | 18 | app.js, engine.js, reading.js | Близко к 🏡 |
| 13 | 🍐 | `food_pear.webp` | Еда и плоды | Груша | P1 | 17 | app.js, engine.js, modules.js |  |
| 14 | 🌸 | `nat_flower_pink.webp` | Природа и космос | Розовый цветок | P1 | 16 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 15 | 🌲 | `nat_pine.webp` | Природа и космос | Ёлочка / лес | P1 | 16 | app.js, engine.js, modules.js, reading.js |  |
| 16 | 🦋 | `ani_butterfly.webp` | Животные | Бабочка | P1 | 15 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 17 | 🦆 | `ani_duck.webp` | Животные | Утка | P1 | 15 | app.js, engine.js, modules.js, reading.js |  |
| 18 | 🌊 | `nat_wave.webp` | Природа и космос | Морская волна | P1 | 15 | app.js, engine.js, modules.js, reading.js |  |
| 19 | ⚽ | `obj_ball.webp` | Транспорт и предметы | Футбольный мяч | P1 | 15 | app.js, engine.js, modules.js, reading.js |  |
| 20 | 🎈 | `obj_balloon.webp` | Транспорт и предметы | Воздушный шарик | P1 | 15 | app.js, drawing.js, engine.js, modules.js, reading.js |  |
| 21 | 🐝 | `ani_bee.webp` | Животные | Пчёлка | P1 | 14 | app.js, engine.js, modules.js, reading.js |  |
| 22 | 🌈 | `nat_rainbow.webp` | Природа и космос | Радуга | P1 | 14 | drawing.js, engine.js, modules.js, reading.js |  |
| 23 | 🚂 | `obj_train.webp` | Транспорт и предметы | Паровозик | P1 | 14 | drawing.js, engine.js, reading.js |  |
| 24 | 🍌 | `food_banana.webp` | Еда и плоды | Банан | P1 | 13 | app.js, engine.js, modules.js, reading.js |  |
| 25 | ☁ | `nat_cloud.webp` | Природа и космос | Облако | P1 | 13 | engine.js, modules.js, reading.js |  |
| 26 | ⛵ | `obj_boat.webp` | Транспорт и предметы | Кораблик | P1 | 13 | app.js, drawing.js, engine.js, reading.js |  |
| 27 | 🐦 | `ani_bird.webp` | Животные | Птичка | P1 | 12 | app.js, engine.js, modules.js, reading.js |  |
| 28 | 🐶 | `ani_dog.webp` | Животные | Собачка | P1 | 11 | app.js, engine.js, reading.js | Дубль по смыслу с 🐕 |
| 29 | 🐘 | `ani_elephant.webp` | Животные | Слон | P1 | 11 | app.js, engine.js |  |
| 30 | 🍯 | `food_honey.webp` | Еда и плоды | Горшочек мёда | P1 | 11 | app.js, engine.js, modules.js, reading.js |  |
| 31 | 🌳 | `nat_tree.webp` | Природа и космос | Дерево | P1 | 11 | app.js, engine.js, reading.js |  |
| 32 | 🚲 | `obj_bike.webp` | Транспорт и предметы | Велосипед | P1 | 11 | app.js, engine.js, modules.js |  |
| 33 | 📚 | `obj_books.webp` | Транспорт и предметы | Стопка книг | P1 | 11 | app.js, engine.js, modules.js, reading.js |  |
| 34 | 🐄 | `ani_cow.webp` | Животные | Корова | P1 | 10 | app.js, engine.js | Дубль по смыслу с 🐮 |
| 35 | 🧀 | `food_cheese.webp` | Еда и плоды | Сыр | P1 | 10 | app.js, engine.js, modules.js, reading.js |  |
| 36 | 🌻 | `nat_sunflower.webp` | Природа и космос | Подсолнух | P1 | 10 | app.js, engine.js, modules.js, reading.js |  |
| 37 | 🍋 | `food_lemon.webp` | Еда и плоды | Лимон | P1 | 9 | app.js, engine.js |  |
| 38 | 🍀 | `nat_clover.webp` | Природа и космос | Клевер / листик | P1 | 9 | app.js, engine.js |  |
| 39 | 🌹 | `nat_rose.webp` | Природа и космос | Роза | P1 | 9 | app.js, engine.js |  |
| 40 | ❄ | `nat_snowflake.webp` | Природа и космос | Снежинка | P1 | 9 | engine.js, modules.js, reading.js |  |
| 41 | 🚌 | `obj_bus.webp` | Транспорт и предметы | Автобус | P1 | 9 | app.js, engine.js |  |
| 42 | 🎩 | `obj_tophat.webp` | Транспорт и предметы | Шляпа / цилиндр | P1 | 9 | app.js, engine.js, modules.js, reading.js |  |
| 43 | ☂ | `obj_umbrella.webp` | Транспорт и предметы | Зонтик | P1 | 9 | app.js, engine.js, modules.js, reading.js | Дубль с ☔ |
| 44 | 🐔 | `ani_chicken.webp` | Животные | Курочка | P1 | 8 | app.js, engine.js, modules.js |  |
| 45 | 🐸 | `ani_frog.webp` | Животные | Лягушка | P1 | 8 | app.js, engine.js, reading.js |  |
| 46 | 🐐 | `ani_goat.webp` | Животные | Коза | P1 | 8 | app.js, engine.js |  |
| 47 | 🐺 | `ani_wolf.webp` | Животные | Волк | P1 | 8 | engine.js, modules.js |  |
| 48 | 🍪 | `food_cookie.webp` | Еда и плоды | Печенье | P1 | 8 | app.js, engine.js, modules.js, reading.js |  |
| 49 | 💧 | `nat_drop.webp` | Природа и космос | Капля воды | P1 | 8 | app.js, engine.js, reading.js |  |
| 50 | 🌷 | `nat_tulip.webp` | Природа и космос | Тюльпан | P1 | 8 | app.js, engine.js, modules.js |  |
| 51 | 🐣 | `ani_chick_egg.webp` | Животные | Цыплёнок в скорлупе | P1 | 7 | app.js, engine.js | Близко к 🐥 (можно сделать общим) |
| 52 | 🐭 | `ani_mouse.webp` | Животные | Мышка | P1 | 7 | app.js, engine.js, reading.js |  |
| 53 | 🍉 | `food_watermelon.webp` | Еда и плоды | Арбуз | P1 | 7 | engine.js, modules.js |  |
| 54 | 🌺 | `nat_hibiscus.webp` | Природа и космос | Красный цветок | P1 | 7 | app.js, engine.js, reading.js |  |
| 55 | ✏ | `obj_pencil.webp` | Транспорт и предметы | Карандаш | P1 | 7 | app.js, drawing.js, engine.js |  |
| 56 | 🐢 | `ani_turtle.webp` | Животные | Черепаха | P1 | 6 | app.js, engine.js, reading.js |  |
| 57 | 🥛 | `food_milk.webp` | Еда и плоды | Стакан молока | P1 | 6 | engine.js, reading.js |  |
| 58 | 🌰 | `food_nut.webp` | Еда и плоды | Орешек / каштан | P1 | 6 | app.js, engine.js |  |
| 59 | 🍲 | `food_soup.webp` | Еда и плоды | Суп | P1 | 6 | engine.js |  |
| 60 | 🌼 | `nat_daisy.webp` | Природа и космос | Ромашка | P1 | 6 | app.js, engine.js |  |
| 61 | 🌑 | `nat_moon_new.webp` | Природа и космос | Тёмная луна (узоры) | P1 | 6 | app.js, engine.js |  |
| 62 | ⛄ | `nat_snowman.webp` | Природа и космос | Снеговик | P1 | 6 | engine.js, modules.js, reading.js |  |
| 63 | 👩 | `ppl_mom.webp` | Люди и эмоции | Мама | P1 | 6 | app.js, engine.js | Очень заметна в «Собери слово: МАМА» |
| 64 | 🍞 | `food_bread.webp` | Еда и плоды | Хлеб / булка | P1 | 5 | app.js, engine.js, modules.js |  |
| 65 | 🧃 | `food_juice.webp` | Еда и плоды | Сок | P1 | 5 | app.js, engine.js |  |
| 66 | 🍂 | `nat_autumn_leaf.webp` | Природа и космос | Осенний лист | P1 | 5 | engine.js, modules.js |  |
| 67 | 🌕 | `nat_moon_full.webp` | Природа и космос | Полная луна | P1 | 5 | app.js, engine.js, modules.js |  |
| 68 | 🌧 | `nat_rain.webp` | Природа и космос | Дождик | P1 | 5 | app.js, engine.js, modules.js, reading.js |  |
| 69 | 📖 | `obj_book_open.webp` | Транспорт и предметы | Открытая книга | P1 | 5 | app.js, reading.js |  |
| 70 | 🪲 | `ani_beetle.webp` | Животные | Жук | P1 | 4 | engine.js |  |
| 71 | 🐥 | `ani_chick.webp` | Животные | Цыплёнок | P1 | 4 | app.js, engine.js | Близко к 🐣 |
| 72 | 👃 | `body_nose.webp` | Люди и эмоции | Нос (нейрогимнастика и чтение) | P1 | 4 | app.js, engine.js |  |
| 73 | 🍏 | `food_apple_green.webp` | Еда и плоды | Зелёное яблоко | P1 | 4 | app.js, engine.js |  |
| 74 | 🍦 | `food_icecream.webp` | Еда и плоды | Мороженое | P1 | 4 | engine.js, modules.js |  |
| 75 | 🏡 | `obj_house_garden.webp` | Транспорт и предметы | Домик с садом / ферма | P1 | 4 | drawing.js, modules.js, reading.js |  |
| 76 | 👟 | `obj_sneaker.webp` | Транспорт и предметы | Кроссовок | P1 | 4 | app.js, engine.js, modules.js |  |
| 77 | 🦩 | `ani_flamingo.webp` | Животные | Цапля / фламинго | P1 | 3 | app.js, engine.js | Зарядка на перерыве |
| 78 | 🪟 | `obj_window.webp` | Транспорт и предметы | Окно (взгляд вдаль) | P1 | 3 | app.js | Зарядка на перерыве |
| 79 | 👂 | `body_ear.webp` | Люди и эмоции | Ухо (нейрогимнастика) | P1 | 2 | app.js, engine.js |  |
| 80 | 💎 | `obj_gem.webp` | Космодром и Гардероб | Кристалл-самоцвет (пламя «Плазма») | P1 | 2 | modules.js, reading.js | Мастерская ракеты |
| 81 | 🎯 | `obj_target.webp` | Космодром и Гардероб | Мишень (нос ракеты / «Подтянем навык») | P1 | 2 | modules.js | Мастерская, Миссия дня |
| 82 | 👧 | `ppl_girl.webp` | Люди и эмоции | Девочка | P1 | 2 | app.js, engine.js |  |
| 83 | 🧠 | `body_brain.webp` | Космодром и Гардероб | Мозг (раздел «Умная зарядка») | P1 | 1 | modules.js | Бейдж раздела |
| 84 | 👁 | `body_eye.webp` | Люди и эмоции | Глазик (зарядка для глаз) | P1 | 1 | app.js | Зарядка на перерыве |
| 85 | 💥 | `nat_boom.webp` | Космодром и Гардероб | Вспышка (пламя «Супернова») | P1 | 1 | modules.js | Мастерская ракеты |
| 86 | 🌬 | `nat_wind.webp` | Природа и космос | Ветерок | P1 | 1 | app.js | Зарядка на перерыве |
| 87 | 📡 | `obj_antenna.webp` | Космодром и Гардероб | Антенна (нос ракеты) | P1 | 1 | modules.js | Мастерская ракеты |
| 88 | 🎓 | `obj_gradcap.webp` | Космодром и Гардероб | Шапочка выпускника (наряд «Умник») | P1 | 1 | modules.js | Гардероб |
| 89 | 🎧 | `obj_headphones.webp` | Космодром и Гардероб | Наушники (наряд) | P1 | 1 | modules.js | Гардероб |
| 90 | 🕶 | `obj_sunglasses.webp` | Космодром и Гардероб | Тёмные очки (наряд «Кибер-очки») | P1 | 1 | modules.js | Гардероб |
| 91 | 🧘 | `ppl_calm_pose.webp` | Люди и эмоции | Глубокий вдох / спокойствие | P1 | 1 | app.js | Зарядка на перерыве |
| 92 | 🕵 | `ppl_detective.webp` | Космодром и Гардероб | Сыщик (наряд) | P1 | 1 | modules.js | Гардероб |
| 93 | 🤠 | `ppl_explorer.webp` | Космодром и Гардероб | Исследователь в шлеме (наряд) | P1 | 1 | modules.js | Гардероб |
| 94 | 🦸 | `ppl_superhero.webp` | Космодром и Гардероб | Супергерой (наряд) | P1 | 1 | modules.js | Гардероб |
| 95 | 🔷 | `shp_diamond_blue.webp` | Космодром и Гардероб | Синий ромб (нос «Кристалл») | P1 | 1 | modules.js | Мастерская ракеты |
| 96 | 👑 | `obj_crown.webp` | Транспорт и предметы | Корона | P2 | 14 | app.js, drawing.js, engine.js, modules.js, paywall.js |  |
| 97 | 🐬 | `ani_dolphin.webp` | Животные | Дельфин | P2 | 8 | engine.js, modules.js, reading.js |  |
| 98 | 🔔 | `obj_bell.webp` | Транспорт и предметы | Колокольчик | P2 | 8 | app.js, engine.js, modules.js, reading.js |  |
| 99 | 🥁 | `obj_drum.webp` | Транспорт и предметы | Барабан | P2 | 8 | app.js, engine.js, modules.js, reading.js |  |
| 100 | 🐧 | `ani_penguin.webp` | Животные | Пингвин | P2 | 7 | engine.js, modules.js, reading.js |  |
| 101 | 🎁 | `obj_gift.webp` | Транспорт и предметы | Подарок | P2 | 7 | drawing.js, engine.js, reading.js |  |
| 102 | ✈ | `obj_plane.webp` | Транспорт и предметы | Самолёт | P2 | 7 | engine.js, modules.js, paywall.js, reading.js |  |
| 103 | 🦀 | `ani_crab.webp` | Животные | Краб | P2 | 6 | engine.js, modules.js |  |
| 104 | 🐴 | `ani_horse.webp` | Животные | Лошадка | P2 | 6 | engine.js, modules.js |  |
| 105 | 🐳 | `ani_whale_cute.webp` | Животные | Кит с фонтанчиком | P2 | 6 | engine.js, modules.js | Можно объединить с ani_whale |
| 106 | 🌿 | `nat_leaf.webp` | Природа и космос | Веточка зелени | P2 | 6 | engine.js, reading.js |  |
| 107 | 🔑 | `obj_key.webp` | Транспорт и предметы | Ключ | P2 | 6 | engine.js, modules.js, reading.js |  |
| 108 | 🐙 | `ani_octopus.webp` | Животные | Осьминог | P2 | 5 | engine.js, modules.js |  |
| 109 | 🐷 | `ani_pig.webp` | Животные | Поросёнок | P2 | 5 | app.js, engine.js, modules.js |  |
| 110 | 🦭 | `ani_seal.webp` | Животные | Тюлень | P2 | 5 | engine.js, modules.js |  |
| 111 | 🐿 | `ani_squirrel.webp` | Животные | Белка | P2 | 5 | engine.js, reading.js |  |
| 112 | 🍇 | `food_grapes.webp` | Еда и плоды | Виноград | P2 | 5 | app.js, engine.js, modules.js |  |
| 113 | 🪨 | `nat_rock.webp` | Природа и космос | Камень | P2 | 5 | engine.js, modules.js |  |
| 114 | 🧣 | `obj_scarf.webp` | Транспорт и предметы | Шарф | P2 | 5 | engine.js, modules.js, reading.js |  |
| 115 | 🐑 | `ani_sheep.webp` | Животные | Овечка | P2 | 4 | engine.js, modules.js |  |
| 116 | 👀 | `body_eyes.webp` | Люди и эмоции | Глаза | P2 | 4 | app.js, engine.js, reading.js |  |
| 117 | 🧁 | `food_cupcake.webp` | Еда и плоды | Кекс | P2 | 4 | engine.js, modules.js |  |
| 118 | 🍵 | `food_tea.webp` | Еда и плоды | Чашка чая | P2 | 4 | engine.js, reading.js |  |
| 119 | 🍅 | `food_tomato.webp` | Еда и плоды | Помидор | P2 | 4 | engine.js, modules.js |  |
| 120 | 🧊 | `nat_ice.webp` | Природа и космос | Льдинка | P2 | 4 | engine.js, modules.js, reading.js |  |
| 121 | 🌓 | `nat_moon_half.webp` | Природа и космос | Полумесяц (узоры) | P2 | 4 | app.js, engine.js |  |
| 122 | ⛰ | `nat_mountain.webp` | Природа и космос | Гора | P2 | 4 | app.js, engine.js, reading.js |  |
| 123 | 🪐 | `nat_saturn.webp` | Природа и космос | Сатурн | P2 | 4 | drawing.js, engine.js, modules.js |  |
| 124 | 🌱 | `nat_sprout.webp` | Природа и космос | Росток | P2 | 4 | modules.js, reading.js |  |
| 125 | 🌟 | `nat_star_glow.webp` | Природа и космос | Сияющая звезда | P2 | 4 | drawing.js, engine.js, modules.js | Можно объединить с nat_star |
| 126 | 🏀 | `obj_basketball.webp` | Транспорт и предметы | Баскетбольный мяч | P2 | 4 | engine.js |  |
| 127 | 🏖 | `obj_beach.webp` | Транспорт и предметы | Пляж (лето) | P2 | 4 | modules.js, reading.js |  |
| 128 | 🥾 | `obj_boot.webp` | Транспорт и предметы | Ботинок | P2 | 4 | app.js, engine.js |  |
| 129 | 🧥 | `obj_coat.webp` | Транспорт и предметы | Шуба / пальто | P2 | 4 | app.js, engine.js |  |
| 130 | 🧩 | `obj_puzzle.webp` | Транспорт и предметы | Пазл | P2 | 4 | app.js, engine.js, modules.js |  |
| 131 | 😴 | `ppl_sleep.webp` | Люди и эмоции | Спит | P2 | 4 | app.js, engine.js, reading.js |  |
| 132 | 🐕 | `ani_dog_full.webp` | Животные | Собака (в рост) | P2 | 3 | app.js, engine.js | Можно использовать ani_dog |
| 133 | 🦅 | `ani_eagle.webp` | Животные | Орёл | P2 | 3 | engine.js, modules.js |  |
| 134 | 🐻‍❄ | `ani_polar_bear.webp` | Животные | Белый медведь | P2 | 3 | modules.js, reading.js | Отдельно от бурого Мишутки |
| 135 | 🐯 | `ani_tiger.webp` | Животные | Тигр | P2 | 3 | engine.js |  |
| 136 | 🐠 | `ani_tropfish.webp` | Животные | Тропическая рыбка | P2 | 3 | engine.js, modules.js |  |
| 137 | 🐋 | `ani_whale.webp` | Животные | Кит | P2 | 3 | engine.js | Дубль с 🐳 |
| 138 | 🥒 | `food_cucumber.webp` | Еда и плоды | Огурец | P2 | 3 | engine.js, modules.js |  |
| 139 | 🧅 | `food_onion.webp` | Еда и плоды | Лук | P2 | 3 | engine.js |  |
| 140 | 🌶 | `food_pepper.webp` | Еда и плоды | Перец | P2 | 3 | engine.js |  |
| 141 | 🥣 | `food_porridge.webp` | Еда и плоды | Миска каши | P2 | 3 | engine.js, reading.js |  |
| 142 | 🔥 | `nat_fire.webp` | Природа и космос | Огонёк / костёр | P2 | 3 | modules.js, reading.js |  |
| 143 | 🌌 | `nat_galaxy.webp` | Природа и космос | Галактика | P2 | 3 | modules.js, reading.js |  |
| 144 | 🍁 | `nat_maple_leaf.webp` | Природа и космос | Кленовый лист | P2 | 3 | engine.js, modules.js |  |
| 145 | 🐚 | `nat_shell.webp` | Природа и космос | Ракушка | P2 | 3 | app.js, engine.js, reading.js |  |
| 146 | 🌉 | `obj_bridge.webp` | Транспорт и предметы | Мост | P2 | 3 | engine.js, reading.js |  |
| 147 | 🧢 | `obj_cap.webp` | Транспорт и предметы | Кепка | P2 | 3 | engine.js, modules.js |  |
| 148 | 🧤 | `obj_gloves.webp` | Транспорт и предметы | Варежки | P2 | 3 | engine.js, modules.js, reading.js |  |
| 149 | 🛷 | `obj_sled.webp` | Транспорт и предметы | Санки | P2 | 3 | engine.js, modules.js, reading.js |  |
| 150 | 🧦 | `obj_socks.webp` | Транспорт и предметы | Носки | P2 | 3 | app.js, engine.js |  |
| 151 | 🐛 | `ani_caterpillar.webp` | Животные | Гусеница | P2 | 2 | engine.js |  |
| 152 | 🐮 | `ani_cow_face.webp` | Животные | Корова (мордочка) | P2 | 2 | engine.js, modules.js | Можно использовать ani_cow |
| 153 | 🦕 | `ani_dino.webp` | Животные | Динозавр (наклейка) | P2 | 2 | drawing.js, engine.js |  |
| 154 | 🦒 | `ani_giraffe.webp` | Животные | Жираф | P2 | 2 | app.js, engine.js |  |
| 155 | 🐓 | `ani_rooster.webp` | Животные | Петух | P2 | 2 | engine.js |  |
| 156 | 🦵 | `body_leg.webp` | Люди и эмоции | Нога / шаг (зарядка) | P2 | 2 | app.js |  |
| 157 | 🫐 | `food_blueberry.webp` | Еда и плоды | Черника / голубика | P2 | 2 | app.js, engine.js |  |
| 158 | 🍳 | `food_egg.webp` | Еда и плоды | Яичница | P2 | 2 | app.js, engine.js |  |
| 159 | ☄ | `nat_comet.webp` | Природа и космос | Комета | P2 | 2 | drawing.js, engine.js |  |
| 160 | 🌗 | `nat_moon_half2.webp` | Природа и космос | Убывающая луна | P2 | 2 | app.js, engine.js |  |
| 161 | 🧺 | `obj_basket.webp` | Транспорт и предметы | Корзинка | P2 | 2 | engine.js, reading.js |  |
| 162 | 🪑 | `obj_chair.webp` | Транспорт и предметы | Стул | P2 | 2 | engine.js, modules.js |  |
| 163 | 🔍 | `obj_loupe.webp` | Транспорт и предметы | Лупа сыщика | P2 | 2 | reading.js |  |
| 164 | 🐾 | `obj_paws.webp` | Транспорт и предметы | Следы лапок | P2 | 2 | engine.js, reading.js |  |
| 165 | 🍽 | `obj_plate.webp` | Транспорт и предметы | Тарелка и приборы | P2 | 2 | app.js, engine.js |  |
| 166 | 🛣 | `obj_road.webp` | Транспорт и предметы | Дорога | P2 | 2 | app.js, engine.js |  |
| 167 | 🫖 | `obj_teapot.webp` | Транспорт и предметы | Чайник | P2 | 2 | engine.js |  |
| 168 | 🧸 | `obj_teddy.webp` | Транспорт и предметы | Плюшевый мишка | P2 | 2 | engine.js, modules.js |  |
| 169 | 🚿 | `obj_watering.webp` | Транспорт и предметы | Полив / душ (сказка) | P2 | 2 | engine.js, reading.js |  |
| 170 | 🧑‍🚀 | `ppl_astronaut.webp` | Люди и эмоции | Космонавт | P2 | 2 | drawing.js, modules.js |  |
| 171 | 🏃 | `ppl_run.webp` | Люди и эмоции | Бежит (действие) | P2 | 2 | app.js, engine.js |  |
| 172 | 🐌 | `ani_snail.webp` | Животные | Улитка | P2 | 1 | app.js |  |
| 173 | 😂 | `emo_joke.webp` | Люди и эмоции | Небылица / смешно | P2 | 1 | reading.js | Кнопка в «Правда или небылица» |
| 174 | 👍 | `emo_yes.webp` | Люди и эмоции | Правда (палец вверх) | P2 | 1 | reading.js | Кнопка в «Правда или небылица» |
| 175 | 🎃 | `nat_pumpkin.webp` | Природа и космос | Тыква | P2 | 1 | modules.js |  |
| 176 | 🌨 | `nat_snowcloud.webp` | Природа и космос | Снегопад | P2 | 1 | modules.js |  |
| 177 | 🎄 | `nat_xmas_tree.webp` | Природа и космос | Новогодняя ёлка | P2 | 1 | modules.js |  |
| 178 | 🎀 | `obj_bow.webp` | Транспорт и предметы | Бантик | P2 | 1 | modules.js |  |
| 179 | 🚩 | `obj_flag.webp` | Транспорт и предметы | Флаг на Луне | P2 | 1 | reading.js |  |
| 180 | 👓 | `obj_glasses.webp` | Транспорт и предметы | Очки | P2 | 1 | modules.js |  |
| 181 | 🔨 | `obj_hammer.webp` | Транспорт и предметы | Молоток | P2 | 1 | modules.js |  |
| 182 | 📐 | `obj_ruler.webp` | Транспорт и предметы | Линейка / угольник | P2 | 1 | engine.js |  |
| 183 | 🛰 | `obj_satellite.webp` | Транспорт и предметы | Спутник | P2 | 1 | modules.js |  |
| 184 | 🎿 | `obj_ski.webp` | Транспорт и предметы | Лыжи | P2 | 1 | modules.js |  |
| 185 | 🧼 | `obj_soap.webp` | Транспорт и предметы | Мыло | P2 | 1 | engine.js |  |
| 186 | ☔ | `obj_umbrella_rain.webp` | Транспорт и предметы | Зонт под дождём | P2 | 1 | modules.js |  |
| 187 | 🏊 | `ppl_swim.webp` | Люди и эмоции | Плавание (лето) | P2 | 1 | modules.js |  |
| 188 | 🧙 | `ppl_wizard.webp` | Люди и эмоции | Волшебник (наряд) | P2 | 1 | modules.js |  |
| 189 | 😊 | `emo_smile.webp` | Люди и эмоции | Улыбка | P3 | 3 | app.js, reading.js |  |
| 190 | 🙂 | `emo_calm.webp` | Люди и эмоции | Спокойное лицо | P3 | 2 | drawing.js, modules.js |  |
| 191 | 🤝 | `emo_friends.webp` | Люди и эмоции | Дружба / рукопожатие | P3 | 2 | reading.js |  |
| 192 | 😄 | `emo_happy.webp` | Люди и эмоции | Радость (сказки) | P3 | 2 | reading.js |  |
| 193 | 🙆 | `emo_stretch.webp` | Люди и эмоции | Потягушки (зарядка) | P3 | 2 | app.js |  |
| 194 | 😲 | `emo_wow.webp` | Люди и эмоции | Удивление (сказки) | P3 | 2 | reading.js |  |
| 195 | 😋 | `emo_yummy.webp` | Люди и эмоции | Вкусно (сказки) | P3 | 2 | reading.js |  |
| 196 | 💤 | `ppl_zzz.webp` | Люди и эмоции | Сон (Zzz) | P3 | 2 | engine.js, reading.js |  |
| 197 | 😮 | `emo_oh.webp` | Люди и эмоции | Ой! (гласная О) | P3 | 1 | app.js |  |
| 198 | 😅 | `emo_oops.webp` | Люди и эмоции | Смущение (сказки) | P3 | 1 | reading.js |  |
| 199 | 😌 | `emo_relax.webp` | Люди и эмоции | Отдых (зарядка) | P3 | 1 | app.js |  |
| 200 | 🥱 | `emo_yawn.webp` | Люди и эмоции | Зевок (зарядка) | P3 | 1 | app.js |  |

## Жесты рук для нейрогимнастики (глянцевый inline 3D-SVG) (14 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | ✊ | `hand_fist` | Жесты нейрогимнастики | Кулак | SVG | 6 | app.js | Глянцевый 3D-SVG — точная анатомия пальцев! |
| 2 | 🖐 | `hand_open` | Жесты нейрогимнастики | Раскрытая ладошка («Фонарики») | SVG | 3 | app.js |  |
| 3 | 🤚 | `hand_edge` | Жесты нейрогимнастики | Ребро ладони | SVG | 2 | app.js | Упражнение «Кулак-ребро-ладонь» |
| 4 | ✋ | `hand_palm` | Жесты нейрогимнастики | Ладонь | SVG | 2 | app.js, modules.js | Упражнение «Кулак-ребро-ладонь» |
| 5 | 👌 | `hand_ring` | Жесты нейрогимнастики | Колечко | SVG | 2 | app.js |  |
| 6 | 🙌 | `hand_two` | Жесты нейрогимнастики | Две руки вверх | SVG | 2 | app.js |  |
| 7 | ✌ | `hand_bunny` | Жесты нейрогимнастики | Зайчик (два пальца) | SVG | 1 | app.js | Упражнение «Зайчик-коза-вилка» |
| 8 | 👏 | `hand_clap` | Жесты нейрогимнастики | Хлопок в ладоши | SVG | 1 | app.js | Хлопаем слоги и зарядка |
| 9 | 🖖 | `hand_fork` | Жесты нейрогимнастики | Вилка | SVG | 1 | app.js | Упражнение «Зайчик-коза-вилка» |
| 10 | 🤘 | `hand_goat` | Жесты нейрогимнастики | Коза (рожки) | SVG | 1 | app.js | Упражнение «Зайчик-коза-вилка» |
| 11 | 🤲 | `hand_palms_up` | Жесты нейрогимнастики | Тёплые ладошки | SVG | 1 | app.js | Зарядка для глаз на перерыве |
| 12 | 🤌 | `hand_pinch` | Жесты нейрогимнастики | Щепотка | SVG | 1 | app.js |  |
| 13 | 👆 | `hand_point` | Жесты нейрогимнастики | Указательный палец | SVG | 1 | app.js |  |
| 14 | 🤏 | `hand_small` | Жесты нейрогимнастики | Маленькое колечко | SVG | 1 | app.js |  |

## Цвета и геометрические фигуры (чистый inline 3D-SVG) (9 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | 🟡 | `shp_circle_yellow` | Цвета и фигуры | Жёлтый круг | SVG | 16 | app.js, drawing.js, engine.js | Не путать с Колобком! Делать чистым SVG |
| 2 | 🔴 | `shp_circle_red` | Цвета и фигуры | Красный круг | SVG | 12 | app.js, engine.js, modules.js | Чистый SVG |
| 3 | 🔺 | `shp_triangle_red` | Цвета и фигуры | Красный треугольник | SVG | 8 | app.js, engine.js, modules.js | Чистый SVG |
| 4 | 🔵 | `shp_circle_blue` | Цвета и фигуры | Синий круг | SVG | 7 | app.js, engine.js | Чистый SVG |
| 5 | 🟢 | `shp_circle_green` | Цвета и фигуры | Зелёный круг | SVG | 7 | app.js, engine.js | Чистый SVG |
| 6 | 🟦 | `shp_square_blue` | Цвета и фигуры | Синий квадрат | SVG | 7 | app.js, engine.js | Чистый SVG |
| 7 | ❤ | `shp_heart_red` | Цвета и фигуры | Красное сердечко | SVG | 2 | app.js, drawing.js | Чистый SVG |
| 8 | ⭕ | `shp_ring` | Цвета и фигуры | Кольцо / круг | SVG | 2 | app.js, modules.js | Чистый SVG |
| 9 | 💛 | `shp_heart_yellow` | Цвета и фигуры | Жёлтое сердечко | SVG | 1 | drawing.js | Чистый SVG |

## Служебные UI-иконки интерфейса (единый inline 3D-SVG пак) (48 шт.)

| № | Эмодзи | Asset ID (файл) | Подкатегория | Название | Приоритет | Вхожд. | Файлы | Примечание |
|---:|:---:|---|---|---|:---:|---:|---|---|
| 1 | ✨ | `ui_sparkles` | UI-иконки | Искры / наклейки | SVG | 25 | app.js, drawing.js, engine.js, modules.js, paywall.js, reading.js | Док и эффекты |
| 2 | ⚡ | `ui_bolt` | UI-иконки | Топливо / молния | SVG | 13 | app.js, engine.js, modules.js | Космодром и тренировки |
| 3 | 🎵 | `ui_music` | UI-иконки | Музыка / нота | SVG | 9 | app.js, engine.js, modules.js, reading.js |  |
| 4 | 💾 | `ui_save` | UI-иконки | Сохранить | SVG | 9 | app.js, drawing.js |  |
| 5 | 🏆 | `ui_trophy` | UI-иконки | Кубок / рекорд | SVG | 9 | app.js, engine.js, modules.js, reading.js |  |
| 6 | 🔒 | `ui_lock` | UI-иконки | Закрыто / замок | SVG | 7 | app.js, modules.js, paywall.js |  |
| 7 | 🎉 | `ui_party` | UI-иконки | Праздник / салют | SVG | 7 | drawing.js, modules.js, paywall.js, reading.js |  |
| 8 | 🖌 | `ui_brush` | UI-иконки | Кисть | SVG | 6 | drawing.js, reading.js | Мастерская художника |
| 9 | 🖼 | `ui_gallery` | UI-иконки | Галерея | SVG | 6 | drawing.js, reading.js | Мастерская художника |
| 10 | 🗑 | `ui_trash` | UI-иконки | Удалить / корзина | SVG | 6 | app.js, drawing.js |  |
| 11 | 🗺 | `ui_map` | UI-иконки | Миссия дня / карта | SVG | 5 | app.js, reading.js | Кнопка на Главной |
| 12 | 🎨 | `ui_palette` | UI-иконки | Мастерская / палитра | SVG | 5 | app.js, modules.js, reading.js | Кнопка на Главной |
| 13 | ↩ | `ui_undo` | UI-иконки | Отменить шаг | SVG | 5 | drawing.js | Мастерская художника |
| 14 | 🔓 | `ui_unlock` | UI-иконки | Открыто | SVG | 5 | modules.js, paywall.js, reading.js |  |
| 15 | 🔢 | `ui_123` | UI-иконки | Цифры / счёт | SVG | 3 | app.js, modules.js, reading.js |  |
| 16 | ✅ | `ui_check` | UI-иконки | Готово / галочка | SVG | 3 | app.js, modules.js, paywall.js |  |
| 17 | 🖍 | `ui_crayon` | UI-иконки | Раскраски / мелок | SVG | 3 | app.js, drawing.js | Кнопка на Главной |
| 18 | ⬇ | `ui_down` | UI-иконки | Стрелка вниз / скачать | SVG | 3 | app.js, drawing.js, modules.js |  |
| 19 | 🏁 | `ui_finish` | UI-иконки | Финиш | SVG | 3 | app.js, modules.js |  |
| 20 | 1⃣ | `ui_num_1` | Цифры | Цифра 1 | SVG | 3 | app.js | Узоры PUZZ[7] |
| 21 | ▶ | `ui_play` | UI-иконки | Старт / воспроизвести | SVG | 3 | app.js, modules.js |  |
| 22 | 🌍 | `ui_world` | UI-иконки | Окружающий мир | SVG | 3 | app.js, modules.js, reading.js |  |
| 23 | 🔤 | `ui_abc` | UI-иконки | Буквы / алфавит | SVG | 2 | app.js, reading.js |  |
| 24 | ⏳ | `ui_hourglass` | UI-иконки | Таймер перерыва | SVG | 2 | app.js |  |
| 25 | ♾ | `ui_infinity` | UI-иконки | Бесконечность / восьмёрка | SVG | 2 | app.js |  |
| 26 | 2⃣ | `ui_num_2` | Цифры | Цифра 2 | SVG | 2 | app.js | Узоры PUZZ[7] |
| 27 | 3⃣ | `ui_num_3` | Цифры | Цифра 3 | SVG | 2 | app.js | Узоры PUZZ[7] |
| 28 | ❓ | `ui_question` | UI-иконки | Вопрос | SVG | 2 | reading.js |  |
| 29 | 🔄 | `ui_refresh` | UI-иконки | Другая зарядка / обновить | SVG | 2 | app.js | Экран перерыва |
| 30 | ⬆ | `ui_up` | UI-иконки | Стрелка вверх | SVG | 2 | app.js, modules.js |  |
| 31 | 💬 | `ui_bubble` | UI-иконки | Реплика / фраза | SVG | 1 | reading.js |  |
| 32 | 🪣 | `ui_bucket` | UI-иконки | Заливка | SVG | 1 | drawing.js | Раскраски |
| 33 | 📋 | `ui_clipboard` | UI-иконки | Копировать код | SVG | 1 | modules.js |  |
| 34 | 🎲 | `ui_dice` | UI-иконки | Новые задания / кубик | SVG | 1 | app.js |  |
| 35 | 🧽 | `ui_eraser` | UI-иконки | Ластик | SVG | 1 | drawing.js | Мастерская художника |
| 36 | 📤 | `ui_export` | UI-иконки | Экспорт JSON | SVG | 1 | modules.js |  |
| 37 | 👨‍👩‍👧‍👦 | `ui_family` | Профили | Семья (профили) | SVG | 1 | paywall.js | paywall.js |
| 38 | 📥 | `ui_import` | UI-иконки | Импорт профиля | SVG | 1 | modules.js |  |
| 39 | ⬅ | `ui_left` | UI-иконки | Стрелка влево | SVG | 1 | app.js |  |
| 40 | ➖ | `ui_minus` | UI-иконки | Уменьшить | SVG | 1 | modules.js |  |
| 41 | 4⃣ | `ui_num_4` | Цифры | Цифра 4 | SVG | 1 | app.js | Узоры PUZZ[7] |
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
| 1 | 🐻 | `hero_bear` | Герои | Мишутка (уже SVG) | Готово | 34 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic (кроме 🐻‍❄️) |
| 2 | 🦊 | `hero_fox` | Герои | Лисичка (уже SVG) | Готово | 28 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic |
| 3 | 🐰 | `hero_bunny` | Герои | Зайка (уже SVG) | Готово | 24 | app.js, engine.js, reading.js | Заменяется в renderPic |
| 4 | 🦉 | `hero_owl` | Герои | Совушка (уже SVG) | Готово | 21 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic |
| 5 | 🦔 | `hero_hedgehog` | Герои | Ёжик (уже SVG) | Готово | 19 | app.js, engine.js, modules.js, reading.js | Заменяется в renderPic |
| 6 | 🐇 | `hero_bunny_alt` | Герои | Зайка-силуэт (уже SVG) | Готово | 3 | app.js, engine.js | Заменяется в renderPic |

