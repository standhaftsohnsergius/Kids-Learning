# Школа Колобка — Web (PWA) и Android

Единый проект детской обучающей игры (5 разделов, 54 занятия):
- **Web / PWA:** `web/` — работает в браузере, устанавливается на главный экран и кешируется офлайн через Service Worker (`sw.js`).
- **Android:** `app/` — лёгкая WebView-обёртка `org.kolobok.school` без внешних зависимостей (`SharedPreferences` для прогресса, выбор системного русского голоса и тембров персонажей, отступы Android 15, портрет на телефоне / поворот на планшете).

Текущая версия хранится в едином файле [`VERSION`](VERSION) (`1.5`, `versionCode 6`). Подробное методическое описание и скриншоты — в [`docs/ОПИСАНИЕ.md`](docs/ОПИСАНИЕ.md).

## Структура

```text
├── VERSION                  # Единый источник VERSION_CODE и VERSION_NAME
├── web/                     # Единый исходник для веба и Android WebView
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── sw.js                # Offline Service Worker для PWA
│   ├── manifest.json
│   ├── icon.svg
│   └── fonts/               # Встроенный шрифт Nunito (кириллица + латиница, OFL)
├── app/                     # Android-оболочка org.kolobok.school
│   ├── build.gradle         # Читает ../VERSION и ../web
│   └── src/main/
├── build.sh                 # Автономная сборка APK без Gradle и сети
├── docs/                    # Описание проекта и скриншоты
└── .github/workflows/       # Сборка APK и публикация веб-версии
```

## Локальный запуск веб-версии

```bash
python3 -m http.server 8080 --directory web
```

Откройте `http://localhost:8080/`. Прогресс и настройки в браузере сохраняются в `localStorage`.

## Сборка Android APK

### Тестовая сборка (без секретов)

```bash
bash build.sh --debug    # -> build/kolobok.apk (временный debug-ключ)
```

### Релизная сборка (тем же ключом, что и v1.2)

Параметры подписи лежат **вне репозитория**: `~/.secrets/kolobok.env` (права `600`). `build.sh` читает их из окружения и падает, если переменных нет. Keystore `kolobok.keystore` в git не попадает.

```bash
bash build.sh            # -> build/kolobok.apk
```

Скрипт автоматически находит JDK 17+ и Android SDK (`ANDROID_HOME`, `/opt/android-sdk` или `~/.local/toolchain/sdk`), выбирает `build-tools` 35.0.0 / 34.0.0, проверяет подпись и выводит `sha256` и размер APK.

### Сборка в Android Studio / Gradle

Откройте корень репозитория (с `settings.gradle`) в Android Studio и выполните `gradle :app:assembleDebug` (нужны Android SDK Platform 35 и JDK 17). `app/build.gradle` подключает папку `web/` напрямую через `assets.srcDirs`, без дублирования файлов.

## GitHub Actions

### 1. Сборка APK (`.github/workflows/android-apk.yml`)

Собирает `build/kolobok.apk` на каждый push/PR в `main` и тег `v*` (на тегах прикладывает APK к GitHub Release).
Чтобы в CI подписывать релизным ключом (и ставить обновления поверх v1.2 без потери прогресса), добавьте в **Settings → Secrets and variables → Actions**:
- `KOLOBOK_KEYSTORE_B64` — `base64 -w0 kolobok.keystore`
- `KOLOBOK_KS_PASS` — пароль keystore
- `KOLOBOK_KEY_PASS` — пароль ключа
- `KOLOBOK_KEY_ALIAS` — alias ключа (необязательно, по умолчанию `kolobok`)

Без этих секретов CI автоматически собирает debug-APK (`bash build.sh --debug`).

### 2. Публичный сайт через GitHub Pages при приватном репозитории (`.github/workflows/pages.yml`)

На тарифе **GitHub Free** включить GitHub Pages напрямую у **приватного** репозитория нельзя (доступно только с GitHub Pro/Team, при этом сам сайт всё равно публичный).

Рабочие варианты:
- **Отдельный маленький публичный репозиторий только для статики `web/` (рекомендуется для Free):** задайте в настройках этого репозитория переменную `PAGES_REPO` (например, `standhaftsohnsergius/shkola-kolobka`) и секрет `PAGES_DEPLOY_TOKEN` (fine-grained token с правами `Contents: Read and write` только на тот публичный репо). Workflow автоматически выложит туда только `web/`, а исходники Android и история останутся приватными.
- **Cloudflare Pages:** бесплатно подключается напрямую к приватному `kids-learning` (папка сборки `web`).
- **Если репозиторий станет публичным:** сработает встроенная джоба `deploy-github-pages`.

## История релизов

`releases/` — готовые подписанные APK, в git не коммитятся. Контрольные суммы:

- `kolobok-1.2.apk` — sha256 `4a6db65405f7c1a4f366e4f0c67be57443551486d72d2b3db4270bb059a64d9d`, 49 869 байт
  (артефакт от 05.12.2026). Пересборка `build.sh` даёт тот же размер и проходит проверку подписи,
  но файл не совпадает байт-в-байт: в zip попадают другие метки времени.
- `1.3` (`versionCode 4`) — слияние v1.2 (`org.kolobok.school`) и архива «Школа Колобка»: единая папка `web/` с PWA (`manifest.json`, `sw.js`, локальный шрифт Nunito), адаптация вёрстки под маленькие экраны, активный таймер отдыха, `WindowInsets` / ориентация / очередь TTS / внешние ссылки в `MainActivity`, GitHub Actions.
- `1.4` (`versionCode 5`) — редизайн «Игровой 3D» (Duolingo ABC / Toca Boca): объёмные 3D-карточки и кнопки, обновлённые SVG-персонажи, единые цвета Web/PWA и Android.
- `1.5` (`versionCode 6`) — 5-й раздел «Счёт и математика» с Ёжиком (10 занятий), уроки 11–12 в «Ловких пальчиках» (буквы и цифры) и «Читаем по слогам» (новые согласные и слова), управление клавишами в «Две ладошки» на ПК (всего 54 занятия).

## Где ведётся проект

Карточка в Joplin: `02 Проекты/Детское приложение`; рабочая папка агента —
`Tasks/Kolobok-app/` в рабочем пространстве.
