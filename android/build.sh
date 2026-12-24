#!/bin/bash
set -eu
cd android
export PATH="$ANDROID_HOME/build-tools/35.0.0:$PATH"
sdk="$ANDROID_HOME/platforms/android-35/android.jar"
mkdir -p obj dex
aapt2 compile --dir res -o compiled.zip
aapt2 link -I "$sdk" --manifest AndroidManifest.xml -o base.apk compiled.zip
javac -source 8 -target 8 -cp "$sdk" -d obj Main.java
d8 --lib "$sdk" --min-api 26 --output dex obj/app/raflistudio/mobile/*.class
zip -j base.apk dex/classes.dex
zipalign -f 4 base.apk aligned.apk
pass=$(openssl rand -hex 24)
export pass
keytool -genkeypair -keystore "$RUNNER_TEMP/studio.jks" -storepass:env pass -keypass:env pass -alias studio -keyalg RSA -keysize 3072 -validity 9000 -dname "CN=Rafli Studio"
apksigner sign --ks "$RUNNER_TEMP/studio.jks" --ks-pass env:pass --out Rafli-Admin.apk aligned.apk
apksigner verify --verbose Rafli-Admin.apk
aapt dump badging Rafli-Admin.apk | head -20
sha256sum Rafli-Admin.apk