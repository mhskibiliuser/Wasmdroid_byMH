# Project memory

## Product intent

- **DroidCloud Browser APK Lab** is a lightweight Bolt-hostable launcher for the real Shiraz Browser Runner.
- The actual APK execution takes place on the Shiraz origin in the user's browser. DroidCloud itself is a static React/Vite dashboard and does not execute Android code.
- The launch action opens https://shiraz.foo/run/ in a new tab. The user selects their APK there.

## Honest scope

- This is NOT a full Android phone, cloud phone, virtual device manager, or complete Android OS.
- Shiraz Browser Runner is experimental and focuses on supported pure-DEX and arm64-v8a APKs.
- No Play Store, Google Play Services, or Play Integrity support is provided.
- Compatibility varies by APK; heavy apps may be slow or fail.
- DroidCloud does not upload, receive, or store APKs.
- Never add mock Android screens or claim that an emulator is running inside DroidCloud.
- Do not try to embed Shiraz in an iframe. Open the upstream runner in a separate tab.

## Links and attribution

- Runner: https://shiraz.foo/run/
- Compatibility: https://shiraz.foo/compatibility/
- Source: https://github.com/spectre-oss/shiraz
- Shiraz is GPL-3.0-only. DroidCloud is an independent launcher and is not affiliated with Shiraz.

## Stack and hosting

- Vite + React + TypeScript + Tailwind + lucide-react.
- Bolt-friendly frontend only. No database, Android VM host, Docker, KVM, custom Node runtime server, or Android image assets are required.
- The browser feature panel is informational only; Shiraz performs its own runtime checks.
- Keep the existing neon-lime/dark visual direction.
- Build commands: npm run dev, npm run build, npm run typecheck, npm run lint.

## Legacy folders

- `runtime/`, `android-cli/`, and old device-management components are legacy experiments from the abandoned WasmDroid/HOKAS approach.
- Do not connect them to the active UI or describe them as a working runtime.
- Do not restore the old WasmDroid/HOKAS launch flow unless the user explicitly changes direction.
