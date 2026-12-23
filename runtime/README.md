# Self-hosted WasmDroid runtime

The runtime is deployed as a Cloudflare Pages project named `wasmdroid-runtime`.

- The Pages build downloads the official WasmDroid v0.0.1 local-run page archive and unpacks it.
- The archive includes the browser page and its compiled WebAssembly/kernel/graphics assets.
- The Pages Worker adds cross-origin isolation headers, streams the Android system image and snapshot files from the public GitHub Release, and provides a TCP-only Wisp v1 relay.
- No R2 bucket or payment card is required.

## Known constraints

- This prebuilt local-run page is based on WasmDroid v7 / Android 17, not the current v11 hosted page.
- The Cloudflare Workers Wisp relay supports TCP to ports 80 and 443 only; it does not provide UDP.
- The relay limits each WebSocket to five concurrent TCP streams to stay within the free Workers connection budget.
- GitHub Release assets are public. Android phone state is kept in the user's browser storage.
- The dashboard remains on Bolt; the runtime is served separately from `wasmdroid-runtime.pages.dev`.

## Smoke tests

- `GET /healthz` should return `ok`.
- `GET /` should return the Android page with COOP/COEP isolation headers.
- A request to the Android image with `Range: bytes=0-1023` should return `206` and `Content-Range`.
- The page should show JSPI/WebGL2 as supported and start Android 17.
