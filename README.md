# DroidCloud

DroidCloud is a browser-based dashboard for keeping named shortcuts and preferences for the official [WasmDroid](https://github.com/Aditya1404Sal/wasmdroid) runtime.

## Important scope

This project is **not a cloud Android VM**. The dashboard opens the official hosted WasmDroid runtime in a separate browser tab. The Android phone itself runs locally in that browser through WebAssembly.

The dashboard does **not** currently:
- self-host the WasmDroid runtime or its Android image;
- provision a remote Android server;
- apply the saved Android version, CPU or screen preferences to the runtime;
- embed the runtime in an iframe.

Choose the actual Android version and hardware settings on the WasmDroid page after it opens. The actual phone state is stored by WasmDroid in its browser storage. DroidCloud stores only shortcut metadata in the current browser's local storage.

## Run locally

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

## Validate

```sh
npm run typecheck
npm run lint
npm run build
```

GitHub Actions runs these checks on pushes and pull requests to `main`.

## Storage and privacy

Shortcut metadata is stored in `localStorage` under `droidcloud.devices.v1`. It is local to the browser profile and origin; it does not sync between devices and can be cleared with site data.

The earlier Supabase migration granted anonymous visitors shared read/write/delete access to the same `devices` table. The dashboard no longer uses Supabase. If that old table was deployed, apply the follow-up migration in `supabase/migrations/20261223190000_lock_down_public_devices.sql` to remove the anonymous policies and grants.

## Runtime requirements

WasmDroid requires a compatible browser with features such as WebGL2 and JSPI, substantial memory for the Android phone and browser, and large initial asset downloads. See the official WasmDroid README for current supported browsers, Android versions, app compatibility and networking limitations.

## License and attribution

DroidCloud dashboard code is maintained in this repository. WasmDroid is an independent project; see its repository and legal page for its license and third-party attributions. Android is a trademark of Google LLC.
