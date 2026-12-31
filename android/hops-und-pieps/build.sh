#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
sdk=${SDK:-work/hops-und-pieps/sdk}
tools=${BUILD_TOOLS:-"$sdk/android-15"}
lib=${ANDROID_JAR:-"$sdk/android-35/android.jar"}
out=work/hops-und-pieps
src=android/hops-und-pieps
apk=outputs/hops-und-pieps/HopsUndPieps.apk
mkdir -p "$out"/{classes,dex,res/drawable-nodpi} "$(dirname "$apk")"
cp public/startseite/hops-und-pieps.png "$out/res/drawable-nodpi/icon.png"
java -jar "$sdk/ecj.jar" -nowarn -1.8 -proc:none -bootclasspath "$lib:$tools/core-lambda-stubs.jar" -d "$out/classes" "$src/Hops.java"
"$tools/d8" --min-api 26 --lib "$lib" --output "$out/dex" "$out/classes"/de/hopsundpieps/inseln/*.class
"$tools/aapt" package -f -M "$src/AndroidManifest.xml" -I "$lib" -S "$out/res" -A public/hops-und-pieps -F "$out/game.apk"
zip -j -q "$out/game.apk" "$out/dex/classes.dex"
"$tools/zipalign" -f 4 "$out/game.apk" "$out/aligned.apk"
if ! test -f "$out/key.p12"; then
    openssl rand -hex 24 > "$out/pass"
    keytool -genkeypair -keystore "$out/key.p12" -alias hopsundpieps -keyalg RSA -keysize 3072 -validity 12000 -dname CN=HopsUndPieps -storepass:file "$out/pass"
fi
"$tools/apksigner" sign --ks "$out/key.p12" --ks-pass file:"$out/pass" --v4-signing-enabled false --out "$apk" "$out/aligned.apk"
"$tools/apksigner" verify --verbose "$apk"
