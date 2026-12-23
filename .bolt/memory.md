# Project memory

## Product intent & audience

- **DroidCloud** — a cloud Android device manager: users create, manage, and launch virtual Android devices running real LineageOS via the WasmDroid WebAssembly runtime.
- Audience expects a production-grade dashboard for device lifecycle: create, rename, launch, view status/history, delete.

## Brand personality & voice

- Honest and upfront about runtime capabilities and limits (runtime opens in its own tab, no power-off control, Android version chosen in runtime's chooser, ~400 MB first-launch image download).
- Credits third-party runtime: WasmDroid (MIT license, legal page) in footer and device details.
- When a limitation exists, state the technical reason in the UI (e.g., specific COOP/CORP headers) rather than hiding it.

## Visual design & UX direction

- Dark theme dashboard with **neon-lime accent** color.
- Layout: header + stats row (device count, running, Android versions) + device card grid.
- Components: device card grid, "New device" creation dialog, device details modal (launch card, capability facts, "Honest limits" panel, runtime attribution), delete confirmation.
- Device creation options: Android 15/16/17 (labeled with real LineageOS versions), 4 or 8 CPUs, 1080p or 1440p resolution.
- Typography: Inter font; page title set via document title.
- Launch card labeled "Open the emulator" with copy describing what the user will see (phone stage, Start button, version chooser) so it's clear it's the machine interface, not a homepage.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react icons; Supabase as persistence layer (devices survive reloads). Supabase credentials via environment/secure config; app must not crash when credentials are absent.
- Launch flow delegates to the real WasmDroid runtime — never a mock/simulated screen.
- **Launch URL pinned to the WasmDroid release page (`/v11/`)** — the emulator's actual interface — not the wasmdroid.dev marketing root (user explicitly does not want that redirect). The root page IS the emulator; there is no separate emulator URL.
- **Embedding is impossible (verified via response headers):** runtime sends `Cross-Origin-Resource-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`, and requires cross-origin isolation for Wasm threads/SharedArrayBuffer. An iframe would render nothing; opening in a separate tab is the only option. Documented in UI.
- Runtime features preserved untouched: LineageOS boot, touch/keyboard, APK install, file import/export. Never rebuild or replace the emulator.
- Components under `src/components` style structure (per `@/` alias conventions in `.bolt/prompt`).

## Open questions & assumptions

- Devices stored in Supabase assume an existing `devices` table schema (name, Android version, CPU count, resolution, status, history) — exact schema not yet confirmed.
- Auth: none observed yet; unclear whether multi-user support is intended.
- Browser support/performance beyond first-launch download size untested.
- Android version selection happens in the runtime's own chooser, not controlled by the dashboard link — may revisit.
- Pinned `/v11/` release URL may need updating if a newer WasmDroid release is adopted.