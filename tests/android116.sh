#!/bin/bash
# Test-only APK. Never upload, never use release credentials.
set -euo pipefail
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
IMG='system-images;android-35;google_apis;x86_64'
sudo chmod 666 /dev/kvm
df -h /home
sudo apt-get update -qq
sudo apt-get install -y -qq libpulse0 libnss3 libxcomposite1 libxcursor1 libxi6 libxrandr2 libxtst6 libxkbcommon0 libasound2t64
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"
sdkmanager 'emulator' "$IMG" "build-tools;35.0.0" > /tmp/sdk.log
echo no | avdmanager create avd --name shop --package "$IMG"
adb start-server
emulator -list-avds
emulator -accel-check
emulator -avd shop -no-window -no-snapshot -no-audio -no-boot-anim -gpu swiftshader -no-metrics -memory 2048 -partition-size 2048 </dev/null >/tmp/emu.log 2>&1 &
EMUPID=$!
sleep 8
tail -25 /tmp/emu.log
kill -0 "$EMUPID"
trap 'adb emu kill || true' EXIT
mkdir -p build/dex build/assets android/src/res
cp -R assets index.html build/assets/
cat >>build/assets/index.html <<'HTML'
<script>
window.addEventListener('load',async()=>{
 try {
  launcher92.hidden=true;live7=true;dock81.hidden=false;active81(0);
  window.ucShop116Enabled=true;d.ti=5000;faction=3;lockId81=3;localStorage.setItem('uc.lock81','3');
  openShop116();
  window.confirm=()=>true;
  const ion=()=>document.querySelector('[data-item=ion]');
  await ion().querySelector('img').decode();
  ion().querySelector('button').click();
  ion().querySelector('.up116').click();
  ion().querySelector('button').click();
  if(d.ti!==3100||shopKit116().arsenal!=='ion'||shopKit116().bonus.aim!==12)throw Error('wrong kit');
  console.log('SHOP116_PASS');
 }catch(e){console.error('SHOP116_FAIL '+e)}
});
</script>
HTML
BT="$ANDROID_HOME/build-tools/35.0.0"
SDK="$ANDROID_HOME/platforms/android-35/android.jar"
"$BT/d8" --lib "$SDK" --min-api 26 --output build/dex $(find build/classes -name '*.class')
"$BT/aapt" package -f -M android/src/AndroidManifest.xml -I "$SDK" -A build/assets -S android/src/res -F build/base.apk
(cd build/dex && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f 4 build/base.apk build/aligned.apk
keytool -genkeypair -keystore build/tmp.jks -storepass android -alias test -keyalg RSA -dname CN=Test -validity 1
"$BT/apksigner" sign --ks build/tmp.jks --ks-pass pass:android build/aligned.apk
timeout 120 adb wait-for-device || { tail -30 /tmp/emu.log; exit 1; }
for i in {1..90};do if [[ $(adb shell getprop sys.boot_completed | tr -d '\r') == 1 ]];then break;fi;sleep 2;done
adb install -g build/aligned.apk
adb shell am start -n it.urbanconquest.world/.Game
for i in {1..40}; do
 adb logcat -d > /tmp/log
 if grep SHOP116_PASS /tmp/log;then exit 0;fi
 if grep SHOP116_FAIL /tmp/log;then exit 1;fi
 sleep 2
done
grep -E 'chromium|AndroidRuntime' /tmp/log|tail -20
exit 1
