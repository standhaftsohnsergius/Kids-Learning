# Kids-Learning («Школа Колобка») — Web (PWA) и Android

Единый проект детской обучающей игры для **3–8 лет**: **7 разделов**, **39 игровых механик**, 6-уровневая адаптивная «Умная лестница», локальные профили детей, прогноз возраста, **Мастерская с раскрасками и 26 наклейками**, **Космодром с 7 категориями кастомизации**, **Гардероб героя (15 образов)**, **Миссия дня ×1,5**, **Книжная полка (6 сказок)**, **Карта букв (33 буквы)**, **студийный 3D-арт-пак (277 ассетов)** и **3 встроенных офлайн HD-голоса**.

- **Web / PWA:** https://standhaftsohnsergius.github.io/Kids-Learning/ — работает в браузере, устанавливается на главный экран и кэшируется офлайн через Service Worker (`sw.js`).
- **Android:** `app/` — лёгкая WebView-обёртка `org.kolobok.school` без внешних зависимостей (`SharedPreferences` для профилей и прогресса, нативный `MediaPlayer` для встроенных HD-голосов и fallback на системный TTS, отступы Android 15, портрет и альбом на телефонах и планшетах).

Текущая версия: [`VERSION`](VERSION) (`1.16.0`, `versionCode 34`). История версий — в [`CHANGELOG.md`](CHANGELOG.md), правила версионирования и релизов — в [`AGENTS.md`](AGENTS.md), методическое описание и скриншоты — в [`docs/ОПИСАНИЕ.md`](docs/ОПИСАНИЕ.md).

## Структура

```text
├── VERSION                  # Единый источник VERSION_CODE и VERSION_NAME (SemVer X.Y.Z)
├── CHANGELOG.md             # История релизов по SemVer
├── AGENTS.md                # Правила разработки, проверок и релизов
├── tools/
│   ├── build_voices.py      # Генератор встроенных офлайн-голосов (Silero TTS v4 + ffmpeg)
│   ├── art_svg_pack.js      # Источник 71 глянцевого 3D inline-SVG (фигуры, UI, жесты)
│   ├── export_emoji_spec.js # Сканер эмодзи и генератор web/art.js + docs/EMOJI_ART_SPEC.md
│   ├── generate_art_pack.py # Описания и группы спрайт-листов для 3D-арт-пака
│   └── process_art_pack.py  # Нарезка, удаление фона, валидация WebP и контакт-листы
├── web/                     # Единый исходник для веба и Android WebView
│   ├── index.html
│   ├── styles.css
│   ├── art.js               # Реестр 271 ассета KBArt (71 SVG + 200 WebP) и replaceInString()
│   ├── art/                 # 200 прозрачных WebP 192×192 в стиле «Игровой 3D»
│   ├── engine.js            # Адаптивный движок, возрастные группы, генератор уровней
│   ├── reading.js           # Карта букв (33), Книжная полка (6 сказок), игры на чтение
│   ├── drawing.js           # Мастерская, Раскраски, «Дорисуй картинку», 26 наклеек
│   ├── modules.js           # Космодром (7 категорий), Гардероб (15), Миссия дня ×1,5, Музыка и Мир
│   ├── paywall.js           # Родительский барьер KBGate и опциональный режим «Плюс» (по умолч. выкл)
│   ├── music.js             # Классическая фоновая музыка (Web Audio, офлайн)
│   ├── voices.js            # Плеер встроенных HD-голосов и шаблонов фраз
│   ├── voices-data.js       # Карта таймингов аудио-спрайтов
│   ├── audio/               # Офлайн CBR MP3-спрайты (Ксения, Евгений, Голоса героев)
│   ├── app.js               # Экраны, профили, авто-тропинка уровней, перерыв, настройки
│   ├── sw.js                # Offline Service Worker для PWA (Range 206 для MP3, cache-first WebP)
│   ├── manifest.json
│   ├── icon.svg
│   └── fonts/               # Встроенный шрифт Nunito (кириллица + латиница, OFL)
├── app/                     # Android-оболочка org.kolobok.school
│   ├── build.gradle         # Читает ../VERSION и ../web
│   └── src/main/
├── build.sh                 # Автономная сборка APK без Gradle и сети (webp Stored)
├── docs/                    # Описание проекта, спецификация арт-пака и скриншоты
└── .github/workflows/       # Сборка APK, релизы на тегах v* и деплой GitHub Pages
```

