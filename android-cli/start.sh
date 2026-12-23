#!/usr/bin/env bash
set -Eeuo pipefail

: "${VNC_PASSWORD:?Set VNC_PASSWORD to a non-empty password before starting the container}"

if [[ "${VNC_PASSWORD}" == "change-me" || ${#VNC_PASSWORD} -lt 8 ]]; then
  echo "VNC_PASSWORD must be at least 8 characters and must not use the example value." >&2
  exit 1
fi

mkdir -p "${ANDROID_HOME}" /root/.android
export ANDROID_HOME ANDROID_SDK_ROOT
export PATH="/root/.local/bin:${ANDROID_HOME}/platform-tools:${ANDROID_HOME}/emulator:${PATH}"

echo "[android-cli] Version:"
android -V

echo "[android-cli] Installing emulator, platform tools, and Android 35 Google APIs image..."
android sdk install emulator platform-tools "system-images;android-35;google_apis;x86_64"

echo "[android-cli] Creating the medium phone AVD if it does not exist..."
if [[ ! -d /root/.android/avd/medium_phone.avd ]]; then
  android emulator create --profile=medium_phone
fi

echo "[display] Starting virtual X display..."
Xvfb :0 -screen 0 1080x1920x24 -ac +extension GLX +render -noreset >/tmp/xvfb.log 2>&1 &

for _ in $(seq 1 30); do
  if xdpyinfo -display :0 >/dev/null 2>&1; then break; fi
  sleep 1
done
xdpyinfo -display :0 >/dev/null 2>&1 || { echo "Xvfb did not start"; exit 1; }

x11vnc -display :0 -forever -shared -rfbport 5900 -passwd "${VNC_PASSWORD}" -quiet >/tmp/x11vnc.log 2>&1 &

echo "[android-cli] Starting the Android virtual device..."
android emulator start medium_phone >/tmp/android-emulator.log 2>&1 &
EMULATOR_CLI_PID=$!

echo "[android-cli] Waiting for ADB and Android boot..."
adb wait-for-device
for _ in $(seq 1 240); do
  BOOTED="$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
  [[ "${BOOTED}" == "1" ]] && break
  sleep 2
done
[[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" == "1" ]] || {
  echo "Android did not finish booting. See /tmp/android-emulator.log" >&2
  exit 1
}

echo "[ready] Android is running. Open /vnc.html on port 6080."
echo "[ready] This container requires a KVM-enabled Linux host and /dev/kvm."
echo "[ready] Keep this port behind HTTPS and an access-controlled reverse proxy."

exec websockify --web=/usr/share/novnc 0.0.0.0:6080 localhost:5900
