#!/usr/bin/env bash
# Сборка debug-APK «Школа Колобка» голыми инструментами SDK: без Gradle и сети.
#   bash ~/kolobok/build.sh   ->  ~/kolobok/build/kolobok.apk
set -euo pipefail
cd "$(dirname "$0")"
export JAVA_HOME="/home/hermes/.local/toolchain/jdk17"
export PATH="$JAVA_HOME/bin:$PATH"
SDK="/home/hermes/.local/toolchain/sdk"
BT="$SDK/build-tools/34.0.0"
JAR="$SDK/platforms/android-34/android.jar"
# Секреты подписи лежат вне репозитория: ~/.secrets/kolobok.env
[ -f "$HOME/.secrets/kolobok.env" ] && { set -a; . "$HOME/.secrets/kolobok.env"; set +a; }
: "${KOLOBOK_KS_PASS:?нет KOLOBOK_KS_PASS — см. ~/.secrets/kolobok.env}"
: "${KOLOBOK_KEY_PASS:?нет KOLOBOK_KEY_PASS — см. ~/.secrets/kolobok.env}"
PKG="org.kolobok.school"
B="build"

rm -rf "$B" && mkdir -p "$B/gen" "$B/classes" "$B/dex"
# манифест из Android Studio не содержит package, а aapt2 его требует
sed 's|<manifest |<manifest package="'"$PKG"'" |' app/src/main/AndroidManifest.xml > "$B/AndroidManifest.xml"
grep -q "package=\"$PKG\"" "$B/AndroidManifest.xml"
"$BT/aapt2" compile --dir app/src/main/res -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" -I "$JAR" \
  --manifest "$B/AndroidManifest.xml" \
  --java "$B/gen" \
  -A app/src/main/assets \
  --min-sdk-version 26 --target-sdk-version 34 \
  --version-code 3 --version-name 1.2 \
  "$B/res.zip"
javac -nowarn -Xlint:-options --release 11 -classpath "$JAR" -d "$B/classes" \
  $(find app/src/main/java "$B/gen" -name '*.java')
"$BT/d8" --min-api 26 --lib "$JAR" --output "$B/dex" $(find "$B/classes" -name '*.class')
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
"$BT/zipalign" -f 4 "$B/unsigned.apk" "$B/aligned.apk"
KS="${KOLOBOK_KEYSTORE:-kolobok.keystore}"
ALIAS="${KOLOBOK_KEY_ALIAS:-kolobok}"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass "$KOLOBOK_KS_PASS" -keypass "$KOLOBOK_KEY_PASS" \
  -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=kolobok" >/dev/null 2>&1
"$BT/apksigner" sign --ks "$KS" --ks-key-alias "$ALIAS" \
  --ks-pass "pass:$KOLOBOK_KS_PASS" --key-pass "pass:$KOLOBOK_KEY_PASS" \
  --out "$B/kolobok.apk" "$B/aligned.apk"
"$BT/apksigner" verify "$B/kolobok.apk" >/dev/null && echo "signature OK"
"$BT/aapt2" dump badging "$B/kolobok.apk" | head -2
echo "built $B/kolobok.apk ($(wc -c < "$B/kolobok.apk") bytes)"
