# Self-hosted WasmDroid runtime

This folder contains the separate runtime delivery path for the dashboard.

- GitHub Actions downloads the official WasmDroid v0.0.1 local-run page archive and publishes the unpacked page to GitHub Pages.
- The Cloudflare Worker in `worker.mjs` fronts that page, adds COOP/COEP isolation headers, streams the Android image and snapshot assets from the public GitHub Release, and provides a TCP-only Wisp v1 relay.
- No R2 bucket is used.

## Known constraints

- The prebuilt local-run page is based on WasmDroid v7 / Android 17, not the current v11 hosted page.
- The Cloudflare Workers Wisp relay supports TCP to ports 80 and 443 only; it does not provide UDP.
- The Worker permits up to five concurrent TCP streams per WebSocket because of the free Workers connection budget.
- GitHub Release assets are public. The runtime page and phone data stay in the browser's local storage.
- The Worker must be deployed as `wasmdroid-runtime` with the `workers.dev` subdomain enabled. The Pages workflow publishes the source page under the repository's GitHub Pages path.

## Smoke tests

- `GET /healthz` should return `ok`.
- `GET /` should return the Android page with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.
- A request to the Android image with `Range: bytes=0-1023` should return `206` and `Content-Range`.
- The page should show JSPI/WebGL2 as supported and start Android 17.
