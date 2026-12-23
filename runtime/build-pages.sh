#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
DIST="$ROOT/dist"
PAGE_URL="https://github.com/Aditya1404Sal/wasmdroid/releases/download/v0.0.1/wasmdroid-page.zip"
WISP_URL="wss://wasmdroid-runtime.pages.dev/wisp/"
OLD_WISP="ws://127.0.0.1:8497/wisp/"

rm -rf "$DIST"
mkdir -p "$DIST"
curl --fail --location --retry 3 "$PAGE_URL" --output /tmp/wasmdroid-page.zip
unzip -q /tmp/wasmdroid-page.zip -d "$DIST"

mapfile -d '' matches < <(grep -RIlZ --binary-files=without-match -F "$OLD_WISP" "$DIST" || true)
if [ "${#matches[@]}" -eq 0 ]; then
  echo "Could not find the local Wisp endpoint in the packaged page; refusing to deploy." >&2
  exit 1
fi
for file in "${matches[@]}"; do
  sed -i "s#${OLD_WISP}#${WISP_URL}#g" "$file"
done
if grep -R -F "$OLD_WISP" "$DIST"; then
  echo "A local Wisp URL remains in the runtime output." >&2
  exit 1
fi

cp "$ROOT/worker.mjs" "$DIST/_worker.js"
touch "$DIST/.nojekyll"
echo "Prepared WasmDroid v7 runtime with ${#matches[@]} patched file(s)."
