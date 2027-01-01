set -eu
sdk=${ANDROID_HOME:?Set ANDROID_HOME}
bt="$sdk/build-tools/34.0.0"
export PATH="$bt:$PATH"
jar="$sdk/platforms/android-34/android.jar"
mkdir -p src/assets out/classes
(cd src && python3 pack.py)
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$jar:$bt/core-lambda-stubs.jar" -d out/classes src/Main.java
d8 --min-api 29 --lib "$jar" --output out out/classes/studio/nati/orchestra2/*class
aapt package -f -M src/AndroidManifest.xml -S src/res -A src/assets -I "$jar" -F out/base.apk
cd out
aapt add base.apk classes.dex
zipalign -f 4 base.apk aligned.apk
if [ -n "${SIGNING_KEY:-}" ]; then
  printf '%s' "$SIGNING_KEY" | base64 -d > private.p12
  printf '%s' "$SIGNING_PASSWORD" > pw
elif [ ! -f private.p12 ]; then
  openssl rand -hex 18 > pw
  keytool -genkeypair -keystore private.p12 -storepass:file pw -keyalg RSA -keysize 3072 -alias orch -validity 9000 -dname CN=Orchestra
fi
apksigner sign --ks private.p12 --ks-pass file:pw --out Orchestra.apk aligned.apk
apksigner verify --verbose Orchestra.apk
cp ../src/assets/index.html Orchestra.html
