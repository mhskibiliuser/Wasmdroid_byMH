# DroidCloud Browser APK Lab

DroidCloud is a small, Bolt-friendly launcher for the **Shiraz Browser Runner**.

## What actually runs

The real APK runtime is the hosted Shiraz WebAssembly runner:

- Runner: https://shiraz.foo/run/
- Compatibility information: https://shiraz.foo/compatibility/
- Source repository: https://github.com/spectre-oss/shiraz

DroidCloud does not pretend to host an Android virtual machine. The launch buttons open the real Shiraz runner in a new tab, where the user selects an APK. APK processing happens in that runner's browser session; this dashboard does not receive or store APK files.

## Important limits

This is **not a full Android phone or cloud emulator**. Shiraz's browser runner is experimental and focuses on supported pure-DEX and `arm64-v8a` APKs. It does not boot a complete Android OS, include a Play Store, or provide Google Play Services / Play Integrity. Some apps will not work, and demanding apps may run slowly.

Check the upstream compatibility notes before relying on a particular app. Only run APKs you trust.

## Why this project is Bolt-friendly

- React + Vite frontend only.
- No Android image downloads, VM host, Node runtime server, Docker, KVM, or external database required.
- No cross-origin iframe or custom COOP/COEP response-header requirement for the dashboard.
- The runtime is opened directly on its own supported origin instead of being incorrectly embedded.

## Development

```sh
npm install
npm run dev
npm run build
npm run typecheck
npm run lint
```

## Attribution

DroidCloud is an independent launcher and is not affiliated with Shiraz. Shiraz is maintained by [spectre-oss](https://github.com/spectre-oss/shiraz) and is licensed under GPL-3.0-only. See the upstream repository for its license, notices, and third-party attributions. Android is a trademark of Google LLC.
