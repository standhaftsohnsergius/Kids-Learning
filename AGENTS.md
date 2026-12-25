# Kids-Learning («Школа Колобка») — инструкции для агентов и контрибьюторов

## О проекте
- **Репозиторий:** `standhaftsohnsergius/Kids-Learning`
- **Живой сайт (Web / PWA):** https://standhaftsohnsergius.github.io/Kids-Learning/
- **Android-пакет:** `org.kolobok.school` (WebView-обёртка над `web/`, без внешних зависимостей)
- **Детское название внутри приложения:** «Школа Колобка» (для детей 3–8 лет)
- **Стиль UI:** «Игровой 3D» (Вариант 2 — точечный холст `#F4F8FF`, объёмные 3D-карточки и кнопки, глянцевые SVG-маскоты, высокий контраст на жёлтых карточках)

## Ключевые файлы
- `VERSION` — единый источник `VERSION_CODE` (целое число, растёт с каждым релизом) и `VERSION_NAME` (строгий SemVer `X.Y.Z`).
- `CHANGELOG.md` — история версий в формате `Keep a Changelog` / SemVer (как в `Garden-Book`).
- `web/index.html` — точка входа (подключает `engine.js`, затем `app.js`).
- `web/engine.js` — классический браузерный скрипт `window.KBEngine` (возрастные группы `3–4`/`5–6`/`7–8`, говорящая русская клавиатура, метаданные 54 занятий, умный старт, Elo-навык, прогнозируемый возраст, адаптация и процедурный генератор уровней/маршрутов).
- `web/music.js` — классический браузерный скрипт `window.KBMusic` (офлайн Web Audio синтез шкатулки/челесты: Моцарт KV 545, KV 265, Чайковский «Танец феи Драже», Брамс «Колыбельная», автоприглушение под голос).
- `web/app.js` — экраны, навигация, локальные профили, тропинка уровней (Вариант А: Гибрид / Вариант Б: Авто-путь), все игровые раннеры, экран «Для взрослых».
- `web/styles.css` — вся тема «Игровой 3D» и адаптив от `390×844` до десктопа.
- `web/sw.js` — офлайн Service Worker для PWA (`CACHE = 'kolobok-vX.Y.Z'`).
- `app/src/main/java/org/kolobok/school/MainActivity.java` — мост `AndroidApp` (`SharedPreferences`, русский TTS, `WindowInsets`).
- `build.sh` — автономная сборка APK (`bash build.sh --debug` без секретов; релизная подпись только через секреты вне git).

## Жёсткие ограничения
1. **Без ES-модулей (`type="module"`)** в `web/`: `MainActivity.java` открывает `file:///android_asset/index.html` с `setAllowFileAccess(false)` и `setBlockNetworkLoads(true)`.
2. **Никаких секретов и `*.keystore` в git.** Релизную подпись не трогать без явного запроса пользователя.
3. **Не ломать контракты `RUN[L.type]`** при расширении генератора в `web/engine.js`.
4. **Не переименовывать `applicationId` `org.kolobok.school`** (иначе Android не обновит старые установки).

## Регламент версионирования и релизов (как в Garden-Book)
1. **Семантическое версионирование (`SemVer` `X.Y.Z`)**:
   - `PATCH` (`1.6.1`) — исправления багов, аудиты, мелкие правки UI.
   - `MINOR` (`1.7.0`) — новые разделы, механики, улучшения.
   - `MAJOR` (`2.0.0`) — крупная переработка архитектуры или несовместимое изменение данных.
2. **Синхронизация 4 мест в каждом релизе**:
   - `VERSION` → `VERSION_NAME=X.Y.Z` и `VERSION_CODE` +1.
   - `web/app.js` → `const APP_VERSION = 'X.Y.Z';` (подпись версии внизу экранов).
   - `web/sw.js` → `const CACHE = 'kolobok-vX.Y.Z';` (и список `ASSETS` при добавлении файлов).
   - `CHANGELOG.md` → новая секция `## [X.Y.Z] — ГГГГ-ММ-ДД` с понятным русским описанием.
3. **Коммиты и PR**:
   - Conventional Commits: `feat: release Kids-Learning vX.Y.Z (...)`, `fix: ...`, `chore: ...`.
   - Не мёрджить PR и не пушить напрямую в `main` без подтверждения пользователя.
4. **GitHub Releases**:
   - После мёрджа в `main` создаётся тег `vX.Y.Z` и релиз с заголовком `Kids-Learning vX.Y.Z — <краткое название>`, русским списком изменений и ссылкой на https://standhaftsohnsergius.github.io/Kids-Learning/ (workflow `.github/workflows/android-apk.yml` автоматически собирает и прикладывает `kolobok.apk`).

## Обязательные проверки перед релизом
1. `node --check web/engine.js && node --check web/app.js && node --check web/sw.js`
2. `bash build.sh --debug` (проверить `signature OK`, `versionCode`, `versionName`).
3. Визуальная и функциональная проверка в Playwright (`390×844` и `1280×800`): `0` ошибок консоли, `0` горизонтальных переполнений, проверка изменённых экранов по скриншотам.
