#!/usr/bin/env bash
# 用 Android SDK build-tools 直接把 PWA 打包成可安装的 APK（不需要 Gradle）
set -euo pipefail
cd "$(dirname "$0")"

SDK="${LOCALAPPDATA:-$HOME/AppData/Local}/Android/Sdk"
BT="$SDK/build-tools/36.0.0"
AJ="$SDK/platforms/android-37.0/android.jar"

JDK_DIR="$(ls -d ./jdk-17* 2>/dev/null | head -1)"
if [ -z "$JDK_DIR" ]; then echo "缺少 JDK：请把 openjdk-17 解压到 ./jdk-17*/"; exit 1; fi
export JAVA_HOME="$(cd "$JDK_DIR" && pwd)"
export PATH="$JAVA_HOME/bin:$PATH"

for f in "$BT/aapt2.exe" "$BT/d8.bat" "$BT/zipalign.exe" "$BT/apksigner.bat" "$AJ"; do
  [ -e "$f" ] || { echo "缺少 $f"; exit 1; }
done

echo "== 1/6 准备资源与 assets"
rm -rf build assets
mkdir -p build assets
cp ../dist/index.html ../dist/demo.chm ../dist/icon.svg ../dist/manifest.webmanifest ../dist/sw.js assets/
node make-icons.mjs

echo "== 2/6 aapt2 编译资源"
"$BT/aapt2.exe" compile --dir res -o build/res.zip

echo "== 3/6 aapt2 链接 APK"
"$BT/aapt2.exe" link -o build/app.apk -I "$AJ" \
  --manifest AndroidManifest.xml -A assets build/res.zip \
  --min-sdk-version 21 --target-sdk-version 34 \
  --version-code 1 --version-name 1.0.0

echo "== 4/6 编译 Java 并生成 dex"
mkdir -p build/classes build/dex
javac -encoding UTF-8 -nowarn -source 8 -target 8 -bootclasspath "$AJ" -classpath "$AJ" \
  -d build/classes $(find src -name '*.java')
"$BT/d8.bat" --lib "$AJ" --min-api 21 --output build/dex $(find build/classes -name '*.class')

echo "== 5/6 合并 dex 并对其"
python - <<'PY'
import zipfile
z = zipfile.ZipFile('build/app.apk', 'a')
z.write('build/dex/classes.dex', 'classes.dex', compress_type=zipfile.ZIP_STORED)
z.close()
print('   classes.dex 已写入')
PY
"$BT/zipalign.exe" -f -p 4 build/app.apk build/app-aligned.apk

echo "== 6/6 签名"
KS="./debug.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -v -keystore "$KS" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" >/dev/null
fi
"$BT/apksigner.bat" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --ks-key-alias androiddebugkey --out CHM-Reader-1.0.0.apk build/app-aligned.apk

"$BT/apksigner.bat" verify --print-certs CHM-Reader-1.0.0.apk | head -4
echo
"$BT/aapt2.exe" dump badging CHM-Reader-1.0.0.apk | grep -E "package|sdkVersion|application-label" | head -5
ls -la CHM-Reader-1.0.0.apk
