set -eu
node scripts/icons.js
npx cap copy android
if [ -d tmp/jdk/Contents/Home ]; then export JAVA_HOME="$PWD/tmp/jdk/Contents/Home"; fi
cd mobile/android
if [ -d /opt/homebrew/share/android-commandlinetools ]; then export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools; printf 'sdk.dir=%s\n' "$ANDROID_HOME" > local.properties; fi
./gradlew :app:assembleDebug