## Локальный запуск веб-версии

```bash
python3 -m http.server 8080 --directory web
```

Откройте `http://localhost:8080/`. Профили, прогресс и настройки в браузере сохраняются локально в `localStorage`.

## Сборка Android APK

### Тестовая сборка (без секретов)

```bash
bash build.sh --debug    # -> build/kolobok.apk (временный debug-ключ)
```

### Релизная сборка (тем же ключом, что и v1.2.0)

Параметры подписи лежат **вне репозитория**: `~/.secrets/kolobok.env` (права `600`). `build.sh` читает их из окружения и падает, если переменных нет. Keystore `kolobok.keystore` в git не попадает.

```bash
bash build.sh            # -> build/kolobok.apk
```

Скрипт автоматически находит JDK 17+ и Android SDK (`ANDROID_HOME`, `/opt/android-sdk` или `~/.local/toolchain/sdk`), выбирает `build-tools` 35.0.0 / 34.0.0, проверяет подпись и выводит `sha256` и размер APK.

### Сборка в Android Studio / Gradle

Откройте корень репозитория (с `settings.gradle`) в Android Studio и выполните `gradle :app:assembleDebug` (нужны Android SDK Platform 35 и JDK 17). `app/build.gradle` подключает папку `web/` напрямую через `assets.srcDirs`, без дублирования файлов.

## GitHub Actions и релизы

- **Сборка APK (`.github/workflows/android-apk.yml`)**: собирает `build/kolobok.apk` на каждый push/PR в `main` и тег `v*` (на тегах прикладывает APK к GitHub Release). Без секретов подписи (`KOLOBOK_KEYSTORE_B64`, `KOLOBOK_KS_PASS`, `KOLOBOK_KEY_PASS`) автоматически собирает debug-APK (`bash build.sh --debug`).
- **Веб-версия (`.github/workflows/pages.yml`)**: автоматически публикует `web/` на [GitHub Pages](https://standhaftsohnsergius.github.io/Kids-Learning/) при каждом обновлении `main`.
- **Версионирование**: строгий SemVer `X.Y.Z`, синхронный с `VERSION`, `web/sw.js` и `CHANGELOG.md`, и теги `vX.Y.Z` с описаниями на русском (подробнее — в [`AGENTS.md`](AGENTS.md)).

## Последние релизы

Подробный список изменений для каждой версии ведётся в [`CHANGELOG.md`](CHANGELOG.md) и в разделе [GitHub Releases](https://github.com/standhaftsohnsergius/Kids-Learning/releases).

- `v1.16.0` (`versionCode 34`) — студийный арт-пак «Игровой 3D» (**277 уникальных иконок**: 200 WebP + 71 SVG + 6 героев) и полная QA-чистка перед релизом (чтение, математика, музыка, мир, рисование, озвучка, Service Worker, тексты и родители).
- `v1.15.5` (`versionCode 33`) — Космодром с 7 категориями (35 дизайнов), Гардероб с открытием за прохождения разделов (15 образов), Миссия дня с подбором слабых тем и звёздами ×1,5, перенос 26 наклеек в Мастерскую, волна 2 голосов героев.
- `v1.15.4` (`versionCode 32`) — мобильная адаптация всех экранов Мастерской и раскрасок.
- `v1.15.3` (`versionCode 31`) — все игровые модули всегда включены, волна 1 голосов героев.
- `v1.15.2` (`versionCode 30`) — кнопка музыки на каждой странице, сохранение масштаба рисунка при повороте экрана, отключение подписки по умолчанию.
- `v1.15.1` (`versionCode 29`) — автосохранение сессий и рисунков при срабатывании перерыва.
- `v1.6.0` (`versionCode 7`) — профили детей с говорящей русской клавиатурой, прогноз возраста и динамическая сложность.
- `v1.5.0` (`versionCode 6`) — раздел «Счёт и математика» с Ёжиком и тропинка уровней.
- `v1.4.0` (`versionCode 5`) — редизайн «Игровой 3D».
- `v1.3.0` (`versionCode 4`) — единая база Web (PWA) + Android `org.kolobok.school`.
- `v1.2.0` — исходный подписанный APK (`kolobok-1.2.apk`, sha256 `4a6db65405f7c1a4f366e4f0c67be57443551486d72d2b3db4270bb059a64d9d`, 49 869 байт).
