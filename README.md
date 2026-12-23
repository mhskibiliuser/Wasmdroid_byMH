# DroidCloud

DroidCloud is a browser-based dashboard for keeping named shortcuts and preferences for a self-hosted [WasmDroid](https://github.com/Aditya1404Sal/wasmdroid) runtime.

## Runtime deployment

The runtime is served separately at:

- https://wasmdroid-runtime.pages.dev/

Cloudflare Pages builds the packaged WasmDroid v7 local-run page from the official public GitHub Release. A Pages Worker adds the required cross-origin isolation headers, streams the Android image and snapshot assets from GitHub Releases, and provides a TCP-only Wisp relay.

No Cloudflare R2 bucket or payment card is used. The Bolt dashboard remains a separate site.

## Important scope and limits

- The packaged runtime includes Android 17 / LineageOS 24 only. It is based on WasmDroid v7, not the current v11 hosted release.
- Android itself runs locally in the browser through WebAssembly; this is not a streamed cloud phone.
- The relay supports TCP on ports 80 and 443 only. It does not provide UDP and allows up to five concurrent TCP streams per browser connection.
- The first run downloads roughly 1.3 GB of Android image and snapshot data. The browser stores the actual phone state locally.
- The dashboard does not automatically apply its saved CPU or screen preferences. Choose the actual preset in the runtime and press Start.
- The runtime cannot be embedded in an iframe because it requires cross-origin isolation.

## Run the dashboard locally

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

## License and attribution

DroidCloud dashboard code is maintained in this repository. WasmDroid is an independent project; see its repository and legal page for its license and third-party attributions. Android is a trademark of Google LLC.
