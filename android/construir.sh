#!/bin/sh
# Uso: SDK_BT=<build-tools> ANDROID_JAR=<android.jar> CHAVE=<arquivo.jks> SENHA_ARQ=<senha.txt> sh android/construir.sh
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d)
M=android/AndroidManifest.xml HTML=rio-bravo-amazonico-realista.html APK=entrega/RioBravoAmazonico.apk
mkdir -p android/assets
cp "$HTML" android/assets/index.html
RES=android/res
"$SDK_BT/aapt2" compile --dir "$RES" -o "$T/res.zip"
"$SDK_BT/aapt2" link -I "$ANDROID_JAR" --manifest "$M" -A android/assets "$T/res.zip" -o "$T/base.apk"
javac -nowarn --release 8 -cp "$ANDROID_JAR" -d "$T/cls" android/src/br/riobravo/jogo/*.java
"$SDK_BT/d8" --min-api 24 --lib "$ANDROID_JAR" --output "$T" $(find "$T/cls" -name '*.class')
(cd "$T" && zip -q base.apk classes.dex)
"$SDK_BT/zipalign" -f 4 "$T/base.apk" "$T/alinhado.apk"
mkdir -p entrega
"$SDK_BT/apksigner" sign --ks "$CHAVE" --ks-pass "file:$SENHA_ARQ" --out "$APK" "$T/alinhado.apk"
rm -f entrega/*.idsig; rm -rf "$T"
