# Детское приложение (Android)

WebView-обёртка `org.kolobok.school`: вся логика в `app/src/main/assets/app.js`,
нативная часть — `MainActivity.java`. Исходники получены из проекта для Android Studio.

## Сборка без Android Studio

```
bash build.sh          # -> build/kolobok.apk
```

Скрипт использует SDK и JDK из `~/.local/toolchain` (build-tools 34.0.0, android-34, JDK 17),
обходится без Gradle и без сети. Сборка проверяет подпись и печатает размер APK.

## Секреты

Параметры подписи (путь к keystore, alias, пароли) лежат **вне репозитория**:
`~/.secrets/kolobok.env` (права 600). `build.sh` читает их из окружения и падает,
если переменных нет. Keystore `kolobok.keystore` в git не попадает.

## Релизы

`releases/` — готовые подписанные APK, в git не коммитятся. Контрольные суммы:

- `kolobok-1.2.apk` — sha256 `2eed7ab3d6e2e1c00283d99d8f427c99c1637db1eff705cfb991ff0ec2d7095f`, 49 869 байт

## Где ведётся проект

Карточка в Joplin: `02 Проекты/Детское приложение`; рабочая папка агента —
`Tasks/Kolobok-app/` в рабочем пространстве.

## Сборка в Android Studio (как было в исходном архиве)

Нужны Android SDK Platform 35, JDK 17, Gradle 8.9; wrapper в архив не входит.
Открыть папку с `settings.gradle`, синхронизировать Gradle, `gradle :app:assembleDebug`,
результат — `app/build/outputs/apk/debug/app-debug.apk`.
