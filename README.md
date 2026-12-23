# DroidCloud

DroidCloud is a small browser portal for a self-hosted Android environment. The selected runtime is [Holtdroid](https://github.com/holtdroid/holtdroid), which runs Android containers on a compatible Linux host and provides browser-based screen streaming and device tools.

## Holtdroid deployment

The deployment configuration and host setup are in [holtdroid/README.md](holtdroid/README.md) and [holtdroid/compose.yaml](holtdroid/compose.yaml).

**Important:** Holtdroid requires Linux with Android binder/binderfs and Docker Engine 25+ with Compose. The current HOKAS Node.js 26 service (256 MB RAM) cannot run the Android containers. A dedicated Linux host is required. Holtdroid's Docker provider also mounts the host Docker socket, so use an isolated machine.

The included lightweight upstream configuration has authentication disabled. The API is therefore bound to 127.0.0.1 only. Do not expose port 8080 directly to the internet. For access from another device, first configure an authenticated HTTPS gateway or a supported Holtdroid authentication mode, then verify the setup before making it reachable.

## DroidCloud portal

The React portal lets you save the URL of a separately hosted Holtdroid instance in the current browser profile and open it in a new tab. It does not proxy, embed, or host the Android device. The server URL is saved locally in browser storage.

Build the portal with:

```sh
npm ci
npm run typecheck
npm run lint
npm run build
```

## Legacy WasmDroid runtime

The repository still contains the earlier WasmDroid Node.js runtime under `runtime/` for reference and rollback. It is not the selected Android runtime in this branch. Its `npm start` command still starts that legacy WasmDroid server; it does not start Holtdroid.

## Status

- [x] Select Holtdroid + redroid as the Android runtime.
- [x] Add a separate Docker Compose deployment.
- [x] Update the DroidCloud portal to connect to a Holtdroid server URL.
- [ ] Deploy on a binderfs-capable Linux host.
- [ ] Verify Android boot, browser streaming, APK installation and persistence on that host.
- [ ] Configure and test authenticated remote access.

No live Android instance is currently running from this repository.

## Upstream references

- [Holtdroid source and deployment guide](https://github.com/holtdroid/holtdroid)
- [Holtdroid documentation](https://holtdroid.dev/)
- [Holtdroid redroid images](https://github.com/holtdroid/holtdroid-redroid)

Holtdroid is Apache-2.0. See the upstream project for its license and third-party attributions. Android is a trademark of Google LLC.
