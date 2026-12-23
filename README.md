# DroidCloud

DroidCloud is a browser-based dashboard for keeping named shortcuts and preferences for a self-hosted [WasmDroid](https://github.com/Aditya1404Sal/wasmdroid) runtime.

## HOKAS Node.js runtime

The runtime is a standalone Node.js HTTP server in `runtime/server.mjs`. It is designed for HOKAS Node.js 26 and listens on the platform-provided `PORT`.

- Runtime address: https://wasmdroid-mh-916ea8.subhub.tr/
- Health check: https://wasmdroid-mh-916ea8.subhub.tr/healthz
- WebSocket relay: `/wisp/`
- Android image and snapshot files are streamed from the official WasmDroid v0.0.1 GitHub Release. They are not stored on the HOKAS server.
- On first start, the server downloads and extracts the small official page archive into `runtime/dist`.
- Cross-origin isolation headers are set on runtime responses so browser WebAssembly threading can work.

### HOKAS settings

- Runtime: Node.js 26
- Startup command: `npm start`
- Environment variable: `PUBLIC_HOST=wasmdroid-mh-916ea8.subhub.tr`
- No build command is required.

After connecting the GitHub repository, use the repository root as the application directory. The server downloads its page assets on first launch, so outbound HTTPS access is required.

## Important scope and limits

- The packaged runtime includes Android 17 / LineageOS 24 only. It is based on WasmDroid v7, not the current v11 hosted release.
- Android itself runs locally in the browser through WebAssembly; this is not a streamed cloud phone.
- The relay supports TCP on ports 80 and 443 only, blocks private/local destinations, and allows up to five concurrent TCP streams per browser connection. It does not provide UDP.
- The first run downloads roughly 1.3 GB of Android image and snapshot data into the browser. Those large files are streamed from GitHub Releases; the browser stores the actual phone state locally.
- The dashboard does not automatically apply its saved CPU or screen preferences. Choose the actual preset in the runtime and press Start.
- The runtime cannot be embedded in an iframe because it requires cross-origin isolation.

## Android CLI experiment (separate runtime)

A separate, experimental Android CLI runner has been added under [`android-cli/`](android-cli/README.md). It is intentionally isolated from the existing WasmDroid/HOKAS runtime. It requires a Linux x86-64 host with Docker and working KVM; the current 256 MB HOKAS instance is not suitable. The runner has not yet been integration-tested on a KVM host. See its README for the hosted-device fallback and usage limits.

## Run locally

Requires Node.js 26 or later.

```sh
npm start
```

## Validate the dashboard

```sh
npm ci
npm run typecheck
npm run lint
npm run build
```

GitHub Actions runs these checks on pushes and pull requests to `main`.

## Storage and privacy

Shortcut metadata is stored in `localStorage` under `droidcloud.devices.v1`. It is local to the browser profile and origin; it does not sync between devices and can be cleared with site data.

The earlier Supabase migration granted anonymous visitors shared read/write/delete access to the same `devices` table. The dashboard no longer uses Supabase. If that old table was deployed, apply the follow-up migration in `supabase/migrations/20261223190000_lock_down_public_devices.sql` to remove the anonymous policies and grants.

## License and attribution

DroidCloud dashboard code is maintained in this repository. WasmDroid is an independent project; see its repository and legal page for its license and third-party attributions. Android is a trademark of Google LLC.

## Holtdroid experiment (separate runtime)

A browser-based Android container experiment is available under [holtdroid/](holtdroid/README.md). It adapts the upstream Holtdroid + redroid stack and requires a dedicated Linux host with binderfs and Docker. It cannot run on the current 256 MB HOKAS Node.js service. The compose port is loopback-only because the included upstream config has authentication disabled. This deployment has not been boot-tested on a binderfs-capable host. WasmDroid remains unchanged.
