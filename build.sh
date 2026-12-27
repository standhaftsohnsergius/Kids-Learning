#!/usr/bin/env bash
# Сборка APK «Школа Колобка» голыми инструментами SDK: без Gradle и сети.
#   bash build.sh          -> релизная подпись из ~/.secrets/kolobok.env (или окружения)
#   bash build.sh --debug  -> тестовая сборка с временным debug-ключом в build/debug.keystore
set -euo pipefail
cd "$(dirname "$0")"

DEBUG_MODE=0
if [ "${1:-}" = "--debug" ]; then
  DEBUG_MODE=1
elif [ -n "${1:-}" ]; then
  echo "Использование: bash build.sh [--debug]" >&2
  exit 1
fi

# Версия из единого файла VERSION
[ -f VERSION ] || { echo "Не найден файл VERSION" >&2; exit 1; }
# shellcheck disable=SC1091
source ./VERSION
: "${VERSION_CODE:?в VERSION не задан VERSION_CODE}"
: "${VERSION_NAME:?в VERSION не задан VERSION_NAME}"

# Java
if ! command -v javac >/dev/null 2>&1; then
  if [ -d "$HOME/.local/toolchain/jdk17" ]; then
    export JAVA_HOME="$HOME/.local/toolchain/jdk17"
    export PATH="$JAVA_HOME/bin:$PATH"
  else
    echo "Не найден javac (установите JDK 17+)" >&2
    exit 1
  fi
fi

# Android SDK
SDK="${ANDROID_HOME:-}"
if [ -z "$SDK" ] || [ ! -d "$SDK" ]; then
  if [ -d "/opt/android-sdk" ]; then
    SDK="/opt/android-sdk"
  elif [ -d "$HOME/.local/toolchain/sdk" ]; then
    SDK="$HOME/.local/toolchain/sdk"
  else
    echo "Не найден Android SDK (укажите ANDROID_HOME)" >&2
    exit 1
  fi
fi

# build-tools и platform android.jar
if [ -n "${BUILD_TOOLS:-}" ] && [ -n "${ANDROID_JAR:-}" ]; then
  BT="$BUILD_TOOLS"
  JAR="$ANDROID_JAR"
  TARGET_SDK="${TARGET_SDK:-35}"
elif [ -d "$SDK/build-tools/35.0.0" ] && [ -f "$SDK/platforms/android-35/android.jar" ]; then
  BT="${BUILD_TOOLS:-$SDK/build-tools/35.0.0}"
  JAR="${ANDROID_JAR:-$SDK/platforms/android-35/android.jar}"
  TARGET_SDK=35
elif [ -d "$SDK/build-tools/34.0.0" ] && [ -f "$SDK/platforms/android-34/android.jar" ]; then
  BT="${BUILD_TOOLS:-$SDK/build-tools/34.0.0}"
  JAR="${ANDROID_JAR:-$SDK/platforms/android-34/android.jar}"
  TARGET_SDK=34
else
  echo "Не найдены build-tools (35.0.0/34.0.0) или platforms (android-35/android-34) в $SDK" >&2
  exit 1
fi

PKG="org.kolobok.school"
B="build"
rm -rf "$B" && mkdir -p "$B/gen" "$B/classes" "$B/dex"

# Подпись
if [ "$DEBUG_MODE" -eq 1 ]; then
  KS="$B/debug.keystore"
  ALIAS="androiddebugkey"
  KOLOBOK_KS_PASS="android"
  KOLOBOK_KEY_PASS="android"
  keytool -genkeypair -keystore "$KS" -storepass "$KOLOBOK_KS_PASS" -keypass "$KOLOBOK_KEY_PASS" \
    -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
else
  # Секреты подписи лежат вне репозитория: ~/.secrets/kolobok.env
  [ -f "$HOME/.secrets/kolobok.env" ] && { set -a; . "$HOME/.secrets/kolobok.env"; set +a; }
  : "${KOLOBOK_KS_PASS:?нет KOLOBOK_KS_PASS — см. ~/.secrets/kolobok.env}"
  : "${KOLOBOK_KEY_PASS:?нет KOLOBOK_KEY_PASS — см. ~/.secrets/kolobok.env}"
  KS="${KOLOBOK_KEYSTORE:-kolobok.keystore}"
  ALIAS="${KOLOBOK_KEY_ALIAS:-kolobok}"
  [ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass "$KOLOBOK_KS_PASS" -keypass "$KOLOBOK_KEY_PASS" \
    -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=kolobok" >/dev/null 2>&1
fi

# манифест из Android Studio не содержит package, а aapt2 его требует
sed 's|<manifest |<manifest package="'"$PKG"'" |' app/src/main/AndroidManifest.xml > "$B/AndroidManifest.xml"
grep -q "package=\"$PKG\"" "$B/AndroidManifest.xml"

"$BT/aapt2" compile --dir app/src/main/res -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" -I "$JAR" \
  --manifest "$B/AndroidManifest.xml" \
  --java "$B/gen" \
  -A web \
  -0 mp3 \
  -0 webp \
  --min-sdk-version 26 --target-sdk-version "$TARGET_SDK" \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  "$B/res.zip"

javac -nowarn -Xlint:-options --release 11 -encoding utf-8 -classpath "$JAR" -d "$B/classes" \
  $(find app/src/main/java "$B/gen" -name '*.java')

"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$B/dex" $(find "$B/classes" -name '*.class')

cp "$B/base.apk" "$B/unsigned.apk"
python3 - "$B/unsigned.apk" "$B/dex/classes.dex" <<'PY'
import sys, zipfile, shutil, os
apk, dex = sys.argv[1], sys.argv[2]
tmp = apk + ".tmp"
shutil.copy2(apk, tmp)
with zipfile.ZipFile(tmp, "a", zipfile.ZIP_DEFLATED) as z:
    z.write(dex, "classes.dex")
os.replace(tmp, apk)
PY

"$BT/zipalign" -f -p 4 "$B/unsigned.apk" "$B/aligned.apk"
"$BT/apksigner" sign --ks "$KS" --ks-key-alias "$ALIAS" \
  --ks-pass "pass:$KOLOBOK_KS_PASS" --key-pass "pass:$KOLOBOK_KEY_PASS" \
  --out "$B/kolobok.apk" "$B/aligned.apk"
"$BT/apksigner" verify "$B/kolobok.apk" >/dev/null && echo "signature OK"
"$BT/aapt2" dump badging "$B/kolobok.apk" | grep -E "^(package:|application-label:)"
SHA=$(sha256sum "$B/kolobok.apk" | awk '{print $1}')
echo "built $B/kolobok.apk ($(wc -c < "$B/kolobok.apk") bytes, sha256 $SHA)"
